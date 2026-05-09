OMNINOMICS v9.1.3 Upload-Safe Data Bridge Fix

Bu paket v9.1.2 flat bundle sonrası görülen “üst KPI gelir ama sayfa gövdesi Veri bekleniyor” sorununu düzeltir.

Kök yükleme yapısı:
- public/
- api/
- package.json
- vercel.json

Ana düzeltme:
- public/omni_app_bundle_v913.js içine runtime global bridge eklendi.
- Legacy shell tarafındaki top-level let/const st ve PAGE_RENDERERS, external modüllerin kullandığı window.st/window.PAGE_RENDERERS üzerinden güvenli getter ile erişilebilir hale getirildi.
- v8.3/v9 sayfa modülleri artık gerçek canlı state’i görür.

Deploy sonrası:
1. Vercel’e kök klasörü yükle.
2. Deploy tamamlanınca tarayıcıda Ctrl+F5 yap.
3. Gerekirse Application > Service Workers > Unregister / Clear storage yap.
