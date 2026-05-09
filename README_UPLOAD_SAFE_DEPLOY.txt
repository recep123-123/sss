OMNINOMICS v9.1.1 Upload-Safe Final Stable

Bu paket Vercel web arayüzünde dosya yükleme sırasında sekme çökmesini azaltmak için sadeleştirilmiştir.

Kök dizinde şu öğeler kalmalıdır:
- public/
- api/
- package.json
- vercel.json
- scripts/validate_v911.mjs
- README_UPLOAD_SAFE_DEPLOY.txt

Yükleme yöntemi:
1. ZIP'i aç.
2. Kök klasörü ya da doğrudan bu ZIP'i Vercel'e yükle.
3. public klasörünü tek başına statik host'a yüklersen arayüz açılır ama api endpoint'leri çalışmaz.
4. Tam canlı veri için api klasörü, package.json ve vercel.json kökte kalmalıdır.

Opsiyonel environment variables:
- CRYPTOPANIC_API_KEY
- NEWSAPI_KEY
- CMC_API_KEY

Vercel ayarları:
- Framework: Other / Static
- Build command: npm run build
- Output directory: public
- API function sayısı: 12
