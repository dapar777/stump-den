"""Metric model of the flat (metres), version 2 (after the owner's feedback and photos).
X grows east (right), Y grows south (down). Origin: inner north-west corner of the hall.
"""

T = 6.2          # hall length north-south
HW = 3.0         # hall width
E_OUT = 0.35     # exterior wall thickness
P = 0.12         # partition thickness
BAL = 2.0        # balcony depth

XW = -3.70       # inner face of west facade
XE = 6.62        # inner face of east facade
YN = -3.90       # inner face of north facade
YD = -1.40       # dining south wall (kitchen side)
YS = T + P + 4.88  # living room south inner face

SH_E, SH_N = 2.35, -2.30                     # kitchen shaft: east face, north face
SHAFTS = [
    (1.05, SH_N, SH_E, YD),                  # kitchen shaft (above the WC)
    (-2.30, -P, -1.40, 0.75),                # bathroom shaft (between toilet and basin)
    (1.05, 4.40, 1.82, 5.25),                # block between the entrance and the living-room door
]
CLOSET_BOX = (1.40, 5.25, 1.82, T)           # small built-in closet: only the half facing the living-room door

ROOMS = {
    "kuchyn": dict(
        name="Kuchyň + jídelna", floor="wood",
        poly=[(XW, YN), (XE, YN), (XE, YD), (SH_E, YD), (SH_E, SH_N), (1.05, SH_N), (1.05, -P), (XW, -P)],
        label=(-0.75, -2.05), dims="10,3 × 3,8 / 2,5 m"),
    "wc": dict(
        name="WC", floor="tile",
        poly=[(1.17, YD + P), (2.97, YD + P), (2.97, -P), (1.17, -P)],
        label=(2.28, -0.62), dims="1,8 × 1,2 m"),
    "loznice": dict(
        name="Ložnice", floor="wood",
        poly=[(3.12, YD + P), (XE, YD + P), (XE, 1.60), (3.12, 1.60)],
        label=(4.77, -0.15), dims="3,5 × 2,9 m"),
    "predsin": dict(
        name="Předsíň", floor="wood",
        poly=[(0, 0), (HW, 0), (HW, T), (1.82, T), (1.82, 4.40), (1.05, 4.40), (1.05, T),
              (-0.65, T), (-0.65, 3.45), (0, 3.45)],
        label=(1.25, 2.55), dims="3,0 × 6,2 m"),
    "koupelna": dict(
        name="Koupelna", floor="tile",
        poly=[(XW, 0), (-2.30, 0), (-2.30, 0.75), (-1.40, 0.75), (-1.40, 0), (-P, 0), (-P, 1.95), (XW, 1.95)],
        label=(-1.95, 1.13), dims="3,6 × 1,95 m"),
    "pracovna": dict(
        name="Pracovna", floor="wood",
        poly=[(XW, 2.07), (-P, 2.07), (-P, 3.30), (-0.77, 3.30), (-0.77, T), (XW, T)],
        label=(-2.35, 3.55), dims="3,6 × 4,1 m"),
    "detsky": dict(
        name="Dětský pokoj", floor="wood",
        poly=[(3.12, 1.72), (XE, 1.72), (XE, T), (3.12, T)],
        label=(5.05, 2.85), dims="3,5 × 4,5 m"),
    "obyvak": dict(
        name="Obývák", floor="wood",
        poly=[(1.94, T + P), (XE, T + P), (XE, YS), (1.94, YS)],
        label=(4.45, 7.30), dims="4,7 × 4,9 m"),
}


def area(poly):
    s = 0.0
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


MASS = [
    (XW - E_OUT, YN - E_OUT, XE + E_OUT, T + 0.25),
    (1.50, T, XE + E_OUT, YS + E_OUT),
]

# balconies: rect + label position
BALCONIES = [
    dict(rect=(1.90, YN - E_OUT - BAL, 5.90, YN - E_OUT), label="balkon 2 × 4 m"),
    dict(rect=(XW - E_OUT - BAL, 2.20, XW - E_OUT, 6.20), label="balkon<br>2 × 4 m"),
    dict(rect=(XE + E_OUT, YD + P - 0.02, XE + E_OUT + BAL, T), label="balkon<br>2 × 7,5 m"),
    dict(rect=(XE + E_OUT, YS - 4.0, XE + E_OUT + BAL, YS), label="balkon<br>2 × 4 m"),
]

DOORS = [
    dict(id="kuchyn", gap=(0.15, -P, 0.95, 0), hinge=(0.95, -P), closed=(0.15, -P), open=(0.95, -0.92)),
    dict(id="wc", gap=(2.25, -P, 2.85, 0), hinge=(2.85, -P), closed=(2.25, -P), open=(2.85, -0.72)),
    dict(id="loznice", gap=(HW, 0.30, 3.12, 1.10), hinge=(3.12, 1.10), closed=(3.12, 0.30), open=(3.92, 1.10)),
    dict(id="koupelna", gap=(-P, 0.95, 0, 1.65), hinge=(-P, 1.65), closed=(-P, 0.95), open=(-0.82, 1.65)),
    dict(id="pracovna", gap=(-P, 2.30, 0, 3.10), hinge=(-P, 2.30), closed=(-P, 3.10), open=(-0.92, 2.30)),
    dict(id="detsky", gap=(HW, 3.30, 3.12, 4.10), hinge=(3.12, 4.10), closed=(3.12, 3.30), open=(3.92, 4.10)),
    dict(id="obyvak", gap=(2.05, T, 2.85, T + P), hinge=(2.05, T + P), closed=(2.85, T + P), open=(2.05, T + P + 0.80)),
    dict(id="vchod", gap=(0.08, T, 0.98, T + 0.25), hinge=(0.08, T), closed=(0.98, T), open=(0.08, T - 0.90)),
]

