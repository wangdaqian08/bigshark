"""Line drawing from a photo, for the home hero (drawing | photo slider).

Draws the main structure only, and only lines that are in the photo:
- outlines from PiDiNet (an edge model that ignores texture), kept on the boundaries between things and
  inside objects, never inside walls, floor, ceiling, mirrors or windows (SegFormer says which is which);
- long straight lines from M-LSD (wall corners, ceiling lines, glass edges);
- tile joints in bathrooms: per tiled area, lines through each vanishing point whose joint signal adds up
  along their length, drawn only where the signal is there;
- every straight line turned to point exactly at its vanishing point, and ends that nearly meet joined,
  so floor joints meet wall joints at the same point on the floor line.
Models download from Hugging Face on first use (about 400 MB) and are cached.

Usage:
  python3 scripts/lineart/lineart.py photo.jpg [more.jpg ...] --out DIR [--detail 1.0] [--tiles auto|on|off]
Writes DIR/<name>.png (light lines on transparent, same size as the photo), DIR/<name>.svg and
DIR/<name>.jpg (the photo, cropped the same way).
Setup once: python3 -m venv .venv && .venv/bin/pip install -r scripts/lineart/requirements.txt
"""
import argparse
import math
from pathlib import Path

import cv2
import numpy as np

INK = (233, 230, 222)  # the colour of the current hero drawing (src/assets/mock/bathroom-lineart.png)


def crop_bars(img):
    """Cut dark side bars (letterbox from screenshots) so drawing and photo match."""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    w = g.shape[1]

    def bar(x):
        col = g[::4, x]
        return col.max() < 60 and int(col.max()) - int(col.min()) < 20

    left, right = 0, w
    while left < w // 3 and bar(left):
        left += 1
    while right > w * 2 // 3 and bar(right - 1):
        right -= 1
    return img[:, left:right]


# ---------- models ----------

_models = {}


def models():
    """M-LSD finds the straight structure of a room; PiDiNet finds object outlines and ignores texture.
    Weights come from Hugging Face (lllyasviel/Annotators) on first use and are cached."""
    if not _models:
        import warnings
        warnings.filterwarnings('ignore')
        from controlnet_aux import MLSDdetector, PidiNetDetector
        _models['mlsd'] = MLSDdetector.from_pretrained('lllyasviel/Annotators').model
        _models['pidi'] = PidiNetDetector.from_pretrained('lllyasviel/Annotators')
        from transformers import SegformerImageProcessor, SegformerForSemanticSegmentation
        name = 'nvidia/segformer-b5-finetuned-ade-640-640'  # indoor classes: wall, floor, bathtub, mirror...
        _models['seg'] = (SegformerImageProcessor.from_pretrained(name),
                          SegformerForSemanticSegmentation.from_pretrained(name).eval())
    return _models


# What each part of the photo is, in a few groups that decide which lines count.
SURFACE = {'wall', 'floor', 'ceiling', 'screen door', 'glass', 'column', 'rug', 'stairway', 'step', 'stairs'}
SEE_THROUGH = {'mirror', 'windowpane', 'painting', 'picture', 'screen', 'crt screen', 'television receiver'}
TILED = ({'floor', 'rug'}, {'wall', 'screen door', 'glass'})  # where tile joints are looked for: floor, walls


def segment(rgb):
    """Label map (h, w) plus a name per label."""
    import torch
    proc, model = models()['seg']
    h, w = rgb.shape[:2]
    with torch.no_grad():
        logits = model(**proc(images=rgb, return_tensors='pt')).logits
    lab = torch.nn.functional.interpolate(logits, (h, w), mode='bilinear').argmax(1)[0].numpy()
    return lab, model.config.id2label


WET = {'toilet', 'bathtub', 'shower'}  # a bathroom: draw tile joints


