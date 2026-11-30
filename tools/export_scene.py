"""Export the approved metric plan as data for the game (metres; x east, y south in the plan -> X, Z in 3D)."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'podklady', 'pudorys'))
import model as m

H, DOOR_H, SILL, HEAD = 2.60, 2.02, 0.90, 2.30
E, P, T = m.E_OUT, m.P, m.T

def inside(poly, x, y):
    c = False
    n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c

def in_rect(r, x, y):
    return r[0] <= x <= r[2] and r[1] <= y <= r[3]

# windows: which parts are glazed to the floor (balcony doors) -- same guess as in the block build
W = {w['id']: w['rect'] for w in m.WINDOWS}
OPEN = [  # (rect, kind)
    (W['roleta'], 'window'), (W['balk_kuchyn'], 'bdoor'), (W['jidelna'], 'window'), (W['loznice'], 'bdoor'),
    ((W['detsky'][0], W['detsky'][1], W['detsky'][2], W['detsky'][1] + 0.85), 'bdoor'),
    ((W['detsky'][0], W['detsky'][1] + 0.85, W['detsky'][2], W['detsky'][3]), 'window'),
    ((W['obyvak'][0], W['obyvak'][1], W['obyvak'][2], W['obyvak'][1] + 0.85), 'bdoor'),
    ((W['obyvak'][0], W['obyvak'][1] + 0.85, W['obyvak'][2], W['obyvak'][3]), 'window'),
    ((W['pracovna'][0], W['pracovna'][1], W['pracovna'][2], W['pracovna'][1] + 0.85), 'bdoor'),
    ((W['pracovna'][0], W['pracovna'][1] + 0.85, W['pracovna'][2], W['pracovna'][3]), 'window'),
]
DOORS = [dict(d) for d in m.DOORS]
rooms = [dict(id=k, name=r['name'], floor=r['floor'], poly=[list(p) for p in r['poly']]) for k, r in m.ROOMS.items()]

xs, ys = set(), set()
for r in m.MASS: xs.update((r[0], r[2])); ys.update((r[1], r[3]))
for r in rooms:
    for x, y in r['poly']: xs.add(x); ys.add(y)
for d in DOORS: g = d['gap']; xs.update((g[0], g[2])); ys.update((g[1], g[3]))
for rc, _ in OPEN: xs.update((rc[0], rc[2])); ys.update((rc[1], rc[3]))
xs, ys = sorted(xs), sorted(ys)

def kind_at(x, y):
    if not any(in_rect(r, x, y) for r in m.MASS): return None
    if any(inside(r['poly'], x, y) for r in rooms): return None
    for d in DOORS:
        if in_rect(d['gap'], x, y): return 'door'
    for rc, k in OPEN:
        if in_rect(rc, x, y): return k
    return 'wall'

grid = [[kind_at((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2) for i in range(len(xs) - 1)] for j in range(len(ys) - 1)]
used = [[False] * (len(xs) - 1) for _ in range(len(ys) - 1)]
cells = []
for j in range(len(ys) - 1):
    for i in range(len(xs) - 1):
        k = grid[j][i]
        if k is None or used[j][i]: continue
        i2 = i
        while i2 + 1 < len(xs) - 1 and grid[j][i2 + 1] == k and not used[j][i2 + 1]: i2 += 1
        j2 = j
        while j2 + 1 < len(ys) - 1 and all(grid[j2 + 1][q] == k and not used[j2 + 1][q] for q in range(i, i2 + 1)): j2 += 1
        for jj in range(j, j2 + 1):
            for ii in range(i, i2 + 1): used[jj][ii] = True
        cells.append(dict(k=k, x0=xs[i], x1=xs[i2 + 1], z0=ys[j], z1=ys[j2 + 1]))

data = dict(
    H=H, DOOR_H=DOOR_H, SILL=SILL, HEAD=HEAD, T=T, P=P,
    bounds=dict(x0=m.XW, x1=m.XE, z0=m.YN, z1=m.YS),
    rooms=rooms, cells=cells,
    doors=[dict(id=d['id'], gap=list(d['gap']), hinge=list(d['hinge']), closed=list(d['closed']), open=list(d['open'])) for d in DOORS],
    openings=[dict(rect=list(rc), kind=k) for rc, k in OPEN],
    mass=[list(r) for r in m.MASS], shafts=[list(s) for s in m.SHAFTS], closet=list(m.CLOSET_BOX),
    balconies=[list(b['rect']) for b in m.BALCONIES],
    consts=dict(XW=m.XW, XE=m.XE, YN=m.YN, YS=m.YS, YD=m.YD, HW=m.HW, E=E),
)
open(os.path.join(ROOT, 'game', 'scene-data.js'), 'w', encoding='utf-8').write('export default ' + json.dumps(data, separators=(',', ':')) + ';\n')
import collections
print('cells', len(cells), collections.Counter(c['k'] for c in cells), 'xs', len(xs), 'ys', len(ys))
