OMNINOMICS v9.1.4 Upload-Safe Live Bridge Fix

Bu paket v9.1.3'te görülen "üst KPI veriyi görüyor ama Ana Kokpit gövdesi Veri bekleniyor" sorununu hedefler.

Kök dizin yüklenmelidir:
- public/
- api/
- package.json
- vercel.json

public klasörü yine sade tutuldu:
- index.html
- sw.js
- omni_worker_v711.js
- omni_app_bundle_v914.js

Düzeltme:
- index.html dış bundle yüklenmeden önce explicit live runtime accessor ekler.
- External bundle artık st / PAGE_RENDERERS / pages / navGroups verisine bu accessor üzerinden ulaşır.
- Service Worker cache v914'e çekildi.

Deploy sonrası önerilenler:
1. Vercel'e paketi yükle.
2. Deploy tamamlanınca Ctrl+F5 yap.
3. Sorun devam ederse tarayıcı site verilerini/service worker cache'ini temizle.
