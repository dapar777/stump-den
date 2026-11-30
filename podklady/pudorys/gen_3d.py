"""3D (axonometric) view of the block build. Usage: gen_3d.py <out.dc.html> <jv|sz>
jv = camera in the south-east looking north-west, sz = the opposite corner.
"""
import math
import os
import sys

from blocks import g, CX, RY, NC, NR, H, ENTRANCE, BALCONY_DOORS, FURN, ROOM_LABELS

out, view = sys.argv[1], sys.argv[2]
FLIP = view == "sz"

S = 23.0
ELEV = math.radians(56)
A = S * math.sqrt(0.5)
B = A * math.sin(ELEV)
CZ = S * math.cos(ELEV)

C = dict(bg="#F6F4EF", ink="#1E2227", sub="#555B63", line="#C9C4B8")

# material: (top colour, side colour, opacity)
MAT = {
    "wall": ("#F4F5F5", "#E9EBEC", 1), "wood": ("#CDAA72", "#E9EBEC", 1), "tile": ("#D5E3E8", "#E9EBEC", 1),
    "slab": ("#CDAA72", "#E9EBEC", 1), "balcony": ("#C6C8CA", "#B3B6B9", 1),
    "closet": ("#A27B53", "#A27B53", 1), "glass": ("#A7D2F2", "#A7D2F2", 0.5), "door": ("#74502F", "#74502F", 1),
    "counter": ("#5D6268", "#F0F1F1", 1), "steel": ("#C5CACF", "#C5CACF", 1), "fridge": ("#E6E9EB", "#E6E9EB", 1),
    "white": ("#F8F8F6", "#F8F8F6", 1), "wtable": ("#F8F8F6", "#F8F8F6", 1), "dresser": ("#B78A58", "#B78A58", 1), "chair": ("#8C9299", "#8C9299", 1), "pot": ("#B4683F", "#B4683F", 1),
    "leaf": ("#6FA65F", "#6FA65F", 1), "table": ("#B78A58", "#B78A58", 1), "black": ("#3C4046", "#3C4046", 1),
    "pillow": ("#F4F1EA", "#F4F1EA", 1), "blanket": ("#8FA6BD", "#8FA6BD", 1), "kidbed": ("#E7BE5A", "#E7BE5A", 1),
    "cabinet": ("#DCCFB8", "#DCCFB8", 1), "bath": ("#BFE2F0", "#F6F6F5", 1), "dark": ("#5A4A3F", "#5A4A3F", 1),
    "shelf": ("#B08A5B", "#B08A5B", 1), "sofa": ("#7E8A97", "#7E8A97", 1), "rug": ("#D8C8AC", "#D8C8AC", 1),
}


def shade(hexc, k):
    r, gg, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return "#%02X%02X%02X" % (round(r * k), round(gg * k), round(b * k))


def cells(rect):
    c1, c2, r1, r2 = rect
    return {(c + CX, r + RY) for r in range(r1, r2 + 1) for c in range(c1, c2 + 1)}


# ---------- build the stacks ----------
bdoor = set().union(*[cells(r) for r in BALCONY_DOORS])
entr = cells(ENTRANCE)
stacks = [[[] for _ in range(NC)] for _ in range(NR)]
for r in range(NR):
    for c in range(NC):
        t, st = g[r][c], stacks[r][c]
        if t in ("wall", "shaft"):
            st.append((-1, H, "wall"))
        elif t == "closet":
            st += [(-1, 0, "slab"), (0, H, "closet")]
        elif t == "window":
            st += [(-1, 0, "wall"), (0, 4, "glass"), (4, H, "wall")] if (c, r) in bdoor else [(-1, 2, "wall"), (2, 4, "glass"), (4, H, "wall")]
        elif t == "door":
            st.append((-1, 0, "wood"))
            if (c, r) in entr:
                st.append((0, 4, "door"))
            st.append((4, H, "wall"))
        elif t in ("wood", "tile"):
            st.append((-1, 0, t))
        elif t == "balcony":
            st.append((-0.5, 0, "balcony"))
for (c1, c2, r1, r2, z0, z1, m) in FURN:
    for (c, r) in cells((c1, c2, r1, r2)):
        assert g[r][c] in ("wood", "tile"), (c - CX, r - RY, m, g[r][c])
        stacks[r][c].append((z0, z1, m))

types = g
if FLIP:
    types = [row[::-1] for row in g[::-1]]
    stacks = [row[::-1] for row in stacks[::-1]]


def P(x, y, z=0.0):
    return ((x - y) * A, (x + y) * B - z * CZ)


def segs_at(c, r):
    return stacks[r][c] if 0 <= c < NC and 0 <= r < NR else []


def typ(c, r):
    return types[r][c] if 0 <= c < NC and 0 <= r < NR else "out"


def exposed(seg, nb):
    z0, z1, m = seg
    iv = [(z0, z1)]
    for (n0, n1, nm) in nb:
        if nm == "glass" and m != "glass":
            continue
        nxt = []
        for (a, b) in iv:
            if n1 <= a or n0 >= b:
                nxt.append((a, b))
            else:
                if a < n0:
                    nxt.append((a, n0))
                if n1 < b:
                    nxt.append((n1, b))
        iv = nxt
    return [(a, b) for (a, b) in iv if b - a > 1e-6]


