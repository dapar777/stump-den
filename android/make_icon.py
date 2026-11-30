"""Launcher icon for the game: a steaming mug in a little house, in the Stump Labs cream and dark grey.

Writes android/app/res/mipmap-*/ic_launcher.png. Needs Pillow.
"""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
S = 768
im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
ink = (66, 62, 57, 255)
cream = (247, 245, 240, 255)
d.rounded_rectangle([24, 24, S - 24, S - 24], 150, fill=cream)
d.line([(150, 380), (384, 170), (618, 380)], fill=ink, width=34, joint='curve')
d.rounded_rectangle([200, 372, 568, 640], 22, outline=ink, width=30)
d.rounded_rectangle([298, 430, 452, 600], 26, fill=(242, 163, 58, 255), outline=ink, width=22)
d.arc([430, 462, 530, 566], -80, 80, fill=ink, width=22)
for x in (340, 408):
    d.arc([x - 22, 290, x + 22, 350], 250, 110, fill=ink, width=14)
    d.arc([x - 22, 338, x + 22, 398], 70, 290, fill=ink, width=14)
for name, px in (('mipmap-xhdpi', 96), ('mipmap-xxhdpi', 144), ('mipmap-xxxhdpi', 192)):
    folder = os.path.join(HERE, 'app', 'res', name)
    os.makedirs(folder, exist_ok=True)
    im.resize((px, px), Image.LANCZOS).save(os.path.join(folder, 'ic_launcher.png'))
print('icon written')
