# Uygulama ikonları: şeffaf zeminde Popeye başı + ıspanak kutusu (oyundaki çizimle aynı renkler).
# Çıktı: android-res/mipmap-*/ic_launcher*.png, assets/icons/*.png
from PIL import Image, ImageDraw
import os
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = 1024
OL = (28, 18, 11, 255)
SKIN = (244, 196, 142, 255); CAP = (251, 251, 242, 255); BAND = (34, 51, 95, 255); PIPE = (199, 143, 75, 255)
SHIRT = (34, 51, 95, 255); COLLAR = (214, 58, 44, 255)

def draw():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    o = 22  # kontur kalınlığı
    def ell(box, fill):
        x0, y0, x1, y1 = box
        d.ellipse((x0 - o, y0 - o, x1 + o, y1 + o), fill=OL)
        d.ellipse(box, fill=fill)
    def poly(pts, fill):
        d.polygon(pts, fill=fill, outline=OL, width=o)
    # gövde (omuzlar)
    ell((250, 760, 770, 1100), SHIRT)
    poly([(330, 790), (470, 790), (400, 900)], COLLAR); poly([(560, 790), (700, 790), (630, 900)], COLLAR)
    # kulak
    ell((250, 470, 340, 590), SKIN)
    # kafa + iri çene
    ell((280, 300, 640, 700), SKIN)
    ell((430, 520, 760, 780), SKIN)
    d.ellipse((290, 310, 630, 690), fill=SKIN); d.ellipse((440, 530, 750, 770), fill=SKIN)
    # burun
    ell((620, 470, 720, 560), SKIN)
    # kısık göz + kaş
    d.line([(520, 455), (575, 440), (620, 462)], fill=OL, width=20, joint='curve')
    d.line([(525, 405), (625, 418)], fill=OL, width=20)
    # ağız + pipo
    d.line([(560, 640), (640, 660), (690, 640)], fill=OL, width=18, joint='curve')
    d.line([(660, 640), (800, 600)], fill=OL, width=36)
    d.line([(660, 640), (800, 600)], fill=(122, 74, 34, 255), width=18)
    d.rounded_rectangle((770 - o, 480 - o, 860 + o, 620 + o), radius=30, fill=OL)
    d.rounded_rectangle((770, 480, 860, 620), radius=24, fill=PIPE)
    # şapka
    d.pieslice((250 - o, 150 - o, 650 + o, 450 + o), 180, 360, fill=OL)
    d.pieslice((250, 150, 650, 450), 180, 360, fill=CAP)
    d.rounded_rectangle((235 - o, 285 - o, 665 + o, 345 + o), radius=24, fill=OL)
    d.rounded_rectangle((235, 285, 665, 345), radius=20, fill=BAND)
    d.ellipse((330, 190, 430, 230), fill=(255, 255, 255, 255))
    # ıspanak kutusu (sağ alt)
    d.rounded_rectangle((720 - o, 700 - o, 960 + o, 1000 + o), radius=34, fill=OL)
    d.rounded_rectangle((720, 700, 960, 1000), radius=30, fill=(43, 148, 66, 255))
    d.rectangle((720, 810, 960, 900), fill=(248, 242, 212, 255))
    d.ellipse((805, 825, 875, 885), fill=(43, 148, 66, 255))
    d.ellipse((720 - o, 680 - o, 960 + o, 730 + o), fill=OL); d.ellipse((720, 680, 960, 730), fill=(220, 226, 232, 255))
    d.rectangle((745, 740, 770, 980), fill=(120, 220, 130, 140))
    return im

big = draw()
def save(path, px):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    big.resize((px, px), Image.LANCZOS).save(path)
def fg(path, px):  # uyarlanabilir ikon ön katmanı: güvenli alan için %66 ölçek
    os.makedirs(os.path.dirname(path), exist_ok=True)
    c = Image.new('RGBA', (px, px), (0, 0, 0, 0))
    s = int(px * 0.66); c.paste(big.resize((s, s), Image.LANCZOS), ((px - s) // 2, (px - s) // 2)); c.save(path)
for name, px in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    save(f'{K}/android-res/mipmap-{name}/ic_launcher.png', px)
    save(f'{K}/android-res/mipmap-{name}/ic_launcher_round.png', px)
    fg(f'{K}/android-res/mipmap-{name}/ic_launcher_foreground.png', int(px * 2.25))
save(f'{K}/assets/icons/favicon.png', 64); save(f'{K}/assets/icons/icon-192.png', 192); save(f'{K}/assets/icons/icon-512.png', 512)
print('ikonlar hazır')
