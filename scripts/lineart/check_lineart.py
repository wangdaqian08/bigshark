"""Self-check for the geometry in lineart.py (no models needed): python3 scripts/lineart/check_lineart.py"""
import math

import numpy as np

from lineart import HORIZONTAL, VERTICAL, aim, snap_ends, square_vps

W, H = 1000, 700

# A vanishing point far above the picture becomes exactly vertical; a near one is kept.
near = np.array([300.0, 350.0, 1.0])
vps = square_vps([np.array([520.0, 40000.0, 1.0]), near], W, H)
assert any(v is VERTICAL for v in vps) and any(v is HORIZONTAL for v in vps)
assert any(np.allclose(v, near) for v in vps) and len(vps) == 3, vps

# A joint 1.5 degrees off plumb comes out exactly vertical; one 1 degree off level, exactly horizontal.
x0, y0, x1, y1 = aim((100, 100, 100 + math.tan(math.radians(1.5)) * 300, 400), vps, math.radians(2.5))
assert abs(x1 - x0) < 1e-9, (x0, x1)
x0, y0, x1, y1 = aim((100, 500, 400, 500 + math.tan(math.radians(1)) * 300), vps, math.radians(2.5))
assert abs(y1 - y0) < 1e-9, (y0, y1)

# A standing line that passes near a vanishing point on the horizon still comes out plumb.
x0, y0, x1, y1 = aim((300.5, 200, 299.5, 500), vps, math.radians(2.5))
assert x0 == x1, (x0, x1)

# A joint that stops short of the floor line is extended onto it, and stays plumb.
joint = np.array([[200.0, 100.0], [200.0, 395.0]])
floor = np.array([[50.0, 400.0], [900.0, 404.0]])
snap_ends([joint, floor], 12)
assert joint[0, 0] == joint[1, 0] == 200.0, joint
assert abs(joint[1, 1] - (400 + 4 * 150 / 850)) < 1e-6, joint

# Ends that are merged into one point never tilt a straight line: it only slides along itself.
joint = np.array([[200.0, 100.0], [200.0, 395.0]])
other = np.array([[204.0, 396.0], [204.0, 520.0]])  # parallel, so no crossing to snap to
snap_ends([joint, other], 12)
assert joint[0, 0] == joint[1, 0] == 200.0 and other[0, 0] == other[1, 0] == 204.0, (joint, other)

print('lineart geometry: ok')
