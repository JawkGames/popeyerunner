# Bölüm tasarımları (1-3'ten itibaren). Çıktı js/levels.js içine yapıştırılır.
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from bolum_yardim import *
out = []
def bitir(L, ad): out.append((L, ad))

# ---------- 1-3 kazarak odalara gir ----------
L = yeni()
merdiven(L, 0, 0, 2, 'E'); merdiven(L, 0, 3, 13)
kat(L, 3, 1, 25); merdiven(L, 12, 3, 13)
for a in (1, 14):
    koy(L, a, 4, '@'); koy(L, a + 6, 4, '@'); kat(L, 5, a, a + 6, '#'); koy(L, a, 5, '@'); koy(L, a + 6, 5, '@')
koy(L, 5, 4, '$'); koy(L, 18, 4, '$')
kat(L, 9, 1, 25); koy(L, 7, 9, 'X'); koy(L, 19, 9, 'X')
koy(L, 4, 8, '$'); koy(L, 21, 8, '$'); koy(L, 3, 13, '$'); koy(L, 22, 13, '$'); koy(L, 20, 2, '$')
koy(L, 11, 2, '0'); koy(L, 7, 13, 'P')
bitir(L, '1-3 kazarak odalara gir')

# ---------- 1-4 koridorlar ----------
L = yeni()
merdiven(L, 11, 0, 2, 'E')
kat(L, 3, 0, 25); kat(L, 7, 0, 25); kat(L, 12, 0, 25)
for c in (4, 11, 18): merdiven(L, c, 3, 6)
for c in (2, 10, 22): merdiven(L, c, 7, 11)
for c in (4, 14, 23): merdiven(L, c, 12, 13)
halat(L, 9, 6, 16)
for c, r in ((0, 2), (25, 2), (7, 6), (15, 6), (4, 11), (18, 11), (20, 13)): koy(L, c, r, '$')
koy(L, 3, 2, '0'); koy(L, 21, 2, '0'); koy(L, 8, 13, 'P')
bitir(L, '1-4 koridorlar')

# ---------- 1-5 tuzak tuğlalar ----------
L = yeni()
merdiven(L, 25, 0, 4, 'E')
kat(L, 3, 0, 22, '#'); kat(L, 3, 8, 10, 'X'); kat(L, 3, 16, 17, 'X')
kat(L, 5, 0, 25, '@'); kat(L, 5, 3, 5, '#'); kat(L, 5, 19, 21, '#')
merdiven(L, 1, 3, 4); merdiven(L, 22, 3, 4); merdiven(L, 23, 5, 9); merdiven(L, 25, 5, 13)
kat(L, 10, 0, 23, '#'); kat(L, 10, 6, 7, 'X'); kat(L, 10, 14, 15, 'X')
merdiven(L, 2, 5, 9); merdiven(L, 12, 10, 13)
for c, r in ((8, 2), (17, 2), (4, 4), (20, 4), (7, 9), (14, 9), (2, 13), (20, 13)): koy(L, c, r, '$')
koy(L, 12, 2, '0'); koy(L, 18, 9, '0'); koy(L, 6, 13, 'P')
bitir(L, '1-5 tuzak tuğlalar')

# ---------- 1-6 piramit ----------
L = yeni()
merdiven(L, 12, 0, 2, 'E')
merdiven(L, 0, 1, 13); merdiven(L, 25, 1, 13)
for i, (r, a, b) in enumerate(((11, 3, 22), (9, 5, 20), (7, 7, 18), (5, 9, 16), (3, 11, 14))):
    kat(L, r, a, b)
    halat(L, r - 1, 1, a - 1); halat(L, r - 1, b + 1, 24)
koy(L, 4, 10, '$'); koy(L, 21, 10, '$'); koy(L, 8, 6, '$'); koy(L, 17, 6, '$'); koy(L, 13, 2, '$')
koy(L, 10, 4, '*'); koy(L, 6, 8, '$'); koy(L, 2, 13, '$'); koy(L, 23, 13, '$')
koy(L, 12, 13, '$')
koy(L, 1, 0, '0'); koy(L, 24, 0, '0'); koy(L, 14, 2, '0'); koy(L, 6, 13, 'P')
bitir(L, '1-6 piramit')

# ===================== 2. DÜNYA: GEMİ =====================
# ---------- 2-1 direkler ----------
L = yeni()
merdiven(L, 24, 0, 7, 'E')
kat(L, 8, 0, 25, '#'); kat(L, 13, 0, 25, '.')
for c in (4, 12, 20): merdiven(L, c, 1, 13)
halat(L, 2, 1, 22); halat(L, 5, 2, 18)
koy(L, 8, 4, '$'); koy(L, 16, 3, '$'); koy(L, 2, 7, '$'); koy(L, 15, 7, '$'); koy(L, 23, 7, '$')
kat(L, 11, 0, 25, '#'); 
koy(L, 8, 10, '$'); koy(L, 16, 10, '$'); koy(L, 1, 13, '$'); koy(L, 24, 13, '$')
koy(L, 12, 0, '0'); koy(L, 22, 7, '0'); koy(L, 9, 13, 'P')
bitir(L, '2-1 direkler')

