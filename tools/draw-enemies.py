"""Draw the original enemy sheet. Cells are 32 px, rows are species.
Columns 0–1 idle and 2–3 walking. All colors include explicit alpha.
Requires Pillow. Run from the repository root.
"""
from PIL import Image, ImageDraw

OUTLINE = '#211b31'
SHADE = '#372644'
GOLD = '#ffcf70'
WHITE = '#fff1c7'

def frame(kind, pose):
    im = Image.new('RGBA', (32, 32))
    d = ImageDraw.Draw(im)
    def poly(points, color):
        d.polygon(points, fill=color, outline=OUTLINE)
    def line(points, color):
        d.line(points, fill=color, width=1)
    def rect(box, color):
        d.rectangle(box, fill=color)
    walk = pose >= 2
    step = pose % 2
    bob = -1 if step and not walk else 0
    if kind == 0:  # Emberhorn, a horned lava crawler
        poly([(5,24),(7,17+bob),(11,12+bob),(20,12+bob),(25,17+bob),(28,24),(25,27),(7,27)], '#b43e45')
        poly([(8,19+bob),(11,13+bob),(19,13+bob),(24,18+bob),(19,17+bob),(15,20+bob)], '#f47842')
        poly([(10,14+bob),(8,7+bob),(13,11+bob),(15,14+bob)], GOLD)
        poly([(19,13+bob),(23,8+bob),(23,15+bob)], GOLD)
        rect((12,19+bob,14,21+bob), WHITE); rect((20,19+bob,22,21+bob), WHITE)
        rect((14,20+bob,14,21+bob), OUTLINE); rect((22,20+bob,22,21+bob), OUTLINE)
        line([(15,24),(19,24),(21,23)], '#702a3b')
        for x in (8,22):
            poly([(x,25),(x+4,25),(x+5,28),(x-1,28)], '#e45a3c')
        if walk and step: rect((7,28,11,29), '#e45a3c')
    elif kind == 1:  # Nightwing, a low flying bat
        wing = 3 if step else 7
        poly([(13,18),(6,wing),(2,wing+3),(3,19),(7,17),(10,21)], '#664884')
        poly([(19,18),(26,wing),(30,wing+3),(29,19),(25,17),(22,21)], '#664884')
        line([(4,wing+4),(8,15),(12,18)], '#ba83c8')
        line([(28,wing+4),(24,15),(20,18)], '#ba83c8')
        poly([(10,16),(10,9+bob),(15,13+bob),(19,13+bob),(23,9+bob),(23,19),(20,25),(12,25),(9,20)], '#79569d')
        rect((12,17,14,19), '#ffdc7c'); rect((19,17,21,19), '#ffdc7c')
        line([(15,22),(17,23),(19,22)], WHITE)
        poly([(12,24),(15,24),(14,28 if walk and step else 27),(11,27)], '#a878ba')
        poly([(19,24),(22,24),(23,27),(19,27)], '#a878ba')
    elif kind == 2:  # Briar imp, leaf-eared forest creature
        poly([(9,16),(3,12+bob),(5,20),(10,22),(12,17)], '#659e55')
        poly([(21,16),(29,11+bob),(27,20),(22,22)], '#659e55')
        poly([(9,15+bob),(14,11+bob),(21,12+bob),(25,18),(22,24),(11,25),(7,20)], '#498859')
        poly([(12,14+bob),(11,8+bob),(16,11+bob),(19,6+bob),(21,13+bob)], '#a6c95f')
        rect((11,17+bob,14,19+bob), GOLD); rect((19,17+bob,22,19+bob), GOLD)
        rect((14,18+bob,14,19+bob), OUTLINE); rect((22,18+bob,22,19+bob), OUTLINE)
        line([(15,22),(19,22)], '#254b42')
        for x, offset in ((10,-1 if walk and step else 0),(19,1 if walk and step else 0)):
            poly([(x,23),(x+4,23),(x+4+offset,28),(x-1+offset,28)], '#80a95c')
    else:  # Prism wisp, a floating crystal in a shadow shell
        lift = -1 if step else 0
        poly([(8,18+lift),(11,12+lift),(16,9+lift),(22,12+lift),(25,19+lift),(22,24+lift),(17,27+lift),(10,24+lift)], '#584380')
        poly([(12,15+lift),(16,7+lift),(21,14+lift),(18,21+lift),(14,20+lift)], '#52bdcf')
        line([(16,9+lift),(15,15+lift),(17,17+lift)], '#b8f3e6')
        rect((10,19+lift,13,21+lift), '#f5c9ff'); rect((20,19+lift,23,21+lift), '#f5c9ff')
        line([(13,25),(16,28 if walk and step else 27),(20,25)], '#ac73d3')
        rect((5 if step else 6,15,6 if step else 7,16), '#72cbd5')
    return im

sheet = Image.new('RGBA', (128, 128))
for kind in range(4):
    for pose in range(4):
        sheet.paste(frame(kind, pose), (pose*32, kind*32))
sheet.save('img/enemies-fantasy.png')