ops = []   # (style key, [(points, closed)])


def face(key, pts, joints=()):
    ops.append((key, [(pts, True)] + [(j, False) for j in joints]))


def side(c, r, which, a, b, m):
    top, sd, op = MAT[m]
    if which == "left":      # face on the plane y = r + 1
        p = lambda x, z: P(c + x, r + 1, z)
        col = shade(sd, 0.90)
    else:                    # face on the plane x = c + 1
        p = lambda x, z: P(c + 1, r + 1 - x, z)
        col = shade(sd, 0.77)
    joints = [[p(0, z), p(1, z)] for z in range(math.floor(a) + 1, math.ceil(b)) if a < z < b]
    face((col, op), [p(0, a), p(1, a), p(1, b), p(0, b)], joints)


def rail(p0, p1):
    (x0, y0), (x1, y1) = p0, p1
    quad = [P(x0, y0, 0), P(x1, y1, 0), P(x1, y1, 2), P(x0, y0, 2)]
    mid = ((x0 + x1) / 2, (y0 + y1) / 2)
    lines = [[P(x0, y0, 1), P(x1, y1, 1)], [P(mid[0], mid[1], 0), P(mid[0], mid[1], 2)]]
    ops.append(("rail", [(quad, True)] + [(l, False) for l in lines]))


CUT = float(os.environ.get("CUT", "99"))        # draw the build only up to this height (growth frames for the video)
LABELS = os.environ.get("LABELS", "1") == "1"


def draw():
    ops.clear()
    order = sorted((c + r, c, r) for r in range(NR) for c in range(NC) if stacks[r][c])
    for _, c, r in order:
        bal = typ(c, r) == "balcony"
        if bal and CUT >= 2:
            if typ(c, r - 1) == "out":
                rail((c, r), (c + 1, r))
            if typ(c - 1, r) == "out":
                rail((c, r), (c, r + 1))
        here = sorted(stacks[r][c])
        for seg in here:
            z0, z1, m = seg
            for (a, b) in exposed(seg, segs_at(c, r + 1)):
                side(c, r, "left", a, b, m)
            for (a, b) in exposed(seg, segs_at(c + 1, r)):
                side(c, r, "right", a, b, m)
            if not any(s[0] <= z1 < s[1] for s in here if s is not seg):
                top, sd, op = MAT[m]
                face((top, op), [P(c, r, z1), P(c + 1, r, z1), P(c + 1, r + 1, z1), P(c, r + 1, z1)])
        if bal and CUT >= 2:
            if typ(c, r + 1) == "out":
                rail((c, r + 1), (c + 1, r + 1))
            if typ(c + 1, r) == "out":
                rail((c + 1, r), (c + 1, r + 1))



draw()
full_pts = [p for _, subs in ops for pts, _ in subs for p in pts]
if CUT < H:
    stacks = [[[(z0, min(z1, CUT), m) for (z0, z1, m) in cell if z0 < CUT] for cell in row] for row in stacks]
    draw()

# ---------- layout ----------
allp = full_pts
minu, maxu = min(p[0] for p in allp), max(p[0] for p in allp)
minv, maxv = min(p[1] for p in allp), max(p[1] for p in allp)
GX, GY = 64, 176
bw, bh = maxu - minu, maxv - minv
PANEL_W = 300
px0 = round(GX + bw + 56)
W = px0 + PANEL_W + 64
H_ART = round(max(GY + bh + 64, 900))


def num(v):
    s = f"{v:.1f}"
    return s[:-2] if s.endswith(".0") else s


def sx(p):
    return (p[0] - minu + GX, p[1] - minv + GY)


def dstr(subs):
    parts = []
    for pts, closed in subs:
        q = [sx(p) for p in pts]
        parts.append("M" + num(q[0][0]) + " " + num(q[0][1]) + "L" + " ".join(num(x) + " " + num(y) for x, y in q[1:]) + ("z" if closed else ""))
    return "".join(parts)


svg = ['<g stroke="rgba(30,34,39,0.22)" stroke-width="0.6" stroke-linejoin="round">']
i = 0
while i < len(ops):
    key = ops[i][0]
    d = []
    while i < len(ops) and ops[i][0] == key:
        d.append(dstr(ops[i][1]))
        i += 1
    if key == "rail":
        svg.append(f'<path d="{"".join(d)}" fill="rgba(120,127,135,0.16)" stroke="#6F757D" stroke-width="0.9"></path>')
    else:
        col, op = key
        extra = f' fill-opacity="{op}"' if op != 1 else ""
        svg.append(f'<path d="{"".join(d)}" fill="{col}"{extra}></path>')
svg.append("</g>")

# ---------- labels ----------
lab = []


