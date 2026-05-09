================================================================
OMNINOMICS v9.2.0 — KOMUT GÜVERTESİ (Command Deck)
================================================================
Sürüm: v9.2.0 · Türkçe Arayüz
Önceki: v9.1.9 Persistent Category Hub Lock
Yapı: Upload-safe / Vercel hazır

----------------------------------------------------------------
NEDEN BU SÜRÜM?
----------------------------------------------------------------
Önceki sürümde 145 sayfa ID'si üç farklı navigasyon sistemine
(eski navGroups, v7.2 compactNav, v9.1.9 kategori hub) dağılmıştı.
Menüler dağınık, bazı butonlar tekrarlı, mobilde alt bar tutarsızdı.

v9.2.0 tek bir profesyonel terminal şablonu kuruyor:
  · 10 ana mega sekme (üstte, sticky)
  · Kategori kenar çubuğu (sol, açılır gruplu)
  · Komut Paleti (Ctrl+K) — 121 sayfanın hepsine anında erişim
  · Mobil 5 ikonlu alt bar
  · TAMAMI TÜRKÇE etiket sistemi
  · Hiçbir sayfa silinmedi, hiçbir motor değişmedi

----------------------------------------------------------------
NE DEĞİŞTİ — TEKNİK
----------------------------------------------------------------
EKLENEN tek dosya:
  public/omni_command_deck_v920.js

