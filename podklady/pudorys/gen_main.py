import math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from model import *

S = 52.0                       # px per metre
XMIN, YMIN = XW - E_OUT - BAL, YN - E_OUT - BAL
OX, OY = 150, 250              # plan origin on the artboard
W, H = 1450, 1300

C = dict(bg="#F6F4EF", ink="#1E2227", sub="#555B63", wall="#23272D", wood="#F2E7D5", tile="#DCE8ED",
         furn="#7B818A", balcony="#E7E4DC", accent="#1F5FD1", mark="#B4490F", line="#C9C4B8", closet="#E4DCCD", dim="#6A7078")


def px(x):
    return round(OX + (x - XMIN) * S, 1)


def py(y):
    return round(OY + (y - YMIN) * S, 1)


def cz(v, nd=1):
    return f"{v:.{nd}f}".replace(".", ",")


svg = []   # svg elements
lab = []   # html label elements


def rect(x1, y1, x2, y2, **a):
    attrs = " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    svg.append(f'<rect x="{px(min(x1, x2))}" y="{py(min(y1, y2))}" width="{round(abs(x2 - x1) * S, 1)}" '
               f'height="{round(abs(y2 - y1) * S, 1)}" {attrs}></rect>')


def line(x1, y1, x2, y2, **a):
    attrs = " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    svg.append(f'<line x1="{px(x1)}" y1="{py(y1)}" x2="{px(x2)}" y2="{py(y2)}" {attrs}></line>')


def pline(x1, y1, x2, y2, **a):  # line in artboard px
    attrs = " ".join(f'{k.replace("_", "-")}="{v}"' for k, v in a.items())
    svg.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" {attrs}></line>')


def text(left, top, width, html, size=11, color=None, weight=400, align="center", extra="", lh=None):
    color = color or C["sub"]
    lh = lh or round(size * 1.3)
    lab.append(f'<div style="position: absolute; left: {round(left)}px; top: {round(top)}px; width: {round(width)}px; '
               f'font-size: {size}px; line-height: {lh}px; font-weight: {weight}; color: {color}; '
               f'text-align: {align}; {extra}">{html}</div>')


# ---------- balconies ----------
for b in BALCONIES:
    x1, y1, x2, y2 = b["rect"]
    rect(x1, y1, x2, y2, fill="url(#tiles)", stroke="#6F757D", stroke_width=2)
    text(px(x1), py((y1 + y2) / 2) - (8 if "<br>" not in b["label"] else 15), (x2 - x1) * S, b["label"], size=11, lh=15)

# ---------- walls and rooms ----------
for m in MASS:
    rect(*m, fill=C["wall"])
for key, r in ROOMS.items():
    pts = " ".join(f"{px(x)},{py(y)}" for x, y in r["poly"])
    svg.append(f'<polygon points="{pts}" fill="{C[r["floor"]]}"></polygon>')

# shafts + small closet in the hall block
for sh in SHAFTS:
    rect(*sh, fill="url(#hatch-dark)")
rect(*CLOSET_BOX, fill=C["closet"], stroke=C["wall"], stroke_width=1.5)

# ---------- door gaps ----------
for d in DOORS:
    rect(*d["gap"], fill=C["wood"])

# ---------- windows ----------
for w in WINDOWS:
    x1, y1, x2, y2 = w["rect"]
    rect(x1, y1, x2, y2, fill="#FFFFFF", stroke=C["accent"], stroke_width=1.2)
    if w["o"] == "h":
        ym = (y1 + y2) / 2
        line(x1, ym, x2, ym, stroke=C["accent"], stroke_width=1.2)
    else:
        xm = (x1 + x2) / 2
        line(xm, y1, xm, y2, stroke=C["accent"], stroke_width=1.2)