WINDOWS = [
    dict(id="roleta", rect=(-2.20, YN - E_OUT, -0.70, YN), o="h"),
    dict(id="balk_kuchyn", rect=(3.30, YN - E_OUT, 4.50, YN), o="h"),
    dict(id="jidelna", rect=(XE, -3.50, XE + E_OUT, -1.90), o="v"),
    dict(id="loznice", rect=(XE, -0.15, XE + E_OUT, 0.85), o="v"),
    dict(id="detsky", rect=(XE, 3.00, XE + E_OUT, 4.60), o="v"),
    dict(id="obyvak", rect=(XE, 8.50, XE + E_OUT, 10.20), o="v"),
    dict(id="pracovna", rect=(XW - E_OUT, 2.90, XW, 5.00), o="v"),
]

F = []


def f(x1, y1, x2, y2, label=None, kind="box"):
    F.append((x1, y1, x2, y2, label, kind))


# kitchen: U-shaped counter, then the chest freezer under the window
f(XW, -0.72, -1.75, -P, None, "counter")                     # left side: hob
f(XW, YN, XW + 0.60, -0.72, "linka do U", "counter")         # back side: sink, dishwasher, drawers
f(XW + 0.60, YN, XW + 1.50, YN + 0.60, None, "counter")      # short right side: coffee machine
f(-1.75, -0.72, -1.15, -P, None, "tall")                     # oven tower
f(-1.15, -0.72, -0.55, -P, None, "tall")                     # fridge
f(XW + 1.60, YN + 0.05, XW + 3.10, YN + 0.72, "mrazák", "box")
f(-0.50, YN + 0.10, -0.05, YN + 0.55, None, "chair")
f(3.95, -3.35, 5.95, -2.35, "jídelní stůl", "box")
f(2.45, -2.05, 4.05, YD, "psací stůl", "box")
f(5.70, -2.05, XE, YD, "stolek", "box")
f(0.72, YN + 0.32, None, None, None, "plant")
f(1.50, YN + 0.32, None, None, None, "plant")
f(6.25, YN + 0.37, None, None, None, "plant")
f(4.85, YD - 0.30, None, None, None, "plant")
# wc
f(1.17, -0.93, 1.72, -0.50, None, "wc")
f(2.05, YD + P, 2.47, YD + P + 0.32, None, "sink")
# bedroom
f(3.87, YD + P, 5.67, YD + P + 2.10, None, "bed")
f(3.38, YD + P, 3.82, YD + P + 0.43, None, "box")
f(5.72, YD + P, 6.16, YD + P + 0.43, None, "box")
f(4.25, 1.12, 5.05, 1.60, "komoda", "box")
# hall
f(2.45, 1.40, HW, 2.40, "skříň", "tall")
f(2.52, 2.47, HW, 2.85, None, "chair")
f(2.52, 2.89, HW, 3.27, None, "chair")
f(-0.65, 3.45, 0, 5.75, "šatní skříň", "closet")
# bathroom
f(XW, 0.12, XW + 0.75, 1.83, "vana", "bath")
f(-2.90, 0.0, -2.36, 0.42, None, "sink")
f(-1.30, 0.0, -0.88, 0.55, None, "wc")
f(-0.72, 0.04, -P, 0.64, None, "washer")
f(-2.75, 1.50, -0.95, 1.95, "skříňky", "box")
# study
f(-1.17, 3.30, -0.77, 5.00, "knihovna", "tall")
f(-1.55, 5.05, -0.77, T - 0.05, "stůl", "box")
f(-2.12, 5.35, -1.66, 5.81, None, "chair")
f(-2.90, 2.07, -1.40, 2.67, "skříň", "tall")
f(XW + 0.05, T - 0.95, XW + 0.90, T - 0.10, "křeslo", "sofa")
f(XW + 1.00, 4.55, XW + 1.55, 5.10, None, "box")
# kids
f(4.55, T - 0.95, 6.58, T, "postel", "bed")
f(3.96, T - 0.42, 4.52, T, None, "box")
f(3.14, T - 0.50, 3.93, T, "komoda", "box")
f(3.12, 1.82, 3.82, 3.22, "stůl", "box")
f(4.10, 1.72, 5.30, 2.12, "police", "tall")
f(4.05, 3.45, 6.05, 4.85, "koberec", "rug")
# living room: built-in wardrobes on the south and west walls, sofa half a metre in front
f(1.94, YS - 0.65, XE, YS, "vestavěná skříň", "closet")
f(1.61, T + P + 1.05, 2.27, YS - 0.65, "vestavěná skříň", "closet")
f(3.20, YS - 2.10, 6.20, YS - 1.15, "sedačka", "sofa")
f(5.20, YS - 2.85, 6.20, YS - 2.10, None, "sofa")
f(4.00, YS - 2.85, 4.65, YS - 2.25, None, "box")
f(3.60, T + P, 5.00, T + P + 0.10, "TV", "tv")
f(6.28, T + P + 0.36, None, None, None, "plant")