# ---------- 2-2 kamaralar ----------
L = yeni()
merdiven(L, 0, 0, 3, 'E')
kat(L, 4, 0, 25); kat(L, 8, 0, 25); kat(L, 12, 2, 25)
for c in (6, 13, 19): kutu(L, c, 5, c, 7, '@')
for c in (3, 9, 16, 22): kutu(L, c, 9, c, 11, '@')
merdiven(L, 1, 4, 13); merdiven(L, 24, 4, 7); merdiven(L, 24, 8, 13)
koy(L, 3, 7, '$'); koy(L, 10, 7, '$'); koy(L, 16, 7, '$'); koy(L, 22, 7, '$')
koy(L, 6, 11, '$'); koy(L, 12, 11, '$'); koy(L, 19, 11, '$')
koy(L, 8, 3, '$'); koy(L, 20, 3, '$')
koy(L, 12, 3, '0'); koy(L, 21, 11, '0'); koy(L, 10, 13, 'P'); koy(L, 20, 13, '$')
bitir(L, '2-2 kamaralar')

# ---------- 2-3 serenler ----------
L = yeni()
merdiven(L, 13, 0, 1, 'E')
merdiven(L, 13, 2, 13)
for r, a, b in ((2, 2, 24), (5, 4, 22), (8, 1, 25), (11, 6, 20)):
    halat(L, r, a, b)
for c, r in ((2, 3), (24, 3), (4, 6), (22, 6), (1, 9), (25, 9), (6, 12), (20, 12)): koy(L, c, r, '$')
kat(L, 13, 0, 25, '.')
koy(L, 3, 13, '0'); koy(L, 23, 13, '0'); koy(L, 10, 13, 'P')
bitir(L, '2-3 serenler')

# ---------- 2-4 ambar ----------
L = yeni()
merdiven(L, 25, 0, 2, 'E')
kat(L, 3, 0, 25, '#'); merdiven(L, 25, 3, 6)
kat(L, 7, 0, 25, '@'); kat(L, 7, 4, 21, '#')
kutu(L, 4, 9, 4, 12, '@'); kutu(L, 21, 9, 21, 12, '@')
merdiven(L, 1, 7, 13); merdiven(L, 24, 7, 13)
for c in (7, 11, 15, 19): koy(L, c, 9, '$')
koy(L, 9, 12, '$'); koy(L, 16, 12, '$')
kat(L, 10, 5, 20, '#'); kat(L, 10, 8, 9, 'X'); kat(L, 10, 16, 17, 'X')
koy(L, 6, 2, '$'); koy(L, 18, 6, '$'); koy(L, 2, 13, '$')
koy(L, 12, 2, '0'); koy(L, 22, 13, '0'); koy(L, 3, 6, 'P')
bitir(L, '2-4 ambar')

# ---------- 2-5 halat köprü ----------
L = yeni()
merdiven(L, 12, 0, 3, 'E')
kat(L, 5, 0, 8); kat(L, 5, 17, 25); halat(L, 4, 9, 16)
kat(L, 9, 0, 10); kat(L, 9, 15, 25); halat(L, 8, 11, 14)
merdiven(L, 2, 5, 13); merdiven(L, 23, 5, 13); merdiven(L, 7, 1, 4); merdiven(L, 18, 1, 4)
kat(L, 1, 3, 9); kat(L, 1, 16, 22); halat(L, 0, 10, 15)
for c, r in ((4, 0), (21, 0), (5, 4), (20, 4), (12, 7), (5, 8), (20, 8), (12, 13), (0, 13), (25, 13)): koy(L, c, r, '$')
koy(L, 3, 4, '0'); koy(L, 22, 4, '0'); koy(L, 12, 12, '.'); koy(L, 6, 13, 'P')
bitir(L, '2-5 halat köprü')

# ---------- 2-6 güverte savaşı ----------
L = yeni()
merdiven(L, 0, 0, 1, 'E'); merdiven(L, 25, 0, 1, 'E')
kat(L, 2, 0, 25); kat(L, 6, 0, 25); kat(L, 10, 0, 25)
for c in (0, 25): merdiven(L, c, 2, 13)
for c in (6, 19): merdiven(L, c, 2, 5)
for c in (12, 13): merdiven(L, c, 6, 9)
for c in (4, 21): merdiven(L, c, 10, 13)
halat(L, 4, 8, 17); halat(L, 8, 2, 10); halat(L, 8, 15, 23)
kat(L, 6, 9, 10, 'X'); kat(L, 6, 15, 16, 'X')
for c, r in ((3, 1), (22, 1), (10, 5), (15, 5), (2, 9), (23, 9), (9, 12), (16, 12), (12, 1)): koy(L, c, r, '$')
koy(L, 11, 13, '*')
koy(L, 8, 1, '0'); koy(L, 17, 1, '0'); koy(L, 12, 5, '0'); koy(L, 12, 13, 'P')
bitir(L, '2-6 güverte savaşı')

