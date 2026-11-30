import os, sys
CX, RY = 4, 4                    # offset of the building inside the grid (room for balconies)
NC, NR = 32, 38
CELL = 24
GX, GY = 110, 210
W, H = 1330, 1210
C = dict(bg="#F6F4EF", ink="#1E2227", sub="#555B63", wall="#2B3037", wood="#DDBF93", tile="#BCD2DB",
         closet="#A98058", window="#7FB6EE", door="#1F5FD1", line="#C9C4B8", balcony="#D8D5CC")

from blocks import g

svg, lab = [], []
X = lambda c: GX + (c + CX) * CELL      # building column -> px
Y = lambda r: GY + (r + RY) * CELL
col = dict(wall=C["wall"], wood=C["wood"], tile=C["tile"], closet=C["closet"], window=C["window"], door=C["wood"],
           shaft=C["wall"], balcony=C["balcony"])
for r in range(NR):
    c = 0
    while c < NC:
        v = g[r][c]; c2 = c
        while c2 + 1 < NC and g[r][c2 + 1] == v:
            c2 += 1
        if v != "out":
            svg.append(f'<rect x="{GX + c * CELL}" y="{GY + r * CELL}" width="{(c2 - c + 1) * CELL}" height="{CELL}" fill="{col[v]}"></rect>')
        c = c2 + 1
for r in range(NR):
    for c in range(NC):
        x, y, v = GX + c * CELL, GY + r * CELL, g[r][c]
        if v == "shaft":
            svg.append(f'<rect x="{x}" y="{y}" width="{CELL}" height="{CELL}" fill="url(#bhatch)"></rect>')
        if v == "door":
            svg.append(f'<rect x="{x + 3}" y="{y + 3}" width="{CELL - 6}" height="{CELL - 6}" fill="none" stroke="{C["door"]}" stroke-width="2"></rect>')
        if v != "out":
            light = v in ("wall", "shaft")
            svg.append(f'<rect x="{x + 0.5}" y="{y + 0.5}" width="{CELL - 1}" height="{CELL - 1}" fill="none" '
                       f'stroke="{"rgba(255,255,255,0.14)" if light else "rgba(30,34,39,0.16)"}" stroke-width="1"></rect>')

def text(left, top, width, html, size=12, color=None, weight=400, align="center", lh=None, extra=""):
    color = color or C["sub"]; lh = lh or round(size * 1.35)
    lab.append(f'<div style="position: absolute; left: {round(left)}px; top: {round(top)}px; width: {round(width)}px; font-size: {size}px; '
               f'line-height: {lh}px; font-weight: {weight}; color: {color}; text-align: {align}; {extra}">{html}</div>')

for c in range(0, NC + 1, 4):
    text(GX + c * CELL - 20, GY - 22, 40, str(c), size=11)
    svg.append(f'<line x1="{GX + c * CELL}" y1="{GY - 6}" x2="{GX + c * CELL}" y2="{GY}" stroke="{C["sub"]}" stroke-width="1"></line>')
for r in range(0, NR + 1, 4):
    text(GX - 40, GY + r * CELL - 8, 30, str(r), size=11, align="right")
    svg.append(f'<line x1="{GX - 6}" y1="{GY + r * CELL}" x2="{GX}" y2="{GY + r * CELL}" stroke="{C["sub"]}" stroke-width="1"></line>')

INK = "#33261A"
def room(cc, rc, name, dims, w=150):
    text(X(cc) - w / 2, Y(rc) - 20, w,
         f'<b style="font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 16px; color: {C["ink"]}">{name}</b><br>{dims}',
         size=12, color=INK, lh=20)

room(5.5, 4.5, "Kuchyň", "10 × 8 bloků")
room(18.5, 2.6, "Jídelna", "9 × 5 bloků")
room(13.5, 8, "WC", "3 × 2", w=72)
room(19.5, 10, "Ložnice", "7 × 6 bloků")
room(12, 14, "Předsíň", "6 × 12 bloků")
room(4.5, 13.05, "Koupelna", "7 × 4 bloky")
room(3.8, 19, "Pracovna", "7 × 7 bloků")
room(19.5, 18.6, "Dětský pokoj", "7 × 8 bloků")
room(18.5, 27.5, "Obývák", "9 × 9 bloků")
def white(c1, r1, cols, rows, t):
    text(X(c1), Y(r1), cols * CELL, t, size=11, color="#FFFFFF", lh=13,
         extra=f"height: {rows * CELL}px; display: flex; align-items: center; justify-content: center;")