# ---------- furniture ----------
FILL = "rgba(255,255,255,0.62)"
for (x1, y1, x2, y2, label, kind) in F:
    if kind == "plant":
        svg.append(f'<circle cx="{px(x1)}" cy="{py(y1)}" r="{round(0.22 * S, 1)}" fill="#DCE8D2" stroke="#6E8F5E" stroke-width="1"></circle>')
        svg.append(f'<circle cx="{px(x1)}" cy="{py(y1)}" r="{round(0.09 * S, 1)}" fill="#6E8F5E"></circle>')
        continue
    if kind == "sofa":
        rect(x1, y1, x2, y2, fill=FILL, stroke=C["furn"], stroke_width=1, rx=7)
    elif kind == "rug":
        rect(x1, y1, x2, y2, fill="none", stroke=C["furn"], stroke_width=1, stroke_dasharray="4 4", rx=3)
    elif kind in ("wc", "sink", "chair", "washer"):
        rect(x1, y1, x2, y2, fill=FILL, stroke=C["furn"], stroke_width=1, rx=6)
        if kind == "washer":
            svg.append(f'<circle cx="{px((x1 + x2) / 2)}" cy="{py((y1 + y2) / 2)}" r="{round(0.17 * S, 1)}" fill="none" stroke="{C["furn"]}" stroke-width="1"></circle>')
    elif kind == "bath":
        rect(x1, y1, x2, y2, fill=FILL, stroke=C["furn"], stroke_width=1)
        rect(x1 + 0.08, y1 + 0.08, x2 - 0.08, y2 - 0.08, fill="none", stroke=C["furn"], stroke_width=1, rx=14)
    elif kind == "bed":
        rect(x1, y1, x2, y2, fill=FILL, stroke=C["furn"], stroke_width=1, rx=3)
        if (y2 - y1) > (x2 - x1):   # head at the top
            rect(x1 + 0.1, y1 + 0.1, (x1 + x2) / 2 - 0.05, y1 + 0.5, fill="none", stroke=C["furn"], stroke_width=1, rx=4)
            rect((x1 + x2) / 2 + 0.05, y1 + 0.1, x2 - 0.1, y1 + 0.5, fill="none", stroke=C["furn"], stroke_width=1, rx=4)
        else:                       # head at the right
            rect(x2 - 0.5, y1 + 0.1, x2 - 0.1, y2 - 0.1, fill="none", stroke=C["furn"], stroke_width=1, rx=4)
    elif kind == "tv":
        rect(x1, y1, x2, y2, fill=C["ink"])
    elif kind == "closet":
        rect(x1, y1, x2, y2, fill=C["closet"], stroke=C["furn"], stroke_width=1)
        rect(x1, y1, x2, y2, fill="url(#hatch-light)")
    else:
        rect(x1, y1, x2, y2, fill=FILL, stroke=C["furn"], stroke_width=1, rx=(2 if kind != "tall" else 0))
    if label:
        wpx, hpx = abs(x2 - x1) * S, abs(y2 - y1) * S
        if kind == "tv":
            text(px(x1), py(y2) + 3, wpx, label, size=11)
        elif kind == "rug":
            text(px(x1), py(y2) - 17, wpx, label, size=11)
        elif hpx > wpx * 1.6:   # tall narrow: vertical text
            lab.append(f'<div style="position: absolute; left: {round(px(x1) + wpx / 2 - 7)}px; top: {round(py(y1))}px; '
                       f'height: {round(hpx)}px; width: 14px; writing-mode: vertical-rl; font-size: 11px; line-height: 14px; '
                       f'color: {C["sub"]}; text-align: center">{label}</div>')
        else:
            text(px(x1) - 10, py((y1 + y2) / 2) - 7, wpx + 20, label, size=11)

# ---------- doors (leaf + swing arc) ----------
for d in DOORS:
    hx, hy = d["hinge"]; cx_, cy_ = d["closed"]; ox_, oy_ = d["open"]
    r = math.hypot(cx_ - hx, cy_ - hy) * S
    # sweep direction: sign of cross product (closed-hinge) x (open-hinge) in screen coords
    cr = (cx_ - hx) * (oy_ - hy) - (cy_ - hy) * (ox_ - hx)
    sweep = 1 if cr > 0 else 0
    svg.append(f'<path d="M {px(cx_)} {py(cy_)} A {round(r, 1)} {round(r, 1)} 0 0 {sweep} {px(ox_)} {py(oy_)}" fill="none" '
               f'stroke="{C["accent"]}" stroke-width="1" stroke-dasharray="3 3"></path>')
    line(hx, hy, ox_, oy_, stroke=C["accent"], stroke_width=2.4, stroke_linecap="round")

# ---------- dimension chains ----------
DIM = C["dim"]


