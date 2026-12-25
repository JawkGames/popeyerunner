cd "$(dirname "$0")" && python3 -c "
import bolumler, bolum_yardim as b
for L,ad in bolumler.out: b.yaz(L,ad)
" > /tmp/bolum_cikti.txt && python3 - <<'PY'
src = open('../js/levels.js').read()
gen = open('/tmp/bolum_cikti.txt').read()
head = src[:src.index("  [ // 1-3")]
open('../js/levels.js','w').write(head + gen + '];\n')
PY
cd .. && node scripts/seviye-kontrol.mjs $1
