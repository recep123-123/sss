OMNINOMICS v9.1.2 Upload-Safe Flat Bundle

Bu paket, tarayıcıda public klasörü yüklerken sekme çökmesini engellemek için hazırlandı.

Önemli değişiklik:
- public klasörü 30+ dosya/nested src yapısından 4 dosyaya indirildi.
- Tüm runtime JS modülleri tek dosyada birleştirildi: public/omni_app_bundle_v912.js
- docs klasörü kaldırıldı; boş docs klasörü deploy için gerekli değildir.

Deploy kökünde bulunması gerekenler:
- public/
- api/
- package.json
- vercel.json
- README_UPLOAD_SAFE_FLAT_V9_1_2.txt

Public içinde sadece şunlar var:
- index.html
- sw.js
- omni_worker_v711.js
- omni_app_bundle_v912.js

Vercel web arayüzünde klasör yükleme hâlâ Safari/Chrome sekmesini yorarsa, bu ZIP’i GitHub repo’ya yükleyip Vercel’i GitHub üzerinden deploy etmek veya Vercel CLI kullanmak daha güvenlidir.
