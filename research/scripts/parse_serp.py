"""Parse saved Google result pages into research/serp/results.json (organic results, ads, map pack)."""
import re, json, html, sys, glob, os
from urllib.parse import urlparse

def parse(path):
    s = open(path, encoding="utf-8", errors="ignore").read()
    organic, seen = [], set()
    # Google hides the real href; the displayed address sits in the <cite> after each title.
    for m in re.finditer(r'<h3 class="LC20lb[^"]*"[^>]*>(.*?)</h3>', s, re.S):
        title = re.sub(r"<[^>]+>", "", html.unescape(m.group(1))).strip()
        c = re.search(r"<cite[^>]*>(.*?)</cite>", s[m.end():m.end() + 2500], re.S)
        cite = re.sub(r"<[^>]+>", "", html.unescape(c.group(1))).strip() if c else ""
        origin = cite.split(" ")[0] if cite.startswith("http") else ""
        key = (origin, title)
        if key in seen: continue
        seen.add(key)
        organic.append({"origin": origin, "domain": urlparse(origin).netloc.replace("www.", ""), "title": title, "shown": cite})
    # sponsored results carry data-rw / aclk links; collect advertiser domains shown in the page
    ads = sorted(set(d.replace("www.", "") for d in re.findall(r'data-pcu="https?://([^/"]+)', s)))
    # map pack business names
    pack = [html.unescape(x) for x in re.findall(r'<span class="OSrXXb">([^<]+)</span>', s)]
    pack = list(dict.fromkeys(pack))
    return {"organic": organic, "ads": ads, "map_pack": pack}

out = {}
for f in sorted(glob.glob("research/serp/raw/*.html")):
    slug, page = os.path.basename(f)[:-5].rsplit("-p", 1)
    out.setdefault(slug, {})["page" + page] = parse(f)
json.dump(out, open("research/serp/results.json", "w"), ensure_ascii=False, indent=1)
for slug, pages in out.items():
    for p, d in pages.items():
        print(f"== {slug} {p}: {len(d['organic'])} organic, ads={d['ads']}, map={d['map_pack']}")
        for i, r in enumerate(d["organic"], 1): print(f"  {i}. {r['domain'] or '(no site)'} | {r['title'][:70]}")
