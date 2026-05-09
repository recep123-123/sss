/* ===================================================================
   OMNINOMICS · KOMUT GÜVERTESİ (Command Deck) v9.2.0
   ===================================================================
   AMAÇ:
   - 121 sayfayı 10 mega sekme + kategorili kenar çubuğu altında
     toparlamak.
   - Tamamı Türkçe arayüz, hiçbir mevcut sayfa silinmez.
   - Ctrl+K komut paleti ile her sayfaya 1 tıkla erişim.
   - Eski navigasyon sistemleri (v6 navGroups + v7.2 compactNav)
     üstüne monkey-patch olarak biner; eski PAGE_RENDERERS dokunulmaz.
   - Mobilde alt 5 ikon, üst sekmeler ikona düşer.
   =================================================================== */
(function(){
  'use strict';
  if(window.__OMNI_CMD_DECK_LOADED__) return;
  window.__OMNI_CMD_DECK_LOADED__ = true;

  const W = window, D = document;
  const VERSION = '9.2.0';
  const RELEASE = 'v9.2.0 Komut Güvertesi · Türkçe Arayüz';
  const safe = (fn, fb) => { try { return fn(); } catch(e){ return typeof fb === 'function' ? fb(e) : fb; } };
  const E = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  /* ===================================================================
     1) TÜRKÇE ETİKET SÖZLÜĞÜ
     Mevcut pages dizisinin ID'lerine Türkçe görünüm adı verir.
     Yan etkisi YOKTUR: orijinal pages[] dizisi olduğu gibi kalır,
     yalnız nav butonlarında bu etiketler kullanılır.
     =================================================================== */
  const TR_LABEL = {
    // Ana
    cockpitV72: 'Ana Kokpit',
    today: 'Bugün İşlem Var Mı?',
    unified: 'Birleşik Görünüm',
    dashboard: 'Eski Pano',
    // Piyasa
    macroV72: 'Genel Piyasa',
    feargreed: 'Korku ve Açgözlülük',
    heatmap: 'Isı Haritası',
    regime: 'Piyasa Düzeni',
    sectors: 'Sektör Güçleri',
    relative: 'Coin Karşılaştırma',
    gecko: 'CoinGecko Listesi',
    cmcContext: 'CMC Piyasa Bağlamı',
    cmcMovers: 'CMC İlk 100',
    defillama: 'DefiLlama Likidite',
    premium: 'Coinbase Primi',
    futures: 'Vadeli Veri Katmanı',
    // Para Birimi (Coin)
    coinV72: 'Para Panosu',
    coinPanel: 'Para Panosu (eski)',
    detail: 'Para Birimi Detayı',
    profiles: 'Para Birimi Kartı',
    watch: 'İzleme Listesi',
    padetail: 'PA · Para Birimi Detayı',
    coinPaOverviewV919: 'PA / SMC Özeti',
    coinMarketStructureV919: 'Yapı Kırılımı (BOS / CHOCH)',
    coinOrderBlocksV919: 'Emir Bloku',
    coinFvgV919: 'Boşluk / Dengesizlik (FVG)',
    coinLiquiditySweepV919: 'Likidite Avı / Tuzak',
    coinVolumeProfileV919: 'Hacim Profili / POC',
    coinSrV919: 'Destek ve Direnç',
    coinTrendFibV919: 'Eğilim ve Fibonacci',
    // Sinyal
    signalsV72: 'Sinyal Merkezi',
    signals: 'Tüm Sinyaller',
    opps: 'Fırsat Avcısı',
    setupq: 'Kurulum Kalitesi',
    verify: 'Sinyal Doğrulama',
    scorecard: 'Canlı Karne',
    notrade: 'Neden İşlem Yok?',
    journal: 'Sinyal Günlüğü',
    conflict: 'Çelişki Çözümü',
    decisionMode: 'Karar Modu',
    modebt: 'Karar Modu Karşılaştırma',
    edge: 'Avantaj ve Risk Raporu',
    attrib: 'Sinyal Atıf Günlüğü',
    tests691: 'Geriye Dönük Sınama',
    v8engine: 'Sinyal Motoru V8',
    // Çözümleme (Analiz)
    technicals: 'Teknik Çözümleme',
    mtf: 'Çoklu Zaman Çözümlemesi',
    pa: 'Fiyat Devinimi Tarayıcısı',
    paq: 'Fiyat Devinimi Kalitesi',
    paEngine: 'Fiyat Devinim Motoru',
    smc: 'Akıllı Para Alfa (SMC)',
    smartmoney: 'Akıllı Para Alanları',
    formations: 'Şekil Tarayıcı',
    ote: 'Optimal Giriş (OTE)',
    range: 'Aralık Sapması',
    rules: 'Sıkı Fiyat Devinim Kuralı',
    fakeout: 'Likidite Tuzağı',
    levels: 'Genel Destek / Direnç',
    vpa: 'Hacim ve Fiyat Çözümlemesi',
    pamtf: 'PA · Çoklu Zaman',
    scenarios: 'Olası Yollar',
    pabacktest: 'PA Geri Sınaması',
    // Akış
    flowV72: 'Akış Merkezi',
    doverview: 'Vadeli Genel Bakış',
    derivs: 'Fonlama / Açık Pozisyon',
    flow: 'Vadeli Akış',
    liquidity: 'Tabela / Derinlik',
    cvd: 'CVD / Emir Akışı',
    cvdLiquidityV916: 'CVD ve Likidite',
    hyperliquid: 'Hyperliquid Akışı',
    apiStatusV916: 'Veri Sağlığı',
    // Sınama (Test)
    researchV72: 'Sınama Merkezi',
    backtest: 'Geri Sınama',
    advancedbt: 'Gelişmiş Geri Sınama',
    workerbt: 'Çalışan Geri Sınaması (V6.3)',
    walkforward: 'İleri Yürüyüş Sınaması',
    wfmc: 'İleri Yürüyüş + Monte Carlo',
    optimizer: 'Ağırlık En İyileyici',
    portfolioBt: 'Portföy Geri Sınaması',
    portfolioV7: 'Portföy V7 Sınaması',
    pipelineV7: 'V7 Boru Hattı',
    calibration: 'Sinyal Ölçeklemesi',
    calibrationV67: 'V6.7.1 Ölçeklemesi',
    statsV68: 'V6.8 İstatistik',
    perf: 'Başarım Raporu',
    v65perf: 'V6.5 Başarım',
    errors: 'Hata Çözümlemesi',
    v89regression: 'V8.9 Geri Sınaması',
    strategyTestsV916: 'Strateji Sınamaları',
    coreV71: 'V7.1 Çekirdek Sınaması',
    research: 'Araştırma Merkezi',
    // Risk
    riskV72: 'Risk Merkezi',
    risk: 'Risk Ayarları',
    riskMotor: 'V6.2 Risk Motoru',
    entry: 'Giriş Motoru',
    exitopt: 'Çıkış En İyilemesi',
    tradeMgmt: 'ATR Yönetimi',
    paper: 'Sanal İşlem',
    alerts: 'Uyarılar',
    corrRisk: 'Korelasyon Riski',
    notes: 'Notlar',
    // Haber
    newsPulse: 'Haber Akışı',
    intel: 'Piyasa İstihbaratı',
    dintel: 'Vadeli İstihbarat',
    nintel: 'Haber İstihbaratı',
    sintel: 'Sosyal İstihbarat',
    intelOverlay: 'İstihbarat Katmanı',
    attention: 'Piyasa İlgisi',
    attSignals: 'İlgi Sinyalleri',
    dune: 'Dune Zincir Üstü',
    // Dizge (Sistem)
    systemV72: 'Sistem Sağlığı',
    advancedV72: 'Tüm Sayfalar (Arama)',
    settings: 'Ayarlar',
    dataKeys: 'API Anahtarları',
    debug: 'Veri Günlüğü',
    buildinfo: 'Yapı Bilgisi',
    selftest: 'Öz Sınama',
    pipeline: 'Motor Sağlığı',
    v8modules: 'V8.1 Bileşenleri',
    v8data: 'V8 Veri Katmanı',
    v8indicators: 'V8 Göstergeleri',
    v6arch: 'V6 Mimarisi',
    v83pages: 'V8.3 Sayfa Çıkarımı',
    v84cleanup: 'V8.4 Temizliği',
    v85snapshot: 'V8.5 Anlık Görüntü',
    v85tests: 'V8.5 Sınama Paketi',
    v88Adapter: 'V8.8 Adaptör',
    v88CleanModules: 'V8.8 Temiz Bileşenler',
    v91final: 'V9.1.1 Son Sürüm'
  };

  const labelOf = id => TR_LABEL[id] || (W.pages?.find(p=>p[0]===id)?.[1]) || id;

  /* ===================================================================
     2) MEGA SEKMELER (10 ana kategori)
     =================================================================== */
  const MEGA = [
    { id:'kokpit', label:'KOKPİT',     icon:'⌂', desc:'Ana karar paneli ve hızlı erişim' },
    { id:'piyasa', label:'PİYASA',     icon:'⊟', desc:'Genel piyasa, sektör ve makro' },
    { id:'coin',   label:'PARALAR',    icon:'⬢', desc:'Seçili para birimi panosu' },
    { id:'sinyal', label:'SİNYAL',     icon:'⚡', desc:'AL/SAT motorları, karne ve günlük' },
    { id:'analiz', label:'ÇÖZÜMLEME',  icon:'⌬', desc:'Teknik, PA, SMC, çoklu zaman' },
    { id:'akis',   label:'AKIŞ',       icon:'≋', desc:'Vadeli, fonlama, CVD, tabela' },
    { id:'test',   label:'SINAMA',     icon:'◫', desc:'Geri sınama, ileri yürüyüş, ölçek' },
    { id:'risk',   label:'RİSK',       icon:'◊', desc:'Portföy, pozisyon, korelasyon' },
    { id:'haber',  label:'HABER',      icon:'◑', desc:'Haber, istihbarat, ilgi' },
    { id:'sistem', label:'DİZGE',      icon:'⚙', desc:'Ayar, sağlık, sürüm bilgisi' }
  ];

  /* ===================================================================
     3) ALT GRUPLAR (kenar çubuğunda görünür)
     =================================================================== */
  const SUB = {
    kokpit: [
      { title:'Hızlı Karar', ids:['cockpitV72','today'] },
      { title:'Birleşik Görünüm', ids:['unified'] },
      { title:'Eski Pano', ids:['dashboard'] }
    ],
    piyasa: [
      { title:'Genel Piyasa', ids:['macroV72','feargreed','heatmap','regime'] },
      { title:'Sektör ve Güç', ids:['sectors','relative'] },
      { title:'Üst Listeler', ids:['gecko','cmcContext','cmcMovers'] },
      { title:'Likidite ve Vadeli', ids:['defillama','premium','futures'] }
    ],
    coin: [
      { title:'Para Birimi Panosu', ids:['coinV72','coinPanel','detail','profiles'] },
      { title:'Takip ve Liste', ids:['watch'] },
      { title:'PA / SMC Detayı', ids:['coinPaOverviewV919','coinMarketStructureV919','coinOrderBlocksV919','coinFvgV919','coinLiquiditySweepV919'] },
      { title:'Seviye ve Profil', ids:['coinVolumeProfileV919','coinSrV919','coinTrendFibV919'] },
      { title:'PA Ailesi (eski)', ids:['padetail'] }
    ],
    sinyal: [
      { title:'Sinyal Üretimi', ids:['signalsV72','signals','opps'] },
      { title:'Karar ve Mod', ids:['decisionMode','modebt','edge'] },
      { title:'Doğrulama ve Karne', ids:['verify','scorecard','setupq','notrade'] },
      { title:'Günlük ve Atıf', ids:['journal','attrib','conflict'] },
      { title:'Motor ve Sınama', ids:['v8engine','tests691'] }
    ],
    analiz: [
      { title:'Klasik Çözümleme', ids:['technicals','mtf','levels','vpa'] },
      { title:'Fiyat Devinimi', ids:['paEngine','pa','paq','pamtf','pabacktest'] },
      { title:'Akıllı Para (SMC)', ids:['smc','smartmoney','formations'] },
      { title:'Aralık ve Tuzak', ids:['range','rules','ote','fakeout','scenarios'] }
    ],
    akis: [
      { title:'Akış Merkezi', ids:['flowV72'] },
      { title:'Vadeli Verisi', ids:['doverview','derivs','flow'] },
      { title:'Tabela ve CVD', ids:['liquidity','cvd','cvdLiquidityV916'] },
      { title:'Borsa ve Sağlık', ids:['hyperliquid','apiStatusV916'] }
    ],
    test: [
      { title:'Geri Sınama', ids:['researchV72','backtest','advancedbt','pabacktest','workerbt'] },
      { title:'İleri Sınama', ids:['walkforward','wfmc','optimizer'] },
      { title:'Portföy Sınaması', ids:['portfolioBt','portfolioV7','pipelineV7'] },
      { title:'Ölçek ve Ayar', ids:['calibration','calibrationV67','statsV68'] },
      { title:'Başarım ve Hata', ids:['perf','v65perf','errors','v89regression'] },
      { title:'Strateji ve Çekirdek', ids:['strategyTestsV916','coreV71','research'] }
    ],
    risk: [
      { title:'Risk Motoru', ids:['riskV72','riskMotor','risk'] },
      { title:'Giriş ve Çıkış', ids:['entry','exitopt','tradeMgmt'] },
      { title:'Sanal Pozisyon', ids:['paper'] },
      { title:'Korelasyon ve Uyarı', ids:['corrRisk','alerts'] },
      { title:'Defter', ids:['notes'] }
    ],
    haber: [
      { title:'Haber Akışı', ids:['newsPulse'] },
      { title:'İstihbarat', ids:['intel','dintel','nintel','sintel','intelOverlay'] },
      { title:'İlgi ve Trend', ids:['attention','attSignals','dune'] }
    ],
    sistem: [
      { title:'Ayar ve Anahtar', ids:['settings','dataKeys'] },
      { title:'Sağlık ve Yapı', ids:['systemV72','pipeline','buildinfo','selftest'] },
      { title:'V8 Bileşenleri', ids:['v8modules','v8data','v8indicators','v6arch'] },
      { title:'Sürüm Notları', ids:['v83pages','v84cleanup','v85snapshot','v85tests','v88Adapter','v88CleanModules','v91final'] },
      { title:'Sayım ve Günlük', ids:['debug'] },
      { title:'Tüm Sayfalar', ids:['advancedV72'] }
    ]
  };

  /* page id -> mega kategori haritası */
  const PAGE2MEGA = (function(){
    const m = {};
    Object.keys(SUB).forEach(mega => {
      SUB[mega].forEach(g => g.ids.forEach(id => { m[id] = mega; }));
    });
    return m;
  })();

  /* Yeni eklenen / haritada olmayan sayfaları "Eklenenler"e yerleştir */
  function ensureAllPagesMapped(){
    const allIds = (W.pages || []).map(p => Array.isArray(p) ? p[0] : (p && p.id) || null).filter(Boolean);
    const others = allIds.filter(id => !PAGE2MEGA[id]);
    if(others.length){
      let g = SUB.sistem.find(g => g.title === 'Eklenenler');
      if(!g){ g = { title:'Eklenenler', ids:[] }; SUB.sistem.splice(SUB.sistem.length - 1, 0, g); }
      others.forEach(id => { if(!g.ids.includes(id)){ g.ids.push(id); PAGE2MEGA[id] = 'sistem'; } });
    }
  }

  /* ===================================================================
     4) DURUM
     =================================================================== */
  let currentMega = 'kokpit';
  const activeMegaForPage = pid => PAGE2MEGA[pid] || 'sistem';

  /* ===================================================================
     5) CSS — yeni nav kabuğu, mega bar, kenar çubuğu, palet
     Mevcut .nav ve diğer class'ları bozmamak için cmd* öneki kullanır.
     =================================================================== */
  function addCss(){
    if(D.getElementById('omni_cmd_deck_css')) return;
    const css = `
      /* === Mega sekme barı (üstte, sticky) === */
      #cmdMegaBar{display:flex;align-items:stretch;background:linear-gradient(180deg,#0b1220 0%,#08111c 100%);border-bottom:1px solid #24324b;padding:0 6px 0 8px;overflow-x:auto;position:sticky;top:0;z-index:60;backdrop-filter:blur(10px)}
      #cmdMegaBar::-webkit-scrollbar{height:5px}
      #cmdMegaBar::-webkit-scrollbar-thumb{background:#24324b;border-radius:99px}
      .cmdMegaItem{display:flex;align-items:center;gap:8px;padding:11px 14px;color:#b9c6d8;font-weight:1000;letter-spacing:.07em;font-size:11.5px;cursor:pointer;border:0;background:transparent;border-bottom:2px solid transparent;white-space:nowrap;transition:color .12s,background .12s,border-color .12s;font-family:inherit}
      .cmdMegaItem:hover{color:#dceaff;background:rgba(34,211,238,.05)}
      .cmdMegaItem.active{color:#22d3ee;border-bottom-color:#22d3ee;background:rgba(34,211,238,.07)}
      .cmdMegaIcon{font-size:15px;line-height:1;display:inline-block}
      .cmdCmdBtn{margin-left:auto;display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border:1px dashed rgba(34,211,238,.42);color:#22d3ee;background:rgba(34,211,238,.04);border-radius:8px;font-weight:1000;font-size:11px;cursor:pointer;align-self:center;letter-spacing:.04em;font-family:inherit;height:30px}
      .cmdCmdBtn:hover{background:rgba(34,211,238,.12);border-style:solid}
      .cmdKbd{font-family:ui-monospace,Consolas,monospace;font-size:10px;border:1px solid rgba(34,211,238,.32);border-radius:4px;padding:1px 5px;background:#07111e;color:#22d3ee}

      /* === Kenar çubuğu (mevcut .side içine giren cmdSideBox) === */
      .cmdSideBox{display:flex;flex-direction:column;gap:6px}
      .cmdSearch{width:100%;background:#0e1624;border:1px solid #2b3b57;color:#eaf1fb;border-radius:9px;padding:8px 11px;font-size:12px;outline:none;font-weight:700;font-family:inherit}
      .cmdSearch:focus{border-color:#22d3ee;box-shadow:0 0 0 2px rgba(34,211,238,.18)}
      .cmdMegaSub{display:flex;align-items:center;gap:9px;padding:8px 8px;font-size:10px;color:#8fa0b8;letter-spacing:.06em;border:1px solid rgba(34,211,238,.16);background:rgba(34,211,238,.04);border-radius:9px;margin-bottom:4px;line-height:1.3}
      .cmdMegaSub .icn{font-size:14px;color:#22d3ee}
      .cmdMegaSub b{color:#e9f2ff;font-size:12px;font-weight:1000;letter-spacing:.08em}
      .cmdMegaSub .desc{font-size:10px;color:#8fa0b8;margin-top:2px;display:block}
      .cmdSubGroup{margin:6px 0 0}
      .cmdSubTitle{font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:#7a90ad;font-weight:1000;padding:5px 4px 4px;display:flex;align-items:center;gap:6px;cursor:pointer;user-select:none;border-radius:6px}
      .cmdSubTitle:hover{color:#22d3ee;background:rgba(34,211,238,.04)}
      .cmdSubTitle::before{content:"▾";font-size:9px;color:#4f6684;width:10px;display:inline-block;flex:0 0 10px}
      .cmdSubGroup.collapsed .cmdSubTitle::before{content:"▸"}
      .cmdSubCount{margin-left:auto;color:#5a7090;font-size:10px;font-weight:700;background:#0e1624;border:1px solid #1c2638;border-radius:99px;padding:1px 7px}
      .cmdSubItems{display:grid;gap:1px;margin-top:1px}
      .cmdSubGroup.collapsed .cmdSubItems{display:none}
      .cmdNavBtn{display:block;width:100%;padding:8px 12px 8px 22px;border-radius:9px;border:1px solid transparent;background:transparent;color:#b9c6d8;font-weight:800;font-size:12.5px;text-align:left;cursor:pointer;letter-spacing:.005em;font-family:inherit;line-height:1.3}
      .cmdNavBtn:hover{background:rgba(34,211,238,.08);border-color:rgba(34,211,238,.18);color:#fff}
      .cmdNavBtn.active{background:linear-gradient(90deg,rgba(34,211,238,.16),rgba(22,240,139,.04));border-color:rgba(34,211,238,.32);box-shadow:inset 3px 0 0 #22d3ee;color:#fff}
      .cmdNavEmpty{color:#5a7090;font-size:11px;padding:10px;text-align:center;font-style:italic}

      /* === Komut Paleti (Ctrl+K) === */
      #cmdPaletteBackdrop{position:fixed;inset:0;background:rgba(2,5,11,.78);backdrop-filter:blur(10px);z-index:9999;display:none;align-items:flex-start;justify-content:center;padding:80px 16px}
      #cmdPaletteBackdrop.open{display:flex}
      .cmdPalette{width:100%;max-width:680px;background:linear-gradient(180deg,#0d1624,#070a0f);border:1px solid rgba(34,211,238,.36);border-radius:16px;box-shadow:0 28px 90px rgba(0,0,0,.7),0 0 0 1px rgba(34,211,238,.1);overflow:hidden}
      .cmdPaletteHead{padding:14px 14px 10px;border-bottom:1px solid #1c2638}
      .cmdPaletteHead input{width:100%;background:#0b121d;border:1px solid #2b3b57;color:#eaf1fb;border-radius:10px;padding:12px 14px;font-size:14px;outline:none;font-weight:800;font-family:inherit}
      .cmdPaletteHead input:focus{border-color:#22d3ee;box-shadow:0 0 0 2px rgba(34,211,238,.18)}
      .cmdPaletteHint{font-size:10px;color:#8fa0b8;margin-top:7px;letter-spacing:.04em}
      .cmdPaletteList{max-height:440px;overflow:auto;padding:6px}
      .cmdPaletteList::-webkit-scrollbar{width:6px}
      .cmdPaletteList::-webkit-scrollbar-thumb{background:#24324b;border-radius:99px}
      .cmdPaletteItem{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:9px;cursor:pointer;color:#dbeafe;font-size:13px;font-weight:700;font-family:inherit;border:1px solid transparent}
      .cmdPaletteItem:hover, .cmdPaletteItem.sel{background:rgba(34,211,238,.1);border-color:rgba(34,211,238,.22)}
      .cmdPaletteCat{flex:0 0 auto;font-size:9px;letter-spacing:.1em;color:#22d3ee;font-weight:1000;background:rgba(34,211,238,.1);padding:3px 8px;border-radius:99px;text-transform:uppercase;min-width:74px;text-align:center}
      .cmdPaletteSpacer{flex:1}
      .cmdPaletteHotkey{font-size:10px;color:#5a7090;font-family:ui-monospace,Consolas,monospace}
      .cmdPaletteFoot{display:flex;gap:14px;padding:10px 14px;border-top:1px solid #1c2638;font-size:10px;color:#8fa0b8;flex-wrap:wrap}
      .cmdPaletteFoot span b{color:#dbeafe;font-family:ui-monospace,Consolas,monospace;background:#0e1624;border:1px solid #2b3b57;border-radius:4px;padding:1px 5px;font-weight:700}
      .cmdPaletteEmpty{padding:30px;text-align:center;color:#8fa0b8;font-size:12px}

      /* === Mobil bar (alt 5 ikon) === */
      .cmdMobBtn{display:flex!important;flex-direction:column;align-items:center;gap:1px;line-height:1.1}
      .cmdMobBtn .ic{font-size:15px}
      .cmdMobBtn .lb{font-size:10px;letter-spacing:.04em}

      /* === Mobil mega bar — ikona düş === */
      @media(max-width:900px){
        #cmdMegaBar{padding:0 4px}
        .cmdMegaItem{padding:9px 8px;font-size:9.5px;letter-spacing:.04em}
        .cmdMegaItem .cmdMegaLabel{display:none}
        .cmdMegaIcon{font-size:18px}
        .cmdMegaItem.active .cmdMegaLabel{display:inline}
        .cmdCmdBtn{padding:5px 8px;font-size:9.5px}
        .cmdCmdBtn .cmdKbd{display:none}
      }

      /* v7.2 başlık eki gizleme (Türkçe yapı için) */
      .side .brand p:after{content:none!important}
    `;
    const stl = D.createElement('style');
    stl.id = 'omni_cmd_deck_css';
    stl.textContent = css;
    D.head.appendChild(stl);
  }

  /* ===================================================================
     6) ÜST MEGA SEKME BAR
     =================================================================== */
  function ensureMegaBar(){
    let bar = D.getElementById('cmdMegaBar');
    if(bar) return bar;
    const main = D.querySelector('main');
    if(!main) return null;
    bar = D.createElement('section');
    bar.id = 'cmdMegaBar';
    main.insertBefore(bar, main.firstChild);
    return bar;
  }

  function renderMegaBar(){
    const bar = ensureMegaBar();
    if(!bar) return;
    const html = MEGA.map(m =>
      `<button class="cmdMegaItem ${currentMega === m.id ? 'active' : ''}" data-mega="${m.id}" title="${E(m.desc)}">
        <span class="cmdMegaIcon">${m.icon}</span>
        <span class="cmdMegaLabel">${E(m.label)}</span>
      </button>`
    ).join('') +
    `<button class="cmdCmdBtn" id="cmdOpenPalette" title="Komut Paleti (Ctrl+K)"><span>KOMUT</span><span class="cmdKbd">Ctrl K</span></button>`;
    bar.innerHTML = html;
    bar.querySelectorAll('[data-mega]').forEach(el => {
      el.addEventListener('click', () => setMega(el.getAttribute('data-mega')));
    });
    const cmdBtn = bar.querySelector('#cmdOpenPalette');
    if(cmdBtn) cmdBtn.addEventListener('click', openPalette);
  }

  function setMega(id){
    if(!SUB[id]) return;
    currentMega = id;
    const groups = SUB[id] || [];
    const allIds = groups.flatMap(g => g.ids).filter(pid => (W.pages || []).some(p => p[0] === pid));
    if(allIds.length){
      const stPage = W.st?.page;
      if(!allIds.includes(stPage)){
        if(typeof W.go === 'function') W.go(allIds[0]);
      }
    }
    renderMegaBar();
    renderSide();
  }

  /* ===================================================================
     7) SOL KENAR ÇUBUĞU
     =================================================================== */
  function renderSide(){
    const side = D.getElementById('nav');
    if(!side) return;
    const stPage = W.st?.page || '';
    const mega = MEGA.find(m => m.id === currentMega) || MEGA[0];
    const groups = SUB[currentMega] || [];

    let html = `<div class="cmdSideBox">
      <input class="cmdSearch" id="cmdSideSearch" placeholder="Sayfa ara…  (Ctrl+K)" autocomplete="off" />
      <div class="cmdMegaSub">
        <span class="icn">${mega.icon}</span>
        <div><b>${E(mega.label)}</b><span class="desc">${E(mega.desc)}</span></div>
      </div>`;

    let hasItems = false;
    groups.forEach((g, gi) => {
      const validIds = g.ids.filter(id => (W.pages || []).some(p => p[0] === id));
      if(!validIds.length) return;
      hasItems = true;
      const open = validIds.includes(stPage) || gi < 2;
      const items = validIds.map(id =>
        `<button class="cmdNavBtn ${stPage === id ? 'active' : ''}" data-go="${E(id)}">${E(labelOf(id))}</button>`
      ).join('');
      html += `<div class="cmdSubGroup ${open ? '' : 'collapsed'}" data-sg="${gi}">
        <div class="cmdSubTitle">${E(g.title)}<span class="cmdSubCount">${validIds.length}</span></div>
        <div class="cmdSubItems">${items}</div>
      </div>`;
    });
    if(!hasItems) html += `<div class="cmdNavEmpty">Bu kategoride henüz sayfa yok.</div>`;
    html += `</div>`;
    side.innerHTML = html;

    side.querySelectorAll('.cmdSubTitle').forEach(el => {
      el.addEventListener('click', () => el.parentElement.classList.toggle('collapsed'));
    });
    side.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-go');
        recordRecent(id);
        if(typeof W.go === 'function') W.go(id);
      });
    });
    const search = side.querySelector('#cmdSideSearch');
    if(search){
      search.addEventListener('input', () => {
        if(search.value.length >= 1) openPalette(search.value);
      });
      search.addEventListener('keydown', e => {
        if(e.key === 'Enter' || e.key === 'ArrowDown'){
          e.preventDefault();
          openPalette(search.value);
        }
      });
    }
  }

  /* ===================================================================
     8) MOBİL ALT BAR — 5 ikon
     =================================================================== */
  function renderMnav(){
    const mnav = D.getElementById('mnav');
    if(!mnav) return;
    const items = [
      { id:'cockpitV72',  l:'Kokpit', i:'⌂' },
      { id:'signalsV72',  l:'Sinyal', i:'⚡' },
      { id:'coinV72',     l:'Para',   i:'⬢' },
      { id:'riskV72',     l:'Risk',   i:'◊' },
      { id:'advancedV72', l:'Menü',   i:'☰' }
    ];
    const stPage = W.st?.page || '';
    mnav.innerHTML = items.map(it =>
      `<button class="btn cmdMobBtn ${stPage === it.id ? 'primary' : ''}" data-go="${it.id}">
        <span class="ic">${it.i}</span><span class="lb">${it.l}</span>
      </button>`
    ).join('');
    mnav.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-go');
        recordRecent(id);
        if(typeof W.go === 'function') W.go(id);
      });
    });
  }

  /* ===================================================================
     9) KOMUT PALETİ (Ctrl+K)
     =================================================================== */
  let palSel = 0, palResults = [];

  function buildPalette(){
    if(D.getElementById('cmdPaletteBackdrop')) return;
    const bd = D.createElement('div');
    bd.id = 'cmdPaletteBackdrop';
    bd.innerHTML = `<div id="cmdPalette" class="cmdPalette">
      <div class="cmdPaletteHead">
        <input id="cmdPaletteInput" placeholder="Sayfa, fonksiyon veya para birimi yaz: 'BTC', 'PA Motor', 'İleri Yürüyüş'…" autocomplete="off" />
        <div class="cmdPaletteHint">Yön tuşları seç · Enter aç · Esc kapat · Ctrl+K aç/kapat</div>
      </div>
      <div class="cmdPaletteList" id="cmdPaletteList"></div>
      <div class="cmdPaletteFoot">
        <span><b>↑↓</b> seç</span>
        <span><b>↵</b> aç</span>
        <span><b>Esc</b> kapat</span>
        <span style="margin-left:auto;color:#22d3ee" id="cmdPaletteCount"></span>
      </div>
    </div>`;
    bd.addEventListener('click', e => { if(e.target.id === 'cmdPaletteBackdrop') closePalette(); });
    D.body.appendChild(bd);
    const input = D.getElementById('cmdPaletteInput');
    input.addEventListener('input', () => palSearch(input.value));
    input.addEventListener('keydown', palKey);
  }

  function openPalette(initialQuery){
    buildPalette();
    const bd = D.getElementById('cmdPaletteBackdrop');
    if(!bd) return;
    bd.classList.add('open');
    const input = D.getElementById('cmdPaletteInput');
    setTimeout(() => {
      input.value = initialQuery || '';
      input.focus();
      palSearch(input.value);
    }, 30);
  }

  function closePalette(){
    const bd = D.getElementById('cmdPaletteBackdrop');
    if(bd) bd.classList.remove('open');
  }

  function palSearch(q){
    q = (q || '').trim().toLowerCase();
    const all = (W.pages || []).map(p => ({
      id: p[0],
      label: labelOf(p[0]),
      origLabel: p[1] || '',
      mega: PAGE2MEGA[p[0]] || 'sistem'
    }));
    let results;
    if(!q){
      const recents = (W.__omniCmdRecents || []).filter(x => all.some(a => a.id === x)).slice(0, 8);
      const recArr = recents.map(id => all.find(a => a.id === id)).filter(Boolean);
      const rest = all.filter(a => !recents.includes(a.id)).slice(0, 30);
      results = [...recArr, ...rest];
    } else {
      const parts = q.split(/\s+/).filter(Boolean);
      results = all.filter(a => {
        const t = (a.label + ' ' + a.origLabel + ' ' + a.id + ' ' + a.mega).toLowerCase();
        return parts.every(part => t.includes(part));
      }).slice(0, 50);
    }
    palResults = results;
    palSel = 0;
    palRender();
  }

  function palRender(){
    const list = D.getElementById('cmdPaletteList');
    const count = D.getElementById('cmdPaletteCount');
    if(!list) return;
    if(count) count.textContent = `${palResults.length} sonuç · ${(W.pages || []).length} sayfa toplam`;
    if(!palResults.length){
      list.innerHTML = `<div class="cmdPaletteEmpty">Eşleşen sayfa yok. Farklı bir kelime dene.</div>`;
      return;
    }
    list.innerHTML = palResults.map((r, i) => {
      const mg = MEGA.find(m => m.id === r.mega);
      return `<div class="cmdPaletteItem ${i === palSel ? 'sel' : ''}" data-id="${E(r.id)}" data-i="${i}">
        <span class="cmdPaletteCat">${E(mg ? mg.label : r.mega)}</span>
        <span>${E(r.label)}</span>
        <span class="cmdPaletteSpacer"></span>
        <span class="cmdPaletteHotkey">${E(r.id)}</span>
      </div>`;
    }).join('');
    list.querySelectorAll('[data-id]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        palSel = Number(el.getAttribute('data-i')) || 0;
        list.querySelectorAll('.cmdPaletteItem').forEach((x, i) => x.classList.toggle('sel', i === palSel));
      });
      el.addEventListener('click', () => palGo(el.getAttribute('data-id')));
    });
    const sel = list.querySelector('.sel');
    if(sel) sel.scrollIntoView({ block:'nearest' });
  }

  function palKey(e){
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      palSel = Math.min(palResults.length - 1, palSel + 1);
      palRender();
    } else if(e.key === 'ArrowUp'){
      e.preventDefault();
      palSel = Math.max(0, palSel - 1);
      palRender();
    } else if(e.key === 'Enter'){
      e.preventDefault();
      const r = palResults[palSel];
      if(r) palGo(r.id);
    } else if(e.key === 'Escape'){
      e.preventDefault();
      closePalette();
    }
  }

  function palGo(id){
    closePalette();
    if(!id) return;
    recordRecent(id);
    if(typeof W.go === 'function') W.go(id);
  }

  function recordRecent(id){
    if(!id) return;
    W.__omniCmdRecents = [id, ...((W.__omniCmdRecents || []).filter(x => x !== id))].slice(0, 12);
    try { localStorage.setItem('omniCmdRecents', JSON.stringify(W.__omniCmdRecents)); } catch {}
  }

  function loadRecents(){
    try { W.__omniCmdRecents = JSON.parse(localStorage.getItem('omniCmdRecents') || '[]'); }
    catch { W.__omniCmdRecents = []; }
  }

  /* ===================================================================
     10) NAVIGASYON OVERRIDE
     v6 nav() ve v7.2 installNav() üzerine biner. Eski tüm sayfa
     ID'leri ve PAGE_RENDERERS dokunulmaz.
     =================================================================== */
  function installNav(){
    const newNav = function(){
      ensureAllPagesMapped();
      const pid = W.st?.page;
      if(pid){
        const m = activeMegaForPage(pid);
        if(m && m !== currentMega) currentMega = m;
      }
      renderMegaBar();
      renderSide();
      renderMnav();
    };
    newNav._cmdDeck = true;
    W.nav = newNav;
  }

  function patchRender(){
    const base = W.render;
    if(typeof base === 'function' && !base._cmdDeck){
      const wrapped = function(){
        const out = base.apply(this, arguments);
        try { if(W.nav && W.nav._cmdDeck) W.nav(); } catch {}
        return out;
      };
      wrapped._cmdDeck = true;
      wrapped._base = base;
      W.render = wrapped;
    }
    /* sel() override edilmişse de korunur — v7.2 sel'i coinV72 açar */
  }

  function patchTitle(){
    try {
      D.title = 'OMNINOMICS · Komut Güvertesi';
      const h = D.querySelector('.title h2');
      if(h) h.textContent = 'OMNINOMICS · KOMUT GÜVERTESİ';
      const sub = D.querySelector('.title span');
      if(sub) sub.textContent = '10 ana sekme · Türkçe arayüz · komut paleti · 121 sayfa erişilebilir';
      const brandSub = D.querySelector('.brand p');
      if(brandSub) brandSub.textContent = 'Komut Güvertesi · v9.2.0';
    } catch {}
  }

  function bindHotkey(){
    if(W.__cmdDeckHotkey) return;
    W.__cmdDeckHotkey = true;
    D.addEventListener('keydown', e => {
      if((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')){
        e.preventDefault();
        const bd = D.getElementById('cmdPaletteBackdrop');
        if(bd && bd.classList.contains('open')) closePalette();
        else openPalette();
      }
    });
  }

  /* ===================================================================
     11) KURULUM
     =================================================================== */
  let installed = false;
  function install(){
    addCss();
    if(!installed){ loadRecents(); bindHotkey(); installed = true; }
    ensureAllPagesMapped();
    patchTitle();
    installNav();
    patchRender();
    const pid = W.st?.page;
    if(pid) currentMega = activeMegaForPage(pid);
    if(typeof W.nav === 'function') W.nav();
  }

  /* Geç yükleme — tüm modüller (v8, v9.1.9) bittikten sonra tekrar uygula */
  function scheduleInstalls(){
    install();
    setTimeout(install, 300);
    setTimeout(install, 1200);
    setTimeout(install, 2500);
    setTimeout(install, 5000);
  }

  if(D.readyState === 'loading'){
    D.addEventListener('DOMContentLoaded', scheduleInstalls, { once:true });
  } else {
    scheduleInstalls();
  }

  /* ===================================================================
     12) GENEL ARAYÜZ — tanılama için
     =================================================================== */
  W.__omniCmdDeck = {
    version: VERSION,
    release: RELEASE,
    health: () => ({
      ok: true,
      mega: currentMega,
      page: W.st?.page,
      pageCount: (W.pages || []).length,
      mappedCount: Object.keys(PAGE2MEGA).length,
      unmappedCount: (W.pages || []).filter(p => !PAGE2MEGA[p[0]]).length
    }),
    open: openPalette,
    close: closePalette,
    setMega,
    labelOf,
    MEGA,
    SUB,
    reinstall: install
  };

  console.log('OMNINOMICS ' + RELEASE + ' yüklendi · sayfa sayısı: ' + (W.pages || []).length);
})();