def hdim(x1, x2, ypx, label, bold=False):
    a, b = px(x1), px(x2)
    pline(a, ypx, b, ypx, stroke=DIM, stroke_width=1)
    for t in (a, b):
        pline(t, ypx - 5, t, ypx + 5, stroke=DIM, stroke_width=1)
    text((a + b) / 2 - 60, ypx - 18, 120, label, size=12, color=C["ink"] if bold else C["sub"], weight=600 if bold else 400)


def vdim(y1, y2, xpx, label, side="left", bold=False):
    a, b = py(y1), py(y2)
    pline(xpx, a, xpx, b, stroke=DIM, stroke_width=1)
    for t in (a, b):
        pline(xpx - 5, t, xpx + 5, t, stroke=DIM, stroke_width=1)
    left = xpx - 20 if side == "left" else xpx + 5
    lab.append(f'<div style="position: absolute; left: {round(left)}px; top: {round((a + b) / 2 - 40)}px; width: 15px; height: 80px; '
               f'writing-mode: vertical-rl; transform: rotate(180deg); font-size: 12px; line-height: 15px; text-align: center; '
               f'color: {C["ink"] if bold else C["sub"]}; font-weight: {600 if bold else 400}">{label}</div>')


top1, top2 = OY - 24, OY - 58
hdim(XW, -P, top1, f"{cz(-P - XW)} m")
hdim(0, HW, top1, "3,0 m")
hdim(3.12, XE, top1, "3,5 m")
hdim(XW, XE, top2, f"{cz(XE - XW)} m", bold=True)
lx1, lx2 = OX - 24, OX - 58
vdim(YN, -P, lx1, f"{cz(-P - YN)} m")
vdim(0, 1.95, lx1, "1,95 m")
vdim(2.07, T, lx1, f"{cz(T - 2.07)} m")
vdim(YN, YS, lx2, f"{cz(YS - YN)} m", bold=True)
rx1 = px(XE + E_OUT + BAL) + 24
vdim(YN, YD, rx1, f"{cz(YD - YN)} m", side="right")
vdim(YD + P, 1.60, rx1, f"{cz(1.60 - YD - P)} m", side="right")
vdim(1.72, T, rx1, f"{cz(T - 1.72)} m", side="right")
vdim(T + P, YS, rx1, f"{cz(YS - T - P)} m", side="right")

# ---------- scale bar ----------
sb_y = py(YS + E_OUT) - 40
sb_x = px(XW - E_OUT - BAL)
for i in range(5):
    svg.append(f'<rect x="{round(sb_x + i * S, 1)}" y="{sb_y}" width="{S}" height="6" fill="{C["ink"] if i % 2 == 0 else "#FFFFFF"}" stroke="{C["ink"]}" stroke-width="1"></rect>')
for i in (0, 1, 2, 5):
    text(sb_x + i * S - 20, sb_y + 10, 40, f"{i} m" if i else "0", size=11)

# ---------- room labels ----------
areas = {}
for key, r in ROOMS.items():
    a = area(r["poly"])
    areas[key] = a
    lxp, lyp = px(r["label"][0]), py(r["label"][1])
    if key == "wc":
        text(lxp - 30, lyp - 10, 60,
             f'<b style="font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 15px; color: {C["ink"]}">WC</b>', size=11, lh=20)
    elif key == "koupelna":
        text(lxp - 60, lyp - 18, 120,
             f'<b style="font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 16px; color: {C["ink"]}">{r["name"]}</b>'
             f'<br>{r["dims"]}', size=12, lh=18)
    else:
        text(lxp - 80, lyp - 21, 160,
             f'<b style="font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 17px; color: {C["ink"]}">{r["name"]}</b>'
             f'<br>{r["dims"]} · {cz(a)} m²', size=12, lh=21)

# small notes inside the plan
text(px(-2.2) - 20, py(YN - E_OUT) - 17, 1.5 * S + 40, "okno s roletou", size=11)
text(px(-1.75) - 12, py(-0.72) - 17, 1.2 * S + 24, "trouba · lednice", size=11)
for sh in SHAFTS:
    x1, y1, x2, y2 = sh
    text(px(x1), py(y1), (x2 - x1) * S, "šachta", size=11, color="#FFFFFF",
         extra=f"height: {round((y2 - y1) * S)}px; display: flex; align-items: center; justify-content: center;")