# ===================== 3. DÜNYA: DENİZ FENERİ =====================
# ---------- 3-1 fener kulesi ----------
L = yeni()
merdiven(L, 12, 0, 1, 'E'); merdiven(L, 13, 0, 1, 'E')
kutu(L, 9, 2, 9, 13, '@'); kutu(L, 16, 2, 16, 13, '@'); kat(L, 2, 9, 16, '@')
kat(L, 2, 12, 13, '#')
for i, r in enumerate((5, 8, 11)):
    if i % 2 == 0: kat(L, r, 10, 14); merdiven(L, 15, r - 3 if r > 5 else 3, r)
    else: kat(L, r, 11, 15); merdiven(L, 10, r - 3, r)
merdiven(L, 15, 2, 5); merdiven(L, 10, 5, 13)
merdiven(L, 2, 2, 13); merdiven(L, 23, 2, 13); kat(L, 2, 0, 8); kat(L, 2, 17, 25)
halat(L, 6, 3, 8); halat(L, 6, 17, 22); kat(L, 9, 3, 8); kat(L, 9, 17, 22)
for c, r in ((12, 4), (14, 7), (11, 10), (5, 1), (20, 1), (6, 8), (19, 8), (5, 13), (20, 13), (13, 13)): koy(L, c, r, '$')
koy(L, 4, 1, '0'); koy(L, 21, 1, '0'); koy(L, 0, 13, 'P')
bitir(L, '3-1 fener kulesi')

# ---------- 3-2 kayalıklar (zikzak) ----------
L = yeni()
merdiven(L, 1, 0, 1, 'E')
kat(L, 11, 4, 25); merdiven(L, 24, 11, 13)
kat(L, 8, 3, 20); merdiven(L, 5, 8, 10); kat(L, 8, 3, 4, 'X')
kat(L, 5, 6, 23); merdiven(L, 19, 5, 7); kat(L, 5, 22, 23, 'X')
kat(L, 2, 0, 15); merdiven(L, 8, 2, 4); merdiven(L, 1, 2, 2, 'E')
halat(L, 4, 0, 5); halat(L, 7, 21, 25); halat(L, 10, 0, 3)
for c, r in ((15, 10), (8, 10), (4, 7), (17, 7), (21, 4), (11, 4), (13, 1), (5, 1), (2, 3), (24, 8), (1, 13), (12, 13)): koy(L, c, r, '$')
koy(L, 3, 1, '0'); koy(L, 14, 7, '0'); koy(L, 20, 13, 'P')
bitir(L, '3-2 kayalıklar')

# ---------- 3-3 kilitli odalar ----------
L = yeni()
merdiven(L, 0, 0, 2, 'E')
kat(L, 3, 0, 25, '@')
for a in (2, 10, 18):
    kutu(L, a, 4, a + 5, 6, '@'); kutu(L, a + 1, 4, a + 4, 5, '.'); kat(L, 3, a + 1, a + 4, '#'); koy(L, a + 2, 5, '$')
    kat(L, 6, a + 1, a + 4, '#')
merdiven(L, 0, 3, 13); merdiven(L, 25, 3, 13); merdiven(L, 9, 3, 13); merdiven(L, 17, 3, 13)
kat(L, 10, 1, 24, '#'); kat(L, 10, 4, 5, 'X'); kat(L, 10, 20, 21, 'X')
for c, r in ((4, 9), (13, 9), (22, 9), (12, 2), (20, 2), (6, 13), (14, 13)): koy(L, c, r, '$')
koy(L, 5, 2, '0'); koy(L, 13, 9, '0'); koy(L, 21, 13, '0'); koy(L, 2, 13, 'P')
bitir(L, '3-3 kilitli odalar')

# ---------- 3-4 ikiz kuleler ----------
L = yeni()
merdiven(L, 12, 0, 2, 'E')
for a in (3, 17):
    kutu(L, a, 3, a + 5, 13, '#'); kutu(L, a + 1, 4, a + 4, 13, '.'); kat(L, 13, a, a + 5, '.')
    for r in (6, 9): kat(L, r, a + 1, a + 4, '#')
    merdiven(L, a + 1, 3, 13); merdiven(L, a + 4, 3, 13)
    koy(L, a + 2, 5, '$'); koy(L, a + 3, 8, '$'); koy(L, a + 2, 13, '$')