DEĞİŞEN tek dosya:
  public/index.html
  (yalnızca </body> öncesine 1 satır script eklendi —
   v919 bundle'ı bittikten sonra v920 deck yüklenir)

DOKUNULMAYAN her şey:
  · public/omni_app_bundle_v919.js (485 KB ana motor)
  · public/omni_worker_v711.js (geri sınama çalışanı)
  · public/sw.js (servis çalışanı)
  · api/* (tüm uç noktalar)
  · scripts/validate_v911..919.mjs (eski doğrulamalar)
  · vercel.json, package.json
  · pages dizisi, PAGE_RENDERERS, st (durum) — hiçbiri yeniden
    yazılmadı, üzerine monkey-patch ile bindi.

----------------------------------------------------------------
10 MEGA SEKME
----------------------------------------------------------------
1.  KOKPİT      (⌂)  — Ana karar paneli, hızlı erişim
2.  PİYASA      (⊟)  — Genel piyasa, sektör, makro
3.  PARALAR     (⬢)  — Para birimi panosu, PA / SMC ailesi
4.  SİNYAL      (⚡)  — AL/SAT motorları, karne, günlük
5.  ÇÖZÜMLEME   (⌬)  — Teknik, fiyat devinimi, çoklu zaman
6.  AKIŞ        (≋)  — Vadeli, fonlama, CVD, tabela
7.  SINAMA      (◫)  — Geri sınama, ileri yürüyüş, ölçek
8.  RİSK        (◊)  — Portföy, pozisyon, korelasyon
9.  HABER       (◑)  — Haber akışı, istihbarat, ilgi
10. DİZGE       (⚙)  — Ayar, sağlık, sürüm bilgisi

Her mega sekme 3-6 alt grup içerir. Alt gruplar açılır/kapanır.
Aktif sayfanın ait olduğu mega sekme otomatik aktifleşir.

----------------------------------------------------------------
KOMUT PALETİ (Ctrl+K)
----------------------------------------------------------------
· Klavye: Ctrl+K (Mac: Cmd+K)
· Menü: sağ üstte "KOMUT" düğmesi
· Kenar çubuğu üstündeki arama kutusuna 1 harf yazınca açılır

Aramada:
  - Türkçe etiket
  - Orijinal İngilizce etiket
  - Sayfa ID'si
  - Mega kategori adı
  hepsi bir anda taranır. Çoklu kelime desteği var
  ("ileri yürüyüş", "geri sınama", "PA SMC" gibi).

Yön tuşları + Enter ile seçim. Esc ile kapatma.
Son kullanılan 12 sayfa boş aramada otomatik listelenir.

----------------------------------------------------------------
TÜRKÇE ARAYÜZ
----------------------------------------------------------------
Sözlük (TR_LABEL) 129 sayfa için Türkçe ad tanımlı.
Örnekler:
  Backtest                    → Geri Sınama
  Walk-forward                → İleri Yürüyüş Sınaması
  Calibration                 → Sinyal Ölçeklemesi
  Optimizer                   → Ağırlık En İyileyici
  Order Block                 → Emir Bloku
  FVG / Imbalance             → Boşluk / Dengesizlik (FVG)
  Liquidity Sweep             → Likidite Avı / Tuzak
  Volume Profile              → Hacim Profili / POC
  Multi-timeframe (MTF)       → Çoklu Zaman Çözümlemesi
  Smart Money Concepts (SMC)  → Akıllı Para Alfa
  Coin Detail                 → Para Birimi Detayı
  Watchlist                   → İzleme Listesi
  Settings                    → Ayarlar
  Build Info                  → Yapı Bilgisi
  Self-Test                   → Öz Sınama

Etiket sözlüğü dışındaki sayfalar mevcut isimleriyle görünür.
Sözlüğe ekleme yapmak istersen omni_command_deck_v920.js
içindeki TR_LABEL nesnesine yeni satır eklemek yeter.

----------------------------------------------------------------
GÜVENCELER
----------------------------------------------------------------
✓ Mevcut tüm 145 sayfa ID'si ÇALIŞMAYA DEVAM EDER
✓ go('paEngine'), go('walkforward') gibi tüm çağrılar çalışır
✓ V9.1.9 Coin Pano kategori hub'ı YERİNDE KALIR
✓ V9.1.9 Sinyal hub'ı YERİNDE KALIR
✓ Worker, websocket, API uç noktaları aynı
✓ Yapay zekâ motoru, indikatörler, geri sınama dokunulmadı
✓ st (durum) yapısı ve localStorage anahtarları aynı
✓ 26/26 yapı doğrulaması geçti

----------------------------------------------------------------
DAĞITIM
----------------------------------------------------------------
1. ZIP içeriğini GitHub deposunun köküne çıkar (üzerine yaz).
2. git add . && git commit -m "v9.2.0 Komut Güvertesi · Türkçe"
3. git push
4. Vercel otomatik dağıtır (vercel.json korunmuş).

İlk açılışta tarayıcıda Ctrl+Shift+R ile sert yenileme öneririz
(eski JS cache temizlenir).

----------------------------------------------------------------
SORUN GİDERME
----------------------------------------------------------------
Konsola yazınca tanılama:
  __omniCmdDeck.health()      // mega/page/sayım
  __omniCmdDeck.MEGA          // 10 sekme
  __omniCmdDeck.SUB.test      // sınama alt grupları
  __omniCmdDeck.reinstall()   // navı yeniden uygula
  __omniCmdDeck.open()        // komut paletini aç

Beklenmeyen sayfa "DİZGE > Eklenenler" altında görünür —
TR_LABEL'a eklendikçe hedef sekmesine taşınabilir.

----------------------------------------------------------------
DOĞRULAMA
----------------------------------------------------------------
node scripts/validate_v920.mjs

Beklenen çıktı:
  Sonuç: 26 geçti, 0 başarısız

----------------------------------------------------------------
SORU / DEĞİŞİKLİK
----------------------------------------------------------------
Mega sekme adlarını, ikonları, alt grup sıralamasını veya
Türkçe etiketleri değiştirmek için omni_command_deck_v920.js
içindeki MEGA, SUB ve TR_LABEL bloklarını düzenle.

Yeni sayfa eklemek istediğinde mevcut pattern korunur:
  pages.push(['yeniId','Eski Etiket']);
  PAGE_RENDERERS.yeniId = ()=>...;
v9.2.0 onu otomatik yakalar; TR_LABEL.yeniId = 'Türkçe Adı'
satırını eklersen Türkçe görünür, eklemezsen orijinal adıyla
"DİZGE > Eklenenler" altında çıkar.