white(11, 4, 3, 2, "šachta"); white(4, 10, 2, 2, "šachta"); white(11, 18, 2, 2, "šachta")
white(13, 32, 10, 1, "vestavěná skříň")
for (c, r1, rows, t) in [(8, 17, 4, "šatní skříň"), (13, 25, 7, "vestavěná skříň"), (12, 20, 2, "skříň")]:
    lab.append(f'<div style="position: absolute; left: {X(c) + 5}px; top: {Y(r1)}px; width: 14px; height: {rows * CELL}px; writing-mode: vertical-rl; '
               f'font-size: 11px; line-height: 14px; color: #FFFFFF; text-align: center">{t}</div>')
for (c1, r1, cols, rows) in [(13, -4, 8, 4), (-4, 14, 4, 8), (24, 7, 4, 15), (24, 25, 4, 8)]:
    text(X(c1), Y(r1) + rows * CELL / 2 - 8, cols * CELL, "balkon", size=11, color=C["ink"])
text(X(9) - 10, Y(23) + 5, 2 * CELL + 20, "vchod", size=12, color=C["ink"], weight=600)

def sw(color, border=""):
    return f'<span style="flex: none; display: block; box-sizing: border-box; width: 20px; height: 20px; background: {color}; {border}"></span>'

legend_items = [
    (sw(C["wall"]), "zeď, tloušťka 1 blok"),
    (sw(f"repeating-linear-gradient(45deg, {C['wall']} 0 4px, #8D949E 4px 5.5px)"), "šachta"),
    (sw(C["wood"], "border: 1px solid rgba(30,34,39,0.25);"), "dřevěná podlaha"),
    (sw(C["tile"], "border: 1px solid rgba(30,34,39,0.25);"), "dlažba"),
    (sw(C["window"]), "okno nebo balkonové dveře"),
    (sw(C["wood"], f"border: 2px solid {C['door']};"), "dveře, průchod 2 bloky"),
    (sw(C["closet"]), "vestavěná skříň"),
    (sw(C["balcony"], "border: 1px solid rgba(30,34,39,0.25);"), "balkon, 1 dlaždice = 1 blok"),
]
legend = "".join(f'<div style="display: flex; align-items: center; gap: 12px">{s}<span>{t}</span></div>' for s, t in legend_items)
facts = [("Měřítko", "1 blok = 0,5 m"), ("Byt", "24 × 34 bloků"), ("S balkony", "32 × 38 bloků"), ("Výška stropu", "5 bloků"), ("Dveře", "2 × 4 bloky")]
fact_html = "".join(
    f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid {C["line"]}">'
    f'<span>{k}</span><span style="color: {C["ink"]}; font-weight: 600; white-space: nowrap">{v}</span></div>' for k, v in facts)
H3 = f"margin: 0; font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 15px; line-height: 20px; font-weight: 600; color: {C['ink']}; letter-spacing: 0.02em"
px0 = GX + NC * CELL + 64
panel = f'''<div style="position: absolute; left: {px0}px; top: {GY - 32}px; width: {W - px0 - 64}px; display: flex; flex-direction: column; gap: 30px; font-size: 14px; line-height: 20px; color: {C["sub"]}">
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="{H3}">Stavba</h2><div style="display: flex; flex-direction: column">{fact_html}</div></div>
<div style="display: flex; flex-direction: column; gap: 10px"><h2 style="{H3}">Legenda</h2>{legend}</div>
<p style="margin: 0">Vnitřní rozměry místností jsou zaokrouhlené na půl metru. Zdi zabírají celý blok, proto je byt celkově o něco větší.</p>
</div>'''
head = f'''<div style="position: absolute; left: 64px; top: 56px; width: {W - 128}px; display: flex; flex-direction: column; gap: 8px">
<h1 style="margin: 0; font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 36px; line-height: 40px; font-weight: 700; color: {C["ink"]}; letter-spacing: -0.01em">Půdorys v blocích</h1>
<p style="margin: 0; font-size: 15px; line-height: 22px; color: {C["sub"]}">Podle tohoto rastru se postaví svět v Minecraftu. Jeden čtvereček je jeden blok, tedy půl metru.</p>
</div>'''
defs = '<defs><pattern id="bhatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#8D949E" stroke-width="1.6"></line></pattern></defs>'
html = f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<title>Půdorys bytu v blocích</title>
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
<div style="position: relative; width: {W}px; height: {H}px; overflow: hidden; background: {C["bg"]}; font-family: Inter, system-ui, sans-serif; color: {C["ink"]}">
<svg role="img" aria-label="Půdorys bytu převedený na rastr bloků včetně balkonů" width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="position: absolute; left: 0; top: 0; width: {W}px; height: {H}px">
{defs}
{chr(10).join(svg)}
</svg>
{head}
{chr(10).join(lab)}
{panel}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
out = sys.argv[1]
open(out, "w", encoding="utf-8").write(html)
print("written", out, len(html))
