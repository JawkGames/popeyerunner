# Popeye Runner — oyun notları

## Oynanış
- 36 bölüm = 6 dünya × 6 bölüm: Eski Liman, Korsan Gemisi, Fırtınalı Fener, Rıhtım Deposu, Buzlu Liman, Korsan Koyu. Dünya ilerledikçe korsanlar hızlanır (`WORLDS[].pirate`), rastgele sapmaları azalır.
- Tüm ıspanaklar toplanınca kaçış merdiveni (E) çıkar; en üst sıraya ulaşınca bölüm biter (+1500, +1 can, en çok 9).
- Kazma: oyuncunun çapraz altındaki tuğla (üstü boşsa) yumrukla kırılır (`HOLE.dig` 0.3 sn), 6.2 sn açık kalır, 0.9 sn'de dolar. Dolarken içinde kalan korsan ölür (+250) ve tepeden yeniden doğar; oyuncu ölür.
- Korsan çukura düşünce 2.6 sn sıkışır (+75), taşıdığı ıspanağı çukurun üstüne bırakır, sonra yukarı çıkıp yana kaçar. Sıkışan korsanın başına basılabilir.
- Korsanlar ıspanak kapıp 3–9 sn taşıyabilir (sayaçta "kalan" bunları da sayar).
- Altın ıspanak (*): 9 sn ıspanak gücü (dokunulan korsan devrilir). Tuzak tuğla (X): üstüne basan düşer.
- Başlangıçta oyun ilk tuşa kadar bekler (Popeye yanıp söner). Duraklatma menüsündeki "Bölümü yeniden başlat" 1 can yer (sıkışınca).

## Reklam
- Geçiş: bölüm sonu "Sonraki Bölüm"de (en az 75 sn arayla, ödüllüden sonra 45 sn sessiz).
- Güç menüsü (şimşek / B): uzun ödüllü = bölüm boyu, kısa ödüllü geçiş = `BOOST_SPECS.short` sn. Güçler: ıspanak kasları, yavaş korsanlar, sağlam çukurlar, deniz botları, +1 can.
- Bölüm sonu: uzun ödüllü ile bölüm puanını 2 katla. Oyun bitti: uzun reklam = 3 canla aynı bölümden, kısa reklam = 1 canla, reklamsız = dünyanın ilk bölümünden sıfırdan.

## Sesler (hepsi CC0 — https://github.com/wyzowl/sfx-kit, OGG)
| Dosya | Kullanım |
|---|---|
| gem | ıspanak toplama |
| shield, crash | kazma (yumruk + tuğla) |
| pop | korsan çukura düşer |
| squash | çukur kapanır / korsan devrilir |
| ghost | korsan tepeden yeniden doğar |
| warp | kaçış merdiveni çıktı |
| pickup | güç / altın ıspanak |
| life | +1 can |
| clear, die, gameover, victory, click | bölüm sonu, ölüm, oyun bitti, tüm bölümler, düğmeler |
Müzik özgündür, kodla çalınır (`audio.js` `TUNES`).

## Sürümler
- 1.0.0: İlk sürüm. 36 el tasarımı bölüm, 6 tema, kodla çizilmiş Popeye/korsan/karo/arka planlar, 16 dil, AdMob (gerçek kimlikler), Android derleme altyapısı.
- 1.0.1: Telefonda yakın kamera (oyun alanı ekrana sığmayınca Popeye'yi izler, ~10 satır görünür), koyu oyun paneli, daha küçük ve saydam dokunmatik düğmeler, yeni kazma ikonu.

## v1.1.0 — sonsuz liman arcade güncellemesi
- İlk 36 orijinal bölüm korunur, sonrasında deterministik ve sınırsız üretim; zorluk eğrisi güvenli üst sınırlarla artar. Menü ve ilerleme artık toplam bölüm sınırı göstermez.
- Altın bakiyesi, 8 üniforma, 4 kalıcı beceri, isteğe bağlı ödüllü reklam ilerlemesi, günlük 1 ücretsiz 80 altın + en fazla 6 ödüllü 100 altın seçeneği, bölüm altını ikiye katlama (tek sefer) ve mevcut güç/devam reklamları. Reklamsız aynı bölüm yeniden denenebilir.
- 12 farklı gövde animasyon pozu, dört korsan, 12 nesne, gerçek alpha kaynak PNG ve WebP çalışma atlası. Parlak lacivert/krem/yeşil/altın panel, Lilita One, geniş tuşlar, dil listesi ve üç ses kademesi.
- AdMob UMP izin kontrolü ve gerçek SDK ödül olayı şart; mevcut reklam birimi kimlikleri aynı. İlk iki tamamlanan bölümde normal geçiş yok. Geçiş arası 110 sn, son ödülden sonra 60 sn. Doğrudan Android/iOS paketleme yapılmadı.