def masks(lab, names):
    """Boolean maps: surfaces, see-through things, floor-or-wall, and a band along object boundaries."""
    def of(group):
        ids = [i for i, n in names.items() if n in group]
        return np.isin(lab, ids)
    surface, see = of(SURFACE), of(SEE_THROUGH)
    tiled = [cv2.erode(of(g).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0 for g in TILED]
    # Boundaries between things; glass panels count as wall so their reflections draw nothing.
    g = lab.copy()
    g[of({'screen door', 'glass'})] = [i for i, n in names.items() if n == 'wall'][0]
    edge = np.zeros(lab.shape, np.uint8)
    edge[:, 1:] |= (g[:, 1:] != g[:, :-1]).astype(np.uint8)
    edge[1:, :] |= (g[1:, :] != g[:-1, :]).astype(np.uint8)
    band = cv2.dilate(edge, np.ones((25, 25), np.uint8)) > 0
    bathroom = bool(of(WET).mean() > 0.005)
    return surface, see, tiled, band, bathroom


def mlsd_segments(rgb, score, dist):
    import torch
    from controlnet_aux.mlsd.utils import pred_lines
    with torch.no_grad():
        lines = pred_lines(rgb, models()['mlsd'], [512, 512], score, dist)
    return [tuple(map(float, l)) for l in np.asarray(lines).reshape(-1, 4)]


def pidi_edges(rgb):
    h, w = rgb.shape[:2]
    # A coarser pass (640) sees the main outlines and skips small details.
    e = models()['pidi'](rgb, detect_resolution=640, image_resolution=max(h, w), safe=True, output_type='np')
    return cv2.resize(e[..., 0], (w, h), interpolation=cv2.INTER_LINEAR)


# ---------- straight lines ----------

def seg_angle(s):
    return math.atan2(s[3] - s[1], s[2] - s[0]) % math.pi


def merge_collinear(segs, ang_tol, dist_tol, gap_tol):
    """Join pieces of one physical line: same direction, same offset, small gap between them."""
    segs = [list(s) for s in segs]
    changed = True
    while changed:
        changed = False
        segs.sort(key=lambda s: -math.hypot(s[2] - s[0], s[3] - s[1]))
        out = []
        used = [False] * len(segs)
        for i, a in enumerate(segs):
            if used[i]:
                continue
            ax0, ay0, ax1, ay1 = a
            th = seg_angle(a)
            d = np.array([math.cos(th), math.sin(th)])
            n = np.array([-d[1], d[0]])
            p0 = np.array([ax0, ay0])
            ts = [0.0, float(np.dot([ax1 - ax0, ay1 - ay0], d))]
            lo, hi = min(ts), max(ts)
            for j in range(i + 1, len(segs)):
                if used[j]:
                    continue
                b = segs[j]
                dth = abs(seg_angle(b) - th)
                if min(dth, math.pi - dth) > ang_tol:
                    continue
                q0, q1 = np.array(b[:2]), np.array(b[2:])
                if abs(np.dot(q0 - p0, n)) > dist_tol or abs(np.dot(q1 - p0, n)) > dist_tol:
                    continue
                t0, t1 = sorted([float(np.dot(q0 - p0, d)), float(np.dot(q1 - p0, d))])
                if t0 > hi + gap_tol or t1 < lo - gap_tol:
                    continue
                lo, hi = min(lo, t0), max(hi, t1)
                used[j] = True
                changed = True
            e0, e1 = p0 + d * lo, p0 + d * hi
            out.append([e0[0], e0[1], e1[0], e1[1]])
        segs = out
    return segs


def intersect(a, b):
    x1, y1, x2, y2 = a
    x3, y3, x4, y4 = b
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    if abs(den) < 1e-9:
        return None
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    return np.array([x1 + t * (x2 - x1), y1 + t * (y2 - y1)])


def snap_ends(polys, tol):
    """Make lines that nearly meet, meet exactly.

    An open end close to another straight line moves onto it, at the crossing of the two lines, so tile
    joints stop exactly on the floor line and corners close. Then ends that are still close together
    become one point, so a floor joint and a wall joint meet at the same spot.
    """
    edges = []  # (poly index, a, b) for every straight piece long enough to snap to
    for i, p in enumerate(polys):
        for a, b in zip(p[:-1], p[1:]):
            if np.linalg.norm(b - a) > tol * 2:
                edges.append((i, a, b))
    for i, p in enumerate(polys):
        for k in (0, -1):
            end, prev = p[k], p[1 if k == 0 else -2]
            own = end - prev
            if np.linalg.norm(own) < 1e-6:
                continue
            best = None
            for j, a, b in edges:
                if j == i:
                    continue
                ab = b - a
                cos = abs(np.dot(own, ab)) / (np.linalg.norm(own) * np.linalg.norm(ab))
                if cos > math.cos(math.radians(20)):
                    continue  # nearly parallel: no clean crossing
                q = intersect((*prev, *end), (*a, *b))
                if q is None:
                    continue
                d = np.linalg.norm(q - end)
                t = np.dot(q - a, ab) / np.dot(ab, ab)
                L = np.linalg.norm(ab)
                if d < tol and -tol / L <= t <= 1 + tol / L and (best is None or d < best[0]):
                    best = (d, q)
            if best:
                p[k] = best[1]
    ends = [(i, k) for i in range(len(polys)) for k in (0, -1)]
    pts = np.array([polys[i][k] for i, k in ends])
    done = set()
    for x in range(len(ends)):
        if x in done:
            continue
        near = [y for y in range(len(ends)) if y not in done and np.linalg.norm(pts[y] - pts[x]) < tol * 0.6]
        if len(near) > 1:
            c = pts[near].mean(0)
            for y in near:
                i, k = ends[y]
                p = polys[i]
                if len(p) == 2:  # a straight line only slides along itself, so it never tilts
                    d = (p[1] - p[0]) / (np.linalg.norm(p[1] - p[0]) or 1)
                    p[k] = p[k] + d * np.dot(c - p[k], d)
                else:
                    p[k] = c
                done.add(y)
    return polys


# ---------- curves ----------

def trace_skeleton(skel):
    """Split a 1-pixel skeleton at its junctions and return each branch as an ordered list of points."""
    sk = (skel > 0).astype(np.uint8)
    k = np.ones((3, 3), np.float32)
    k[1, 1] = 0
    nb = cv2.filter2D(sk, -1, k, borderType=cv2.BORDER_CONSTANT)
    sk[(nb > 2) & (sk > 0)] = 0  # cut at junctions
    n, lab = cv2.connectedComponents(sk, connectivity=8)
    nb = cv2.filter2D(sk, -1, k, borderType=cv2.BORDER_CONSTANT)
    chains = []
    ys, xs = np.nonzero(sk)
    by_label = {}
    for y, x in zip(ys, xs):
        by_label.setdefault(lab[y, x], []).append((y, x))
    for pts in by_label.values():
        if len(pts) < 8:
            continue
        pset = set(pts)
        start = next((p for p in pts if nb[p] == 1), pts[0])
        path, seen, cur = [start], {start}, start
        while True:
            y, x = cur
            nxt = None
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (y + dy, x + dx)
                    if q != cur and q in pset and q not in seen:
                        nxt = q
                        break
                if nxt:
                    break
            if not nxt:
                break
            path.append(nxt)
            seen.add(nxt)
            cur = nxt
        chains.append(np.array([(x, y) for y, x in path], np.float32))
    return chains


def smooth_chain(c, eps):
    """Light smoothing, then fewer points: a clean hand-drawn stroke instead of stair-step pixels."""
    if len(c) > 5:
        pad = np.vstack([c[:1].repeat(2, 0), c, c[-1:].repeat(2, 0)])
        c = np.stack([np.convolve(pad[:, i], np.ones(5) / 5, 'valid') for i in (0, 1)], 1)
    return cv2.approxPolyDP(c.reshape(-1, 1, 2).astype(np.float32), eps, False).reshape(-1, 2)


def pidi_strokes(edges, min_len, keep=None):
    """PiDiNet outline as clean strokes. A whole connected outline must be long enough to stay, so small
    things (taps, decor, texture specks) go, while every branch of a kept outline stays."""
    binary = (edges > 110).astype(np.uint8)
    from skimage.morphology import skeletonize
    skel = skeletonize(binary > 0).astype(np.uint8)
    if keep is not None:
        skel[~keep] = 0
    n, lab, stats, _ = cv2.connectedComponentsWithStats(skel, connectivity=8)
    big = np.zeros(n, bool)
    big[1:] = stats[1:, cv2.CC_STAT_AREA] >= min_len
    skel = big[lab].astype(np.uint8)
    out = []
    for c in trace_skeleton(skel):
        if len(c) < 6:
            continue
        c = smooth_chain(c, 1.4)  # straight runs become one straight line, curves keep their shape
        if len(c) >= 2:
            out.append(c.astype(np.float64))
    return out


# ---------- perspective ----------

def lsd_segments(gray, min_len):
    lsd = cv2.createLineSegmentDetector(cv2.LSD_REFINE_STD)
    lines = lsd.detect(gray)[0]
    if lines is None:
        return []
    return [tuple(map(float, l)) for l in lines.reshape(-1, 4) if math.hypot(l[2] - l[0], l[3] - l[1]) >= min_len]


def to_vp_angle(seg, vp):
    """Angle between a segment and the direction from its middle to a vanishing point (homogeneous)."""
    x0, y0, x1, y1 = seg
    m = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
    d = vp[:2] - m * vp[2]
    if np.linalg.norm(d) < 1e-9:
        return math.pi / 2
    a = math.atan2(d[1], d[0]) - math.atan2(y1 - y0, x1 - x0)
    a = abs((a + math.pi / 2) % math.pi - math.pi / 2)
    return a


def vanishing_points(segs, n=3, tol=math.radians(1.5), iters=1500, seed=0):
    """The few points where the room's straight lines meet (RANSAC). Some may lie at infinity."""
    rng = np.random.default_rng(seed)
    segs = list(segs)
    vps = []
    for _ in range(n):
        if len(segs) < 6:
            break
        L = np.array([math.hypot(s[2] - s[0], s[3] - s[1]) for s in segs])
        lines = [np.cross([s[0], s[1], 1.0], [s[2], s[3], 1.0]) for s in segs]
        best, best_score = None, 0
        prob = L / L.sum()
        for _ in range(iters):
            i, j = rng.choice(len(segs), 2, replace=False, p=prob)
            vp = np.cross(lines[i], lines[j])
            nrm = np.linalg.norm(vp)
            if nrm < 1e-9:
                continue
            vp = vp / nrm
            score = sum(L[k] for k in range(len(segs)) if to_vp_angle(segs[k], vp) < tol)
            if score > best_score:
                best, best_score = vp, score
        if best is None:
            break
        vps.append(best)
        segs = [s for s in segs if to_vp_angle(s, best) >= tol]
    return vps


VERTICAL, HORIZONTAL = np.array([0.0, 1.0, 0.0]), np.array([1.0, 0.0, 0.0])


def square_vps(vps, w, h, tol=math.radians(4)):
    """Plumb and level (横平竖直): a vanishing point almost straight up or down is taken as exactly
    vertical, a distant one almost level as exactly horizontal (both at infinity); both are always there. So joints that stand up
    are exactly vertical and joints that run across a wall facing the camera are exactly horizontal."""
    c = np.array([w / 2, h / 2])
    out = []
    for vp in vps:
        d = vp[:2] - c * vp[2]
        far = abs(vp[2]) < 1e-9 or np.linalg.norm(vp[:2] / vp[2] - c) > 1.5 * max(w, h)
        ang = math.atan2(abs(d[1]), abs(d[0]))
        if ang > math.pi / 2 - tol:
            continue  # standing lines are always plumb (lens tilt is not kept)
        if far and ang < tol:
            continue  # a wall nearly facing the camera: its joints are drawn level
        out.append(vp)
    return [VERTICAL, HORIZONTAL] + out


def aim(seg, vps, tol):
    """Turn a straight line about its middle so it points exactly at its vanishing point."""
    best = min(((to_vp_angle(seg, v), v) for v in vps), key=lambda t: t[0], default=None)
    if any(v is VERTICAL for v in vps) and to_vp_angle(seg, VERTICAL) <= tol:
        best = (0.0, VERTICAL)  # plumb wins: a standing line never runs to a point on the horizon
    if best is None or best[0] > tol:
        return seg
    vp = best[1]
    x0, y0, x1, y1 = seg
    m = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
    d = vp[:2] - m * vp[2]
    d = d / np.linalg.norm(d)
    half = math.hypot(x1 - x0, y1 - y0) / 2
    if np.dot(d, [x1 - x0, y1 - y0]) < 0:
        d = -d
    return (*(m - d * half), *(m + d * half))


def ray_coord(vp, xs, ys):
    """A value that stays the same along every line through vp: an angle (vp in the picture plane) or an
    offset (vp at infinity). Also the scale that makes one step about one pixel."""
    if abs(vp[2]) > 1e-6 * np.linalg.norm(vp[:2]):
        vx, vy = vp[0] / vp[2], vp[1] / vp[2]
        return np.arctan2(ys - vy, xs - vx), float(np.median(np.hypot(xs - vx, ys - vy)))
    d = vp[:2] / np.linalg.norm(vp[:2])
    return xs * d[1] - ys * d[0], 1.0


def runs_to_vp(resp, region, vp, min_len, gap, k=4.0):
    """Tile joints of one direction in one tiled area.

    All joints of one direction meet at one vanishing point. For every line through that point, the
    joint signal is averaged along its whole length across the area: a real joint adds up to a clear
    peak, while veining and specks average out. Each peak is then drawn only where the signal is really
    there, so a joint stops at an object (bath, toilet) and nothing is invented.
    """
    from scipy.ndimage import gaussian_filter1d, median_filter
    ys, xs = np.nonzero(region)
    if len(xs) < 500:
        return []
    thr = np.percentile(resp[ys, xs], 70)
    c, scale = ray_coord(vp, xs.astype(float), ys.astype(float))
    b = np.round((c - c.min()) * scale).astype(int)
    n = b.max() + 1
    cnt = np.bincount(b, None, n)
    prof = gaussian_filter1d(np.bincount(b, resp[ys, xs], n) / np.maximum(cnt, 1), 1.0)
    det = prof - median_filter(prof, 21)
    # floor on the noise level: a flat profile (no tiles at all) must not turn specks into peaks
    mad = max(np.median(np.abs(det)), 0.05 * float(np.median(prof)), 0.3)
    finite = abs(vp[2]) > 1e-6 * np.linalg.norm(vp[:2])
    peaks = [i for i in range(3, n - 3)
             if cnt[i] >= min_len and det[i] >= k * mad and det[i] >= det[i - 3:i + 4].max()]
    out = []
    for i in peaks:
        sel = b == i
        px, py = xs[sel].astype(float), ys[sel].astype(float)
        d = np.array([px.mean() - vp[0] / vp[2], py.mean() - vp[1] / vp[2]]) if finite else vp[:2].copy()
        d /= np.linalg.norm(d)
        on = resp[py.astype(int), px.astype(int)] >= thr
        px, py = px[on], py[on]
        if len(px) < 2:
            continue
        t = px * d[0] + py * d[1]
        o = np.argsort(t)
        px, py, t = px[o], py[o], t[o]
        cuts = np.nonzero(np.diff(t) > gap)[0]
        for a0, e0 in zip(np.r_[0, cuts + 1], np.r_[cuts, len(t) - 1]):
            # a real joint is bright along almost its whole length
            if t[e0] - t[a0] >= min_len and (e0 - a0 + 1) / (t[e0] - t[a0] + 1) >= 0.35:
                # Joints of a flat surface stop at its edge, well short of their vanishing point;
                # lines that run right into it fan out from one spot and are not tiles.
                if finite and min(math.hypot(px[q] - vp[0] / vp[2], py[q] - vp[1] / vp[2]) for q in (a0, e0)) < 2 * min_len:
                    continue
                out.append((px[a0], py[a0], px[e0], py[e0]))
    return out


def is_vertical(vp, region):
    ys, xs = np.nonzero(region)
    d = vp[:2] - np.array([xs.mean(), ys.mean()]) * vp[2]
    return abs(d[1]) > 2 * abs(d[0])


def one_family_per_cell(fams, shape, cell):
    """On a wall, only one horizontal direction is real in any one place: where two cross, keep the one
    with more joint length nearby and cut the other there."""
    if len(fams) < 2:
        return [s for f in fams for s in f]
    gh, gw = shape[0] // cell + 1, shape[1] // cell + 1
    score = np.zeros((len(fams), gh, gw))
    samples = []
    for k, fam in enumerate(fams):
        for sg in fam:
            m = max(2, int(math.hypot(sg[2] - sg[0], sg[3] - sg[1]) / 2))
            x = np.linspace(sg[0], sg[2], m)
            y = np.linspace(sg[1], sg[3], m)
            np.add.at(score[k], ((y // cell).astype(int), (x // cell).astype(int)), 1)
            samples.append((k, x, y))
    win = score.argmax(0)
    out = []
    for k, x, y in samples:
        keep = win[(y // cell).astype(int), (x // cell).astype(int)] == k
        edges = np.flatnonzero(np.diff(np.r_[0, keep.astype(int), 0]))
        for a0, e0 in zip(edges[::2], edges[1::2] - 1):
            if e0 - a0 >= 4:
                out.append((x[a0], y[a0], x[e0], y[e0]))
    return out


def tile_joints(gray, vps, diag, detail, regions):
    """Joints on the tiled floor and walls, each running exactly to its vanishing point."""
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    # Grout is a thin line darker or lighter than the tiles beside it.
    resp = cv2.max(cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, k), cv2.morphologyEx(gray, cv2.MORPH_TOPHAT, k))
    resp = resp.astype(np.float32)
    min_len, gap = diag * 0.04 / detail, diag * 0.01
    floor, walls = regions
    out = []
    for vp in vps:
        if not is_vertical(vp, floor):  # floor joints never run to the vertical point
            out += runs_to_vp(resp, floor, vp, min_len, gap)
    flat = []
    for vp in vps:
        if is_vertical(vp, walls):
            out += runs_to_vp(resp, walls, vp, min_len, gap)
        else:  # level joints on a wall run across most of it; short ones are staggered ends, not a grid
            flat.append(runs_to_vp(resp, walls, vp, min_len * 1.75, gap))
    out += one_family_per_cell(flat, gray.shape, int(diag * 0.06))
    return [s for s in out if math.hypot(s[2] - s[0], s[3] - s[1]) >= min_len]


def straighten(polys, vps, min_len, tol=math.radians(3.0)):
    """Long straight runs of an outline become one ruler-straight line aimed at its vanishing point;
    pieces of one wavy edge are merged into a single line. Curves stay as they are."""
    straight, rest = [], []
    for p in polys:
        run = [p[0]]
        for a, b in zip(p[:-1], p[1:]):
            seg = (*a, *b)
            if np.linalg.norm(b - a) >= min_len and min(to_vp_angle(seg, v) for v in vps) < tol:
                if len(run) > 1:
                    rest.append(np.array(run))
                straight.append(aim(seg, vps, tol))
                run = [b]
            else:
                run.append(b)
        if len(run) > 1:
            rest.append(np.array(run))
    return straight, rest


def covered(seg, mask):
    """Share of a segment that already lies on drawn strokes."""
    x0, y0, x1, y1 = seg
    n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 3))
    xs = np.clip(np.linspace(x0, x1, n).round().astype(int), 0, mask.shape[1] - 1)
    ys = np.clip(np.linspace(y0, y1, n).round().astype(int), 0, mask.shape[0] - 1)
    return float((mask[ys, xs] > 0).mean())


# ---------- output ----------

def render_png(shape, polys, width):
    h, w = shape
    s = 4  # draw large, shrink: smooth anti-aliased lines
    mask = np.zeros((h * s, w * s), np.uint8)
    t = max(1, int(round(width * s)))
    for p in polys:
        cv2.polylines(mask, [(p * s).round().astype(np.int32)], False, 255, t, cv2.LINE_AA)
    mask = cv2.resize(mask, (w, h), interpolation=cv2.INTER_AREA)
    out = np.zeros((h, w, 4), np.uint8)
    out[..., 0], out[..., 1], out[..., 2] = INK[2], INK[1], INK[0]
    out[..., 3] = mask
    return out


def render_svg(shape, polys, width):
    h, w = shape
    ink = '#%02x%02x%02x' % INK
    d = ' '.join('M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in p) for p in polys)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="none" stroke="{ink}" '
            f'stroke-width="{width:.2f}" stroke-linecap="round" stroke-linejoin="round"><path d="{d}"/></svg>\n')


WORK = 1024  # long side the models and clean-up run at; results are scaled to the photo


def draw(img, detail=1.0, tiles=None):
    H, W = img.shape[:2]
    f = WORK / max(H, W)
    rgb = cv2.cvtColor(cv2.resize(img, (round(W * f), round(H * f)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    h, w = rgb.shape[:2]
    diag = math.hypot(w, h)
    min_len = diag * 0.05 / detail
    surface, see, tiled, band, bathroom = masks(*segment(rgb))
    tiles = bathroom if tiles is None else tiles
    inside = lambda sg, m: covered(sg, m.astype(np.uint8)) > 0.6  # noqa: E731
    # Outlines: on the boundaries between things, plus inside objects (cabinet doors, bath rim) but never
    # inside walls, floor, ceiling (texture, reflections) or mirrors and windows (what they show).
    polys = pidi_strokes(pidi_edges(rgb), min_len, keep=band | ~(surface | see))
    segs = mlsd_segments(rgb, 0.1, 12)
    vps = square_vps(vanishing_points(segs + lsd_segments(gray, diag * 0.03)), w, h)
    # Long straight lines PiDiNet missed: wall corners, ceiling lines, glass panel edges.
    drawn = np.zeros((h, w), np.uint8)
    for p in polys:
        cv2.polylines(drawn, [p.round().astype(np.int32)], False, 255, 9)
    segs = merge_collinear(segs, math.radians(1.2), 2.5, diag * 0.02)
    extra = [sg for sg in segs if math.hypot(sg[2] - sg[0], sg[3] - sg[1]) >= diag * 0.08 / detail
             and covered(sg, drawn) < 0.5 and not inside(sg, see)]
    if tiles:
        for sg in extra:
            cv2.line(drawn, (round(sg[0]), round(sg[1])), (round(sg[2]), round(sg[3])), 255, 9)
        extra += [sg for sg in tile_joints(gray, vps, diag, detail, tiled) if covered(sg, drawn) < 0.5]
    # Every straight line points exactly at its vanishing point (plumb, level, or into the depth):
    # the drawing reads as one clean perspective and tile joints stay true.
    straight, polys = straighten(polys, vps, diag * 0.012)
    straight += [aim(sg, vps, math.radians(2.5)) for sg in extra]
    straight = merge_collinear(straight, math.radians(0.5), 2.0, diag * 0.02)
    straight = [aim(sg, vps, math.radians(3.0)) for sg in straight]
    polys += [np.array([sg[:2], sg[2:]], np.float64) for sg in straight]
    polys = snap_ends(polys, diag * 0.012)
    polys = [p / f for p in polys]
    return polys, max(1.2, math.hypot(W, H) / 900), tiles


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('photos', nargs='+')
    ap.add_argument('--out', required=True)
    ap.add_argument('--detail', type=float, default=1.0, help='more than 1 keeps shorter lines')
    ap.add_argument('--tiles', choices=['auto', 'on', 'off'], default='auto',
                    help='draw tile joints; auto = when a toilet, bath or shower is seen')
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for p in a.photos:
        img = cv2.imread(p)
        if img is None:
            raise SystemExit(f'Cannot read {p}')
        img = crop_bars(img)
        polys, width, tiles = draw(img, a.detail, {'auto': None, 'on': True, 'off': False}[a.tiles])
        name = Path(p).stem
        cv2.imwrite(str(out / f'{name}.png'), render_png(img.shape[:2], polys, width))
        (out / f'{name}.svg').write_text(render_svg(img.shape[:2], polys, width))
        cv2.imwrite(str(out / f'{name}.jpg'), img, [cv2.IMWRITE_JPEG_QUALITY, 88])
        print(f'{name}: {len(polys)} strokes' + (', tile joints' if tiles else ''))


if __name__ == '__main__':
    main()