kat(L, 3, 9, 16, '#')
merdiven(L, 0, 2, 13); merdiven(L, 25, 2, 13); halat(L, 2, 1, 2); halat(L, 2, 23, 24)
kat(L, 9, 10, 15, '@'); koy(L, 12, 8, '$'); koy(L, 14, 13, '$')
koy(L, 1, 1, '$'); koy(L, 24, 1, '$')
koy(L, 10, 13, '0'); koy(L, 15, 2, '0'); koy(L, 12, 13, 'P')
bitir(L, '3-4 ikiz kuleler')

# ---------- 3-5 fırtına ----------
L = yeni()
merdiven(L, 2, 0, 1, 'E')
merdiven(L, 2, 2, 13); merdiven(L, 23, 2, 13); merdiven(L, 12, 4, 13)
for r, a, b in ((2, 3, 22), (5, 13, 22), (6, 3, 11), (9, 3, 22), (12, 5, 20)): halat(L, r, a, b)
kat(L, 2, 0, 1, '#'); kat(L, 2, 24, 25, '#')
for c, r in ((6, 3), (19, 3), (16, 6), (7, 7), (5, 10), (18, 10), (9, 13), (15, 13), (0, 1), (25, 1)): koy(L, c, r, '$')
koy(L, 11, 2, '.'); koy(L, 21, 4, '0'); koy(L, 4, 13, '0'); koy(L, 13, 13, 'P')
bitir(L, '3-5 fırtına')

# ---------- 3-6 fener odası ----------
L = yeni()
merdiven(L, 12, 0, 2, 'E')
kat(L, 3, 4, 21, '@'); kutu(L, 4, 1, 4, 2, '@'); kutu(L, 21, 1, 21, 2, '@'); kat(L, 3, 8, 17, '#')
kat(L, 7, 0, 25, '#'); kat(L, 7, 5, 6, '@'); kat(L, 7, 19, 20, '@'); kat(L, 11, 0, 25, '#')
merdiven(L, 2, 1, 6); merdiven(L, 23, 1, 6); merdiven(L, 12, 7, 10); merdiven(L, 5, 11, 13); merdiven(L, 20, 11, 13)
merdiven(L, 0, 7, 13); merdiven(L, 25, 7, 13)
halat(L, 0, 2, 23)
kat(L, 1, 0, 1, '#'); kat(L, 1, 24, 25, '#')
for c, r in ((8, 2), (16, 2), (10, 6), (15, 6), (3, 10), (22, 10), (9, 13), (16, 13), (0, 0), (25, 0)): koy(L, c, r, '$')
koy(L, 13, 6, '*')
koy(L, 11, 2, '0'); koy(L, 14, 2, '0'); koy(L, 8, 10, '0'); koy(L, 18, 10, '0'); koy(L, 12, 13, 'P')
bitir(L, '3-6 fener odası')

# ===================== 4. DÜNYA: DEPO =====================
# ---------- 4-1 sandık yığınları ----------
L = yeni()
merdiven(L, 25, 0, 3, 'E')
kat(L, 4, 0, 24, '#'); merdiven(L, 25, 4, 13); merdiven(L, 0, 4, 13)
for a in (4, 12, 19):
    kutu(L, a, 2, a + 2, 3, '#'); merdiven(L, a - 1, 1, 3); koy(L, a + 1, 1, '$')
for a in (3, 9, 15, 20):
    kutu(L, a, 11, a + 2, 13, '#'); merdiven(L, a - 1, 10, 13); koy(L, a + 1, 10, '$')
halat(L, 7, 2, 23)
for c, r in ((6, 9), (13, 9), (18, 9), (24, 13), (1, 13)): koy(L, c, r, '$')
koy(L, 9, 3, '0'); koy(L, 16, 3, '0'); koy(L, 7, 13, 'P')
bitir(L, '4-1 sandık yığınları')

# ---------- 4-2 raflar ----------
L = yeni()
merdiven(L, 0, 0, 1, 'E')
for i, r in enumerate((2, 5, 8, 11)):
    if i % 2 == 0: kat(L, r, 0, 21); merdiven(L, 22, r, r + 2 if r < 11 else 13)
    else: kat(L, r, 4, 25); merdiven(L, 3, r, r + 2 if r < 11 else 13)
merdiven(L, 22, 1, 4); merdiven(L, 3, 4, 7); merdiven(L, 22, 7, 10); merdiven(L, 3, 10, 13)
for r in (2, 5, 8, 11): kat(L, r, 12, 13, '@')
for c, r in ((8, 1), (17, 1), (10, 4), (20, 4), (6, 7), (15, 7), (9, 10), (19, 10), (2, 13), (14, 13), (24, 13)): koy(L, c, r, '$')
koy(L, 15, 1, '0'); koy(L, 8, 7, '0'); koy(L, 17, 10, '0'); koy(L, 12, 13, 'P')
bitir(L, '4-2 raflar')