def pill(u, v, t, bold=False):
    w = round(7.0 * len(t) + 20)
    lab.append(f'<div style="position: absolute; left: {round(u - w / 2)}px; top: {round(v - 10)}px; width: {w}px; height: 20px; box-sizing: border-box; '
               f'background: rgba(255,255,255,0.9); border-radius: 10px; font-size: 12px; line-height: 20px; font-weight: {700 if bold else 600}; '
               f'color: {C["ink"]}; text-align: center; white-space: nowrap">{t}</div>')


def at(col, row, shift=0.0, z=0.0):
    x, y = col + CX, row + RY
    if FLIP:
        x, y = NC - x, NR - y
    return sx(P(x - shift, y - shift, z))


if LABELS:
    for (col, row, t) in ROOM_LABELS:
        u, v = at(col, row, 0.0 if t == "balkon" else 1.1)
        pill(u, v, t)
    u, v = at(10, 23.9, 0.0, 2.0) if not FLIP else at(10, 22.5, 0.0, 6.3)
    pill(u, v, "vchod", bold=True)


def sw(color, border=""):
    return f'<span style="flex: none; display: block; box-sizing: border-box; width: 20px; height: 20px; background: {color}; {border}"></span>'


B1 = "border: 1px solid rgba(30,34,39,0.25);"
blocks_items = [
    (sw(MAT["wall"][0], B1), "zdi", "bílý beton"),
    (sw(MAT["wood"][0], B1), "podlaha", "dubová prkna"),
    (sw(MAT["tile"][0], B1), "koupelna a WC", "leštěný diorit"),
    (sw(MAT["closet"][0]), "vestavěné skříně", "smrková prkna"),
    (sw(MAT["glass"][0]), "okna", "skleněné tabule"),
    (sw(MAT["balcony"][0], B1), "balkony", "hladký kámen"),
    (sw("rgba(120,127,135,0.16)", "border: 1.5px solid #6F757D;"), "zábradlí", "železné mříže"),
]
blocks_html = "".join(
    f'<div style="display: flex; align-items: center; gap: 12px">{s}<span style="flex: 1">{k}</span>'
    f'<span style="color: {C["ink"]}; font-weight: 600; white-space: nowrap">{v2}</span></div>' for s, k, v2 in blocks_items)
facts = [("Měřítko", "1 blok = 0,5 m"), ("Výška zdí", "5 bloků"), ("Strop", "skrytý"), ("Zábradlí", "2 bloky")]
fact_html = "".join(
    f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid {C["line"]}">'
    f'<span>{k}</span><span style="color: {C["ink"]}; font-weight: 600; white-space: nowrap">{v2}</span></div>' for k, v2 in facts)
H3 = f"margin: 0; font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 15px; line-height: 20px; font-weight: 600; color: {C['ink']}; letter-spacing: 0.02em"
panel = f'''<div style="position: absolute; left: {px0}px; top: {GY - 8}px; width: {PANEL_W}px; display: flex; flex-direction: column; gap: 30px; font-size: 14px; line-height: 20px; color: {C["sub"]}">
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="{H3}">Stavba</h2><div style="display: flex; flex-direction: column">{fact_html}</div></div>
<div style="display: flex; flex-direction: column; gap: 10px"><h2 style="{H3}">Navržené bloky</h2>{blocks_html}</div>
<p style="margin: 0">Nábytek je jen orientační, z jednoduchých bloků. Sklo až k podlaze jsou balkonové dveře; jejich poloha v okně je odhad.</p>
</div>'''

if FLIP:
    title = "3D náhled od severozápadu"
    sub = "Stejná stavba z opačné strany: vpředu kuchyň, koupelna a pracovna, vzadu obývák."
    aria = "Prostorový pohled na byt postavený z bloků, od severozápadu"
else:
    title = "3D náhled od jihovýchodu"
    sub = "Byt postavený z bloků, bez stropu: vpředu obývák a východní balkony, vzadu kuchyň."
    aria = "Prostorový pohled na byt postavený z bloků, od jihovýchodu"
head = f'''<div style="position: absolute; left: 64px; top: 56px; width: {W - 128}px; display: flex; flex-direction: column; gap: 8px">
<h1 style="margin: 0; font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 36px; line-height: 40px; font-weight: 700; color: {C["ink"]}; letter-spacing: -0.01em">{title}</h1>
<p style="margin: 0; font-size: 15px; line-height: 22px; color: {C["sub"]}">{sub}</p>
</div>'''
html = f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap">
<style>
body{{margin:0}}
a{{color:#1F5FD1}}a:hover{{color:#17479C}}
</style>
</helmet>
<div style="position: relative; width: {W}px; height: {H_ART}px; overflow: hidden; background: {C["bg"]}; font-family: Inter, system-ui, sans-serif; color: {C["ink"]}">
<svg role="img" aria-label="{aria}" width="{W}" height="{H_ART}" viewBox="0 0 {W} {H_ART}" style="position: absolute; left: 0; top: 0; width: {W}px; height: {H_ART}px">
{chr(10).join(svg)}
</svg>
{head}
{chr(10).join(lab)}
{panel}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H_ART}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
open(out, "w", encoding="utf-8").write(html)
print("written", out, len(html), "size", W, H_ART, "paths", len(svg) - 2)
