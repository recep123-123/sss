OMNINOMICS v9.1 FINAL STABLE
================================

Bu paket, v7.2.4 → v9.1.1 arasındaki tüm kritik hotfix, News Pulse, engine integrity, modüler mimari, test/regresyon ve release-candidate çalışmalarının nihai/stabil paketidir.

ÖNE ÇIKANLAR
------------
- Gerçekçi backtest: stopFirst varsayılanı, partial TP, PF zero-loss düzeltmesi.
- Sinyal motoru: likidite simetrisi, gap filtresi, rejim bazlı eşikler, BTC contagion hard-veto.
- Market structure: VWAP session ay/yıl reset fix, tentative pivot, Volume Profile / POC / HVN / LVN, hidden divergence.
- Haberler: News Pulse sayfası, CryptoPanic/NewsAPI opsiyonel, GDELT/CryptoCompare/RSS omurgası, dedupe, impact/sentiment/pulse skoru.
- Mimari: inline script yükü 1 seviyesine indirildi, legacy patch train modüllere ayrıldı, clean module registry/adapters eklendi.
- Güvenlik/kararlılık: Service Worker v910 final cache, asset query ?v=910, localStorage size guard, WS/REST race guard.
- Doğrulama: v8.9 regression, renderer snapshot lock, v9.1 final gate, scripts/validate_v910.mjs.

VERCEL DEPLOY
-------------
1. ZIP'i aç.
2. Kök klasörü Vercel'e yükle.
3. Framework preset: Other / Static.
4. Build command: npm test && npm run build
5. Output directory: public
6. API function sayısı: 12. Hobby limit korunmuştur.

OPSİYONEL ENVIRONMENT VARIABLES
-------------------------------
CRYPTOPANIC_API_KEY  News Pulse CryptoPanic kaynağı için.
NEWSAPI_KEY          Opsiyonel NewsAPI yedek haber kaynağı için.
CMC_API_KEY          CMC endpoint varsa kota/kalite artırmak için.

KONTROL
-------
- Lokal: npm test
- Tarayıcı: /tests-v910.html
- Uygulama içi: Sistem → V9.1 Final Stable

NOT
---
Eski sürüm README dosyaları docs/archive altında tutuldu. Aktif final doküman bu dosyadır.