# ---------- 4-3 vinçler ----------
L = yeni()
merdiven(L, 12, 0, 0, 'E')
halat(L, 1, 1, 24); merdiven(L, 0, 1, 13); merdiven(L, 25, 1, 13); koy(L, 12, 1, 'E')
for a in (3, 9, 15, 20):
    kutu(L, a, 6, a + 3, 8, '#'); kutu(L, a + 1, 6, a + 2, 7, '.'); koy(L, a + 1, 7, '$')
kat(L, 10, 1, 24, '#'); kat(L, 10, 6, 7, 'X'); kat(L, 10, 18, 19, 'X'); merdiven(L, 13, 10, 13)
halat(L, 4, 2, 23)
for c, r in ((4, 3), (22, 3), (12, 9), (2, 13), (23, 13)): koy(L, c, r, '$')
koy(L, 8, 9, '0'); koy(L, 17, 9, '0'); koy(L, 6, 13, 'P')
bitir(L, '4-3 vinçler')

# ---------- 4-4 labirent ----------
L = yeni()
merdiven(L, 13, 0, 1, 'E')
kat(L, 2, 0, 25, '@'); kat(L, 2, 3, 6, '#'); kat(L, 2, 18, 21, '#'); merdiven(L, 13, 2, 4)
kat(L, 5, 0, 25, '@'); kat(L, 5, 8, 11, '#'); kat(L, 5, 15, 17, '#'); merdiven(L, 1, 2, 4); merdiven(L, 24, 2, 4)
merdiven(L, 4, 5, 7); merdiven(L, 21, 5, 7)
kat(L, 8, 0, 25, '@'); kat(L, 8, 2, 5, '#'); kat(L, 8, 11, 14, '#'); kat(L, 8, 20, 23, '#'); merdiven(L, 8, 8, 10); merdiven(L, 17, 8, 10)
kat(L, 11, 0, 25, '@'); kat(L, 11, 6, 9, '#'); kat(L, 11, 16, 19, '#'); merdiven(L, 1, 11, 13); merdiven(L, 24, 11, 13); merdiven(L, 12, 11, 13)
for r0 in (3, 6, 9): koy(L, 7, r0, '@'); koy(L, 18, r0, '@')
for c, r in ((5, 1), (20, 1), (2, 4), (23, 4), (10, 7), (16, 7), (3, 10), (22, 10), (13, 10), (7, 13), (18, 13)): koy(L, c, r, '$')
koy(L, 10, 1, '0'); koy(L, 16, 4, '0'); koy(L, 20, 10, '0'); koy(L, 4, 13, 'P')
bitir(L, '4-4 labirent')

# ---------- 4-5 yürüyen bant ----------
L = yeni()
merdiven(L, 25, 0, 2, 'E')
for r in (3, 6, 9, 12):
    kat(L, r, 0, 24, '#')
    for c in range(3 + (r % 2) * 2, 23, 5): kat(L, r, c, c, 'X')
merdiven(L, 25, 3, 13); merdiven(L, 0, 3, 13)
for c, r in ((5, 2), (20, 2), (3, 5), (8, 5), (18, 5), (10, 8), (15, 8), (13, 11), (8, 11), (5, 13), (15, 13)): koy(L, c, r, '$')
koy(L, 11, 2, '0'); koy(L, 15, 8, '0'); koy(L, 22, 13, '0'); koy(L, 2, 13, 'P')
bitir(L, '4-5 yürüyen bant')

# ---------- 4-6 büyük depo ----------
L = yeni()
merdiven(L, 6, 0, 1, 'E'); merdiven(L, 19, 0, 1, 'E')
kat(L, 2, 0, 25)
kutu(L, 0, 3, 25, 3, '#')
merdiven(L, 2, 1, 7); merdiven(L, 23, 1, 7)
kat(L, 8, 0, 25, '#'); halat(L, 5, 5, 20); merdiven(L, 12, 5, 12); merdiven(L, 13, 8, 12)
kutu(L, 4, 9, 9, 12, '#'); kutu(L, 5, 9, 8, 11, '.'); koy(L, 6, 11, '$'); koy(L, 7, 11, '$')
kutu(L, 16, 9, 21, 12, '#'); kutu(L, 17, 9, 20, 11, '.'); koy(L, 18, 11, '$'); koy(L, 19, 11, '$')
merdiven(L, 0, 8, 13); merdiven(L, 25, 8, 13)
for c, r in ((10, 1), (15, 1), (3, 1), (22, 1), (8, 7), (17, 7), (2, 13), (23, 13), (12, 13)): koy(L, c, r, '$')
koy(L, 10, 13, '*')
koy(L, 9, 1, '0'); koy(L, 16, 1, '0'); koy(L, 5, 7, '0'); koy(L, 20, 7, '0'); koy(L, 14, 13, 'P')
bitir(L, '4-6 büyük depo')

