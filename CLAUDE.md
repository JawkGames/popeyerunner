# Popeye Runner – çalışma notları

Merdiven ve halatlı bölümlerde ıspanak toplanan, zemin kazılarak korsanların tuzağa düşürüldüğü bulmaca-platform mobil oyunu (klasik 80'ler "koş ve kaz" türü, özgün bölümlerle). Saf JavaScript + Canvas 2D, ES modülleri, derleme adımı yok. Kullanıcı Türkçe yazar.

## Çalışma kuralları
- Bu bir **mobil oyun** (Android uygulaması, yatay). Son ürün AAB (Google Play) + APK; tarayıcı (raw.githack) sadece test içindir. Kod telefonda uygulama olarak çalışacak şekilde yazılır (dokunmatik, zayıf telefon performansı).
- Her değişiklikte `js/config.js` → `META.surum` artırılır (Android `versionName` buradan okunur). Biçim `1.0.0` → `1.0.1`.
- Kontrol: tüm js için `node --check`, bölümler için `node scripts/seviye-kontrol.mjs` (ölçü + düşmansız çözülebilirlik; tek bölüm: `node scripts/seviye-kontrol.mjs 7` haritayı da basar). Oyunu açıp test etme, ekran görüntüsü alma (özel durum hariç).
- Her push'tan sonra commit'e sabit test linki verilir: `https://raw.githack.com/JawkGames/<repo>/<commit>/index.html`
- AAB / APK derlemesi (`mobil` dalına gönderim, `.github/workflows/derle.yml`) kullanıcı istemeden yapılmaz. AAB'den önce: reklam kimlikleri gerçek mi (`AD_CONFIG`, test kimliği `ca-app-pub-3940256099942544` yok), Manifest `uses-feature` hep `required="false"` (`scripts/hazirla.js` ekler), R8 küçültme açık.
- Paket adı `com.jawk.popeyerunner`. AdMob (ana hesap, pub-7983529419004158): uygulama `~3693243395`, geçiş `/6371056820`, ödüllü geçiş `/4511501041`, ödüllü `/6810361327`.
- Arayüz yazıları sadece `js/lang/*.js` dosyalarında (16 dil, liste `js/lang/index.js`). Yeni yazı = anahtar ekle; en + tr yeter, eksik anahtar İngilizceden düşer.
- Karakter Popeye her dilde "Popeye" kalır. Düşmanlar **özgün korsanlardır** (Bluto 1932 sonrası, telifli; kullanılmaz). Orijinal "koş ve kaz" oyununun adı, bölümleri, görselleri kullanılmaz.

## Bölüm tasarımı
- Bölümler `js/levels.js` (26 sütun × 14 satır, harf tablosu dosyanın başında). 6 dünya × 6 bölüm (`LEVELS_PER_WORLD`).
- Yeni bölüm: `tools/bolumler.py` içinde koordinatla tasarla (`tools/bolum_yardim.py` yardımcıları), `tools/yap.sh` çıktıyı levels.js'e yazar ve denetleyiciyi çalıştırır. 1-1 ve 1-2 levels.js içinde elle yazılıdır (yap.sh "1-3"ten sonrasını değiştirir).
- Kurallar: merdiven en alttan tutulmalı (havada başlayan merdivene çıkılamaz); ıspanak halat/merdiven karesine konmaz (o kare boş olur); korsan halat karesine konmaz; kaçış merdiveni (E) en üst sıraya (0) ulaşmalı. Tuzak tuğla (X) dizisi yürüme yolunu böler: denetleyici bunu yakalar.

## Mimari
- `config.js` tüm sabitler (hız, süre, puan, güç, dünya temaları, `levelSpec`). `movegraph.js` hareket kuralları tek merkez (oyuncu, korsan yapay zekâsı ve denetleyici aynısını kullanır).
- `world.js` karolar + çukurlar (dig → open → fill → kapanır) + ıspanaklar. `actor.js` ortak kare-kare hareket motoru; `player.js`, `pirate.js`; `game.js` kurallar, yol haritası (`buildFlow`: oyuncuya ters BFS), çarpışma, güçler, durumlar (`ready` ilk tuşu bekler).
- Çizim: `art/` (lib: kontur+dolgu yardımcıları, tiles: dünya stiline göre karolar, chars: Popeye + korsan iskeleti ve pozları, items: ıspanak kutusu + ikonlar, scenes: 6 arka plan + kapak). `sprites.js` karakter karelerini kare boyunda önbelleğe alır; `render.js` her karede yalnız hazır tuvalleri basar. Resim dosyası yok, her şey kodla çizilir.
- Arayüz `ui.js` (HTML katmanı), `input.js` (klavye + yön takımı + 2 kazma tuşu), `audio.js` (OGG efekt + kodla müzik, 3 adımlı ses tuşu), `ads.js` (AdMob; tarayıcıda "TEST" perdesi), `platform.js` (uygulama/tarayıcı tespiti, `web-only` sınıfı uygulamada gizlenir).
- Tarayıcı kısayolları: O tam ekran, Esc/P duraklat, B güç menüsü, N/L sonraki/önceki bölüm (yalnız tarayıcı). Hareket: oklar/WASD, kazma: Q/Z (sol), E/X (sağ).
