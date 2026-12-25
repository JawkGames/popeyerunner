# Bölüm tasarım yardımcısı: koordinatla yerleştirilen parçalardan 26x14 harita satırları üretir.
# Kullanım: tasarım dosyasında L = yeni(); kat(L, satır, c0, c1); merdiven(L, sütun, r0, r1) ... ; yaz(L)
W, H = 26, 14
def yeni(): return [['.'] * W for _ in range(H)]
def kat(L, r, c0, c1, ch='#'):
    for c in range(c0, c1 + 1):
        if L[r][c] not in 'HE': L[r][c] = ch
def merdiven(L, c, r0, r1, ch='H'):
    for r in range(r0, r1 + 1): L[r][c] = ch
def halat(L, r, c0, c1):
    for c in range(c0, c1 + 1):
        if L[r][c] == '.': L[r][c] = '-'
def koy(L, c, r, ch): L[r][c] = ch
def kutu(L, c0, r0, c1, r1, ch='#'):
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1):
            if L[r][c] not in 'HE': L[r][c] = ch
def yaz(L, ad):
    print('  [ // ' + ad)
    for row in L: print("    '" + ''.join(row) + "',")
    print('  ],')