# ===================== 5. DÜNYA: BUZUL =====================
# ---------- 5-1 buz sarkıtları ----------
L = yeni()
merdiven(L, 13, 0, 2, 'E')
kat(L, 3, 0, 25, '@'); kat(L, 3, 4, 9, 'X'); kat(L, 3, 16, 21, 'X'); kat(L, 3, 13, 13, '#'); merdiven(L, 11, 3, 8)
merdiven(L, 0, 3, 13); merdiven(L, 25, 3, 13)
for c in (3, 8, 13, 18, 23): kutu(L, c, 4, c, 5 + (c % 3), '@')
kat(L, 9, 1, 24, '#'); kat(L, 9, 6, 7, '@'); kat(L, 9, 18, 19, '@'); merdiven(L, 12, 9, 13)
for c, r in ((2, 2), (9, 2), (16, 2), (23, 2), (5, 8), (9, 8), (15, 8), (21, 8), (4, 13), (20, 13)): koy(L, c, r, '$')
koy(L, 10, 2, '0'); koy(L, 16, 8, '0'); koy(L, 8, 13, 'P')
bitir(L, '5-1 buz sarkıtları')

# ---------- 5-2 buz mağarası ----------
L = yeni()
merdiven(L, 2, 0, 1, 'E')
kat(L, 2, 0, 25, '#'); kat(L, 5, 0, 25, '#'); kat(L, 8, 0, 25, '#'); kat(L, 11, 0, 25, '#')
for r in (2, 5, 8, 11): kat(L, r, 0, 1, '@'); kat(L, r, 24, 25, '@')
merdiven(L, 2, 2, 2, 'E'); merdiven(L, 23, 2, 13); kat(L, 2, 2, 2, 'H')
for c, r in ((6, 1), (15, 1), (10, 4), (19, 4), (4, 7), (13, 7), (8, 10), (17, 10), (5, 13), (14, 13)): koy(L, c, r, '$')
koy(L, 12, 4, '0'); koy(L, 20, 10, '0'); koy(L, 1, 13, 'P')
bitir(L, '5-2 buz mağarası')

# ---------- 5-3 kutup halatları ----------
L = yeni()
merdiven(L, 24, 0, 1, 'E')
kat(L, 2, 20, 25, '@'); merdiven(L, 24, 2, 2, 'E')
merdiven(L, 1, 1, 13); halat(L, 1, 2, 19)
for r, a, b in ((4, 2, 22), (7, 4, 24), (10, 2, 20)): halat(L, r, a, b)
merdiven(L, 23, 4, 13); kat(L, 2, 23, 23, 'H')
for c in (6, 12, 18): kutu(L, c, 12, c, 13, '@')
merdiven(L, 9, 10, 13); merdiven(L, 15, 10, 13)
for c, r in ((5, 2), (14, 2), (9, 5), (20, 5), (6, 8), (16, 8), (3, 11), (11, 11), (8, 13), (14, 13), (21, 13)): koy(L, c, r, '$')
koy(L, 10, 13, '0'); koy(L, 22, 1, '0'); koy(L, 3, 13, 'P')
bitir(L, '5-3 kutup halatları')

# ---------- 5-4 donmuş kuleler ----------
L = yeni()
merdiven(L, 13, 0, 2, 'E')
kat(L, 3, 1, 24, '@'); merdiven(L, 0, 2, 13)
for a in (3, 9, 15, 21):
    kutu(L, a, 5, a + 1, 13, '#'); merdiven(L, a + 2, 3, 13); koy(L, a + (0 if a < 13 else 1), 4, '$')
halat(L, 8, 6, 8); halat(L, 10, 12, 14); halat(L, 7, 18, 20)
for c, r in ((7, 9), (13, 11), (19, 8), (7, 13), (13, 13), (19, 13), (1, 13), (24, 13), (20, 2)): koy(L, c, r, '$')
koy(L, 8, 2, '0'); koy(L, 18, 2, '0'); koy(L, 14, 13, '0'); koy(L, 12, 13, 'P')
bitir(L, '5-4 donmuş kuleler')