text(px(1.05) - 6, py(4.40) - 16, 0.77 * S + 12, "zrcadlo", size=11)
cb = CLOSET_BOX
lab.append(f'<div style="position: absolute; left: {round(px((cb[0] + cb[2]) / 2) - 7)}px; top: {round(py(cb[1]))}px; '
           f'height: {round((cb[3] - cb[1]) * S)}px; width: 14px; writing-mode: vertical-rl; font-size: 11px; line-height: 14px; '
           f'color: {C["ink"]}; text-align: center">skříň</div>')
text(px(0.08) - 6, py(T + 0.25) + 5, 0.9 * S + 12, "vchod", size=12, color=C["ink"], weight=600)
text(px(1.2), py(0) + 5, 0.85 * S, "zrcátka", size=11)

# ---------- verification marks ----------
MARK_PX = [
    (1, px(3.05), py(-3.45)),
    (2, px(SH_E) + 6, py(SH_N) - 10),
    (3, px(-1.40) + 4, py(0.75) - 8),
    (4, px(2.27) + 6, py(YS - 1.25)),
    (5, px(XE + E_OUT + 1.0) - 10, py(1.45)),
]
for n, mx, my in MARK_PX:
    lab.append(f'<div style="position: absolute; left: {round(mx)}px; top: {round(my)}px; width: 20px; height: 20px; border-radius: 10px; '
               f'background: {C["mark"]}; color: #FFFFFF; font-size: 12px; line-height: 20px; font-weight: 600; text-align: center">{n}</div>')

# ---------- side panel ----------
ORDER = ["kuchyn", "predsin", "obyvak", "detsky", "pracovna", "loznice", "koupelna", "wc"]
rows = ""
for k in ORDER:
    r = ROOMS[k]
    rows += (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-bottom: 1px solid {C["line"]}">'
             f'<span style="color: {C["ink"]}">{r["name"]}</span><span style="white-space: nowrap">{cz(areas[k])} m²</span></div>')
total = sum(areas.values())
rows += (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 9px 0 0; font-weight: 600; color: {C["ink"]}">'
         f'<span>Celkem</span><span style="white-space: nowrap">≈ {round(total)} m²</span></div>')


def sw(inner):
    return (f'<span style="flex: none; width: 34px; height: 18px; display: flex; align-items: center; justify-content: center">{inner}</span>')


legend_items = [
    (sw(f'<span style="display: block; width: 34px; height: 8px; background: {C["wall"]}"></span>'), "zeď"),
    (sw(f'<span style="display: block; box-sizing: border-box; width: 34px; height: 10px; background: #FFFFFF; border: 1.2px solid {C["accent"]}"></span>'), "okno nebo balkonové dveře"),
    (sw(f'<svg aria-hidden="true" width="34" height="18" viewBox="0 0 34 18" style="display: block"><path d="M 30 16 A 14 14 0 0 0 16 2" fill="none" stroke="{C["accent"]}" stroke-width="1" stroke-dasharray="3 3"></path><line x1="16" y1="16" x2="16" y2="2" stroke="{C["accent"]}" stroke-width="2.4" stroke-linecap="round"></line></svg>'), "dveře a směr otevírání"),
    (sw(f'<span style="display: block; box-sizing: border-box; width: 34px; height: 14px; background: {C["closet"]}; border: 1px solid {C["furn"]}"></span>'), "vestavěná skříň"),
    (sw(f'<span style="display: block; width: 34px; height: 14px; background: repeating-linear-gradient(45deg, {C["wall"]} 0 4px, #8D949E 4px 5.5px)"></span>'), "šachta"),
    (sw(f'<span style="display: block; box-sizing: border-box; width: 34px; height: 14px; background: {C["balcony"]}; border: 2px solid #6F757D"></span>'), "balkon, dlažba 50 × 50 cm, zábradlí"),
    (sw(f'<span style="display: block; box-sizing: border-box; width: 34px; height: 14px; background: rgba(255,255,255,0.62); border: 1px solid {C["furn"]}; border-radius: 2px"></span>'), "nábytek — jen orientačně"),
    (sw(f'<span style="display: block; width: 20px; height: 20px; border-radius: 10px; background: {C["mark"]}; color: #FFFFFF; font-size: 12px; line-height: 20px; font-weight: 600; text-align: center">1</span>'), "místo k ověření"),
]
legend = "".join(f'<div style="display: flex; align-items: center; gap: 12px">{s}<span>{t}</span></div>' for s, t in legend_items)

