"""Block grid of the flat (1 block = 0.5 m), shared by the 2D block plan and the 3D view.
Building coordinates: column 0 / row 0 is the outer north-west wall corner; the grid is padded
by CX columns and RY rows so the balconies fit.
"""

CX, RY = 4, 4
NC, NR = 32, 38
H = 5                            # wall height in blocks

g = [["out"] * NC for _ in range(NR)]


def fill(c1, c2, r1, r2, v):     # building coordinates, inclusive
    for r in range(r1, r2 + 1):
        for c in range(c1, c2 + 1):
            g[r + RY][c + CX] = v


# balconies first (kitchen, study, bedroom + kids, living room)
fill(13, 20, -4, -1, "balcony"); fill(-4, -1, 14, 21, "balcony"); fill(24, 27, 7, 21, "balcony"); fill(24, 27, 25, 32, "balcony")
fill(0, 23, 0, 22, "wall"); fill(12, 23, 22, 33, "wall")
fill(1, 10, 1, 8, "wood"); fill(11, 22, 1, 3, "wood"); fill(14, 22, 4, 5, "wood")     # kitchen + dining
fill(11, 13, 4, 5, "shaft")                                                           # kitchen shaft
fill(12, 14, 7, 8, "tile")                                                            # wc
fill(16, 22, 7, 12, "wood")                                                           # bedroom
fill(9, 14, 10, 21, "wood"); fill(11, 12, 18, 19, "shaft")                            # hall + shaft block
fill(11, 11, 20, 21, "wall"); fill(12, 12, 20, 21, "closet")                          # wall by the entrance, closet by the living-room door
fill(8, 8, 17, 20, "closet"); fill(8, 8, 21, 21, "wood")                              # wardrobe niche
fill(1, 7, 10, 13, "tile"); fill(4, 5, 10, 11, "shaft")                               # bathroom + shaft
fill(1, 7, 15, 16, "wood"); fill(1, 6, 17, 21, "wood")                                # study
fill(16, 22, 14, 21, "wood")                                                          # kids
fill(13, 22, 23, 32, "wood"); fill(13, 22, 32, 32, "closet"); fill(13, 13, 25, 31, "closet")  # living + wardrobes

DOORS = [(9, 10, 9, 9), (13, 14, 9, 9), (15, 15, 10, 11), (8, 8, 12, 13), (8, 8, 15, 16),
         (15, 15, 16, 17), (13, 14, 22, 22), (9, 10, 22, 22)]
ENTRANCE = (9, 10, 22, 22)
WINDOWS = [(4, 6, 0, 0), (16, 18, 0, 0), (23, 23, 2, 4), (23, 23, 9, 10), (23, 23, 16, 18),
           (23, 23, 28, 30), (0, 0, 16, 19)]
# window cells glazed down to the floor (balcony doors) -- position within each window is a guess
BALCONY_DOORS = [(16, 18, 0, 0), (0, 0, 16, 17), (23, 23, 9, 10), (23, 23, 16, 17), (23, 23, 28, 29)]

for d in DOORS:
    fill(*d, "door")
for w in WINDOWS:
    fill(*w, "window")

# ---------- furniture as block volumes: (c1, c2, r1, r2, z0, z1, material) ----------
FURN = [
    # kitchen: U-shaped counter, oven tower + fridge by the door, freezer under the window
    (1, 1, 1, 8, 0, 2, "counter"), (2, 4, 8, 8, 0, 2, "counter"), (2, 3, 1, 1, 0, 2, "counter"),
    (5, 5, 8, 8, 0, 4, "steel"), (6, 6, 8, 8, 0, 4, "fridge"),
    (4, 6, 1, 1, 0, 2, "white"),
    (8, 8, 1, 1, 0, 1, "chair"),
    (10, 10, 1, 1, 0, 1, "pot"), (10, 10, 1, 1, 1, 3, "leaf"),
    (12, 12, 1, 1, 0, 1, "pot"), (12, 12, 1, 1, 1, 3, "leaf"),
    (22, 22, 1, 1, 0, 1, "pot"), (22, 22, 1, 1, 1, 4, "leaf"),
    # dining
    (18, 21, 2, 3, 0, 2, "table"),
    (14, 16, 5, 5, 0, 2, "black"),
    (21, 22, 5, 5, 0, 2, "table"),
    (19, 19, 5, 5, 0, 1, "pot"), (19, 19, 5, 5, 1, 3, "leaf"),
    # wc
    (12, 12, 8, 8, 0, 1, "white"), (14, 14, 7, 7, 0, 2, "white"),
    # bedroom
    (18, 21, 7, 7, 0, 1.3, "pillow"), (18, 21, 8, 10, 0, 1, "blanket"),
    (17, 17, 7, 7, 0, 1, "table"), (22, 22, 7, 7, 0, 1, "table"),
    (18, 19, 12, 12, 0, 2, "dresser"),
    # hall
    (14, 14, 13, 14, 0, 4, "cabinet"), (14, 14, 15, 15, 0, 1, "chair"),
    # bathroom
    (1, 2, 10, 13, 0, 1, "bath"),
    (3, 3, 10, 10, 0, 2, "white"), (6, 6, 10, 10, 0, 1, "white"), (7, 7, 10, 10, 0, 2, "steel"),
    (3, 6, 13, 13, 0, 2, "cabinet"),
    # study
    (3, 5, 15, 15, 0, 4, "dark"),
    (6, 6, 17, 19, 0, 5, "shelf"),
    (5, 6, 21, 21, 0, 2, "table"), (5, 5, 20, 20, 0, 1, "chair"),
    (1, 2, 20, 21, 0, 1, "sofa"), (1, 1, 20, 21, 1, 2, "sofa"),
    (3, 3, 18, 18, 0, 2, "wtable"),
    # kids
    (19, 22, 20, 21, 0, 1, "kidbed"), (22, 22, 20, 21, 1, 1.3, "pillow"),
    (18, 18, 21, 21, 0, 1, "table"), (16, 17, 21, 21, 0, 2, "dresser"),
    (16, 16, 14, 15, 0, 2, "wtable"),
    (18, 20, 14, 14, 0, 4, "shelf"),
    (18, 21, 17, 19, 0, 0.12, "rug"),
    # living room: sofa half a metre in front of the back wardrobe, chaise on the window side
    (16, 21, 30, 30, 0, 2, "sofa"), (16, 21, 29, 29, 0, 1, "sofa"), (20, 21, 27, 28, 0, 1, "sofa"),
    (17, 18, 27, 27, 0, 1, "table"),
    (17, 19, 23, 23, 2, 4, "black"),
    (22, 22, 23, 23, 0, 1, "pot"), (22, 22, 23, 23, 1, 3, "leaf"),
]

ROOM_LABELS = [   # (column, row, text) -- centre of the label in building coordinates
    (6, 5, "Kuchyň"), (17.5, 3, "Jídelna"), (13.5, 8, "WC"), (19.5, 10.5, "Ložnice"), (12, 14.5, "Předsíň"),
    (4.5, 12, "Koupelna"), (4, 18.5, "Pracovna"), (19.5, 17.5, "Dětský pokoj"), (18.5, 26.5, "Obývák"),
    (17, -2, "balkon"), (-2, 18, "balkon"), (26, 14, "balkon"), (26, 29, "balkon"),
]