# ---------- 5-5 kar labirenti ----------
L = yeni()
merdiven(L, 0, 0, 1, 'E')
kat(L, 2, 0, 25, '#'); kat(L, 2, 6, 7, 'X'); kat(L, 2, 18, 19, 'X')
kat(L, 5, 2, 23, '@'); kat(L, 5, 9, 16, '#'); kat(L, 8, 0, 25, '#'); kat(L, 8, 3, 4, '@'); kat(L, 8, 21, 22, '@')
kat(L, 11, 3, 22, '@'); kat(L, 11, 10, 15, 'X')
merdiven(L, 0, 2, 7); merdiven(L, 25, 2, 7); merdiven(L, 1, 8, 13); merdiven(L, 24, 8, 13); merdiven(L, 12, 5, 7); merdiven(L, 13, 2, 4)
for c, r in ((4, 1), (11, 1), (21, 1), (6, 4), (19, 4), (10, 7), (16, 7), (6, 10), (19, 10), (12, 13), (3, 13), (22, 13)): koy(L, c, r, '$')
koy(L, 9, 1, '0'); koy(L, 4, 7, '0'); koy(L, 20, 10, '0'); koy(L, 13, 13, 'P')
bitir(L, '5-5 kar labirenti')

# ---------- 5-6 buzdağı ----------
L = yeni()
merdiven(L, 12, 0, 2, 'E')
for r, a, b in ((11, 2, 23), (9, 4, 21), (7, 6, 19), (5, 8, 17), (3, 10, 15)): kat(L, r, a, b, '#')
for c, r0, r1 in ((1, 10, 13), (3, 8, 10), (20, 6, 8), (7, 4, 6), (16, 2, 4), (24, 10, 13), (22, 8, 10), (5, 6, 8), (18, 4, 6), (9, 2, 4)): merdiven(L, c, r0, r1)
kat(L, 9, 12, 13, '@'); kat(L, 5, 12, 13, 'X')
for c, r in ((11, 2), (14, 2), (10, 4), (15, 4), (8, 6), (17, 6), (6, 8), (19, 8), (4, 10), (21, 10), (12, 13), (2, 13), (23, 13), (12, 6)): koy(L, c, r, '$')
koy(L, 13, 8, '*')
koy(L, 9, 6, '0'); koy(L, 16, 6, '0'); koy(L, 8, 10, '0'); koy(L, 6, 13, 'P')
bitir(L, '5-6 buzdağı')

# ===================== 6. DÜNYA: KORSAN KOYU =====================
# ---------- 6-1 mağara girişi ----------
L = yeni()
merdiven(L, 22, 0, 2, 'E')
kat(L, 3, 0, 25, '#'); kat(L, 3, 0, 3, '@'); kat(L, 3, 9, 10, '@')
kat(L, 7, 2, 23, '#'); kat(L, 7, 11, 13, 'X')
kat(L, 10, 0, 25, '#'); kat(L, 10, 5, 6, '@'); kat(L, 10, 19, 20, '@')
merdiven(L, 1, 4, 13); merdiven(L, 24, 3, 9); merdiven(L, 15, 7, 9); merdiven(L, 8, 3, 6); merdiven(L, 12, 10, 13)
halat(L, 5, 9, 22)
for c, r in ((5, 2), (16, 2), (25, 2), (4, 6), (20, 6), (12, 6), (7, 9), (18, 9), (3, 13), (21, 13), (16, 4)): koy(L, c, r, '$')
koy(L, 13, 2, '0'); koy(L, 6, 6, '0'); koy(L, 20, 9, '0'); koy(L, 17, 13, '0'); koy(L, 8, 13, 'P')
bitir(L, '6-1 mağara girişi')

# ---------- 6-2 hazine odaları ----------
L = yeni()
merdiven(L, 12, 0, 1, 'E'); merdiven(L, 13, 0, 1, 'E')
kat(L, 2, 0, 25, '@'); kat(L, 2, 4, 21, '#')
for a in (1, 9, 17):
    kutu(L, a, 3, a + 7, 6, '@'); kutu(L, a + 1, 3, a + 6, 5, '.'); kat(L, 2, a + 1, a + 6, '#')
    kat(L, 6, a + 1, a + 6, '#'); koy(L, a + 2, 5, '$'); koy(L, a + 5, 5, '$')
kat(L, 10, 0, 25, '#'); kat(L, 10, 8, 9, 'X'); kat(L, 10, 16, 17, 'X')
merdiven(L, 0, 2, 13); merdiven(L, 25, 2, 13); merdiven(L, 12, 10, 13)
for c, r in ((4, 9), (12, 9), (21, 9), (6, 13), (19, 13)): koy(L, c, r, '$')
koy(L, 6, 1, '0'); koy(L, 19, 1, '0'); koy(L, 3, 9, '0'); koy(L, 22, 9, '0'); koy(L, 14, 13, 'P')
bitir(L, '6-2 hazine odaları')

# ---------- 6-3 iskele ----------
L = yeni()
merdiven(L, 0, 0, 3, 'E')
for r in (4, 8, 12):
    for a in range(2 if r != 8 else 0, 26, 6): kat(L, r, a, min(25, a + 3))