checks = [
    "Hloubka kuchyně a jídelny. Podle fotek linky vychází kuchyň asi 3,8 m a jídelní část 2,5 m; z videa působily hlubší.",
    "Šachta v kuchyni je nově 1,3 × 0,9 m, revizní dvířka má z čela.",
    "Šachta v koupelně: poloha mezi záchodem a umyvadlem a velikost jsou odhad.",
    "Skříň v obýváku vpravo od dveří: hloubka asi 0,65 m, z toho polovina zapuštěná do zdi.",
    "Balkon u kuchyně a délka společného balkonu (7,5 m) jsou odhad.",
]
check_html = "".join(
    f'<div style="display: flex; gap: 10px; align-items: flex-start"><span style="flex: none; width: 20px; height: 20px; border-radius: 10px; '
    f'background: {C["mark"]}; color: #FFFFFF; font-size: 12px; line-height: 20px; font-weight: 600; text-align: center">{i + 1}</span>'
    f'<span>{t}</span></div>' for i, t in enumerate(checks))

panel_x = rx1 + 78
H3 = f"margin: 0; font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 15px; line-height: 20px; font-weight: 600; color: {C['ink']}; letter-spacing: 0.02em"
panel = f'''<div style="position: absolute; left: {panel_x}px; top: 168px; width: {W - panel_x - 64}px; display: flex; flex-direction: column; gap: 30px; font-size: 14px; line-height: 20px; color: {C["sub"]}">
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="{H3}">Místnosti</h2><div style="display: flex; flex-direction: column">{rows}</div></div>
<div style="display: flex; flex-direction: column; gap: 10px"><h2 style="{H3}">Legenda</h2>{legend}</div>
<div style="display: flex; flex-direction: column; gap: 12px"><h2 style="{H3}">K ověření</h2>{check_html}</div>
</div>'''

head = f'''<div style="position: absolute; left: 64px; top: 56px; width: 1160px; display: flex; flex-direction: column; gap: 8px">
<h1 style="margin: 0; font-family: &#39;Space Grotesk&#39;, system-ui, sans-serif; font-size: 36px; line-height: 40px; font-weight: 700; color: {C["ink"]}; letter-spacing: -0.01em">Půdorys bytu</h1>
<p style="margin: 0; font-size: 15px; line-height: 22px; color: {C["sub"]}">Druhá verze po zapracování podnětů a fotek. Rozměry jsou odhad s přesností asi ± 10 %; nahoře je kuchyň, stejně jako na náčrtu.</p>
</div>'''

defs = f'''<defs>
<pattern id="hatch-dark" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="{C["wall"]}"></rect><line x1="0" y1="0" x2="0" y2="7" stroke="#8D949E" stroke-width="1.6"></line></pattern>
<pattern id="tiles" width="{S / 2}" height="{S / 2}" patternUnits="userSpaceOnUse" x="{OX}" y="{OY}"><rect width="{S / 2}" height="{S / 2}" fill="{C["balcony"]}"></rect><path d="M {S / 2} 0 L 0 0 L 0 {S / 2}" fill="none" stroke="#C9C5BA" stroke-width="1"></path></pattern>
<pattern id="hatch-light" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#B5AA96" stroke-width="1"></line></pattern>
</defs>'''

html = f'''<!doctype html>
<html lang="cs">
<head>
<meta charset="utf-8">
<title>Půdorys bytu v metrech</title>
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
<svg role="img" aria-label="Půdorys bytu: nahoře kuchyň s jídelnou, uprostřed předsíň, vlevo koupelna a pracovna, vpravo ložnice a dětský pokoj, dole obývák" width="{W}" height="{H}" viewBox="0 0 {W} {H}" style="position: absolute; left: 0; top: 0; width: {W}px; height: {H}px">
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
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w", encoding="utf-8").write(html)
print("written", out, len(html), "bytes;", "total area", round(total, 1))
for k in ORDER:
    print(f"  {k:10s} {areas[k]:.1f}")
