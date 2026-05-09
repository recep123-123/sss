OMNINOMICS v9.1.8 Upload-Safe Category Hub DOM Mount Fix

Bu sürüm v9.1.7'de bazı sistemlerde Coin Pano içindeki PA/SMC kategori butonlarının görünmemesi sorununu düzeltir.

Düzeltme:
- PA/SMC kategori merkezi sadece renderer override'a bağlı kalmaz.
- Render bittikten sonra Coin Pano sayfasına DOM üzerinden güvenli şekilde mount edilir.
- Sinyaller kategori merkezi de aynı güvenli mount modeline alındı.
- PA alt sayfaları v918 id'leriyle yeniden kaydedildi.
- Grafik yalnızca Coin Pano ana ekranında kalır; alt PA sayfalarına grafik eklenmez.
- Public klasörü flat/upload-safe kalır.

Deploy sonrası Ctrl+F5 yapın; eski görünüm kalırsa service worker/site verisini temizleyin.