for c in (4, 11, 17, 23): merdiven(L, c, 4, 13)
halat(L, 2, 1, 24); merdiven(L, 13, 2, 3); merdiven(L, 0, 4, 13)
for c, r in ((3, 3), (9, 3), (15, 3), (21, 3), (2, 7), (8, 7), (14, 7), (20, 7), (6, 11), (12, 11), (18, 11), (8, 13), (20, 13)): koy(L, c, r, '$')
koy(L, 6, 1, '0'); koy(L, 19, 1, '0'); koy(L, 15, 7, '0'); koy(L, 9, 11, '0'); koy(L, 14, 13, 'P')
bitir(L, '6-3 iskele')

# ---------- 6-4 kuyular ----------
L = yeni()
merdiven(L, 25, 0, 2, 'E')
kat(L, 3, 0, 24, '#'); merdiven(L, 25, 3, 13)
for c in (3, 8, 13, 18, 22):
    kutu(L, c, 4, c, 11, '@'); kutu(L, c + 1, 12, c + 1, 12, '@') if c < 22 else None
kat(L, 12, 0, 24, '#')
for c in (5, 10, 15, 20): kat(L, 3, c, c, 'X'); koy(L, c, 2, '$')
for c, r in ((5, 11), (10, 11), (15, 11), (20, 11), (1, 11), (24, 11), (6, 13), (17, 13)): koy(L, c, r, '$')
merdiven(L, 0, 3, 13); merdiven(L, 12, 12, 13)
for c in (6, 11, 16, 21): merdiven(L, c, 3, 11)
koy(L, 1, 2, '0'); koy(L, 12, 2, '0'); koy(L, 23, 11, '0'); koy(L, 2, 13, 'P'); koy(L, 20, 13, '0')
bitir(L, '6-4 kuyular')

# ---------- 6-5 batık gemi ----------
L = yeni()
merdiven(L, 2, 0, 3, 'E')
kat(L, 4, 0, 25, '@'); kat(L, 4, 5, 20, '#')
kutu(L, 4, 5, 21, 11, '#'); kutu(L, 5, 5, 20, 10, '.')
kat(L, 8, 5, 20, '#'); kat(L, 8, 11, 14, 'X')
merdiven(L, 7, 4, 7); merdiven(L, 18, 4, 7); merdiven(L, 12, 8, 10)
merdiven(L, 1, 4, 13); merdiven(L, 24, 4, 13); halat(L, 2, 3, 23)
kat(L, 11, 9, 10, '#'); kat(L, 11, 15, 16, '#')
for c, r in ((10, 7), (15, 7), (6, 10), (19, 10), (9, 10), (16, 10), (5, 3), (20, 3), (12, 3), (3, 13), (22, 13), (12, 13)): koy(L, c, r, '$')
koy(L, 13, 7, '*')
koy(L, 9, 3, '0'); koy(L, 16, 3, '0'); koy(L, 6, 7, '0'); koy(L, 19, 7, '0'); koy(L, 10, 13, 'P')
bitir(L, '6-5 batık gemi')

# ---------- 6-6 korsan kalesi ----------
L = yeni()
merdiven(L, 12, 0, 1, 'E'); merdiven(L, 13, 0, 1, 'E')
kat(L, 2, 3, 22, '@'); kat(L, 2, 8, 17, '#')
kat(L, 5, 0, 25, '#'); kat(L, 5, 11, 14, '@')
kat(L, 8, 2, 23, '#'); kat(L, 8, 6, 7, 'X'); kat(L, 8, 18, 19, 'X')
kat(L, 11, 0, 25, '#'); kat(L, 11, 12, 13, '@')
merdiven(L, 3, 2, 4); merdiven(L, 22, 2, 4); merdiven(L, 0, 5, 10); merdiven(L, 25, 5, 10)
merdiven(L, 10, 8, 10); merdiven(L, 15, 8, 10); merdiven(L, 5, 11, 13); merdiven(L, 20, 11, 13)
halat(L, 0, 1, 10); halat(L, 0, 15, 24); merdiven(L, 1, 0, 1); merdiven(L, 24, 0, 1); kat(L, 2, 0, 2, '#'); kat(L, 2, 23, 25, '#')
for c, r in ((9, 1), (16, 1), (5, 4), (20, 4), (12, 4), (3, 7), (22, 7), (12, 7), (8, 10), (17, 10), (2, 13), (12, 13), (23, 13), (0, 1), (25, 1)): koy(L, c, r, '$')
koy(L, 6, 1, '0'); koy(L, 19, 1, '0'); koy(L, 8, 4, '0'); koy(L, 17, 4, '0'); koy(L, 12, 10, '0'); koy(L, 9, 13, 'P')
bitir(L, '6-6 korsan kalesi')
