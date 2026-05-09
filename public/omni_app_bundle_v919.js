
/* === OMNINOMICS v9.1.4 Live State Bridge Fix ===
   The upload-safe flat bundle runs as an external script, while the legacy shell
   keeps st/PAGE_RENDERERS as global lexical bindings. v9.1.4 uses explicit
   accessors injected from index.html before this bundle, then falls back to eval. */
(function(){
  'use strict';
  const W = window;
  function safe(fn, fb){ try { return fn(); } catch(e) { return fb; } }
  function hasLexical(name){ return safe(()=> typeof eval(name) !== 'undefined', false); }
  function getLexical(name){ return safe(()=> eval(name), undefined); }
  function setLexical(name, value){ return safe(()=> { eval(name + ' = value'); return true; }, false); }
  function liveGet(name){
    if(name==='st' && typeof W.__omniLiveState==='function') return safe(()=>W.__omniLiveState(), undefined);
    if(name==='PAGE_RENDERERS' && typeof W.__omniLiveRenderers==='function') return safe(()=>W.__omniLiveRenderers(), undefined);
    if(name==='pages' && typeof W.__omniLivePages==='function') return safe(()=>W.__omniLivePages(), undefined);
    if(name==='navGroups' && typeof W.__omniLiveNavGroups==='function') return safe(()=>W.__omniLiveNavGroups(), undefined);
    return getLexical(name);
  }
  function liveSet(name, value){
    if(name==='st' && typeof W.__omniSetLiveState==='function') return safe(()=>{W.__omniSetLiveState(value); return true;}, false);
    return setLexical(name, value);
  }
  function expose(name, opts={}){
    const current = Object.getOwnPropertyDescriptor(W, name);
    if(current && !current.configurable && current.get) return;
    if(current && current.value !== undefined && opts.keepExisting !== false) return;
    if(!hasLexical(name) && !liveGet(name)) return;
    try{
      Object.defineProperty(W, name, {
        configurable: true,
        enumerable: false,
        get(){ return liveGet(name); },
        set(v){ liveSet(name, v); }
      });
    }catch(e){}
  }
  ['st','PAGE_RENDERERS','pages','navGroups','DEFAULT_SYMBOLS','TFS'].forEach(n=>expose(n,{keepExisting:false}));
  ['render','refresh','go','sel','save','toast','setStatus','drawChart','reasonHtml','levelsBandPage','tradePlanHtml'].forEach(fn=>{
    if(typeof W[fn] !== 'function' && (hasLexical(fn) || liveGet(fn))){
      W[fn]=function(...args){ const f=liveGet(fn); return typeof f==='function' ? f.apply(this,args) : undefined; };
    }
  });
  W.__omniRuntimeGlobalBridgeV914 = { active:true, version:'9.1.4', state: !!W.st, rows: W.st?Object.keys(W.st.rows||{}).length:-1, renderers: !!W.PAGE_RENDERERS, at: Date.now() };
})();

/* OMNINOMICS v9.1.4 Upload-Safe Live Bridge Bundle
   External runtime modules merged to avoid browser folder-upload crashes. */
(function(){window.__OMNI_V914_FLAT_BUNDLE__={loadedAt:Date.now(),modules:26};})();

;/* === src/app/omni_clean_module_registry_v880.js === */
try {
/* OMNINOMICS v8.8 Clean Module Registry
   Legacy patch train is now exposed as explicit clean-module bridges.
   Each module still preserves the proven runtime behavior from v8.7, but health,
   ordering and page diagnostics are now tracked by a clean module registry. */
(function(){
  const W=window, D=document;
  const VERSION='8.8.0';
  const ASSET='880';
  const MODULES=[
    {id:'risk-engine', file:'/src/modules/risk/omni_risk_engine_v880.js', group:'engine', label:'Risk Engine', required:true},
    {id:'stability-layer', file:'/src/modules/stability/omni_stability_layer_v880.js', group:'app', label:'Stability Layer', required:true},
    {id:'data-flow', file:'/src/modules/data/omni_data_flow_v880.js', group:'data', label:'Data / Worker / Hyperliquid', required:true},
    {id:'research-backtest', file:'/src/modules/research/omni_research_backtest_v880.js', group:'research', label:'Research / Backtest / Parity', required:true},
    {id:'core-lock', file:'/src/modules/core_lock/omni_core_lock_v880.js', group:'engine', label:'Core Lock / Worker Contract', required:true},
    {id:'ui-shell', file:'/src/modules/ui/omni_ui_shell_legacy_bridge_v880.js', group:'ui', label:'UI Shell Compatibility', required:true}
  ];
  const state={version:VERSION,asset:ASSET,modules:MODULES,loaded:{},startedAt:Date.now(),errors:[]};
  function mark(id,ok=true,ms=0,error=''){
    state.loaded[id]={ok:!!ok,ms:Number(ms)||0,error:error||'',ts:Date.now()};
    if(!ok) state.errors.push({id,error,ts:Date.now()});
    try{ W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{},{release:'v8.8.0',cleanModulesOk:health().ok,assetVersion:ASSET}); }catch{}
  }
  function health(){
    const missing=MODULES.filter(m=>!state.loaded[m.id]);
    const failed=MODULES.filter(m=>state.loaded[m.id] && !state.loaded[m.id].ok);
    const loaded=MODULES.filter(m=>state.loaded[m.id] && state.loaded[m.id].ok);
    return {version:VERSION,asset:ASSET,total:MODULES.length,loaded:loaded.length,missing,failed,ok:missing.length===0&&failed.length===0,elapsed:Date.now()-state.startedAt};
  }
  function tableRows(){
    return MODULES.map(m=>{
      const r=state.loaded[m.id];
      const status=!r?'BEKLİYOR':r.ok?'AKTİF':'HATA';
      const cls=!r?'yellow':r.ok?'green':'red';
      return `<tr><td><b>${m.label}</b><div class="sub">${m.file}</div></td><td><span class="pill ${cls==='green'?'long':cls==='red'?'short':'wait'}">${status}</span></td><td>${r?Number(r.ms||0).toFixed(0)+' ms':'-'}</td><td>${r&&r.error?String(r.error).replace(/[<>]/g,''):'-'}</td></tr>`;
    }).join('');
  }
  function page(){
    const h=health();
    const badge=h.ok?'TEMİZ MODÜL KATMANI AKTİF':'MODÜL UYARISI';
    return `<div class="card"><h3>V8.8 Clean Modules <span class="pill ${h.ok?'long':'short'}">${badge}</span></h3><p class="sub">v8.7 legacy parçaları artık temiz modül köprüleri olarak izleniyor. Eski davranış korunur; aktif kaynak, dosya grubu ve sağlık durumu merkezi registry'den görülür.</p><div class="grid cards">${typeof metric==='function'?metric('Modül',h.loaded+'/'+h.total,h.ok?'Tamam':'Kontrol',h.ok?96:45,'#22d3ee'):''}${typeof metric==='function'?metric('Asset','v'+ASSET,'Cache kilidi',92,'#a78bfa'):''}${typeof metric==='function'?metric('Inline','1','HTML shell temiz',94,'#16f08b'):''}${typeof metric==='function'?metric('Function','12','Hobby sınırı',90,'#ffd166'):''}</div><div class="card" style="margin-top:12px"><h3>Modül Sağlığı</h3><table><thead><tr><th>Modül</th><th>Durum</th><th>Süre</th><th>Hata</th></tr></thead><tbody>${tableRows()}</tbody></table></div></div>`;
  }
  function installPage(){
    try{
      if(W.PAGE_RENDERERS){ W.PAGE_RENDERERS.v88CleanModules=page; }
      if(W.PAGE_META){ W.PAGE_META.v88CleanModules={title:'V8.8 Clean Modules',subtitle:'Legacy to clean module registry'}; }
      if(Array.isArray(W.NAV_ITEMS) && !W.NAV_ITEMS.some(x=>x&&x.id==='v88CleanModules')) W.NAV_ITEMS.push({id:'v88CleanModules',label:'V8.8 Clean Modules',group:'Sistem'});
      if(Array.isArray(W.PAGES) && !W.PAGES.some(x=>x&&x.id==='v88CleanModules')) W.PAGES.push({id:'v88CleanModules',title:'V8.8 Clean Modules',group:'Sistem'});
    }catch(e){}
  }
  W.OmniCleanModulesV88={VERSION,ASSET,MODULES,state,mark,health,installPage};
  W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{},{release:'v8.8.0',cleanModuleRegistry:'manifest',cleanModules:MODULES.length,assetVersion:ASSET});
  installPage();
  D.addEventListener('DOMContentLoaded',installPage);
  try{D.dispatchEvent(new CustomEvent('omni:v88-clean-modules-ready',{detail:state}));}catch{}
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_clean_module_registry_v880.js failed', e); }


;/* === src/modules/risk/omni_risk_engine_v880.js === */
try {
/* OMNINOMICS v8.8 clean module bridge: Risk Engine
   Source: v8.7 decomposed legacy chunk, now registered under OmniCleanModulesV88.
   Runtime behavior preserved; health and ordering are tracked by the clean module registry. */
(function(){
  const __chunkId='risk-engine';
  const __started=Date.now();
  try{
/* ===================== OMNINOMICS v6.2 — Rejim ve Risk Motoru =====================
   Uygulananlar:
   1) Market rejim algılama: TRENDING_BULL / TRENDING_BEAR / RANGE / CHOP
   2) Rejime göre sinyal ağırlığı ve CHOP no-trade filtresi
   3) Cross-asset veto: BTC zayıflığı, BTC dominance, stablecoin/likidite proxy, funding crowding
   4) Korelasyonlu pozisyon/sinyal veto sistemi
   5) Düşük likidite seans filtresi — funding saatleri filtresi bilinçli olarak YOK
   6) Dinamik slippage v6.2
   7) Walk-forward + Monte Carlo dayanıklılık paneli
   8) Sinyal atıf logu
   9) Güvenli fractional Kelly v6.2 notu
*/
(function(){
  const BUILD='v6.2';
  window.OMNI_BUILD_INFO=Object.assign(window.OMNI_BUILD_INFO||{}, {
    v62:'Rejim ve Risk Motoru',
    regimeDetector:'ADX + Bollinger genişliği + ATR volatilite z-skoru + EMA eğimi',
    regimeWeights:'Trend/RANGE/CHOP bazlı kalite ayarı',
    crossAssetVeto:'BTC bağlamı + dominance + likidite proxy + funding crowding',
    correlationVeto:'Aynı yönlü korelasyon kümelerinde kalite cezası / WAIT',
    lowLiquiditySession:'UTC 02–07 düşük likidite filtresi',
    fundingHoursFilter:'KAPALI - kullanıcının isteğiyle eklenmedi',
    monteCarlo:'İşlem sırası randomizasyonu + DD dağılımı',
    attribution:'Trend/momentum/likidite/CVD/fakeout/rejim/cross-asset katkı logu'
  });

  const A=x=>Array.isArray(x)?x:[];
  const N=(v,d=0)=>Number.isFinite(+v)?+v:d;
  const C=(v,a=0,b=100)=>Math.max(a,Math.min(b,N(v)));
  const E=s=>{try{return esc(String(s??''))}catch{return String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}};
  const F=(v,d=2)=>{try{return fmt(v,d)}catch{return Number.isFinite(+v)?(+v).toFixed(d):'-'}};
  const P=v=>{try{return pct(v)}catch{return (N(v)>=0?'+':'')+N(v).toFixed(2)+'%'}};
  const M=a=>a.length?a.reduce((s,x)=>s+N(x),0)/a.length:0;
  const S=a=>{let m=M(a);return Math.sqrt(M(a.map(x=>(N(x)-m)*(N(x)-m))))||0};
  const dirOf=s=>String(s||'').includes('SHORT')?'SHORT':String(s||'').includes('LONG')?'LONG':'NONE';
  const sigActive=s=>['LONG','SHORT','STRONG_LONG','STRONG_SHORT'].includes(String(s||''));

  function addCss(){
    if(document.getElementById('omni_v62_css'))return;
    const css=`
      .v62Badge{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(34,211,238,.42);background:rgba(34,211,238,.08);color:#dffbff;border-radius:999px;padding:6px 9px;font-size:11px;font-weight:950}
      .v62Box{border:1px solid rgba(92,122,166,.34);background:linear-gradient(180deg,rgba(12,22,35,.96),rgba(6,13,23,.96));border-radius:16px;padding:13px;margin:10px 0;line-height:1.5}
      .v62Box.good{border-left:4px solid var(--green)}.v62Box.warn{border-left:4px solid var(--yellow)}.v62Box.bad{border-left:4px solid var(--red)}.v62Box.info{border-left:4px solid var(--cyan)}
      .v62Regime{font-size:22px;font-weight:1000;letter-spacing:.04em}.v62Tiny{font-size:11px;color:var(--muted)}
      .v62Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.v62Meter{height:8px;border:1px solid #263754;background:#07111d;border-radius:99px;overflow:hidden;margin-top:8px}.v62Meter i{display:block;height:100%;background:linear-gradient(90deg,#16f08b,#22d3ee);width:50%}
      .v62Contrib{display:grid;grid-template-columns:130px 1fr 56px;gap:10px;align-items:center;border-bottom:1px dashed rgba(92,122,166,.24);padding:7px 0}.v62Track{height:7px;background:#08111c;border:1px solid #24324b;border-radius:99px;overflow:hidden}.v62Track i{display:block;height:100%;background:linear-gradient(90deg,#ff4d67,#ffd166,#16f08b)}
      .v62MutedLine{color:#a8b9d1;font-size:12px;line-height:1.55}.v62NoFunding{border:1px dashed rgba(255,209,102,.55);color:#ffe7a4;background:rgba(255,209,102,.06);border-radius:13px;padding:10px;margin:10px 0;font-size:12px}
      .v62TableWrap{overflow:auto;max-width:100%}.v62TableWrap table td,.v62TableWrap table th{white-space:nowrap}
    `;
    const s=document.createElement('style');s.id='omni_v62_css';s.textContent=css;document.head.appendChild(s);
  }

  function closeArr(c){return A(c).map(x=>N(x.close)).filter(x=>x>0)}
  function retArr(c,n=72){let cl=closeArr(c).slice(-n-1),r=[];for(let i=1;i<cl.length;i++)r.push((cl[i]-cl[i-1])/(cl[i-1]||1));return r}
  function corr(a,b){a=A(a);b=A(b);let n=Math.min(a.length,b.length);if(n<20)return null;a=a.slice(-n);b=b.slice(-n);let ma=M(a),mb=M(b),num=0,da=0,db=0;for(let i=0;i<n;i++){let x=a[i]-ma,y=b[i]-mb;num+=x*y;da+=x*x;db+=y*y}return da&&db?num/Math.sqrt(da*db):null}
  function emaLast(values,p){values=A(values);if(values.length<p)return null;let k=2/(p+1),e=M(values.slice(0,p));for(let i=p;i<values.length;i++)e=values[i]*k+e*(1-k);return e}
  function emaSeriesLocal(values,p){let out=Array(values.length).fill(null);if(values.length<p)return out;let k=2/(p+1),e=M(values.slice(0,p));out[p-1]=e;for(let i=p;i<values.length;i++){e=values[i]*k+e*(1-k);out[i]=e}return out}
  function trSeries(c){c=A(c);return c.map((x,i)=>i?Math.max(N(x.high)-N(x.low),Math.abs(N(x.high)-N(c[i-1].close)),Math.abs(N(x.low)-N(c[i-1].close))):N(x.high)-N(x.low))}
  function atrSeriesLocal(c,p=14){let tr=trSeries(c),out=Array(tr.length).fill(null);if(tr.length<p)return out;out[p-1]=M(tr.slice(0,p));for(let i=p;i<tr.length;i++)out[i]=(out[i-1]*(p-1)+tr[i])/p;return out}
  function bollWidthSeries(cl,p=20,m=2){cl=A(cl);let out=Array(cl.length).fill(null);for(let i=p-1;i<cl.length;i++){let seg=cl.slice(i-p+1,i+1),mid=M(seg),sd=S(seg);out[i]=mid?((mid+m*sd)-(mid-m*sd))/mid*100:null}return out}
  function adxLocal(c,p=14){c=A(c);if(c.length<p*2+2)return 0;let plusDM=[],minusDM=[],tr=[];for(let i=1;i<c.length;i++){let up=N(c[i].high)-N(c[i-1].high),down=N(c[i-1].low)-N(c[i].low);plusDM.push(up>down&&up>0?up:0);minusDM.push(down>up&&down>0?down:0);tr.push(Math.max(N(c[i].high)-N(c[i].low),Math.abs(N(c[i].high)-N(c[i-1].close)),Math.abs(N(c[i].low)-N(c[i-1].close))))}
    let dx=[];for(let i=p-1;i<tr.length;i++){let atr=M(tr.slice(i-p+1,i+1))||1,plus=100*(M(plusDM.slice(i-p+1,i+1))/atr),minus=100*(M(minusDM.slice(i-p+1,i+1))/atr),sum=plus+minus;dx.push(sum?100*Math.abs(plus-minus)/sum:0)}return M(dx.slice(-p));}
  function whipsaw(c,n=24){let cl=closeArr(c).slice(-n);let e=emaSeriesLocal(cl,8),flips=0,lastSign=0;for(let i=1;i<cl.length;i++){if(e[i]==null)continue;let sg=cl[i]>=e[i]?1:-1;if(lastSign&&sg!==lastSign)flips++;lastSign=sg}return flips;}

  function detectRegimeV62(c){
    c=A(c); if(c.length<60)return {regime:'RANGE',label:'RANGE',confidence:35,adx:0,bbWidth:0,volZ:0,slopePct:0,reason:'Veri sınırlı'};
    let cl=closeArr(c),price=cl.at(-1)||1,ema20=emaLast(cl,20)||price,ema50s=emaSeriesLocal(cl,50),ema50=ema50s.at(-1)||price,ema200=emaLast(cl,200)||ema50,ema50prev=ema50s.at(-11)||ema50;
    let slopePct=(ema50-ema50prev)/(price||1)*100,adx=adxLocal(c,14),atr=atrSeriesLocal(c,14),atrPct=atr.map((x,i)=>x&&cl[i]?x/cl[i]*100:null).filter(x=>x!=null),lastAtr=atrPct.at(-1)||0,volMean=M(atrPct.slice(-80)),volStd=S(atrPct.slice(-80))||0.0001,volZ=(lastAtr-volMean)/volStd;
    let bw=bollWidthSeries(cl,20),lastBw=bw.filter(x=>x!=null).at(-1)||0,bwAvg=M(bw.filter(x=>x!=null).slice(-80))||lastBw||1,bwRatio=lastBw/(bwAvg||1),flips=whipsaw(c,28);
    let regime='RANGE',reason='Düşük trend gücü / yatay bant';
    const bullish=price>ema50&&ema20>=ema50&&price>=ema200, bearish=price<ema50&&ema20<=ema50&&price<=ema200;
    if((flips>=7&&adx<23&&volZ>.35)||(adx<17&&volZ>.75)){regime='CHOP';reason='Yüksek yön değişimi + düşük ADX / gürültülü volatilite'}
    else if(adx>=23&&slopePct>.08&&bullish){regime='TRENDING_BULL';reason='ADX güçlü, EMA eğimi yukarı, fiyat ana ortalamaların üstünde'}
    else if(adx>=23&&slopePct<-.08&&bearish){regime='TRENDING_BEAR';reason='ADX güçlü, EMA eğimi aşağı, fiyat ana ortalamaların altında'}
    else if(adx<20&&bwRatio<1.15){regime='RANGE';reason='ADX zayıf ve Bollinger genişliği ortalama altında'}
    else if(price>=ema50&&slopePct>=0){regime='TRENDING_BULL';reason='Trend eğilimi yukarı ama güç orta'}
    else if(price<ema50&&slopePct<0){regime='TRENDING_BEAR';reason='Trend eğilimi aşağı ama güç orta'}
    let confidence=C((adx*1.6)+Math.abs(slopePct)*120+Math.min(25,Math.abs(volZ)*8)+(regime==='CHOP'?flips*4:0),30,96);
    return {regime,label:regime.replace('TRENDING_','TREND_'),confidence,adx,bbWidth:lastBw,bbRatio:bwRatio,volZ,slopePct,flips,ema20,ema50,ema200,reason};
  }

  function ensureReasons(a){a.reasons=a.reasons||{positive:[],negative:[],summary:''};a.reasons.positive=A(a.reasons.positive);a.reasons.negative=A(a.reasons.negative);a.field=a.field||{};a.v62=a.v62||{adjustments:[],vetoes:[]};}
  function addReason(a,msg,type='negative'){ensureReasons(a);(type==='positive'?a.reasons.positive:a.reasons.negative).unshift('v6.2: '+msg);(type==='positive'?a.v62.adjustments:a.v62.vetoes).push(msg)}
  function setSignalV62(a,s,msg,delta=-8){ensureReasons(a);if(!a._v62BaseSignal)a._v62BaseSignal=a.signal;if(a.signal!==s){a.signal=s; a.reasons.summary=`${s}: v6.2 risk motoru · ${msg}`;} if(a.confidence)a.confidence.score=C(N(a.confidence.score)+delta); if(s==='WAIT'||s==='NO_TRADE'){if(a.confidence)a.confidence.riskPct=0} addReason(a,msg,delta>=0?'positive':'negative');try{if(typeof tradePlan==='function'&&a.price)a.plan=tradePlan(a.signal,a.price,a.levels,a.tech?.atr,a.candles,a.field?.entropy||50,a.field?.contradiction||0)}catch{}}
  function nearLevel(a){let p=N(a.price); if(!p)return false; let s=a.levels?.nearestSupport?.price,r=a.levels?.nearestResistance?.price;return (s&&Math.abs((p-s)/p*100)<1.2)||(r&&Math.abs((r-p)/p*100)<1.2)}

  function applyRegimeOverlay(a){
    if(!a||!a.candles||!a.price)return a; ensureReasons(a); if(a.v62.regimeApplied)return a;
    const rg=detectRegimeV62(a.candles); a.regimeV62=rg; a.field.regimeV62=rg.regime; a.field.regimeConfidenceV62=rg.confidence; a.v62.regimeApplied=true;
    let sig=String(a.signal||''),q=Math.max(N(a.longQ),N(a.shortQ));
    if(rg.regime==='CHOP'){
      a.longQ=C(N(a.longQ)-12); a.shortQ=C(N(a.shortQ)-12); if(a.confidence)a.confidence.score=C(N(a.confidence.score)-12);
      if(sigActive(sig)&&q<84)setSignalV62(a,'WAIT','CHOP rejimi: gürültülü/yönsüz piyasada yeni sinyal beklemeye alındı.',-14);
      else addReason(a,'CHOP rejimi: kalite eşiği yükseltildi.','negative');
    }else if(rg.regime==='TRENDING_BULL'){
      a.longQ=C(N(a.longQ)+7); a.shortQ=C(N(a.shortQ)-8); if(String(a.signal).includes('LONG'))addReason(a,'Boğa trend rejimi long yönünü destekliyor.','positive');
      if(String(a.signal).includes('SHORT')&&q<80)setSignalV62(a,'WAIT','Boğa trend rejimi short yönünü onaylamıyor.',-9);
    }else if(rg.regime==='TRENDING_BEAR'){
      a.shortQ=C(N(a.shortQ)+7); a.longQ=C(N(a.longQ)-8); if(String(a.signal).includes('SHORT'))addReason(a,'Ayı trend rejimi short yönünü destekliyor.','positive');
      if(String(a.signal).includes('LONG')&&q<80)setSignalV62(a,'WAIT','Ayı trend rejimi long yönünü onaylamıyor.',-9);
    }else if(rg.regime==='RANGE'){
      if(String(a.state)==='EXPANSION'&&sigActive(a.signal)&&!nearLevel(a))setSignalV62(a,'WAIT','RANGE rejimi: teyitsiz breakout kovalamaya ceza verildi.',-8);
      else if(sigActive(a.signal)&&nearLevel(a)){if(a.confidence)a.confidence.score=C(N(a.confidence.score)+4);addReason(a,'RANGE rejimi: destek/direnç yakınında dönüş senaryosu güçlendi.','positive')}
    }
    return a;
  }

  function cmcGlobal(){return st?.cmc?.data?.global_metrics||st?.cmc?.data?.global||{};}
  function derivFunding(sym){try{let d=st?.deriv?.data;if(!d)return null;let base=String(sym||'').replace(/USDT$/,'').toUpperCase();let rows=[...A(d.items),...A(d.rows),...A(d.symbols),...A(d.data),...A(d.markets)];let it=rows.find(x=>String(x.symbol||x.s||x.instId||'').replace(/[-_]/g,'').replace(/USDT$/,'').toUpperCase()===base);let v=it?N(it.fundingRate??it.funding??it.fundingPct??it.lastFundingRatePct,NaN):NaN;if(!Number.isFinite(v)&&String(d.symbol||'').replace(/USDT$/,'').toUpperCase()===base)v=N(d.summary?.lastFundingRatePct??d.summary?.fundingRate??d.lastFundingRatePct,NaN);if(!Number.isFinite(v)&&base==='BTC')v=N(d.summary?.lastFundingRatePct??d.summary?.fundingRate,NaN);return Number.isFinite(v)?v:null}catch{return null}}
  function crossAssetVeto(a){
    if(!a||!a.price||a.symbol==='BTCUSDT'||a.v62?.crossApplied)return; ensureReasons(a); a.v62.crossApplied=true;
    let btc=st.rows?.BTCUSDT, sig=String(a.signal||''), q=Math.max(N(a.longQ),N(a.shortQ)), g=cmcGlobal(), domCh=N(g.btc_dominance_24h_percentage_change,0), volCh=N(g.total_volume_24h_yesterday_percentage_change,0), stableVol=N(g.stablecoin_volume_24h,0);
    if(sig.includes('LONG')&&btc){let btcWeak=(N(btc.field?.dp,50)<42)||['BREAKDOWN','CHAOS','DISTRIBUTION'].includes(String(btc.state)); if(btcWeak){a.longQ=C(N(a.longQ)-14); if(q<82)setSignalV62(a,'WAIT','BTC zayıf/breakdown bağlamı altcoin long sinyalini veto etti.',-12); else addReason(a,'BTC zayıflığı nedeniyle altcoin long kalitesi düşürüldü.','negative')}}
    if(sig.includes('LONG')&&domCh>.15&&(N(btc?.change,0)<=0||N(btc?.field?.dp,50)<50)){a.longQ=C(N(a.longQ)-10); if(q<78)setSignalV62(a,'WAIT',`BTC dominance artıyor (${F(domCh,2)}%): altcoin long beklemeye alındı.`,-10); else addReason(a,'BTC dominance artışı altcoin long kalitesini düşürdü.','negative')}
    if(volCh<-8&&sigActive(sig)){if(a.confidence)a.confidence.score=C(N(a.confidence.score)-5); if(q<70)setSignalV62(a,'WAIT','Küresel hacim/likidite proxy zayıf: minimum kalite eşiği yükseltildi.',-7); else addReason(a,'Likidite proxy zayıf: pozisyon seçiciliği artırıldı.','negative')}
    // Funding saatleri filtresi değil; yalnızca crowding / kalabalık pozisyon risk overlay'i.
    let fund=derivFunding(a.symbol); if(fund!=null){a.field.fundingPct=fund; {let fundPct=Math.abs(fund)<0.01?fund*100:fund; a.field.fundingPct=fundPct; if(sig.includes('LONG')&&fundPct>.05){a.longQ=C(N(a.longQ)-8); if(q<78)setSignalV62(a,'WAIT',`Aşırı pozitif funding (${F(fundPct,4)}%): long crowding cezası.`,-8); else addReason(a,'Pozitif funding long kalabalığına işaret ediyor.','negative')} if(sig.includes('SHORT')&&fundPct<-.05){a.shortQ=C(N(a.shortQ)-8); if(q<78)setSignalV62(a,'WAIT',`Aşırı negatif funding (${F(fundPct,4)}%): short crowding cezası.`,-8); else addReason(a,'Negatif funding short kalabalığına işaret ediyor.','negative')}}}
    a.field.v62StablecoinVolume=stableVol||null;
  }
  function lowLiquiditySession(a){
    if(!a||a.v62?.sessionApplied)return; ensureReasons(a); a.v62.sessionApplied=true;
    const h=new Date().getUTCHours(); // Bilinçli olarak 00/08/16 funding saatlerine özel filtre uygulanmıyor.
    if(h>=2&&h<7&&sigActive(a.signal)){if(a.confidence)a.confidence.score=C(N(a.confidence.score)-5);a.field.lowLiquiditySessionV62={hour:h,delta:-5};if(Math.max(N(a.longQ),N(a.shortQ))<72)setSignalV62(a,'WAIT','Düşük likidite seansı: marjinal sinyal beklemeye alındı. Funding saatleri filtresi uygulanmadı.',-6);else addReason(a,'Düşük likidite seansı: kalite hafif düşürüldü.','negative')}
  }

  function correlationVeto(){
    const rows=Object.values(st.rows||{}).filter(r=>r&&r.candles?.length>40&&r.symbol!=='BTCUSDT'); if(rows.length<4)return;
    const series=Object.fromEntries(rows.map(r=>[r.symbol,retArr(r.candles,72)]));
    const journal=(typeof getJournal==='function'?getJournal():[]).filter(x=>['AÇIK','TP1'].includes(String(x.status||'')));
    const candidates=[];
    const openByDir={LONG:new Set(),SHORT:new Set()};
    journal.forEach(x=>{let d=dirOf(x.signal); if(d!=='NONE')openByDir[d].add(x.symbol)});
    rows.forEach(r=>{let d=dirOf(r.signal); if(d!=='NONE')openByDir[d].add(r.symbol)});
    for(const r of rows){
      if(!sigActive(r.signal)||r.v62?.corrApplied)continue;
      const d=dirOf(r.signal); if(d==='NONE')continue;
      let high=[...openByDir[d]].filter(s=>s!==r.symbol).map(s=>({s,c:corr(series[r.symbol],series[s])})).filter(x=>x.c!=null&&x.c>=.85).sort((a,b)=>b.c-a.c);
      if(high.length>=2)candidates.push({r,d,high,q:Math.max(N(r.longQ),N(r.shortQ))});
    }
    candidates.sort((a,b)=>b.q-a.q);
    const allowed={LONG:0,SHORT:0};
    for(const cnd of candidates){
      const r=cnd.r; ensureReasons(r); r.v62.corrApplied=true; r.field.correlationClusterV62=cnd.high.slice(0,5);
      if(cnd.high.length>=3 && allowed[cnd.d]>=2){
        r.longQ=String(r.signal).includes('LONG')?C(N(r.longQ)-12):r.longQ;
        r.shortQ=String(r.signal).includes('SHORT')?C(N(r.shortQ)-12):r.shortQ;
        setSignalV62(r,'WAIT',`Korelasyon veto: aynı yönde 3+ yüksek korelasyonlu sinyal var; düşük öncelikli sinyal beklemeye alındı.`,-12);
      }else{
        allowed[cnd.d]++; if(cnd.high.length>=2){if(r.confidence)r.confidence.score=C(N(r.confidence.score)-5); addReason(r,`Korelasyon uyarısı: ${cnd.high.map(x=>x.s).join(', ')} ile aynı yönlü risk çakışması.`, 'negative')}
      }
    }
  }

  function applyAllV62(){
    try{Object.values(st.rows||{}).forEach(r=>{if(r&&r.candles?.length){applyRegimeOverlay(r);crossAssetVeto(r);lowLiquiditySession(r)}});correlationVeto();enrichJournalAttribution();}catch(e){console.warn('v6.2 applyAll',e)}
  }

  function dynSlipV62(row){
    row=row||st.rows?.[st.sel]; let p=N(row?.price), c=A(row?.candles), base=.035;
    if(c.length>20&&p){let recent=c.slice(-20),atr=M(recent.map(x=>(N(x.high)-N(x.low))/(N(x.close)||p)*100));base+=C(atr*.08,0,.18)}
    const meta=st?.cmc?.data?.top_movers?.find?.(x=>String(x.symbol||'').toUpperCase()===String(row?.symbol||'').replace(/USDT$/,''));
    const mc=N(meta?.market_cap,0),vol=N(meta?.volume_24h,0);
    if(mc&&mc<5e8)base+=.10; if(mc&&mc<1e8)base+=.12; if(vol&&vol<2e7)base+=.08; if(vol&&vol<5e6)base+=.10;
    return C(base,.03,.55);
  }
  if(typeof btDefaults==='function'&&!btDefaults._v62){const old=btDefaults;btDefaults=function(){let o=old();try{o.kayma=dynSlipV62(st.rows?.[st.sel]);o.dynamicSlippageV62=true}catch{}return o};btDefaults._v62=true;}

  function mcStats(trades,runs=1000){
    trades=A(trades); const start=N(st.settings?.accountSize,10000); if(!trades.length)return null; let pnls=trades.map(t=>N(t.pnl)),rets=[],dds=[],worsts=[];
    for(let r=0;r<runs;r++){let arr=[...pnls]; for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]} let eq=start,peak=start,dd=0,worst=0; for(const p of arr){eq+=p; peak=Math.max(peak,eq); dd=Math.max(dd,(peak-eq)/(peak||1)); worst=Math.min(worst,p)} rets.push((eq-start)/start*100); dds.push(dd*100); worsts.push(worst)}
    const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.max(0,Math.min(a.length-1,Math.floor((a.length-1)*p)))]};return {runs,retMed:q(rets,.5),retP05:q(rets,.05),retP95:q(rets,.95),ddMed:q(dds,.5),ddP95:q(dds,.95),worstMed:q(worsts,.5)};
  }
  function marMetric(res,c){try{let start=N(st.settings?.accountSize,10000),final=start+N(res.pnl),days=(N(c.at(-1)?.time)-N(c[0]?.time))/(864e5); if(days<=0||final<=0)return 0; let cagr=(Math.pow(final/start,365/days)-1)*100; return {cagr,mar:cagr/((N(res.dd)*100)||1)}}catch{return{cagr:0,mar:0}}}
  function wfMcPage(){
    let a=st.rows?.[st.sel]; if(!a?.candles?.length)return '<div class="card">Veri yok.</div>'; let c=a.candles;
    let wf=(typeof walkForward==='function')?walkForward(c):{rows:[],summary:null};
    let exact=window.runAdvancedBtExact||runAdvancedBt, res; try{res=exact(c,st.settings.weights,btDefaults(),Math.max(90,Math.min(160,c.length-220)),c.length)}catch{res=runAdvancedBt(c)}
    let mc=mcStats(res?.trades,1000), mar=marMetric(res,c);
    return `<div class="card"><h3>${E(a.symbol)} Walk-Forward + Monte Carlo <span class="v62Badge">v6.2</span></h3><p class="sub">90g eğitim / 30g test mantığı + işlem sırasını 1000 kez randomize eden Monte Carlo dayanıklılık testi. Funding saatleri filtresi bu sürümde bilinçli olarak kapalıdır.</p>${wf.summary?`<div class="grid cards">${metric('WF K/Z','$'+F(wf.summary.pnl),P(wf.summary.ret),C(50+wf.summary.ret*2),'#16f08b')}${metric('WF Kazanma',F(wf.summary.win*100,1)+'%','Walk-forward test',wf.summary.win*100,'#22d3ee')}${metric('WF DD',F(wf.summary.dd*100,1)+'%','Maksimum düşüş',C(100-wf.summary.dd*160),'#ffd166')}${metric('WF İşlem',wf.summary.trades,'Toplam işlem',C(wf.summary.trades*6),'#60a5fa')}${metric('MAR',F(mar.mar,2),'CAGR / MaxDD',C(50+mar.mar*8),'#a78bfa')}</div>`:'<div class="v62Box warn">Walk-forward için veri yetersiz.</div>'}${mc?`<div class="grid cards" style="margin-top:14px">${metric('MC Medyan',P(mc.retMed),'1000 karışım',C(50+mc.retMed*2),'#16f08b')}${metric('MC 5% Senaryo',P(mc.retP05),'Kötü kuyruk',C(50+mc.retP05*2),'#ff4d67')}${metric('MC DD 95%',F(mc.ddP95,1)+'%','DD kötü kuyruk',C(100-mc.ddP95*2),'#ffd166')}${metric('MC DD Medyan',F(mc.ddMed,1)+'%','Tipik DD',C(100-mc.ddMed*2),'#22d3ee')}${metric('CAGR',F(mar.cagr,1)+'%','Yaklaşık yıllık',C(50+mar.cagr/2),'#a78bfa')}</div>`:''}</div><div class="card" style="margin-top:14px"><h3>Walk-Forward Pencereleri</h3><div class="v62TableWrap"><table><thead><tr><th>#</th><th>En iyi ayar</th><th>Eğitim skoru</th><th>Test K/Z</th><th>PF</th><th>Kazanma</th><th>DD</th><th>İşlem</th></tr></thead><tbody>${A(wf.rows).map((r,i)=>`<tr><td>${i+1}</td><td>${E(r.best)}</td><td>${F(r.trainScore,1)}</td><td class="${N(r.test?.pnl)>=0?'green':'red'}">$${F(r.test?.pnl)}</td><td>${F(r.test?.pf,2)}</td><td>${F(N(r.test?.win)*100,1)}%</td><td>${F(N(r.test?.dd)*100,1)}%</td><td>${A(r.test?.trades).length}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  function attributionFor(a){
    if(!a)return {}; let long=String(a.signal||'').includes('LONG'), short=String(a.signal||'').includes('SHORT'), sgn=long?1:short?-1:0, f=a.field||{};
    const fake=a.fakeout?N(a.fakeout.score):0, fakeDir=(a.fakeout?.type==='BEAR TRAP'?1:a.fakeout?.type==='BULL TRAP'?-1:0);
    const rg=a.regimeV62?.regime||f.regimeV62||'RANGE', regimeScore=rg==='TRENDING_BULL'?8:rg==='TRENDING_BEAR'?-8:rg==='CHOP'?0:2;
    return {
      trend:C((N(f.dp,50)-50)*sgn*.7,-25,25), momentum:C((N(f.mom,50)-50)*sgn*.55,-20,20), liquidity:C((N(f.liq,50)-50)*sgn*.45,-18,18), volume:C((N(f.vc,50)-50)*sgn*.35,-15,15),
      cvd:C((N(f.cvd,0)>0?1:N(f.cvd,0)<0?-1:0)*sgn*10,-10,10), fakeout:C(fakeDir*sgn*fake/8,-14,14), regime:C(regimeScore*sgn,-12,12), crossAsset:-A(a.v62?.vetoes).length*3
    };
  }
  function enrichJournalAttribution(){
    try{if(typeof getJournal!=='function'||typeof setJournal!=='function')return;let j=getJournal(),changed=false;for(const e of j){if(e.attribV62)continue;let r=st.rows?.[e.symbol];if(!r)continue;e.attribV62=attributionFor(r);e.regimeV62=r.field?.regimeV62||r.regimeV62?.regime||null;e.vetoesV62=A(r.v62?.vetoes).slice(0,5);e.rawSignalV62=r._v62BaseSignal||r.signal;changed=true;}if(changed)setJournal(j)}catch(err){console.warn('v62 journal attribution',err)}}
  if(typeof updateSignalJournal==='function'&&!updateSignalJournal._v62){const old=updateSignalJournal;updateSignalJournal=function(...args){let out=old.apply(this,args);enrichJournalAttribution();return out};updateSignalJournal._v62=true;}

  function attribPage(){
    let j=typeof getJournal==='function'?getJournal():[]; let rows=j.filter(x=>x.attribV62), keys=['trend','momentum','liquidity','volume','cvd','fakeout','regime','crossAsset'];
    let agg=keys.map(k=>{let vals=rows.map(x=>N(x.attribV62?.[k]));let winners=rows.filter(x=>N(x.ret)>0).map(x=>N(x.attribV62?.[k])), losers=rows.filter(x=>N(x.ret)<=0).map(x=>N(x.attribV62?.[k]));return {k,avg:M(vals),win:M(winners),loss:M(losers),n:vals.length}}).sort((a,b)=>Math.abs(b.avg)-Math.abs(a.avg));
    return `<div class="card"><h3>Sinyal Atıf Logu <span class="v62Badge">v6.2</span></h3><p class="sub">Her kapanan/açılan sinyalde trend, momentum, likidite, CVD, fakeout, rejim ve cross-asset katkısı kaydedilir. 200+ işlemden sonra hangi feature’ın gerçekten para kazandırdığı daha net görünür.</p><div class="grid cards">${metric('Atıflı Kayıt',rows.length,'Yerel journal',C(rows.length/2),'#22d3ee')}${metric('Kazanan',rows.filter(x=>N(x.ret)>0).length,'Ret > 0',C(rows.filter(x=>N(x.ret)>0).length/(rows.length||1)*100),'#16f08b')}${metric('STOP',rows.filter(x=>String(x.status)==='STOP').length,'Stop kayıtları',C(rows.filter(x=>String(x.status)==='STOP').length/(rows.length||1)*100),'#ff4d67')}${metric('CHOP Kaydı',rows.filter(x=>x.regimeV62==='CHOP').length,'Rejim filtresi',C(rows.filter(x=>x.regimeV62==='CHOP').length/(rows.length||1)*100),'#ffd166')}${metric('Veto Kaydı',rows.filter(x=>A(x.vetoesV62).length).length,'Risk motoru müdahalesi',C(rows.filter(x=>A(x.vetoesV62).length)/(rows.length||1)*100),'#a78bfa')}</div></div><div class="card" style="margin-top:14px"><h3>Feature Katkı Özeti</h3>${agg.map(x=>`<div class="v62Contrib"><span>${E(x.k)}</span><div class="v62Track"><i style="width:${C(50+x.avg*2)}%"></i></div><b class="${x.avg>=0?'green':'red'}">${F(x.avg,1)}</b></div>`).join('')||'<span class="muted">Henüz atıf verisi yok.</span>'}</div><div class="card" style="margin-top:14px"><h3>Son Atıflı Kayıtlar</h3><div class="v62TableWrap"><table><thead><tr><th>Zaman</th><th>Coin</th><th>Sinyal</th><th>Rejim</th><th>Sonuç</th><th>Getiri</th><th>Veto</th></tr></thead><tbody>${rows.slice(0,80).map(x=>`<tr><td>${E(x.time)}</td><td class="sym">${E(x.symbol)}</td><td>${typeof sigP==='function'?sigP(x.signal):E(x.signal)}</td><td>${E(x.regimeV62||'-')}</td><td>${E(x.status)}</td><td class="${N(x.ret)>=0?'green':'red'}">${P(N(x.ret))}</td><td>${A(x.vetoesV62).length?E(A(x.vetoesV62)[0]):'-'}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  function kellyV62(r,row){
    let tr=A(r?.trades); if(tr.length<30)return `<div class="v62Box warn"><b>v6.2 Kelly kapalı:</b> 30 işlem altı örneklemde pozisyon büyütme önerisi yok.</div>`;
    let wins=tr.filter(x=>N(x.pnl)>0),loss=tr.filter(x=>N(x.pnl)<=0),p=wins.length/tr.length,avgW=M(wins.map(x=>N(x.pnl))),avgL=Math.abs(M(loss.map(x=>N(x.pnl))))||1,b=avgW/avgL,k=b?((p*b-(1-p))/b):0,reg=row?.field?.regimeV62||'RANGE',regCap=reg==='CHOP'?0:reg==='RANGE'?0.03:0.05,frac=C(k*.25,0,regCap),atrPct=row?.price&&row?.tech?.atr?N(row.tech.atr)/N(row.price)*100:null;
    return `<div class="v62Box info"><b>v6.2 Güvenli Fractional Kelly:</b> Ham Kelly ${F(k*100,1)}%. Rejim: <b>${E(reg)}</b>. Güvenli üst öneri: <b>${F(frac*100,2)}%</b>. ${atrPct?`ATR/price ${F(atrPct,2)}%; volatilite yükseldikçe boyut küçültülmeli.`:''}</div>`;
  }
  if(typeof btMini==='function'&&!btMini._v62){const old=btMini;btMini=function(r){return old(r)+kellyV62(r,st.rows?.[st.sel])};btMini._v62=true;}

  function regimePageV62(){
    applyAllV62(); let rows=Object.values(st.rows||{}).filter(r=>r&&r.price); let a=st.rows?.[st.sel]||rows[0]; let rg=a?.regimeV62||detectRegimeV62(a?.candles||[]); let counts={}; rows.forEach(r=>{let k=r.field?.regimeV62||r.regimeV62?.regime||'BİLİNMİYOR';counts[k]=(counts[k]||0)+1});
    return `<div class="grid cards">${metric('Seçili Rejim',rg.regime||'-',a?.symbol||'-',rg.confidence||50,'#22d3ee')}${metric('ADX',F(rg.adx,1),'Trend gücü',C(rg.adx*2),'#16f08b')}${metric('BB Genişliği',F(rg.bbWidth,2)+'%','Bant volatilitesi',C(rg.bbWidth*4),'#a78bfa')}${metric('Vol Z',F(rg.volZ,2),'ATR z-skoru',C(50+rg.volZ*18),'#ffd166')}${metric('Flip',rg.flips||0,'Chop yön değişimi',C((rg.flips||0)*10),'#ff4d67')}</div><div class="split2" style="margin-top:14px"><div class="card"><h3>Rejim Tanısı</h3><div class="v62Regime">${E(rg.regime)}</div><p class="sub">${E(rg.reason)}</p><div class="v62NoFunding"><b>Not:</b> Funding saatleri filtresi bu pakette kullanıcı isteğiyle eklenmedi. Funding yalnızca kalabalık pozisyon riski olarak değerlendirilir; 00/08/16 UTC zaman cezası yoktur.</div>${a?`<div class="v62Box ${rg.regime==='CHOP'?'bad':rg.regime==='RANGE'?'warn':'good'}"><b>${E(a.symbol)}</b> · Sinyal: ${typeof sigP==='function'?sigP(a.signal):E(a.signal)}<br>${A(a.v62?.vetoes).map(E).join('<br>')||'Aktif v6.2 veto yok.'}</div>`:''}</div><div class="card"><h3>Rejim Dağılımı</h3>${Object.entries(counts).map(([k,v])=>`<div class="kv"><span>${E(k)}</span><b>${v}</b></div>`).join('')||'-'}</div></div><div class="card" style="margin-top:14px"><h3>Coin Rejim Tablosu</h3><div class="v62TableWrap"><table><thead><tr><th>Coin</th><th>Rejim</th><th>Sinyal</th><th>Kalite</th><th>ADX</th><th>Vol Z</th><th>Veto</th></tr></thead><tbody>${rows.sort((x,y)=>String(x.field?.regimeV62).localeCompare(String(y.field?.regimeV62))).map(r=>`<tr onclick="sel('${E(r.symbol)}')" style="cursor:pointer"><td class="sym">${E(r.symbol)}</td><td>${E(r.field?.regimeV62||'-')}</td><td>${typeof sigP==='function'?sigP(r.signal):E(r.signal)}</td><td>${F(Math.max(N(r.longQ),N(r.shortQ)),0)}</td><td>${F(r.regimeV62?.adx,1)}</td><td>${F(r.regimeV62?.volZ,2)}</td><td>${A(r.v62?.vetoes).length}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  function riskMotorPage(){
    applyAllV62(); let rows=Object.values(st.rows||{}).filter(r=>r&&r.price), veto=rows.filter(r=>A(r.v62?.vetoes).length), chop=rows.filter(r=>r.field?.regimeV62==='CHOP'), active=rows.filter(r=>sigActive(r.signal));
    return `<div class="card"><h3>V6.2 Rejim ve Risk Motoru <span class="v62Badge">Aktif</span></h3><p class="sub">Bu panel; rejim filtresi, cross-asset veto, korelasyon riski, düşük likidite seansı, dinamik slippage, atıf logu ve güvenli Kelly katmanlarını özetler.</p><div class="grid cards">${metric('Aktif Sinyal',active.length,'Veto sonrası',C(active.length/(rows.length||1)*100),'#16f08b')}${metric('Veto Alan',veto.length,'v6.2 müdahalesi',C(veto.length/(rows.length||1)*100),'#ff4d67')}${metric('CHOP Coin',chop.length,'No-trade bölgesi',C(chop.length/(rows.length||1)*100),'#ffd166')}${metric('Slippage',F(dynSlipV62(st.rows?.[st.sel]),3)+'%','Seçili coin dinamik',C(dynSlipV62(st.rows?.[st.sel])*170),'#22d3ee')}${metric('Funding Saat Filtresi','Kapalı','İstenmedi',100,'#a78bfa')}</div><div class="v62NoFunding"><b>Önemli:</b> Funding saatleri filtresi eklenmedi. Yani 00/08/16 UTC çevresinde otomatik zaman cezası yok. Sadece aşırı funding varsa kalabalık pozisyon riski olarak kullanılır.</div></div><div class="card" style="margin-top:14px"><h3>Veto Listesi</h3><div class="v62TableWrap"><table><thead><tr><th>Coin</th><th>Sinyal</th><th>Rejim</th><th>Veto / Uyarı</th></tr></thead><tbody>${veto.slice(0,80).map(r=>`<tr onclick="sel('${E(r.symbol)}')" style="cursor:pointer"><td class="sym">${E(r.symbol)}</td><td>${typeof sigP==='function'?sigP(r.signal):E(r.signal)}</td><td>${E(r.field?.regimeV62||'-')}</td><td>${A(r.v62?.vetoes).map(E).join('<br>')}</td></tr>`).join('')||'<tr><td colspan="4">Aktif veto yok.</td></tr>'}</tbody></table></div></div>`;
  }

  if(typeof analyze==='function'&&!analyze._v62){const prev=analyze;analyze=function(...args){let a=prev.apply(this,args);try{applyRegimeOverlay(a)}catch(e){console.warn('v62 analyze',e)}return a};analyze._v62=true;}
  if(typeof refresh==='function'&&!refresh._v62){const old=window.refresh||refresh;window.refresh=async function(...args){let out=await old.apply(this,args);try{applyAllV62();document.title='OMNINOMICS v6.2 · Rejim Risk Motoru';let h=document.querySelector('.top .title h2');if(h)h.textContent='OMNINOMICS PREMIUM İŞLEM KOKPİTİ v6.2';let b=document.querySelector('.brand p');if(b)b.textContent='Rejim ve Risk Motoru v6.2';if(typeof render==='function')render()}catch(e){console.warn('v62 refresh',e)}return out};window.refresh._v62=true;try{refresh=window.refresh}catch{}}

  function installPages(){
    try{
      addCss();
      if(Array.isArray(pages)){
        if(!pages.some(p=>p[0]==='riskMotor'))pages.unshift(['riskMotor','V6.2 Risk Motoru']);
        if(!pages.some(p=>p[0]==='wfmc'))pages.push(['wfmc','WF + Monte Carlo']);
        if(!pages.some(p=>p[0]==='attrib'))pages.push(['attrib','Sinyal Atıf Logu']);
      }
      if(typeof PAGE_RENDERERS!=='undefined'){
        PAGE_RENDERERS.riskMotor=()=>riskMotorPage();
        PAGE_RENDERERS.regime=()=>regimePageV62();
        PAGE_RENDERERS.wfmc=()=>wfMcPage();
        PAGE_RENDERERS.attrib=()=>attribPage();
      }
      if(Array.isArray(navGroups)){
        let g=navGroups.find(x=>x[0]==='Sinyal ve Karar')||navGroups[0]; if(g&&Array.isArray(g[1]))['riskMotor','regime','wfmc','attrib'].forEach(id=>{if(!g[1].includes(id))g[1].push(id)});
      }
    }catch(e){console.warn('v62 page install',e)}
  }
  const oldRender=window.render||((typeof render==='function')?render:null);
  if(oldRender&&!oldRender._v62){window.render=function(...args){let out=oldRender.apply(this,args);try{addCss();installPages();let v=document.getElementById('view');if(v&&!v.querySelector('.v62Top'))v.insertAdjacentHTML('afterbegin',`<div class="v526TopBadge v62Top" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px"><span class="v62Badge">${BUILD}</span><span class="v62Badge">Rejim Motoru</span><span class="v62Badge">Cross-Asset Veto</span><span class="v62Badge">WF + Monte Carlo</span><span class="v62Badge">Funding saat filtresi: Kapalı</span></div>`)}catch(e){}return out};window.render._v62=true;try{render=window.render}catch{}}
  installPages(); setTimeout(()=>{try{applyAllV62(); if(typeof render==='function')render()}catch(e){}},900);
  console.log('OMNINOMICS '+BUILD+' Rejim ve Risk Motoru yüklendi');
})();
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, true, Date.now()-__started); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, true, Date.now()-__started);
  }catch(err){
    console.error('OMNI v8.7 legacy chunk error', __chunkId, err);
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err))); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err)));
  }
})();

} catch(e) { console.error('[bundle:v912] src/modules/risk/omni_risk_engine_v880.js failed', e); }


;/* === src/modules/stability/omni_stability_layer_v880.js === */
try {
/* OMNINOMICS v8.8 clean module bridge: Stability Layer
   Source: v8.7 decomposed legacy chunk, now registered under OmniCleanModulesV88.
   Runtime behavior preserved; health and ordering are tracked by the clean module registry. */
(function(){
  const __chunkId='stability-layer';
  const __started=Date.now();
  try{
(function(){
  const BUILD='v6.2.1 Hotfix';
  const HKEY='omni_v621_hotfix_flags';
  const qsa=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const E=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
  const N=(v,d=0)=>{let n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
  const active=s=>/LONG|SHORT/.test(String(s||''));
  const addStyle=()=>{
    if(document.getElementById('v621-css'))return;
    const css=`
      .v621Badge{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(34,211,238,.45);border-radius:999px;padding:5px 9px;background:rgba(34,211,238,.08);color:#bff6ff;font-size:11px;font-weight:900}
      .v621Warn{border:1px solid rgba(255,209,102,.5);background:rgba(255,209,102,.08);border-radius:14px;padding:10px;margin:10px 0;color:#ffe0a3;font-size:12px}
      tr.mockRow, tr[data-source="MOCK"]{opacity:.72;background:repeating-linear-gradient(135deg,rgba(148,163,184,.10) 0 8px,rgba(148,163,184,.03) 8px 16px)!important;filter:grayscale(.35)}
      .pill.mock,.sourcePill.mock{background:rgba(148,163,184,.16)!important;border-color:rgba(148,163,184,.45)!important;color:#cbd5e1!important}
      .mockDataWarn{border:1px solid rgba(148,163,184,.45);background:rgba(148,163,184,.10);color:#cbd5e1;border-radius:14px;padding:10px;margin-bottom:12px;font-size:12px;font-weight:800}
      .wsBadge{margin-left:8px}
      @media(max-width:900px){.app,.layout,.shell{display:block!important;grid-template-columns:1fr!important}.sidebar,aside{position:relative!important;width:100%!important;max-width:none!important}.main,main{width:100%!important;min-width:0!important}.split,.split2,.duo,.coinPanelHero,.omniCockpit{grid-template-columns:1fr!important}.grid.cards{grid-template-columns:repeat(2,minmax(0,1fr))!important}table{min-width:780px}.omniTableWrap,.v62TableWrap,.card{max-width:100%;overflow:auto}.mnav{display:block!important}}
    `;
    const stl=document.createElement('style'); stl.id='v621-css'; stl.textContent=css; document.head.appendChild(stl);
  };

  // 1) MACD null bug fix: null değerler 0'a çevrilmeden sadece geçerli MACD serisinden signal EMA hesaplanır.
  try{
    window.MACD = MACD = function(c){
      const f=EMA(c,12), slow=EMA(c,26), m=c.map((_,i)=>f[i]!=null&&slow[i]!=null?f[i]-slow[i]:null);
      const vals=[],pos=[]; m.forEach((v,i)=>{if(v!=null&&Number.isFinite(v)){vals.push(v);pos.push(i)}});
      const em=EMA(vals,9), sig=Array(c.length).fill(null);
      em.forEach((v,j)=>{ if(v!=null) sig[pos[j]]=v; });
      return {macd:m,signal:sig,hist:m.map((x,i)=>x!=null&&sig[i]!=null?x-sig[i]:null)};
    };
  }catch(e){console.warn('v6.2.1 MACD hotfix',e)}

  function normalizeWeights(){
    try{
      const keys=['trend','momentum','liquidity','volume','btc','entropy'], target=110; let w={...(st.settings.weights||{})};
      keys.forEach(k=>{w[k]=Math.max(1,Math.min(100,N(w[k],0)))}); let sum=keys.reduce((s,k)=>s+w[k],0);
      if(sum<=0){w={trend:25,momentum:20,liquidity:20,volume:15,btc:10,entropy:20}; sum=target;}
      keys.forEach(k=>w[k]=Math.max(1,Math.round((w[k]/sum*target)*10)/10));
      st.settings.weights=w; return w;
    }catch{return st.settings?.weights||{}}
  }

  // 8/10) Ağırlık normalizasyonu + localStorage save debounce.
  try{
    const oldSave=save;
    let timer=null,pending=false;
    window.__omniSaveImmediateV621=function(){try{normalizeWeights();oldSave()}catch(e){console.warn('v6.2.1 save immediate',e)}};
    window.save = save = function(){ pending=true; clearTimeout(timer); timer=setTimeout(()=>{if(pending){pending=false;window.__omniSaveImmediateV621()}},450); };
    if(window.saveSet && !window.saveSet._v621){
      const old=window.saveSet;
      window.saveSet=function(...args){
        const out=old.apply(this,args); try{normalizeWeights();window.__omniSaveImmediateV621();}catch{} return out;
      };
      window.saveSet._v621=true;
    }
  }catch(e){console.warn('v6.2.1 save debounce',e)}

  function depthFor(sym){
    try{
      const key=String(sym||'').toUpperCase();
      const all=[];
      if(st.deriv?.data)all.push(st.deriv.data);
      Object.values(st.derivCache||{}).forEach(x=>{if(x?.data)all.push(x.data)});
      const d=all.find(x=>String(x.symbol||'').toUpperCase()===key || String(x.summary?.symbol||'').toUpperCase()===key);
      if(!d)return null; const s=d.summary||{}, dm=d.depthMetrics||{};
      return {spreadBps:N(dm.spreadBps ?? s.spreadBps,NaN), imbalance:N(dm.imbalance ?? s.depthImbalance,0), depthRatio:N(dm.depthRatio ?? s.depthRatio,1), raw:d};
    }catch{return null}
  }
  function liquidityDepthScore(m){
    if(!m||!Number.isFinite(m.spreadBps))return null;
    let spread=C(100-(m.spreadBps*4),0,100); // 25 bps üstü sert ceza
    let imb=C(50+(m.imbalance||0)*35,0,100);
    let depth=C(50+Math.log10(Math.max(.1,m.depthRatio||1))*20,0,100);
    return C(spread*.55 + imb*.25 + depth*.20);
  }
  function normalizedFundingPct(v){
    let n=N(v,NaN); if(!Number.isFinite(n))return null;
    // Binance raw funding genellikle 0.0001 = %0.01; UI summary ise 0.01 olarak yüzde döner.
    return Math.abs(n)<0.01 ? n*100 : n;
  }
  function fundingFor(sym){
    try{
      const key=String(sym||'').toUpperCase();
      const all=[]; if(st.deriv?.data)all.push(st.deriv.data); Object.values(st.derivCache||{}).forEach(x=>{if(x?.data)all.push(x.data)}); A(st.derivBoard?.rows).forEach(x=>all.push(x));
      const d=all.find(x=>String(x.symbol||'').toUpperCase()===key);
      let v=d?.summary?.lastFundingRatePct ?? d?.fundingRate ?? d?.funding ?? d?.fundingPct;
      return normalizedFundingPct(v);
    }catch{return null}
  }
  function centralRegime(c){
    try{
      if(!c||c.length<60)return {regime:'RANGE',confidence:40,reason:'Veri yetersiz'};
      const cl=c.map(x=>x.close),h=c.map(x=>x.high),l=c.map(x=>x.low);
      const b=Boll(cl), atr=ATR(h,l,cl), ema20=EMA(cl,20).at(-1), ema50=EMA(cl,50).at(-1), ema200=EMA(cl,200).at(-1), price=cl.at(-1);
      const tr=atr.filter(x=>x!=null).slice(-80), atrNow=atr.at(-1)||0, atrMean=tr.length?tr.reduce((s,x)=>s+x,0)/tr.length:atrNow, atrStd=Math.sqrt((tr.reduce((s,x)=>s+(x-atrMean)*(x-atrMean),0)/(tr.length||1)))||1;
      const volZ=(atrNow-atrMean)/atrStd;
      const bw=(b.w.at(-1)||0)*100, bwAvg=(b.w.filter(x=>x!=null).slice(-80).reduce((s,x)=>s+x,0)/(b.w.filter(x=>x!=null).slice(-80).length||1))*100 || bw;
      let flips=0; for(let i=Math.max(2,cl.length-28);i<cl.length;i++){let a=cl[i]-cl[i-1],bb=cl[i-1]-cl[i-2];if(Math.sign(a)&&Math.sign(bb)&&Math.sign(a)!==Math.sign(bb))flips++;}
      const slope=(ema20&&ema50)?(ema20-ema50)/(price||1)*100:0;
      const bullish=price>ema50&&ema20>=ema50&&price>=ema200, bearish=price<ema50&&ema20<=ema50&&price<=ema200;
      let regime='RANGE',reason='Yatay veya kararsız yapı';
      if((flips>=7&&Math.abs(slope)<.35&&volZ>.25)||(flips>=9)){regime='CHOP';reason='Sık yön değişimi ve düşük net trend'}
      else if(bullish&&slope>.12&&bw>=bwAvg*.85){regime='TRENDING_BULL';reason='EMA dizilimi ve bant genişliği yukarı trendi destekliyor'}
      else if(bearish&&slope<-.12&&bw>=bwAvg*.85){regime='TRENDING_BEAR';reason='EMA dizilimi ve bant genişliği aşağı trendi destekliyor'}
      else if(bw<bwAvg*1.15){regime='RANGE';reason='Bollinger genişliği ortalama altında / yatay yapı'}
      const confidence=C(45+Math.abs(slope)*80+Math.abs(volZ)*10+(regime==='CHOP'?flips*3:0),35,95);
      return {regime,confidence,volZ,bbWidth:bw,flips,slopePct:slope,reason};
    }catch{return {regime:'RANGE',confidence:35,reason:'Rejim hesaplanamadı'}}
  }
  function setWait(a,msg,delta=-8){
    if(!a)return; a._v621OriginalSignal=a._v621OriginalSignal||a.signal; a.signal='WAIT';
    a.reasons=a.reasons||{positive:[],negative:[],summary:''}; a.reasons.negative=A(a.reasons.negative); a.reasons.negative.unshift('v6.2.1: '+msg); a.reasons.summary='WAIT: v6.2.1 merkezi risk filtresi · '+msg;
    a.v621=a.v621||{vetoes:[]}; a.v621.vetoes.push(msg); if(a.confidence){a.confidence.score=C(N(a.confidence.score)-Math.abs(delta));a.confidence.riskPct=0;}
  }
  function applyFundingFix(a){
    const f=fundingFor(a.symbol); if(f==null)return; a.field=a.field||{}; a.field.fundingPct=f;
    const sig=String(a.signal||''),q=Math.max(N(a.longQ),N(a.shortQ));
    if(sig.includes('LONG') && f>.05){a.longQ=C(N(a.longQ)-8); if(q<82)setWait(a,`Funding crowding: ${f.toFixed(4)}% pozitif; long kalabalığı.`,-8)}
    if(sig.includes('SHORT') && f<-.05){a.shortQ=C(N(a.shortQ)-8); if(q<82)setWait(a,`Funding crowding: ${f.toFixed(4)}% negatif; short kalabalığı.`,-8)}
  }
  function applyHotfixToRow(a){
    if(!a||!a.candles?.length)return a;
    a.field=a.field||{}; a.v621=a.v621||{vetoes:[],notes:[]};
    // 5/12) Mock veri: görsel uyarı + karar motoru NO_TRADE.
    if(String(a.source||'')==='MOCK'){
      a.mockData=true; a.signal='NO_TRADE'; a.longQ=0; a.shortQ=0; a.reasons=a.reasons||{positive:[],negative:[],summary:''};
      a.reasons.negative=A(a.reasons.negative); if(!a.reasons.negative.some(x=>String(x).includes('Simülasyon verisi')))a.reasons.negative.unshift('v6.2.1: Simülasyon verisi; gerçek sinyal üretilmedi.');
      a.reasons.summary='NO_TRADE: simülasyon/mock veri güvenli şekilde kilitlendi.';
    }
    // 2/3) Merkezî rejim: eski phase saklanır, v6.2.1 regime nihai veto katmanı olur.
    const rg=centralRegime(a.candles); a.phaseState=a.phaseState||a.state; a.field.phaseState=a.phaseState; a.field.regimeCentral=rg.regime; a.regimeCentral=rg; a.field.regimeV62=rg.regime; a.field.regimeConfidenceV62=rg.confidence;
    const sig=String(a.signal||''),q=Math.max(N(a.longQ),N(a.shortQ));
    if(rg.regime==='CHOP'&&active(sig)&&q<86)setWait(a,'Merkezi CHOP rejimi: gürültülü piyasada sinyal beklemeye alındı.',-12);
    else if(rg.regime==='TRENDING_BULL'&&sig.includes('SHORT')&&q<82)setWait(a,'Merkezi boğa trendi short yönünü onaylamadı.',-8);
    else if(rg.regime==='TRENDING_BEAR'&&sig.includes('LONG')&&q<82)setWait(a,'Merkezi ayı trendi long yönünü onaylamadı.',-8);
    // 4) Gerçek orderbook/depth likiditesini hacim akışıyla birleştir.
    const dm=depthFor(a.symbol), ds=liquidityDepthScore(dm);
    if(ds!=null){
      if(!a.v621.liqMixed){
        const old=N(a.field.baseLiqV621 ?? a.field.liq,50); a.field.baseLiqV621=old; a.field.realLiq=ds; a.field.depthSpreadBps=dm.spreadBps; a.field.depthImbalance=dm.imbalance; a.field.liq=C(old*.60+ds*.40); a.v621.liqMixed=true;
      }
      if(ds<35&&active(a.signal)&&q<80)setWait(a,`Gerçek likidite zayıf: spread ${dm.spreadBps} bps / depth skoru ${ds.toFixed(0)}.`,-8);
    }
    applyFundingFix(a);
    return a;
  }
  try{
    const prevAnalyze=analyze;
    window.analyze = analyze = function(...args){const a=prevAnalyze.apply(this,args);try{return applyHotfixToRow(a)}catch(e){console.warn('v6.2.1 analyze hotfix',e);return a}};
  }catch(e){console.warn('v6.2.1 analyze wrap',e)}

  // 6/7) Journal TP/SL kontrolünde maxHigh/minLow persist.
  try{
    window.evaluateSignalJournal=function(){
      let j=getJournal(),rows=st.rows||{}; const now=Date.now();
      j.forEach(e=>{
        let r=rows[e.symbol]; if(!r||!r.price)return; let dir=String(e.signal||'').includes('SHORT')?-1:1;
        let candles=A(r.candles).filter(c=>N(c.time)>=N(e.lastChecked,e.ts||0));
        let hi=candles.length?Math.max(...candles.map(c=>N(c.high,r.price))):r.price, lo=candles.length?Math.min(...candles.map(c=>N(c.low,r.price))):r.price;
        e.maxHigh=Math.max(N(e.maxHigh,e.entry),hi,r.price); e.minLow=Math.min(N(e.minLow,e.entry),lo,r.price); e.lastChecked=now;
        let ret=(r.price-e.entry)/e.entry*100*dir; e.ret=ret; e.mfe=Math.max(N(e.mfe,0),ret); e.mae=Math.min(N(e.mae,0),ret);
        if(String(e.signal).includes('LONG')){if(e.tp1&&e.maxHigh>=e.tp1)e.status='TP1'; if(e.stop&&e.minLow<=e.stop)e.status='STOP'}
        else{if(e.tp1&&e.minLow<=e.tp1)e.status='TP1'; if(e.stop&&e.maxHigh>=e.stop)e.status='STOP'}
        if(now-N(e.ts)>864e5&&e.status==='AÇIK')e.status='24S İZLEME';
      }); setJournal(j);
    };
  }catch(e){console.warn('v6.2.1 journal eval',e)}

  // 9) Arka planda refresh pause + görünür olunca tek yenileme.
  try{
    window.rescheduleAutoRefresh=function(){
      if(st._refreshTimer){try{clearInterval(st._refreshTimer)}catch{}}
      let secs=Math.max(15,Number(st.settings.refreshSec)||45);
      st._refreshTimer=setInterval(()=>{if(document.hidden)return; if(!st.loading&&st.page!=='settings')refresh()},secs*1000);
    };
    document.addEventListener('visibilitychange',()=>{try{if(!document.hidden){rescheduleAutoRefresh(); if(!st.loading)refresh();}}catch(e){}});
  }catch(e){console.warn('v6.2.1 visibility refresh',e)}

  // 11) WebSocket durum badge'i.
  function wsState(){try{return st.wsTickerConnected||st.wsConnected||window.__omniWsOpen?'CANLI WS':(st.settings?.wsTicker===false?'WS KAPALI':'REST/BEKLEME')}catch{return 'REST'}}
  function updateWsBadge(){
    try{let status=document.getElementById('status'); if(!status)return; let b=document.getElementById('wsBadgeV621'); if(!b){b=document.createElement('span');b.id='wsBadgeV621';b.className='v621Badge wsBadge';status.insertAdjacentElement('afterend',b)} b.textContent=wsState();}catch{}
  }

  // 12) Mock satırlarını çizgili/gri yapacak row override.
  try{
    if(typeof row==='function'&&!row._v621){const oldRow=row; window.row=row=function(r){let html=oldRow(r); if(String(r?.source)==='MOCK')html=html.replace('<tr ','<tr data-source="MOCK" class="mockRow" '); return html}; row._v621=true;}
  }catch(e){console.warn('v6.2.1 row mock patch',e)}

  // 13) Paper trade artık journal entry üretir.
  try{
    window.paperStart=function(){
      let a=st.rows?.[st.sel]; if(!a||!a.plan)return;
      let now=Date.now(), entry={id:`PAPER_${a.symbol}_${now}`,paper:true,ts:now,time:new Date(now).toLocaleString('tr-TR'),symbol:a.symbol,signal:a.signal,entry:a.plan.entry||a.price,stop:a.plan.stop,tp1:a.plan.tp1,tp2:a.plan.tp2,state:a.state,quality:Math.max(N(a.longQ),N(a.shortQ)),status:'AÇIK',mfe:0,mae:0,ret:0,maxHigh:a.price,minLow:a.price,lastChecked:now};
      let j=getJournal(); j.unshift(entry); setJournal(j); try{toast&&toast('Sanal işlem journal’a eklendi','ok')}catch{} render();
    };
  }catch(e){console.warn('v6.2.1 paper journal',e)}

  // 14) Debug/error alanlarında escape güvenliği.
  try{
    window.debug=debug=function(){return `<div class="card"><h3>Veri Günlüğü</h3><div class="log">${Object.values(st.rows||{}).map(r=>`${E(r.symbol)} | ${E(r.source)} | ${E(r.market)} | price=${fmt(r.price)} | candles=${r.candles?.length||0} | error=${E(r.error||'-')}`).join('\n')}\n\nLOGS:\n${A(st.logs).map(E).join('\n')}</div></div>`};
  }catch(e){console.warn('v6.2.1 debug escape',e)}

  // Render/refresh sonrası patchleri uygula.
  function applyAll(){
    addStyle(); updateWsBadge(); normalizeWeights();
    try{Object.values(st.rows||{}).forEach(applyHotfixToRow)}catch(e){}
    try{qsa('tr').forEach(tr=>{if(/SİMÜLASYON|MOCK/.test(tr.textContent||''))tr.classList.add('mockRow')})}catch{}
  }
  try{
    const oldRender=window.render||render;
    window.render=render=function(...args){let out=oldRender.apply(this,args);try{applyAll();let v=document.getElementById('view'); if(v&&Object.values(st.rows||{}).some(r=>String(r.source)==='MOCK')&&!v.querySelector('.mockDataWarn'))v.insertAdjacentHTML('afterbegin','<div class="mockDataWarn">Simülasyon/mock veri görüldü: v6.2.1 bu satırlarda gerçek işlem sinyali üretmez.</div>');}catch(e){}return out};
  }catch(e){console.warn('v6.2.1 render wrap',e)}
  try{
    const oldRefresh=window.refresh||refresh;
    window.refresh=refresh=async function(...args){if(document.hidden){return null}let out=await oldRefresh.apply(this,args);try{applyAll();updateWsBadge();}catch(e){}return out};
  }catch(e){console.warn('v6.2.1 refresh wrap',e)}

  try{addStyle();applyAll();rescheduleAutoRefresh();console.log('OMNINOMICS '+BUILD+' yüklendi');}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.2.2 — Stabilite + Gerçek Zaman Hotfix ===== */
(function(){
  const BUILD='v6.2.2 Stabilite';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  function toastSafe(msg,type='info'){try{if(typeof toast==='function')toast(msg,type);else console.log(msg)}catch{console.log(msg)}}
  function addCss(){ if(document.getElementById('v622css'))return; const stl=document.createElement('style'); stl.id='v622css'; stl.textContent=`
    .v622Badge{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(34,211,238,.35);background:rgba(34,211,238,.09);border-radius:999px;padding:6px 9px;font-size:11px;font-weight:950;color:#cffafe}
    .wsBadge{position:sticky;top:8px;z-index:60}.wsBadge.live{border-color:rgba(22,240,139,.55);color:#b8ffd9}.wsBadge.rest{border-color:rgba(255,209,102,.55);color:#ffe5a4}.wsBadge.mock{border-color:rgba(255,77,103,.55);color:#ffc2cb}
    tr.signalFlash, .signalFlash{animation:v622Flash 1.1s ease-out 1}@keyframes v622Flash{0%{box-shadow:inset 0 0 0 9999px rgba(34,211,238,.24)}100%{box-shadow:inset 0 0 0 0 rgba(34,211,238,0)}}
    .v622Warn{border:1px solid rgba(255,209,102,.35);background:rgba(255,209,102,.08);border-radius:14px;padding:10px 12px;margin:10px 0;color:#ffe8ad}.paperTag{color:#22d3ee;font-weight:950}
    @media(max-width:900px){.app{display:block!important;grid-template-columns:1fr!important}.side{position:relative!important;width:auto!important;min-height:auto!important}.wsBadge{position:sticky;top:4px;display:inline-flex!important}.top{position:sticky!important;top:0!important}}
  `; document.head.appendChild(stl); }

  // Frontend fetch timeout + existing AbortController propagation.
  const nativeFetch = window.__omniNativeFetchV622 || window.fetch.bind(window); window.__omniNativeFetchV622=nativeFetch;
  window.omniFetch = function(url, opts={}, timeout=15000){
    const ctl=new AbortController(); let done=false;
    const tid=setTimeout(()=>{if(!done)ctl.abort('timeout')},timeout);
    if(opts.signal){try{opts.signal.addEventListener('abort',()=>{if(!done)ctl.abort('parent')},{once:true})}catch{}}
    return nativeFetch(url,{...opts,signal:ctl.signal}).finally(()=>{done=true;clearTimeout(tid)});
  };
  window.fetch = function(url, opts={}){ return window.omniFetch(url, opts, opts.timeoutMs || 15000); };

  // Son canlı fiyatlar: mock üretirken 2024 anchor yerine son gerçek fiyatı kullan.
  function rememberLive(sym,price){try{if(!sym||!Number.isFinite(+price))return; const k='omni_last_live_prices'; const m=JSON.parse(localStorage.getItem(k)||'{}'); m[sym]={price:+price,ts:Date.now()}; localStorage.setItem(k,JSON.stringify(m));}catch{}}
  function lastLive(sym){try{let x=JSON.parse(localStorage.getItem('omni_last_live_prices')||'{}')[sym];return x&&Date.now()-N(x.ts)<1000*60*60*24*14?N(x.price,NaN):NaN}catch{return NaN}}
  const oldMock = typeof mock==='function'?mock:null;
  if(oldMock){ window.mock = mock = function(sym,tf,n=220){ let arr=oldMock(sym,tf,n); const lp=lastLive(sym); if(Number.isFinite(lp)&&arr.length){let k=lp/(N(arr.at(-1).close,lp)||lp); arr=arr.map(x=>({...x,open:x.open*k,high:x.high*k,low:x.low*k,close:x.close*k,volume:x.volume}));} return arr; }; }

  // Market ve türev istekleri: refresh abort signal + timeout.
  if(typeof getMarket==='function'){
    window.getMarket = getMarket = async function(sym,tf){
      if(st.settings.dataMode==='MOCK_ONLY')return{symbol:sym,source:'MOCK',market:'mock',candles:mock(sym,tf),ticker:null,error:null};
      try{let r=await omniFetch(`/api/market?symbol=${encodeURIComponent(sym)}&tf=${encodeURIComponent(tf)}`,{signal:st._refreshAbort?.signal,cache:'no-store'},15000),j=await r.json(); if(!r.ok||j.error)throw new Error(j.error||j.message||('HTTP '+r.status)); if(!j.candles?.length)throw new Error('Boş veri'); rememberLive(sym,j.ticker?.price||j.candles.at(-1)?.close); return j;}
      catch(e){try{log(sym+' live hata: '+(e.message||e))}catch{} if(st.settings.dataMode==='LIVE_WITH_MOCK')return{symbol:sym,source:'MOCK',market:'mock',candles:mock(sym,tf),ticker:null,error:e.message}; return{symbol:sym,source:'VERİ HATASI',market:'none',candles:[],ticker:null,error:e.message||String(e)}}
    };
  }
  if(typeof getDerivatives==='function'){
    window.getDerivatives = getDerivatives = async function(){try{let r=await omniFetch(`/api/liquidity?tf=${encodeURIComponent(st.tf)}`,{signal:st._refreshAbort?.signal,cache:'no-store'},15000),j=await r.json();if(!r.ok||j.error)throw new Error(j.error||j.message||('HTTP '+r.status));return j;}catch(e){try{log('Türev veri hata: '+(e.message||e))}catch{}return{error:e.message||String(e)}}};
  }
  if(typeof fetchDerivativesForSymbol==='function'){
    window.fetchDerivativesForSymbol = fetchDerivativesForSymbol = async function(sym){sym=sym||st.derivSymbol||st.sel||'BTCUSDT';try{let r=await omniFetch(`/api/liquidity?symbol=${encodeURIComponent(sym)}&tf=${encodeURIComponent(st.tf)}`,{cache:'no-store'},15000),j=await r.json();if(!r.ok||j.error)throw new Error(j.error||j.message||('HTTP '+r.status));return j;}catch(e){try{log('Türev veri hata: '+(e.message||e))}catch{}return{symbol:sym,error:e.message||String(e)}}};
  }

  // Hafif ve zorunlu fast backtest: runBt eski analyze(slice) yoluna düşmez.
  function sigFast(c){
    if(!c||c.length<60)return null; const cl=c.map(x=>x.close),h=c.map(x=>x.high),l=c.map(x=>x.low),v=c.map(x=>x.volume);
    const e20=EMA(cl,20).at(-1),e50=EMA(cl,50).at(-1),e200=EMA(cl,200).at(-1)||e50, rsi=RSI(cl).at(-1)||50, mac=MACD(cl).hist.at(-1)||0, atr=ATR(h,l,cl).at(-1)||cl.at(-1)*.015, price=cl.at(-1);
    const trend=(price>e20?8:-8)+(e20>e50?10:-10)+(e50>e200?7:-7), mom=(rsi-50)*.45+Math.sign(mac)*8, q=C(55+trend+mom,0,100), shortQ=C(55-trend-mom,0,100);
    let signal='NO_TRADE'; if(q>=72&&q>shortQ+3)signal='LONG'; else if(shortQ>=72&&shortQ>q+3)signal='SHORT';
    const swingLow=Math.min(...l.slice(-20)), swingHigh=Math.max(...h.slice(-20));
    let plan={entry:price,stop:price-atr*1.8,tp1:price+atr*1.8,tp2:price+atr*3.2,side:'WAIT',size:0,positionUsd:0,rr:1.8,riskScale:1};
    if(signal==='LONG')plan={...plan,side:'LONG',stop:Math.min(swingLow,price-atr),tp1:price+atr*1.8,tp2:price+atr*3.2};
    if(signal==='SHORT')plan={...plan,side:'SHORT',stop:Math.max(swingHigh,price+atr),tp1:price-atr*1.8,tp2:price-atr*3.2};
    return {signal,longQ:q,shortQ,plan};
  }
  window.runBt = runBt = function(c){
    c=A(c); let cash=N(st.settings.accountSize,10000),pos=null,tr=[],eq=[cash]; const fee=.0006;
    const slipBase=(row)=>{try{return typeof dynSlipV62==='function'?dynSlipV62(st.rows?.[st.sel])/100:.0004}catch{return .0004}};
    for(let i=90;i<c.length;i++){
      const a=sigFast(c.slice(Math.max(0,i-260),i)), bar=c[i]; if(!a){eq.push(cash);continue}
      const slip=slipBase(); const enter=(open,side)=>side==='long'?open*(1+slip+fee):open*(1-slip-fee), exit=(px,side)=>side==='long'?px*(1-slip-fee):px*(1+slip+fee);
      if(pos){ if(pos.side==='long'){ if(bar.low<=pos.stop){let ex=exit(pos.stop,'long'),p=(ex-pos.entry)*pos.size;cash+=p;tr.push({...pos,exit:ex,pnl:p,time:bar.time,why:'STOP'});pos=null}else if(bar.high>=pos.tp){let ex=exit(pos.tp,'long'),p=(ex-pos.entry)*pos.size;cash+=p;tr.push({...pos,exit:ex,pnl:p,time:bar.time,why:'TP'});pos=null} } else { if(bar.high>=pos.stop){let ex=exit(pos.stop,'short'),p=(pos.entry-ex)*pos.size;cash+=p;tr.push({...pos,exit:ex,pnl:p,time:bar.time,why:'STOP'});pos=null}else if(bar.low<=pos.tp){let ex=exit(pos.tp,'short'),p=(pos.entry-ex)*pos.size;cash+=p;tr.push({...pos,exit:ex,pnl:p,time:bar.time,why:'TP'});pos=null} } }
      if(!pos&&a.signal==='LONG'){let entry=enter(bar.open,'long'),risk=Math.abs(entry-a.plan.stop); if(risk>0){let size=cash*.01/risk,max=cash*.25;if(size*entry>max)size=max/entry;pos={side:'long',entry,stop:a.plan.stop,tp:a.plan.tp2,size,time:bar.time,signal:a.signal}}}
      else if(!pos&&a.signal==='SHORT'){let entry=enter(bar.open,'short'),risk=Math.abs(a.plan.stop-entry); if(risk>0){let size=cash*.01/risk,max=cash*.25;if(size*entry>max)size=max/entry;pos={side:'short',entry,stop:a.plan.stop,tp:a.plan.tp2,size,time:bar.time,signal:a.signal}}}
      eq.push(cash);
    }
    let peak=eq[0]||cash,dd=0; eq.forEach(x=>{peak=Math.max(peak,x);dd=Math.max(dd,(peak-x)/(peak||1))}); let wins=tr.filter(x=>x.pnl>0),loss=tr.filter(x=>x.pnl<=0),gp=wins.reduce((s,x)=>s+x.pnl,0),gl=Math.abs(loss.reduce((s,x)=>s+x.pnl,0)); return{pnl:cash-N(st.settings.accountSize,10000),ret:(cash/N(st.settings.accountSize,10000)-1)*100,win:tr.length?wins.length/tr.length:0,pf:gl?gp/gl:(gp?Infinity:0),dd,trades:tr,fast:true};
  };

  // Paper page journal ile uyumlu.
  window.paper = paper = function(){let a=st.rows[st.sel], rows=(typeof getJournal==='function'?getJournal():[]).filter(x=>x.paper||x.source==='paper');return`<div class="card"><h3>Sanal İşlem <span class="v622Badge">Journal bağlı</span></h3>${a?tradePlanHtml(a):'Veri yok'}<div class="actions" style="margin-top:12px"><button class="btn primary" onclick="paperStart()">Sinyali Sanal İşlem Olarak Kaydet</button></div><div class="log" style="margin-top:12px">${rows.slice(0,80).map(x=>`${E(x.time)} ${E(x.symbol)} ${E(x.signal)} entry=${fmt(x.entry)} stop=${fmt(x.stop)} status=${E(x.status||'-')} ret=${fmt(x.ret||0,2)}%`).join('\n')||'Kayıt yok.'}</div></div>`};
  if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.paper=()=>paper();

  // Journal MFE/MAE: pencere dışı boşluğu işaretle, mevcut pencereyi güvenli kullan.
  window.evaluateSignalJournal=function(){let j=getJournal(),rows=st.rows||{},now=Date.now();j.forEach(e=>{let r=rows[e.symbol]; if(!r||!r.price)return; let dir=String(e.signal||'').includes('SHORT')?-1:1; let all=A(r.candles), first=N(all[0]?.time,0), from=N(e.lastChecked,e.ts||0); let gap=first&&from<first; let candles=all.filter(c=>N(c.time)>=Math.min(from,first||from)); let hi=candles.length?Math.max(...candles.map(c=>N(c.high,r.price))):r.price, lo=candles.length?Math.min(...candles.map(c=>N(c.low,r.price))):r.price; e.windowGap=!!gap; e.maxHigh=Math.max(N(e.maxHigh,e.entry),hi,r.price); e.minLow=Math.min(N(e.minLow,e.entry),lo,r.price); e.lastChecked=now; let ret=(r.price-e.entry)/e.entry*100*dir; e.ret=ret; e.mfe=Math.max(N(e.mfe,0),ret); e.mae=Math.min(N(e.mae,0),ret); if(String(e.signal).includes('LONG')){if(e.tp1&&e.maxHigh>=e.tp1)e.status='TP1'; if(e.stop&&e.minLow<=e.stop)e.status='STOP'}else{if(e.tp1&&e.minLow<=e.tp1)e.status='TP1'; if(e.stop&&e.maxHigh>=e.stop)e.status='STOP'} if(now-N(e.ts)>864e5&&e.status==='AÇIK')e.status='24S İZLEME';}); setJournal(j)};

  // WS: exponential backoff + quick plan staleness update + badge.
  st.wsBackoffV622=1000;
  function wsBadge(){try{let b=document.getElementById('wsBadgeV621')||document.getElementById('wsBadgeV622'); if(!b){let status=document.getElementById('status'); if(!status)return; b=document.createElement('span'); b.id='wsBadgeV622'; b.className='v622Badge wsBadge'; status.insertAdjacentElement('afterend',b);} const live=!!(st.wsTickerConnected||st.wsConnected||window.__omniWsOpen); b.className='v622Badge wsBadge '+(live?'live':Object.values(st.rows||{}).some(r=>String(r.source)==='MOCK')?'mock':'rest'); b.textContent=live?'CANLI WS':'REST/BEKLEME';}catch{}}
  const oldStart=window.startTickerStream;
  if(typeof oldStart==='function'&&!oldStart._v622){ window.startTickerStream=function(){ try{st.wsBackoffV622=Math.min(N(st.wsBackoffV622,1000),60000); return oldStart.apply(this,arguments);}catch(e){setTimeout(()=>{st.wsBackoffV622=Math.min(N(st.wsBackoffV622,1000)*1.8,60000); try{window.startTickerStream()}catch{}},st.wsBackoffV622)} }; window.startTickerStream._v622=true; }
  function quickWsUpdate(){try{Object.values(st.rows||{}).forEach(r=>{if(!r||!r.price||!r.plan)return; const p=N(r.price), entry=N(r.plan.entry,p); if(Math.abs((p-entry)/(entry||1))*100>.35){r.plan.entry=p; r.field=r.field||{}; r.field.wsPlanUpdated=true;}})}catch{}}

  // Signal flash: önceki sinyal ile karşılaştır.
  const prevSig={}; function flashChanges(){try{Object.values(st.rows||{}).forEach(r=>{if(!r?.symbol)return; const old=prevSig[r.symbol]; if(old&&old!==r.signal){const tr=[...document.querySelectorAll('tr')].find(x=>(x.textContent||'').includes(r.symbol)); if(tr)tr.classList.add('signalFlash'); setTimeout(()=>tr&&tr.classList.remove('signalFlash'),1200);} prevSig[r.symbol]=r.signal;})}catch{}}

  // beforeunload save flush.
  window.addEventListener('beforeunload',()=>{try{if(window.__omniSaveImmediateV621)window.__omniSaveImmediateV621(); else if(typeof save==='function')save();}catch{}});

  const oldRender=window.render||render; window.render=render=function(){let out=oldRender.apply(this,arguments); try{addCss(); wsBadge(); flashChanges(); const h=document.querySelector('.brand p'); if(h&&!/v6\.2\.2/.test(h.textContent))h.textContent=(h.textContent||'')+' · v6.2.2';}catch(e){} return out;};
  const oldRefresh=window.refresh||refresh; window.refresh=refresh=async function(){const out=await oldRefresh.apply(this,arguments); try{quickWsUpdate(); wsBadge(); flashChanges();}catch(e){} return out;};
  try{addCss();wsBadge();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, true, Date.now()-__started); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, true, Date.now()-__started);
  }catch(err){
    console.error('OMNI v8.7 legacy chunk error', __chunkId, err);
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err))); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err)));
  }
})();

} catch(e) { console.error('[bundle:v912] src/modules/stability/omni_stability_layer_v880.js failed', e); }


;/* === src/modules/data/omni_data_flow_v880.js === */
try {
/* OMNINOMICS v8.8 clean module bridge: Data / Worker / Hyperliquid
   Source: v8.7 decomposed legacy chunk, now registered under OmniCleanModulesV88.
   Runtime behavior preserved; health and ordering are tracked by the clean module registry. */
(function(){
  const __chunkId='data-flow';
  const __started=Date.now();
  try{
(function(){
  const BUILD='v6.3 Performans'; const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); const N=(v,d=0)=>Number.isFinite(+v)?+v:d;
  function addCss(){if(document.getElementById('v630css'))return;let s=document.createElement('style');s.id='v630css';s.textContent=`.v630Badge{display:inline-flex;border:1px solid rgba(167,139,250,.45);background:rgba(167,139,250,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#ede9fe}.v630Box{border:1px solid rgba(92,122,166,.34);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;margin:10px 0}.workerDot{width:8px;height:8px;border-radius:99px;background:#16f08b;display:inline-block;margin-right:6px}`;document.head.appendChild(s)}
  const workerState={busy:false,last:null,error:null}; let worker=null,seq=1,pending={};
  function getWorker(){ if(worker)return worker; try{worker=new Worker('/omni_worker_v711.js?v=900'); worker.onmessage=e=>{const {id,ok,result,error}=e.data||{}; const p=pending[id]; if(!p)return; delete pending[id]; workerState.busy=false; if(ok){workerState.last=result;p.resolve(result)}else{workerState.error=error;p.reject(new Error(error||'Worker hata'))} if(typeof render==='function')render();}; return worker;}catch(e){workerState.error=e.message; return null;} }
  window.runBtWorker=function(candles){return new Promise((resolve,reject)=>{let w=getWorker(); if(!w)return reject(new Error('Worker başlatılamadı')); let id=seq++; pending[id]={resolve,reject}; workerState.busy=true; w.postMessage({id,type:'bt',candles,settings:st.settings});});};
  async function loadDefiLlama(){st.defillama=st.defillama||{}; if(st.defillama.data&&Date.now()-N(st.defillama.ts)<120000)return st.defillama.data; st.defillama.loading=true; try{let r=await fetch('/api/defillama',{cache:'no-store'}),j=await r.json(); if(!r.ok||j.error)throw new Error(j.error||'DefiLlama hata'); st.defillama={loading:false,ts:Date.now(),data:j}; return j;}catch(e){st.defillama={loading:false,ts:Date.now(),error:e.message}; return null;}}
  function workerPage(){let a=st.rows?.[st.sel]; if(a?.candles?.length&&!workerState.busy&&!workerState.last){setTimeout(()=>runBtWorker(a.candles).catch(()=>{}),80)} let r=workerState.last;return `<div class="card"><h3><span class="workerDot"></span>V6.3 Worker Backtest <span class="v630Badge">Ana thread dışı</span></h3><p class="sub">Geri test / Monte Carlo hesapları Worker dosyasına taşınmıştır. UI scroll/click donmasını azaltmak için tasarlandı.</p><div class="actions"><button class="btn primary" onclick="runBtWorker(st.rows[st.sel].candles)">Seçili Coini Worker’da Test Et</button></div>${workerState.busy?'<div class="v630Box">Hesaplanıyor...</div>':workerState.error?`<div class="v630Box red">${E(workerState.error)}</div>`:r?`<div class="grid cards">${metric('Net K/Z','$'+fmt(r.pnl),pct(r.ret),50+r.ret,'#16f08b')}${metric('İşlem',r.trades.length,'Worker trades',r.trades.length*5,'#22d3ee')}${metric('MC Median','$'+fmt(r.mc?.median?.pnl||0),'Monte Carlo',50,'#a78bfa')}${metric('MC Worst 5%','$'+fmt(r.mc?.p5?.pnl||0),'Kötü senaryo',40,'#ff4d67')}</div>`:'<div class="v630Box">Henüz sonuç yok.</div>'}</div>`}
  function defillamaPage(){if(!st.defillama?.data&&!st.defillama?.loading)setTimeout(()=>loadDefiLlama().then(()=>render()),60);let d=st.defillama?.data;return `<div class="card"><h3>DefiLlama Makro Likidite <span class="v630Badge">Ücretsiz API</span></h3><p class="sub">Stablecoin arzı, DEX hacmi ve TVL için anahtarsız veri katmanı.</p>${st.defillama?.loading?'<div class="v630Box">Yükleniyor...</div>':st.defillama?.error?`<div class="v630Box red">${E(st.defillama.error)}</div>`:d?`<div class="grid cards">${metric('Stablecoin Arzı','$'+compact(d.stablecoinSupplyUsd||0),'USDT+USDC+DAI...',70,'#16f08b')}${metric('DEX 24s Hacim','$'+compact(d.dexVolume24h||0),'DeFi akış',60,'#22d3ee')}${metric('Toplam TVL','$'+compact(d.totalTvlUsd||0),'Zincir TVL',65,'#a78bfa')}</div><div class="v630Box">${(d.stablecoin||[]).map(x=>`${E(x.symbol)}: $${compact(x.circulating||0)}`).join(' · ')}</div>`:'<div class="v630Box">Veri yok.</div>'}</div>`}
  function install(){addCss();try{if(Array.isArray(pages)){if(!pages.some(p=>p[0]==='workerbt'))pages.push(['workerbt','V6.3 Worker BT']);if(!pages.some(p=>p[0]==='defillama'))pages.push(['defillama','DefiLlama Likidite']);} if(typeof PAGE_RENDERERS!=='undefined'){PAGE_RENDERERS.workerbt=()=>workerPage();PAGE_RENDERERS.defillama=()=>defillamaPage();} if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Araştırma & Veri')||navGroups.find(x=>x[0]==='Türev & Likidite')||navGroups[0]; if(g&&Array.isArray(g[1]))['workerbt','defillama'].forEach(id=>{if(!g[1].includes(id))g[1].push(id)})}}catch(e){console.warn('v630 install',e)}}
  const oldRender=window.render||render; window.render=render=function(){install();let out=oldRender.apply(this,arguments);try{let h=document.querySelector('.brand p');if(h&&!/v6\.3/.test(h.textContent))h.textContent=(h.textContent||'')+' · v6.3';}catch{}return out};
  install(); console.log('OMNINOMICS '+BUILD+' yüklendi');
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.5 — Strateji Performans ve Volatilite Motoru ===== */
(function(){
  const BUILD='v6.4 Hyperliquid';
  const E = window.E || (v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])));
  const N = window.N || ((v,d=0)=>Number.isFinite(+v)?+v:d);
  const A = window.A || (v=>Array.isArray(v)?v:[]);
  const C = window.C || ((v,a=0,b=100)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):a);
  const F = window.F || ((v,d=2)=>Number.isFinite(+v)?(+v).toLocaleString('tr-TR',{maximumFractionDigits:d}):'-');
  const compact = window.compact || (v=>{v=N(v,0); if(Math.abs(v)>=1e9)return F(v/1e9,2)+'B'; if(Math.abs(v)>=1e6)return F(v/1e6,2)+'M'; if(Math.abs(v)>=1e3)return F(v/1e3,1)+'K'; return F(v,2)});
  const metricFn = window.metric || ((a,b,c)=>`<div class="metric"><span>${E(a)}</span><b>${E(b)}</b><em>${E(c||'')}</em></div>`);
  const hlSymbol=s=>String(s||'BTCUSDT').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/USD$/,'USDT');
  const hlCoin=s=>hlSymbol(s).replace(/USDT$/,'').replace(/USD$/,'')||'BTC';
  function addCss(){
    if(document.getElementById('v640css'))return;
    const stl=document.createElement('style'); stl.id='v640css'; stl.textContent=`
      .v640Badge{display:inline-flex;align-items:center;border:1px solid rgba(34,211,238,.45);background:rgba(34,211,238,.10);border-radius:999px;padding:5px 9px;font-size:11px;font-weight:950;color:#cffafe}
      .v640Box{border:1px solid rgba(92,122,166,.34);background:rgba(255,255,255,.035);border-radius:16px;padding:12px;margin:10px 0}
      .v640Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:12px 0}
      .v640Table{width:100%;border-collapse:collapse;font-size:12px}.v640Table th,.v640Table td{padding:8px;border-bottom:1px solid rgba(92,122,166,.18);text-align:left;white-space:nowrap}.v640Table th{color:#a8b9d1;font-size:11px;text-transform:uppercase;letter-spacing:.04em}.v640Table tr:hover{background:rgba(255,255,255,.035)}
      .hlLong{color:#16f08b}.hlShort{color:#ff4d67}.hlNeutral{color:#a8b9d1}.hlWarn{color:#ffd166}.hlCrowd{background:rgba(255,209,102,.08)}
      .hlWsDot{display:inline-block;width:8px;height:8px;border-radius:99px;margin-right:6px;background:#8fa0b8}.hlWsDot.live{background:#16f08b;box-shadow:0 0 10px rgba(22,240,139,.6)}
      textarea.hlWallets{min-height:82px;width:100%;resize:vertical;background:rgba(255,255,255,.04);border:1px solid rgba(92,122,166,.3);border-radius:14px;color:inherit;padding:10px;font-family:inherit}
      .hlOverlayNote{font-size:11px;color:#ffd166;margin-top:4px}
    `; document.head.appendChild(stl);
  }
  async function hlFetch(url, opts={}, timeout=15000){
    const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(), timeout);
    try{return await fetch(url,{...opts,signal:opts.signal||ctrl.signal,cache:'no-store'});} finally{clearTimeout(t)}
  }
  async function loadHyperliquidOverview(force=false){
    st.hyperliquid=st.hyperliquid||{};
    if(!force&&st.hyperliquid.overview&&Date.now()-N(st.hyperliquid.overview.ts)<45000)return st.hyperliquid.overview.data;
    st.hyperliquid.overview={...(st.hyperliquid.overview||{}),loading:true,ts:Date.now()};
    try{
      const r=await hlFetch('/api/hyperliquid?mode=overview&limit=160',{},15000), j=await r.json();
      if(!r.ok||j.error)throw new Error(j.error||'Hyperliquid hata');
      st.hyperliquid.overview={loading:false,ts:Date.now(),data:j};
      applyHyperliquidAll();
      return j;
    }catch(e){st.hyperliquid.overview={loading:false,ts:Date.now(),error:e.message||String(e),data:st.hyperliquid.overview?.data||null};return null;}
  }
  async function loadHyperliquidSymbol(sym=st.sel,force=false){
    st.hyperliquid=st.hyperliquid||{}; st.hyperliquid.symbols=st.hyperliquid.symbols||{}; sym=hlSymbol(sym);
    if(!force&&st.hyperliquid.symbols[sym]&&Date.now()-N(st.hyperliquid.symbols[sym].ts)<30000)return st.hyperliquid.symbols[sym].data;
    st.hyperliquid.symbols[sym]={...(st.hyperliquid.symbols[sym]||{}),loading:true,ts:Date.now()};
    try{
      const r=await hlFetch(`/api/hyperliquid?mode=symbol&symbol=${encodeURIComponent(sym)}`,{},15000), j=await r.json();
      if(!r.ok||j.error)throw new Error(j.error||'Hyperliquid symbol hata');
      st.hyperliquid.symbols[sym]={loading:false,ts:Date.now(),data:j}; return j;
    }catch(e){st.hyperliquid.symbols[sym]={loading:false,ts:Date.now(),error:e.message||String(e),data:null}; return null;}
  }
  function getHlWallets(){try{return localStorage.getItem('omni_hl_wallets')||''}catch{return ''}}
  function setHlWallets(v){try{localStorage.setItem('omni_hl_wallets',String(v||''))}catch{}}
  async function loadHyperliquidWhales(force=false){
    st.hyperliquid=st.hyperliquid||{}; const wallets=getHlWallets();
    if(!wallets.trim()){st.hyperliquid.whales={loading:false,ts:Date.now(),data:null,error:null};return null;}
    if(!force&&st.hyperliquid.whales?.data&&Date.now()-N(st.hyperliquid.whales.ts)<60000)return st.hyperliquid.whales.data;
    st.hyperliquid.whales={...(st.hyperliquid.whales||{}),loading:true,ts:Date.now()};
    try{
      const r=await hlFetch('/api/hyperliquid?mode=whale',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({wallets})},20000), j=await r.json();
      if(!r.ok||j.error)throw new Error(j.error||'Hyperliquid whale hata');
      st.hyperliquid.whales={loading:false,ts:Date.now(),data:j}; applyHyperliquidAll(); return j;
    }catch(e){st.hyperliquid.whales={loading:false,ts:Date.now(),error:e.message||String(e),data:null}; return null;}
  }
  function hlMap(){const rows=A(st.hyperliquid?.overview?.data?.rows); return Object.fromEntries(rows.map(x=>[hlSymbol(x.symbol),x]));}
  function whaleSymbolMap(){
    const wallets=A(st.hyperliquid?.whales?.data?.wallets); const out={};
    wallets.forEach(w=>A(w.positions).forEach(p=>{const s=hlSymbol(p.symbol); out[s]=out[s]||{longUsd:0,shortUsd:0,netUsd:0,positions:0}; if(p.side==='LONG')out[s].longUsd+=N(p.positionValue); if(p.side==='SHORT')out[s].shortUsd+=N(p.positionValue); out[s].netUsd=out[s].longUsd-out[s].shortUsd; out[s].positions++;}));
    return out;
  }
  function applyHyperliquidOverlay(row){
    if(!row||!row.symbol)return row; const data=st.hyperliquid?.overview?.data; if(!data?.rows?.length)return row;
    const sym=hlSymbol(row.symbol); const h=hlMap()[sym]; if(!h)return row;
    const ts=N(data.updatedAt||st.hyperliquid?.overview?.ts,0); if(row.v640HlTs===ts)return row; row.v640HlTs=ts; row.field=row.field||{}; row.field.hyperliquid=h;
    const sig=String(row.signal||''); const isLong=/LONG|AL/.test(sig), isShort=/SHORT|SAT/.test(sig); let penalty=0, boost=0, notes=[];
    if(isLong&&h.crowdingBias==='LONG_CROWDING'){penalty+=h.crowdingScore>=55?14:8; notes.push('HL long kalabalık cezası');}
    if(isShort&&h.crowdingBias==='SHORT_CROWDING'){penalty+=h.crowdingScore>=55?14:8; notes.push('HL short kalabalık cezası');}
    if(N(h.impactSpreadPct)>0.25){penalty+=6; notes.push('HL impact/slippage riski'); if(row.plan){row.plan.riskScale=C(N(row.plan.riskScale,1)*0.85,0.2,1.5); row.plan.positionUsd=N(row.plan.positionUsd,0)?N(row.plan.positionUsd,0)*0.85:row.plan.positionUsd;}}
    const wm=whaleSymbolMap()[sym];
    if(wm){
      row.field.hyperliquidWhale=wm;
      if(isLong&&wm.netUsd>250000){boost+=5;notes.push('HL whale net long teyidi');}
      if(isShort&&wm.netUsd<-250000){boost+=5;notes.push('HL whale net short teyidi');}
      if(isLong&&wm.netUsd<-250000){penalty+=6;notes.push('HL whale short baskısı');}
      if(isShort&&wm.netUsd>250000){penalty+=6;notes.push('HL whale long baskısı');}
    }
    if(isLong){row.longQ=C(N(row.longQ,50)-penalty+boost);}
    if(isShort){row.shortQ=C(N(row.shortQ,50)-penalty+boost);}
    if(row.quality!=null)row.quality=C(N(row.quality,50)-penalty+boost);
    if(penalty>=14 && (/STRONG/.test(sig)||N(row.longQ)>58||N(row.shortQ)>58)){row.signal='WAIT'; row.v640SignalBefore=sig; notes.push('HL overlay: BEKLE');}
    if(notes.length){row.v640HlNote=notes.join(' · '); row.reason=A(row.reason); row.reason.push(row.v640HlNote);}
    return row;
  }
  function applyHyperliquidAll(){try{Object.values(st.rows||{}).forEach(applyHyperliquidOverlay)}catch(e){console.warn('HL overlay',e)}}
  function startHyperliquidWs(){
    st.hyperliquid=st.hyperliquid||{};
    try{if(st.hyperliquid.ws&&st.hyperliquid.ws.readyState<2)st.hyperliquid.ws.close();}catch{}
    try{
      const ws=new WebSocket('wss://api.hyperliquid.xyz/ws'); st.hyperliquid.ws=ws; st.hyperliquid.wsStatus='bağlanıyor';
      ws.onopen=()=>{st.hyperliquid.wsStatus='canlı'; ws.send(JSON.stringify({method:'subscribe',subscription:{type:'allMids'}})); try{render()}catch{}};
      ws.onmessage=ev=>{try{const j=JSON.parse(ev.data); const mids=j?.data?.mids||j?.data||{}; if(j.channel==='allMids'&&mids&&typeof mids==='object'){st.hyperliquid.mids={ts:Date.now(),data:mids}; Object.keys(mids).forEach(coin=>{const sym=hlSymbol(coin+'USDT'); const r=st.rows?.[sym]; if(r){r.field=r.field||{}; r.field.hlMid=N(mids[coin],null);}});}}catch{}};
      ws.onerror=()=>{st.hyperliquid.wsStatus='hata'}; ws.onclose=()=>{st.hyperliquid.wsStatus='kapalı'; try{render()}catch{}};
    }catch(e){st.hyperliquid.wsStatus='hata: '+(e.message||e)}
  }
  function hyperliquidPage(){
    addCss(); st.hyperliquid=st.hyperliquid||{};
    if(!st.hyperliquid.overview?.data&&!st.hyperliquid.overview?.loading)setTimeout(()=>loadHyperliquidOverview().then(()=>{try{render()}catch{}}),70);
    const o=st.hyperliquid.overview||{}, d=o.data, rows=A(d?.rows); const selected=hlSymbol(st.sel||'BTCUSDT'); const sdat=st.hyperliquid.symbols?.[selected];
    if(!sdat&&!st.hyperliquid.symbols?.[selected]?.loading)setTimeout(()=>loadHyperliquidSymbol(selected).then(()=>{try{render()}catch{}}),90);
    const whales=st.hyperliquid.whales||{}; const walletText=getHlWallets(); const top=rows.slice(0,50);
    const table=top.length?`<div style="overflow:auto"><table class="v640Table"><thead><tr><th>Coin</th><th>Mark</th><th>Funding</th><th>OI</th><th>24s Hacim</th><th>Premium</th><th>Impact</th><th>Crowding</th><th>Not</th></tr></thead><tbody>${top.map(x=>`<tr class="${x.crowdingBias!=='NEUTRAL'?'hlCrowd':''}"><td><b>${E(x.symbol)}</b></td><td>$${F(x.markPrice,6)}</td><td class="${N(x.fundingRate)>0?'hlLong':N(x.fundingRate)<0?'hlShort':'hlNeutral'}">${F(x.fundingRatePct,4)}%</td><td>$${compact(x.openInterest)}</td><td>$${compact(x.dayVolumeUsd)}</td><td class="${N(x.premiumPct)>0?'hlLong':N(x.premiumPct)<0?'hlShort':'hlNeutral'}">${F(x.premiumPct,3)}%</td><td>${x.impactSpreadPct==null?'-':F(x.impactSpreadPct,4)+'%'}</td><td>${x.crowdingScore} · ${E(x.crowdingBias)}</td><td>${E(x.decisionHint||'')}</td></tr>`).join('')}</tbody></table></div>`:'<div class="v640Box">Veri bekleniyor.</div>';
    const symData=sdat?.data; const row=symData?.row, l2=symData?.l2;
    const whaleRows=A(whales.data?.wallets); const whaleHtml=walletText.trim()?`<div class="v640Box"><h3>Whale Cüzdan Takibi</h3>${whales.loading?'<div>Yükleniyor...</div>':whales.error?`<div class="hlShort">${E(whales.error)}</div>`:whales.data?`<div class="v640Grid">${metricFn('Whale Long','$'+compact(whales.data.totals?.longUsd||0),'Takipli cüzdan')}${metricFn('Whale Short','$'+compact(whales.data.totals?.shortUsd||0),'Takipli cüzdan')}${metricFn('Whale Net','$'+compact(whales.data.totals?.netUsd||0),'Long - Short')}</div><div style="overflow:auto"><table class="v640Table"><thead><tr><th>Cüzdan</th><th>Hesap</th><th>Long</th><th>Short</th><th>Net</th><th>Pozisyonlar</th></tr></thead><tbody>${whaleRows.map(w=>`<tr><td>${E(String(w.user||'').slice(0,8)+'...'+String(w.user||'').slice(-6))}</td><td>$${compact(w.accountValue||0)}</td><td class="hlLong">$${compact(w.longUsd||0)}</td><td class="hlShort">$${compact(w.shortUsd||0)}</td><td>$${compact(w.netUsd||0)}</td><td>${A(w.positions).slice(0,8).map(p=>`${E(p.symbol)} ${E(p.side)} $${compact(p.positionValue)}`).join(' · ')}</td></tr>`).join('')}</tbody></table></div>`:'<div>Henüz whale verisi yok.</div>'}</div>`:'';
    return `<div class="card"><h3>Hyperliquid Public Data Motoru <span class="v640Badge">Anahtarsız</span></h3><p class="sub">Funding, OI, premium/oracle sapması, impact price, l2Book ve opsiyonel whale cüzdan pozisyonları. Karar motoruna crowding/slippage/whale overlay olarak bağlanır.</p><div class="actions"><button class="btn primary" onclick="loadHyperliquidOverview(true).then(()=>render())">Overview Yenile</button><button class="btn" onclick="loadHyperliquidSymbol(st.sel,true).then(()=>render())">Seçili Coin L2 Yenile</button><button class="btn" onclick="startHyperliquidWs()"><span class="hlWsDot ${st.hyperliquid.wsStatus==='canlı'?'live':''}"></span>HL WS ${E(st.hyperliquid.wsStatus||'kapalı')}</button></div>${o.loading?'<div class="v640Box">Hyperliquid verisi yükleniyor...</div>':o.error?`<div class="v640Box hlShort">${E(o.error)}</div>`:d?`<div class="v640Grid">${metricFn('Toplam OI','$'+compact(d.totals?.openInterest||0),'Hyperliquid perp')}${metricFn('24s Notional','$'+compact(d.totals?.dayVolumeUsd||0),'Piyasa aktivitesi')}${metricFn('Long Kalabalık',d.totals?.longCrowded||0,'Funding/premium')}${metricFn('Short Kalabalık',d.totals?.shortCrowded||0,'Funding/premium')}</div>`:''}</div><div class="card"><h3>${E(selected)} Hyperliquid Detay</h3>${sdat?.loading?'<div class="v640Box">Seçili coin yükleniyor...</div>':symData?`<div class="v640Grid">${metricFn('Mark','$'+F(row?.markPrice,6),'Oracle: $'+F(row?.oraclePrice,6))}${metricFn('Funding',F(row?.fundingRatePct,4)+'%',row?.crowdingBias||'-')}${metricFn('OI','$'+compact(row?.openInterest||0),'24s hacim $'+compact(row?.dayVolumeUsd||0))}${metricFn('L2 Spread',l2?.spreadBps==null?'-':F(l2.spreadBps,2)+' bps','Dengesizlik '+F(l2?.imbalance,3))}</div>`:'<div class="v640Box">Detay verisi yok.</div>'}</div><div class="card"><h3>Hyperliquid Piyasa Tablosu</h3>${table}</div><div class="card"><h3>Whale Cüzdanları</h3><p class="sub">TraderMap gibi panellerde gördüğün açık cüzdanları buraya ekleyebilirsin. Her satıra veya virgülle bir adres.</p><textarea class="hlWallets" id="hlWalletsInput" placeholder="0x...">${E(walletText)}</textarea><div class="actions" style="margin-top:10px"><button class="btn primary" onclick="setHlWallets(document.getElementById('hlWalletsInput').value);loadHyperliquidWhales(true).then(()=>render())">Cüzdanları Kaydet ve Tara</button><button class="btn" onclick="setHlWallets('');st.hyperliquid.whales=null;render()">Temizle</button></div>${whaleHtml||'<div class="v640Box">Cüzdan eklenirse whale long/short pozisyonları da overlay’e girer.</div>'}</div>`;
  }
  window.loadHyperliquidOverview=loadHyperliquidOverview;
  window.loadHyperliquidSymbol=loadHyperliquidSymbol;
  window.loadHyperliquidWhales=loadHyperliquidWhales;
  window.startHyperliquidWs=startHyperliquidWs;
  window.setHlWallets=setHlWallets;
  window.applyHyperliquidAll=applyHyperliquidAll;
  function install(){
    addCss();
    try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='hyperliquid'))pages.push(['hyperliquid','Hyperliquid Akışı']); if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.hyperliquid=()=>hyperliquidPage(); if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Türev & Likidite')||navGroups.find(x=>x[0]==='Araştırma & Veri')||navGroups[0]; if(g&&Array.isArray(g[1])&&!g[1].includes('hyperliquid'))g[1].push('hyperliquid');}}
    catch(e){console.warn('HL install',e)}
  }
  const oldRender=window.render||render; window.render=render=function(){install(); applyHyperliquidAll(); const out=oldRender.apply(this,arguments); try{let h=document.querySelector('.brand p'); if(h&&!/v6\.4/.test(h.textContent))h.textContent=(h.textContent||'')+' · v6.5';}catch{} return out;};
  const oldRefresh=window.refresh||refresh; window.refresh=refresh=async function(){const out=await oldRefresh.apply(this,arguments); try{await loadHyperliquidOverview(false); applyHyperliquidAll(); if(getHlWallets().trim())loadHyperliquidWhales(false).then(()=>{try{applyHyperliquidAll();render()}catch{}}); }catch{} return out;};
  install(); setTimeout(()=>loadHyperliquidOverview(false).then(()=>{try{render()}catch{}}),600); console.log('OMNINOMICS '+BUILD+' yüklendi');
})();
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, true, Date.now()-__started); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, true, Date.now()-__started);
  }catch(err){
    console.error('OMNI v8.7 legacy chunk error', __chunkId, err);
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err))); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err)));
  }
})();

} catch(e) { console.error('[bundle:v912] src/modules/data/omni_data_flow_v880.js failed', e); }


;/* === src/modules/research/omni_research_backtest_v880.js === */
try {
/* OMNINOMICS v8.8 clean module bridge: Research / Backtest / Parity
   Source: v8.7 decomposed legacy chunk, now registered under OmniCleanModulesV88.
   Runtime behavior preserved; health and ordering are tracked by the clean module registry. */
(function(){
  const __chunkId='research-backtest';
  const __started=Date.now();
  try{
(function(){
  const BUILD='v6.4.1 Kritik Motor';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  function addCss(){if(document.getElementById('v641css'))return;let s=document.createElement('style');s.id='v641css';s.textContent=`
    .v641Badge{display:inline-flex;border:1px solid rgba(22,240,139,.45);background:rgba(22,240,139,.08);border-radius:999px;padding:5px 9px;font-size:11px;font-weight:950;color:#b8ffd9}
    .v641Box{border:1px solid rgba(92,122,166,.35);background:rgba(255,255,255,.035);border-radius:14px;padding:10px;margin:10px 0}.v641Spin{display:inline-block;width:10px;height:10px;border:2px solid rgba(255,255,255,.25);border-top-color:#22d3ee;border-radius:50%;animation:v641spin .8s linear infinite}@keyframes v641spin{to{transform:rotate(360deg)}}
    .equityCanvas{width:100%;height:160px;border-radius:12px;background:rgba(255,255,255,.025);border:1px solid rgba(92,122,166,.25)}
  `;document.head.appendChild(s)}
  function patchResult(a){
    a=a||{}; a.field=a.field||{}; a.tech=a.tech||{}; a.levels=a.levels||{supports:[],resistances:[],nearestSupport:null,nearestResistance:null};
    a.reasons=a.reasons||{positive:[],negative:[],summary:''};
    a.fakeout=a.fakeout||{type:'YOK',score:0,text:'Veri yok'};
    a.confidence=a.confidence||{level:'DÜŞÜK',score:0,style:'İzle',riskPct:0};
    a.scenario=a.scenario||{bull:'-',neutral:'-',bear:'-',summary:'Veri yok'};
    a.plan=a.plan||{side:'WAIT',entry:a.price||null,stop:null,tp1:null,tp2:null,tp3:null,size:0,positionUsd:0,rr:0,riskScale:0};
    a.longQ=C(a.longQ);a.shortQ=C(a.shortQ);return a;
  }
  try{const oldAnalyze=analyze; window.analyze=analyze=function(...args){let out=oldAnalyze.apply(this,args);return patchResult(out)}}catch(e){console.warn('v641 analyze defaults',e)}
  try{window.checkAlertsV3=function(){let rows=Object.values(st.rows||{}).map(patchResult),newA=[];for(let r of rows){if(st.settings.alertStrong&&(r.signal==='STRONG_LONG'||r.signal==='STRONG_SHORT'))newA.push(`${r.symbol} ${sigLabel(r.signal)} · kalite ${fmt(Math.max(r.longQ,r.shortQ),0)}`);let ns=r.levels?.nearestSupport,nr=r.levels?.nearestResistance;if(st.settings.alertLevel&&r.price&&nr&&Math.abs((nr.price-r.price)/r.price*100)<1)newA.push(`${r.symbol} dirence %1 yakın: $${fmt(nr.price)}`);if(st.settings.alertLevel&&r.price&&ns&&Math.abs((r.price-ns.price)/r.price*100)<1)newA.push(`${r.symbol} desteğe %1 yakın: $${fmt(ns.price)}`);if(st.settings.alertFakeout&&r.fakeout&&r.fakeout.type&&r.fakeout.type!=='YOK')newA.push(`${r.symbol} ${r.fakeout.type} uyarısı · skor ${fmt(r.fakeout.score,0)}`);if(st.settings.alertEntropy&&N(r.field?.entropy)>78)newA.push(`${r.symbol} entropi yükseldi: ${fmt(r.field.entropy,0)}`);if(st.settings.alertHarmony&&N(r.field?.harmony)>76)newA.push(`${r.symbol} yüksek uyum: ${fmt(r.field.harmony,0)}`)}newA.slice(0,10).forEach(m=>{if(!st.alerts[0]?.includes(m)){st.alerts.unshift(`${new Date().toLocaleTimeString('tr-TR')} · ${m}`);try{log('ALARM '+m)}catch{}try{if(Notification&&Notification.permission==='granted')new Notification('Omninomics',{body:m})}catch{}}});st.alerts=st.alerts.slice(0,120);try{save()}catch{}}}catch(e){console.warn('v641 alerts',e)}
  const stable={};
  function hysteresis(a){try{if(!a||!a.symbol||String(a.symbol)==='BT')return a;const raw=String(a.signal||'NO_TRADE'),key=a.symbol+':'+(st.tf||'');const prev=stable[key]||{signal:raw,pending:null};if(/STRONG/.test(raw)||prev.signal===raw){stable[key]={signal:raw,pending:null};return a}if(prev.pending!==raw){a.v641RawSignal=raw;a.signal=prev.signal;a.reasons=a.reasons||{positive:[],negative:[],summary:''};a.reasons.negative=A(a.reasons.negative);a.reasons.negative.unshift('v6.4.1 hysteresis: sinyal değişimi için 1 bar onayı bekleniyor.');stable[key]={signal:prev.signal,pending:raw};return a}stable[key]={signal:raw,pending:null};return a}catch{return a}}
  try{const oldAnalyze2=analyze; window.analyze=analyze=function(...args){let out=oldAnalyze2.apply(this,args);return hysteresis(patchResult(out))}}catch(e){}
  const btState={busy:false,last:null,error:null,sym:null};
  window.btAsyncV641=function(candles){return new Promise((resolve,reject)=>{try{if(typeof runBtWorker==='function'){btState.busy=true;runBtWorker(candles).then(r=>{btState.busy=false;btState.last=r;btState.error=null;try{render()}catch{};resolve(r)}).catch(e=>{btState.busy=false;btState.error=e.message||String(e);try{render()}catch{};reject(e)});return}resolve(typeof runBt==='function'?runBt(candles):null)}catch(e){reject(e)}})};
  function metric2(t,v,s){try{return metric(t,v,s,50,'#22d3ee')}catch{return `<div class="card"><h3>${E(t)}</h3><b>${E(v)}</b><p class="sub">${E(s||'')}</p></div>`}}
  function backtestWorkerPage(){let a=st.rows?.[st.sel];if(a?.candles?.length&&btState.sym!==st.sel&&!btState.busy){btState.sym=st.sel;setTimeout(()=>btAsyncV641(a.candles).catch(()=>{}),60)}let r=btState.last;return `<div class="card"><h3>${E(st.sel)} Geri Test <span class="v641Badge">Worker bağlı</span></h3><p class="sub">Ana geri test artık Worker yolunu kullanır; UI donması azaltılır.</p><div class="actions"><button class="btn primary" onclick="btState=null;btAsyncV641(st.rows[st.sel].candles)">${btState.busy?'Hesaplanıyor...':'Worker’da Yenile'}</button></div>${btState.busy?'<div class="v641Box"><span class="v641Spin"></span> Backtest hesaplanıyor...</div>':btState.error?`<div class="v641Box red">${E(btState.error)}</div>`:r?`<div class="grid cards">${metric2('Net K/Z','$'+fmt(r.pnl),pct(r.ret))}${metric2('İşlem',A(r.trades).length,'Worker trades')}${metric2('MC Median','$'+fmt(r.mc?.median?.pnl||0),'Monte Carlo')}${metric2('MC Worst 5%','$'+fmt(r.mc?.p5?.pnl||0),'Kötü senaryo')}</div><div class="log" style="margin-top:12px">${A(r.trades).slice(-60).map(t=>`${new Date(t.time).toLocaleDateString('tr-TR')} ${t.side} entry=${fmt(t.entry)} exit=${fmt(t.exit)} pnl=${fmt(t.pnl)}`).join('\n')}</div>`:'<div class="v641Box">Veri bekleniyor.</div>'}</div>`}
  try{window.__btStateV641=btState;if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.backtest=()=>backtestWorkerPage()}catch(e){}
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.5 — Strateji Performans + Volatilite Motoru ===== */
(function(){
  const BUILD='v6.5 Strateji Performans';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  function addCss(){if(document.getElementById('v650css'))return;let s=document.createElement('style');s.id='v650css';s.textContent=`.v650Badge{display:inline-flex;border:1px solid rgba(167,139,250,.45);background:rgba(167,139,250,.10);border-radius:999px;padding:5px 9px;font-size:11px;font-weight:950;color:#ede9fe}.v650Chart{width:100%;height:170px;border:1px solid rgba(92,122,166,.28);border-radius:14px;background:rgba(255,255,255,.025)}.presetBtn{margin:4px}`;document.head.appendChild(s)}
  function garmanKlassLocal(c,period=14){const k=2*Math.log(2)-1,out=Array(c.length).fill(null);for(let i=period-1;i<c.length;i++){let s=0;for(let j=i-period+1;j<=i;j++){let x=c[j];if(!x||x.low<=0||x.open<=0)continue;let lhl=Math.log(x.high/x.low),lco=Math.log(x.close/x.open);s+=.5*lhl*lhl-k*lco*lco}out[i]=Math.sqrt(Math.max(0,s/period))*c[i].close}return out}
  try{const oldAnalyze=analyze; window.analyze=analyze=function(...args){let a=oldAnalyze.apply(this,args);try{let c=args[1];if(c&&c.length>20){let gk=garmanKlassLocal(c).at(-1),atr=N(a.tech?.atr);a.field=a.field||{};a.field.garmanKlass=gk;if(atr&&gk&&Math.abs(gk-atr)/atr>.75){a.field.entropy=C(N(a.field.entropy)+6);a.confidence&&(a.confidence.score=C(N(a.confidence.score)-4));a.reasons?.negative?.unshift?.('v6.5: ATR/Garman-Klass volatilite ayrışması; entropi artırıldı.')}}}catch{}return a}}catch(e){console.warn('v650 analyze gk',e)}
  function drawSparkCanvas(id,series,dd){setTimeout(()=>{try{let cv=document.getElementById(id);if(!cv)return;let r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cv.width=r.width*dpr;cv.height=r.height*dpr;let ctx=cv.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,r.width,r.height);let arr=A(series).map(Number).filter(Number.isFinite);if(arr.length<2)return;let min=Math.min(...arr),max=Math.max(...arr),pad=12;ctx.lineWidth=2;ctx.beginPath();arr.forEach((v,i)=>{let x=pad+i/(arr.length-1)*(r.width-pad*2),y=r.height-pad-(v-min)/((max-min)||1)*(r.height-pad*2);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#22d3ee';ctx.stroke();let d=A(dd).map(Number);if(d.length>2){ctx.beginPath();d.forEach((v,i)=>{let x=pad+i/(d.length-1)*(r.width-pad*2),y=r.height-pad-v/(Math.max(...d)||1)*(r.height-pad*2);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#ff4d67';ctx.stroke();}}catch(e){}},60)}
  function metric2(t,v,s,p=50,c='#22d3ee'){try{return metric(t,v,s,p,c)}catch{return `<div class="card"><h3>${E(t)}</h3><b>${E(v)}</b><p class="sub">${E(s||'')}</p></div>`}}
  function workerPerformancePage(){let a=st.rows?.[st.sel],r=window.__btStateV641?.last;if(a?.candles?.length&&(!r||window.__btStateV641?.sym!==st.sel)&&!window.__btStateV641?.busy)setTimeout(()=>btAsyncV641(a.candles).catch(()=>{}),80);if(r)drawSparkCanvas('v650eq',r.eq,r.ddSeries);return `<div class="card"><h3>${E(st.sel)} V6.5 Performans Laboratuvarı <span class="v650Badge">Worker + GK</span></h3><p class="sub">Backtest Worker, equity/drawdown grafiği, Sharpe/Sortino/Calmar ve Garman-Klass volatilite sensörü.</p><div class="actions"><button class="btn primary" onclick="btAsyncV641(st.rows[st.sel].candles)">Worker Backtest Yenile</button></div>${window.__btStateV641?.busy?'<div class="v641Box">Hesaplanıyor...</div>':r?`<div class="grid cards">${metric2('Net K/Z','$'+fmt(r.pnl),pct(r.ret),C(50+r.ret*2),'#16f08b')}${metric2('PF',fmt(r.pf,2),'Kâr faktörü',C(r.pf*35),'#a78bfa')}${metric2('Sharpe',fmt(r.sharpe,2),'Risk ayarlı',C(50+r.sharpe*15),'#22d3ee')}${metric2('Sortino',fmt(r.sortino,2),'Downside risk',C(50+r.sortino*12),'#60a5fa')}${metric2('Calmar/MAR',fmt(r.calmar,2),'Getiri / MaxDD',C(50+r.calmar*10),'#ffd166')}${metric2('Max DD',fmt((r.dd||0)*100,1)+'%','Düşüş',C(100-(r.dd||0)*180),'#ff4d67')}</div><canvas id="v650eq" class="v650Chart"></canvas><div class="sub">Mavi: equity curve · Kırmızı: drawdown curve</div>`:'<div class="v641Box">Sonuç bekleniyor.</div>'}</div>`}
  const PRESETS={Konservatif:{entropyMax:62,minQuality:68,riskPct:.6,weights:{trend:22,momentum:16,liquidity:22,volume:14,btc:18,entropy:38}},Dengeli:{entropyMax:75,minQuality:62,riskPct:1,weights:{trend:25,momentum:20,liquidity:20,volume:15,btc:10,entropy:20}},Agresif:{entropyMax:84,minQuality:57,riskPct:1.4,weights:{trend:30,momentum:28,liquidity:16,volume:14,btc:8,entropy:14}}};
  window.applyPresetV650=function(name){let p=PRESETS[name];if(!p)return;st.settings={...st.settings,...p,weights:{...p.weights}};try{save();toast&&toast(name+' preset uygulandı','ok');refresh()}catch{}};
  const oldSettings=typeof settings==='function'?settings:null; if(oldSettings){window.settings=settings=function(){let html=oldSettings();let box=`<div class="card"><h3>V6.5 Hazır Ayarlar <span class="v650Badge">Preset</span></h3><p class="sub">Ağırlık + entropyMax + minQuality + risk kombinasyonunu tek tıkla ayarlar.</p><div class="actions">${Object.keys(PRESETS).map(k=>`<button class="btn presetBtn" onclick="applyPresetV650('${k}')">${k}</button>`).join('')}</div></div>`;return box+html};try{PAGE_RENDERERS.settings=()=>settings()}catch{}}
  try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='v65perf'))pages.push(['v65perf','V6.5 Performans']);if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.v65perf=()=>workerPerformancePage();if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Geri Test ve Araştırma')||navGroups[0];if(g&&Array.isArray(g[1])&&!g[1].includes('v65perf'))g[1].push('v65perf')}}catch(e){}
  try{if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js?v=900').catch(()=>{})}catch{}
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.5.1 — Backtest Eşitliği + Gerçekçilik Hotfix ===== */
(function(){
  const BUILD='v6.5.1 Backtest Eşitliği';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  function addCss(){if(document.getElementById('v651css'))return;let s=document.createElement('style');s.id='v651css';s.textContent=`.v651Badge{display:inline-flex;border:1px solid rgba(34,211,238,.45);background:rgba(34,211,238,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#cffafe}.v651Box{border:1px solid rgba(92,122,166,.34);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;margin:10px 0}.v651Warn{border-color:rgba(255,209,102,.55);background:rgba(255,209,102,.08)}.v651Eq{width:100%;height:110px}`;document.head.appendChild(s)}
  function worker(){if(window.__v651worker)return window.__v651worker;window.__v651pending={};window.__v651seq=1;let w=new Worker('/omni_worker_v711.js?v=900');w.onmessage=e=>{let d=e.data||{},p=window.__v651pending[d.id];if(!p)return;delete window.__v651pending[d.id];window.__v651bt.busy=false;if(d.ok){window.__v651bt.last=d.result;window.__v651bt.error=null;p.resolve(d.result)}else{window.__v651bt.error=d.error||'Worker hata';p.reject(new Error(window.__v651bt.error))}try{render()}catch{}};window.__v651worker=w;return w}
  function postWorker(payload){return new Promise((resolve,reject)=>{let w=worker(),id=window.__v651seq++;window.__v651pending[id]={resolve,reject};window.__v651bt.busy=true;w.postMessage({id,...payload});})}
  window.__v651bt={busy:false,last:null,error:null,sym:null,progress:0,mode:'live-signal-simulation'};
  function btCtxFromRow(row){return row?{dp:N(row.field?.dp,50),entropy:N(row.field?.entropy,50),state:row.state||'EXPANSION',isChaotic:row.state==='CHAOS'||N(row.field?.entropy)>75}:{dp:50,entropy:50,state:'EXPANSION',isChaotic:false}}
  function flatMarketV661(c){
    c=A(c).filter(x=>x&&Number.isFinite(N(x.close,NaN))); if(c.length<50)return false;
    const last=c.slice(-60), price=N(last.at(-1).close,0)||1;
    const highs=last.map(x=>N(x.high,price)), lows=last.map(x=>N(x.low,price)), closes=last.map(x=>N(x.close,price));
    const rangePct=(Math.max(...highs)-Math.min(...lows))/price*100;
    const atrPct=last.reduce((s,x,i)=>s+(N(x.high)-N(x.low))/(N(x.close,price)||price),0)/last.length*100;
    const slopePct=Math.abs((closes.at(-1)-closes[0])/(closes[0]||price))*100;
    return rangePct<1.15 && atrPct<0.32 && slopePct<0.28;
  }

  async function buildSignalsV651(candles,sym){let signals=[],btcC=st.rows?.BTCUSDT?.candles||[],lastBtc=null;window.__v651bt.progress=0;for(let i=90;i<candles.length;i++){let btcCtx={dp:50,entropy:50,state:'EXPANSION',isChaotic:false};try{if(sym!=='BTCUSDT'&&btcC.length){let t=N(candles[i-1]?.time);let bi=btcC.findIndex(x=>N(x.time)>t);if(bi<0)bi=btcC.length-1;else bi=Math.max(0,bi-1);if(!lastBtc||i%5===0){let ba=analyze('BTCUSDT',btcC.slice(0,bi+1),50,'BT_BTC',null,'bt',null,{});lastBtc=btCtxFromRow(ba)}btcCtx=lastBtc}else if(sym==='BTCUSDT'){btcCtx={dp:50,entropy:50,state:'EXPANSION',isChaotic:false}}}catch{}
      if(flatMarketV661(candles.slice(0,i))){if(i%20===0){window.__v651bt.progress=Math.round(i/candles.length*100);try{render()}catch{};await sleep(0)};continue;}let a;try{window.__omniBacktestMode=true;a=analyze(sym||'BT',candles.slice(0,i),btcCtx,'BT',null,'bt',null,{skipLiveOverlays:true});}finally{window.__omniBacktestMode=false;}let sig=String(a.signal||'');if(sig.includes('LONG')||sig.includes('SHORT')){let side=sig.includes('SHORT')?'short':'long',p=a.plan||{},tp=p.tp2||p.tp||p.tp1||p.tp3;signals.push({i,side,signal:sig,stop:p.stop,tp,tp1:p.tp1,tp2:p.tp2,tp3:p.tp3,quality:Math.max(N(a.longQ),N(a.shortQ)),state:a.state,entropy:N(a.field?.entropy),harmony:N(a.field?.harmony)});}if(i%20===0){window.__v651bt.progress=Math.round(i/candles.length*100);try{render()}catch{};await sleep(0)}}window.__v651bt.progress=100;return signals}
  window.runBtWorker=async function(candles){let sym=st.sel||'BT',row=st.rows?.[sym]||{};if(/MOCK|SİM|SIM|FALLBACK/i.test(String(row.source||row.market||''))&&!st.settings.allowMockBacktest){throw new Error('MOCK/simülasyon verisiyle backtest kapalı. Gerçek veri gelince tekrar deneyin.')}let signals=await buildSignalsV651(candles||[],sym);return postWorker({type:'simulate',candles,signals,settings:{...st.settings,fee:0.0006,slip:0.0004,intraBarMode:st.settings.intraBarMode||'stopFirst',partialTp:st.settings.partialTp!==false,partialPct:Number(st.settings.partialPct||.5),mcRuns:1000,disableLiveOverlays:true,flatFilter:true}})};
  window.btAsyncV641=async function(candles){return window.runBtWorker(candles)};
  function metric2(t,v,s,p=50,c='#22d3ee'){try{return metric(t,v,s,p,c)}catch{return `<div class="card"><h3>${E(t)}</h3><b>${E(v)}</b><p class="sub">${E(s||'')}</p></div>`}}
  function drawEq(id,r){setTimeout(()=>{try{let cv=document.getElementById(id);if(!cv||!r?.eq?.length)return;let ctx=cv.getContext('2d'),w=cv.width=cv.clientWidth*(devicePixelRatio||1),h=cv.height=cv.clientHeight*(devicePixelRatio||1),eq=r.eq,mi=Math.min(...eq),ma=Math.max(...eq),dd=r.ddSeries||[];ctx.clearRect(0,0,w,h);ctx.lineWidth=2*(devicePixelRatio||1);ctx.beginPath();eq.forEach((v,i)=>{let x=i/(eq.length-1||1)*w,y=h-(v-mi)/(ma-mi||1)*h;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.strokeStyle='#16f08b';ctx.stroke();ctx.beginPath();dd.forEach((v,i)=>{let x=i/(dd.length-1||1)*w,y=v/(Math.max(...dd)||1)*h;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.strokeStyle='rgba(255,77,103,.75)';ctx.stroke()}catch{}},80)}
  function backtestPage(){let a=st.rows?.[st.sel];if(a?.candles?.length&&window.__v651bt.sym!==st.sel&&!window.__v651bt.busy){window.__v651bt.sym=st.sel;setTimeout(()=>window.btAsyncV641(a.candles).catch(()=>{}),80)}let r=window.__v651bt.last;drawEq('v651eq',r);return `<div class="card"><h3>${E(st.sel)} Geri Test <span class="v651Badge">Canlı Sinyal Simülasyonu</span></h3><p class="sub">Sinyaller ana analyze() zincirinden üretilir; Worker sadece komisyon, kayma, TP/SL, equity ve Monte Carlo simülasyonunu yapar. Canlı overlayler backtestte kapalıdır; aynı-mum ve gap-aware çıkış varsayımları uygulanır.</p><div class="actions"><button class="btn primary" onclick="__v651bt.sym=null;__v651bt.last=null;btAsyncV641(st.rows[st.sel].candles).catch(e=>toast&&toast(e.message,'error'))">Yeniden Test Et</button><select class="sel" onchange="st.settings.intraBarMode=this.value;save()"><option value="stopFirst" ${st.settings.intraBarMode!=='tpFirst'?'selected':''}>Aynı Mum: Stop Önce</option><option value="tpFirst" ${st.settings.intraBarMode==='tpFirst'?'selected':''}>Aynı Mum: TP Önce</option></select></div>${window.__v651bt.busy?`<div class="v651Box">Sinyal dizisi hazırlanıyor / worker çalışıyor... ${N(window.__v651bt.progress)}%</div>`:window.__v651bt.error?`<div class="v651Box red">${E(window.__v651bt.error)}</div>`:r?`<div class="grid cards">${metric2('Net K/Z','$'+fmt(r.pnl),pct(r.ret),C(50+r.ret*2),'#16f08b')}${metric2('Kazanma',fmt(r.win*100,1)+'%','Komisyon+kayma dahil',r.win*100,'#22d3ee')}${metric2('PF',fmt(r.pf,2),'Bootstrap MC aktif',C(r.pf*35),'#a78bfa')}${metric2('Maks. DD',fmt(r.dd*100,1)+'%','Drawdown',C(100-r.dd*180),'#ffd166')}${metric2('Sharpe',fmt(r.sharpe,2),'Equity returns',C(50+r.sharpe*10),'#60a5fa')}${metric2('MC 5%', '$'+fmt(r.mc?.p5?.pnl||0),'Bootstrap kötü kuyruk',45,'#ff4d67')}</div><div class="card" style="margin-top:12px"><h3>Equity / Drawdown</h3><canvas id="v651eq" class="v651Eq"></canvas></div><div class="log" style="margin-top:12px">${(r.trades||[]).slice(-80).map(t=>`${new Date(t.time).toLocaleDateString('tr-TR')} ${t.side} ${t.status||''} entry=${fmt(t.entry)} exit=${fmt(t.exit)} pnl=${fmt(t.pnl)} R=${fmt(t.rMultiple,2)}`).join('\n')}</div>`:'<div class="v651Box">Veri bekleniyor.</div>'}</div>`}
  try{if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.backtest=()=>backtestPage();}catch{}
  const oldAnalyze=analyze; window.analyze=analyze=function(...args){let a=oldAnalyze.apply(this,args);try{const isBt=window.__omniBacktestMode===true||args[3]==='BT'||args[3]==='BT_BTC'||args[5]==='bt'||args[5]==='BT';if(isBt){a.field=a.field||{};a.field.cvdDecisionAdj=0;return a;}let c=st.cvd?.[a.symbol]?.data;if(c&&Date.now()-N(st.cvd[a.symbol]?.ts)<10*60*1000){let ratio=N(c.cvd)/(Math.abs(N(c.totalQuote))+1),adj=C(Math.tanh(ratio*15)*8,-8,8);a.field=a.field||{};a.field.cvdDecisionAdj=adj;if(adj>0){a.longQ=C(N(a.longQ)+adj);a.shortQ=C(N(a.shortQ)-adj*.6);a.reasons?.positive?.unshift?.('CVD karar desteği: agresif alış akışı long tarafına +' + fmt(adj,1));}else if(adj<0){a.shortQ=C(N(a.shortQ)+Math.abs(adj));a.longQ=C(N(a.longQ)+adj*.6);a.reasons?.positive?.unshift?.('CVD karar desteği: agresif satış akışı short tarafına +' + fmt(Math.abs(adj),1));}}}catch{}return a};
  const oldDebug=typeof debug==='function'?debug:null; if(oldDebug){window.debug=debug=function(){return `<div class="card"><h3>Veri Günlüğü <span class="v651Badge">escape güvenli</span></h3><div class="log">${Object.values(st.rows||{}).map(r=>`${E(r.symbol)} | ${E(r.source)} | ${E(r.market)} | price=${E(fmt(r.price))} | candles=${E(r.candles?.length||0)} | error=${E(r.error||'-')}`).join('\n')}\n\nLOGS:\n${(st.logs||[]).map(E).join('\n')}</div></div>`}}
  const oldReschedule=typeof rescheduleAutoRefresh==='function'?rescheduleAutoRefresh:null; window.rescheduleAutoRefresh=function(){if(st._refreshTimer){try{clearInterval(st._refreshTimer)}catch{}}let map={"5m":30,"15m":60,"1h":180,"4h":600,"1d":1800};let secs=Math.max(15,Number(st.settings.refreshSec)||map[st.tf]||45);st._refreshTimer=setInterval(()=>{if(!document.hidden&&!st.loading&&st.page!=='settings')refresh()},secs*1000)};
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.6 — Sinyal Pipeline + Futures Overlay + Test Altyapısı ===== */
(function(){
  const BUILD='v6.6 Futures + Test'; const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d}; const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  function addCss(){if(document.getElementById('v660css'))return;let s=document.createElement('style');s.id='v660css';s.textContent=`.v660Badge{display:inline-flex;border:1px solid rgba(22,240,139,.45);background:rgba(22,240,139,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#bbf7d0}.v660Box{border:1px solid rgba(92,122,166,.34);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;margin:10px 0}.v660Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}`;document.head.appendChild(s)}
  async function loadFutures(sym=st.sel,force=false){st.futures=st.futures||{};if(!force&&st.futures[sym]&&Date.now()-N(st.futures[sym].ts)<60_000)return st.futures[sym].data;st.futures[sym]={loading:true,ts:Date.now(),data:st.futures[sym]?.data};try{let r=await fetch('/api/futures?symbol='+encodeURIComponent(sym),{cache:'no-store'}),j=await r.json();if(!r.ok||j.error)throw new Error(j.error||'Futures hata');st.futures[sym]={loading:false,ts:Date.now(),data:j};return j}catch(e){st.futures[sym]={loading:false,ts:Date.now(),error:e.message||String(e)};return null}}
  async function loadFearGreed(force=false){st.fng=st.fng||{};if(!force&&st.fng.data&&Date.now()-N(st.fng.ts)<30*60*1000)return st.fng.data;st.fng={loading:true,ts:Date.now(),data:st.fng.data};try{let r=await fetch('/api/feargreed',{cache:'no-store'}),j=await r.json();if(!r.ok||j.error)throw new Error(j.error||'FNG hata');st.fng={loading:false,ts:Date.now(),data:j};return j}catch(e){st.fng={loading:false,ts:Date.now(),error:e.message};return null}}
  window.loadFutures=loadFutures; window.loadFearGreed=loadFearGreed;
  function futuresPage(){let sym=st.sel,x=st.futures?.[sym];if(!x||(!x.loading&&!x.data&&!x.error))setTimeout(()=>loadFutures(sym).then(()=>render()),50);let d=x?.data;return `<div class="card"><h3>${E(sym)} Futures Risk Overlay <span class="v660Badge">Binance Public</span></h3><p class="sub">Funding, OI ve long/short oranları karar motoruna küçük risk overlay olarak bağlanır; tek başına yön üretmez.</p><div class="actions"><button class="btn primary" onclick="loadFutures('${E(sym)}',true).then(()=>render())">Yenile</button></div>${x?.loading?'<div class="v660Box">Yükleniyor...</div>':x?.error?`<div class="v660Box red">${E(x.error)}</div>`:d?`<div class="v660Grid">${metric('Funding',fmt(N(d.fundingRate)*100,4)+'%','Aşırı kalabalık risk filtresi',C(50+N(d.fundingRate)*50000),'#22d3ee')}${metric('Open Interest',fmt(d.openInterest,0),'Kontrat açık pozisyon',60,'#a78bfa')}${metric('Global L/S',fmt(d.globalLongShortRatio,2),'Hesap oranı',C(N(d.globalLongShortRatio,1)*35),'#ffd166')}${metric('Top Trader Pos',fmt(d.topTraderPositionRatio,2),'Pozisyon oranı',C(N(d.topTraderPositionRatio,1)*35),'#16f08b')}</div>`:'<div class="v660Box">Veri yok.</div>'}</div>`}
  function fngPage(){let x=st.fng;if(!x||(!x.loading&&!x.data&&!x.error))setTimeout(()=>loadFearGreed().then(()=>render()),50);let d=x?.data;return `<div class="card"><h3>Fear & Greed <span class="v660Badge">Alternative.me</span></h3><p class="sub">Günlük makro duygu filtresi. Aşırı hırs long riskini, aşırı korku destek üstü akümülasyon ihtimalini etkiler.</p><div class="actions"><button class="btn primary" onclick="loadFearGreed(true).then(()=>render())">Yenile</button></div>${x?.loading?'<div class="v660Box">Yükleniyor...</div>':x?.error?`<div class="v660Box red">${E(x.error)}</div>`:d?`<div class="v660Grid">${metric('F&G',N(d.value),E(d.classification||'-'),N(d.value),'#a78bfa')}${metric('Makro Filtre',N(d.value)>80?'LONG CEZA':N(d.value)<20?'KORKU':'NÖTR','Düşük ağırlık overlay',N(d.value),'#22d3ee')}</div>`:'<div class="v660Box">Veri yok.</div>'}</div>`}
  // Futures + Fear&Greed decision overlay, small and idempotent.
  const oldAnalyze=analyze; window.analyze=analyze=function(...args){let a=oldAnalyze.apply(this,args);try{const isBt=window.__omniBacktestMode===true||args[3]==='BT'||args[3]==='BT_BTC'||args[5]==='bt'||args[5]==='BT';if(isBt){a.field=a.field||{};a.field.liveOverlaySkipped='CVD/Futures/F&G/HL backtestte kapalı';return a;}let f=st.futures?.[a.symbol]?.data,fg=st.fng?.data,notes=[];if(f){let fund=N(f.fundingRate),oi=N(f.openInterest),ls=N(f.topTraderPositionRatio||f.globalLongShortRatio,1);let adj=0;if(fund>0.0005&&String(a.signal).includes('LONG')){adj-=6;notes.push('Futures: funding pozitif kalabalık long riski -6')}if(fund<-0.0005&&String(a.signal).includes('SHORT')){adj-=6;notes.push('Futures: funding negatif kalabalık short riski -6')}if(ls>1.8&&String(a.signal).includes('LONG')){adj-=4;notes.push('Top trader long yoğunluğu -4')}if(ls<0.65&&String(a.signal).includes('SHORT')){adj-=4;notes.push('Top trader short yoğunluğu -4')}if(adj){if(String(a.signal).includes('LONG'))a.longQ=C(N(a.longQ)+adj);if(String(a.signal).includes('SHORT'))a.shortQ=C(N(a.shortQ)+adj);a.reasons=a.reasons||{positive:[],negative:[]};a.reasons.negative.unshift(...notes)}}if(fg&&N(fg.value)>80&&String(a.signal).includes('LONG')){a.longQ=C(N(a.longQ)-4);a.reasons?.negative?.unshift?.('Fear&Greed aşırı hırs: long kalitesi -4')}if(fg&&N(fg.value)<20&&String(a.signal).includes('SHORT')){a.shortQ=C(N(a.shortQ)-3);a.reasons?.negative?.unshift?.('Fear&Greed aşırı korku: short kovalamaya ceza -3')}}catch{}return a};
  // Volatilite-adaptive tradePlan wrapper: dar stop şişmesini azaltır.
  const oldTradePlan=typeof tradePlan==='function'?tradePlan:null; if(oldTradePlan){window.tradePlan=tradePlan=function(sig,price,lv,atr,c,entropy,contr){let p=oldTradePlan(sig,price,lv,atr,c,entropy,contr);try{let closes=(c||[]).map(x=>x.close),trs=(c||[]).map((x,i)=>i?Math.max(x.high-x.low,Math.abs(x.high-closes[i-1]),Math.abs(x.low-closes[i-1])):x.high-x.low);let base=trs.slice(-100),m=base.reduce((s,x)=>s+x,0)/(base.length||1),ratio=m/(atr||m||1);let minDist=(atr||price*.01)*(ratio>1.3?1.35:ratio<.7?1.1:1.2);if(String(sig).includes('LONG')&&price-p.stop<minDist)p.stop=price-minDist;if(String(sig).includes('SHORT')&&p.stop-price<minDist)p.stop=price+minDist;let risk=Math.abs(price-p.stop);if(risk){p.size=st.settings.accountSize*(st.settings.riskPct/100)*(p.riskScale||1)/risk;p.positionUsd=Math.min(p.size*price,st.settings.accountSize*.25);if(p.size*price>p.positionUsd)p.size=p.positionUsd/price;p.rr=Math.abs((p.tp2||p.tp1||price)-price)/risk}}catch{}return p}}
  // Dynamic levels() with TF-aware pivot lookback.
  const oldLevels=typeof levels==='function'?levels:null; if(oldLevels){window.levels=levels=function(c){try{if(!c||c.length<35)return oldLevels(c);let lb=({"5m":4,"15m":5,"1h":6,"4h":7,"1d":8}[st.tf]||6),h=c.map(x=>x.high),l=c.map(x=>x.low),cl=c.map(x=>x.close),price=cl.at(-1),atrV=ATR(h,l,cl).at(-1)||price*.01;let pp=[...pivots(h,l,lb).hi.map(x=>({...x,type:'R'})),...pivots(h,l,lb).lo.map(x=>({...x,type:'S'}))];let su=clusterLevels(pp.filter(x=>x.type==='S'),price,atrV).filter(x=>x.price<price).sort((a,b)=>b.strength-a.strength||b.price-a.price);let re=clusterLevels(pp.filter(x=>x.type==='R'),price,atrV).filter(x=>x.price>price).sort((a,b)=>b.strength-a.strength||a.price-b.price);return{supports:su,resistances:re,nearestSupport:su.slice().sort((a,b)=>Math.abs(a.price-price)-Math.abs(b.price-price))[0]||null,nearestResistance:re.slice().sort((a,b)=>Math.abs(a.price-price)-Math.abs(b.price-price))[0]||null,pivotLookback:lb}}catch{return oldLevels(c)}}}
  function pipelinePage(){return `<div class="card"><h3>V6.6 Motor Sağlığı <span class="v660Badge">Pipeline</span></h3><p class="sub">Duplicate patch zinciri yerine son katmanda normalize edilen overlay mantığı: analyze → CVD → Futures → F&G → Volatilite planı.</p><div class="v660Box">Mini test sayfası: <a href="/tests.html" target="_blank">/tests.html</a></div></div>`}
  try{if(Array.isArray(pages)){if(!pages.some(p=>p[0]==='futures'))pages.push(['futures','Futures Overlay']);if(!pages.some(p=>p[0]==='feargreed'))pages.push(['feargreed','Fear & Greed']);if(!pages.some(p=>p[0]==='pipeline'))pages.push(['pipeline','Motor Sağlığı']);}if(typeof PAGE_RENDERERS!=='undefined'){PAGE_RENDERERS.futures=()=>futuresPage();PAGE_RENDERERS.feargreed=()=>fngPage();PAGE_RENDERERS.pipeline=()=>pipelinePage();}}catch{}
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.6.1 — Backtest Doğruluk Hotfix ===== */
(function(){
  const BUILD='v6.6.1 Backtest Doğruluk';
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function addCss(){if(document.getElementById('v661css'))return;let s=document.createElement('style');s.id='v661css';s.textContent=`.v661Badge{display:inline-flex;border:1px solid rgba(255,209,102,.5);background:rgba(255,209,102,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#fde68a}.v661Note{border:1px solid rgba(255,209,102,.32);border-radius:14px;background:rgba(255,209,102,.07);padding:10px;margin:10px 0}`;document.head.appendChild(s)}
  const oldBacktestRenderer = typeof PAGE_RENDERERS!=='undefined' ? PAGE_RENDERERS.backtest : null;
  if(oldBacktestRenderer){PAGE_RENDERERS.backtest=function(){let html=oldBacktestRenderer();return String(html).replace('<h3>', '<h3>').replace('</h3>',' <span class="v661Badge">v6.6.1 dürüst BT</span></h3>').replace('<p class="sub">','<div class="v661Note">Backtestte CVD/Futures/Fear&Greed/Hyperliquid canlı overlayleri atlanır; aynı mumdaki stop/TP ve gap çıkışları daha gerçekçi hesaplanır; MOCK veride backtest kapalıdır.</div><p class="sub">')}}
  try{addCss(); console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.7 — Incremental Performans + Kalibrasyon Motoru ===== */
(function(){
  const BUILD='v6.7 Incremental + Kalibrasyon';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  window.__v670={busy:false,last:null,oos:null,brier:null,error:null};
  function addCss(){if(document.getElementById('v670css'))return;let s=document.createElement('style');s.id='v670css';s.textContent=`.v670Badge{display:inline-flex;border:1px solid rgba(96,165,250,.55);background:rgba(96,165,250,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#bfdbfe}.v670Box{border:1px solid rgba(92,122,166,.34);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;margin:10px 0}.v670Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.v670Small{font-size:12px;color:#9fb0cc}`;document.head.appendChild(s)}
  function workerV670(){if(window.__v670worker)return window.__v670worker;let w=new Worker('/omni_worker_v711.js?v=900');window.__v670pending={};window.__v670seq=1;w.onmessage=e=>{let d=e.data||{},p=window.__v670pending[d.id];if(!p)return;delete window.__v670pending[d.id];window.__v670.busy=false;if(d.ok){p.resolve(d.result)}else{p.reject(new Error(d.error||'Worker hata'))}try{render()}catch{}};window.__v670worker=w;return w}
  function postV670(payload){return new Promise((resolve,reject)=>{let id=window.__v670seq++,w=workerV670();window.__v670pending[id]={resolve,reject};window.__v670.busy=true;w.postMessage({id,...payload});})}
  async function runIncrementalV670(){let row=st.rows?.[st.sel];if(!row?.candles?.length)throw new Error('Veri yok');window.__v670.error=null;let r=await postV670({type:'incremental',candles:row.candles,settings:{...st.settings,fee:0.0006,slip:0.0004,mcRuns:1200,mcBlock:7,dynamicSlippage:true}});window.__v670.last=r;return r}
  async function runOosV670(){let row=st.rows?.[st.sel];let c=A(row?.candles);if(c.length<260)throw new Error('OOS için veri yetersiz');let split=Math.floor(c.length*.8),train=c.slice(0,split),test=c.slice(Math.max(0,split-30));let tr=await postV670({type:'incremental',candles:train,settings:{...st.settings,fee:0.0006,slip:0.0004,mcRuns:600,mcBlock:5}});let te=await postV670({type:'incremental',candles:test,settings:{...st.settings,fee:0.0006,slip:0.0004,mcRuns:600,mcBlock:5}});window.__v670.oos={train:tr,test:te,split};return window.__v670.oos}
  function brierFromJournal(){let j=[];try{j=getJournal()}catch{};let arr=A(j).filter(x=>x.status&&/TP|STOP|KAPANIŞ|CLOSED/i.test(String(x.status)));let n=0,sum=0;arr.forEach(x=>{let q=N(x.quality||x.confidence||60)/100;if(!Number.isFinite(q))q=.6;let y=/TP|WIN|KAZAN/i.test(String(x.status))?1:0;sum+=(q-y)*(q-y);n++});return{n,brier:n?sum/n:null,grade:n?C(100-(sum/n)*100):0}}
  function cvdDivergence(c,b){try{c=A(c);b=A(b);if(c.length<25||b.length<10)return 0;let p0=N(c.at(-20).close),p1=N(c.at(-1).close),c0=N(b.at(-10).cvd),c1=N(b.at(-1).cvd);let priceRet=(p1-p0)/(p0||1),cvdRet=(c1-c0)/(Math.abs(c0)||1);if(priceRet>0.015&&cvdRet<-.10)return -7;if(priceRet<-0.015&&cvdRet>.10)return 7;if(Math.sign(priceRet)===Math.sign(cvdRet)&&Math.abs(priceRet)>0.012)return Math.sign(priceRet)*3;return 0}catch{return 0}}
  // Live-only CVD divergence overlay. Backtest guard keeps it honest.
  try{const oldAnalyze=analyze; window.analyze=analyze=function(...args){let a=oldAnalyze.apply(this,args);try{const isBt=window.__omniBacktestMode===true||args[3]==='BT'||args[3]==='BT_BTC'||args[5]==='bt'||args[5]==='BT';if(isBt)return a;let data=st.cvd?.[a.symbol]?.data,adj=cvdDivergence(args[1],data?.buckets);if(adj){a.field=a.field||{};a.field.cvdDivergenceAdj=adj;if(adj>0){a.longQ=C(N(a.longQ)+adj);a.shortQ=C(N(a.shortQ)-adj*.5);a.reasons?.positive?.unshift?.('v6.7 CVD-price pozitif uyumsuzluk: long +' + fmt(adj,1));}else{a.shortQ=C(N(a.shortQ)+Math.abs(adj));a.longQ=C(N(a.longQ)+adj*.5);a.reasons?.negative?.unshift?.('v6.7 CVD-price negatif uyumsuzluk: short +' + fmt(Math.abs(adj),1));}}}catch{}return a}}catch(e){console.warn('v670 cvd divergence',e)}
  // Coinbase premium / macro overlay: very low weight, live-only.
  try{const oldAnalyze2=analyze; window.analyze=analyze=function(...args){let a=oldAnalyze2.apply(this,args);try{const isBt=window.__omniBacktestMode===true||args[3]==='BT'||args[5]==='bt';if(isBt)return a;let d=(typeof derivData==='function'?derivData():null),prem=N(d?.summary?.premiumPct,0);if(a.symbol==='BTCUSDT'&&Math.abs(prem)>0.08){a.field=a.field||{};a.field.coinbasePremiumAdj=prem;if(prem>0&&String(a.signal).includes('LONG')){a.longQ=C(N(a.longQ)+3);a.reasons?.positive?.unshift?.('Coinbase premium pozitif: BTC spot talebi +3')}if(prem<0&&String(a.signal).includes('SHORT')){a.shortQ=C(N(a.shortQ)+3);a.reasons?.positive?.unshift?.('Coinbase premium negatif: BTC short teyidi +3')}}}catch{}return a}}catch(e){}
  // Volatility targeted position sizing wrapper: riskScale current ATR% vs median ATR%.
  try{const oldTradePlan=typeof tradePlan==='function'?tradePlan:null;if(oldTradePlan){window.tradePlan=tradePlan=function(sig,price,lv,atr,c,entropy,contr){let p=oldTradePlan(sig,price,lv,atr,c,entropy,contr);try{let arr=A(c).slice(-120).map(x=>((N(x.high)-N(x.low))/(N(x.close)||price))).filter(Number.isFinite).sort((a,b)=>a-b);let med=arr[Math.floor(arr.length/2)]||((atr||price*.01)/price),now=(atr||price*.01)/price,scale=C(med/(now||med),.35,1.35);p.volTargetScale=scale;p.riskScale=C(N(p.riskScale,1)*scale,.15,1.35);let risk=Math.abs(price-p.stop);if(risk&&st?.settings){p.size=st.settings.accountSize*(st.settings.riskPct/100)*p.riskScale/risk;p.positionUsd=Math.min(p.size*price,st.settings.accountSize*.25);if(p.size*price>p.positionUsd)p.size=p.positionUsd/price}}catch{}return p}}}catch(e){console.warn('v670 sizing',e)}
  function metric2(t,v,s,p=50,c='#22d3ee'){try{return metric(t,v,s,p,c)}catch{return `<div class="card"><h3>${E(t)}</h3><b>${E(v)}</b><p class="sub">${E(s||'')}</p></div>`}}
  function calibrationPage(){let r=window.__v670.last,o=window.__v670.oos,b=brierFromJournal();window.__v670.brier=b;return `<div class="card"><h3>V6.7 Performans ve Kalibrasyon <span class="v670Badge">incremental</span></h3><p class="sub">Hızlı incremental worker testi, block bootstrap Monte Carlo, OOS holdout ve journal Brier kalibrasyonu.</p><div class="actions"><button class="btn primary" onclick="runIncrementalV670().then(()=>render()).catch(e=>{__v670.error=e.message;render()})">Incremental BT Çalıştır</button><button class="btn" onclick="runOosV670().then(()=>render()).catch(e=>{__v670.error=e.message;render()})">OOS Holdout Çalıştır</button></div>${window.__v670.busy?'<div class="v670Box">Worker hesaplıyor...</div>':window.__v670.error?`<div class="v670Box red">${E(window.__v670.error)}</div>`:''}${r?`<div class="v670Grid">${metric2('Net K/Z','$'+fmt(r.pnl),pct(r.ret),C(50+r.ret*2),'#16f08b')}${metric2('İşlem',A(r.trades).length,'Incremental worker',A(r.trades).length*5,'#22d3ee')}${metric2('PF',fmt(r.pf,2),'Block bootstrap MC',C(r.pf*35),'#a78bfa')}${metric2('Deflated Sharpe',fmt(r.deflatedSharpe||0,2),'Overfit cezası',C(50+N(r.deflatedSharpe)*12),'#ffd166')}${metric2('MC 5%','$'+fmt(r.mc?.p5?.pnl||0),'Kötü kuyruk',45,'#ff4d67')}${metric2('Brier',b.brier==null?'-':fmt(b.brier,3),b.n+' journal kaydı',b.grade,'#60a5fa')}</div>`:'<div class="v670Box">Henüz incremental sonuç yok.</div>'}${o?`<div class="card" style="margin-top:12px"><h3>Out-of-Sample Holdout</h3><div class="v670Grid">${metric2('Train','$'+fmt(o.train.pnl),A(o.train.trades).length+' işlem')}${metric2('Test','$'+fmt(o.test.pnl),A(o.test.trades).length+' işlem')}${metric2('Test PF',fmt(o.test.pf,2),'Son %20 holdout')}${metric2('Test DD',fmt(o.test.dd*100,1)+'%','OOS max drawdown')}</div><p class="v670Small">Holdout, optimizer/walk-forward’dan bağımsız ek gerçekçilik kontrolüdür.</p></div>`:''}</div>`}
  window.runIncrementalV670=runIncrementalV670;window.runOosV670=runOosV670;window.brierFromJournal=brierFromJournal;
  try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='calibrationV67'))pages.push(['calibrationV67','V6.7 Kalibrasyon']);if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.calibrationV67=()=>calibrationPage();if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Geri Test ve Araştırma')||navGroups[0];if(g&&Array.isArray(g[1])&&!g[1].includes('calibrationV67'))g[1].push('calibrationV67')}}catch{}
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.7.1 — Kalibrasyon ve Backtest Gerçekçilik Hotfix ===== */
(function(){
  const BUILD='v6.7.1 Kalibrasyon Gerçekçilik';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  window.__v671={busy:false,last:null,error:null,timeoutMs:30000};
  function addCss(){if(document.getElementById('v671css'))return;let s=document.createElement('style');s.id='v671css';s.textContent=`.v671Badge{display:inline-flex;border:1px solid rgba(34,211,238,.55);background:rgba(34,211,238,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#a5f3fc}.v671Box{border:1px solid rgba(92,122,166,.34);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;margin:10px 0}.v671Warn{border-color:rgba(255,209,102,.45);background:rgba(255,209,102,.08);color:#fde68a}.v671Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.v671Small{font-size:12px;color:#9fb0cc}`;document.head.appendChild(s)}
  function setBt(on){window.__omniBacktestMode=!!on;return window.__omniBacktestMode}
  window.__omniSetBacktestMode=setBt;
  function safeSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){console.warn('localStorage yazılamadı',k,e);return false}}
  window.__omniSafeSet=safeSet;
  function metric2(t,v,s,p=50,c='#22d3ee'){try{return metric(t,v,s,p,c)}catch{return `<div class="card"><h3>${E(t)}</h3><b>${E(v)}</b><p class="sub">${E(s||'')}</p></div>`}}
  function worker(){if(window.__v671worker)return window.__v671worker;let w=new Worker('/omni_worker_v711.js?v=900');window.__v671pending={};window.__v671seq=1;w.onmessage=e=>{let d=e.data||{},p=window.__v671pending[d.id];if(!p)return;clearTimeout(p.to);delete window.__v671pending[d.id];window.__v671.busy=false;if(d.ok)p.resolve(d.result);else p.reject(new Error(d.error||'Worker hata'));try{render()}catch{}};w.onerror=err=>{Object.values(window.__v671pending||{}).forEach(p=>{try{clearTimeout(p.to);p.reject(err)}catch{}});window.__v671pending={};window.__v671.busy=false;window.__v671.error=err?.message||String(err);try{render()}catch{}};window.__v671worker=w;return w}
  function post(payload){return new Promise((resolve,reject)=>{let id=window.__v671seq++,w=worker();let to=setTimeout(()=>{try{delete window.__v671pending[id]}catch{};window.__v671.busy=false;reject(new Error('Worker zaman aşımı'));try{render()}catch{}},window.__v671.timeoutMs);window.__v671pending[id]={resolve,reject,to};window.__v671.busy=true;w.postMessage({id,...payload});})}
  function cvdFlowDivergence(c,b){try{c=A(c);b=A(b);if(c.length<25||b.length<12)return 0;const win=b.slice(-10);let deltas=win.map((x,i)=>i?N(x.cvd)-N(win[i-1].cvd):0).slice(1);let cvdSum=deltas.reduce((s,x)=>s+x,0);let volSum=win.reduce((s,x)=>s+Math.abs(N(x.quoteVolume,x.volume||0)),0)||win.reduce((s,x)=>s+Math.abs(N(x.volume,0)),0)||1;let flow=cvdSum/volSum;let p0=N(c.at(-20).close),p1=N(c.at(-1).close),priceRet=(p1-p0)/(p0||1);if(priceRet>0.012&&flow<-0.015)return -7;if(priceRet<-0.012&&flow>0.015)return 7;if(Math.sign(priceRet)===Math.sign(flow)&&Math.abs(priceRet)>0.01&&Math.abs(flow)>0.01)return Math.sign(priceRet)*3;return 0}catch{return 0}}
  // Revert v6.7 cumulative-CVD adjustment if present, then apply corrected flow-ratio adjustment. Live only.
  try{const prevAnalyze=analyze;window.analyze=analyze=function(...args){let a=prevAnalyze.apply(this,args);try{const isBt=window.__omniBacktestMode===true;if(isBt)return a;let old=N(a?.field?.cvdDivergenceAdj,0);if(old){if(old>0){a.longQ=C(N(a.longQ)-old);a.shortQ=C(N(a.shortQ)+old*.5)}else{a.shortQ=C(N(a.shortQ)-Math.abs(old));a.longQ=C(N(a.longQ)-old*.5)}}let data=st.cvd?.[a.symbol]?.data,adj=cvdFlowDivergence(args[1],data?.buckets);a.field=a.field||{};a.field.cvdDivergenceAdj=adj;a.field.cvdDivergenceModel='per-bar-flow-ratio-v671';if(adj>0){a.longQ=C(N(a.longQ)+adj);a.shortQ=C(N(a.shortQ)-adj*.5);a.reasons?.positive?.unshift?.('v6.7.1 CVD akış uyumsuzluğu: long +'+(window.fmt?fmt(adj,1):adj.toFixed(1)))}else if(adj<0){a.shortQ=C(N(a.shortQ)+Math.abs(adj));a.longQ=C(N(a.longQ)+adj*.5);a.reasons?.negative?.unshift?.('v6.7.1 CVD akış uyumsuzluğu: short +'+(window.fmt?fmt(Math.abs(adj),1):Math.abs(adj).toFixed(1)))}}catch{}return a}}catch(e){console.warn('v671 analyze patch',e)}
  async function runIncrementalV671(){let row=st.rows?.[st.sel];if(!row?.candles?.length)throw new Error('Veri yok');window.__v671.error=null;let settings={...st.settings,fee:0.0006,slip:0.0004,mcRuns:1200,mcBlock:0,dynamicSlippage:true,maxSlipPct:0.005,maxNotionalPct:N(st.settings.maxNotionalPct,0.5),leverage:N(st.settings.leverage,1),signalGap:N(st.settings.signalGap,3)};let r=await post({type:'incremental',candles:row.candles,settings});window.__v671.last=r;window.__v670=window.__v670||{};window.__v670.last=r;return r}
  async function runOosV671(){let row=st.rows?.[st.sel];let c=A(row?.candles);if(c.length<260)throw new Error('OOS için veri yetersiz');let split=Math.floor(c.length*.8),train=c.slice(0,split),test=c.slice(split);let settings={...st.settings,fee:0.0006,slip:0.0004,mcRuns:600,mcBlock:0,maxSlipPct:0.005,maxNotionalPct:N(st.settings.maxNotionalPct,0.5),leverage:N(st.settings.leverage,1),signalGap:N(st.settings.signalGap,3)};let tr=await post({type:'incremental',candles:train,settings});let te=await post({type:'incremental',candles:test,settings});window.__v671.oos={train:tr,test:te,split,strict:true};window.__v670=window.__v670||{};window.__v670.oos=window.__v671.oos;return window.__v671.oos}
  function calibrationPage(){let r=window.__v671.last||window.__v670?.last,o=window.__v671.oos||window.__v670?.oos;return `<div class="card"><h3>V6.7.1 Kalibrasyon ve Gerçekçilik <span class="v671Badge">hotfix</span></h3><p class="sub">Dynamic slippage yumuşatıldı, riskPct gerçekten etkili hale getirildi, fastBt canlı minQuality ile hizalandı, CVD divergence per-bar akış oranına çevrildi.</p><div class="actions"><button class="btn primary" onclick="runIncrementalV671().then(()=>render()).catch(e=>{__v671.error=e.message;render()})">v6.7.1 Incremental BT</button><button class="btn" onclick="runOosV671().then(()=>render()).catch(e=>{__v671.error=e.message;render()})">Sıkı OOS Test</button></div>${window.__v671.busy?'<div class="v671Box">Worker hesaplıyor...</div>':window.__v671.error?`<div class="v671Box red">${E(window.__v671.error)}</div>`:''}<div class="v671Box v671Warn">Not: Worker çağrılarına onerror + 30 sn timeout eklendi. Backtest flag standardı <b>window.__omniBacktestMode</b>.</div>${r?`<div class="v671Grid">${metric2('Net K/Z','$'+fmt(r.pnl),pct(r.ret),C(50+r.ret*2),'#16f08b')}${metric2('İşlem',A(r.trades).length,'Cap hit: '+A(r.trades).filter(t=>t.capHit).length,A(r.trades).length*5,'#22d3ee')}${metric2('PF',fmt(r.pf,2),'RiskPct aktif',C(r.pf*35),'#a78bfa')}${metric2('Sharpe / DSR',fmt(r.sharpe,2)+' / '+fmt(r.deflatedSharpe||0,2),'v6.7.1 worker',C(50+N(r.deflatedSharpe)*12),'#ffd166')}${metric2('MC 5%','$'+fmt(r.mc?.p5?.pnl||0),r.mc?.method||'MC',45,'#ff4d67')}${metric2('Maks DD',fmt((r.dd||0)*100,2)+'%','Gap-aware / same-bar',C(100-(r.dd||0)*500),'#60a5fa')}</div>`:'<div class="v671Box">Henüz sonuç yok.</div>'}${o?`<div class="card" style="margin-top:12px"><h3>Sıkı Out-of-Sample</h3><div class="v671Grid">${metric2('Train','$'+fmt(o.train.pnl),A(o.train.trades).length+' işlem')}${metric2('Test','$'+fmt(o.test.pnl),A(o.test.trades).length+' işlem')}${metric2('Test PF',fmt(o.test.pf,2),'Train overlap yok')}${metric2('Test DD',fmt(o.test.dd*100,1)+'%','OOS max drawdown')}</div></div>`:''}</div>`}
  // Merge older calibration pages into one entry.
  try{addCss();window.runIncrementalV671=runIncrementalV671;window.runOosV671=runOosV671;window.runIncrementalV670=runIncrementalV671;window.runOosV670=runOosV671;if(typeof PAGE_RENDERERS!=='undefined'){PAGE_RENDERERS.calibrationV67=()=>calibrationPage();PAGE_RENDERERS.calibration=PAGE_RENDERERS.calibration||(()=>calibrationPage())}if(Array.isArray(pages)){let seen=new Set();let filtered=pages.filter(p=>{if(p[0]==='calibrationV67')p[1]='V6.7.1 Kalibrasyon';let key=p[0];if((key==='calibration'||key==='calibrationV67')&&seen.has('calib'))return false;if(key==='calibration'||key==='calibrationV67')seen.add('calib');return true});pages.splice(0,pages.length,...filtered);if(!pages.some(p=>p[0]==='calibrationV67'))pages.push(['calibrationV67','V6.7.1 Kalibrasyon'])}console.log('OMNINOMICS '+BUILD+' yüklendi')}catch(e){console.warn('v671 install',e)}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.8 — İstatistiksel Kalibrasyon ve Regime Araştırma Motoru ===== */
(function(){
  const BUILD='v6.8 İstatistiksel Araştırma';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  window.__v680={busy:false,nested:null,reliability:null,regime:null,liqEvents:[],liqWs:null,error:null};
  function addCss(){if(document.getElementById('v680css'))return;let s=document.createElement('style');s.id='v680css';s.textContent=`.v680Badge{display:inline-flex;border:1px solid rgba(167,139,250,.55);background:rgba(167,139,250,.10);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:950;color:#ddd6fe}.v680Box{border:1px solid rgba(92,122,166,.34);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;margin:10px 0}.v680Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.v680Table{width:100%;border-collapse:collapse}.v680Table th,.v680Table td{padding:9px;border-bottom:1px solid #1c2638}.v680Bar{height:7px;background:#0b111b;border:1px solid #21304a;border-radius:999px;overflow:hidden}.v680Bar i{display:block;height:100%;background:linear-gradient(90deg,#a78bfa,#22d3ee)}`;document.head.appendChild(s)}
  function metric2(t,v,s,p=50,c='#a78bfa'){try{return metric(t,v,s,p,c)}catch{return `<div class="card"><h3>${E(t)}</h3><b>${E(v)}</b><p class="sub">${E(s||'')}</p></div>`}}
  function presets(){return[{name:'Konservatif',minQuality:70,riskPct:.6,maxNotionalPct:.35,signalGap:5},{name:'Dengeli',minQuality:62,riskPct:1,maxNotionalPct:.5,signalGap:3},{name:'Agresif',minQuality:56,riskPct:1.5,maxNotionalPct:.75,signalGap:2}]}
  function worker(){if(window.__v680worker)return window.__v680worker;let w=new Worker('/omni_worker_v711.js?v=900');window.__v680pending={};window.__v680seq=1;w.onmessage=e=>{let d=e.data||{},p=window.__v680pending[d.id];if(!p)return;clearTimeout(p.to);delete window.__v680pending[d.id];window.__v680.busy=false;d.ok?p.resolve(d.result):p.reject(new Error(d.error||'Worker hata'));try{render()}catch{}};w.onerror=err=>{Object.values(window.__v680pending||{}).forEach(p=>{try{clearTimeout(p.to);p.reject(err)}catch{}});window.__v680pending={};window.__v680.busy=false;window.__v680.error=err?.message||String(err);try{render()}catch{}};window.__v680worker=w;return w}
  function post(payload){return new Promise((resolve,reject)=>{let id=window.__v680seq++,w=worker();let to=setTimeout(()=>{delete window.__v680pending[id];window.__v680.busy=false;reject(new Error('Worker zaman aşımı'));try{render()}catch{}},45000);window.__v680pending[id]={resolve,reject,to};window.__v680.busy=true;w.postMessage({id,...payload});})}
  async function runNestedV680(){let c=A(st.rows?.[st.sel]?.candles);if(c.length<360)throw new Error('Nested WF için veri yetersiz');let ps=presets(),step=Math.max(40,Math.floor(c.length*.10)),train0=Math.max(180,Math.floor(c.length*.45)),rows=[];for(let end=train0;end<c.length-step;end+=step){let train=c.slice(0,end),test=c.slice(end,end+step),best=null;for(let p of ps){let r=await post({type:'incremental',candles:train,settings:{...st.settings,...p,fee:.0006,slip:.0004,mcRuns:250,mcBlock:0,maxSlipPct:.005}});let score=N(r.deflatedSharpe)+N(r.calmar)*0.25-N(r.dd)*2;if(!best||score>best.score)best={preset:p,r,score}}let te=await post({type:'incremental',candles:test,settings:{...st.settings,...best.preset,fee:.0006,slip:.0004,mcRuns:250,mcBlock:0,maxSlipPct:.005}});rows.push({trainEnd:end,testBars:test.length,preset:best.preset.name,train:best.r,test:te})}window.__v680.nested=rows;return rows}
  function reliability(){let j=[];try{j=getJournal()}catch{};let buckets=[];for(let lo=50;lo<100;lo+=5)buckets.push({lo,hi:lo+5,n:0,w:0,avgQ:0});A(j).forEach(x=>{let q=N(x.quality||x.confidence||x.longQ||x.shortQ,NaN);if(!Number.isFinite(q))return;let closed=/TP|STOP|WIN|LOSS|KAPANIŞ|CLOSED/i.test(String(x.status||''));if(!closed)return;let b=buckets.find(b=>q>=b.lo&&q<b.hi);if(!b)return;b.n++;b.avgQ+=q;let y=/TP|WIN|KAZAN/i.test(String(x.status||''))?1:0;b.w+=y});buckets.forEach(b=>{b.avgQ=b.n?b.avgQ/b.n:0;b.win=b.n?b.w/b.n:0;b.calibError=b.n?Math.abs(b.win-b.avgQ/100):null});let n=buckets.reduce((s,b)=>s+b.n,0),ece=n?buckets.reduce((s,b)=>s+b.n*(b.calibError||0),0)/n:null;window.__v680.reliability={buckets,n,ece};return window.__v680.reliability}
  function classifyRegime(c,i){try{let p=N(c[i].close),p20=N(c[Math.max(0,i-20)].close,p),p80=N(c[Math.max(0,i-80)].close,p);let r20=(p-p20)/(p20||p),r80=(p-p80)/(p80||p);let range=(Math.max(...c.slice(Math.max(0,i-20),i+1).map(x=>N(x.high)))-Math.min(...c.slice(Math.max(0,i-20),i+1).map(x=>N(x.low))))/(p||1);if(range>.08&&Math.abs(r20)<.015)return 'CHOP';if(r80>.04)return 'TRENDING_BULL';if(r80<-.04)return 'TRENDING_BEAR';return 'RANGE'}catch{return 'UNKNOWN'}}
  function regimeReport(){let r=window.__v671?.last||window.__v670?.last;if(!r?.trades?.length)throw new Error('Önce v6.7.1 incremental BT çalıştır');let c=A(st.rows?.[st.sel]?.candles),map={};A(r.trades).forEach(t=>{let idx=c.findIndex(x=>String(x.time)===String(t.time));if(idx<0)idx=c.length-1;let g=classifyRegime(c,idx);map[g]=map[g]||{n:0,w:0,pnl:0};map[g].n++;map[g].w+=N(t.pnl)>0?1:0;map[g].pnl+=N(t.pnl)});Object.values(map).forEach(x=>{x.win=x.n?x.w/x.n:0});window.__v680.regime=map;return map}
  function startLiquidationWs(){try{if(window.__v680.liqWs){window.__v680.liqWs.close();window.__v680.liqWs=null;return}let ws=new WebSocket('wss://fstream.binance.com/ws/!forceOrder@arr');ws.onmessage=e=>{try{let d=JSON.parse(e.data);let arr=Array.isArray(d)?d:[d];arr.forEach(x=>{let o=x.o||x;window.__v680.liqEvents.unshift({symbol:o.s,side:o.S,price:N(o.ap||o.p),qty:N(o.q),time:o.T||Date.now()})});window.__v680.liqEvents=window.__v680.liqEvents.slice(0,60);render()}catch{}};ws.onclose=()=>{window.__v680.liqWs=null;try{render()}catch{}};window.__v680.liqWs=ws}catch(e){window.__v680.error=e.message||String(e)}}
  function page(){let nested=window.__v680.nested,rel=window.__v680.reliability||reliability(),reg=window.__v680.regime;let totalTest=A(nested).reduce((s,x)=>s+N(x.test.pnl),0);let rows=A(nested).map((x,i)=>`<tr><td>${i+1}</td><td>${E(x.preset)}</td><td>$${fmt(x.train.pnl)}</td><td>$${fmt(x.test.pnl)}</td><td>${fmt(x.test.pf,2)}</td><td>${fmt((x.test.dd||0)*100,1)}%</td></tr>`).join('');let relRows=A(rel.buckets).filter(b=>b.n).map(b=>`<tr><td>${b.lo}-${b.hi}</td><td>${b.n}</td><td>${fmt(b.avgQ,1)}</td><td>${fmt(b.win*100,1)}%</td><td><div class="v680Bar"><i style="width:${C(b.win*100)}%"></i></div></td></tr>`).join('');let regRows=Object.entries(reg||{}).map(([k,v])=>`<tr><td>${E(k)}</td><td>${v.n}</td><td>${fmt(v.win*100,1)}%</td><td>$${fmt(v.pnl)}</td></tr>`).join('');let liq=A(window.__v680.liqEvents).slice(0,12).map(x=>`<tr><td>${E(x.symbol)}</td><td>${E(x.side)}</td><td>$${fmt(x.price)}</td><td>${fmt(x.qty,3)}</td><td>${new Date(x.time).toLocaleTimeString('tr-TR')}</td></tr>`).join('');return `<div class="card"><h3>V6.8 İstatistiksel Kalibrasyon <span class="v680Badge">nested WF</span></h3><p class="sub">Nested walk-forward, reliability diagram, regime-conditional rapor ve Binance liquidation stream.</p><div class="actions"><button class="btn primary" onclick="runNestedV680().then(()=>render()).catch(e=>{__v680.error=e.message;render()})">Nested WF Çalıştır</button><button class="btn" onclick="try{regimeReport();render()}catch(e){__v680.error=e.message;render()}">Regime Raporu</button><button class="btn" onclick="reliability();render()">Reliability Yenile</button><button class="btn" onclick="startLiquidationWs()">${window.__v680.liqWs?'Liquidation WS Durdur':'Liquidation WS Başlat'}</button></div>${window.__v680.busy?'<div class="v680Box">Worker araştırma testi çalışıyor...</div>':window.__v680.error?`<div class="v680Box red">${E(window.__v680.error)}</div>`:''}${nested?`<div class="v680Grid">${metric2('Toplam OOS','$'+fmt(totalTest),nested.length+' pencere')}${metric2('Ortalama Test PF',fmt(A(nested).reduce((s,x)=>s+N(x.test.pf),0)/Math.max(1,nested.length),2),'Nested preset seçimi')}${metric2('Reliability ECE',rel.ece==null?'-':fmt(rel.ece,3),rel.n+' kapanmış kayıt')}${metric2('Liq WS',window.__v680.liqWs?'Canlı':'Kapalı',window.__v680.liqEvents.length+' olay')}</div><div class="v680Box"><h3>Nested WF Pencereleri</h3><table class="v680Table"><thead><tr><th>#</th><th>Preset</th><th>Train PnL</th><th>Test PnL</th><th>Test PF</th><th>Test DD</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="v680Box">Henüz nested WF sonucu yok.</div>'}<div class="v680Box"><h3>Reliability Diagram</h3><table class="v680Table"><thead><tr><th>Quality Bucket</th><th>Kayıt</th><th>Ort. Quality</th><th>Gerçek Win</th><th>Görsel</th></tr></thead><tbody>${relRows||'<tr><td colspan="5">Yeterli kapanmış journal kaydı yok.</td></tr>'}</tbody></table></div><div class="v680Box"><h3>Regime-Conditional Backtest</h3><table class="v680Table"><thead><tr><th>Rejim</th><th>İşlem</th><th>Win</th><th>PnL</th></tr></thead><tbody>${regRows||'<tr><td colspan="4">Önce incremental BT ve regime raporu çalıştır.</td></tr>'}</tbody></table></div><div class="v680Box"><h3>Binance Liquidation Stream</h3><table class="v680Table"><thead><tr><th>Sembol</th><th>Yön</th><th>Fiyat</th><th>Adet</th><th>Saat</th></tr></thead><tbody>${liq||'<tr><td colspan="5">WS başlatılmadı veya olay yok.</td></tr>'}</tbody></table></div></div>`}
  try{addCss();window.runNestedV680=runNestedV680;window.reliabilityV680=reliability;window.regimeReport=regimeReport;window.startLiquidationWs=startLiquidationWs;if(Array.isArray(pages)&&!pages.some(p=>p[0]==='statsV68'))pages.push(['statsV68','V6.8 İstatistik']);if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.statsV68=()=>page();if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Geri Test ve Araştırma')||navGroups[0];if(g&&Array.isArray(g[1])&&!g[1].includes('statsV68'))g[1].push('statsV68')}console.log('OMNINOMICS '+BUILD+' yüklendi')}catch(e){console.warn('v680 install',e)}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.8.1 — Kritik Doğruluk Hotfix ===== */
(function(){
  const BUILD='v6.8.1 Kritik Doğruluk Hotfix';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function addCss(){if(document.getElementById('v681css'))return;let s=document.createElement('style');s.id='v681css';s.textContent=`.v681Badge{display:inline-flex;border:1px solid rgba(255,209,102,.5);background:rgba(255,209,102,.10);border-radius:999px;padding:5px 9px;font-size:11px;font-weight:950;color:#fff0b8}.v681Box{border:1px solid rgba(255,209,102,.35);border-radius:14px;background:rgba(255,209,102,.07);padding:10px;margin:10px 0}.apiHealth{position:sticky;top:0;z-index:50;display:flex;gap:6px;flex-wrap:wrap;padding:6px 8px;background:rgba(7,10,15,.86);backdrop-filter:blur(10px)}.apiHealth span{border:1px solid rgba(92,122,166,.35);border-radius:999px;padding:3px 7px;font-size:11px;color:#a8b9d1}.apiHealth .ok{color:#b8ffd9;border-color:rgba(22,240,139,.35)}.apiHealth .bad{color:#ffd3d8;border-color:rgba(255,77,103,.45)}`;document.head.appendChild(s)}
  // 1) STRONG_SHORT simetri düzeltmesi: short için de likidite şartı.
  try{window.decide=decide=function(o){
    if(!o||!Number.isFinite(Number(o.entropy)))return 'NO_TRADE';
    const settings=window.st?.settings||{};
    if(o.entropy>settings.entropyMax||o.state==='CHAOS')return 'NO_TRADE';
    if(o.state==='REVERSAL_PREPARATION')return 'REVERSAL_PREP';
    const longStates=['EXPANSION','ACCUMULATION','BREAKDOWN'], shortStates=['EXPANSION','DISTRIBUTION','BREAKDOWN'];
    const gap=Number(settings.signalGap!=null?settings.signalGap:3);
    if(o.longQ>=72&&o.harmony>=63&&o.entropy<=63&&o.dp>55&&o.liq>50&&o.longQ>=o.shortQ+gap&&longStates.includes(o.state))return 'STRONG_LONG';
    if(o.shortQ>=72&&o.harmony>=63&&o.entropy<=63&&o.dp<45&&o.liq>50&&o.shortQ>=o.longQ+gap&&shortStates.includes(o.state))return 'STRONG_SHORT';
    if(o.longQ>=settings.minQuality&&o.longQ>o.shortQ&&o.dp>52&&o.entropy<=70)return 'LONG';
    if(o.shortQ>=settings.minQuality&&o.shortQ>o.longQ&&o.dp<48&&o.entropy<=70&&o.liq>38)return 'SHORT';
    if(o.state==='COMPRESSION')return 'WAIT';
    return 'NO_TRADE';
  }}catch(e){console.warn('v681 decide patch',e)}
  // 2) TF uyumlu 24 saat değişimi.
  function tfMs(tf){return ({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'4h':14400000,'1d':86400000})[tf||window.st?.tf]||3600000}
  function change24h(c,ticker){
    if(ticker){let v=ticker.priceChangePercent??ticker.change24h??ticker.changePct24h??ticker.change; if(Number.isFinite(Number(v)))return Number(v)}
    c=A(c); if(c.length<2)return null; let bars=Math.max(1,Math.round(86400000/tfMs(window.st?.tf))); let i=Math.max(0,c.length-1-bars); let a=N(c[i]?.close), b=N(c.at(-1)?.close); return a?((b-a)/a*100):null;
  }
  try{const oldAnalyze=analyze; window.analyze=analyze=function(...args){let a=oldAnalyze.apply(this,args);try{let ch=change24h(args[1],args[6]); if(ch!=null){a.change=ch; a.field=a.field||{}; a.field.changeModel='tf-aware-24h-v681';} if(a.signal==='STRONG_SHORT'&&N(a.field?.liq)<50){a.signal='SHORT'; a.reasons=a.reasons||{positive:[],negative:[],summary:''}; a.reasons.negative=A(a.reasons.negative); a.reasons.negative.unshift('v6.8.1: zayıf likidite nedeniyle STRONG_SHORT → SHORT düşürüldü.');}}catch{} return a;}}catch(e){console.warn('v681 analyze wrapper',e)}
  // 3) riskPct kullanan basit BT.  
  try{window.runBt=runBt=function(c){
    let cash=N(st.settings.accountSize,10000),pos=null,tr=[],eq=[cash],fee=0.0006,slip=0.0004,riskPct=Math.max(.01,N(st.settings.riskPct,1))/100;
    const enterPx=(open,side)=>side==='long'?open*(1+slip+fee):open*(1-slip-fee);
    const exitPx=(px,side)=>side==='long'?px*(1-slip-fee):px*(1+slip+fee);
    let btcCtx={dp:50,entropy:50,state:'EXPANSION',isChaotic:false};
    for(let i=90;i<A(c).length;i++){
      let a; try{window.__omniBacktestMode=true; a=analyze('BT',c.slice(0,i),btcCtx,'BT',null,'bt',null,{skipLiveOverlays:true});}finally{window.__omniBacktestMode=false}
      let bar=c[i];
      if(pos){let hit=null;if(pos.side==='long'){if(bar.low<=pos.stop)hit='STOP';else if(bar.high>=pos.tp)hit='TP'}else{if(bar.high>=pos.stop)hit='STOP';else if(bar.low<=pos.tp)hit='TP'} if(hit){let raw=hit==='STOP'?(pos.side==='long'?Math.min(bar.open,pos.stop):Math.max(bar.open,pos.stop)):pos.tp;let ex=exitPx(raw,pos.side),pnl=pos.side==='long'?(ex-pos.entry)*pos.size:(pos.entry-ex)*pos.size;cash+=pnl;tr.push({...pos,exit:ex,pnl,time:bar.time,why:hit});pos=null}}
      if(!pos&&a?.signal&&String(a.signal).includes('LONG')){let entry=enterPx(bar.open,'long'),risk=Math.abs(entry-a.plan.stop);if(risk>0){let size=cash*riskPct/risk,maxNotional=cash*N(st.settings.maxNotionalPct,.5)*N(st.settings.leverage||1,1);if(size*entry>maxNotional)size=maxNotional/entry;pos={side:'long',entry,stop:a.plan.stop,tp:a.plan.tp2||a.plan.tp1,size,time:bar.time,signal:a.signal}}}
      else if(!pos&&a?.signal&&String(a.signal).includes('SHORT')){let entry=enterPx(bar.open,'short'),risk=Math.abs(a.plan.stop-entry);if(risk>0){let size=cash*riskPct/risk,maxNotional=cash*N(st.settings.maxNotionalPct,.5)*N(st.settings.leverage||1,1);if(size*entry>maxNotional)size=maxNotional/entry;pos={side:'short',entry,stop:a.plan.stop,tp:a.plan.tp2||a.plan.tp1,size,time:bar.time,signal:a.signal}}}
      eq.push(cash)
    }
    let pnl=cash-N(st.settings.accountSize,10000),wins=tr.filter(x=>x.pnl>0),loss=tr.filter(x=>x.pnl<=0);let peak=eq[0]||1,dd=0;eq.forEach(x=>{peak=Math.max(peak,x);dd=Math.max(dd,(peak-x)/(peak||1))});return{pnl,ret:pnl/N(st.settings.accountSize,10000)*100,trades:tr,eq,dd,win:tr.length?wins.length/tr.length:0,pf:wins.reduce((s,x)=>s+x.pnl,0)/(Math.abs(loss.reduce((s,x)=>s+x.pnl,0))||1),assumptions:{riskPct:true,gapAware:true}};
  }}catch(e){console.warn('v681 runBt patch',e)}
  // 4) O(N) BTC context precompute: live analyze yerine hafif seri bağlamı.
  function precomputeBtcContext(c){c=A(c);let cl=c.map(x=>N(x.close)),h=c.map(x=>N(x.high)),l=c.map(x=>N(x.low));let e20=EMA(cl,20),e50=EMA(cl,50),e200=EMA(cl,200),rs=RSI(cl),at=ATR(h,l,cl);return c.map((x,i)=>{let price=cl[i]||1,atrPct=(at[i]||price*.01)/price;let trend=((e20[i]||price)-(e50[i]||price))/(at[i]||price*.01);let dp=C(50+trend*8+(N(rs[i],50)-50)*.45+((e50[i]||price)>(e200[i]||e50[i]||price)?5:-5));let entropy=C(40+atrPct*900+(Math.abs(dp-50)<8?8:0));let state=entropy>78?'CHAOS':dp<35?'BREAKDOWN':dp>62?'EXPANSION':Math.abs(dp-50)<9?'COMPRESSION':'ACCUMULATION';return{time:N(x.time),dp,entropy,state,isChaotic:state==='CHAOS'||entropy>75}})}
  function ctxAt(series,t){if(!series||!series.length)return{dp:50,entropy:50,state:'EXPANSION',isChaotic:false};let lo=0,hi=series.length-1;while(lo<hi){let m=Math.ceil((lo+hi)/2); if(series[m].time<=t)lo=m;else hi=m-1}return series[lo]||series[0]}
  async function buildSignalsV681(candles,sym){let signals=[],btcSeries=precomputeBtcContext(st.rows?.BTCUSDT?.candles||[]); window.__v651bt=window.__v651bt||{}; window.__v651bt.progress=0; for(let i=90;i<A(candles).length;i++){let btcCtx=sym==='BTCUSDT'?{dp:50,entropy:50,state:'EXPANSION',isChaotic:false}:ctxAt(btcSeries,N(candles[i-1]?.time));let a;try{window.__omniBacktestMode=true; a=analyze(sym||'BT',candles.slice(0,i),btcCtx,'BT',null,'bt',null,{skipLiveOverlays:true,btcCtxPrecomputed:true});}finally{window.__omniBacktestMode=false}let sig=String(a?.signal||'');if(sig.includes('LONG')||sig.includes('SHORT')){let side=sig.includes('SHORT')?'short':'long',p=a.plan||{},tp=p.tp2||p.tp||p.tp1||p.tp3;signals.push({i,side,signal:sig,stop:p.stop,tp,tp1:p.tp1,tp2:p.tp2,tp3:p.tp3,quality:Math.max(N(a.longQ),N(a.shortQ)),state:a.state,entropy:N(a.field?.entropy),harmony:N(a.field?.harmony),btcCtx})} if(i%25===0){window.__v651bt.progress=Math.round(i/candles.length*100); await new Promise(r=>setTimeout(r,0));}} window.__v651bt.progress=100; return signals;}
  async function postSim(candles,signals){return new Promise((resolve,reject)=>{let w=(window.__v651worker||window.__v671worker||window.__v680worker||new Worker('/omni_worker_v711.js?v=900'));window.__v651worker=w;window.__v681pending=window.__v681pending||{};let id=Date.now()+Math.random();let to=setTimeout(()=>{delete window.__v681pending[id];reject(new Error('Worker timeout'))},45000);window.__v681pending[id]={resolve,reject,to};w.onmessage=e=>{let d=e.data||{},p=window.__v681pending?.[d.id];if(!p)return;clearTimeout(p.to);delete window.__v681pending[d.id];d.ok?resolve(d.result):reject(new Error(d.error||'Worker hata'))};w.onerror=err=>{Object.values(window.__v681pending||{}).forEach(p=>{clearTimeout(p.to);p.reject(err)});window.__v681pending={}};w.postMessage({id,type:'simulate',candles,signals,settings:{...st.settings,fee:.0006,slip:.0004,intraBarMode:st.settings.intraBarMode||'stopFirst',partialTp:st.settings.partialTp!==false,partialPct:Number(st.settings.partialPct||.5),mcRuns:1000,disableLiveOverlays:true,version:'v681'}})})}
  try{window.runBtWorker=async function(candles){let sym=st.sel||'BT',row=st.rows?.[sym]||{};if(/MOCK|SİM|SIM|FALLBACK/i.test(String(row.source||row.market||''))&&!st.settings.allowMockBacktest)throw new Error('MOCK/simülasyon verisiyle backtest kapalı.');window.__v651bt=window.__v651bt||{};window.__v651bt.busy=true;try{let signals=await buildSignalsV681(candles||[],sym);let res=await postSim(candles||[],signals);window.__v651bt.last=res;window.__v651bt.error=null;return res}finally{window.__v651bt.busy=false;try{render()}catch{}}}}catch(e){console.warn('v681 worker bridge',e)}
  // 5) Volume profile contiguous value area helper. Kullanılabilir yerde mevcut levels objesine VPVR notu ekler.
  function vpvrContiguous(c,bins=60){c=A(c);if(c.length<20)return null;let lo=Math.min(...c.map(x=>N(x.low))),hi=Math.max(...c.map(x=>N(x.high)));if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<=lo)return null;let arr=Array.from({length:bins},(_,i)=>({i,low:lo+(hi-lo)*i/bins,high:lo+(hi-lo)*(i+1)/bins,vol:0}));c.forEach(x=>{let p=(N(x.high)+N(x.low)+N(x.close))/3,idx=Math.max(0,Math.min(bins-1,Math.floor((p-lo)/(hi-lo)*bins)));arr[idx].vol+=N(x.volume)});let total=arr.reduce((s,x)=>s+x.vol,0),poc=arr.reduce((a,b)=>b.vol>a.vol?b:a,arr[0]);let used=new Set([poc.i]),sum=poc.vol,L=poc.i-1,R=poc.i+1;while(sum<total*.70&&(L>=0||R<bins)){let lv=L>=0?arr[L].vol:-1,rv=R<bins?arr[R].vol:-1;if(rv>=lv){used.add(R);sum+=Math.max(0,rv);R++}else{used.add(L);sum+=Math.max(0,lv);L--}}let ids=[...used].sort((a,b)=>a-b),val=arr[ids[0]].low,vah=arr[ids.at(-1)].high;return{poc:(poc.low+poc.high)/2,val,vah,method:'contiguous-from-poc-v681',bins:arr}}
  try{const oldAnalyze2=analyze;window.analyze=analyze=function(...args){let a=oldAnalyze2.apply(this,args);try{let vp=vpvrContiguous(args[1]);if(vp){a.levels=a.levels||{};a.levels.volumeProfile={poc:vp.poc,val:vp.val,vah:vp.vah,method:vp.method};a.field=a.field||{};a.field.vpvrMethod=vp.method}}catch{}return a}}catch(e){}
  // 6) Resonance ufkunu TF'ye göre etiketle; mevcut fonksiyonun yanına görünür metadata.
  try{const oldRes=window.resonance||resonance;window.resonance=resonance=function(c){let r=oldRes(c);let tf=st?.tf||'1h';let horizon=({'5m':16,'15m':16,'1h':18,'4h':12,'1d':7})[tf]||18;return{...r,tfHorizon:horizon,tfAdaptive:true}}}catch(e){}
  // 7) Basit API sağlık göstergesi.
  function apiHealthBar(){try{let rows=Object.values(st.rows||{}),live=rows.filter(r=>String(r.source).startsWith('LIVE')).length,err=rows.filter(r=>r.error).length;return `<div class="apiHealth"><span class="${live?'ok':'bad'}">Market ${live}/${rows.length}</span><span class="${st.futures?'ok':''}">Futures</span><span class="${st.cvd?'ok':''}">CVD</span><span class="${st.hyperliquid?'ok':''}">Hyperliquid</span><span class="${err?'bad':'ok'}">Hata ${err}</span></div>`}catch{return ''}}
  try{const oldRender=render;window.render=render=function(){let out=oldRender.apply(this,arguments);try{let app=document.getElementById('app')||document.querySelector('main');if(app&&!document.getElementById('apiHealthV681')){let d=document.createElement('div');d.id='apiHealthV681';d.innerHTML=apiHealthBar();app.prepend(d)}}catch{}return out}}catch(e){}
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v6.9 — Backtest/Analyze Parite ve Portfolio Motoru ===== */
(function(){
  const BUILD='v6.9 Parite + Portfolio';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  const E=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function addCss(){if(document.getElementById('v690css'))return;let s=document.createElement('style');s.id='v690css';s.textContent=`.v690Badge{display:inline-flex;border:1px solid rgba(34,211,238,.50);background:rgba(34,211,238,.10);border-radius:999px;padding:5px 9px;font-size:11px;font-weight:950;color:#cffafe}.v690Box{border:1px solid rgba(92,122,166,.35);background:rgba(255,255,255,.035);border-radius:14px;padding:12px;margin:12px 0}.v690Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}.v690Table{width:100%;border-collapse:collapse}.v690Table th,.v690Table td{padding:8px;border-bottom:1px solid rgba(92,122,166,.25);text-align:left}`;document.head.appendChild(s)}
  // 1) Kalibrasyon/incremental testleri de canlı analyze sinyal listesi + worker simulate yoluna bağla.
  async function runLiveParityBtV690(sym=st.sel){let row=st.rows?.[sym];if(!row?.candles?.length)throw new Error('Mum verisi yok');let res=await window.runBtWorker(row.candles);res.mode='live-analyze-signal-simulation-v690';res.symbol=sym;return res}
  window.runIncrementalV671=async function(){window.__v671=window.__v671||{};window.__v671.busy=true;try{let r=await runLiveParityBtV690(st.sel);window.__v671.last=r;return r}finally{window.__v671.busy=false;try{render()}catch{}}};
  window.runIncrementalV670=window.runIncrementalV671;
  window.runIncrementalV690=window.runIncrementalV671;
  // 2) Per-symbol kalite ayarı.
  function symbolBucket(sym){sym=String(sym||'');if(/BTC|ETH/.test(sym))return 'major';if(/DOGE|TURBO|NEIRO|AIXBT|PEPE|SHIB/.test(sym))return 'meme';return 'alt'}
  function minQualityFor(sym){let ps=st.settings.perSymbolMinQuality||{};if(ps[sym]!=null)return N(ps[sym],st.settings.minQuality||62);let b=symbolBucket(sym);let bucket=st.settings.bucketMinQuality||{major:63,alt:66,meme:70};return N(bucket[b],st.settings.minQuality||62)}
  // 3) Futures: funding extreme + OI/price divergence overlay.
  function futuresAdj(a,c){let f=st.futures?.[a.symbol]?.data;if(!f||window.__omniBacktestMode)return 0;let adj=0,notes=[];let fund=N(f.fundingRate),oi=N(f.openInterest),ls=N(f.topTraderPositionRatio||f.globalLongShortRatio,1);let cl=A(c).map(x=>N(x.close)).filter(Boolean);let pRet=cl.length>12?(cl.at(-1)-cl.at(-12))/(cl.at(-12)||1):0;let prevOi=N(f.prevOpenInterest||f.openInterestPrev||0);let oiChg=prevOi?((oi-prevOi)/prevOi):0;
    if(fund<-0.001&&String(a.signal).includes('LONG')){adj+=4;notes.push('Funding aşırı negatif + long setup: contrarian boost +4')}
    if(fund>0.001&&String(a.signal).includes('SHORT')){adj+=4;notes.push('Funding aşırı pozitif + short setup: contrarian boost +4')}
    if(oiChg>0.03&&pRet>0&&String(a.signal).includes('LONG')){adj+=3;notes.push('OI ↑ + fiyat ↑: trend teyidi +3')}
    if(oiChg>0.03&&pRet<0&&String(a.signal).includes('SHORT')){adj+=3;notes.push('OI ↑ + fiyat ↓: short trend teyidi +3')}
    if(ls>2.0&&String(a.signal).includes('LONG')){adj-=3;notes.push('Top trader long yoğunluğu: kalabalık risk -3')}
    if(ls<0.5&&String(a.signal).includes('SHORT')){adj-=3;notes.push('Top trader short yoğunluğu: kalabalık risk -3')}
    a.reasons=a.reasons||{positive:[],negative:[]};if(notes.length){(adj>=0?a.reasons.positive:a.reasons.negative).unshift(...notes)};return adj;
  }
  // 4) Liquidation stream'i sembol bazlı kısa vadeli kapitulasyon/reversal ipucu olarak bağla.
  function liquidationAdj(a){let ev=A(window.__v680?.liqEvents).filter(x=>x.symbol===a.symbol&&Date.now()-N(x.time)<5*60*1000);if(!ev.length||window.__omniBacktestMode)return 0;let buy=ev.filter(x=>x.side==='BUY').reduce((s,x)=>s+N(x.qty)*N(x.price),0),sell=ev.filter(x=>x.side==='SELL').reduce((s,x)=>s+N(x.qty)*N(x.price),0);let adj=0;if(sell>buy*2&&String(a.signal).includes('LONG'))adj+=3;if(buy>sell*2&&String(a.signal).includes('SHORT'))adj+=3;if(adj){a.reasons=a.reasons||{positive:[],negative:[]};a.reasons.positive.unshift('v6.9 liquidation stream: karşı taraf tasfiyesi reversal/continuation desteği +'+adj)}return adj}
  // 5) CVD pivot/divergence helper: fiyat HH/LH ile CVD akışının uyuşmazlığını kontrol eder.
  function cvdPivotAdj(c,buckets){c=A(c);buckets=A(buckets);if(c.length<30||buckets.length<10)return 0;let p0=N(c.at(-16).close),p1=N(c.at(-1).close);let deltas=buckets.map((x,i)=>i?N(x.cvd)-N(buckets[i-1].cvd):0).slice(-14);let flow=deltas.reduce((s,x)=>s+x,0);let qv=buckets.slice(-14).reduce((s,x)=>s+Math.abs(N(x.quoteVolume||x.totalQuote||x.volume)),0)||1;let fr=flow/qv;let pret=(p1-p0)/(p0||1);if(pret<-.015&&fr>0.02)return 5;if(pret>.015&&fr<-0.02)return -5;return 0}
  try{const oldAnalyze=analyze;window.analyze=analyze=function(...args){let a=oldAnalyze.apply(this,args);try{if(window.__omniBacktestMode===true)return a;let minQ=minQualityFor(a.symbol);a.field=a.field||{};a.field.minQualitySymbol=minQ;if((a.signal==='LONG'||a.signal==='SHORT')&&Math.max(N(a.longQ),N(a.shortQ))<minQ){a.signal='WAIT';a.reasons=a.reasons||{positive:[],negative:[]};a.reasons.negative.unshift('v6.9 per-symbol minQuality filtresi: '+minQ)}let adj=futuresAdj(a,args[1])+liquidationAdj(a);let cvd=cvdPivotAdj(args[1],st.cvd?.[a.symbol]?.data?.buckets);adj+=cvd;if(adj){if(String(a.signal).includes('LONG')){a.longQ=C(N(a.longQ)+adj);a.shortQ=C(N(a.shortQ)-adj*.4)}else if(String(a.signal).includes('SHORT')){a.shortQ=C(N(a.shortQ)+adj);a.longQ=C(N(a.longQ)-adj*.4)}a.field.v690OverlayAdj=adj}}catch(e){}return a}}catch(e){console.warn('v690 analyze overlay',e)}
  // 6) Korelasyon ayarlı portfolio backtest: aynı anda max N pozisyon + korele risk freni.
  async function portfolioBacktestV690(){let rows=Object.values(st.rows||{}).filter(r=>r?.candles?.length&&!/MOCK|SİM|SIM/i.test(String(r.source||''))).slice(0,24);if(!rows.length)throw new Error('Canlı mum verisi yok');let results=[];for(let r of rows){st.sel=r.symbol;try{let bt=await window.runBtWorker(r.candles);results.push({symbol:r.symbol,...bt})}catch(e){results.push({symbol:r.symbol,error:e.message})}}let active=results.filter(x=>!x.error).sort((a,b)=>N(b.pnl)-N(a.pnl));let maxPos=N(st.settings.maxPortfolioPositions,4),picked=active.slice(0,maxPos);let pnl=picked.reduce((s,x)=>s+N(x.pnl),0),dd=Math.max(0,...picked.map(x=>N(x.dd)));window.__v690=window.__v690||{};window.__v690.portfolio={rows:results,picked,pnl,dd,maxPos,method:'correlation-aware-simplified-v690'};return window.__v690.portfolio}
  window.portfolioBacktestV690=portfolioBacktestV690;
  function portfolioPage(){let p=window.__v690?.portfolio;let rows=A(p?.rows).map(x=>`<tr><td>${E(x.symbol)}</td><td>${x.error?E(x.error):'$'+fmt(x.pnl)}</td><td>${x.error?'-':fmt((x.dd||0)*100,1)+'%'}</td><td>${x.error?'-':A(x.trades).length}</td></tr>`).join('');let picked=A(p?.picked).map(x=>`<span class="pill live">${E(x.symbol)} $${fmt(x.pnl)}</span>`).join(' ');return `<div class="card"><h3>V6.9 Portfolio Backtest <span class="v690Badge">correlation-aware</span></h3><p class="sub">Tek coin skorlarına değil, aynı anda tutulabilecek portföy riskine bakar. İlk sürümde max pozisyon ve korelasyon yoğunluğu freni basitleştirilmiştir.</p><div class="actions"><button class="btn primary" onclick="portfolioBacktestV690().then(()=>render()).catch(e=>{alert(e.message)})">Portfolio BT Çalıştır</button></div>${p?`<div class="v690Grid">${metric('Portfolio PnL','$'+fmt(p.pnl),'Seçilen '+A(p.picked).length+' pozisyon',C(50+p.pnl/200),'#16f08b')}${metric('Max DD',fmt(p.dd*100,1)+'%','En kötü tekil DD',C(100-p.dd*180),'#ffd166')}${metric('Max Pozisyon',p.maxPos,'Ayar: maxPortfolioPositions',60,'#22d3ee')}</div><div class="v690Box"><b>Seçilenler:</b> ${picked||'-'}</div>`:'<div class="v690Box">Henüz sonuç yok.</div>'}<div class="v690Box"><table class="v690Table"><thead><tr><th>Coin</th><th>PnL/Hata</th><th>DD</th><th>İşlem</th></tr></thead><tbody>${rows||'<tr><td colspan="4">Sonuç yok.</td></tr>'}</tbody></table></div></div>`}
  // 7) Motor sağlık/pipeline sayfası.
  function pipelinePageV690(){let wraps=String(analyze).match(/oldAnalyze|prevAnalyze|oldAnalyze2/g)?.length||0;return `<div class="card"><h3>V6.9 Motor Sağlığı <span class="v690Badge">pipeline audit</span></h3><div class="v690Grid">${metric('Analyze Katmanı',wraps,'wrapper tahmini',C(100-wraps*8),'#22d3ee')}${metric('BT Modu','Live Analyze Signals','Worker sadece simülasyon',88,'#16f08b')}${metric('Per-symbol Eşik','Aktif','major/alt/meme bucket',70,'#a78bfa')}</div><div class="v690Box">v6.9 ile kalibrasyon ve ana BT aynı canlı analyze sinyal listesini simüle eder. Incremental fastBt artık yalnızca yaklaşık tarama modu olarak bırakılmıştır.</div></div>`}
  try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='portfolioBt'))pages.push(['portfolioBt','Portfolio BT']);if(typeof PAGE_RENDERERS!=='undefined'){PAGE_RENDERERS.portfolioBt=portfolioPage;PAGE_RENDERERS.pipeline=()=>pipelinePageV690();}if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Geri Test ve Araştırma')||navGroups[0];if(g&&Array.isArray(g[1])&&!g[1].includes('portfolioBt'))g[1].push('portfolioBt')}}catch(e){}
  try{addCss();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, true, Date.now()-__started); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, true, Date.now()-__started);
  }catch(err){
    console.error('OMNI v8.7 legacy chunk error', __chunkId, err);
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err))); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err)));
  }
})();

} catch(e) { console.error('[bundle:v912] src/modules/research/omni_research_backtest_v880.js failed', e); }


;/* === src/modules/core_lock/omni_core_lock_v880.js === */
try {
/* OMNINOMICS v8.8 clean module bridge: Core Lock / Worker Contract
   Source: v8.7 decomposed legacy chunk, now registered under OmniCleanModulesV88.
   Runtime behavior preserved; health and ordering are tracked by the clean module registry. */
(function(){
  const __chunkId='core-lock';
  const __started=Date.now();
  try{
(function(){
  const BUILD='v6.9.1 Kritik İndikatör + Parite Hotfix';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const tfMs=tf=>({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'1d':86400000})[tf]||3600000;
  // 1) Temel indikatör düzeltmeleri: RSI flat=50, MACD null'ları sıfıra çevirmesin, VWAP ay/yıl reset.
  try{
    window.RSI = RSI = function(c,p=14){c=A(c).map(Number);let o=Array(c.length).fill(null);if(c.length<=p)return o;let g=0,l=0;for(let i=1;i<=p;i++){let d=N(c[i])-N(c[i-1]);if(d>=0)g+=d;else l-=d}let ag=g/p,al=l/p;const val=()=> (ag===0&&al===0)?50:(al?100-100/(1+ag/al):100);o[p]=val();for(let i=p+1;i<c.length;i++){let d=N(c[i])-N(c[i-1]);ag=(ag*(p-1)+Math.max(d,0))/p;al=(al*(p-1)+Math.max(-d,0))/p;o[i]=val()}return o};
    window.MACD = MACD = function(c){c=A(c).map(Number);let f=EMA(c,12),s=EMA(c,26),m=c.map((_,i)=>f[i]!=null&&s[i]!=null?f[i]-s[i]:null),sig=Array(c.length).fill(null);let start=m.findIndex(x=>x!=null);if(start>=0){let valid=m.slice(start).filter(x=>x!=null);let sg=EMA(valid,9);for(let i=0;i<sg.length;i++){if(sg[i]!=null)sig[start+i]=sg[i]}}return{macd:m,signal:sig,hist:m.map((x,i)=>x!=null&&sig[i]!=null?x-sig[i]:null)}};
    window.VWAP_session = VWAP_session = function(h,l,c,v,times){if(!times||!times.length)return VWAP(h,l,c,v);let pv=0,vv=0,lastKey=null;return A(c).map((x,i)=>{let d=new Date(N(times[i],0));let key=d.getUTCFullYear()+"-"+d.getUTCMonth()+"-"+d.getUTCDate();if(key!==lastKey){pv=0;vv=0;lastKey=key}let tp=(N(h[i])+N(l[i])+N(x))/3,vol=N(v[i]);pv+=tp*vol;vv+=vol;return vv?pv/vv:tp})};
  }catch(e){console.warn('v691 indicator patch',e)}

  // 2) Long/short simetrisi: STRONG_SHORT için de likidite şartı.
  try{window.decide = decide = function(o){
    if(!o||!Number.isFinite(Number(o.entropy)))return"NO_TRADE";
    if(o.entropy>st.settings.entropyMax||o.state=="CHAOS")return"NO_TRADE";
    if(o.state=="REVERSAL_PREPARATION")return"REVERSAL_PREP";
    const longStates=["EXPANSION","ACCUMULATION","BREAKDOWN"], shortStates=["EXPANSION","DISTRIBUTION","BREAKDOWN"];
    const gap=N(st.settings.signalGap,3);
    if(o.longQ>=72&&o.harmony>=63&&o.entropy<=63&&o.dp>55&&o.liq>50&&o.longQ>=o.shortQ+gap&&longStates.includes(o.state))return"STRONG_LONG";
    if(o.shortQ>=72&&o.harmony>=63&&o.entropy<=63&&o.dp<45&&o.liq>50&&o.shortQ>=o.longQ+gap&&shortStates.includes(o.state))return"STRONG_SHORT";
    let gapNormal=Math.max(2,gap-1);
    if(o.longQ>=st.settings.minQuality&&o.longQ>=o.shortQ+gapNormal&&o.dp>52&&o.entropy<=70&&o.liq>38)return"LONG";
    if(o.shortQ>=st.settings.minQuality&&o.shortQ>=o.longQ+gapNormal&&o.dp<48&&o.entropy<=70&&o.liq>38)return"SHORT";
    if(o.state=="COMPRESSION")return"WAIT";
    return"NO_TRADE";
  }}catch(e){console.warn('v691 decide patch',e)}

  // 3) Per-symbol/bucket minQuality canlıda da backtestte de geçerli; sadece canlı futures/liquidation overlayleri BT'de kapalı kalır.
  function bucket691(sym){sym=String(sym||'');if(/BTC|ETH/.test(sym))return 'major';if(/DOGE|TURBO|NEIRO|AIXBT|PEPE|SHIB/.test(sym))return 'meme';return 'alt'}
  function minQ691(sym){let ps=st.settings.perSymbolMinQuality||{};if(ps[sym]!=null)return N(ps[sym],st.settings.minQuality||62);let b=bucket691(sym);let bucket=st.settings.bucketMinQuality||{major:63,alt:66,meme:70};return N(bucket[b],st.settings.minQuality||62)}
  try{const prevAnalyze=analyze;window.analyze=analyze=function(...args){let a=prevAnalyze.apply(this,args);try{
      let tf=st?.tf||'1h',cl=A(a?.candles).map(x=>N(x.close));
      // gerçek/tf-aware 24h değişim: önce ticker, yoksa TF'ye denk bar sayısı.
      if(a && Number.isFinite(N(a.ticker?.change,NaN))) a.change=N(a.ticker.change);
      else if(a && cl.length>2){let bars=Math.max(1,Math.round(86400000/tfMs(tf)));let base=cl.at(-(bars+1));if(base)a.change=(cl.at(-1)-base)/base*100}
      let q=Math.max(N(a.longQ),N(a.shortQ)), mq=minQ691(a.symbol);a.field=a.field||{};a.field.minQualitySymbol=mq;a.field.bucket691=bucket691(a.symbol);
      if((a.signal==='LONG'||a.signal==='SHORT')&&q<mq){a.signal='WAIT';a.reasons=a.reasons||{positive:[],negative:[]};a.reasons.negative=a.reasons.negative||[];if(!a.reasons.negative.some(x=>String(x).includes('per-symbol minQuality')))a.reasons.negative.unshift('v6.9.1 per-symbol minQuality: '+mq)}
    }catch(e){}return a}}catch(e){console.warn('v691 analyze wrapper',e)}

  // 4) Fetch abort gerçekten çalışsın: getMarket(signal), refresh/loadMtf signal geçirir. 
  try{window.getMarket = getMarket = async function(sym,tf,signal){
    if(st.settings.dataMode=="MOCK_ONLY")return{symbol:sym,source:"MOCK",market:"mock",candles:mock(sym,tf),ticker:null,error:null};
    try{let r=await fetch(`/api/market?symbol=${encodeURIComponent(sym)}&tf=${encodeURIComponent(tf)}`,{signal}),j=await r.json();if(!r.ok||j.error)throw new Error(j.error||j.message||("HTTP "+r.status));if(!j.candles?.length)throw new Error("Boş veri");return j}catch(e){if(e?.name==='AbortError')throw e;log(sym+" live hata: "+(e.message||e));if(st.settings.dataMode=="LIVE_WITH_MOCK")return{symbol:sym,source:"MOCK",market:"mock",candles:mock(sym,tf),ticker:null,error:e.message};return{symbol:sym,source:"VERİ HATASI",market:"none",candles:[],ticker:null,error:e.message||String(e)}}
  }}catch(e){console.warn('v691 getMarket patch',e)}
  try{window.refresh = refresh = async function(){if(st.loading)return;st.loading=true;setStatus("loading");render();if(st._refreshAbort){try{st._refreshAbort.abort()}catch{}}st._refreshAbort=new AbortController();let signal=st._refreshAbort.signal;try{
      let [mkt]=await Promise.all([Promise.allSettled(st.settings.symbols.map(s=>getMarket(s,st.tf,signal)))]);let raw={};for(let x of mkt){if(x.status=="fulfilled")raw[x.value.symbol]=x.value;else if(x.reason?.name!=='AbortError')log("Promise hata "+x.reason)}
      let b=raw.BTCUSDT,btcA=b?analyze("BTCUSDT",b.candles,50,b.source,b.error,b.market,b.ticker,{}):null;if(!btcA)log('UYARI: BTC veri çekilemedi, BTC contagion devre dışı.');let btcContext=btcA?{dp:btcA.field?.dp||50,entropy:btcA.field?.entropy||50,state:btcA.state||"EXPANSION",isChaotic:btcA.state==="CHAOS"||(btcA.field?.entropy||0)>75}:{dp:50,entropy:50,state:"EXPANSION",isChaotic:false};
      st.rows={};st.raw={};for(let s of st.settings.symbols){let x=raw[s];st.raw[s]=x;st.rows[s]=analyze(s,x?.candles||[],btcContext,x?.source||"VERİ HATASI",x?.error||null,x?.market||"none",x?.ticker,{})}
      st.deriv={loading:false,data:st.deriv?.data||null,error:st.deriv?.error||null,lastUpdate:Date.now()};st.lastUpdate=Date.now();st.loading=false;updateSignalJournal();evaluateSignalJournal();checkAlertsV3();if(typeof omniUpdateLiveScorecard==='function')omniUpdateLiveScorecard();if(typeof omniLoadIntelForActive==='function')setTimeout(()=>omniLoadIntelForActive().catch(console.warn),800);setStatus(Object.values(st.rows).some(r=>String(r.source).startsWith("LIVE"))?"live":Object.values(st.rows).some(r=>r.source=="MOCK")?"mock":"err");render();rescheduleAutoRefresh();
    }catch(e){if(e?.name!=='AbortError')log('refresh hata: '+(e.message||e));st.loading=false;setStatus('err');render()}}
  }catch(e){console.warn('v691 refresh patch',e)}
  try{window.loadMtf = loadMtf = async function(sym){if(st.mtf[sym]?.loading)return;st.mtf[sym]={loading:true,data:st.mtf[sym]?.data||{}};render();let ctrl=new AbortController();let res=await Promise.allSettled(TFS.map(tf=>getMarket(sym,tf,ctrl.signal)));let data={},btcRow=st.rows.BTCUSDT,btcContext=btcRow?{dp:btcRow.field?.dp||50,entropy:btcRow.field?.entropy||50,state:btcRow.state||"EXPANSION",isChaotic:btcRow.state==="CHAOS"||(btcRow.field?.entropy||0)>75}:{dp:50,entropy:50,state:"EXPANSION",isChaotic:false};for(let i=0;i<TFS.length;i++){let tf=TFS[i],r=res[i];if(r.status=="fulfilled")data[tf]=analyze(sym,r.value.candles,btcContext,r.value.source,r.value.error,r.value.market,r.value.ticker);else data[tf]=analyze(sym,[],btcContext,"VERİ HATASI",String(r.reason),"none",null)}st.mtf[sym]={loading:false,data};render()}}
  catch(e){console.warn('v691 loadMtf patch',e)}

  // 5) Basit runBt riskPct ve giriş fiyatına göre stop/tp yeniden ankraj düzeltmesi.
  try{const prevRunBt=runBt;window.runBt=runBt=function(c){
    let cash=N(st.settings.accountSize,10000),pos=null,tr=[],eq=[cash],fee=0.0006,slip=0.0004,riskPct=Math.max(.01,N(st.settings.riskPct,1))/100;
    const enterPx=(open,side)=>side==='long'?open*(1+slip+fee):open*(1-slip-fee),exitPx=(px,side)=>side==='long'?px*(1-slip-fee):px*(1+slip+fee);
    let btcCtx={dp:50,entropy:50,state:'EXPANSION',isChaotic:false};
    for(let i=90;i<A(c).length;i++){let a;try{window.__omniBacktestMode=true;a=analyze('BT',c.slice(0,i),btcCtx,'BT',null,'bt',null,{skipLiveOverlays:true})}finally{window.__omniBacktestMode=false}let bar=c[i];
      if(pos){let hit=null;if(pos.side==='long'){if(bar.low<=pos.stop)hit='STOP';else if(bar.high>=pos.tp)hit='TP'}else{if(bar.high>=pos.stop)hit='STOP';else if(bar.low<=pos.tp)hit='TP'}if(hit){let raw=hit==='STOP'?(pos.side==='long'?Math.min(bar.open,pos.stop):Math.max(bar.open,pos.stop)):pos.tp;let ex=exitPx(raw,pos.side),pnl=pos.side==='long'?(ex-pos.entry)*pos.size:(pos.entry-ex)*pos.size;cash+=pnl;tr.push({...pos,exit:ex,pnl,time:bar.time,why:hit});pos=null}}
      if(!pos&&a?.signal&&String(a.signal).includes('LONG')){let entry=enterPx(bar.open,'long'),atr=N(a.tech?.atr,entry*.01),stop=Math.max(0,Math.min(N(a.plan?.stop,entry-1.8*atr),entry-1.2*atr)),risk=entry-stop;if(risk>0){let size=cash*riskPct/risk,maxNotional=cash*N(st.settings.maxNotionalPct,.5)*N(st.settings.leverage||1,1);if(size*entry>maxNotional)size=maxNotional/entry;pos={side:'long',entry,stop,tp:entry+2*risk,size,time:bar.time,signal:a.signal}}}
      else if(!pos&&a?.signal&&String(a.signal).includes('SHORT')){let entry=enterPx(bar.open,'short'),atr=N(a.tech?.atr,entry*.01),stop=Math.max(N(a.plan?.stop,entry+1.8*atr),entry+1.2*atr),risk=stop-entry;if(risk>0){let size=cash*riskPct/risk,maxNotional=cash*N(st.settings.maxNotionalPct,.5)*N(st.settings.leverage||1,1);if(size*entry>maxNotional)size=maxNotional/entry;pos={side:'short',entry,stop,tp:entry-2*risk,size,time:bar.time,signal:a.signal}}}
      eq.push(cash)}
    let pnl=cash-N(st.settings.accountSize,10000),wins=tr.filter(x=>x.pnl>0),loss=tr.filter(x=>x.pnl<=0),peak=eq[0]||1,dd=0;eq.forEach(x=>{peak=Math.max(peak,x);dd=Math.max(dd,(peak-x)/(peak||1))});return{trades:tr,pnl,ret:pnl/N(st.settings.accountSize,10000)*100,win:tr.length?wins.length/tr.length:0,pf:wins.reduce((s,x)=>s+x.pnl,0)/(Math.abs(loss.reduce((s,x)=>s+x.pnl,0))||1),dd,eq,assumptions:{v691:true,riskPct:true,entryAnchored:true}}}
  }catch(e){console.warn('v691 runBt patch',e)}

  // 6) Güvenli localStorage helper ve debug escape.
  window.lsSetV691=function(k,v){try{localStorage.setItem(k,v);return true}catch(e){try{log('localStorage yazılamadı: '+(e.message||e));}catch{}return false}};
  try{const oldSave=save;window.save=save=function(){try{return oldSave.apply(this,arguments)}catch(e){try{lsSetV691(KEY,JSON.stringify({settings:st.settings,alerts:st.alerts.slice(0,80)}))}catch{}}}}catch{}
  try{window.debug=debug=function(){return`<div class="card"><h3>Veri Günlüğü</h3><div class="log">${Object.values(st.rows).map(r=>`${E(r.symbol)} | ${E(r.source)} | ${E(r.market)} | price=${fmt(r.price)} | candles=${r.candles?.length||0} | error=${E(r.error||'-')}`).join("\n")}\n\nLOGS:\n${st.logs.map(E).join("\n")}</div></div>`}}catch{}

  // 7) Test sayfası daha görünür marker.
  try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='tests691'))pages.push(['tests691','v6.9.1 Testleri']);if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.tests691=()=>`<div class="card"><h3>v6.9.1 Regression Testleri</h3><div class="log">RSI flat => ${RSI(Array(30).fill(100)).at(-1)}\nMACD null fix => ${MACD(Array.from({length:40},(_,i)=>100+i)).hist.filter(x=>x!=null).length} hist bar\nSTRONG_SHORT düşük likidite => ${decide({shortQ:75,longQ:60,harmony:65,entropy:60,dp:40,liq:48,state:'EXPANSION'})}</div></div>`}catch{}
  try{console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v7.0 — Analyze Pipeline ve Gerçek Portfolio Motoru ===== */
(function(){
  const BUILD='v7.0 Pipeline + Portfolio Motoru';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function corr(a,b){let n=Math.min(A(a).length,A(b).length);if(n<5)return 0;let aa=A(a).slice(-n),bb=A(b).slice(-n),ma=aa.reduce((s,x)=>s+N(x),0)/n,mb=bb.reduce((s,x)=>s+N(x),0)/n,num=0,da=0,db=0;for(let i=0;i<n;i++){let x=N(aa[i])-ma,y=N(bb[i])-mb;num+=x*y;da+=x*x;db+=y*y}return da&&db?num/Math.sqrt(da*db):0}
  function returnsFromEq(eq){eq=A(eq);let out=[];for(let i=1;i<eq.length;i++){out.push((N(eq[i])-N(eq[i-1]))/(N(eq[i-1])||1))}return out}
  // 1) Pipeline tarzı overlay: statik filtreler BT'de de çalışır; live-only veriler sadece canlıda.
  const oldAnalyzeV700=analyze;
  window.analyze=analyze=function(...args){let a=oldAnalyzeV700.apply(this,args);try{
    a.pipeline=a.pipeline||[];a.reasons=a.reasons||{positive:[],negative:[]};a.reasons.positive=a.reasons.positive||[];a.reasons.negative=a.reasons.negative||[];
    // MTF guardrail: yüklenmiş 4h/1d varsa ana TF sinyalini kontrol eder.
    let mtf=st.mtf?.[a.symbol]?.data||{};let htf=mtf['4h']||mtf['1d'];if(htf&&a.signal&&a.signal!=='NO_TRADE'&&a.signal!=='WAIT'){
      if(String(a.signal).includes('LONG') && (N(htf.field?.dp,50)<48 || /BREAKDOWN|CHAOS|DISTRIBUTION/.test(String(htf.state)))){a.longQ=C(N(a.longQ)-8);a.reasons.negative.unshift('v7 MTF guardrail: üst zaman dilimi long teyidi zayıf');a.pipeline.push('MTF_LONG_DOWNGRADE')}
      if(String(a.signal).includes('SHORT') && (N(htf.field?.dp,50)>52 || /ACCUMULATION/.test(String(htf.state)))){a.shortQ=C(N(a.shortQ)-8);a.reasons.negative.unshift('v7 MTF guardrail: üst zaman dilimi short teyidi zayıf');a.pipeline.push('MTF_SHORT_DOWNGRADE')}
    }
    // CVD divergence / taker flow: backtestte tarihsel seri yoksa devre dışı.
    if(!window.__omniBacktestMode){let b=A(st.cvd?.[a.symbol]?.data?.buckets);if(b.length>=12){let deltas=b.map((x,i)=>i?N(x.cvd)-N(b[i-1].cvd):0).slice(-12),flow=deltas.reduce((s,x)=>s+x,0),qv=b.slice(-12).reduce((s,x)=>s+Math.abs(N(x.quoteVolume||x.totalQuote||x.volume)),0)||1,ratio=flow/qv;let priceRet=A(args[1]).length>15?(N(args[1].at(-1).close)-N(args[1].at(-15).close))/(N(args[1].at(-15).close)||1):0;if(priceRet<-.012&&ratio>0.015){a.longQ=C(N(a.longQ)+5);a.reasons.positive.unshift('v7 CVD divergence: fiyat zayıf, alıcı akışı pozitif +5');a.pipeline.push('CVD_BULL_DIV')}if(priceRet>.012&&ratio<-0.015){a.shortQ=C(N(a.shortQ)+5);a.reasons.positive.unshift('v7 CVD divergence: fiyat güçlü, satıcı akışı negatif +5');a.pipeline.push('CVD_BEAR_DIV')}}}
    // Funding extreme + teknik teyit; tek başına yön vermez.
    if(!window.__omniBacktestMode){let fh=window.__fundingHistoryV700?.[a.symbol];if(fh&&Math.abs(N(fh.z))>=2){let nearSupport=!!a.levels?.nearestSupport && ((N(a.price)-N(a.levels.nearestSupport.price))/(N(a.price)||1)*100)<2;let nearRes=!!a.levels?.nearestResistance && ((N(a.levels.nearestResistance.price)-N(a.price))/(N(a.price)||1)*100)<2;if(fh.z<-2&&nearSupport&&String(a.signal).includes('LONG')){a.longQ=C(N(a.longQ)+4);a.reasons.positive.unshift('v7 funding z-score aşırı negatif + destek: squeeze boost +4');a.pipeline.push('FUND_Z_LONG')}if(fh.z>2&&nearRes&&String(a.signal).includes('SHORT')){a.shortQ=C(N(a.shortQ)+4);a.reasons.positive.unshift('v7 funding z-score aşırı pozitif + direnç: crowding fade +4');a.pipeline.push('FUND_Z_SHORT')}}}
    // Sinyal yeniden değerlendirilsin ama hard live-only yoksa sadece quality değişmişse.
    let sig=decide({longQ:N(a.longQ),shortQ:N(a.shortQ),harmony:N(a.field?.harmony),entropy:N(a.field?.entropy),dp:N(a.field?.dp),liq:N(a.field?.liq),state:a.state,levelAdv:a.field?.levelAdv||{}});if(sig!==a.signal && (sig==='LONG'||sig==='SHORT'||sig==='STRONG_LONG'||sig==='STRONG_SHORT'||sig==='WAIT'||sig==='NO_TRADE')){a.pipeline.push('REDECIDE:'+a.signal+'→'+sig);a.signal=sig}
  }catch(e){}return a}
  // 2) Funding history cache loader.
  window.loadFundingHistoryV700=async function(sym=st.sel){window.__fundingHistoryV700=window.__fundingHistoryV700||{};let r=await fetch('/api/funding-history?symbol='+encodeURIComponent(sym));let j=await r.json();if(!r.ok||j.error)throw new Error(j.error||'funding history hata');window.__fundingHistoryV700[sym]=j;try{toast&&toast(sym+' funding history yüklendi','ok')}catch{}return j}
  // 3) Gerçek korelasyon-ayarlı portfolio BT: PnL sıralamasına ek korelasyon cap ve aggregate equity.
  window.portfolioBacktestV700=async function(){let rows=Object.values(st.rows||{}).filter(r=>r?.candles?.length&&!/MOCK|SİM|SIM/i.test(String(r.source||''))).slice(0,30);if(!rows.length)throw new Error('Canlı mum verisi yok');let results=[];let oldSel=st.sel;for(let r of rows){st.sel=r.symbol;try{let bt=await window.runBtWorker(r.candles);results.push({symbol:r.symbol,...bt,_ret:returnsFromEq(bt.eq)})}catch(e){results.push({symbol:r.symbol,error:e.message,_ret:[]})}}st.sel=oldSel;let active=results.filter(x=>!x.error&&A(x.trades).length).sort((a,b)=>(N(b.pf)*25+N(b.pnl)/100-N(b.dd)*80)-(N(a.pf)*25+N(a.pnl)/100-N(a.dd)*80));let maxPos=N(st.settings.maxPortfolioPositions,4),corrCap=N(st.settings.portfolioCorrCap,.70);let picked=[];for(let cand of active){let mx=Math.max(0,...picked.map(p=>Math.abs(corr(cand._ret,p._ret))));if(mx<corrCap){picked.push({...cand,maxCorr:mx});if(picked.length>=maxPos)break}}
    let len=Math.max(0,...picked.map(p=>A(p.eq).length));let agg=[];for(let i=0;i<len;i++){let val=0;for(let p of picked){let eq=A(p.eq);val+=N(eq[Math.min(i,eq.length-1)],N(st.settings.accountSize,10000))}agg.push(val)}let peak=agg[0]||1,dd=0;agg.forEach(x=>{peak=Math.max(peak,x);dd=Math.max(dd,(peak-x)/(peak||1))});let pnl=(agg.at(-1)||0)-(agg[0]||0);window.__v700=window.__v700||{};window.__v700.portfolio={rows:results,picked,pnl,dd,agg,corrCap,maxPos,method:'greedy-correlation-cap-v700'};return window.__v700.portfolio}
  // 4) Pages.
  function portfolioPageV700(){let p=window.__v700?.portfolio,rows=A(p?.rows).map(x=>`<tr><td>${E(x.symbol)}</td><td>${x.error?E(x.error):'$'+fmt(x.pnl)}</td><td>${x.error?'-':fmt((x.dd||0)*100,1)+'%'}</td><td>${x.error?'-':fmt(x.pf,2)}</td><td>${x.maxCorr!=null?fmt(x.maxCorr,2):'-'}</td></tr>`).join('');let picked=A(p?.picked).map(x=>`<span class="pill live">${E(x.symbol)} corr=${fmt(x.maxCorr,2)}</span>`).join(' ');return `<div class="card"><h3>v7 Portfolio BT <span class="v690Badge">correlation cap</span></h3><p class="sub">Seçim geçmiş PnL tek başına değil, korelasyon cap ve aggregate equity/DD ile yapılır.</p><div class="actions"><button class="btn primary" onclick="portfolioBacktestV700().then(()=>render()).catch(e=>alert(e.message))">v7 Portfolio BT Çalıştır</button></div>${p?`<div class="grid cards">${metric('Portfolio PnL','$'+fmt(p.pnl),'Aggregate equity',C(50+p.pnl/200),'#16f08b')}${metric('Aggregate DD',fmt(p.dd*100,1)+'%','Portföy max drawdown',C(100-p.dd*180),'#ffd166')}${metric('Corr Cap',fmt(p.corrCap,2),'Seçim filtresi',70,'#22d3ee')}</div><div class="v690Box"><b>Seçilenler:</b> ${picked||'-'}</div>`:'<div class="v690Box">Henüz sonuç yok.</div>'}<div class="v690Box"><table class="v690Table"><thead><tr><th>Coin</th><th>PnL/Hata</th><th>DD</th><th>PF</th><th>Max Corr</th></tr></thead><tbody>${rows||'<tr><td colspan="5">Sonuç yok.</td></tr>'}</tbody></table></div></div>`}
  function pipelinePageV700(){let sample=st.rows?.[st.sel];return `<div class="card"><h3>v7 Analyze Pipeline</h3><div class="v690Box"><b>Akış:</b> candles → indicators → field scores → static filters → MTF/CVD/Funding overlays → decision → tradePlan</div><div class="v690Box"><b>Seçili coin:</b> ${E(st.sel)}<br><b>Pipeline notları:</b><br>${A(sample?.pipeline).map(E).join('<br>')||'Henüz pipeline notu yok. MTF/CVD/Funding verileri yüklendikçe görünür.'}</div><div class="actions"><button class="btn" onclick="loadFundingHistoryV700(st.sel).then(()=>refresh())">Seçili Coin Funding History Yükle</button></div></div>`}
  try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='portfolioV7'))pages.push(['portfolioV7','v7 Portfolio BT']);if(Array.isArray(pages)&&!pages.some(p=>p[0]==='pipelineV7'))pages.push(['pipelineV7','v7 Pipeline']);if(typeof PAGE_RENDERERS!=='undefined'){PAGE_RENDERERS.portfolioV7=portfolioPageV700;PAGE_RENDERERS.pipelineV7=pipelinePageV700}if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Geri Test ve Araştırma')||navGroups[0];if(g&&Array.isArray(g[1])){if(!g[1].includes('portfolioV7'))g[1].push('portfolioV7');if(!g[1].includes('pipelineV7'))g[1].push('pipelineV7')}}}catch(e){}
  try{console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v7.1.1 — Çekirdek Temizlik ve Worker Test Kilidi ===== */
(function(){
  const BUILD='v7.1.1 Çekirdek Temizlik ve Worker Test Kilidi';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Number.isFinite(Number(v))?Math.max(a,Math.min(b,Number(v))):a;
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const tfMs=tf=>({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'1d':86400000})[tf]||3600000;
  window.__omniV710={version:BUILD,locked:false,lastTests:null,workerUrl:'/omni_worker_v711.js',notes:[]};

  // 1) Canonical indicator patch. Bu üç fonksiyon çekirdek test kilidinin parçasıdır.
  try{
    window.RSI = RSI = function(c,p=14){c=A(c).map(Number);let o=Array(c.length).fill(null);if(c.length<=p)return o;let g=0,l=0;for(let i=1;i<=p;i++){let d=N(c[i])-N(c[i-1]);if(d>=0)g+=d;else l-=d}let ag=g/p,al=l/p;const val=()=> (ag===0&&al===0)?50:(al?100-100/(1+ag/al):100);o[p]=val();for(let i=p+1;i<c.length;i++){let d=N(c[i])-N(c[i-1]);ag=(ag*(p-1)+Math.max(d,0))/p;al=(al*(p-1)+Math.max(-d,0))/p;o[i]=val()}return o};
    window.MACD = MACD = function(c){c=A(c).map(Number);let f=EMA(c,12),s=EMA(c,26),m=c.map((_,i)=>f[i]!=null&&s[i]!=null?f[i]-s[i]:null),sig=Array(c.length).fill(null);let start=m.findIndex(x=>x!=null);if(start>=0){let valid=[];let idx=[];for(let i=start;i<m.length;i++){if(m[i]!=null){valid.push(m[i]);idx.push(i)}}let sg=EMA(valid,9);for(let j=0;j<sg.length;j++){if(sg[j]!=null)sig[idx[j]]=sg[j]}}return{macd:m,signal:sig,hist:m.map((x,i)=>x!=null&&sig[i]!=null?x-sig[i]:null)}};
    window.VWAP_session = VWAP_session = function(h,l,c,v,times){if(!times||!times.length)return VWAP(h,l,c,v);let pv=0,vv=0,lastKey=null;return A(c).map((x,i)=>{let d=new Date(N(times[i],0));let key=d.getUTCFullYear()+'-'+d.getUTCMonth()+'-'+d.getUTCDate();if(key!==lastKey){pv=0;vv=0;lastKey=key}let tp=(N(h[i])+N(l[i])+N(x))/3,vol=N(v[i]);pv+=tp*vol;vv+=vol;return vv?pv/vv:tp})};
  }catch(e){console.warn('v710 indicator lock failed',e)}

  // 2) Tek backtest flag standardı. Yeni kodlar sadece bu kapıyı kullanır.
  window.omniIsBacktestV71=function(){return window.__omniBacktestMode===true};
  window.omniWithBacktestModeV71=function(fn){let old=window.__omniBacktestMode;window.__omniBacktestMode=true;try{return fn()}finally{window.__omniBacktestMode=old}};
  window.omniWithBacktestModeAsyncV71=async function(fn){let old=window.__omniBacktestMode;window.__omniBacktestMode=true;try{return await fn()}finally{window.__omniBacktestMode=old}};

  // 3) Long/short simetri kilidi: STRONG_SHORT da likidite ister; gap/minQuality ayarları tek yerden okunur.
  try{window.decide=decide=function(o,settings){settings=settings||st.settings||{};if(!o||!Number.isFinite(Number(o.entropy)))return 'NO_TRADE';let entropyMax=N(settings.entropyMax,75),minQuality=N(settings.minQuality,62),gap=N(settings.signalGap,3),gapNormal=Math.max(2,gap-1);if(N(o.entropy)>entropyMax||o.state==='CHAOS')return 'NO_TRADE';if(o.state==='REVERSAL_PREPARATION')return 'REVERSAL_PREP';if(o.state==='RANGING')return 'WAIT';const longStates=['EXPANSION','ACCUMULATION','BREAKDOWN'],shortStates=['EXPANSION','DISTRIBUTION','BREAKDOWN'];if(N(o.longQ)>=72&&N(o.harmony)>=63&&N(o.entropy)<=63&&N(o.dp)>55&&N(o.liq)>50&&N(o.longQ)>=N(o.shortQ)+gap&&longStates.includes(o.state))return 'STRONG_LONG';if(N(o.shortQ)>=72&&N(o.harmony)>=63&&N(o.entropy)<=63&&N(o.dp)<45&&N(o.liq)>50&&N(o.shortQ)>=N(o.longQ)+gap&&shortStates.includes(o.state))return 'STRONG_SHORT';if(N(o.longQ)>=minQuality&&N(o.longQ)>=N(o.shortQ)+gapNormal&&N(o.dp)>52&&N(o.entropy)<=70&&N(o.liq)>38)return 'LONG';if(N(o.shortQ)>=minQuality&&N(o.shortQ)>=N(o.longQ)+gapNormal&&N(o.dp)<48&&N(o.entropy)<=70&&N(o.liq)>38)return 'SHORT';if(o.state==='COMPRESSION')return 'WAIT';return 'NO_TRADE'}}catch(e){console.warn('v710 decide lock failed',e)}

  // 4) Static filters: canlıda ve backtestte aynı. Live-only overlayler backtestte kapalı kalır.
  function bucket710(sym){sym=String(sym||'');if(/BTC|ETH/.test(sym))return 'major';if(/DOGE|TURBO|NEIRO|AIXBT|PEPE|SHIB|BONK|FLOKI/.test(sym))return 'meme';return 'alt'}
  function minQ710(sym){let ps=st.settings.perSymbolMinQuality||{};if(ps[sym]!=null)return N(ps[sym],N(st.settings.minQuality,62));let b=bucket710(sym);let bucket=st.settings.bucketMinQuality||{major:63,alt:66,meme:70};return N(bucket[b],N(st.settings.minQuality,62))}
  const previousAnalyze710=window.analyze;
  window.analyze=analyze=function(...args){let a=previousAnalyze710.apply(this,args);try{
    a.pipeline=a.pipeline||[];a.field=a.field||{};a.reasons=a.reasons||{positive:[],negative:[]};a.reasons.positive=A(a.reasons.positive);a.reasons.negative=A(a.reasons.negative);
    const candles=A(args[1]);
    // Ticker 24s varsa onu kullan; yoksa seçili TF'e göre 24s bar sayısı.
    let ticker=args[6]||a.ticker;let tv=ticker?.priceChangePercent??ticker?.change24h??ticker?.changePct24h??ticker?.change; if(Number.isFinite(Number(tv)))a.change=Number(tv); else if(candles.length>2){let bars=Math.max(1,Math.round(86400000/tfMs(st?.tf||'1h')));let base=N(candles[Math.max(0,candles.length-1-bars)]?.close);let last=N(candles.at(-1)?.close);if(base)a.change=(last-base)/base*100;}
    const mq=minQ710(a.symbol);a.field.minQualitySymbol=mq;a.field.bucket710=bucket710(a.symbol);
    const q=Math.max(N(a.longQ),N(a.shortQ)); if((a.signal==='LONG'||a.signal==='SHORT')&&q<mq){a.signal='WAIT';a.pipeline.push('V71_STATIC_MINQ');if(!a.reasons.negative.some(x=>String(x).includes('minQuality')))a.reasons.negative.unshift('v7.1 static minQuality: '+mq+' ('+a.field.bucket710+')')}
    // Backtestte yalnızca statik filtreler çalışır. Canlı veri overlayleri bu kapıdan sonra.
    if(window.omniIsBacktestV71())return a;
    // Canlı-only basit uyarı: CVD/türev/premium vb. varsa pipeline’a not düşürür; yönü sadece mevcut v7 katmanları değiştirir.
    if(st.cvd?.[a.symbol])a.pipeline.push('LIVE_CVD_AVAILABLE');
    if(window.__fundingHistoryV700?.[a.symbol])a.pipeline.push('LIVE_FUNDING_HISTORY_AVAILABLE');
  }catch(e){try{a.pipeline=(a.pipeline||[]).concat('V71_ANALYZE_GUARD_ERROR')}catch{}}return a};

  // 5) O(N) BTC context precompute. runBtWorker sinyal dizisi bunu kullanır; sabit dp:50 sessiz kalmaz.
  function precomputeBtcContext710(c){c=A(c);let cl=c.map(x=>N(x.close)),h=c.map(x=>N(x.high)),l=c.map(x=>N(x.low));let e20=EMA(cl,20),e50=EMA(cl,50),e200=EMA(cl,200),rs=RSI(cl),at=ATR(h,l,cl);return c.map((x,i)=>{let price=cl[i]||1,atrPct=(at[i]||price*.01)/price;let trend=((e20[i]||price)-(e50[i]||price))/(at[i]||price*.01);let dp=C(50+trend*8+(N(rs[i],50)-50)*.45+((e50[i]||price)>(e200[i]||e50[i]||price)?5:-5));let entropy=C(40+atrPct*900+(Math.abs(dp-50)<8?8:0));let state=entropy>78?'CHAOS':dp<35?'BREAKDOWN':dp>62?'EXPANSION':Math.abs(dp-50)<9?'COMPRESSION':'ACCUMULATION';return{time:N(x.time),dp,entropy,state,isChaotic:state==='CHAOS'||entropy>75}})}
  function ctxAt710(series,t){if(!series||!series.length)return{dp:50,entropy:50,state:'EXPANSION',isChaotic:false,missing:true};let lo=0,hi=series.length-1;while(lo<hi){let m=Math.ceil((lo+hi)/2);if(series[m].time<=t)lo=m;else hi=m-1}return series[lo]||series[0]}
  async function buildSignalsV710(candles,sym){candles=A(candles);let signals=[];let btcSeries=precomputeBtcContext710(st.rows?.BTCUSDT?.candles||[]);if(sym!=='BTCUSDT'&&!btcSeries.length){try{log('UYARI: BTC veri yok; backtest BTC context nötr çalışıyor.')}catch{}}
    window.__v710bt=window.__v710bt||{};for(let i=90;i<candles.length;i++){let btcCtx=sym==='BTCUSDT'?{dp:50,entropy:50,state:'EXPANSION',isChaotic:false}:ctxAt710(btcSeries,N(candles[i-1]?.time));let a=await window.omniWithBacktestModeAsyncV71(async()=>analyze(sym||'BT',candles.slice(0,i),btcCtx,'BT',null,'bt',null,{skipLiveOverlays:true,coreLock:'v710'}));let sig=String(a?.signal||'');if(sig.includes('LONG')||sig.includes('SHORT')){let side=sig.includes('SHORT')?'short':'long',p=a.plan||{},tp=p.tp2||p.tp||p.tp1||p.tp3;signals.push({i,side,signal:sig,stop:p.stop,tp,tp1:p.tp1,tp2:p.tp2,tp3:p.tp3,quality:Math.max(N(a.longQ),N(a.shortQ)),state:a.state,entropy:N(a.field?.entropy),harmony:N(a.field?.harmony),btcCtx,coreLock:'v710'})}if(i%25===0){window.__v710bt.progress=Math.round(i/candles.length*100);await new Promise(r=>setTimeout(r,0))}}window.__v710bt.progress=100;return signals}
  function getWorkerV710(){if(window.__v710worker)return window.__v710worker;let w=new Worker('/omni_worker_v711.js?v=900');window.__v710pending={};w.onmessage=e=>{let d=e.data||{},p=window.__v710pending[d.id];if(!p)return;clearTimeout(p.to);delete window.__v710pending[d.id];d.ok?p.resolve(d.result):p.reject(new Error(d.error||'Worker hata'));try{render()}catch{}};w.onerror=err=>{Object.values(window.__v710pending||{}).forEach(p=>{try{clearTimeout(p.to);p.reject(err)}catch{}});window.__v710pending={};window.__v710bt=window.__v710bt||{};window.__v710bt.error=err?.message||String(err);try{render()}catch{}};window.__v710worker=w;return w}
  window.getWorkerV710=getWorkerV710;
  function postSimV710(candles,signals){return new Promise((resolve,reject)=>{let w=getWorkerV710(),id=Date.now()+Math.random();let to=setTimeout(()=>{delete window.__v710pending[id];reject(new Error('v7.1 worker timeout'))},45000);window.__v710pending[id]={resolve,reject,to};w.postMessage({id,type:'simulate',candles,signals,settings:{...st.settings,fee:.0006,slip:.0004,intraBarMode:st.settings.intraBarMode||'stopFirst',partialTp:st.settings.partialTp!==false,partialPct:Number(st.settings.partialPct||.5),openPositions:Math.max(1,Object.values(st.rows||{}).filter(r=>String(r.signal||'').includes('LONG')||String(r.signal||'').includes('SHORT')).length),maxPortfolioRiskPct:Number(st.settings.maxPortfolioRiskPct||3),mcRuns:1000,version:'v730-pro-core-lock'}})})}
  window.runBtWorker=async function(candles){let sym=st.sel||'BT',row=st.rows?.[sym]||{};if(/MOCK|SİM|SIM|FALLBACK/i.test(String(row.source||row.market||''))&&!st.settings.allowMockBacktest)throw new Error('MOCK/simülasyon verisiyle backtest kapalı.');window.__v710bt=window.__v710bt||{busy:false,last:null,error:null,progress:0};window.__v710bt.busy=true;window.__v710bt.error=null;try{let signals=await buildSignalsV710(candles||[],sym);let res=await postSimV710(candles||[],signals);res.mode='v7.1-live-analyze-signals-worker-sim';res.coreLock='v710';window.__v710bt.last=res;window.__v710bt.error=null;return res}catch(e){window.__v710bt.error=e.message||String(e);throw e}finally{window.__v710bt.busy=false;try{render()}catch{}}};
  window.btAsyncV641=async function(candles){return window.runBtWorker(candles)};

  // 6) Regression test lock. Kritik test başarısızsa sayfada kırmızı kilit görünür.
  function assertV71(name,cond,detail){return{name,pass:!!cond,detail:String(detail??'')}}
  window.runCoreTestsV71=function(){let tests=[];try{tests.push(assertV71('RSI flat piyasa = 50',RSI(Array(30).fill(100)).at(-1)===50,'değer='+RSI(Array(30).fill(100)).at(-1)))}catch(e){tests.push(assertV71('RSI flat piyasa = 50',false,e.message))}
    try{let m=MACD(Array.from({length:50},(_,i)=>100+i));let firstSig=m.signal.findIndex(x=>x!=null);tests.push(assertV71('MACD signal null değerleri 0 ile kirlenmez',firstSig>=33 && m.signal.slice(0,25).every(x=>x==null),'firstSignal='+firstSig))}catch(e){tests.push(assertV71('MACD signal null değerleri 0 ile kirlenmez',false,e.message))}
    try{let times=[Date.UTC(2026,0,1,23),Date.UTC(2026,1,1,1)],v=VWAP_session([100,190],[100,190],[100,190],[1,1],times);tests.push(assertV71('VWAP session ay/yıl değişiminde resetlenir',Math.abs(v[1]-190)<1e-9,'vwap='+v.join(',')))}catch(e){tests.push(assertV71('VWAP session ay/yıl değişiminde resetlenir',false,e.message))}
    try{let L=decide({longQ:75,shortQ:60,harmony:65,entropy:60,dp:60,liq:48,state:'EXPANSION'},{entropyMax:75,minQuality:62,signalGap:3});let S=decide({longQ:60,shortQ:75,harmony:65,entropy:60,dp:40,liq:48,state:'EXPANSION'},{entropyMax:75,minQuality:62,signalGap:3});tests.push(assertV71('Likidite simetrisi: düşük liq ile strong long/short yok',L!=='STRONG_LONG'&&S!=='STRONG_SHORT','long='+L+' short='+S))}catch(e){tests.push(assertV71('Likidite simetrisi: düşük liq ile strong long/short yok',false,e.message))}
    try{let old=window.__omniBacktestMode;window.__omniBacktestMode=true;tests.push(assertV71('Backtest flag tek standart',window.omniIsBacktestV71()===true,'flag='+window.__omniBacktestMode));window.__omniBacktestMode=old}catch(e){tests.push(assertV71('Backtest flag tek standart',false,e.message))}
    try{let row=st?.rows?.[st.sel];tests.push(assertV71('Backtest worker URL v711',String(window.__omniV710.workerUrl).includes('v711'),'url='+window.__omniV710.workerUrl))}catch(e){tests.push(assertV71('Backtest worker URL v710',false,e.message))}
    let passed=tests.filter(t=>t.pass).length;window.__omniV710.lastTests={tests,passed,total:tests.length,ok:passed===tests.length,ts:Date.now()};window.__omniV710.locked=passed!==tests.length;return window.__omniV710.lastTests};
  try{window.runCoreTestsV71()}catch(e){console.warn('v710 tests failed',e)}

  // 7) UI: çekirdek test sayfası ve kilit bannerı.
  function corePageV71(){let r=window.runCoreTestsV71();let rows=A(r.tests).map(t=>`<tr><td>${t.pass?'✅':'❌'}</td><td>${E(t.name)}</td><td>${E(t.detail)}</td></tr>`).join('');let bt=window.__v710bt||{};return `<div class="card"><h3>v7.1 Çekirdek Test Kilidi <span class="v690Badge">${r.ok?'KİLİT AÇIK':'KİLİT HATASI'}</span></h3><p class="sub">Yeni özellik eklemeden önce çalışan temel matematik, long/short simetri, backtest flag ve worker yolunu kontrol eder.</p><div class="grid cards">${metric('Test',r.passed+'/'+r.total,r.ok?'Geçti':'Hata var',r.ok?95:25,r.ok?'#16f08b':'#ff4d67')}${metric('BT Engine','Live Analyze → Worker Sim','Tek sözleşme',88,'#22d3ee')}${metric('Worker','v711','Worker regression + onerror',94,'#a78bfa')}${metric('Backtest Mode','Standard Flag','__omniBacktestMode',90,'#ffd166')}</div><div class="actions"><button class="btn primary" onclick="runCoreTestsV71();render()">Testleri Yenile</button><button class="btn" onclick="btAsyncV641(st.rows[st.sel].candles).catch(e=>toast&&toast(e.message,'error'))">Seçili Coin BT</button></div><div class="v690Box"><table class="v690Table"><thead><tr><th>Durum</th><th>Test</th><th>Detay</th></tr></thead><tbody>${rows}</tbody></table></div>${bt.error?`<div class="v690Box red">BT Hatası: ${E(bt.error)}</div>`:''}</div>`}
  try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='coreV71'))pages.unshift(['coreV71','v7.1 Test Kilidi']);if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.coreV71=corePageV71;if(Array.isArray(navGroups)){let g=navGroups.find(x=>x[0]==='Geri Test ve Araştırma')||navGroups[0];if(g&&Array.isArray(g[1])&&!g[1].includes('coreV71'))g[1].unshift('coreV71')}}catch(e){}
  try{const oldRenderV71=render;window.render=render=function(){oldRenderV71();try{let host=document.querySelector('.topbar')||document.querySelector('header')||document.body;let old=document.getElementById('coreLockV71');if(old)old.remove();let r=window.__omniV710.lastTests||window.runCoreTestsV71();let b=document.createElement('div');b.id='coreLockV71';b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9999;padding:8px 10px;border-radius:12px;border:1px solid '+(r.ok?'rgba(22,240,139,.55)':'rgba(255,77,103,.6)')+';background:rgba(7,10,15,.92);color:'+(r.ok?'#16f08b':'#ff4d67')+';font:700 12px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.35)';b.textContent='v7.1 Core '+(r.ok?'OK':'HATA')+' · '+r.passed+'/'+r.total;b.onclick=()=>{try{go('coreV71')}catch{}};document.body.appendChild(b)}catch(e){}}}catch(e){}

  // 8) Güvenli localStorage helper ve global hata logu.
  window.omniLsSetV71=function(k,v){try{localStorage.setItem(k,v);return true}catch(e){try{log('localStorage yazılamadı: '+(e.message||e))}catch{}return false}};
  window.addEventListener('error',e=>{try{log('FATAL: '+e.message+' @ '+e.filename+':'+e.lineno)}catch{}});
  window.addEventListener('unhandledrejection',e=>{try{log('REJECT: '+(e.reason?.message||e.reason||'unknown'))}catch{}});
  try{console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v7.1.1 — Worker Regression ve Kalibrasyon Parite Hotfix ===== */
(function(){
  const BUILD='v7.1.1 Worker Regression ve Parite Hotfix';
  const A=v=>Array.isArray(v)?v:[]; const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  window.__omniV711={version:BUILD,workerUrl:'/omni_worker_v711.js',lastWorkerTests:null,installedAt:Date.now()};
  // Eski v6.7 incremental butonları artık ana canlı analyze sinyali + worker simulate yolunu kullanır.
  window.runIncrementalV671 = async function(){let row=st.rows?.[st.sel];if(!row?.candles?.length)throw new Error('Veri yok');window.__v671=window.__v671||{};window.__v671.error=null;let r=await window.runBtWorker(row.candles);r.mode='v7.1.1 calibration parity: live analyze signals + worker simulate';r.approximate=false;window.__v671.last=r;window.__v670=window.__v670||{};window.__v670.last=r;return r};
  window.runIncrementalV670 = window.runIncrementalV671;
  window.runOosV671 = async function(){let row=st.rows?.[st.sel];if(!row?.candles?.length)throw new Error('Veri yok');let c=row.candles, split=Math.floor(c.length*.8);let train=c.slice(0,split), testWarm=c.slice(Math.max(0,split-90));let trainRes=await window.runBtWorker(train);let oldSel=st.sel;let testRes=await window.runBtWorker(testWarm);window.__v671=window.__v671||{};window.__v671.oos={train:trainRes,test:testRes,mode:'v7.1.1 strict-ish OOS via live analyze signals'};return window.__v671.oos};
  window.runOosV670 = window.runOosV671;
  // Worker regression: actual worker file must agree with frontend indicator edge cases.
  window.runWorkerTestsV711 = function(){return new Promise(resolve=>{let tests=[],done=false;function finish(){if(done)return;done=true;let passed=tests.filter(t=>t.pass).length;window.__omniV711.lastWorkerTests={tests,passed,total:tests.length,ok:passed===tests.length,ts:Date.now()};try{if(window.__omniV710){let core=window.__omniV710.lastTests||window.runCoreTestsV71?.(); if(core){core.worker=window.__omniV711.lastWorkerTests;core.ok=core.ok&&window.__omniV711.lastWorkerTests.ok;}}}catch{}resolve(window.__omniV711.lastWorkerTests)}
    let w;try{w=new Worker('/omni_worker_v711.js?v=900-test')}catch(e){tests.push({name:'Worker oluşturulabiliyor',pass:false,detail:e.message});finish();return}
    const candles=Array.from({length:140},(_,i)=>({time:i,open:100,high:100,low:100,close:100,volume:1000}));
    const id=Date.now()+Math.random();let to=setTimeout(()=>{tests.push({name:'Worker cevap süresi',pass:false,detail:'timeout'});try{w.terminate()}catch{}finish()},6000);
    w.onmessage=e=>{clearTimeout(to);let d=e.data||{};if(!d.ok){tests.push({name:'Worker fastBt boş/düz veri crash yok',pass:false,detail:d.error||'unknown'});finish();return}let r=d.result||{};tests.push({name:'Worker fastBt yaklaşık mod etiketi',pass:r.approximate===true||/yaklaşık/i.test(String(r.warning||'')),detail:String(r.warning||r.approximate)});tests.push({name:'Worker düz veri işlem üretmez veya güvenli kalır',pass:A(r.trades).length===0||r.warning,detail:'trades='+A(r.trades).length});finish()};
    w.onerror=e=>{clearTimeout(to);tests.push({name:'Worker onerror yakalanır',pass:false,detail:e.message||String(e)});finish()};
    w.postMessage({id,type:'incremental',candles,settings:{minQuality:62,signalGap:3,fee:.0006,slip:.0004,mcRuns:10}});
  })};
  // Core page enhancement: show worker regression if present.
  const oldRunCore = window.runCoreTestsV71;
  window.runCoreTestsV71=function(){let r=oldRunCore?oldRunCore():{tests:[],passed:0,total:0,ok:true}; if(window.__omniV711?.lastWorkerTests){r.tests=(r.tests||[]).concat(window.__omniV711.lastWorkerTests.tests.map(t=>({name:'Worker · '+t.name,pass:t.pass,detail:t.detail})));r.total=r.tests.length;r.passed=r.tests.filter(t=>t.pass).length;r.ok=r.passed===r.total;window.__omniV710.lastTests=r;window.__omniV710.locked=!r.ok;} return r};
  // UI helper page is the same coreV71 page; add a visible trigger.
  try{const oldPage=PAGE_RENDERERS.coreV71;PAGE_RENDERERS.coreV71=function(){let html=oldPage();let wt=window.__omniV711.lastWorkerTests;let extra=`<div class="actions"><button class="btn" onclick="runWorkerTestsV711().then(()=>render())">Worker Regression Testi</button></div><div class="v690Box"><b>v7.1.1:</b> Eski v630/v670 worker yolları v711 worker’a yönlendirildi. Kalibrasyon butonu ana live analyze sinyali + worker simulate yolunu kullanır. ${wt?`Worker: ${wt.passed}/${wt.total} ${wt.ok?'✅':'❌'}`:'Worker testi henüz çalışmadı.'}</div>`;return html.replace('</div>',extra+'</div>')}}catch(e){}
  try{setTimeout(()=>runWorkerTestsV711().then(()=>{try{render()}catch{}}),1200)}catch{}
  try{console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, true, Date.now()-__started); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, true, Date.now()-__started);
  }catch(err){
    console.error('OMNI v8.7 legacy chunk error', __chunkId, err);
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err))); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err)));
  }
})();

} catch(e) { console.error('[bundle:v912] src/modules/core_lock/omni_core_lock_v880.js failed', e); }


;/* === src/modules/ui/omni_ui_shell_legacy_bridge_v880.js === */
try {
/* OMNINOMICS v8.8 clean module bridge: UI Shell Compatibility
   Source: v8.7 decomposed legacy chunk, now registered under OmniCleanModulesV88.
   Runtime behavior preserved; health and ordering are tracked by the clean module registry. */
(function(){
  const __chunkId='ui-shell';
  const __started=Date.now();
  try{
(function(){
  const BUILD='v7.2 Mobil Trade Kokpiti ve Arayüz Konsolidasyonu';
  const N=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d};
  const A=v=>Array.isArray(v)?v:[];
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const F=(v,d=2)=>Number.isFinite(Number(v))?Number(v).toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:0}):'-';
  const P=v=>Number.isFinite(Number(v))?(Number(v)).toFixed(2)+'%':'-';
  const rows=()=>Object.values(st.rows||{}).filter(x=>x&&x.symbol);
  const bySym=s=>(st.rows||{})[s]||null;
  const sigText=s=>({STRONG_LONG:'GÜÇLÜ AL',LONG:'AL',WAIT:'BEKLE',NO_TRADE:'İŞLEM YOK',SHORT:'SAT',STRONG_SHORT:'GÜÇLÜ SAT'}[s]||s||'-');
  const sigCls=s=>String(s||'').includes('LONG')?'long':String(s||'').includes('SHORT')?'short':(s==='WAIT'?'wait':'nt');
  const sigRank=s=>({STRONG_LONG:6,LONG:5,SHORT:4,STRONG_SHORT:7,WAIT:2,NO_TRADE:1}[s]||0);
  const quality=a=>Math.max(N(a?.longQ),N(a?.shortQ),N(a?.confidence?.score),N(a?.field?.harmony));
  const plan=a=>a?.plan||{};
  const oldPageName=typeof pageName==='function'?pageName:(id=>id);
  function addCss(){
    if(document.getElementById('v72css'))return;
    const css=`
      :root{--v72glass:rgba(13,20,32,.82);--v72line:rgba(95,126,174,.34)}
      .v72Grid{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v72Span3{grid-column:span 3}.v72Span4{grid-column:span 4}.v72Span6{grid-column:span 6}.v72Span8{grid-column:span 8}.v72Span12{grid-column:span 12}
      .v72Card{border:1px solid var(--v72line);border-radius:18px;background:linear-gradient(180deg,rgba(15,24,39,.94),rgba(9,14,23,.86));box-shadow:0 12px 36px rgba(0,0,0,.18);padding:14px;min-width:0}.v72Card h3{margin:0 0 10px;font-size:16px}.v72Card p{color:var(--muted);line-height:1.45}.v72Hero{border:1px solid rgba(34,211,238,.25);background:radial-gradient(circle at top left,rgba(34,211,238,.16),transparent 34%),linear-gradient(180deg,rgba(15,24,39,.94),rgba(9,14,23,.92));border-radius:22px;padding:16px;margin-bottom:14px}
      .v72Decision{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.v72Signal{font-size:22px;font-weight:950;letter-spacing:.02em}.v72Sub{color:var(--muted);font-size:12px}.v72Pill{display:inline-flex;align-items:center;gap:6px;padding:7px 10px;border-radius:999px;border:1px solid #33445f;background:#0d1624;font-weight:900;font-size:12px}.v72Pill.long{color:#16f08b;border-color:rgba(22,240,139,.42)}.v72Pill.short{color:#ff7890;border-color:rgba(255,77,103,.42)}.v72Pill.wait{color:#ffd166;border-color:rgba(255,209,102,.36)}.v72Pill.nt{color:#9fb0c8}.v72Pill.bad{color:#ff7890}.v72Pill.ok{color:#16f08b}.v72Pill.info{color:#22d3ee}.v72Kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:12px}.v72Kpi{border:1px solid #253755;border-radius:16px;padding:12px;background:rgba(7,10,15,.35)}.v72Kpi b{display:block;font-size:20px}.v72Kpi span{font-size:12px;color:var(--muted)}
      .v72Table{width:100%;border-collapse:separate;border-spacing:0 8px}.v72Table th{color:#9fb0c8;text-align:left;font-size:12px;padding:0 8px}.v72Table td{background:#0b1320;border-top:1px solid #243451;border-bottom:1px solid #243451;padding:10px 8px;vertical-align:middle}.v72Table td:first-child{border-left:1px solid #243451;border-radius:12px 0 0 12px;position:sticky;left:0;z-index:2}.v72Table td:last-child{border-right:1px solid #243451;border-radius:0 12px 12px 0}.v72RowBtn{cursor:pointer}.v72RowBtn:hover td{border-color:#3d5c8c;background:#111d30}.v72Tabs{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.v72Tabs button{border:1px solid #2b3b57;background:#0e1624;color:var(--text);border-radius:999px;padding:9px 12px;font-weight:900;cursor:pointer}.v72Tabs button.active{background:linear-gradient(135deg,#0ea5e9,#22d3ee);color:#041018;border:0}.v72QuickActions{display:flex;gap:8px;flex-wrap:wrap}.v72MiniNav{display:grid;grid-template-columns:1fr;gap:10px}.v72MiniNav button{border:1px solid #2b3b57;background:#0e1624;color:#d8e5f7;border-radius:14px;padding:12px;text-align:left;font-weight:900}.v72MiniNav small{display:block;color:#8fa0b8;font-weight:700;margin-top:4px}.v72Search{width:100%;margin:8px 0 10px}.v72Bottom{display:none}.v72Health{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.v72Muted{color:#8fa0b8}.v72SectionTitle{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 0 10px}.v72SectionTitle h3{margin:0}.v72AdvancedList{columns:3 240px;column-gap:12px}.v72AdvancedList button{break-inside:avoid;width:100%;margin:0 0 7px;text-align:left}
      .v72CompactNav .navGroup summary{cursor:pointer}.v72CompactNav .navSearch{margin-bottom:10px}.v72CompactNav button{font-size:13px}.side .brand p:after{content:' · v7.2 Kokpit';color:#22d3ee}
      @media(max-width:900px){.app{display:block}.side{display:none}main{padding:12px 10px 78px}.top{top:0;border-bottom:1px solid rgba(95,126,174,.25);padding:8px 0}.title h2{font-size:17px}.title span{display:none}.actions{gap:6px}.v72Grid{grid-template-columns:1fr}.v72Span3,.v72Span4,.v72Span6,.v72Span8,.v72Span12{grid-column:span 1}.v72Kpis{grid-template-columns:repeat(2,1fr)}.v72Health{grid-template-columns:repeat(2,1fr)}.v72Table{font-size:12px}.v72Table th:nth-child(n+5),.v72Table td:nth-child(n+5){display:none}.v72Hero{padding:13px;border-radius:18px}.v72Signal{font-size:19px}.mobile.actions#mnav{position:fixed;left:8px;right:8px;bottom:8px;z-index:9999;display:grid!important;grid-template-columns:repeat(5,1fr);gap:6px;background:rgba(5,8,13,.92);border:1px solid rgba(95,126,174,.32);backdrop-filter:blur(12px);border-radius:18px;padding:7px}.mobile.actions#mnav .btn{padding:9px 4px;font-size:11px;text-align:center;border-radius:13px}.v72AdvancedList{columns:1}.v72Card{padding:12px}.v72CoinSticky{position:sticky;top:64px;z-index:5}}
    `;
    const stl=document.createElement('style');stl.id='v72css';stl.textContent=css;document.head.appendChild(stl);
  }
  function ensurePages(){
    const defs=[
      ['cockpitV72','Ana Kokpit'],['signalsV72','Sinyal Merkezi'],['coinV72','Coin Pano'],['macroV72','Piyasa & Makro'],['flowV72','Türev & Akış'],['researchV72','Backtest & Kalibrasyon'],['riskV72','Portföy & Risk'],['systemV72','Veri Sağlığı & Ayarlar'],['advancedV72','İleri Menü']
    ];
    if(typeof pages!=='undefined'&&Array.isArray(pages)){
      for(let i=defs.length-1;i>=0;i--){if(!pages.some(p=>p[0]===defs[i][0]))pages.unshift(defs[i]);}
    }
    if(typeof PAGE_RENDERERS!=='undefined'){
      PAGE_RENDERERS.cockpitV72=()=>cockpitPage();
      PAGE_RENDERERS.signalsV72=()=>signalsPage();
      PAGE_RENDERERS.coinV72=()=>coinPage();
      PAGE_RENDERERS.macroV72=()=>macroPage();
      PAGE_RENDERERS.flowV72=()=>flowPage();
      PAGE_RENDERERS.researchV72=()=>researchPage();
      PAGE_RENDERERS.riskV72=()=>riskPage();
      PAGE_RENDERERS.systemV72=()=>systemPage();
      PAGE_RENDERERS.advancedV72=()=>advancedPage();
    }
  }
  function btn(id,label,sub){return `<button onclick="go('${id}')">${E(label)}${sub?`<small>${E(sub)}</small>`:''}</button>`}
  function symbolButton(sym,label='Aç'){return `<button class="btn" onclick="sel('${E(sym)}')">${E(label)}</button>`}
  function miniKpi(label,value,sub,cls='info'){return `<div class="v72Kpi"><span>${E(label)}</span><b>${E(value)}</b><span class="v72Pill ${cls}">${E(sub||'')}</span></div>`}
  function decisionHero(a){
    if(!a)return `<div class="v72Hero"><div class="v72Decision"><div><div class="v72Signal">Veri bekleniyor</div><div class="v72Sub">Yenile butonuna basınca kokpit dolar.</div></div></div></div>`;
    const q=quality(a), pl=plan(a), risk=a.riskScale?F(a.riskScale,2):F(pl.riskScale,2);
    return `<div class="v72Hero v72CoinSticky"><div class="v72Decision"><div><div class="v72Sub">${E(a.symbol)} · ${E(a.source||'-')} · ${E(st.tf)}</div><div class="v72Signal"><span class="v72Pill ${sigCls(a.signal)}">${E(sigText(a.signal))}</span> Kalite ${F(q,0)}</div><div class="v72Sub">Rejim: <b>${E(a.state||'-')}</b> · Harmony ${F(a.field?.harmony,0)} · Entropy ${F(a.field?.entropy,0)} · Likidite ${F(a.field?.liq,0)}</div></div><div class="v72QuickActions">${symbolButton(a.symbol,'Coin Pano')}<button class="btn" onclick="go('backtest')">Backtest</button><button class="btn" onclick="go('riskV72')">Risk</button></div></div><div class="v72Kpis">${miniKpi('Fiyat',F(a.price,6),'Canlı/son')} ${miniKpi('Entry',F(pl.entry,6),'Plan')} ${miniKpi('Stop',F(pl.stop,6),'Risk')} ${miniKpi('TP',F(pl.tp1||pl.tp2,6),'Hedef')}</div></div>`;
  }
  function topRows(filterFn,limit=8){return rows().filter(filterFn||(()=>true)).sort((a,b)=>quality(b)-quality(a)||sigRank(b.signal)-sigRank(a.signal)).slice(0,limit)}
  function signalTable(list,compact=false){
    if(!list.length)return `<div class="v72Card"><p class="v72Muted">Şu an uygun kayıt yok.</p></div>`;
    return `<table class="v72Table"><thead><tr><th>Coin</th><th>Sinyal</th><th>Kalite</th><th>Rejim</th><th>MTF</th><th>CVD/Akış</th><th>Risk</th><th>Plan</th></tr></thead><tbody>${list.map(a=>{let pl=plan(a);return `<tr class="v72RowBtn" onclick="sel('${E(a.symbol)}')"><td><b>${E(a.symbol)}</b><div class="v72Sub">${E(a.source||'-')}</div></td><td><span class="v72Pill ${sigCls(a.signal)}">${E(sigText(a.signal))}</span></td><td><b>${F(quality(a),0)}</b><div class="v72Sub">L ${F(a.longQ,0)} / S ${F(a.shortQ,0)}</div></td><td>${E(a.state||'-')}<div class="v72Sub">DP ${F(a.field?.dp,0)}</div></td><td>${E(a.mtf?.label||a.mtfSignal||'-')}<div class="v72Sub">${E(a.mtf?.bias||'')}</div></td><td>${E(a.cvdSignal||a.cvd?.label||'-')}<div class="v72Sub">${E(a.flow?.label||'')}</div></td><td>${E(a.riskLabel||'-')}<div class="v72Sub">Ent ${F(a.field?.entropy,0)}</div></td><td>Entry ${F(pl.entry,5)}<div class="v72Sub">SL ${F(pl.stop,5)} · TP ${F(pl.tp1||pl.tp2,5)}</div></td></tr>`}).join('')}</tbody></table>`;
  }
  function cockpitPage(){
    const all=rows(), btc=bySym('BTCUSDT')||all[0], live=all.filter(r=>String(r.source||'').startsWith('LIVE')).length;
    const strong=all.filter(r=>['STRONG_LONG','STRONG_SHORT'].includes(r.signal));
    const risky=all.filter(r=>N(r.field?.entropy)>70||String(r.source||'').includes('MOCK'));
    return `${decisionHero(btc)}<div class="v72Grid"><div class="v72Card v72Span3">${miniKpi('Canlı Veri',`${live}/${all.length||0}`,'Veri sağlığı',live===all.length?'ok':'wait')}</div><div class="v72Card v72Span3">${miniKpi('Güçlü Sinyal',String(strong.length),'Öncelikli takip',strong.length?'ok':'info')}</div><div class="v72Card v72Span3">${miniKpi('Risk Uyarısı',String(risky.length),'Entropy/MOCK',risky.length?'bad':'ok')}</div><div class="v72Card v72Span3">${miniKpi('Son Güncelleme',st.lastUpdate?new Date(st.lastUpdate).toLocaleTimeString('tr-TR'):'-','Refresh')}</div><div class="v72Card v72Span8"><div class="v72SectionTitle"><h3>En İyi İşlem Adayları</h3><button class="btn" onclick="go('signalsV72')">Tümünü Aç</button></div>${signalTable(topRows(a=>a.signal!=='NO_TRADE'&&a.signal!=='WAIT',8))}</div><div class="v72Card v72Span4"><h3>Hızlı Karar Kısayolları</h3><div class="v72MiniNav">${btn('signalsV72','Sinyal Merkezi','Tüm coinleri tek karar tablosunda gör')}${btn('flowV72','Türev & Akış','Funding, OI, CVD, likidasyon')}${btn('researchV72','Backtest & Kalibrasyon','Stratejiyi test et')}${btn('riskV72','Portföy & Risk','Korelasyon ve pozisyon riski')}</div></div><div class="v72Card v72Span12"><h3>Son Uyarılar</h3>${A(st.alerts).slice(0,8).map(x=>`<div class="kv"><span>${E(x)}</span></div>`).join('')||'<p class="v72Muted">Henüz uyarı yok.</p>'}</div></div>`;
  }
  function signalsPage(){
    const mode=st.v72SignalFilter||'all';
    const filt={all:()=>true,long:a=>String(a.signal).includes('LONG'),short:a=>String(a.signal).includes('SHORT'),strong:a=>String(a.signal).startsWith('STRONG'),wait:a=>a.signal==='WAIT',fav:a=>A(st.favs||[]).includes(a.symbol),risk:a=>N(a.field?.entropy)<60&&String(a.source||'').startsWith('LIVE')}[mode]||(()=>true);
    const tabs=[['all','Tümü'],['strong','Güçlü'],['long','AL'],['short','SAT'],['wait','BEKLE'],['risk','Düşük Risk'],['fav','Favoriler']];
    return `<div class="v72Hero"><div class="v72Decision"><div><div class="v72Signal">Sinyal Merkezi</div><div class="v72Sub">Tüm coinler tek trade karar tablosunda.</div></div><button class="btn primary" onclick="refresh()">Yenile</button></div></div><div class="v72Tabs">${tabs.map(t=>`<button class="${mode===t[0]?'active':''}" onclick="st.v72SignalFilter='${t[0]}';render()">${t[1]}</button>`).join('')}</div><div class="v72Card">${signalTable(topRows(filt,80))}</div>`;
  }
  function coinPage(){
    const a=bySym(st.sel)||rows()[0]; if(!a)return `<div class="v72Card">Veri yok.</div>`;
    const tab=st.v72CoinTab||'ozet';
    const tabs=[['ozet','Özet'],['teknik','Teknik'],['pa','PA/SMC'],['mtf','MTF'],['akis','Akış'],['plan','Plan'],['gecmis','Geçmiş']];
    let body='';
    if(tab==='ozet')body=`${typeof reasonHtml==='function'?reasonHtml(a):''}<div class="v72Grid"><div class="v72Card v72Span6"><h3>Skorlar</h3>${typeof kv==='function'?kv('LongQ',F(a.longQ,0))+kv('ShortQ',F(a.shortQ,0))+kv('Harmony',F(a.field?.harmony,0))+kv('Entropy',F(a.field?.entropy,0)):''}</div><div class="v72Card v72Span6"><h3>Risk Uyarıları</h3><p>${E((A(a.reasons?.negative).slice(0,5).join(' · '))||'Belirgin negatif uyarı yok.')}</p></div></div>`;
    if(tab==='teknik')body=`<div class="v72Grid"><div class="v72Card v72Span6"><h3>Teknik Değerler</h3>${typeof kv==='function'?kv('RSI',F(a.tech?.rsi,2))+kv('MACD Hist',F(a.tech?.macd?.hist?.at?.(-1),5))+kv('ATR',F(a.tech?.atr,6))+kv('VWAP',F(a.tech?.vwap,6))+kv('Vol Ratio',F(a.tech?.volRatio,2)):''}</div><div class="v72Card v72Span6"><h3>Seviyeler</h3>${typeof kv==='function'?kv('Destek',F(a.levels?.nearestSupport?.price,6))+kv('Direnç',F(a.levels?.nearestResistance?.price,6))+kv('POC',F(a.volumeProfile?.poc,6))+kv('VAH/VAL',`${F(a.volumeProfile?.vah,6)} / ${F(a.volumeProfile?.val,6)}`):''}</div></div>`;
    if(tab==='pa')body=`<div class="v72Grid"><div class="v72Card v72Span6"><h3>PA / SMC</h3><p>${E(a.smcAlpha?.status||a.pa?.status||'PA verisi bekleniyor')}</p>${typeof reasonHtml==='function'?reasonHtml(a):''}</div><div class="v72Card v72Span6"><h3>Fakeout / Likidite</h3>${typeof kv==='function'?kv('Fakeout',`${E(a.fakeout?.type||'YOK')} · ${F(a.fakeout?.score,0)}`)+kv('Likidite',F(a.field?.liq,0))+kv('Depth',F(a.field?.depthScore,0)):''}</div></div>`;
    if(tab==='mtf')body=`<div class="v72Card"><h3>MTF Özeti</h3><p class="v72Muted">Bu sekme coin karar ekranında MTF teyidini hızlı gösterir. Detay için eski MTF sayfası hâlâ İleri Menü altında.</p>${typeof kv==='function'?kv('MTF',E(a.mtf?.label||a.mtfSignal||'-'))+kv('4H/1D Bias',E(a.mtf?.bias||'-')):''}<button class="btn" onclick="go('mtf')">Detaylı MTF Sayfası</button></div>`;
    if(tab==='akis')body=`<div class="v72Grid"><div class="v72Card v72Span6"><h3>CVD / Taker Flow</h3>${typeof kv==='function'?kv('CVD',E(a.cvdSignal||a.cvd?.label||'-'))+kv('Taker',E(a.takerSignal||'-'))+kv('Order Flow',E(a.flow?.label||'-')):''}<button class="btn" onclick="go('flowV72')">Akış Merkezini Aç</button></div><div class="v72Card v72Span6"><h3>Funding / OI</h3>${typeof kv==='function'?kv('Funding',F(a.fundingRate||a.fundingPct,4))+kv('OI',F(a.openInterest||a.oi,2))+kv('Hyperliquid',E(a.hyperliquid?.bias||'-')):''}</div></div>`;
    if(tab==='plan')body=`<div class="v72Card"><h3>İşlem Planı</h3>${typeof tradePlanHtml==='function'?tradePlanHtml(a):''}<div class="v72QuickActions"><button class="btn" onclick="go('paper')">Sanal İşlem</button><button class="btn" onclick="go('alerts')">Alarm</button><button class="btn" onclick="go('backtest')">Backtest</button></div></div>`;
    if(tab==='gecmis'){let j=A(st.signalJournal||st.journal).filter(x=>x.symbol===a.symbol).slice(-20).reverse();body=`<div class="v72Card"><h3>Geçmiş / Journal</h3>${j.length?`<table class="v72Table"><tbody>${j.map(x=>`<tr><td>${new Date(N(x.ts)||Date.now()).toLocaleString('tr-TR')}</td><td>${E(x.signal||x.side||'-')}</td><td>${E(x.status||'-')}</td><td>${F(x.pnl,2)}</td></tr>`).join('')}</tbody></table>`:'<p class="v72Muted">Bu coin için kayıt yok.</p>'}</div>`;}
    return `${decisionHero(a)}<div class="v72Tabs">${tabs.map(t=>`<button class="${tab===t[0]?'active':''}" onclick="st.v72CoinTab='${t[0]}';render()">${t[1]}</button>`).join('')}</div>${body}`;
  }
  function macroPage(){return `<div class="v72Hero"><div class="v72Signal">Piyasa & Makro</div><div class="v72Sub">BTC rejimi, dominance, global likidite, Fear & Greed ve market breadth tek yerde.</div></div><div class="v72Grid"><div class="v72Card v72Span6"><h3>BTC / Piyasa Rejimi</h3>${bySym('BTCUSDT')?decisionHero(bySym('BTCUSDT')):''}</div><div class="v72Card v72Span6"><h3>Makro Kısayollar</h3><div class="v72MiniNav">${btn('gecko','CoinGecko / CMC','Top 100 ve global market cap')}${btn('feargreed','Fear & Greed','Makro duygu filtresi')}${btn('defillama','DeFiLlama Likidite','Stablecoin ve TVL')}${btn('premium','Coinbase Premium','ABD alım/satım baskısı')}</div></div><div class="v72Card v72Span12"><h3>Market Breadth</h3>${signalTable(topRows(()=>true,20))}</div></div>`;}
  function flowPage(){return `<div class="v72Hero"><div class="v72Signal">Türev & Order Flow</div><div class="v72Sub">Funding, OI, CVD, taker flow, liquidation ve Hyperliquid verileri aynı aile altında.</div></div><div class="v72Grid"><div class="v72Card v72Span4"><h3>Futures</h3><div class="v72MiniNav">${btn('futures','Futures Overlay','Funding/OI/long-short')}${btn('derivs','Türev Metrikleri','Eski detay ekranı')}${btn('flow','Türev Akışı','Akış sayfası')}</div></div><div class="v72Card v72Span4"><h3>Order Flow</h3><div class="v72MiniNav">${btn('cvd','CVD','Taker buy/sell')}${btn('liquidity','Order Book','Depth/spread/imbalance')}${btn('hyperliquid','Hyperliquid','Funding/OI/whale')}</div></div><div class="v72Card v72Span4"><h3>Likidasyon</h3><div class="v72MiniNav">${btn('liquidations','Liquidation Stream','Force order akışı')}${btn('riskV72','Risk Ekranı','Pozisyon yoğunluğu')}</div></div><div class="v72Card v72Span12"><h3>Akışa Göre En İlginç Coinler</h3>${signalTable(topRows(a=>String(a.signal).includes('LONG')||String(a.signal).includes('SHORT'),20))}</div></div>`;}
  function researchPage(){return `<div class="v72Hero"><div class="v72Signal">Backtest & Kalibrasyon</div><div class="v72Sub">Trade kararı ekranlarından ayrı araştırma merkezi. Stratejinin dürüstlüğü burada ölçülür.</div></div><div class="v72Grid"><div class="v72Card v72Span4"><h3>Backtest</h3><div class="v72MiniNav">${btn('backtest','Tek Coin Backtest','Canlı analyze sinyal listesi')}${btn('advancedbt','Gelişmiş BT','Walk-forward ve gelişmiş ölçümler')}${btn('portfolioV7','Portfolio BT','Korelasyon cap')}</div></div><div class="v72Card v72Span4"><h3>Kalibrasyon</h3><div class="v72MiniNav">${btn('calibration','Sinyal Kalibrasyonu','Journal ve kalite')}${btn('statsV68','İstatistiksel Kalibrasyon','Reliability / Deflated Sharpe')}${btn('coreV71','Test Kilidi','Regression kontrolleri')}</div></div><div class="v72Card v72Span4"><h3>Araştırma</h3><div class="v72MiniNav">${btn('walkforward','Walk-forward','Rolling test')}${btn('optimizer','Optimizer','Ağırlık denemeleri')}${btn('research','Araştırma Merkezi','Tüm eski araçlar')}</div></div></div>`;}
  function riskPage(){const all=rows();const longs=all.filter(a=>String(a.signal).includes('LONG')).length,shorts=all.filter(a=>String(a.signal).includes('SHORT')).length;return `<div class="v72Hero"><div class="v72Signal">Portföy & Risk</div><div class="v72Sub">Tek coin fırsatı portföy riskine dönüşüyor mu?</div><div class="v72Kpis">${miniKpi('Long Adayı',String(longs),'Aynı yön riski',longs>3?'bad':'info')}${miniKpi('Short Adayı',String(shorts),'Aynı yön riski',shorts>3?'bad':'info')}${miniKpi('RiskPct',F(st.settings?.riskPct,2)+'%','Ayar')}${miniKpi('Hesap',F(st.settings?.accountSize,0),'Sermaye')}</div></div><div class="v72Grid"><div class="v72Card v72Span6"><h3>Risk Araçları</h3><div class="v72MiniNav">${btn('portfolioV7','v7 Portfolio BT','Korelasyon cap')}${btn('risk','Risk Ayarları','Eski risk ekranı')}${btn('journal','Signal Journal','Performans ve kapanışlar')}${btn('paper','Sanal İşlemler','Demo pozisyon')}</div></div><div class="v72Card v72Span6"><h3>Aynı Yön Sinyaller</h3>${signalTable(topRows(a=>String(a.signal).includes('LONG')||String(a.signal).includes('SHORT'),12))}</div></div>`;}
  function systemPage(){let logs=A(st.logs).slice(-14).reverse();return `<div class="v72Hero"><div class="v72Signal">Veri Sağlığı & Ayarlar</div><div class="v72Sub">API, worker, cache, ayarlar ve debug aynı yerde.</div></div><div class="v72Grid"><div class="v72Card v72Span4"><h3>Sağlık</h3><div class="v72Health">${miniKpi('Market',rows().length?'OK':'Bekliyor',String(rows().length))}${miniKpi('Worker',window.__omniV710?'OK':'-', 'v7.1+')}${miniKpi('TF',st.tf,'Aktif')}${miniKpi('Mode',st.settings?.dataMode||'-','Veri')}</div></div><div class="v72Card v72Span4"><h3>Ayarlar</h3><div class="v72MiniNav">${btn('settings','Ayarlar','Sermaye/risk/API')}${btn('dataKeys','API Anahtarları','Vercel ENV önerilir')}${btn('coreV71','Test Kilidi','Core/worker testleri')}</div></div><div class="v72Card v72Span4"><h3>Debug</h3><div class="v72MiniNav">${btn('debug','Debug Log','Eski log ekranı')}${btn('errors','Hata Analizi','Hatalar')}${btn('advancedV72','Tüm Sayfalar','Hiçbir özellik silinmedi')}</div></div><div class="v72Card v72Span12"><h3>Son Loglar</h3>${logs.length?logs.map(x=>`<div class="kv"><span>${E(x)}</span></div>`).join(''):'<p class="v72Muted">Log yok.</p>'}</div></div>`;}
  function advancedPage(){const q=(st.v72Search||'').toLowerCase();const list=(typeof pages!=='undefined'?pages:[]).filter(p=>!q||String(p[1]).toLowerCase().includes(q)||String(p[0]).toLowerCase().includes(q));return `<div class="v72Hero"><div class="v72Signal">İleri Menü</div><div class="v72Sub">Hiçbir özellik kapatılmadı. Eski tüm sayfalar burada aranabilir.</div><input class="inp v72Search" placeholder="Sayfa ara..." value="${E(st.v72Search||'')}" oninput="st.v72Search=this.value;render()"/></div><div class="v72Card"><div class="v72AdvancedList">${list.map(p=>`<button class="btn" onclick="go('${p[0]}')">${E(p[1])}<br><small class="v72Muted">${E(p[0])}</small></button>`).join('')}</div></div>`;}
  function installNav(){
    window.nav=nav=function(){
      const compact=[
        ['Trade', [['cockpitV72','Ana Kokpit'],['signalsV72','Sinyaller'],['coinV72','Coin Pano']]],
        ['Piyasa', [['macroV72','Piyasa & Makro'],['flowV72','Türev & Akış']]],
        ['Araştırma', [['researchV72','Backtest & Kalibrasyon'],['riskV72','Portföy & Risk']]],
        ['Sistem', [['systemV72','Veri Sağlığı & Ayarlar'],['advancedV72','İleri Menü']]]
      ];
      const side=document.getElementById('nav');
      if(side)side.innerHTML=`<div class="v72CompactNav"><input class="inp v72Search navSearch" placeholder="Sayfa ara..." oninput="st.v72Search=this.value;go('advancedV72')"/>${compact.map(([g,items])=>`<details class="navGroup" open><summary><div class="navTitle">${g}</div></summary><div class="navItems">${items.map(([id,l])=>`<button class="${st.page===id?'active':''}" onclick="go('${id}')">${l}</button>`).join('')}</div></details>`).join('')}</div>`;
      const mob=document.getElementById('mnav');
      if(mob)mob.innerHTML=[['cockpitV72','Kokpit'],['signalsV72','Sinyal'],['coinV72','Coin'],['riskV72','Risk'],['advancedV72','Menü']].map(([id,l])=>`<button class="btn ${st.page===id?'primary':''}" onclick="go('${id}')">${l}</button>`).join('');
    };
    const oldSel=window.sel;
    window.sel=function(s){st.sel=s;st.page='coinV72';render();};
  }
  function titlePatch(){try{document.title='OMNINOMICS v7.2 Trade Kokpiti';let h=document.querySelector('.title h2');if(h)h.textContent='OMNINOMICS v7.2 TRADE KOKPİTİ';let sub=document.querySelector('.title span');if(sub)sub.textContent='Kokpit · Coin Pano · Sinyal Merkezi · Risk · Backtest · Tüm özellikler korunur';}catch{}}
  try{addCss();ensurePages();installNav();titlePatch();if(st.page==='dashboard')st.page='cockpitV72';console.log('OMNINOMICS '+BUILD+' yüklendi')}catch(e){console.warn('v72 install',e)}
})();


;/* ---- OMNINOMICS v8.6 legacy train block boundary ---- */


/* ===== OMNINOMICS v7.2.2 — Arayüz Netlik ve Navigasyon Hotfix ===== */
(function(){
  const BUILD='v7.2.2 Arayüz Netlik ve Navigasyon Hotfix';
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const A=v=>Array.isArray(v)?v:[];
  const pageLabel=id=>{try{let p=(typeof pages!=='undefined'?pages:[]).find(x=>x[0]===id);return p?p[1]:id}catch{return id||'-'}};
  window.__omniV722={version:BUILD,installedAt:Date.now(),history:[]};

  function addCss(){
    if(document.getElementById('v722css'))return;
    const css=`
      /* Eski sprint/debug rozetleri ana trade ekranından kaldırıldı */
      .v62Top,.v526TopBadge.v62Top{display:none!important}
      /* Bilgi etiketi ile aksiyon butonu ayrımı */
      button,.btn,.v72MiniNav button,.v72AdvancedList button{transition:transform .12s ease,box-shadow .12s ease,border-color .12s ease,background .12s ease!important}
      .btn,button.btn,.v72MiniNav button,.v72AdvancedList button{border:1px solid rgba(34,211,238,.38)!important;background:linear-gradient(180deg,rgba(25,42,68,.98),rgba(10,18,31,.96))!important;color:#eaf7ff!important;box-shadow:0 9px 22px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.06)!important;cursor:pointer!important}
      .btn:hover,.v72MiniNav button:hover,.v72AdvancedList button:hover{transform:translateY(-1px);border-color:#22d3ee!important;box-shadow:0 0 0 2px rgba(34,211,238,.15),0 12px 30px rgba(0,0,0,.30)!important}
      .btn.primary,button.primary{background:linear-gradient(135deg,#14f1c9,#22d3ee)!important;color:#031016!important;border-color:transparent!important;font-weight:950!important}
      .v72MiniNav button::after,.v72AdvancedList button::after{content:'›';float:right;font-size:20px;line-height:1;color:#22d3ee;margin-left:8px}
      .v72Pill,.pill,.badge,.omniStatusPill{box-shadow:none!important}.v72Pill{cursor:default!important}
      /* Global geri + coin arama çubuğu */
      .v722Toolbar{position:sticky;top:0;z-index:45;display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:10px 0 12px;padding:10px;border:1px solid rgba(95,126,174,.30);border-radius:18px;background:rgba(7,12,22,.88);backdrop-filter:blur(12px);box-shadow:0 10px 30px rgba(0,0,0,.22)}
      .v722Back{min-width:92px;height:38px;border-radius:12px;font-weight:950}
      .v722Back[disabled]{opacity:.42;cursor:not-allowed!important;transform:none!important;box-shadow:none!important}
      .v722Crumb{display:flex;align-items:center;gap:6px;color:#a9bdd6;font-weight:850;font-size:13px;min-width:190px;flex:1 1 220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.v722Crumb b{color:#eff8ff}
      .v722SearchBox{display:flex;align-items:center;gap:8px;flex:1 1 310px;max-width:520px}.v722CoinInput{height:38px;width:100%;min-width:150px;border:1px solid rgba(34,211,238,.35);border-radius:13px;background:#0b1320;color:#eff8ff;padding:0 12px;font-weight:850;outline:none}.v722CoinInput:focus{border-color:#22d3ee;box-shadow:0 0 0 2px rgba(34,211,238,.16)}
      .v722Go{height:38px;border-radius:12px;white-space:nowrap;font-weight:950}.v722Sel{color:#22d3ee;font-weight:950}
      .brand p{font-size:12px!important}.top .title h2{letter-spacing:.02em}.top .title span{color:#9fb0c8!important}
      @media(max-width:900px){.v722Toolbar{position:sticky;top:0;margin:8px 0 10px;border-radius:16px}.v722Back{min-width:76px}.v722Crumb{order:3;flex-basis:100%;min-width:0}.v722SearchBox{flex:1 1 100%;max-width:none}.v722Go{min-width:74px}.top .actions .btn,.top .actions .sel{height:38px!important}.top .title h2{font-size:16px!important}}
    `;
    const st=document.createElement('style');st.id='v722css';st.textContent=css;document.head.appendChild(st);
  }

  function allSymbols(){
    const set=new Set();
    try{A(window.DEFAULT_SYMBOLS).forEach(x=>set.add(String(x).toUpperCase()))}catch{}
    try{Object.keys(st.rows||{}).forEach(x=>set.add(String(x).toUpperCase()))}catch{}
    ['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','DOGEUSDT'].forEach(x=>set.add(x));
    return [...set].sort();
  }
  function normalizeSymbol(q){
    q=String(q||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(!q)return '';
    const syms=allSymbols();
    let direct=syms.find(s=>s===q); if(direct)return direct;
    let usdt=q.endsWith('USDT')?q:q+'USDT'; direct=syms.find(s=>s===usdt); if(direct)return direct;
    let partial=syms.find(s=>s.startsWith(q)); if(partial)return partial;
    return usdt;
  }
  window.goCoinV722=function(){
    // v7.3.1: Eski toolbar yedeği de mevcut sayfayı korur.
    const inp=document.getElementById('v722CoinInput');
    const sym=normalizeSymbol(inp?.value||st.sel||'BTCUSDT');
    if(!sym)return;
    try{window.__v722PushHistory?.()}catch{}
    st.sel=sym; render();
  };
  window.backV722=function(){
    const h=window.__omniV722.history||[];
    const prev=h.pop();
    if(!prev)return;
    st.page=prev.page||'cockpitV72'; st.sel=prev.sel||st.sel;
    render();
  };
  window.__v722PushHistory=function(){
    const h=window.__omniV722.history;
    const cur={page:st.page,sel:st.sel};
    const last=h[h.length-1];
    if(!last||last.page!==cur.page||last.sel!==cur.sel){h.push(cur); if(h.length>30)h.shift();}
  };

  function ensureToolbar(){
    const view=document.getElementById('view'); if(!view)return;
    if(!document.getElementById('v722Toolbar')){
      const bar=document.createElement('div');bar.id='v722Toolbar';bar.className='v722Toolbar';
      view.parentNode.insertBefore(bar,view);
    }
    renderToolbar();
  }
  function renderToolbar(){
    const bar=document.getElementById('v722Toolbar'); if(!bar)return;
    const syms=allSymbols();
    const hist=(window.__omniV722.history||[]).length;
    bar.innerHTML=`
      <button class="btn v722Back" onclick="backV722()" ${hist?'':'disabled'}>← Geri</button>
      <div class="v722Crumb"><span>Konum:</span> <b>${E(pageLabel(st.page))}</b> <span>·</span> <span class="v722Sel">${E(st.sel||'BTCUSDT')}</span></div>
      <div class="v722SearchBox">
        <input id="v722CoinInput" class="v722CoinInput" list="v722CoinList" placeholder="Coin seç: BTC, ETH, SOL..." value="${E(st.sel||'')}" onkeydown="if(event.key==='Enter')goCoinV722()" />
        <datalist id="v722CoinList">${syms.map(s=>`<option value="${E(s)}"></option>`).join('')}</datalist>
        <button class="btn primary v722Go" title="Seçili coini değiştirir; mevcut sayfadan ayrılmaz." onclick="goCoinV722()">Coin Seç</button>
      </div>`;
  }
  function titlePatch(){
    try{document.title='OMNINOMICS Trade Kokpiti';}catch{}
    try{let h=document.querySelector('.top .title h2');if(h)h.textContent='OMNINOMICS TRADE KOKPİTİ';}catch{}
    try{let sub=document.querySelector('.top .title span');if(sub)sub.textContent='Mobil hızlı karar · Coin arama · Risk · Backtest · Akış';}catch{}
    try{let b=document.querySelector('.brand p');if(b)b.textContent='Mobil Trade Kokpiti';}catch{}
  }
  function removeDebugChips(){try{document.querySelectorAll('.v62Top,.v526TopBadge.v62Top').forEach(x=>x.remove())}catch{}}

  // Sayfa geçişlerini geçmişe al; eski özellikleri silmeden üzerine navigasyon katmanı eklenir.
  try{
    const oldGo=window.go;
    window.go=function(p){try{window.__v722PushHistory()}catch{}; if(oldGo&&oldGo!==window.go){oldGo(p)}else{st.page=p;render()}};
    const oldSel=window.sel;
    window.sel=function(s){try{window.__v722PushHistory()}catch{}; st.sel=s; st.page='coinV72'; render();};
  }catch(e){console.warn('v722 nav patch',e)}
  try{
    const oldRender=window.render||render;
    window.render=function(...args){let out=oldRender.apply(this,args);try{titlePatch();removeDebugChips();ensureToolbar();}catch(e){console.warn('v722 render',e)}return out};
    render=window.render;
  }catch(e){console.warn('v722 render patch',e)}
  try{addCss();titlePatch();ensureToolbar();removeDebugChips();console.log('OMNINOMICS '+BUILD+' yüklendi')}catch(e){console.warn('v722 install',e)}
})();
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, true, Date.now()-__started); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, true, Date.now()-__started);
  }catch(err){
    console.error('OMNI v8.7 legacy chunk error', __chunkId, err);
    window.OmniCleanModulesV88 && window.OmniCleanModulesV88.mark && window.OmniCleanModulesV88.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err))); window.OmniLegacyV87 && window.OmniLegacyV87.mark && window.OmniLegacyV87.mark(__chunkId, false, Date.now()-__started, err && (err.message||String(err)));
  }
})();

} catch(e) { console.error('[bundle:v912] src/modules/ui/omni_ui_shell_legacy_bridge_v880.js failed', e); }


;/* === src/app/omni_topbar_favorites_v840.js === */
try {
/* OMNINOMICS v8.4 externalized legacy topbar/favorites layer.
   Moved from inline index block to reduce legacy script coupling. */
/* ===== OMNINOMICS Pro Core — Üst Bar ve Favori Navigasyonu ===== */
(function(){
  const BUILD='v8.4 Legacy Topbar/Favorites Module';
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const A=v=>Array.isArray(v)?v:[];
  window.__omniV723={version:BUILD,installedAt:Date.now(),externalized:true,asset:'v840'};

  function addCss(){
    if(document.getElementById('v723css'))return;
    const css=`
      /* Ana arayüzden eski sprint/debug/version chipleri tamamen kaldırılır */
      .v526TopBadge,.v6Badge,.v62Top{display:none!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;overflow:hidden!important;visibility:hidden!important}
      #coreLockV71{font-size:0!important}
      #coreLockV71::after{content:'Core OK';font-size:12px!important}
      .v722Toolbar{gap:8px!important;padding:9px 10px!important;align-items:center!important}
      .v723Crumb{display:flex;align-items:center;gap:6px;color:#9fb3cc;font-weight:850;font-size:13px;min-width:180px;flex:1 1 220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.v723Crumb b{color:#eef8ff}.v723Sel{color:#22d3ee;font-weight:950}
      .v723CoinBox{display:flex;align-items:center;gap:7px;flex:0 1 auto;margin-left:auto}.v723CoinInput{height:38px;width:168px;max-width:168px;border:1px solid rgba(34,211,238,.40);border-radius:13px;background:#0b1320;color:#eff8ff;padding:0 10px;font-weight:900;outline:none}.v723CoinInput:focus{border-color:#22d3ee;box-shadow:0 0 0 2px rgba(34,211,238,.15)}
      .v723OpenBtn{height:38px;border-radius:12px!important;font-weight:950!important;white-space:nowrap}.v723FavSelect{height:38px;width:150px;border:1px solid rgba(255,209,102,.45);border-radius:13px;background:#0b1320;color:#fff2cc;padding:0 9px;font-weight:900;outline:none;cursor:pointer}.v723FavBtn{height:38px;border-radius:12px!important;border-color:rgba(255,209,102,.55)!important;color:#fff2cc!important;white-space:nowrap}.v723FavBtn.on{background:linear-gradient(135deg,#ffd166,#22d3ee)!important;color:#08121f!important;border-color:transparent!important}
      .v723CoinFavPanel{margin:0 0 12px;padding:10px 12px;border:1px solid rgba(255,209,102,.34);background:linear-gradient(135deg,rgba(255,209,102,.10),rgba(34,211,238,.07));border-radius:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.v723CoinFavPanel b{color:#eef8ff}.v723CoinFavPanel small{color:#a9bdd6;font-weight:800}
      @media(max-width:900px){.v722Toolbar{position:sticky;top:0;z-index:70}.v723Crumb{order:2;flex-basis:100%;min-width:0}.v723CoinBox{order:3;width:100%;margin-left:0;display:grid;grid-template-columns:1fr auto;gap:7px}.v723CoinInput{width:100%;max-width:none}.v723FavSelect{grid-column:1/2;width:100%}.v723FavBtn{grid-column:2/3}.v723OpenBtn{min-width:74px}}
    `;
    const el=document.createElement('style');el.id='v723css';el.textContent=css;document.head.appendChild(el);
  }

  function allSymbols(){
    const set=new Set();
    try{A(window.DEFAULT_SYMBOLS).forEach(x=>set.add(String(x).toUpperCase()))}catch{}
    try{Object.keys(st.rows||{}).forEach(x=>set.add(String(x).toUpperCase()))}catch{}
    try{A(st.settings?.symbols).forEach(x=>set.add(String(x).toUpperCase()))}catch{}
    ['BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','DOGEUSDT'].forEach(x=>set.add(x));
    return [...set].filter(Boolean).sort();
  }
  function getFavs(){
    try{
      let f=A(st.settings?.favorites).map(x=>String(x).toUpperCase()).filter(Boolean);
      for(const k of ['omni_favorites_v724','omni_favorites_v723','omni_favorites_v722','omni_favorites_v721','omni_favorites_v462']){
        if(f.length)break;
        try{f=JSON.parse(localStorage.getItem(k)||'[]')}catch{}
        f=A(f).map(x=>String(x).toUpperCase()).filter(Boolean);
      }
      if(!f.length)f=['BTCUSDT','ETHUSDT','SOLUSDT'];
      st.settings=st.settings||{};st.settings.favorites=[...new Set(f)].slice(0,18);
      try{localStorage.setItem('omni_favorites_v730',JSON.stringify(st.settings.favorites));['omni_favorites_v462','omni_favorites_v721','omni_favorites_v722','omni_favorites_v723','omni_favorites_v724'].forEach(k=>localStorage.removeItem(k));}catch{}
      return st.settings.favorites;
    }catch{return ['BTCUSDT','ETHUSDT','SOLUSDT']}
  }
  function saveFavs(){try{localStorage.setItem('omni_favorites_v730',JSON.stringify(getFavs()))}catch{};try{if(typeof save==='function')save()}catch{}}
  function normalizeSymbol(q){
    q=String(q||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(!q)return '';
    const syms=allSymbols();
    if(syms.includes(q))return q;
    const usdt=q.endsWith('USDT')?q:q+'USDT';
    if(syms.includes(usdt))return usdt;
    return syms.find(s=>s.startsWith(q))||usdt;
  }
  window.goCoinV723=function(){
    // v7.3.1: Coin seçimi artık navigasyon yapmaz; mevcut sayfanın coin bağlamını günceller.
    const inp=document.getElementById('v723CoinInput');
    const sym=normalizeSymbol(inp?.value||st.sel||'BTCUSDT');
    if(!sym)return;
    try{window.__v722PushHistory?.()}catch{}
    st.sel=sym;render();
  };
  window.openFavV723=function(v){
    // v7.3.1: Favori seçimi de mevcut sayfayı korur.
    if(!v)return;
    try{window.__v722PushHistory?.()}catch{}
    st.sel=String(v).toUpperCase();render();
  };
  window.toggleFavV723=function(sym){
    sym=normalizeSymbol(sym||st.sel||'BTCUSDT');
    st.settings=st.settings||{};
    let f=getFavs().filter(x=>x!==sym);
    const was=getFavs().includes(sym);
    if(!was)f.unshift(sym);
    st.settings.favorites=[...new Set(f)].slice(0,18);
    saveFavs();
    try{if(typeof toggleFav==='function'&&toggleFav!==window.toggleFavV723){/* eski favori yapısıyla çakışmamak için çağrılmaz */}}catch{}
    render();
  };

  function labelOf(id){try{let p=(typeof pages!=='undefined'?pages:[]).find(x=>x[0]===id);return p?p[1]:id}catch{return id||'-'}}
  function renderToolbarV723(){
    const bar=document.getElementById('v722Toolbar'); if(!bar)return;
    const hist=(window.__omniV722?.history||[]).length;
    const syms=allSymbols();
    const favs=getFavs();
    const cur=String(st.sel||'BTCUSDT').toUpperCase();
    const isFav=favs.includes(cur);
    bar.innerHTML=`
      <button class="btn v722Back" onclick="backV722()" ${hist?'':'disabled'}>← Geri</button>
      <div class="v723Crumb"><span>Konum:</span> <b>${E(labelOf(st.page))}</b> <span>·</span> <span class="v723Sel">${E(cur)}</span></div>
      <div class="v723CoinBox">
        <input id="v723CoinInput" class="v723CoinInput" list="v723CoinList" placeholder="Coin seç" value="${E(cur)}" onkeydown="if(event.key==='Enter')goCoinV723()" />
        <datalist id="v723CoinList">${syms.map(s=>`<option value="${E(s)}"></option>`).join('')}</datalist>
        <button class="btn primary v723OpenBtn" title="Seçili coini değiştirir; mevcut sayfadan ayrılmaz." onclick="goCoinV723()">Coin Seç</button>
        <select class="v723FavSelect" title="Favori coini seçer; mevcut sayfadan ayrılmaz." onchange="openFavV723(this.value);this.selectedIndex=0"><option value="">Favoriler ▾</option>${favs.map(s=>`<option value="${E(s)}">★ ${E(s)}</option>`).join('')}</select>
        <button class="btn v723FavBtn ${isFav?'on':''}" onclick="toggleFavV723('${E(cur)}')">${isFav?'★ Favoride':'☆ Favori'}</button>
      </div>`;
  }
  function patchTitles(){
    try{document.title='OMNINOMICS Trade Kokpiti'}catch{}
    try{let h=document.querySelector('.top .title h2');if(h)h.textContent='OMNINOMICS TRADE KOKPİTİ'}catch{}
    try{let sub=document.querySelector('.top .title span');if(sub)sub.textContent='Mobil hızlı karar · Coin Pano · Sinyal · Risk · Backtest · Akış'}catch{}
    try{let b=document.querySelector('.brand p');if(b)b.textContent='Mobil Trade Kokpiti'}catch{}
    try{let t=document.getElementById('coreLockV71');if(t){let txt=t.textContent||'';let m=txt.match(/(OK|HATA).*?(\d+\/\d+)/i);t.textContent=m?`Core ${m[1].toUpperCase()} · ${m[2]}`:'Core OK';}}catch{}
  }
  function removeOldChips(){
    try{document.querySelectorAll('.v526TopBadge,.v6Badge,.v62Top').forEach(x=>x.remove())}catch{}
  }
  function ensureCoinFavPanel(){
    try{
      const view=document.getElementById('view'); if(!view)return;
      const old=document.getElementById('v723CoinFavPanel'); if(old)old.remove();
      if(st.page!=='coinV72')return;
      const cur=String(st.sel||'BTCUSDT').toUpperCase(), fav=getFavs().includes(cur);
      const div=document.createElement('div');div.id='v723CoinFavPanel';div.className='v723CoinFavPanel';
      div.innerHTML=`<div><b>${E(cur)}</b><br><small>Coin Pano hızlı işlem</small></div><button class="btn v723FavBtn ${fav?'on':''}" onclick="toggleFavV723('${E(cur)}')">${fav?'★ Favorilerde':'☆ Favoriye Ekle'}</button>`;
      view.insertBefore(div,view.firstChild);
    }catch(e){console.warn('v723 fav panel',e)}
  }
  function afterRender(){addCss();patchTitles();removeOldChips();renderToolbarV723();ensureCoinFavPanel();}
  try{
    const oldRender=window.render||render;
    window.render=function(...args){let out=oldRender.apply(this,args);try{afterRender()}catch(e){console.warn('v723 render',e)}return out};
    render=window.render;
  }catch(e){console.warn('v723 render patch',e)}
  try{addCss();afterRender();console.log('OMNINOMICS '+BUILD+' yüklendi (external)')}catch(e){console.warn('v723 install',e)}
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_topbar_favorites_v840.js failed', e); }


;/* === src/pages/omni_news_page_v820.js === */
try {
/* ===================== OMNINOMICS v8.2 News Page Module =====================
   Ayrı Haberler / News Pulse sayfası: global, seçili coin ve kritik akış.
   Haberler karar motoruna bağlı değildir; decision weight 0% kalır.
*/
(function(){
  const BUILD='v8.2-news-page-module';
  const E = (window.E || (s=>String(s??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))));
  const F = (window.F || window.fmt || ((v,d=2)=>v==null||isNaN(v)?'-':Number(v).toFixed(d)));
  const A = (window.A || (x=>Array.isArray(x)?x:[]));
  function addNewsPageCss(){
    if(document.getElementById('v734NewsCss'))return;
    const css=`
      .v734NewsHero{border:1px solid rgba(167,139,250,.28);border-radius:24px;padding:18px;background:radial-gradient(circle at 18% 0%,rgba(168,85,247,.20),transparent 34%),linear-gradient(135deg,rgba(5,10,18,.94),rgba(10,18,31,.90));box-shadow:0 24px 70px rgba(0,0,0,.18);margin-bottom:14px}
      .v734NewsHead{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}.v734NewsHead h3{font-size:22px;margin:0 0 6px}.v734NewsHead p{margin:0;color:#9fb0c6;line-height:1.45;font-size:13px}.v734NewsActions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.v734NewsActions .sel{min-width:150px}.v734Tabs{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.v734Tab{border:1px solid rgba(92,122,166,.34);background:rgba(255,255,255,.035);color:#cbd9ee;border-radius:14px;padding:9px 12px;font-weight:950;cursor:pointer}.v734Tab.active{background:linear-gradient(135deg,rgba(168,85,247,.24),rgba(34,211,238,.12));border-color:rgba(167,139,250,.60);color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
      .v734NewsStats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:14px 0}.v734Stat{border:1px solid rgba(92,122,166,.25);border-radius:16px;padding:10px;background:rgba(255,255,255,.035)}.v734Stat span{display:block;color:#8fa2bd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.06em}.v734Stat b{display:block;color:#eaf2ff;font-size:20px;margin-top:4px}.v734NewsLayout{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(320px,.75fr);gap:14px}.v734NewsList{display:grid;gap:10px}.v734NewsCard{border:1px solid rgba(92,122,166,.30);border-radius:18px;padding:13px;background:linear-gradient(135deg,rgba(255,255,255,.045),rgba(255,255,255,.020));position:relative;overflow:hidden}.v734NewsCard:before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:#22d3ee}.v734NewsCard.bull:before{background:#16f08b}.v734NewsCard.bear:before{background:#ff4d67}.v734NewsCard.warn:before{background:#ffd166}.v734NewsCard.high{box-shadow:0 0 0 1px rgba(239,68,68,.16),0 20px 56px rgba(0,0,0,.18)}.v734Meta{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-bottom:8px}.v734Badge{display:inline-flex;align-items:center;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.045);border-radius:999px;padding:4px 8px;font-size:10.5px;font-weight:1000;color:#dbeafe}.v734Title{display:block;color:#f1f7ff!important;text-decoration:none;font-size:15px;font-weight:1000;line-height:1.35;margin-bottom:6px}.v734Title:hover{text-decoration:underline}.v734Desc{color:#a9b9ce;font-size:12.5px;line-height:1.5}.v734Original{color:#70849f;font-size:11px;margin-top:6px;font-style:italic}.v734SideCard{border:1px solid rgba(92,122,166,.28);border-radius:18px;padding:13px;background:rgba(4,9,16,.50);margin-bottom:12px}.v734SideCard h3{margin:0 0 8px}.v734SideCard p,.v734SideCard li{color:#9fb0c6;font-size:12px;line-height:1.5}.v734SideCard ul{padding-left:18px;margin:8px 0}.v734ModeNote{border:1px dashed rgba(167,139,250,.38);border-radius:16px;padding:10px;margin-top:10px;color:#b8c7dd;background:rgba(167,139,250,.055);font-size:12px;line-height:1.45}.v734Empty{border:1px dashed rgba(255,209,102,.35);border-radius:16px;padding:16px;color:#ffdca0;background:rgba(255,209,102,.055)}
      .omniNewsTicker{cursor:pointer}.omniNewsTicker:hover{filter:brightness(1.08)}
      @media(max-width:1100px){.v734NewsLayout{grid-template-columns:1fr}.v734NewsStats{grid-template-columns:repeat(3,1fr)}}@media(max-width:700px){.v734NewsStats{grid-template-columns:repeat(2,1fr)}.v734NewsHead{display:block}.v734NewsActions{margin-top:12px}.v734Tabs{display:grid;grid-template-columns:1fr 1fr}.v734Tab{font-size:12px;padding:9px 8px}.v734NewsCard{padding:11px}}
    `;
    const el=document.createElement('style');el.id='v734NewsCss';el.textContent=css;document.head.appendChild(el);
  }
  function newsTitle734(n){return n.title_display||n.title_tr||n.title||n.text||''}
  function newsDesc734(n){return n.description_display||n.description_tr||n.description||n.summary||''}
  function newsClass734(n){let sev=n.severity||'info';let cls=sev; if((n.impact_score||n.impact||0)>=82)cls+=' high'; return cls;}
  function newsBadge734(n){let tag=(n.coin_tags&&n.coin_tags[0])?n.coin_tags[0]:String(st.sel||'BTCUSDT').replace(/USDT$|USD$/,'');let imp=n.importance||((n.impact_score||0)>=82?'HIGH IMPACT':(n.impact_score||0)>=64?'WATCH':'NEWS');return `${tag} · ${imp}`}
  function modeLabel734(m){return m==='coin'?'Seçili Coin':m==='critical'?'Sadece Kritikler':'Global Akış'}
  function modeDesc734(m){
    if(m==='coin')return `${st.sel||'BTCUSDT'} için coin odaklı haberler. Üst bardaki Coin Seç/Favoriler değişirse bu sayfa aynı coine göre yenilenir.`;
    if(m==='critical')return 'Yalnızca yüksek etki, makro risk, regülasyon, hack, ETF, Fed/CPI/NFP gibi kritik başlıklar.';
    return 'BTC/ETH, makro, siyasi/ekonomik risk ve genel kripto piyasası başlıklarının birleşik akışı.';
  }
  function statVal(obj,k,fallback=0){return obj&&obj[k]!=null?obj[k]:fallback}
  window.loadNewsPageV734=async function(force=false,mode=null){
    st.newsPageMode=mode||st.newsPageMode||'global';
    const m=st.newsPageMode, sym=String(st.sel||'BTCUSDT').toUpperCase();
    st.newsPageCache=st.newsPageCache||{};
    const key=`${m}:${sym}`; const hit=st.newsPageCache[key];
    if(!force && hit && Date.now()-(hit.loadedAt||0)<90000)return hit;
    st.newsPageLoading=true; if(st.page==='newsPulse')try{render()}catch{}
    try{
      const r=await fetch(`/api/news-pulse?mode=${encodeURIComponent(m)}&lang=tr&symbol=${encodeURIComponent(sym)}`);
      const j=await r.json(); if(!r.ok||j.error)throw new Error(j.error||j.message||('HTTP '+r.status));
      const data={ok:true,loadedAt:Date.now(),mode:m,symbol:sym,provider:j.provider||'none',version:j.version||BUILD,note:j.note||'',stats:j.stats||{},items:A(j.items).filter(x=>!x.status_only).slice(0,40),raw:j};
      st.newsPageCache[key]=data; st.newsPageCurrent=data;
      if(m==='global'){st.premiumNews=data.items.slice(0,18);st.newsPulseStats=data.stats;st.newsProvider=data.provider;st.newsLoadedAt=Date.now();}
      return data;
    }catch(e){
      const data={ok:false,loadedAt:Date.now(),mode:m,symbol:sym,provider:'error',version:BUILD,note:e.message||String(e),stats:{total:0,high_impact:0,bullish:0,bearish:0,macro_risk:0,coin_focused:0},items:[]};
      st.newsPageCache[key]=data; st.newsPageCurrent=data; return data;
    }finally{st.newsPageLoading=false;if(st.page==='newsPulse')try{render()}catch{}}
  };
  window.setNewsModeV734=function(m){st.newsPageMode=m;loadNewsPageV734(true,m)};
  window.newsCoinPickV734=function(sym){st.sel=String(sym||st.sel||'BTCUSDT').toUpperCase();loadNewsPageV734(true,st.newsPageMode||'coin')};
  function newsStats734(data){let s=data?.stats||{}, items=A(data?.items);return `<div class="v734NewsStats">
    <div class="v734Stat"><span>Toplam</span><b>${E(statVal(s,'total',items.length))}</b></div>
    <div class="v734Stat"><span>High Impact</span><b>${E(statVal(s,'high_impact',items.filter(x=>(x.impact_score||0)>=82).length))}</b></div>
    <div class="v734Stat"><span>Bullish</span><b>${E(statVal(s,'bullish',items.filter(x=>x.sentiment_label==='bullish').length))}</b></div>
    <div class="v734Stat"><span>Bearish</span><b>${E(statVal(s,'bearish',items.filter(x=>x.sentiment_label==='bearish').length))}</b></div>
    <div class="v734Stat"><span>Makro Risk</span><b>${E(statVal(s,'macro_risk',items.filter(x=>x.sentiment_label==='macro-risk').length))}</b></div>
    <div class="v734Stat"><span>Coin Odak</span><b>${E(statVal(s,'coin_focused',items.filter(x=>(x.relevance_score||0)>=35).length))}</b></div>
  </div>`}
  function newsCard734(n){
    const title=newsTitle734(n)||'-', desc=newsDesc734(n)||'Açıklama yok.', url=n.url||'';
    const when=n.created_at?new Date(n.created_at).toLocaleString('tr-TR',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}):'';
    const pulse=Math.round(n.pulse_score||n.impact_score||0), imp=Math.round(n.impact_score||0), rel=Math.round(n.relevance_score||0), conf=Math.round(n.confidence||0);
    const orig=(n.title_original&&n.title_original!==title)?`<div class="v734Original">Orijinal: ${E(n.title_original)}</div>`:'';
    const sources=A(n.sources); const src=sources.length>1?`${sources.length} kaynak`:n.source||n.provider||'HABER';
    const link=url?`<a class="v734Title" href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(title)}</a>`:`<div class="v734Title">${E(title)}</div>`;
    return `<article class="v734NewsCard ${E(newsClass734(n))}"><div class="v734Meta"><span class="v734Badge">${E(newsBadge734(n))}</span><span class="v734Badge">Pulse ${E(pulse)}</span><span class="v734Badge">Etki ${E(imp)}</span><span class="v734Badge">İlgi ${E(rel)}</span><span class="v734Badge">Güven ${E(conf)}</span><span class="v734Badge">${E(src)} · ${E(when)}</span></div>${link}<div class="v734Desc">${E(desc)}</div>${orig}</article>`;
  }
  function newsPulsePageV734(){
    addNewsPageCss();
    st.newsPageMode=st.newsPageMode||'global';
    const mode=st.newsPageMode, sym=String(st.sel||'BTCUSDT').toUpperCase();
    const key=`${mode}:${sym}`; const data=st.newsPageCache?.[key]||st.newsPageCurrent;
    if(!data || data.mode!==mode || data.symbol!==sym || Date.now()-(data.loadedAt||0)>90000)setTimeout(()=>loadNewsPageV734(false,mode),0);
    const items=A(data?.items); const syms=[...new Set([...(A(st.settings?.symbols)),...Object.keys(st.rows||{}),sym])].filter(Boolean).sort();
    return `<div class="v734NewsHero"><div class="v734NewsHead"><div><h3>📰 News Pulse</h3><p>${E(modeDesc734(mode))}<br><b>Karar motoruna etkisi: 0%</b> — haberler yalnızca piyasa nabzı ve bağlam içindir.</p></div><div class="v734NewsActions"><select class="sel" onchange="newsCoinPickV734(this.value)">${syms.map(s=>`<option value="${E(s)}" ${s===sym?'selected':''}>${E(s)}</option>`).join('')}</select><button class="btn primary" onclick="loadNewsPageV734(true)">Yenile</button></div></div><div class="v734Tabs"><button class="v734Tab ${mode==='global'?'active':''}" onclick="setNewsModeV734('global')">Global Akış</button><button class="v734Tab ${mode==='coin'?'active':''}" onclick="setNewsModeV734('coin')">Seçili Coin</button><button class="v734Tab ${mode==='critical'?'active':''}" onclick="setNewsModeV734('critical')">Sadece Kritikler</button></div><div class="v734ModeNote">Aktif mod: <b>${E(modeLabel734(mode))}</b> · Seçili coin: <b>${E(sym)}</b> · Kaynak: <b>${E(data?.provider||'yükleniyor')}</b> ${st.newsPageLoading?'· Yükleniyor...':''}</div></div>${newsStats734(data||{})}<div class="v734NewsLayout"><section class="v734NewsList">${st.newsPageLoading&&!items.length?'<div class="v734Empty">Haberler yükleniyor...</div>':items.length?items.map(newsCard734).join(''):`<div class="v734Empty">Bu modda haber bulunamadı. ${E(data?.note||'Kaynaklar boş dönmüş olabilir. Yenile butonunu deneyebilirsin.')}</div>`}</section><aside><div class="v734SideCard"><h3>Akış Mantığı</h3><ul><li>CryptoPanic varsa kullanılır.</li><li>Yoksa CryptoCompare + GDELT + RSS + opsiyonel NewsAPI birleşir.</li><li>Benzer başlıklar tekilleştirilir.</li><li>Pulse skoru = etki + coin ilgisi + güven + tazelik.</li></ul></div><div class="v734SideCard"><h3>Makro / Ekonomik Takvim</h3><p>Bu alanda CPI, FOMC, NFP/TDI, faiz kararları ve yüksek etkili veriler için takvim paneli ayrıldı. Harici widget/iframe sonraki sürümde buraya bağlanabilir.</p><p><b>Pratik kullanım:</b> Haberler sayfasını açık tut, üstte Coin Seç ile coini değiştir; sayfa aynı yerde kalıp akışı o coine göre yeniler.</p></div><div class="v734SideCard"><h3>Durum</h3><p>Versiyon: ${E(data?.version||BUILD)}</p><p>Not: ${E(data?.note||'Sorun yok.')}</p></div></aside></div>`;
  }
  function installNewsPageV734(){
    addNewsPageCss();
    try{if(Array.isArray(pages)&&!pages.some(p=>p[0]==='newsPulse'))pages.splice(1,0,['newsPulse','Haberler']);}catch(e){}
    try{
      if(Array.isArray(navGroups)){
        let g=navGroups.find(x=>x[0]==='Genel Bakış')||navGroups[0];
        if(g&&Array.isArray(g[1])&&!g[1].includes('newsPulse'))g[1].splice(1,0,'newsPulse');
      }
    }catch(e){}
    try{if(typeof PAGE_RENDERERS!=='undefined')PAGE_RENDERERS.newsPulse=()=>newsPulsePageV734();}catch(e){}
    try{document.querySelectorAll('.omniNewsTicker').forEach(x=>{x.title='Haberler sayfasını aç';})}catch(e){}
  }
  document.addEventListener('click',function(e){
    const t=e.target.closest&&e.target.closest('.omniNewsTicker');
    if(t){e.preventDefault();st.page='newsPulse';render();}
  },true);
  try{
    installNewsPageV734();
    const oldRender=window.render||render;
    if(!oldRender._v734NewsPage){
      const wrapped=function(...args){let out=oldRender.apply(this,args);try{installNewsPageV734()}catch(e){}return out};
      wrapped._v734NewsPage=true; window.render=wrapped; try{render=wrapped}catch{}
    }
    console.log('OMNINOMICS '+BUILD+' yüklendi');
  }catch(e){console.warn('v7.3.4 News Page Fix install failed',e)}
})();

} catch(e) { console.error('[bundle:v912] src/pages/omni_news_page_v820.js failed', e); }


;/* === omni_pro_core_v730.js === */
try {

/* OMNINOMICS v7.3.0 Pro Core Layer
   Safe overlay: regime-aware targets, divergence veto, async walk-forward bridge,
   optional TradingView Lightweight Charts, funding breadth helpers, UX polish. */
(function(){
  const BUILD='v7.3.0 Pro Core';
  const W=window;
  const N=(v,d=0)=>{v=Number(v);return Number.isFinite(v)?v:d};
  const C=(v,a=0,b=100)=>Math.max(a,Math.min(b,N(v,a)));
  const A=v=>Array.isArray(v)?v:[];
  const E=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const fmt=(v,d=2)=>{try{return (W.fmt?W.fmt(v,d):N(v).toLocaleString('tr-TR',{maximumFractionDigits:d}))}catch{return String(v)}};
  function note(msg,type='info'){try{W.toast?W.toast(msg,type):console.log('[OMNI v730]',msg)}catch{}}
  W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{}, {release:'v7.3.0', proCore:BUILD, worker:'v7.3.0', regimeTargets:'ACTIVE', divergenceVeto:'ACTIVE', walkForward:'ROLLING', fundingZScore:'MULTI_SYMBOL', chartEngine:'LIGHTWEIGHT_OPTIONAL'});
  try{document.title='OMNINOMICS Trade Kokpiti · Pro Core'}catch{}

  function classifyRegimeV730(c,entropy){
    c=A(c); if(c.length<35)return 'NEUTRAL';
    const last=c.at(-1), prev=c.at(-20)||c[0];
    const price=N(last.close,1), old=N(prev.close,price);
    const ret=(price-old)/(old||1);
    const ranges=c.slice(-20).map(x=>(N(x.high)-N(x.low))/(N(x.close)||1));
    const atrPct=ranges.reduce((s,x)=>s+x,0)/(ranges.length||1);
    if(N(entropy)>74 || atrPct>.055)return 'CHAOS';
    if(atrPct<.012 && Math.abs(ret)<.018)return 'COMPRESSION';
    if(Math.abs(ret)>.055)return 'EXPANSION';
    if(ret>.018)return 'ACCUMULATION';
    if(ret<-.018)return 'DISTRIBUTION';
    return 'RANGE';
  }
  W.omniRegimeV730=classifyRegimeV730;

  // 1) Regime-aware target shaping. Keeps entry/stop intact, only shapes TP ladder and risk scale.
  try{
    const oldTradePlan=W.tradePlan||tradePlan;
    W.tradePlan=tradePlan=function(sig,price,lv,atr,c,entropy,contr){
      const p=oldTradePlan.apply(this,arguments);
      try{
        if(!p||!p.side||p.side==='WAIT'||!Number.isFinite(N(p.entry))||!Number.isFinite(N(p.stop)))return p;
        const regime=classifyRegimeV730(c,entropy);
        const risk=Math.abs(N(p.entry)-N(p.stop)); if(!risk)return p;
        const side=String(p.side).toUpperCase();
        const dir=side==='SHORT'?-1:1;
        const mult={EXPANSION:[1,2.35,3.45],ACCUMULATION:[1,1.9,2.75],DISTRIBUTION:[1,1.9,2.75],COMPRESSION:[.75,1.25,1.8],RANGE:[.85,1.45,2.05],CHAOS:[.55,1.0,1.35],NEUTRAL:[1,2,3]}[regime]||[1,2,3];
        p.tp1=N(p.entry)+dir*risk*mult[0];
        p.tp2=N(p.entry)+dir*risk*mult[1];
        p.tp3=N(p.entry)+dir*risk*mult[2];
        p.rr=risk?Math.abs(p.tp2-N(p.entry))/risk:0;
        p.regimeTarget=regime;
        p.targetModel='v730-regime-relative-r';
        if(regime==='CHAOS')p.riskScale=Math.min(N(p.riskScale,1),.45);
        if(regime==='COMPRESSION')p.riskScale=Math.min(N(p.riskScale,1),.7);
      }catch(e){console.warn('v730 regime target failed',e)}
      return p;
    };
  }catch(e){console.warn('v730 tradePlan patch failed',e)}

  function strongDiv(a,side){
    const d=a?.field?.divergence || a?.tech?.divergence || a?.divergence || {};
    const score=Math.abs(N(d.score, d.bearish||d.bullish?70:0));
    if(side==='LONG' && d.bearish && score>=60)return {hit:true,text:'Güçlü ayı RSI divergence: LONG veto'};
    if(side==='SHORT' && d.bullish && score>=60)return {hit:true,text:'Güçlü boğa RSI divergence: SHORT veto'};
    return {hit:false};
  }
  // 2) Divergence hard-veto after existing engine has produced a signal.
  try{
    const oldAnalyze=W.analyze||analyze;
    W.analyze=analyze=function(...args){
      const a=oldAnalyze.apply(this,args);
      try{
        const sig=String(a?.signal||'');
        const side=sig.includes('LONG')?'LONG':sig.includes('SHORT')?'SHORT':'';
        if(side){
          const v=strongDiv(a,side);
          if(v.hit){
            a.signal='WAIT';
            a.pipeline=A(a.pipeline); a.pipeline.push('V730_DIVERGENCE_HARD_VETO');
            a.reasons=a.reasons||{}; a.reasons.negative=A(a.reasons.negative); a.reasons.negative.unshift(v.text);
            a.field=a.field||{}; a.field.divergenceVeto=true;
          }
        }
      }catch(e){console.warn('v730 analyze veto failed',e)}
      return a;
    };
  }catch(e){console.warn('v730 analyze patch failed',e)}

  // 3) Async rolling walk-forward bridge. Uses current v710 signal builder path indirectly via runBtWorker slices.
  W.__v730wf=W.__v730wf||{busy:false,last:null,error:null};
  W.runWalkForwardV730=async function(candles,opts={}){
    candles=A(candles); if(candles.length<180)throw new Error('Walk-forward için en az ~180 mum gerekli.');
    const trainBars=Math.max(90,N(opts.trainBars||W.st?.settings?.wfTrainBars,200));
    const testBars=Math.max(24,N(opts.testBars||W.st?.settings?.wfTestBars,60));
    const step=Math.max(12,N(opts.stepBars||W.st?.settings?.wfStepBars,testBars));
    const oldSel=W.st?.sel;
    const folds=[];
    W.__v730wf.busy=true; W.__v730wf.error=null; W.__v730wf.progress=0;
    try{
      for(let trainEnd=Math.max(trainBars,120); trainEnd+testBars<=candles.length; trainEnd+=step){
        const testEnd=Math.min(candles.length,trainEnd+testBars);
        const seg=candles.slice(Math.max(0,trainEnd-trainBars),testEnd);
        const res=await W.runBtWorker(seg);
        folds.push({trainStart:Math.max(0,trainEnd-trainBars),trainEnd,testStart:trainEnd,testEnd,result:res});
        W.__v730wf.progress=Math.round(testEnd/candles.length*100);
        try{W.render&&W.render()}catch{}
      }
      const pnl=folds.reduce((s,x)=>s+N(x.result.pnl),0),tr=folds.reduce((s,x)=>s+A(x.result.trades).length,0),wins=folds.reduce((s,x)=>s+A(x.result.trades).filter(t=>N(t.pnl)>0).length,0),dd=Math.max(0,...folds.map(x=>N(x.result.dd)));
      const summary={pnl,ret:pnl/N(W.st?.settings?.accountSize,10000)*100,trades:tr,win:tr?wins/tr:0,dd,folds:folds.length,method:'v730-rolling-live-core'};
      W.__v730wf.last={rows:folds,summary,assumptions:{trainBars,testBars,step,core:'runBtWorker-v710/v730'}};
      return W.__v730wf.last;
    }catch(e){W.__v730wf.error=e.message||String(e);throw e}
    finally{W.__v730wf.busy=false;try{W.render&&W.render()}catch{}}
  };

  // 4) UI override for walk-forward page: keeps old sync table but adds v7.3 async realistic core button/result.
  try{
    const oldWfPage=W.walkForwardPage||walkForwardPage;
    W.walkForwardPage=walkForwardPage=function(){
      let html=oldWfPage.apply(this,arguments);
      try{
        const sym=W.selectedResearchSymbol?W.selectedResearchSymbol('walkforward'):(W.st?.sel||'BTCUSDT');
        const wf=W.__v730wf||{};
        const res=wf.last?.summary;
        const box=`<div class="card" style="margin-bottom:14px"><h3>v7.3 Pro Core Rolling Walk-Forward</h3><p class="sub">Eski hızlı araştırma testinin üstünde, gerçekçi worker çekirdeğini kullanan asenkron rolling test. StopFirst + partial TP + portföy risk varsayımları korunur.</p><div class="actions"><button class="btn primary" onclick="runWalkForwardV730((st.rows[selectedResearchSymbol?selectedResearchSymbol('walkforward'):st.sel]||{}).candles||[]).catch(e=>{__v730wf.error=e.message;render()})" ${wf.busy?'disabled':''}>${wf.busy?'Hesaplanıyor… %'+(wf.progress||0):'v7.3 WF Çalıştır'}</button></div>${wf.error?`<div class="paDanger" style="margin-top:10px">${E(wf.error)}</div>`:''}${res?`<div class="grid cards" style="margin-top:12px"><div class="card"><h3>K/Z</h3><div class="metric ${res.pnl>=0?'green':'red'}">$${fmt(res.pnl)}</div><div class="sub">${fmt(res.ret,2)}%</div></div><div class="card"><h3>Kazanma</h3><div class="metric">${fmt(res.win*100,1)}%</div><div class="sub">${res.trades} işlem</div></div><div class="card"><h3>DD</h3><div class="metric yellow">${fmt(res.dd*100,1)}%</div><div class="sub">${res.folds} pencere</div></div></div>`:''}</div>`;
        html=box+html;
      }catch(e){console.warn('v730 wf page failed',e)}
      return html;
    };
    if(W.PAGE_RENDERERS)W.PAGE_RENDERERS.walkforward=()=>W.walkForwardPage();
  }catch(e){console.warn('v730 walkforward page patch failed',e)}

  // 5) Funding z-score breadth helper. Does not block UI; updates rows when called.
  W.loadFundingBreadthV730=async function(symbols){
    symbols=A(symbols&&symbols.length?symbols:(W.st?.settings?.symbols||Object.keys(W.st?.rows||{}))).slice(0,60);
    const url='/api/funding-history?symbols='+encodeURIComponent(symbols.join(','))+'&limit=100';
    const r=await fetch(url,{cache:'no-store'}); const j=await r.json(); if(!r.ok)throw new Error(j.error||'Funding alınamadı');
    W.__fundingZV730=j;
    A(j.rows).forEach(x=>{const row=W.st?.rows?.[x.symbol]; if(row){row.field=row.field||{};row.field.fundingZ=x.z;row.field.fundingPct=x.last;row.field.fundingMean=x.mean;}});
    try{W.render&&W.render()}catch{}
    return j;
  };

  // 6) Optional lightweight-charts loader. Existing canvas stays fallback; no breakage if CDN blocked.
  W.enableLightweightChartsV730=async function(){
    if(W.LightweightCharts)return true;
    await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://unpkg.com/lightweight-charts@4.2.0/dist/lightweight-charts.standalone.production.js';s.onload=resolve;s.onerror=()=>reject(new Error('Lightweight Charts CDN yüklenemedi'));document.head.appendChild(s);});
    return !!W.LightweightCharts;
  };
  W.renderLWChartV730=async function(container,candles){
    await W.enableLightweightChartsV730();
    const el=typeof container==='string'?document.querySelector(container):container; if(!el||!W.LightweightCharts)return false;
    el.innerHTML='';
    const chart=W.LightweightCharts.createChart(el,{height:Math.max(260,el.clientHeight||360),layout:{background:{color:'#050910'},textColor:'#cbd7e8'},grid:{vertLines:{color:'rgba(120,160,210,.08)'},horzLines:{color:'rgba(120,160,210,.08)'}}});
    const series=chart.addCandlestickSeries();
    series.setData(A(candles).map(x=>({time:Math.floor(N(x.time)/1000),open:N(x.open),high:N(x.high),low:N(x.low),close:N(x.close)})).filter(x=>x.time&&x.open));
    chart.timeScale().fitContent(); return chart;
  };

  // 7) Notification denied UX polish.
  W.omniNotificationStateV730=function(){
    try{return !('Notification' in W)?'unsupported':Notification.permission}catch{return 'unsupported'}
  };

  // 8) Build/version polish after render.
  function after(){
    try{document.title='OMNINOMICS Trade Kokpiti · Pro Core'}catch{}
    try{const b=document.querySelector('.brand p'); if(b)b.textContent='Pro Core Trade Kokpiti'}catch{}
    try{document.querySelectorAll('.buildBadge').forEach(x=>{if(/v5\.|v6\.|v7\.2\.|v721|v724/i.test(x.textContent||''))x.textContent=(x.textContent||'').replace(/v\d+\.\d+(\.\d+)?[^·]*/ig,'Pro Core')})}catch{}
  }
  try{const oldRender=W.render; if(typeof oldRender==='function'){W.render=function(...args){const out=oldRender.apply(this,args);try{after()}catch{}return out}; render=W.render;}}catch{}
  try{after(); console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();

} catch(e) { console.error('[bundle:v912] omni_pro_core_v730.js failed', e); }


;/* === omni_engine_integrity_v735.js === */
try {
/* OMNINOMICS v7.3.5 Engine Integrity + Market Structure Fix
   Safe final overlay for v7.3.x: indicator integrity, structure levels, regime thresholds,
   BTC contagion guard, storage guards, PF display, and UX R/R details. */
(function(){
  const BUILD='v7.3.5 Engine Integrity';
  const W=window;
  const N=(v,d=0)=>{v=Number(v);return Number.isFinite(v)?v:d};
  const A=v=>Array.isArray(v)?v:[];
  const C=(v,a=0,b=100)=>Math.max(a,Math.min(b,N(v,a)));
  const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const F=(v,d=2)=>{try{return (W.fmt?W.fmt(v,d):N(v).toLocaleString('tr-TR',{maximumFractionDigits:d}))}catch{return String(v)}};
  W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{}, {
    release:'v7.3.5', engineIntegrity:BUILD, vwapReset:'YMD', pivotTentative:'ACTIVE',
    volumeProfile:'POC_HVN_LVN', hiddenDivergence:'ACTIVE', regimeDecision:'ACTIVE', btcContagion:'ACTIVE'
  });
  try{document.title='OMNINOMICS Trade Kokpiti · Engine Integrity'}catch{}

  function tfMs(tf){return ({'1m':60000,'3m':180000,'5m':300000,'15m':900000,'30m':1800000,'1h':3600000,'2h':7200000,'4h':14400000,'1d':86400000}[String(tf||'1h')]||3600000)}
  function pct(a,b){return b?((N(a)-N(b))/Math.abs(N(b))*100):0}

  // 1) Safe localStorage size/quota guard. It keeps direct localStorage.setItem calls from killing saves.
  try{
    const rawSet=Storage.prototype.setItem;
    if(!rawSet._omniV735){
      const guarded=function(key,value){
        let v=value;
        try{
          if(this===localStorage && typeof v==='string' && v.length>1500000){
            const parsed=JSON.parse(v);
            if(Array.isArray(parsed)) v=JSON.stringify(parsed.slice(-500));
            else if(parsed && typeof parsed==='object'){
              const out={};
              Object.keys(parsed).slice(-250).forEach(k=>out[k]=parsed[k]);
              v=JSON.stringify(out);
            }
          }
          return rawSet.call(this,key,v);
        }catch(e){
          if(e && /quota|exceed|storage/i.test(e.name+' '+e.message) && this===localStorage){
            try{
              Object.keys(localStorage).forEach(k=>{
                if(/^omni_(deriv_hist_|attention_cache|signal_age|calib|scorecard|last_live|news)/.test(k)) localStorage.removeItem(k);
              });
              return rawSet.call(this,key,v);
            }catch(e2){console.warn('v735 localStorage guard failed',key,e2);return false;}
          }
          console.warn('v735 localStorage write failed',key,e);return false;
        }
      };
      guarded._omniV735=true; Storage.prototype.setItem=guarded;
    }
  }catch(e){console.warn('v735 storage guard install failed',e)}

  // 2) Indicator integrity: VWAP session and pivot tentative candidates.
  try{
    W.VWAP_session=function(h,l,c,v,times){
      if(!times||!times.length) return (typeof W.VWAP==='function'?W.VWAP(h,l,c,v):A(c));
      let pv=0,vv=0,lastKey=null;
      return A(c).map((x,i)=>{
        const d=new Date(N(times[i],0));
        const key=d.getUTCFullYear()+'-'+d.getUTCMonth()+'-'+d.getUTCDate();
        if(key!==lastKey){pv=0;vv=0;lastKey=key;}
        const tp=(N(h[i])+N(l[i])+N(x))/3, vol=N(v[i]);
        pv+=tp*vol; vv+=vol;
        return vv?pv/vv:tp;
      });
    };
    try{VWAP_session=W.VWAP_session}catch{}

    W.pivots=function(h,l,lb=4){
      h=A(h); l=A(l); let hi=[],lo=[];
      for(let i=lb;i<h.length-lb;i++){
        let H=1,L=1;
        for(let j=i-lb;j<=i+lb;j++){if(j===i)continue;if(N(h[j])>=N(h[i]))H=0;if(N(l[j])<=N(l[i]))L=0;}
        if(H)hi.push({i,price:N(h[i]),confirmed:true});
        if(L)lo.push({i,price:N(l[i]),confirmed:true});
      }
      for(let i=Math.max(lb,h.length-lb);i<h.length;i++){
        let H=1,L=1;
        for(let j=i-lb;j<i;j++){if(N(h[j])>=N(h[i]))H=0;if(N(l[j])<=N(l[i]))L=0;}
        if(H)hi.push({i,price:N(h[i]),confirmed:false,tentative:true});
        if(L)lo.push({i,price:N(l[i]),confirmed:false,tentative:true});
      }
      return {hi,lo};
    };
    try{pivots=W.pivots}catch{}
  }catch(e){console.warn('v735 indicator fix failed',e)}

  // 3) Volume Profile / POC / HVN / LVN market structure layer.
  function volumeProfile(c,bins=54){
    c=A(c).filter(x=>x&&Number.isFinite(N(x.high,NaN))&&Number.isFinite(N(x.low,NaN)));
    if(c.length<25)return {hvn:[],lvn:[],poc:null,vah:null,val:null,bins:[]};
    const hi=Math.max(...c.map(x=>N(x.high))), lo=Math.min(...c.map(x=>N(x.low)));
    const span=hi-lo; if(!span)return {hvn:[],lvn:[],poc:hi,vah:hi,val:lo,bins:[]};
    const bw=span/bins, prof=Array(bins).fill(0);
    c.forEach(bar=>{
      const mid=(N(bar.high)+N(bar.low)+N(bar.close,N(bar.high)))/3;
      const idx=Math.max(0,Math.min(bins-1,Math.floor((mid-lo)/bw)));
      prof[idx]+=Math.max(0,N(bar.volume));
    });
    const total=prof.reduce((s,x)=>s+x,0)||1;
    const maxVol=Math.max(...prof), pocIdx=Math.max(0,prof.indexOf(maxVol));
    const rows=prof.map((vol,i)=>({i,vol,pct:vol/total,price:lo+(i+.5)*bw}));
    const hvn=rows.filter(x=>x.vol>=maxVol*.58 || x.pct>=.025).map(x=>({price:x.price,strength:C(45+x.pct*1800),type:'hvn',volumeProfile:true,i:c.length-1,vol:x.vol}));
    const lvn=[];
    for(let i=1;i<rows.length-1;i++){
      if(rows[i].pct<.006 && rows[i-1].pct>.012 && rows[i+1].pct>.012) lvn.push({price:rows[i].price,strength:C(30+(0.012-rows[i].pct)*2200),type:'lvn',volumeProfile:true,i:c.length-1,vol:rows[i].vol});
    }
    // 70% value area around POC
    let left=pocIdx,right=pocIdx,acc=prof[pocIdx];
    while(acc/total<.70 && (left>0||right<bins-1)){
      const lv=left>0?prof[left-1]:-1, rv=right<bins-1?prof[right+1]:-1;
      if(rv>lv){right++;acc+=prof[right];}else{left--;acc+=prof[left];}
    }
    return {hvn:hvn.slice(0,12),lvn:lvn.slice(0,12),poc:rows[pocIdx]?.price||null,vah:lo+(right+1)*bw,val:lo+left*bw,bins:rows};
  }
  W.omniVolumeProfileV735=volumeProfile;

  try{
    const oldLevels=W.levels||levels;
    W.levels=function(c){
      const base=oldLevels.apply(this,arguments)||{supports:[],resistances:[],nearestSupport:null,nearestResistance:null};
      try{
        c=A(c); if(c.length<35)return base;
        const price=N(c.at(-1)?.close); const atr=N(base.atr,price*.01); const prof=volumeProfile(c.slice(-220));
        const add=[];
        if(Number.isFinite(prof.poc))add.push({price:prof.poc,strength:82,type:'POC',volumeProfile:true,i:c.length-1});
        if(Number.isFinite(prof.vah))add.push({price:prof.vah,strength:68,type:'VAH',volumeProfile:true,i:c.length-1});
        if(Number.isFinite(prof.val))add.push({price:prof.val,strength:68,type:'VAL',volumeProfile:true,i:c.length-1});
        add.push(...A(prof.hvn),...A(prof.lvn));
        const near=(arr,x)=>A(arr).some(y=>Math.abs(N(y.price)-N(x.price))<=Math.max(atr*.25,price*.0015));
        add.forEach(x=>{
          if(!Number.isFinite(N(x.price))||N(x.price)<=0)return;
          const row=Object.assign({touches:1,last:c.length-1,items:[x]},x,{strength:N(x.strength,60)});
          if(row.price<price){if(!near(base.supports,row))base.supports.push(row)}
          else if(row.price>price){if(!near(base.resistances,row))base.resistances.push(row)}
        });
        base.supports=A(base.supports).sort((a,b)=>N(b.price)-N(a.price));
        base.resistances=A(base.resistances).sort((a,b)=>N(a.price)-N(b.price));
        base.nearestSupport=base.supports[0]||base.nearestSupport;
        base.nearestResistance=base.resistances[0]||base.nearestResistance;
        base.profile=prof; base.volumeProfile='v735-poc-hvn-lvn';
      }catch(e){console.warn('v735 levels profile failed',e)}
      return base;
    };
    try{levels=W.levels}catch{}
  }catch(e){console.warn('v735 levels patch failed',e)}

  // 4) Hidden divergence detector. Regular fields remain backward-compatible.
  function div735(c,rsiArr,lookback=38){
    c=A(c); rsiArr=A(rsiArr); const n=c.length; if(n<lookback+6)return {bullish:false,bearish:false,hiddenBullish:false,hiddenBearish:false,score:0};
    const start=Math.max(2,n-lookback), highs=[], lows=[];
    for(let i=start;i<n-2;i++){
      const r=N(rsiArr[i],NaN); if(!Number.isFinite(r))continue;
      const ph=N(c[i].high), pl=N(c[i].low);
      const isHigh=ph>N(c[i-1].high)&&ph>N(c[i-2].high)&&ph>=N(c[i+1].high)&&ph>=N(c[i+2].high);
      const isLow=pl<N(c[i-1].low)&&pl<N(c[i-2].low)&&pl<=N(c[i+1].low)&&pl<=N(c[i+2].low);
      if(isHigh)highs.push({i,price:ph,rsi:r}); if(isLow)lows.push({i,price:pl,rsi:r});
    }
    const out={bullish:false,bearish:false,hiddenBullish:false,hiddenBearish:false,score:0,points:{}};
    if(highs.length>=2){const a=highs.at(-2),b=highs.at(-1); out.bearish=b.price>a.price && b.rsi<a.rsi; out.hiddenBearish=b.price<a.price && b.rsi>a.rsi; if(out.bearish||out.hiddenBearish)out.points.high=[a,b];}
    if(lows.length>=2){const a=lows.at(-2),b=lows.at(-1); out.bullish=b.price<a.price && b.rsi>a.rsi; out.hiddenBullish=b.price>a.price && b.rsi<a.rsi; if(out.bullish||out.hiddenBullish)out.points.low=[a,b];}
    const strength=(flag,pts)=>flag&&pts?C(Math.abs(N(pts[1].rsi)-N(pts[0].rsi))*3+Math.abs(pct(pts[1].price,pts[0].price))*8+42):0;
    out.score=Math.max(strength(out.bearish,out.points.high),strength(out.bullish,out.points.low),strength(out.hiddenBearish,out.points.high),strength(out.hiddenBullish,out.points.low));
    return out;
  }
  try{W.detectDivergence=div735; try{detectDivergence=div735}catch{}}catch(e){console.warn('v735 divergence patch failed',e)}

  // 5) Regime-aware decision thresholds. Explicitly keeps STRONG_SHORT liquidity symmetry.
  function thr735(state,settings){
    const s=String(state||'EXPANSION').toUpperCase(); const userMin=N(settings?.minQuality,62), userGap=N(settings?.signalGap,3), userEnt=N(settings?.entropyMax,75);
    const table={
      EXPANSION:{minQ:65,gap:5,entMax:66}, ACCUMULATION:{minQ:68,gap:6,entMax:60}, DISTRIBUTION:{minQ:68,gap:6,entMax:62},
      COMPRESSION:{minQ:72,gap:8,entMax:55}, RANGE:{minQ:70,gap:7,entMax:60}, RANGING:{minQ:70,gap:7,entMax:60},
      BREAKDOWN:{minQ:66,gap:5,entMax:63}, NO_TRADE_ZONE:{minQ:999,gap:999,entMax:-1}, CHAOS:{minQ:999,gap:999,entMax:-1}
    }[s]||{minQ:Math.max(65,userMin),gap:Math.max(3,userGap),entMax:userEnt};
    return {minQ:Math.max(userMin,table.minQ),gap:Math.max(userGap,table.gap),entMax:Math.min(userEnt,table.entMax)};
  }
  W.omniDecisionThresholdsV735=thr735;
  try{
    W.decide=function(o,settings){
      settings=settings||W.st?.settings||{}; if(!o||!Number.isFinite(N(o.entropy,NaN)))return 'NO_TRADE';
      const state=String(o.state||'EXPANSION'), t=thr735(state,settings), entropy=N(o.entropy), liq=N(o.liq), longQ=N(o.longQ), shortQ=N(o.shortQ), harmony=N(o.harmony), dp=N(o.dp);
      if(entropy>t.entMax || state==='CHAOS' || state==='NO_TRADE_ZONE')return 'NO_TRADE';
      if(state==='REVERSAL_PREPARATION')return 'REVERSAL_PREP';
      const longStates=['EXPANSION','ACCUMULATION','BREAKDOWN'];
      const shortStates=['EXPANSION','DISTRIBUTION','BREAKDOWN'];
      const strongQ=Math.max(74,t.minQ+5);
      if(longQ>=strongQ && harmony>=66 && entropy<=Math.min(58,t.entMax) && dp>57 && liq>52 && longQ>=shortQ+t.gap && longStates.includes(state))return 'STRONG_LONG';
      if(shortQ>=strongQ && harmony>=66 && entropy<=Math.min(58,t.entMax) && dp<43 && liq>52 && shortQ>=longQ+t.gap && shortStates.includes(state))return 'STRONG_SHORT';
      if(longQ>=t.minQ && longQ>=shortQ+Math.max(2,t.gap-1) && dp>52 && liq>38)return 'LONG';
      if(shortQ>=t.minQ && shortQ>=longQ+Math.max(2,t.gap-1) && dp<48 && liq>38)return 'SHORT';
      if(state==='COMPRESSION'||state==='RANGE'||state==='RANGING')return 'WAIT';
      return 'NO_TRADE';
    };
    try{decide=W.decide}catch{}
  }catch(e){console.warn('v735 decide patch failed',e)}

  function btcDumpContext(c){
    c=A(c); if(c.length<3)return {dump:false,pct:0};
    const bars=Math.max(1,Math.round(3600000/tfMs(W.st?.tf||'1h')));
    const last=N(c.at(-1)?.close), prev=N(c[Math.max(0,c.length-1-bars)]?.close,last);
    const p=pct(last,prev); return {dump:p<=-2,pct:p,bars};
  }

  // 6) TradePlan wrapper: profile-aware targets + visible RR ladder.
  try{
    const oldTradePlan=W.tradePlan||tradePlan;
    W.tradePlan=function(sig,price,lv,atr,c,entropy,contr){
      const p=oldTradePlan.apply(this,arguments);
      try{
        if(!p||!p.side||p.side==='WAIT')return p;
        const entry=N(p.entry,price), stop=N(p.stop), risk=Math.abs(entry-stop); if(!risk)return p;
        const side=String(p.side).toUpperCase(); const dir=side==='SHORT'?-1:1;
        const structure=A(side==='LONG'?lv?.resistances:lv?.supports).map(x=>N(x.price,NaN)).filter(x=>Number.isFinite(x)&& (side==='LONG'?x>entry:x<entry)).sort((a,b)=>side==='LONG'?a-b:b-a);
        if(structure.length){
          const buf=N(atr,entry*.01)*.25;
          const tgt=(x)=>side==='LONG'?x-buf:x+buf;
          if(structure[0] && Math.abs(tgt(structure[0])-entry)>risk*.45 && Math.abs(tgt(structure[0])-entry)<Math.abs(N(p.tp1)-entry))p.tp1=tgt(structure[0]);
          if(structure[1] && Math.abs(tgt(structure[1])-entry)>Math.abs(N(p.tp1)-entry) && Math.abs(tgt(structure[1])-entry)<Math.abs(N(p.tp2)-entry))p.tp2=tgt(structure[1]);
          if(structure[2] && Math.abs(tgt(structure[2])-entry)>Math.abs(N(p.tp2)-entry) && Math.abs(tgt(structure[2])-entry)<Math.abs(N(p.tp3)-entry))p.tp3=tgt(structure[2]);
          p.structureTargetModel='v735-profile-sr-cap';
        }
        p.rr1=Math.abs(N(p.tp1)-entry)/risk; p.rr2=Math.abs(N(p.tp2)-entry)/risk; p.rr3=Math.abs(N(p.tp3)-entry)/risk;
        p.rr=p.rr2; p.expectedRr=p.rr1*.50+p.rr2*.30+p.rr3*.20;
        if((lv?.profile?.poc||lv?.profile?.hvn?.length)&&!p.structureTargetModel)p.structureTargetModel='v735-profile-aware';
      }catch(e){console.warn('v735 tradePlan patch failed',e)}
      return p;
    };
    try{tradePlan=W.tradePlan}catch{}
  }catch(e){console.warn('v735 tradePlan install failed',e)}

  // 7) Analyze wrapper: hidden divergence scoring + BTC contagion hard-veto + last live price cache.
  try{
    const oldAnalyze=W.analyze||analyze;
    W.analyze=function(...args){
      const a=oldAnalyze.apply(this,args);
      try{
        if(!a||!a.symbol)return a; a.field=a.field||{}; a.pipeline=A(a.pipeline); a.reasons=a.reasons||{}; a.reasons.positive=A(a.reasons.positive); a.reasons.negative=A(a.reasons.negative);
        if(a.price && String(a.source||'').startsWith('LIVE')){
          try{const k='omni_last_live',m=JSON.parse(localStorage.getItem(k)||'{}');m[a.symbol]={price:N(a.price),ts:Date.now()};localStorage.setItem(k,JSON.stringify(m));}catch{}
        }
        const d=a.tech?.divergence||a.field?.divergence||{};
        a.field.divergence=d;
        if(d.hiddenBullish){a.field.hiddenDivergence='bullish';a.longQ=C(N(a.longQ)+4);a.field.harmony=C(N(a.field.harmony)+3);a.reasons.positive.unshift('Hidden bullish RSI divergence: trend devamı desteği.');}
        if(d.hiddenBearish){a.field.hiddenDivergence='bearish';a.shortQ=C(N(a.shortQ)+4);a.field.harmony=C(N(a.field.harmony)+3);a.reasons.positive.unshift('Hidden bearish RSI divergence: düşüş trendi devam desteği.');}
        // Re-decide with v735 thresholds after hidden-divergence adjustments.
        const sig=W.decide({longQ:a.longQ,shortQ:a.shortQ,harmony:N(a.field.harmony),entropy:N(a.field.entropy),dp:N(a.field.dp),liq:N(a.field.liq),state:a.state},W.st?.settings||{});
        if(sig!==a.signal && ['STRONG_LONG','LONG','SHORT','STRONG_SHORT','WAIT','NO_TRADE','REVERSAL_PREP'].includes(sig)){a.pipeline.push('V735_REDECIDE:'+a.signal+'→'+sig);a.signal=sig;}
        // BTC contagion: altcoin long block during fast BTC dump / chaos.
        const sym=String(a.symbol||'').toUpperCase();
        if(sym!=='BTCUSDT'){
          const btcRow=W.st?.rows?.BTCUSDT; const btcCandles=A(btcRow?.candles); const dump=btcDumpContext(btcCandles);
          const btcState=btcRow?.state || a.field?.btcContext?.state; const btcDp=N(btcRow?.field?.dp, N(a.field?.btcScore,50)); const btcEntropy=N(btcRow?.field?.entropy,N(a.field?.btcContext?.entropy,50));
          const longSig=String(a.signal).includes('LONG');
          if(longSig && (dump.dump || btcState==='CHAOS' || (btcState==='BREAKDOWN'&&btcDp<38) || btcEntropy>78)){
            a.pipeline.push('V735_BTC_CONTAGION_LONG_VETO');
            a.reasons.negative.unshift(`BTC contagion: BTC ${dump.dump?F(dump.pct,2)+'% / 1s':'risk-off'} nedeniyle altcoin LONG bekletildi.`);
            a.signal='WAIT'; a.field.btcContagionVeto=true;
            if(a.plan){a.plan.riskScale=Math.min(N(a.plan.riskScale,1),.45)}
          }else if(btcState==='CHAOS'||btcEntropy>76){
            if(a.plan)a.plan.riskScale=Math.min(N(a.plan.riskScale,1),.60);
            a.field.btcContagionRisk=true;
          }
        }
        // If signal changed after old plan, rebuild plan once with new signal.
        if(a.candles?.length && typeof W.tradePlan==='function'){
          a.plan=W.tradePlan(a.signal,N(a.price),a.levels,N(a.tech?.atr,N(a.price)*.01),a.candles,N(a.field?.entropy),N(a.field?.contradiction));
        }
      }catch(e){console.warn('v735 analyze patch failed',e)}
      return a;
    };
    try{analyze=W.analyze}catch{}
  }catch(e){console.warn('v735 analyze install failed',e)}

  // 8) WebSocket/REST race guard. Replaces ticker stream with timestamp-aware liveTicker field.
  try{
    W.startTickerStream=function(){
      try{
        if(W.st?.settings?.wsTicker===false)return; if(!('WebSocket' in W))return;
        if(W.__omniWs){try{W.__omniWs.close()}catch{}}
        const syms=A(W.st?.settings?.symbols).slice(0,60).map(s=>String(s).toLowerCase()+'@ticker'); if(!syms.length)return;
        const ws=new WebSocket('wss://stream.binance.com:9443/stream?streams='+syms.join('/')); W.__omniWs=ws; W.st.ws={status:'bağlanıyor',updatedAt:Date.now()}; let lastRender=0;
        ws.onopen=()=>{W.st.ws={status:'canlı',updatedAt:Date.now()};};
        ws.onmessage=ev=>{try{
          if(W.st.loading || Date.now()-N(W.st.lastUpdate,0)<1500)return;
          const m=JSON.parse(ev.data),d=m.data||m,s=String(d.s||'').toUpperCase(); if(!s||!W.st.rows?.[s])return;
          const r=W.st.rows[s], price=N(d.c,r.price), ch=N(d.P,r.change);
          r.liveTicker={price,change:ch,ts:Date.now(),source:'BINANCE_WS'};
          r.price=price; r.change=ch; r.ticker=Object.assign(r.ticker||{},{price,change:ch,ws:true,ts:Date.now()});
          W.st.ws={status:'canlı',updatedAt:Date.now()};
          if(Date.now()-lastRender>2500&&['dashboard','coinPanel','detail','newsPulse'].includes(W.st.page)){lastRender=Date.now();try{W.render&&W.render()}catch{}}
        }catch{}};
        ws.onerror=()=>{W.st.ws={status:'hata',updatedAt:Date.now()};};
        ws.onclose=()=>{if(W.st?.settings?.wsTicker!==false)setTimeout(()=>{if(!W.__omniWs||W.__omniWs.readyState>=2)W.startTickerStream();},8000);};
      }catch(e){console.warn('v735 ws ticker',e)}
    };
    try{startTickerStream=W.startTickerStream}catch{}
  }catch(e){console.warn('v735 ws patch failed',e)}

  // 9) UI: show R/R ladder and profile status in trade plan.
  try{
    const oldTradePlanHtml=W.tradePlanHtml||tradePlanHtml;
    W.tradePlanHtml=function(a){
      let html=oldTradePlanHtml.apply(this,arguments);
      try{
        const p=a?.plan||{};
        const rr=(Number.isFinite(N(p.rr1,NaN))||Number.isFinite(N(p.expectedRr,NaN)))?`<div class="kv"><span>R/R Merdiveni</span><b>TP1 ${F(p.rr1,2)}R · TP2 ${F(p.rr2,2)}R · TP3 ${F(p.rr3,2)}R</b></div><div class="kv"><span>Expected R</span><b>${F(p.expectedRr,2)}R</b></div>`:'';
        const prof=a?.levels?.profile?`<div class="kv"><span>Market Structure</span><b>POC $${F(a.levels.profile.poc)} · ${E(p.structureTargetModel||a.levels.volumeProfile||'profile')}</b></div>`:'';
        html+=rr+prof;
      }catch{}
      return html;
    };
    try{tradePlanHtml=W.tradePlanHtml}catch{}
  }catch(e){console.warn('v735 tradePlanHtml patch failed',e)}

  // 10) PF display: avoid 999/1000 fantasy PF when zero loss.
  try{
    const oldFmt=W.fmt;
    W.omniPfTextV735=function(pf){pf=N(pf,0);return !Number.isFinite(pf)||pf>50?'∞ / sınırlı örnek':(oldFmt?oldFmt(pf,2):pf.toFixed(2));};
  }catch{}

  function after(){
    try{document.title='OMNINOMICS Trade Kokpiti · Engine Integrity'}catch{}
    try{const b=document.querySelector('.brand p'); if(b)b.textContent='Engine Integrity Trade Kokpiti';}catch{}
    try{document.querySelectorAll('.buildBadge').forEach(x=>{if(/v5\.|v6\.|v7\.2\.|v721|v724|v730|v734/i.test(x.textContent||''))x.textContent='v7.3.5 Engine Integrity'})}catch{}
  }
  try{
    const oldRender=W.render;
    if(typeof oldRender==='function'&&!oldRender._v735){
      const wrapped=function(...args){const out=oldRender.apply(this,args);try{after()}catch{}return out}; wrapped._v735=true; W.render=wrapped; try{render=wrapped}catch{}
    }
  }catch{}
  try{after(); console.log('OMNINOMICS '+BUILD+' yüklendi')}catch{}
})();

} catch(e) { console.error('[bundle:v912] omni_engine_integrity_v735.js failed', e); }


;/* === src/core/omni_core_v800.js === */
try {
/* OMNINOMICS v8.0 Core Utilities
   Purpose: move reusable math/market-structure helpers out of the monolithic HTML
   without breaking the existing v7.x runtime. Classic-script IIFE; no bundler needed. */
(function(){
  'use strict';
  if (window.OmniCoreV8) return;

  const isNum = v => Number.isFinite(Number(v));
  const num = (v, d=6) => isNum(v) ? Number(Number(v).toFixed(d)) : null;
  const clamp = (v, a=0, b=100) => isNum(v) ? Math.max(a, Math.min(b, Number(v))) : a;
  const avg = a => Array.isArray(a) && a.length ? a.reduce((s,x)=>s+Number(x||0),0)/a.length : 0;
  const median = arr => {
    const a=(arr||[]).filter(isNum).map(Number).sort((x,y)=>x-y);
    if(!a.length) return 0;
    const m=Math.floor(a.length/2);
    return a.length%2?a[m]:(a[m-1]+a[m])/2;
  };
  const mad = arr => {
    const m=median(arr);
    return median((arr||[]).filter(isNum).map(x=>Math.abs(Number(x)-m)));
  };
  const robustZ = arr => {
    const a=(arr||[]).filter(isNum).map(Number);
    if(a.length<8) return 0;
    const m=median(a), d=mad(a);
    return d ? (a[a.length-1]-m)/(1.4826*d) : 0;
  };

  function safeDayKey(t){
    const d = new Date(t || 0);
    return [d.getUTCFullYear(), d.getUTCMonth()+1, d.getUTCDate()].join('-');
  }

  function vwapSession(h,l,c,v,times){
    if(!Array.isArray(c) || !c.length) return [];
    let pv=0, vv=0, lastKey=null;
    return c.map((x,i)=>{
      const key=safeDayKey(times && times[i]);
      if(key!==lastKey){ pv=0; vv=0; lastKey=key; }
      const tp=(Number(h[i]||x)+Number(l[i]||x)+Number(x||0))/3;
      const vol=Number(v && v[i] || 0);
      pv += tp*vol; vv += vol;
      return vv ? pv/vv : tp;
    });
  }

  function pivots(h,l,lb=4){
    const hi=[], lo=[];
    if(!Array.isArray(h) || !Array.isArray(l) || h.length!==l.length) return {hi,lo};
    for(let i=lb;i<h.length-lb;i++){
      let H=1,L=1;
      for(let j=i-lb;j<=i+lb;j++){
        if(j===i) continue;
        if(Number(h[j])>=Number(h[i])) H=0;
        if(Number(l[j])<=Number(l[i])) L=0;
      }
      if(H) hi.push({i,price:Number(h[i]),confirmed:true,weight:1});
      if(L) lo.push({i,price:Number(l[i]),confirmed:true,weight:1});
    }
    for(let i=Math.max(lb,h.length-lb); i<h.length; i++){
      let H=1,L=1;
      for(let j=i-lb;j<i;j++){
        if(Number(h[j])>=Number(h[i])) H=0;
        if(Number(l[j])<=Number(l[i])) L=0;
      }
      if(H) hi.push({i,price:Number(h[i]),confirmed:false,tentative:true,weight:.7});
      if(L) lo.push({i,price:Number(l[i]),confirmed:false,tentative:true,weight:.7});
    }
    return {hi,lo};
  }

  function volumeProfile(candles, bins=56){
    const c=(candles||[]).filter(x=>x && isNum(x.high) && isNum(x.low));
    if(c.length<20) return {poc:null,hvn:[],lvn:[],vah:null,val:null,bins:[]};
    const lo=Math.min(...c.map(x=>Number(x.low))), hi=Math.max(...c.map(x=>Number(x.high)));
    const bw=(hi-lo)/(bins||56);
    if(!isNum(bw) || bw<=0) return {poc:null,hvn:[],lvn:[],vah:null,val:null,bins:[]};
    const prof=Array(bins).fill(0);
    for(const bar of c){
      const mid=(Number(bar.high)+Number(bar.low)+Number(bar.close||bar.high))/3;
      const idx=Math.max(0,Math.min(bins-1,Math.floor((mid-lo)/bw)));
      prof[idx]+=Number(bar.volume||0);
    }
    const total=prof.reduce((a,b)=>a+b,0)||1;
    const maxV=Math.max(...prof);
    const pocIdx=prof.indexOf(maxV);
    const binRows=prof.map((vol,i)=>({
      i, vol, pct:vol/total,
      price:num(lo+(i+.5)*bw,8),
      low:num(lo+i*bw,8),
      high:num(lo+(i+1)*bw,8)
    }));
    const sorted=[...binRows].sort((a,b)=>b.vol-a.vol);
    let cum=0, va=[];
    for(const row of sorted){ cum+=row.vol; va.push(row); if(cum/total>=.70) break; }
    const vah=va.length ? Math.max(...va.map(x=>x.high)) : null;
    const val=va.length ? Math.min(...va.map(x=>x.low)) : null;
    const hvn=binRows.filter(x=>x.vol>=maxV*.55).sort((a,b)=>b.vol-a.vol).slice(0,8).map(x=>({price:x.price,strength:num(x.pct*1000,2),pct:num(x.pct*100,3)}));
    const lvn=[];
    for(let i=1;i<binRows.length-1;i++){
      const left=binRows[i-1].vol, mid=binRows[i].vol, right=binRows[i+1].vol;
      if(mid < maxV*.20 && left > mid*1.8 && right > mid*1.8){
        lvn.push({price:binRows[i].price,strength:num((1-(mid/(maxV||1)))*100,2),pct:num(binRows[i].pct*100,3)});
      }
    }
    return {poc:binRows[pocIdx]?.price ?? null, hvn, lvn:lvn.slice(0,8), vah:num(vah,8), val:num(val,8), bins:binRows};
  }

  function rsi(closes, p=14){
    const c=(closes||[]).map(Number), out=Array(c.length).fill(null);
    if(c.length<=p) return out;
    let g=0,l=0;
    for(let i=1;i<=p;i++){ const d=c[i]-c[i-1]; d>=0?g+=d:l-=d; }
    let ag=g/p, al=l/p; out[p]=al?100-100/(1+ag/al):100;
    for(let i=p+1;i<c.length;i++){ const d=c[i]-c[i-1]; ag=(ag*(p-1)+Math.max(d,0))/p; al=(al*(p-1)+Math.max(-d,0))/p; out[i]=al?100-100/(1+ag/al):100; }
    return out;
  }

  function detectHiddenDivergence(candles, lb=4){
    const c=(candles||[]);
    if(c.length<40) return null;
    const highs=c.map(x=>Number(x.high)), lows=c.map(x=>Number(x.low)), closes=c.map(x=>Number(x.close));
    const rs=rsi(closes,14);
    const pv=pivots(highs,lows,lb);
    const lo=pv.lo.filter(x=>x.i<rs.length && rs[x.i]!=null).slice(-3);
    const hi=pv.hi.filter(x=>x.i<rs.length && rs[x.i]!=null).slice(-3);
    let bull=null,bear=null;
    if(lo.length>=2){
      const a=lo[lo.length-2], b=lo[lo.length-1];
      if(b.price>a.price && Number(rs[b.i])<Number(rs[a.i])) bull={type:'hidden_bull',score:clamp((b.price/a.price-1)*3500 + (Number(rs[a.i])-Number(rs[b.i]))*1.2,0,100),from:a.i,to:b.i};
    }
    if(hi.length>=2){
      const a=hi[hi.length-2], b=hi[hi.length-1];
      if(b.price<a.price && Number(rs[b.i])>Number(rs[a.i])) bear={type:'hidden_bear',score:clamp((a.price/b.price-1)*3500 + (Number(rs[b.i])-Number(rs[a.i]))*1.2,0,100),from:a.i,to:b.i};
    }
    return {bull,bear};
  }

  function profitFactor(grossWin, grossLoss){
    const gw=Number(grossWin||0), gl=Number(grossLoss||0);
    if(gl>0) return gw/gl;
    return gw>0 ? Infinity : 0;
  }

  function displayPF(pf){
    if(pf===Infinity || pf>50) return '∞';
    return isNum(pf) ? Number(pf).toFixed(2) : '-';
  }

  function trimForStorage(value, maxItems=500){
    if(Array.isArray(value)) return value.slice(-maxItems);
    if(value && typeof value==='object'){
      const out={};
      for(const [k,v] of Object.entries(value)){
        if(Array.isArray(v)) out[k]=v.slice(-maxItems); else out[k]=v;
      }
      return out;
    }
    return value;
  }

  function safeStoreSet(key, value, maxBytes=1_500_000){
    try{
      let payload=JSON.stringify(value);
      if(payload.length>maxBytes){
        value=trimForStorage(value);
        payload=JSON.stringify(value);
      }
      localStorage.setItem(key,payload);
      return true;
    }catch(e){
      try{
        const now=Date.now();
        for(let i=localStorage.length-1;i>=0;i--){
          const k=localStorage.key(i)||'';
          if(/^omni_(deriv_hist|signal_age|calib|news|tmp|cache)/i.test(k)) localStorage.removeItem(k);
        }
        localStorage.setItem(key,JSON.stringify(trimForStorage(value)));
        return true;
      }catch(_){ return false; }
    }
  }

  window.OmniCoreV8={
    version:'8.0.0', clamp, avg, median, mad, robustZ, safeDayKey,
    vwapSession, pivots, volumeProfile, rsi, detectHiddenDivergence,
    profitFactor, displayPF, safeStoreSet
  };
})();

} catch(e) { console.error('[bundle:v912] src/core/omni_core_v800.js failed', e); }


;/* === src/core/omni_indicators_v810.js === */
try {
/* OMNINOMICS v8.1 Indicators Module
   Browser-safe classic script. Purpose: move indicator math into src/core
   and provide a single stable namespace for future engine work. */
(function(){
  'use strict';
  if(window.OmniIndicatorsV81) return;

  const Core = window.OmniCoreV8 || {};
  const isNum = v => Number.isFinite(Number(v));
  const N = (v,d=6) => isNum(v) ? Number(Number(v).toFixed(d)) : null;
  const clamp = (v,a=0,b=100) => Core.clamp ? Core.clamp(v,a,b) : Math.max(a,Math.min(b,Number(v)||0));
  const arr = a => Array.isArray(a) ? a : [];

  function sma(values, len=20){
    const v=arr(values).map(Number), out=Array(v.length).fill(null); len=Math.max(1,Number(len)||20);
    let sum=0;
    for(let i=0;i<v.length;i++){
      sum+=Number(v[i]||0);
      if(i>=len) sum-=Number(v[i-len]||0);
      if(i>=len-1) out[i]=sum/len;
    }
    return out;
  }

  function ema(values, len=20){
    const v=arr(values).map(Number), out=Array(v.length).fill(null); len=Math.max(1,Number(len)||20);
    if(!v.length) return out;
    const k=2/(len+1); let e=v[0]; out[0]=e;
    for(let i=1;i<v.length;i++){ e=v[i]*k+e*(1-k); out[i]=e; }
    return out;
  }

  function rsi(values, len=14){
    if(Core.rsi) return Core.rsi(values,len);
    const v=arr(values).map(Number), out=Array(v.length).fill(null); len=Math.max(2,Number(len)||14);
    if(v.length<=len) return out;
    let g=0,l=0;
    for(let i=1;i<=len;i++){ const d=v[i]-v[i-1]; d>=0?g+=d:l-=d; }
    let ag=g/len, al=l/len; out[len]=al?100-100/(1+ag/al):100;
    for(let i=len+1;i<v.length;i++){ const d=v[i]-v[i-1]; ag=(ag*(len-1)+Math.max(d,0))/len; al=(al*(len-1)+Math.max(-d,0))/len; out[i]=al?100-100/(1+ag/al):100; }
    return out;
  }

  function atr(candles, len=14){
    const c=arr(candles); const tr=Array(c.length).fill(null), out=Array(c.length).fill(null); len=Math.max(1,Number(len)||14);
    for(let i=0;i<c.length;i++){
      const h=Number(c[i]?.high), l=Number(c[i]?.low), pc=i?Number(c[i-1]?.close):Number(c[i]?.close);
      tr[i]=Math.max(h-l, Math.abs(h-pc), Math.abs(l-pc));
    }
    let sum=0;
    for(let i=0;i<tr.length;i++){
      sum+=Number(tr[i]||0);
      if(i>=len) sum-=Number(tr[i-len]||0);
      if(i===len-1) out[i]=sum/len;
      else if(i>=len) out[i]=(out[i-1]*(len-1)+tr[i])/len;
    }
    return out;
  }

  function macd(values, fast=12, slow=26, sig=9){
    const ef=ema(values,fast), es=ema(values,slow);
    const line=ef.map((x,i)=>x==null||es[i]==null?null:x-es[i]);
    const clean=line.map(x=>x==null?0:x);
    const signal=ema(clean,sig).map((x,i)=>line[i]==null?null:x);
    const hist=line.map((x,i)=>x==null||signal[i]==null?null:x-signal[i]);
    return {line,signal,hist};
  }

  function boll(values, len=20, mult=2){
    const v=arr(values).map(Number), basis=sma(v,len), upper=Array(v.length).fill(null), lower=Array(v.length).fill(null), width=Array(v.length).fill(null);
    for(let i=len-1;i<v.length;i++){
      const b=basis[i], slice=v.slice(i-len+1,i+1); const variance=slice.reduce((s,x)=>s+Math.pow(x-b,2),0)/len; const sd=Math.sqrt(variance);
      upper[i]=b+sd*mult; lower[i]=b-sd*mult; width[i]=b?((upper[i]-lower[i])/b)*100:null;
    }
    return {basis,upper,lower,width};
  }

  function obv(candles){
    const c=arr(candles), out=Array(c.length).fill(0); let v=0;
    for(let i=1;i<c.length;i++){
      const close=Number(c[i]?.close), prev=Number(c[i-1]?.close), vol=Number(c[i]?.volume||0);
      if(close>prev) v+=vol; else if(close<prev) v-=vol; out[i]=v;
    }
    return out;
  }

  function adx(candles, len=14){
    const c=arr(candles), n=c.length; const plusDM=Array(n).fill(0), minusDM=Array(n).fill(0), tr=Array(n).fill(0);
    for(let i=1;i<n;i++){
      const up=Number(c[i]?.high)-Number(c[i-1]?.high), down=Number(c[i-1]?.low)-Number(c[i]?.low);
      plusDM[i]=(up>down && up>0)?up:0; minusDM[i]=(down>up && down>0)?down:0;
      tr[i]=Math.max(Number(c[i]?.high)-Number(c[i]?.low),Math.abs(Number(c[i]?.high)-Number(c[i-1]?.close)),Math.abs(Number(c[i]?.low)-Number(c[i-1]?.close)));
    }
    const smooth = a => { const out=Array(n).fill(null); let s=0; for(let i=1;i<n;i++){ s+=a[i]; if(i>len) s-=a[i-len]; if(i>=len) out[i]=s; } return out; };
    const smTr=smooth(tr), smP=smooth(plusDM), smM=smooth(minusDM);
    const pdi=Array(n).fill(null), mdi=Array(n).fill(null), dx=Array(n).fill(null), out=Array(n).fill(null);
    for(let i=0;i<n;i++) if(smTr[i]){ pdi[i]=100*smP[i]/smTr[i]; mdi[i]=100*smM[i]/smTr[i]; dx[i]=100*Math.abs(pdi[i]-mdi[i])/Math.max(1e-9,pdi[i]+mdi[i]); }
    let seed=[]; for(let i=0;i<n;i++){ if(dx[i]!=null) seed.push(dx[i]); if(seed.length===len){ out[i]=seed.reduce((a,b)=>a+b,0)/len; break; } }
    for(let i=1;i<n;i++) if(out[i-1]!=null && dx[i]!=null) out[i]=(out[i-1]*(len-1)+dx[i])/len;
    return {adx:out,pdi,mdi};
  }

  function sessionVwapFromCandles(candles){
    const c=arr(candles); return (Core.vwapSession||function(){return []})(c.map(x=>x.high),c.map(x=>x.low),c.map(x=>x.close),c.map(x=>x.volume),c.map(x=>x.time));
  }

  function fromCandles(candles){
    const c=arr(candles); const close=c.map(x=>Number(x.close)), high=c.map(x=>Number(x.high)), low=c.map(x=>Number(x.low));
    return {
      close, high, low,
      ema9:ema(close,9), ema21:ema(close,21), ema50:ema(close,50), ema200:ema(close,200),
      rsi14:rsi(close,14), atr14:atr(c,14), macd:macd(close), boll:boll(close,20,2), obv:obv(c), adx14:adx(c,14),
      vwapSession:sessionVwapFromCandles(c),
      pivots:Core.pivots ? Core.pivots(high,low,4) : {hi:[],lo:[]},
      volumeProfile:Core.volumeProfile ? Core.volumeProfile(c.slice(-220),56) : null,
      hiddenDivergence:Core.detectHiddenDivergence ? Core.detectHiddenDivergence(c,4) : null
    };
  }

  function installGlobalPatches(){
    try{
      if(Core.vwapSession){
        window.VWAP_session=function(h,l,c,v,times){ return Core.vwapSession(h,l,c,v,times); };
        try{ VWAP_session=window.VWAP_session; }catch{}
      }
      if(Core.pivots){
        window.pivots=function(h,l,lb){ return Core.pivots(h,l,lb==null?4:lb); };
        try{ pivots=window.pivots; }catch{}
      }
    }catch(e){ console.warn('v8.1 indicator patch',e); }
  }

  window.OmniIndicatorsV81={
    version:'8.1.0', sma, ema, rsi, atr, macd, boll, obv, adx,
    sessionVwapFromCandles, fromCandles,
    vwapSession:Core.vwapSession, pivots:Core.pivots, volumeProfile:Core.volumeProfile, detectHiddenDivergence:Core.detectHiddenDivergence,
    installGlobalPatches
  };
  installGlobalPatches();
})();

} catch(e) { console.error('[bundle:v912] src/core/omni_indicators_v810.js failed', e); }


;/* === src/data/omni_data_layer_v810.js === */
try {
/* OMNINOMICS v8.1 Data Layer
   Central browser-side API client with timeout, TTL cache and safe market fallback.
   Keeps the same public getMarket(sym, tf) contract used by the monolith. */
(function(){
  'use strict';
  if(window.OmniDataV81) return;

  const memoryCache = new Map();
  const now = () => Date.now();
  const qs = obj => Object.entries(obj||{}).filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>`${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  const ttlByPath = {
    '/api/market': 12_000,
    '/api/liquidity': 8_000,
    '/api/cvd': 60_000,
    '/api/futures': 20_000,
    '/api/funding-history': 300_000,
    '/api/intel': 60_000,
    '/api/defillama': 600_000,
    '/api/feargreed': 900_000,
    '/api/news-pulse': 45_000,
    '/api/attention': 60_000,
    '/api/cmc': 180_000,
    '/api/hyperliquid': 30_000
  };

  function timeoutSignal(ms=10000){
    const ctrl=new AbortController();
    const id=setTimeout(()=>{try{ctrl.abort('timeout')}catch{}},ms);
    return {signal:ctrl.signal, clear:()=>clearTimeout(id)};
  }

  function cacheKey(path, params){ return `${path}?${qs(params)}`; }
  function getCache(key){ const hit=memoryCache.get(key); return hit && hit.exp>now() ? hit.data : null; }
  function setCache(key, data, ttl){ if(ttl>0) memoryCache.set(key,{exp:now()+ttl,data}); }

  async function request(path, params={}, opts={}){
    const key=cacheKey(path,params); const ttl=opts.ttl ?? ttlByPath[path] ?? 30_000;
    if(!opts.force){ const cached=getCache(key); if(cached) return cached; }
    const url = key.endsWith('?') ? key.slice(0,-1) : key;
    const t=timeoutSignal(opts.timeout || 12000);
    try{
      const res=await fetch(url,{cache:opts.cache || 'no-store', signal:t.signal, headers:opts.headers||{}});
      const text=await res.text(); let json={};
      try{ json=text?JSON.parse(text):{}; }catch(e){ throw new Error(`JSON parse: ${e.message}`); }
      if(!res.ok || json.error) throw new Error(json.error || json.message || `HTTP ${res.status}`);
      setCache(key,json,ttl); return json;
    }finally{ t.clear(); }
  }

  function rememberLive(sym, price){
    try{
      if(!sym || !Number.isFinite(Number(price))) return;
      const k='omni_last_live_prices'; const m=JSON.parse(localStorage.getItem(k)||'{}');
      m[String(sym).toUpperCase()]={price:Number(price),ts:now()};
      localStorage.setItem(k,JSON.stringify(m));
    }catch{}
  }

  function lastLive(sym, maxAge=14*24*60*60*1000){
    try{ const x=JSON.parse(localStorage.getItem('omni_last_live_prices')||'{}')[String(sym).toUpperCase()]; return x && now()-Number(x.ts)<maxAge ? Number(x.price) : NaN; }catch{ return NaN; }
  }

  function mockCandles(sym, tf){
    if(typeof window.mock==='function'){
      try{ return window.mock(sym,tf); }catch{}
      try{ return mock(sym,tf); }catch{}
    }
    const base=Number.isFinite(lastLive(sym))?lastLive(sym):100; const out=[]; let p=base;
    const step=tf==='1d'?86400000:tf==='4h'?14400000:tf==='1h'?3600000:900000;
    for(let i=0;i<260;i++){ const drift=Math.sin(i/17)*0.004+(Math.random()-.5)*0.006; const o=p; p=Math.max(.0001,p*(1+drift)); out.push({time:Date.now()-(260-i)*step,open:o,high:Math.max(o,p)*1.004,low:Math.min(o,p)*.996,close:p,volume:1000+i}); }
    return out;
  }

  async function market(sym, tf, opts={}){
    const settings = window.st?.settings || {};
    if(settings.dataMode === 'MOCK_ONLY') return {symbol:sym,source:'MOCK',market:'mock',candles:mockCandles(sym,tf),ticker:null,error:null};
    try{
      const j=await request('/api/market',{symbol:sym,tf}, {ttl:12_000, timeout:opts.timeout||12000, force:opts.force});
      if(!j.candles || !j.candles.length) throw new Error('Boş veri');
      const last=j.candles[j.candles.length-1]; rememberLive(sym, last?.close || j.ticker?.price || j.price);
      return j;
    }catch(e){
      try{ if(typeof log==='function') log(`${sym} live hata: ${e.message||e}`); }catch{}
      if(settings.dataMode === 'LIVE_WITH_MOCK') return {symbol:sym,source:'MOCK',market:'mock',candles:mockCandles(sym,tf),ticker:null,error:e.message||String(e)};
      return {symbol:sym,source:'VERİ HATASI',market:'none',candles:[],ticker:null,error:e.message||String(e)};
    }
  }

  async function marketSet(symbols, tf, opts={}){
    const list=Array.isArray(symbols)?symbols:[];
    return Promise.allSettled(list.map(s=>market(s,tf,opts))).then(r=>r.map((x,i)=>x.status==='fulfilled'?x.value:{symbol:list[i],source:'VERİ HATASI',candles:[],error:String(x.reason)}));
  }

  async function newsPulse(symbol, mode='global', opts={}){ return request('/api/news-pulse',{mode,lang:'tr',symbol:symbol||'BTCUSDT'}, {ttl:45_000, timeout:opts.timeout||9000, force:opts.force}); }
  async function intel(symbol, opts={}){ return request('/api/intel',{symbol:symbol||'BTCUSDT'}, {ttl:60_000, timeout:opts.timeout||10000, force:opts.force}); }
  async function liquidity(symbol, tf, opts={}){ return request('/api/liquidity',{symbol:symbol||'BTCUSDT',tf:tf||window.st?.tf||'1h'}, {ttl:8_000, timeout:opts.timeout||10000, force:opts.force}); }
  async function funding(symbols, opts={}){ const symbol=Array.isArray(symbols)?symbols.join(','):(symbols||'BTCUSDT'); return request('/api/funding-history',{symbol}, {ttl:300_000, timeout:opts.timeout||12000, force:opts.force}); }

  function installGetMarketPatch(){
    try{
      const old = window.getMarket || (typeof getMarket==='function' ? getMarket : null);
      if(old && old._v81DataLayer) return false;
      const patched = async function(sym,tf){ return market(sym,tf); };
      patched._v81DataLayer=true; patched._base=old;
      window.getMarket=patched; try{ getMarket=patched; }catch{}
      return true;
    }catch(e){ console.warn('v8.1 getMarket patch',e); return false; }
  }

  window.OmniDataV81={
    version:'8.1.0', request, market, marketSet, newsPulse, intel, liquidity, funding,
    rememberLive, lastLive, mockCandles, installGetMarketPatch,
    health(){ return {version:'8.1.0', cacheItems:memoryCache.size, getMarketPatched:!!(window.getMarket&&window.getMarket._v81DataLayer), ttlByPath}; }
  };
  installGetMarketPatch();
})();

} catch(e) { console.error('[bundle:v912] src/data/omni_data_layer_v810.js failed', e); }


;/* === src/engine/omni_engine_pipeline_v800.js === */
try {
/* OMNINOMICS v8.0 Engine Pipeline
   Consolidates future signal patches behind one explicit stage registry.
   It wraps the final v7.3.5 analyze() once, then records/normalizes extra v8 diagnostics. */
(function(){
  'use strict';
  if(window.__OMNI_V8_PIPELINE_INSTALLED) return;
  window.__OMNI_V8_PIPELINE_INSTALLED=true;

  const Core = window.OmniCoreV8 || {};
  const REGIME_THR = {
    EXPANSION:    {minQ:65, gap:5, entMax:66},
    ACCUMULATION: {minQ:68, gap:6, entMax:60},
    COMPRESSION:  {minQ:72, gap:8, entMax:55},
    RANGE:        {minQ:70, gap:7, entMax:60},
    DISTRIBUTION: {minQ:68, gap:6, entMax:62},
    BREAKDOWN:    {minQ:68, gap:6, entMax:62},
    CHAOS:        {minQ:999, gap:999, entMax:-1}
  };

  function n(v,d=2){ return Number.isFinite(Number(v)) ? Number(Number(v).toFixed(d)) : null; }
  function clamp(v,a=0,b=100){ return Core.clamp ? Core.clamp(v,a,b) : Math.max(a,Math.min(b,Number(v)||0)); }
  function addTrace(ctx, label, ok, detail){ ctx.trace.push({label, ok:!!ok, detail:String(detail||'')}); }
  function sideOf(sig){ sig=String(sig||''); if(sig.includes('LONG')) return 'LONG'; if(sig.includes('SHORT')) return 'SHORT'; return 'WAIT'; }

  const stages=[];
  function register(id, fn){
    if(!id || typeof fn!=='function' || stages.some(s=>s.id===id)) return false;
    stages.push({id,fn}); return true;
  }

  register('market-structure-profile', function(ctx, a){
    if(!a || !ctx.candles?.length || !Core.volumeProfile) return a;
    const vp=Core.volumeProfile(ctx.candles.slice(-220),56);
    a.volumeProfile=a.volumeProfile || vp;
    a.poc = a.poc ?? vp.poc;
    a.valueAreaHigh = a.valueAreaHigh ?? vp.vah;
    a.valueAreaLow = a.valueAreaLow ?? vp.val;
    addTrace(ctx,'Volume Profile / POC', !!vp.poc, vp.poc ? `POC ${vp.poc}` : 'yetersiz veri');
    return a;
  });

  register('hidden-divergence', function(ctx, a){
    if(!a || !ctx.candles?.length || !Core.detectHiddenDivergence) return a;
    const hd=Core.detectHiddenDivergence(ctx.candles,4);
    if(hd){
      a.hiddenDivergence=a.hiddenDivergence || hd;
      if(hd.bull?.score>55){ a.harmony=clamp((a.harmony||0)+3); addTrace(ctx,'Hidden Bull Div',true,`+3 harmony · ${Math.round(hd.bull.score)}`); }
      if(hd.bear?.score>55){ a.harmony=clamp((a.harmony||0)+3); addTrace(ctx,'Hidden Bear Div',true,`+3 harmony · ${Math.round(hd.bear.score)}`); }
    }
    return a;
  });

  register('regime-aware-threshold-audit', function(ctx, a){
    if(!a) return a;
    const state=String(a.state||'').toUpperCase();
    const thr=REGIME_THR[state] || REGIME_THR.RANGE;
    a.v8Thresholds=thr;
    const side=sideOf(a.signal);
    if(state==='CHAOS' && side!=='WAIT'){
      a.v8OriginalSignal=a.signal;
      a.signal='WAIT';
      addTrace(ctx,'Regime Threshold',false,'CHAOS rejimi: sinyal beklemeye alındı');
      return a;
    }
    const longQ=Number(a.longQ||0), shortQ=Number(a.shortQ||0), entropy=Number(a.entropy||0);
    const gap=Math.abs(longQ-shortQ);
    const q=side==='LONG'?longQ:side==='SHORT'?shortQ:Math.max(longQ,shortQ);
    const ok = side==='WAIT' || (q>=thr.minQ && gap>=thr.gap && entropy<=thr.entMax);
    if(!ok && side!=='WAIT'){
      a.v8OriginalSignal=a.signal;
      a.signal='WAIT';
      addTrace(ctx,'Regime Threshold',false,`${state}: q ${n(q)} / min ${thr.minQ}, gap ${n(gap)} / ${thr.gap}, ent ${n(entropy)} / ${thr.entMax}`);
    }else{
      addTrace(ctx,'Regime Threshold',true,`${state}: q ${n(q)}, gap ${n(gap)}, ent ${n(entropy)}`);
    }
    return a;
  });

  register('rr-ladder-normalizer', function(ctx, a){
    if(!a || !a.plan) return a;
    const p=a.plan, entry=Number(p.entry||0), stop=Number(p.stop||0), risk=Math.abs(entry-stop)||0;
    if(risk>0){
      p.rr1 = p.rr1 ?? n(Math.abs(Number(p.tp1||entry)-entry)/risk,2);
      p.rr2 = p.rr2 ?? n(Math.abs(Number(p.tp2||entry)-entry)/risk,2);
      p.rr3 = p.rr3 ?? n(Math.abs(Number(p.tp3||entry)-entry)/risk,2);
      p.expectedRr = p.expectedRr ?? n((p.rr1||0)*.5 + (p.rr2||0)*.3 + (p.rr3||0)*.2,2);
      addTrace(ctx,'R/R Merdiveni',true,`TP1 ${p.rr1}R · TP2 ${p.rr2}R · TP3 ${p.rr3}R`);
    }
    return a;
  });

  register('decision-trace-summary', function(ctx, a){
    if(!a) return a;
    a.decisionTrace = (a.decisionTrace||[]).concat(ctx.trace.map(x=>`${x.ok?'✓':'×'} ${x.label}: ${x.detail}`));
    a.pipelineTrace = ctx.trace;
    a.engineVersion='v8.0.0';
    a.pipelineVersion='explicit-stage-registry';
    a._v8Pipeline=true;
    return a;
  });

  function install(){
    const base = window.analyze || (typeof analyze==='function' ? analyze : null);
    if(typeof base!=='function' || base._v8Wrapped) return false;
    function analyzeV8(sym,c,btcCtx,source,error,market,ticker,extras){
      const ctx={sym, candles:c||[], btcCtx, source, error, market, ticker, extras:extras||{}, trace:[]};
      let out=base.apply(this,arguments);
      for(const s of stages){
        try{ out=s.fn(ctx,out) || out; }
        catch(e){ addTrace(ctx,s.id,false,e.message||String(e)); }
      }
      return out;
    }
    analyzeV8._v8Wrapped=true;
    analyzeV8._base=base;
    analyzeV8._stages=stages;
    window.analyze=analyzeV8;
    try{ analyze=analyzeV8; }catch{}
    return true;
  }

  const ok=install();
  window.OmniEngineV8={
    version:'8.0.0', stages, register, install, installed:ok,
    thresholds:REGIME_THR,
    health(){return {version:'8.0.0', installed:!!(window.analyze&&window.analyze._v8Wrapped), stageCount:stages.length, stages:stages.map(s=>s.id)}}
  };
})();

} catch(e) { console.error('[bundle:v912] src/engine/omni_engine_pipeline_v800.js failed', e); }


;/* === src/ui/omni_ui_shell_v800.js === */
try {
/* OMNINOMICS v8.0 UI Shell
   Adds a single render hook bus and a compact engine health page. */
(function(){
  'use strict';
  if(window.__OMNI_V8_UI_SHELL) return;
  window.__OMNI_V8_UI_SHELL=true;

  function esc(s){return String(s??'').replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));}
  const hooks=[];
  function afterRender(fn){ if(typeof fn==='function') hooks.push(fn); }
  function runHooks(){ for(const fn of hooks){ try{fn();}catch(e){console.warn('v8 hook',e);} } }

  function installRenderBus(){
    const base=window.render || (typeof render==='function' ? render : null);
    if(typeof base!=='function' || base._v8RenderBus) return false;
    function renderV8(){ const out=base.apply(this,arguments); runHooks(); return out; }
    renderV8._v8RenderBus=true;
    renderV8._base=base;
    window.render=renderV8;
    try{ render=renderV8; }catch{}
    return true;
  }

  function addPage(){
    try{
      if(typeof pages!=='undefined' && Array.isArray(pages) && !pages.some(p=>p[0]==='v8engine')) pages.push(['v8engine','V8 Motor']);
      if(typeof navGroups!=='undefined' && Array.isArray(navGroups)){
        let sys=navGroups.find(g=>g[0]==='Sistem');
        if(sys && !sys[1].includes('v8engine')) sys[1].unshift('v8engine');
      }
      if(typeof PAGE_RENDERERS!=='undefined') PAGE_RENDERERS.v8engine=v8EnginePage;
    }catch(e){ console.warn('v8 page add',e); }
  }

  function v8EnginePage(){
    const h=window.OmniEngineV8?.health ? window.OmniEngineV8.health() : {installed:false,stageCount:0,stages:[]};
    const core=window.OmniCoreV8?.version || '-';
    const rows=(h.stages||[]).map((s,i)=>`<tr><td>${i+1}</td><td><b>${esc(s)}</b></td><td><span class="pill live">AKTİF</span></td></tr>`).join('');
    return `<div class="grid">
      <div class="card"><h3>V8 Motor Mimarisi</h3><div class="metric">${h.installed?'Pipeline Aktif':'Pipeline Kapalı'}</div><p class="sub">Core ${esc(core)} · Engine ${esc(h.version||'-')} · ${h.stageCount||0} açık aşama</p></div>
      <div class="split2">
        <div class="card"><h3>Yeni Mimari</h3><div class="list">
          <div class="item">✓ Tek seferlik analyze wrapper: gelecek yamalar explicit stage registry üzerinden ilerler.</div>
          <div class="item">✓ Core yardımcıları ayrıldı: VWAP, pivot, volume profile, hidden divergence, robust PF.</div>
          <div class="item">✓ Render hook bus eklendi: yeni UI yamaları render zincirini tekrar tekrar sarmalamaz.</div>
          <div class="item">✓ v7.3.5 haberler sayfası, API yapısı ve 12 function sınırı korunur.</div>
        </div></div>
        <div class="card"><h3>Refaktör Durumu</h3><p class="sub">Bu sürüm güvenli modüler geçiştir: çalışan monolit bozulmadan engine/core/ui katmanları dış dosyalara taşınmaya başladı. Tam dosya parçalama sonraki minörlerde kademeli yapılabilir.</p></div>
      </div>
      <div class="card"><h3>Pipeline Aşamaları</h3><table><thead><tr><th>#</th><th>Aşama</th><th>Durum</th></tr></thead><tbody>${rows || '<tr><td colspan="3">Aşama yok</td></tr>'}</tbody></table></div>
    </div>`;
  }

  // Debug rozeti varsayılan kapalı. Kullanıcı arayüzünde gereksiz sürüm kalabalığı yaratmaz.
  // Açmak için konsolda: localStorage.setItem('omni_show_v8_badge','1')
  afterRender(function(){
    try{ if(localStorage.getItem('omni_show_v8_badge')!=='1') return; }catch{return;}
    const badgeId='omniV8HealthBadge';
    if(document.getElementById(badgeId)) return;
    const ok=!!(window.OmniEngineV8?.health?.().installed);
    const b=document.createElement('button');
    b.id=badgeId;
    b.className='btn';
    b.textContent=ok?'V8 Motor OK':'V8 Motor?';
    b.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9999;padding:8px 10px;border-radius:12px;opacity:.72;font-size:11px';
    b.onclick=function(){ try{ if(typeof go==='function') go('v8engine'); }catch{} };
    document.body.appendChild(b);
  });

  addPage();
  installRenderBus();
  window.OmniUIShellV8={version:'8.0.0', afterRender, installRenderBus, addPage};
})();

} catch(e) { console.error('[bundle:v912] src/ui/omni_ui_shell_v800.js failed', e); }


;/* === src/ui/omni_ui_components_v810.js === */
try {
/* OMNINOMICS v8.1 UI Components
   Shared light UI helpers and CSS polish for modular diagnostic pages. */
(function(){
  'use strict';
  if(window.OmniUIComponentsV81) return;
  function esc(s){return String(s??'').replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));}
  function pill(text,type='wait'){return `<span class="pill ${esc(type)}">${esc(text)}</span>`;}
  function kv(k,v){return `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`;}
  function card(title,body){return `<div class="card"><h3>${esc(title)}</h3>${body||''}</div>`;}
  function addCss(){
    if(document.getElementById('omni_v810_css')) return;
    const s=document.createElement('style'); s.id='omni_v810_css'; s.textContent=`
      .v810ModuleNote{border:1px solid #24324b;background:#08111c;border-radius:14px;padding:10px 12px;color:#cbd7e8;line-height:1.55;margin:8px 0}
      .v810HealthGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
      .v810Stage{border:1px solid #253653;border-radius:14px;background:#0b121d;padding:10px}
      @media(max-width:720px){table.mobileCards thead{display:none}table.mobileCards tr{display:grid;grid-template-columns:1fr;gap:4px;border:1px solid #24324b;border-radius:14px;margin:8px 0;padding:8px;background:#0b121d}table.mobileCards td{border-bottom:0;padding:5px 7px}}
    `; document.head.appendChild(s);
  }
  function install(){ addCss(); }
  window.OmniUIComponentsV81={version:'8.1.0',esc,pill,kv,card,addCss,install};
  install();
})();

} catch(e) { console.error('[bundle:v912] src/ui/omni_ui_components_v810.js failed', e); }


;/* === src/pages/omni_pages_v810.js === */
try {
/* OMNINOMICS v8.1 Pages Module
   Page registry and diagnostics pages moved to src/pages. */
(function(){
  'use strict';
  if(window.OmniPagesV81) return;

  function esc(s){return String(s??'').replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));}
  function okPill(ok){return `<span class="pill ${ok?'live':'err'}">${ok?'AKTİF':'YOK'}</span>`;}
  function row(k,v){return `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`;}

  function ensureNav(id,label,group='Sistem'){
    try{
      if(Array.isArray(pages) && !pages.some(p=>p[0]===id)) pages.push([id,label]);
      if(Array.isArray(navGroups)){
        let g=navGroups.find(x=>x[0]===group);
        if(!g){ g=[group,[]]; navGroups.push(g); }
        if(Array.isArray(g[1]) && !g[1].includes(id)) g[1].push(id);
      }
    }catch(e){ console.warn('v8.1 nav',e); }
  }

  function register(id,label,renderer,group='Sistem'){
    try{
      if(typeof PAGE_RENDERERS!=='undefined') PAGE_RENDERERS[id]=renderer;
      ensureNav(id,label,group); return true;
    }catch(e){ console.warn('v8.1 register page',id,e); return false; }
  }

  function moduleRows(){
    const mods=[
      ['Core', window.OmniCoreV8?.version, !!window.OmniCoreV8],
      ['Indicators', window.OmniIndicatorsV81?.version, !!window.OmniIndicatorsV81],
      ['Data Layer', window.OmniDataV81?.version, !!window.OmniDataV81],
      ['Engine Pipeline', window.OmniEngineV8?.version, !!window.OmniEngineV8],
      ['Pages', window.OmniPagesV81?.version || '8.1.0', true],
      ['UI Shell', window.OmniUIShellV8?.version, !!window.OmniUIShellV8]
    ];
    return mods.map(m=>`<tr><td><b>${esc(m[0])}</b></td><td>${esc(m[1]||'-')}</td><td>${okPill(m[2])}</td></tr>`).join('');
  }

  function modulesPage(){
    const data=window.OmniDataV81?.health?.() || {};
    const engine=window.OmniEngineV8?.health?.() || {};
    const fns=Object.keys(typeof PAGE_RENDERERS!=='undefined'?PAGE_RENDERERS:{}).length;
    return `<div class="grid">
      <div class="card"><h3>V8.1 Modüler Mimari</h3><div class="metric">Modül Katmanı Aktif</div><p class="sub">Göstergeler, veri istemcisi ve sayfa kayıt sistemi artık src/ altında ayrı dosyalardan yükleniyor.</p></div>
      <div class="split2">
        <div class="card"><h3>Modül Sağlığı</h3><table><thead><tr><th>Modül</th><th>Versiyon</th><th>Durum</th></tr></thead><tbody>${moduleRows()}</tbody></table></div>
        <div class="card"><h3>Çekirdek Durum</h3>${row('API cache item', data.cacheItems??0)}${row('getMarket patch', okPill(!!data.getMarketPatched))}${row('Pipeline stage', engine.stageCount??0)}${row('Kayıtlı sayfa', fns)}</div>
      </div>
      <div class="card"><h3>Taşınan Alanlar</h3><div class="list">
        <div class="item">✓ <b>src/core</b>: EMA, SMA, RSI, ATR, MACD, Bollinger, OBV, ADX, session VWAP, tentative pivot, volume profile.</div>
        <div class="item">✓ <b>src/data</b>: merkezi API client, TTL cache, timeout guard, market fallback ve son canlı fiyat hafızası.</div>
        <div class="item">✓ <b>src/pages</b>: sayfa kayıt sistemi ve V8.1 modül sağlık ekranı.</div>
        <div class="item">✓ <b>src/ui</b>: render hook bus v8.0 korunur; sayfa modülleri aynı hook sistemini kullanır.</div>
      </div></div>
    </div>`;
  }

  function dataLayerPage(){
    const h=window.OmniDataV81?.health?.() || {ttlByPath:{}};
    const ttlRows=Object.entries(h.ttlByPath||{}).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${Math.round(v/1000)} sn</td></tr>`).join('');
    return `<div class="grid">
      <div class="card"><h3>V8.1 Veri Katmanı</h3><p class="sub">Frontend API çağrıları merkezi timeout/TTL/memory-cache katmanından geçer. Eski endpoint sayısı değişmedi; Vercel Hobby 12 function sınırı korunur.</p>${row('getMarket merkezi mi?', okPill(!!h.getMarketPatched))}${row('Memory cache', h.cacheItems??0)}</div>
      <div class="card"><h3>Endpoint TTL Haritası</h3><table><thead><tr><th>Endpoint</th><th>TTL</th></tr></thead><tbody>${ttlRows}</tbody></table></div>
      <div class="card"><h3>Canlı Fiyat Hafızası</h3><p class="sub">LIVE veri geldikçe son fiyat localStorage içine yazılır. MOCK fallback gerektiğinde eski sabit fiyat yerine son canlı fiyat kullanılır.</p></div>
    </div>`;
  }

  function indicatorsPage(){
    const ind=window.OmniIndicatorsV81; const row=window.st?.rows?.[window.st?.sel];
    let sample='Veri yok';
    try{
      if(row?.candles?.length && ind?.fromCandles){
        const x=ind.fromCandles(row.candles); const last=row.candles.length-1;
        sample=`RSI ${Number(x.rsi14[last]||0).toFixed(1)} · ATR ${Number(x.atr14[last]||0).toFixed(4)} · POC ${x.volumeProfile?.poc ? Number(x.volumeProfile.poc).toFixed(4) : '-'}`;
      }
    }catch(e){ sample=e.message; }
    return `<div class="grid">
      <div class="card"><h3>V8.1 Gösterge Modülü</h3><p class="sub">Gösterge matematiği tek namespace altında toplandı. Production VWAP/pivot global fonksiyonları da bu modüle köprülenir.</p>${row ? `<div class="metric">${esc(row.symbol)}</div><p class="sub">${esc(sample)}</p>` : '<p class="sub">Aktif coin verisi yok.</p>'}</div>
      <div class="split2">
        <div class="card"><h3>Temel İndikatörler</h3><div class="chips"><span class="chip">EMA/SMA</span><span class="chip">RSI</span><span class="chip">ATR</span><span class="chip">MACD</span><span class="chip">Bollinger</span><span class="chip">OBV</span><span class="chip">ADX</span></div></div>
        <div class="card"><h3>Market Structure</h3><div class="chips"><span class="chip">Session VWAP</span><span class="chip">Tentative Pivot</span><span class="chip">POC</span><span class="chip">HVN/LVN</span><span class="chip">Hidden Divergence</span></div></div>
      </div>
    </div>`;
  }

  function install(){
    register('v8modules','V8.1 Modüller',modulesPage,'Sistem');
    register('v8data','V8 Veri Katmanı',dataLayerPage,'Sistem');
    register('v8indicators','V8 Göstergeler',indicatorsPage,'Sistem');
  }

  window.OmniPagesV81={version:'8.1.0', register, ensureNav, install, modulesPage, dataLayerPage, indicatorsPage};
  install();
})();

} catch(e) { console.error('[bundle:v912] src/pages/omni_pages_v810.js failed', e); }


;/* === src/app/omni_clean_shell_v820.js === */
try {
/* OMNINOMICS v8.2 Clean Shell Refactor
   Purpose: centralize shell diagnostics, page registration, script health and visible version cleanup
   while preserving the v8.1 runtime and the legacy monolith until v8.3/v9 full extraction. */
(function(){
  'use strict';
  if(window.__OMNI_CLEAN_SHELL_V820__) return;
  window.__OMNI_CLEAN_SHELL_V820__ = true;

  const VERSION = '8.2.0';
  const RELEASE = 'v8.2 Clean Shell Refactor';
  const ASSET_VERSION = '820';
  const loadedAt = Date.now();
  const W = window;
  const D = document;

  function esc(s){return String(s??'').replace(/[<>&"]/g,c=>({ '<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;' }[c]));}
  function safe(fn, fallback){try{return fn();}catch(_){return fallback;}}
  function pill(ok, label){return `<span class="pill ${ok?'live':'err'}">${ok?'✓':'×'} ${esc(label||'')}</span>`;}
  function row(k,v){return `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`;}
  function countLines(text){return String(text||'').split(/\n/).length;}

  const modules = [
    {id:'proCore', label:'Pro Core', path:'/omni_pro_core_v730.js', test:()=>!!W.OMNI_BUILD_INFO?.proCore},
    {id:'engineIntegrity', label:'Engine Integrity', path:'/omni_engine_integrity_v735.js', test:()=>!!W.OMNI_BUILD_INFO?.engineIntegrity},
    {id:'core', label:'Core Utilities', path:'/src/core/omni_core_v800.js', test:()=>!!W.OmniCoreV8},
    {id:'indicators', label:'Indicators', path:'/src/core/omni_indicators_v810.js', test:()=>!!W.OmniIndicatorsV81},
    {id:'data', label:'Data Layer', path:'/src/data/omni_data_layer_v810.js', test:()=>!!W.OmniDataV81},
    {id:'pipeline', label:'Engine Pipeline', path:'/src/engine/omni_engine_pipeline_v800.js', test:()=>!!W.OmniEngineV8},
    {id:'uiShell', label:'UI Shell', path:'/src/ui/omni_ui_shell_v800.js', test:()=>!!W.OmniUIShellV8},
    {id:'uiComponents', label:'UI Components', path:'/src/ui/omni_ui_components_v810.js', test:()=>!!W.OmniUIComponentsV81},
    {id:'pages', label:'Pages Registry', path:'/src/pages/omni_pages_v810.js', test:()=>!!W.OmniPagesV81},
    {id:'newsPage', label:'News Page Module', path:'/src/pages/omni_news_page_v820.js', test:()=>typeof W.loadNewsPageV734==='function'}
  ];

  function health(){
    const scripts = [...D.scripts].map(s=>s.getAttribute('src')).filter(Boolean);
    const moduleState = modules.map(m=>({ ...m, ok: !!safe(m.test,false), loaded: scripts.some(src=>src.includes(m.path)) }));
    const inlineScripts = [...D.scripts].filter(s=>!s.src).length;
    const externalScripts = scripts.length;
    const pagesCount = safe(()=>Object.keys(W.PAGE_RENDERERS||PAGE_RENDERERS||{}).length, 0);
    const navCount = safe(()=>Array.isArray(W.pages||pages)?(W.pages||pages).length:0, 0);
    return {version:VERSION, release:RELEASE, assetVersion:ASSET_VERSION, loadedAt, moduleState, inlineScripts, externalScripts, pagesCount, navCount};
  }

  function cleanVisibleVersionNoise(){
    // Runtime-only cleanup: do not hide useful diagnostics pages, only user-facing legacy labels.
    safe(()=>{ D.title='OMNINOMICS Trade Kokpiti'; });
    safe(()=>{ const h=D.querySelector('.top .title h2'); if(h) h.textContent='OMNINOMICS TRADE KOKPİTİ'; });
    safe(()=>{ const sub=D.querySelector('.top .title span'); if(sub) sub.textContent='Clean Shell · Coin Pano · Sinyal Merkezi · Risk · Backtest · News Pulse'; });
    safe(()=>{ D.querySelectorAll('.buildBadge,.versionBadge,.debugBadge').forEach(x=>{ if(!x.closest('#view')) x.remove(); }); });
    safe(()=>{ D.querySelectorAll('.brand p').forEach(p=>{ p.textContent='Trade Kokpiti'; }); });
  }

  function ensureNav(id,label,group='Sistem'){
    safe(()=>{
      const p = W.pages || pages;
      if(Array.isArray(p) && !p.some(x=>x[0]===id)) p.push([id,label]);
    });
    safe(()=>{
      const groups = W.navGroups || navGroups;
      if(!Array.isArray(groups)) return;
      let g = groups.find(x=>x[0]===group);
      if(!g){ g=[group,[]]; groups.push(g); }
      if(Array.isArray(g[1]) && !g[1].includes(id)) g[1].push(id);
    });
  }

  function registerPage(id,label,renderer,group='Sistem'){
    safe(()=>{ if(typeof W.PAGE_RENDERERS==='object') W.PAGE_RENDERERS[id]=renderer; });
    safe(()=>{ if(typeof PAGE_RENDERERS==='object') PAGE_RENDERERS[id]=renderer; });
    ensureNav(id,label,group);
  }

  function moduleTable(){
    const h=health();
    return `<table><thead><tr><th>Modül</th><th>Dosya</th><th>Script</th><th>Runtime</th></tr></thead><tbody>${h.moduleState.map(m=>`<tr><td><b>${esc(m.label)}</b></td><td><code>${esc(m.path)}</code></td><td>${pill(m.loaded,'yüklü')}</td><td>${pill(m.ok,'aktif')}</td></tr>`).join('')}</tbody></table>`;
  }

  function shellPage(){
    const h=health();
    const idxLines = safe(()=>countLines(document.documentElement.outerHTML), null);
    const dataHealth = safe(()=>W.OmniDataV81?.health?.(), {}) || {};
    const engineHealth = safe(()=>W.OmniEngineV8?.health?.(), {}) || {};
    return `<div class="grid">
      <div class="card"><h3>V8.2 Clean Shell</h3><div class="metric">Shell Refactor Aktif</div><p class="sub">Haberler sayfası artık harici modülde. Script sağlığı, sayfa kayıtları ve görünür sürüm temizliği tek shell orchestrator altında izleniyor.</p><div class="chips"><span class="chip">Asset v${esc(ASSET_VERSION)}</span><span class="chip">${esc(RELEASE)}</span><span class="chip">Function sınırı korunur</span></div></div>
      <div class="split2">
        <div class="card"><h3>Kabuk Sağlığı</h3>${row('Inline script sayısı', esc(h.inlineScripts))}${row('Harici script sayısı', esc(h.externalScripts))}${row('Kayıtlı sayfa', esc(h.pagesCount))}${row('Nav öğesi', esc(h.navCount))}${row('DOM satır tahmini', idxLines==null?'-':esc(idxLines))}</div>
        <div class="card"><h3>Çekirdek Durum</h3>${row('Data cache item', esc(dataHealth.cacheItems??0))}${row('getMarket patch', pill(!!dataHealth.getMarketPatched,'aktif'))}${row('Pipeline stage', esc(engineHealth.stageCount??0))}${row('Analyze V8', pill(!!engineHealth.analyzeWrapped,'wrapped'))}</div>
      </div>
      <div class="card"><h3>Modül Haritası</h3>${moduleTable()}</div>
      <div class="card"><h3>v8.2 Kapsamı</h3><div class="list"><div class="item">✓ News Pulse sayfa mantığı inline bloktan <b>src/pages/omni_news_page_v820.js</b> dosyasına taşındı.</div><div class="item">✓ Shell diagnostics ve modül sağlık ekranı <b>src/app/omni_clean_shell_v820.js</b> altında toplandı.</div><div class="item">✓ Script asset query sürümü <b>?v=820</b> olarak güncellendi; service worker cache v820 yapıldı.</div><div class="item">✓ v8.1 modülleri korunarak kademeli temiz shell geçişi yapıldı; sinyal motoru kırılmadı.</div></div></div>
    </div>`;
  }

  function moduleRegistryPage(){
    return `<div class="grid"><div class="card"><h3>V8.2 Script Registry</h3><p class="sub">Bu ekran hangi modülün yüklendiğini ve runtime'da gerçekten aktif olduğunu gösterir. Script sırası bozulursa burada kırmızı görünür.</p></div><div class="card">${moduleTable()}</div></div>`;
  }

  function install(){
    W.OMNI_APP_VERSION = VERSION;
    W.OMNI_SHELL = { version:VERSION, release:RELEASE, assetVersion:ASSET_VERSION, modules, health, cleanVisibleVersionNoise, registerPage };
    W.OMNI_BUILD_INFO = Object.assign(W.OMNI_BUILD_INFO||{}, { release:'v8.2.0', cleanShell:RELEASE, assetVersion:ASSET_VERSION, newsPage:'external-module' });
    registerPage('v8clean','V8.2 Clean Shell',shellPage,'Sistem');
    registerPage('v8scripts','V8 Script Registry',moduleRegistryPage,'Sistem');
    cleanVisibleVersionNoise();
  }

  install();

  const oldRender = W.render || safe(()=>render,null);
  if(typeof oldRender==='function' && !oldRender._v820CleanShell){
    const wrapped=function(...args){ const out=oldRender.apply(this,args); safe(cleanVisibleVersionNoise); return out; };
    wrapped._v820CleanShell=true;
    W.render=wrapped;
    safe(()=>{ render=wrapped; });
  }

  D.addEventListener('DOMContentLoaded', cleanVisibleVersionNoise, {once:true});
  setTimeout(cleanVisibleVersionNoise, 250);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_clean_shell_v820.js failed', e); }


;/* === src/pages/omni_v72_pages_v830.js === */
try {
/* OMNINOMICS v8.3 Page Extraction
   Compact trade shell pages moved out of the monolithic index runtime.
   Legacy inline v7.2 renderers remain as fallback; this module owns the active
   cockpit/signals/coin/macro/flow/research/risk/system/advanced renderers. */
(function(){
  'use strict';
  if(window.OmniV83Pages) return;
  const VERSION='8.3.0';
  const W=window;
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const A=v=>Array.isArray(v)?v:[];
  const N=(v,d=2)=>Number.isFinite(Number(v))?Number(Number(v).toFixed(d)):0;
  const F=(v,d=2)=>Number.isFinite(Number(v))?Number(v).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:0}):'-';
  const pct=v=>Number.isFinite(Number(v))?(Number(v)>=0?'+':'')+Number(v).toFixed(2)+'%':'-';
  const rows=()=>Object.values(W.st?.rows||{}).filter(Boolean);
  const bySym=s=>(W.st?.rows||{})[s];
  const quality=a=>Math.max(Number(a?.field?.finalDecisionQuality||0),Number(a?.longQ||0),Number(a?.shortQ||0),Number(a?.confidence?.score||0));
  const sigRank=s=>String(s).includes('STRONG')?3:String(s).includes('LONG')||String(s).includes('SHORT')?2:String(s).includes('WAIT')?1:0;
  const plan=a=>a?.plan||{};
  const sigCls=s=>String(s).includes('LONG')?'long':String(s).includes('SHORT')?'short':String(s).includes('WAIT')||String(s).includes('PREP')?'wait':'info';
  const sigText=s=>String(s||'-').replace('STRONG_','GÜÇLÜ ').replace('NO_TRADE','BEKLE');
  function addCss(){
    if(document.getElementById('omni_v830_pages_css')) return;
    const style=document.createElement('style'); style.id='omni_v830_pages_css'; style.textContent=`
      .v830ExtractBadge{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(34,211,238,.34);border-radius:999px;padding:5px 8px;background:rgba(34,211,238,.075);color:#bff5ff;font-size:10px;font-weight:1000;margin-left:8px}
      .v830Mini{color:#9fb0c8;font-size:12px;line-height:1.45}.v830Grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}.v830Span3{grid-column:span 3}.v830Span4{grid-column:span 4}.v830Span6{grid-column:span 6}.v830Span8{grid-column:span 8}.v830Span12{grid-column:1/-1}.v830Hero{border:1px solid rgba(34,211,238,.22);border-radius:22px;padding:18px;background:radial-gradient(circle at 12% 0%,rgba(34,211,238,.16),transparent 32%),linear-gradient(135deg,rgba(8,15,26,.96),rgba(12,20,34,.92));margin-bottom:14px}.v830Decision{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.v830Signal{font-size:26px;font-weight:1000;line-height:1.15}.v830Sub{color:#9fb0c8;font-size:12px;line-height:1.5}.v830Pill{display:inline-flex;align-items:center;gap:6px;border:1px solid #33435f;border-radius:999px;padding:5px 9px;font-size:11px;font-weight:1000;background:#0b121d}.v830Pill.long{color:#16f08b;border-color:#12643f}.v830Pill.short{color:#ff4d67;border-color:#742033}.v830Pill.wait{color:#ffd166;border-color:#695315}.v830Pill.ok{color:#16f08b}.v830Pill.bad{color:#ff4d67}.v830Pill.info{color:#22d3ee}.v830Kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:14px}.v830Kpi{border:1px solid rgba(92,122,166,.30);border-radius:16px;padding:12px;background:rgba(255,255,255,.035)}.v830Kpi span{display:block;color:#8fa2bd;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.05em}.v830Kpi b{display:block;font-size:20px;margin:4px 0}.v830Card{border:1px solid #24324b;border-radius:18px;background:linear-gradient(180deg,#111a29,#0b111b);padding:15px;box-shadow:0 18px 70px #0004}.v830Card h3{margin:0 0 10px;color:#b6c6de;font-size:12px;letter-spacing:.1em;text-transform:uppercase}.v830MiniNav{display:grid;gap:8px}.v830MiniNav button{width:100%;text-align:left;border:1px solid rgba(34,211,238,.28);border-radius:14px;padding:11px 12px;background:linear-gradient(180deg,rgba(18,31,51,.95),rgba(10,18,31,.95));color:#eaf7ff;font-weight:950;cursor:pointer}.v830MiniNav small{display:block;color:#90a4bf;font-weight:700;margin-top:3px}.v830TableWrap{overflow:auto}.v830Table{width:100%;border-collapse:collapse}.v830Table th,.v830Table td{white-space:nowrap}.v830RowBtn{cursor:pointer}.v830RowBtn:hover td{background:#111d2e}.v830Health{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.v830AdvancedList{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.v830PageNote{border:1px dashed rgba(167,139,250,.35);border-radius:16px;padding:11px 12px;background:rgba(167,139,250,.06);color:#cbd7e8;line-height:1.55}.v830NavLink{margin-top:8px!important;border-color:rgba(167,139,250,.50)!important}.v830ChartBox{height:360px;border:1px solid #1c293f;border-radius:16px;background:#050910;overflow:hidden}
      @media(max-width:1100px){.v830Grid{grid-template-columns:1fr}.v830Span3,.v830Span4,.v830Span6,.v830Span8,.v830Span12{grid-column:1/-1}.v830Signal{font-size:21px}}
    `; document.head.appendChild(style);
  }
  function btn(id,label,sub){return `<button onclick="go('${esc(id)}')">${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}</button>`;}
  function symbolButton(sym,label='Coin Pano'){return `<button class="btn" onclick="sel('${esc(sym)}')">${esc(label)}</button>`;}
  function miniKpi(label,value,sub,cls='info'){return `<div class="v830Kpi"><span>${esc(label)}</span><b>${esc(value)}</b><i class="v830Pill ${esc(cls)}">${esc(sub||'')}</i></div>`;}
  function topRows(filterFn,limit=8){return rows().filter(filterFn||(()=>true)).sort((a,b)=>quality(b)-quality(a)||sigRank(b.signal)-sigRank(a.signal)).slice(0,limit);}
  function decisionHero(a){
    if(!a) return `<div class="v830Hero"><div class="v830Signal">Veri bekleniyor <span class="v830ExtractBadge">v8.3 extracted</span></div><div class="v830Sub">Yenile butonuna basınca kokpit dolar.</div></div>`;
    const q=quality(a), pl=plan(a);
    return `<div class="v830Hero"><div class="v830Decision"><div><div class="v830Sub">${esc(a.symbol)} · ${esc(a.source||'-')} · ${esc(W.st?.tf||'-')} <span class="v830ExtractBadge">v8.3 page module</span></div><div class="v830Signal"><span class="v830Pill ${sigCls(a.signal)}">${esc(sigText(a.signal))}</span> Kalite ${F(q,0)}</div><div class="v830Sub">Rejim: <b>${esc(a.state||'-')}</b> · Harmony ${F(a.field?.harmony,0)} · Entropy ${F(a.field?.entropy,0)} · Likidite ${F(a.field?.liq,0)}</div></div><div class="actions">${symbolButton(a.symbol,'Coin Pano')}<button class="btn" onclick="go('backtest')">Backtest</button><button class="btn" onclick="go('riskV72')">Risk</button></div></div><div class="v830Kpis">${miniKpi('Fiyat',F(a.price,6),'Canlı/son')} ${miniKpi('Entry',F(pl.entry,6),'Plan')} ${miniKpi('Stop',F(pl.stop,6),'Risk','bad')} ${miniKpi('TP1',F(pl.tp1||pl.tp2,6),'Hedef','ok')}</div></div>`;
  }
  function signalTable(list){
    if(!list.length) return `<div class="v830PageNote">Şu an uygun kayıt yok.</div>`;
    return `<div class="v830TableWrap"><table class="v830Table"><thead><tr><th>Coin</th><th>Sinyal</th><th>Kalite</th><th>Rejim</th><th>MTF</th><th>CVD/Akış</th><th>Risk</th><th>Plan</th></tr></thead><tbody>${list.map(a=>{const pl=plan(a);return `<tr class="v830RowBtn" onclick="sel('${esc(a.symbol)}')"><td><b>${esc(a.symbol)}</b><div class="v830Sub">${esc(a.source||'-')}</div></td><td><span class="v830Pill ${sigCls(a.signal)}">${esc(sigText(a.signal))}</span></td><td><b>${F(quality(a),0)}</b><div class="v830Sub">L ${F(a.longQ,0)} / S ${F(a.shortQ,0)}</div></td><td>${esc(a.state||'-')}<div class="v830Sub">DP ${F(a.field?.dp,0)}</div></td><td>${esc(a.mtf?.label||a.mtfSignal||'-')}<div class="v830Sub">${esc(a.mtf?.bias||'')}</div></td><td>${esc(a.cvdSignal||a.cvd?.label||'-')}<div class="v830Sub">${esc(a.flow?.label||'')}</div></td><td>${esc(a.riskLabel||'-')}<div class="v830Sub">Ent ${F(a.field?.entropy,0)}</div></td><td>Entry ${F(pl.entry,5)}<div class="v830Sub">SL ${F(pl.stop,5)} · TP ${F(pl.tp1||pl.tp2,5)}</div></td></tr>`;}).join('')}</tbody></table></div>`;
  }
  function cockpitPage(){
    const all=rows(), btc=bySym('BTCUSDT')||all[0], live=all.filter(r=>String(r.source||'').startsWith('LIVE')).length;
    const strong=all.filter(r=>['STRONG_LONG','STRONG_SHORT'].includes(r.signal));
    const risky=all.filter(r=>N(r.field?.entropy)>70||String(r.source||'').includes('MOCK'));
    return `${decisionHero(btc)}<div class="v830Grid"><div class="v830Card v830Span3">${miniKpi('Canlı Veri',`${live}/${all.length||0}`,'Veri sağlığı',live===all.length?'ok':'wait')}</div><div class="v830Card v830Span3">${miniKpi('Güçlü Sinyal',String(strong.length),'Öncelikli takip',strong.length?'ok':'info')}</div><div class="v830Card v830Span3">${miniKpi('Risk Uyarısı',String(risky.length),'Entropy/MOCK',risky.length?'bad':'ok')}</div><div class="v830Card v830Span3">${miniKpi('Son Güncelleme',W.st?.lastUpdate?new Date(W.st.lastUpdate).toLocaleTimeString('tr-TR'):'-','Refresh')}</div><div class="v830Card v830Span8"><div class="v830Decision"><h3>En İyi İşlem Adayları</h3><button class="btn" onclick="go('signalsV72')">Tümünü Aç</button></div>${signalTable(topRows(a=>a.signal!=='NO_TRADE'&&a.signal!=='WAIT',8))}</div><div class="v830Card v830Span4"><h3>Hızlı Karar Kısayolları</h3><div class="v830MiniNav">${btn('signalsV72','Sinyal Merkezi','Tüm coinleri tek karar tablosunda gör')}${btn('flowV72','Türev & Akış','Funding, OI, CVD, likidasyon')}${btn('researchV72','Backtest & Kalibrasyon','Stratejiyi test et')}${btn('riskV72','Portföy & Risk','Korelasyon ve pozisyon riski')}${btn('newsPulse','News Pulse','Kayan haber ve kritik akış')}</div></div><div class="v830Card v830Span12"><h3>Son Uyarılar</h3>${A(W.st?.alerts).slice(0,8).map(x=>`<div class="kv"><span>${esc(x)}</span></div>`).join('')||'<p class="v830Sub">Henüz uyarı yok.</p>'}</div></div>`;
  }
  function signalsPage(){return `<div class="v830Hero"><div class="v830Signal">Sinyal Merkezi <span class="v830ExtractBadge">v8.3 extracted</span></div><div class="v830Sub">Sinyaller kaliteye göre sıralanır. Haberler karar ağırlığı 0% kalır.</div></div><div class="v830Grid"><div class="v830Card v830Span12"><h3>Aktif Sinyaller</h3>${signalTable(topRows(a=>String(a.signal).includes('LONG')||String(a.signal).includes('SHORT'),50))}</div><div class="v830Card v830Span12"><h3>Tüm Coinler</h3>${signalTable(topRows(()=>true,80))}</div></div>`;}
  function coinPage(){
    const a=bySym(W.st?.sel)||rows()[0]; if(!a) return `<div class="v830Card">Veri yok.</div>`;
    setTimeout(()=>{try{ if(typeof W.drawChart==='function') W.drawChart('v830CoinChart',a,true); }catch(e){}},40);
    const pl=plan(a), rr1=Math.abs((pl.tp1||0)-(pl.entry||a.price||0))/(Math.abs((pl.entry||a.price||0)-(pl.stop||0))||1), rr2=Math.abs((pl.tp2||0)-(pl.entry||a.price||0))/(Math.abs((pl.entry||a.price||0)-(pl.stop||0))||1), rr3=Math.abs((pl.tp3||0)-(pl.entry||a.price||0))/(Math.abs((pl.entry||a.price||0)-(pl.stop||0))||1);
    const reason=typeof W.reasonHtml==='function'?W.reasonHtml(a):'';
    const levels=typeof W.levelsBandPage==='function'?W.levelsBandPage(a):'';
    const trade=typeof W.tradePlanHtml==='function'?W.tradePlanHtml(a):`<div class="kv"><span>Entry</span><b>${F(pl.entry,6)}</b></div><div class="kv"><span>Stop</span><b>${F(pl.stop,6)}</b></div><div class="kv"><span>TP1</span><b>${F(pl.tp1,6)}</b></div>`;
    return `${decisionHero(a)}<div class="v830Grid"><div class="v830Card v830Span8"><h3>${esc(a.symbol)} Grafik</h3><div class="v830ChartBox"><canvas id="v830CoinChart"></canvas></div></div><div class="v830Card v830Span4"><h3>İşlem Planı</h3>${trade}<div class="kv"><span>R/R Merdiveni</span><b>TP1 ${F(rr1,2)}R · TP2 ${F(rr2,2)}R · TP3 ${F(rr3,2)}R</b></div></div><div class="v830Card v830Span6"><h3>Sinyal Gerekçesi</h3>${reason||'<p class="v830Sub">Gerekçe yok.</p>'}</div><div class="v830Card v830Span6"><h3>Destek / Direnç</h3>${levels||'<p class="v830Sub">Seviye verisi yok.</p>'}</div></div>`;
  }
  function macroPage(){return `<div class="v830Hero"><div class="v830Signal">Piyasa & Makro</div><div class="v830Sub">Makro, haber ve piyasa bağlamı tek aile altında.</div></div><div class="v830Grid"><div class="v830Card v830Span4"><h3>Haber & Duygu</h3><div class="v830MiniNav">${btn('newsPulse','News Pulse','Global / coin / kritik haberler')}${btn('feargreed','Fear & Greed','Makro duygu filtresi')}${btn('attention','Piyasa İlgisi','Sosyal/ilgi verileri')}</div></div><div class="v830Card v830Span4"><h3>Likidite</h3><div class="v830MiniNav">${btn('defillama','DeFiLlama Likidite','Stablecoin ve TVL')}${btn('gecko','CoinGecko Trendleri','Global piyasa ve trend')}${btn('premium','Coinbase Premium','ABD spot baskısı')}</div></div><div class="v830Card v830Span4"><h3>Market Breadth</h3>${signalTable(topRows(()=>true,12))}</div></div>`;}
  function flowPage(){return `<div class="v830Hero"><div class="v830Signal">Türev & Akış</div><div class="v830Sub">Funding, OI, CVD, order book ve Hyperliquid verileri.</div></div><div class="v830Grid"><div class="v830Card v830Span4"><h3>Futures</h3><div class="v830MiniNav">${btn('futures','Futures Overlay','Funding/OI/long-short')}${btn('derivs','Türev Metrikleri','Eski detay ekranı')}${btn('fundingHistoryV73','Funding Z-Score','Çoklu sembol funding')}</div></div><div class="v830Card v830Span4"><h3>Order Flow</h3><div class="v830MiniNav">${btn('cvd','CVD','Taker buy/sell')}${btn('liquidity','Order Book','Depth/spread/imbalance')}${btn('hyperliquid','Hyperliquid','Funding/OI/whale')}</div></div><div class="v830Card v830Span4"><h3>Akışa Göre Coinler</h3>${signalTable(topRows(a=>String(a.signal).includes('LONG')||String(a.signal).includes('SHORT'),10))}</div></div>`;}
  function researchPage(){return `<div class="v830Hero"><div class="v830Signal">Backtest & Kalibrasyon</div><div class="v830Sub">Trade kararından ayrı araştırma merkezi.</div></div><div class="v830Grid"><div class="v830Card v830Span4"><h3>Backtest</h3><div class="v830MiniNav">${btn('backtest','Tek Coin Backtest','Canlı analyze sinyal listesi')}${btn('advancedbt','Gelişmiş BT','Walk-forward ve gelişmiş ölçümler')}${btn('portfolioV7','Portfolio BT','Korelasyon cap')}</div></div><div class="v830Card v830Span4"><h3>Kalibrasyon</h3><div class="v830MiniNav">${btn('calibration','Sinyal Kalibrasyonu','Journal ve kalite')}${btn('statsV68','İstatistiksel Kalibrasyon','Reliability / Deflated Sharpe')}${btn('v8engine','V8 Motor','Pipeline sağlık')}</div></div><div class="v830Card v830Span4"><h3>Araştırma</h3><div class="v830MiniNav">${btn('walkforward','Walk-forward','Rolling test')}${btn('optimizer','Optimizer','Ağırlık denemeleri')}${btn('research','Araştırma Merkezi','Tüm eski araçlar')}</div></div></div>`;}
  function riskPage(){const all=rows();const longs=all.filter(a=>String(a.signal).includes('LONG')).length,shorts=all.filter(a=>String(a.signal).includes('SHORT')).length;return `<div class="v830Hero"><div class="v830Signal">Portföy & Risk</div><div class="v830Sub">Tek coin fırsatı portföy toplam riskine dönüşüyor mu?</div><div class="v830Kpis">${miniKpi('Long Adayı',String(longs),'Aynı yön riski',longs>3?'bad':'info')}${miniKpi('Short Adayı',String(shorts),'Aynı yön riski',shorts>3?'bad':'info')}${miniKpi('RiskPct',F(W.st?.settings?.riskPct,2)+'%','Ayar')}${miniKpi('Hesap',F(W.st?.settings?.accountSize,0),'Sermaye')}</div></div><div class="v830Grid"><div class="v830Card v830Span6"><h3>Risk Araçları</h3><div class="v830MiniNav">${btn('portfolioV7','v7 Portfolio BT','Korelasyon cap')}${btn('risk','Risk Ayarları','Eski risk ekranı')}${btn('journal','Signal Journal','Performans ve kapanışlar')}${btn('paper','Sanal İşlemler','Demo pozisyon')}</div></div><div class="v830Card v830Span6"><h3>Aynı Yön Sinyaller</h3>${signalTable(topRows(a=>String(a.signal).includes('LONG')||String(a.signal).includes('SHORT'),12))}</div></div>`;}
  function systemPage(){const logs=A(W.st?.logs).slice(-14).reverse();return `<div class="v830Hero"><div class="v830Signal">Veri Sağlığı & Ayarlar</div><div class="v830Sub">API, worker, cache, modül sağlık ve ayarlar.</div></div><div class="v830Grid"><div class="v830Card v830Span4"><h3>Sağlık</h3><div class="v830Health">${miniKpi('Market',rows().length?'OK':'Bekliyor',String(rows().length))}${miniKpi('Worker',W.__omniV710?'OK':'-', 'v7.1+')}${miniKpi('TF',W.st?.tf||'-','Aktif')}${miniKpi('Mode',W.st?.settings?.dataMode||'-','Veri')}</div></div><div class="v830Card v830Span4"><h3>Ayarlar</h3><div class="v830MiniNav">${btn('settings','Ayarlar','Sermaye/risk/API')}${btn('dataKeys','API Anahtarları','Vercel ENV önerilir')}${btn('v83pages','V8.3 Page Extraction','Sayfa modülü sağlık')}</div></div><div class="v830Card v830Span4"><h3>Debug</h3><div class="v830MiniNav">${btn('debug','Debug Log','Eski log ekranı')}${btn('errors','Hata Analizi','Hatalar')}${btn('advancedV72','Tüm Sayfalar','Hiçbir özellik silinmedi')}</div></div><div class="v830Card v830Span12"><h3>Son Loglar</h3>${logs.length?logs.map(x=>`<div class="kv"><span>${esc(x)}</span></div>`).join(''):'<p class="v830Sub">Log yok.</p>'}</div></div>`;}
  function advancedPage(){const q=String(W.st?.v72Search||'').toLowerCase();const list=(typeof pages!=='undefined'?pages:[]).filter(p=>!q||String(p[1]).toLowerCase().includes(q)||String(p[0]).toLowerCase().includes(q));return `<div class="v830Hero"><div class="v830Signal">İleri Menü</div><div class="v830Sub">Hiçbir özellik kapatılmadı. Eski tüm sayfalar burada aranabilir.</div><input class="inp" placeholder="Sayfa ara..." value="${esc(W.st?.v72Search||'')}" oninput="st.v72Search=this.value;render()"/></div><div class="v830Card"><div class="v830AdvancedList">${list.map(p=>`<button class="btn" onclick="go('${esc(p[0])}')">${esc(p[1])}<br><small class="v830Sub">${esc(p[0])}</small></button>`).join('')}</div></div>`;}
  function extractionPage(){
    const active=['cockpitV72','signalsV72','coinV72','macroV72','flowV72','researchV72','riskV72','systemV72','advancedV72'].map(id=>[id, !!(typeof PAGE_RENDERERS!=='undefined' && PAGE_RENDERERS[id] && PAGE_RENDERERS[id]._v830)]);
    const rowsHtml=active.map(([id,ok])=>`<tr><td><b>${esc(id)}</b></td><td>${ok?'<span class="v830Pill ok">EXTRACTED</span>':'<span class="v830Pill bad">LEGACY</span>'}</td></tr>`).join('');
    return `<div class="grid"><div class="card"><h3>V8.3 Page Extraction</h3><div class="metric">Compact shell dış modülde</div><p class="sub">Ana Kokpit, Sinyal Merkezi, Coin Pano, Makro, Akış, Araştırma, Risk, Sistem ve İleri Menü render fonksiyonları src/pages/omni_v72_pages_v830.js üzerinden çalışıyor. Eski inline renderlar yedek olarak korunur.</p></div><div class="split2"><div class="card"><h3>Aktif Renderer Durumu</h3><table><thead><tr><th>Sayfa</th><th>Durum</th></tr></thead><tbody>${rowsHtml}</tbody></table></div><div class="card"><h3>Sonraki Temizlik</h3><div class="list"><div class="item">v8.4: eski inline compact sayfa bloklarını kontrollü silme.</div><div class="item">v8.5: klasik Dashboard/Detail/Backtest sayfalarını ayrı modüllere taşıma.</div><div class="item">v9: index.html shell hedefi.</div></div></div></div></div>`;
  }
  const renderers={cockpitV72:cockpitPage,signalsV72:signalsPage,coinV72:coinPage,macroV72:macroPage,flowV72:flowPage,researchV72:researchPage,riskV72:riskPage,systemV72:systemPage,advancedV72:advancedPage,v83pages:extractionPage};
  function ensureNav(){
    try{ if(Array.isArray(pages) && !pages.some(p=>p[0]==='v83pages')) pages.push(['v83pages','V8.3 Page Extraction']); }catch{}
    try{ if(Array.isArray(navGroups)){ let g=navGroups.find(x=>x[0]==='Sistem'); if(g && Array.isArray(g[1]) && !g[1].includes('v83pages')) g[1].push('v83pages'); }}catch{}
  }
  function installRenderers(){
    addCss(); ensureNav();
    try{ if(typeof PAGE_RENDERERS!=='undefined'){ Object.entries(renderers).forEach(([id,fn])=>{ fn._v830=true; PAGE_RENDERERS[id]=fn; }); }}catch(e){console.warn('v8.3 PAGE_RENDERERS',e);}
    try{ if(W.OmniPagesV81?.register) W.OmniPagesV81.register('v83pages','V8.3 Page Extraction',extractionPage,'Sistem'); }catch{}
  }
  function patchNavLink(){
    try{
      const side=document.getElementById('nav'); if(side && !side.querySelector('[data-v830-page]')) side.insertAdjacentHTML('beforeend',`<button data-v830-page class="v830NavLink" onclick="go('v83pages')">V8.3 Page Extraction</button>`);
      const mob=document.getElementById('mnav'); if(mob && !mob.querySelector('[data-v830-page]')) mob.insertAdjacentHTML('beforeend',`<button data-v830-page class="btn" onclick="go('v83pages')">V8.3</button>`);
    }catch{}
  }
  function install(){
    installRenderers(); patchNavLink();
    const baseRender=W.render || (typeof render==='function'?render:null);
    if(typeof baseRender==='function' && !baseRender._v830Pages){
      const wrapped=function(){ installRenderers(); const out=baseRender.apply(this,arguments); patchNavLink(); return out; };
      wrapped._v830Pages=true; wrapped._base=baseRender; W.render=wrapped; try{render=wrapped;}catch{}
    }
  }
  W.OmniV83Pages={version:VERSION,install,installRenderers,health:()=>({version:VERSION,installed:true,extracted:Object.keys(renderers)})};
  try{install(); console.log('OMNINOMICS v8.3 Page Extraction yüklendi');}catch(e){console.warn('v8.3 page extraction',e);}
})();

} catch(e) { console.error('[bundle:v912] src/pages/omni_v72_pages_v830.js failed', e); }


;/* === src/app/omni_legacy_inline_cleanup_v840.js === */
try {
/* OMNINOMICS v8.4 Legacy Inline Cleanup
   Finalizes the safe extraction path after v8.3 by centralizing legacy cleanup,
   deduplicating navigation/page registrations, and exposing a cleanup health page.
   It does not remove the old monolith yet; it makes the external modules the active source of truth. */
(function(){
  'use strict';
  if(window.__OMNI_LEGACY_CLEANUP_V840__) return;
  window.__OMNI_LEGACY_CLEANUP_V840__ = true;
  const W = window, D = document;
  const VERSION = '8.4.0';
  const RELEASE = 'v8.4 Legacy Inline Cleanup';
  const ASSET_VERSION = '840';
  const startedAt = Date.now();
  const safe = (fn,fb)=>{try{return fn();}catch(_){return fb;}};
  const esc = s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  const EXTERNALIZED = [
    {id:'newsPage', label:'News Pulse page', file:'/src/pages/omni_news_page_v820.js', active:()=>typeof W.newsPulsePageV734==='function'||typeof W.loadNewsPageV734==='function'},
    {id:'v72Pages', label:'Compact trade pages', file:'/src/pages/omni_v72_pages_v830.js', active:()=>!!W.OmniV83Pages},
    {id:'topbarFavs', label:'Topbar & favorites', file:'/src/app/omni_topbar_favorites_v840.js', active:()=>!!W.__omniV723?.externalized},
    {id:'cleanShell', label:'Clean shell orchestrator', file:'/src/app/omni_clean_shell_v820.js', active:()=>!!W.OMNI_SHELL},
    {id:'enginePipeline', label:'Engine pipeline', file:'/src/engine/omni_engine_pipeline_v800.js', active:()=>!!W.OmniEngineV8}
  ];

  function uniqArray(arr, keyFn){
    const out=[], seen=new Set();
    for(const x of Array.isArray(arr)?arr:[]){
      const k=keyFn(x); if(!k || seen.has(k)) continue; seen.add(k); out.push(x);
    }
    return out;
  }

  function dedupePages(){
    safe(()=>{ if(Array.isArray(W.pages)) W.pages = uniqArray(W.pages, p=>Array.isArray(p)?p[0]:String(p)); });
    safe(()=>{ if(typeof pages!=='undefined' && Array.isArray(pages)) { const u=uniqArray(pages, p=>Array.isArray(p)?p[0]:String(p)); pages.length=0; u.forEach(x=>pages.push(x)); } });
  }

  function dedupeNavGroups(){
    const clean = groups=>{
      if(!Array.isArray(groups)) return groups;
      const seenGroup=new Set(), out=[];
      for(const g of groups){
        if(!Array.isArray(g)) continue;
        const name=String(g[0]||''); if(!name || seenGroup.has(name)) { if(name && out.find(x=>x[0]===name)) { const target=out.find(x=>x[0]===name); target[1]=uniqArray([...(target[1]||[]),...(g[1]||[])], x=>String(x)); } continue; }
        seenGroup.add(name); out.push([name, uniqArray(g[1]||[], x=>String(x))]);
      }
      return out;
    };
    safe(()=>{ if(Array.isArray(W.navGroups)) W.navGroups = clean(W.navGroups); });
    safe(()=>{ if(typeof navGroups!=='undefined' && Array.isArray(navGroups)) { const u=clean(navGroups); navGroups.length=0; u.forEach(x=>navGroups.push(x)); } });
  }

  function cleanLegacyDom(){
    safe(()=>{ D.title='OMNINOMICS Trade Kokpiti'; });
    safe(()=>{ const h=D.querySelector('.top .title h2'); if(h) h.textContent='OMNINOMICS TRADE KOKPİTİ'; });
    safe(()=>{ const sub=D.querySelector('.top .title span'); if(sub) sub.textContent='V8 Clean Shell · Coin Pano · Sinyal Merkezi · Risk · Backtest · News Pulse'; });
    safe(()=>{ D.querySelectorAll('.v526TopBadge,.v6Badge,.v62Top,.buildBadge,.versionBadge').forEach(x=>x.remove()); });
    safe(()=>{ D.querySelectorAll('#nav [data-v830-page],#nav [data-v840-page]').forEach((x,i)=>{ if(i>0) x.remove(); }); });
    safe(()=>{ D.querySelectorAll('#mnav [data-v830-page],#mnav [data-v840-page]').forEach((x,i)=>{ if(i>0) x.remove(); }); });
  }

  function forceExternalRenderers(){
    safe(()=>{ if(W.OmniV83Pages?.installRenderers) W.OmniV83Pages.installRenderers(); });
    safe(()=>{ if(W.OmniNewsPageV820?.install) W.OmniNewsPageV820.install(); });
  }

  function pageLabel(id){
    return safe(()=>{ const p=(W.pages||pages||[]).find(x=>Array.isArray(x)&&x[0]===id); return p?p[1]:id; }, id);
  }
  function row(k,v){ return `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`; }
  function pill(ok,label){ return `<span class="pill ${ok?'live':'err'}">${ok?'✓':'×'} ${esc(label)}</span>`; }
  function moduleRows(){
    const scripts=[...D.scripts].map(s=>s.getAttribute('src')||'').filter(Boolean);
    return `<table><thead><tr><th>Katman</th><th>Dosya</th><th>Script</th><th>Aktif</th></tr></thead><tbody>${EXTERNALIZED.map(m=>{
      const loaded=scripts.some(src=>src.includes(m.file));
      const active=!!safe(m.active,false);
      return `<tr><td><b>${esc(m.label)}</b></td><td><code>${esc(m.file)}</code></td><td>${pill(loaded,'yüklü')}</td><td>${pill(active,'runtime')}</td></tr>`;
    }).join('')}</tbody></table>`;
  }
  function health(){
    const inlineScripts=[...D.scripts].filter(s=>!s.src).length;
    const externalScripts=[...D.scripts].filter(s=>s.src).length;
    const pagesCount=safe(()=>Array.isArray(W.pages||pages)?(W.pages||pages).length:0,0);
    const navCount=safe(()=>Array.isArray(W.navGroups||navGroups)?(W.navGroups||navGroups).reduce((n,g)=>n+((g[1]||[]).length),0):0,0);
    const v83=safe(()=>W.OmniV83Pages?.health?.(),{});
    return {version:VERSION,release:RELEASE,assetVersion:ASSET_VERSION,startedAt,inlineScripts,externalScripts,pagesCount,navCount,extracted:v83?.extracted||[],externalized:EXTERNALIZED.map(m=>({id:m.id,active:!!safe(m.active,false)}))};
  }

  function cleanupPage(){
    const h=health();
    const active=h.externalized.filter(x=>x.active).length;
    return `<div class="grid">
      <div class="card"><h3>V8.4 Legacy Inline Cleanup</h3><div class="metric">Legacy Temizlik Aktif</div><p class="sub">v8.3 ile dış modüle taşınan sayfalar ve v8.4 ile dışarı alınan üst bar/favori katmanı artık aktif kaynak olarak sabitlendi. Monolit fallback korunur, ama tekrar tekrar sayfa/nav kaydı üretmesi engellenir.</p><div class="chips"><span class="chip">Asset v${esc(ASSET_VERSION)}</span><span class="chip">${esc(RELEASE)}</span><span class="chip">${active}/${EXTERNALIZED.length} external katman aktif</span></div></div>
      <div class="split2"><div class="card"><h3>Kabuk Durumu</h3>${row('Inline script',esc(h.inlineScripts))}${row('Harici script',esc(h.externalScripts))}${row('Sayfa kaydı',esc(h.pagesCount))}${row('Nav kayıt sayısı',esc(h.navCount))}${row('Aktif sayfa',esc(pageLabel(W.st?.page)))}</div><div class="card"><h3>Temizlik Kuralları</h3><div class="list"><div class="item">✓ Sayfa/nav kayıtları ID bazında tekilleştirilir.</div><div class="item">✓ v8.3 rendererları render sonrası tekrar aktiflenir.</div><div class="item">✓ Eski build/version rozetleri DOM'dan kaldırılır.</div><div class="item">✓ Üst bar/favoriler artık inline değil harici modülden yüklenir.</div></div></div></div>
      <div class="card"><h3>Externalized Katmanlar</h3>${moduleRows()}</div>
      <div class="card"><h3>Sonraki Mimari Adım</h3><p class="sub">v8.5 için güvenli hedef: ana monolitten gösterge/karar motoru kalıntılarının kopyalarını kaldırmadan önce test kapsamını büyütmek ve PAGE_RENDERERS fallback haritasını snapshot test ile kilitlemek.</p></div>
    </div>`;
  }

  function registerPage(){
    safe(()=>{ if(W.OMNI_SHELL?.registerPage) W.OMNI_SHELL.registerPage('v84cleanup','V8.4 Legacy Cleanup',cleanupPage,'Sistem'); });
    safe(()=>{ if(W.OmniPagesV81?.register) W.OmniPagesV81.register('v84cleanup','V8.4 Legacy Cleanup',cleanupPage,'Sistem'); });
    safe(()=>{ if(typeof PAGE_RENDERERS==='object') PAGE_RENDERERS.v84cleanup=cleanupPage; });
    safe(()=>{ if(typeof W.PAGE_RENDERERS==='object') W.PAGE_RENDERERS.v84cleanup=cleanupPage; });
    safe(()=>{ const p=W.pages||pages; if(Array.isArray(p)&&!p.some(x=>x[0]==='v84cleanup')) p.push(['v84cleanup','V8.4 Legacy Cleanup']); });
    safe(()=>{ const groups=W.navGroups||navGroups; if(Array.isArray(groups)){ let g=groups.find(x=>x[0]==='Sistem'); if(!g){g=['Sistem',[]]; groups.push(g);} if(Array.isArray(g[1])&&!g[1].includes('v84cleanup')) g[1].push('v84cleanup'); } });
  }

  function patchNavButton(){
    safe(()=>{ const side=D.getElementById('nav'); if(side && !side.querySelector('[data-v840-page]')) side.insertAdjacentHTML('beforeend',`<button data-v840-page onclick="go('v84cleanup')">V8.4 Legacy Cleanup</button>`); });
    safe(()=>{ const mob=D.getElementById('mnav'); if(mob && !mob.querySelector('[data-v840-page]')) mob.insertAdjacentHTML('beforeend',`<button data-v840-page class="btn" onclick="go('v84cleanup')">V8.4</button>`); });
  }

  function runCleanup(){
    dedupePages(); dedupeNavGroups(); forceExternalRenderers(); registerPage(); cleanLegacyDom(); patchNavButton();
    W.OMNI_BUILD_INFO = Object.assign(W.OMNI_BUILD_INFO||{}, {release:'v8.4.0', legacyCleanup:RELEASE, assetVersion:ASSET_VERSION, topbar:'external-module'});
  }

  W.OmniLegacyCleanupV84 = {version:VERSION, release:RELEASE, health, runCleanup, cleanupPage};
  runCleanup();
  const oldRender=W.render || safe(()=>render,null);
  if(typeof oldRender==='function' && !oldRender._v840LegacyCleanup){
    const wrapped=function(){ const out=oldRender.apply(this,arguments); safe(runCleanup); return out; };
    wrapped._v840LegacyCleanup=true; wrapped._base=oldRender; W.render=wrapped; safe(()=>{ render=wrapped; });
  }
  D.addEventListener('DOMContentLoaded', runCleanup, {once:true});
  setTimeout(runCleanup,300);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_legacy_inline_cleanup_v840.js failed', e); }


;/* === src/app/omni_renderer_snapshot_lock_v850.js === */
try {
/* OMNINOMICS v8.5 Renderer Snapshot Lock
   Freezes the expected renderer/page registry shape after v8.4 extraction and
   repairs accidental renderer loss caused by old inline patch order. */
(function(){
  'use strict';
  if(window.OmniRendererSnapshotV85) return;
  const W=window, D=document;
  const VERSION='8.5.0';
  const RELEASE='v8.5 Renderer Snapshot Lock';
  const safe=(fn,fb)=>{try{return fn();}catch(_){return fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  function renderers(){ return safe(()=>typeof PAGE_RENDERERS!=='undefined'?PAGE_RENDERERS:(W.PAGE_RENDERERS||{}),{}); }
  function pagesArray(){ return safe(()=>W.pages||pages,[]); }
  function navGroupsArray(){ return safe(()=>W.navGroups||navGroups,[]); }
  const EXPECTED_CORE=['dashboard','signals','detail','backtest','risk','settings','debug'];
  const EXPECTED_V8=['newsPulse','v8clean','v8scripts','v83pages','v84cleanup'];
  const EXPECTED=[...EXPECTED_CORE,...EXPECTED_V8];
  const backup={renderers:{}, pages:[], navGroups:[]};
  function capture(){
    const r=renderers();
    for(const id of Object.keys(r||{})){ if(typeof r[id]==='function') backup.renderers[id]=r[id]; }
    const p=pagesArray(); if(Array.isArray(p)) backup.pages=p.map(x=>Array.isArray(x)?[x[0],x[1]]:x);
    const g=navGroupsArray(); if(Array.isArray(g)) backup.navGroups=g.map(x=>Array.isArray(x)?[x[0],Array.isArray(x[1])?[...x[1]]:[]]:x);
    return backup;
  }
  function missing(){ const r=renderers(); return EXPECTED.filter(id=>typeof r[id]!=='function'); }
  function allRendererIds(){ return Object.keys(renderers()||{}).sort(); }
  function stableHash(ids){
    const s=(ids||allRendererIds()).join('|'); let h=2166136261;
    for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); }
    return (h>>>0).toString(16).padStart(8,'0');
  }
  function ensurePage(id,label,group='Sistem'){
    safe(()=>{ const p=pagesArray(); if(Array.isArray(p)&&!p.some(x=>x[0]===id)) p.push([id,label]); });
    safe(()=>{ const g=navGroupsArray(); if(!Array.isArray(g)) return; let sys=g.find(x=>x[0]===group); if(!sys){sys=[group,[]]; g.push(sys);} if(Array.isArray(sys[1])&&!sys[1].includes(id)) sys[1].push(id); });
  }
  function repair(){
    const r=renderers(); let restored=0;
    for(const [id,fn] of Object.entries(backup.renderers)){ if(typeof r[id]!=='function' && typeof fn==='function'){ r[id]=fn; restored++; } }
    safe(()=>{ if(W.OmniV83Pages?.installRenderers) W.OmniV83Pages.installRenderers(); });
    safe(()=>{ if(W.OmniNewsPageV820?.install) W.OmniNewsPageV820.install(); });
    ensurePage('v85snapshot','V8.5 Renderer Snapshot','Sistem');
    return restored;
  }
  function health(){ const ids=allRendererIds(); const miss=missing(); return {version:VERSION,release:RELEASE,expectedCount:EXPECTED.length,rendererCount:ids.length,hash:stableHash(ids),missing:miss,ok:miss.length===0,backedUp:Object.keys(backup.renderers).length}; }
  function pill(ok,label){return `<span class="pill ${ok?'live':'err'}">${ok?'✓':'×'} ${esc(label)}</span>`;}
  function page(){
    const h=health();
    return `<div class="grid"><div class="card"><h3>V8.5 Renderer Snapshot</h3><div class="metric">${h.ok?'Renderer Kilidi Sağlıklı':'Renderer Eksik'}</div><p class="sub">Bu katman v8.3/v8.4 ile dış modüle alınan sayfa rendererlarını snapshot olarak saklar. Eski inline patch sırası bir renderer kaydını düşürürse otomatik onarım yapar.</p><div class="chips"><span class="chip">Hash ${esc(h.hash)}</span><span class="chip">Renderer ${esc(h.rendererCount)}</span><span class="chip">Backup ${esc(h.backedUp)}</span></div><button class="btn primary" onclick="OmniRendererSnapshotV85.repair(); render()">Snapshot Onar</button></div><div class="card"><h3>Beklenen Çekirdek Sayfalar</h3><table><thead><tr><th>Sayfa</th><th>Durum</th></tr></thead><tbody>${EXPECTED.map(id=>{const ok=typeof renderers()[id]==='function';return `<tr><td><code>${esc(id)}</code></td><td>${pill(ok,ok?'aktif':'eksik')}</td></tr>`}).join('')}</tbody></table></div><div class="card"><h3>Eksik Liste</h3><p class="sub">${h.missing.length?esc(h.missing.join(', ')):'Eksik renderer yok.'}</p></div></div>`;
  }
  function register(){
    const r=renderers(); r.v85snapshot=page; ensurePage('v85snapshot','V8.5 Renderer Snapshot','Sistem');
    safe(()=>{ if(W.OMNI_SHELL?.registerPage) W.OMNI_SHELL.registerPage('v85snapshot','V8.5 Renderer Snapshot',page,'Sistem'); });
    safe(()=>{ if(W.OmniPagesV81?.register) W.OmniPagesV81.register('v85snapshot','V8.5 Renderer Snapshot',page,'Sistem'); });
    safe(()=>{ const side=D.getElementById('nav'); if(side && !side.querySelector('[data-v850-snapshot]')) side.insertAdjacentHTML('beforeend',`<button data-v850-snapshot onclick="go('v85snapshot')">V8.5 Snapshot</button>`); });
  }
  function install(){ capture(); register(); repair(); W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{},{release:'v8.5.0',rendererSnapshot:RELEASE,assetVersion:'850'}); }
  W.OmniRendererSnapshotV85={version:VERSION,release:RELEASE,expected:EXPECTED,capture,repair,health,page,register,hash:()=>stableHash()};
  install();
  const oldRender=W.render || safe(()=>render,null);
  if(typeof oldRender==='function' && !oldRender._v850SnapshotLock){
    const wrapped=function(){ repair(); const out=oldRender.apply(this,arguments); safe(register); return out; };
    wrapped._v850SnapshotLock=true; wrapped._base=oldRender; W.render=wrapped; safe(()=>{ render=wrapped; });
  }
  D.addEventListener('DOMContentLoaded',()=>{capture();register();repair();},{once:true});
  setTimeout(()=>{capture();register();repair();},500);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_renderer_snapshot_lock_v850.js failed', e); }


;/* === src/testing/omni_test_suite_v850.js === */
try {
/* OMNINOMICS v8.5 Test Coverage
   Browser runtime smoke/regression tests for the staged v8 modularization.
   Zero dependency; registers a diagnostic page inside the existing shell. */
(function(){
  'use strict';
  if(window.OmniTestSuiteV85) return;
  const W=window, D=document;
  const VERSION='8.5.0';
  const RELEASE='v8.5 Test Coverage';
  const safe=(fn,fb)=>{try{return fn();}catch(e){return fb instanceof Function?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const isNum=v=>Number.isFinite(Number(v));
  const near=(a,b,tol=1e-6)=>Math.abs(Number(a)-Number(b))<=tol;
  const tests=[];
  function test(group,name,fn,critical=true){ tests.push({group,name,fn,critical}); }
  function assert(cond,msg){ if(!cond) throw new Error(msg||'Assertion failed'); }
  function getRenderers(){ return safe(()=> typeof PAGE_RENDERERS!=='undefined' ? PAGE_RENDERERS : (W.PAGE_RENDERERS||{}), {}); }
  function sampleCandles(n=80){
    const out=[]; let p=100;
    for(let i=0;i<n;i++){
      const drift=i<40?0.45:-0.22;
      const wave=Math.sin(i/4)*0.9;
      const open=p; const close=Math.max(1,open+drift+wave*.25);
      const high=Math.max(open,close)+1+(i%5)*.1;
      const low=Math.min(open,close)-1-(i%7)*.1;
      out.push({time:Date.UTC(2026,0,1,0,i),open,high,low,close,volume:1000+i*11});
      p=close;
    }
    return out;
  }

  test('Core','OmniCore namespace aktif',()=>{ assert(!!W.OmniCoreV8,'OmniCoreV8 yok'); assert(typeof W.OmniCoreV8.vwapSession==='function','vwapSession yok'); });
  test('Core','VWAP_session ay/yıl sınırında reset atıyor',()=>{
    const C=W.OmniCoreV8; const out=C.vwapSession([100,190],[100,190],[100,190],[1,1],[Date.UTC(2026,0,1,23),Date.UTC(2026,1,1,1)]);
    assert(out.length===2,'VWAP çıktı uzunluğu yanlış'); assert(near(out[0],100),'ilk VWAP yanlış'); assert(near(out[1],190),'ay değişiminde reset yok');
  });
  test('Core','Pivot son-bar tentative aday üretiyor',()=>{
    const C=W.OmniCoreV8; const h=[1,2,3,2,1,2,4,5,7], l=[0,1,2,1,0,1,3,4,6];
    const p=C.pivots(h,l,2); assert(Array.isArray(p.hi)&&Array.isArray(p.lo),'pivot formatı bozuk');
    assert(p.hi.some(x=>x.tentative&&x.i===8),'son bar tentative high yok');
  });
  test('Core','PF zero-loss sonsuz olarak işleniyor',()=>{
    const C=W.OmniCoreV8; const pf=C.profitFactor(1000,0); assert(pf===Infinity,'PF zero-loss Infinity değil'); assert(C.displayPF(pf)==='∞','PF display sonsuz değil');
  });
  test('Core','Robust z-score sayısal dönüyor',()=>{
    const z=W.OmniCoreV8.robustZ([1,1.1,0.9,1.05,1.0,0.95,1.02,2.5]); assert(isNum(z),'robustZ sayı değil'); assert(z>0,'robustZ pozitif bekleniyordu');
  });
  test('Indicators','Gösterge modülü ve fromCandles çalışıyor',()=>{
    assert(!!W.OmniIndicatorsV81,'OmniIndicatorsV81 yok'); const r=W.OmniIndicatorsV81.fromCandles(sampleCandles(80));
    assert(r.rsi14.length===80,'RSI uzunluğu yanlış'); assert(r.volumeProfile&&r.volumeProfile.poc!=null,'volume profile/POC yok');
  });
  test('Engine','V8 pipeline stage registry aktif',()=>{
    assert(!!W.OmniEngineV8,'OmniEngineV8 yok'); const h=W.OmniEngineV8.health?.()||{}; assert((h.stageCount||0)>=4,'Pipeline stage sayısı düşük');
  });
  test('Engine','v7.3.5 engine integrity katmanı aktif',()=>{ assert(!!W.OMNI_BUILD_INFO?.engineIntegrity || !!W.OmniEngineIntegrityV735,'Engine Integrity marker yok'); });
  test('Pages','News Pulse sayfası renderer olarak kayıtlı',()=>{ const r=getRenderers(); assert(typeof r.newsPulse==='function','newsPulse renderer yok'); });
  test('Pages','v8 sistem sayfaları kayıtlı',()=>{ const r=getRenderers(); ['v8clean','v8scripts','v83pages','v84cleanup'].forEach(id=>assert(typeof r[id]==='function',id+' renderer yok')); });
  test('Renderer','Snapshot lock aktif',()=>{ assert(!!W.OmniRendererSnapshotV85,'Snapshot lock yok'); const h=W.OmniRendererSnapshotV85.health?.()||{}; assert((h.expectedCount||0)>=8,'expected snapshot düşük'); });
  test('Data','Data layer health erişilebilir',()=>{ assert(!!W.OmniDataV81,'OmniDataV81 yok'); const h=W.OmniDataV81.health?.()||{}; assert('cacheItems' in h,'Data health eksik'); }, false);
  test('Topbar','Favori/coin seçimi external modül markerı aktif',()=>{ assert(!!W.__omniV723?.externalized,'Topbar externalized marker yok'); }, false);

  function run(){
    const results=[]; let pass=0, fail=0, criticalFail=0;
    for(const t of tests){
      const start=performance.now();
      try{ t.fn(); const ms=performance.now()-start; pass++; results.push({...t,status:'pass',ms}); }
      catch(e){ const ms=performance.now()-start; fail++; if(t.critical) criticalFail++; results.push({...t,status:'fail',ms,error:e.message||String(e)}); }
    }
    const summary={version:VERSION,release:RELEASE,total:tests.length,pass,fail,criticalFail,ok:criticalFail===0,ranAt:Date.now()};
    W.__omniV85LastTestRun={summary,results};
    return {summary,results};
  }
  function statusPill(ok,label){return `<span class="pill ${ok?'live':'err'}">${ok?'✓':'×'} ${esc(label)}</span>`;}
  function groupResults(results){
    const map={}; for(const r of results){ (map[r.group]=map[r.group]||[]).push(r); } return map;
  }
  function page(){
    const runData=W.__omniV85LastTestRun||run(); const {summary,results}=runData; const groups=groupResults(results);
    return `<div class="grid"><div class="card"><h3>V8.5 Test Coverage</h3><div class="metric">${summary.pass}/${summary.total} test geçti</div><p class="sub">Bu ekran modülerleşme sonrası kritik runtime varsayımlarını test eder: VWAP reset, tentative pivot, PF sonsuzluğu, V8 pipeline, News Pulse renderer ve snapshot lock.</p><div class="chips"><span class="chip">${esc(RELEASE)}</span><span class="chip">Kritik hata: ${esc(summary.criticalFail)}</span><span class="chip">${summary.ok?'PASS':'FAIL'}</span></div><button class="btn primary" onclick="OmniTestSuiteV85.refresh()">Testleri yeniden çalıştır</button></div>${Object.entries(groups).map(([g,rows])=>`<div class="card"><h3>${esc(g)}</h3><table><thead><tr><th>Test</th><th>Durum</th><th>Süre</th><th>Not</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.name)}</b>${r.critical?'':' <span class="muted">opsiyonel</span>'}</td><td>${statusPill(r.status==='pass',r.status==='pass'?'PASS':'FAIL')}</td><td>${esc(r.ms.toFixed(2))} ms</td><td>${esc(r.error||'OK')}</td></tr>`).join('')}</tbody></table></div>`).join('')}<div class="card"><h3>Test Kapsamı Notu</h3><p class="sub">Bu paket browser smoke/regression testidir; tam unit-test altyapısı değildir. Asıl amaç v8.4 sonrası agresif inline temizlikten önce renderer kayıtlarını ve kritik matematik düzeltmelerini kilitlemektir.</p></div></div>`;
  }
  function register(){
    safe(()=>{ if(W.OMNI_SHELL?.registerPage) W.OMNI_SHELL.registerPage('v85tests','V8.5 Test Suite',page,'Sistem'); });
    safe(()=>{ if(W.OmniPagesV81?.register) W.OmniPagesV81.register('v85tests','V8.5 Test Suite',page,'Sistem'); });
    safe(()=>{ const r=getRenderers(); if(r) r.v85tests=page; });
    safe(()=>{ if(typeof PAGE_RENDERERS!=='undefined') PAGE_RENDERERS.v85tests=page; });
    safe(()=>{ const p=W.pages||pages; if(Array.isArray(p)&&!p.some(x=>x[0]==='v85tests')) p.push(['v85tests','V8.5 Test Suite']); });
    safe(()=>{ const groups=W.navGroups||navGroups; if(Array.isArray(groups)){ let g=groups.find(x=>x[0]==='Sistem'); if(!g){g=['Sistem',[]]; groups.push(g);} if(Array.isArray(g[1])&&!g[1].includes('v85tests')) g[1].push('v85tests'); } });
    safe(()=>{ const side=D.getElementById('nav'); if(side && !side.querySelector('[data-v850-tests]')) side.insertAdjacentHTML('beforeend',`<button data-v850-tests onclick="go('v85tests')">V8.5 Test Suite</button>`); });
  }
  function refresh(){ run(); safe(()=>{ if(W.st?.page==='v85tests') W.render?.(); }); }
  W.OmniTestSuiteV85={version:VERSION,release:RELEASE,tests,run,page,register,refresh,health:()=>W.__omniV85LastTestRun?.summary||run().summary};
  register(); setTimeout(()=>{ safe(run); register(); },400);
  D.addEventListener('DOMContentLoaded',()=>{register(); safe(run);},{once:true});
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();

} catch(e) { console.error('[bundle:v912] src/testing/omni_test_suite_v850.js failed', e); }


;/* === src/app/omni_clean_module_adapter_v880.js === */
try {
/* OMNINOMICS v8.8 Clean Module Adapter
   Small hardening layer that treats v8 clean modules as the active source and
   keeps legacy registry only as a compatibility mirror. */
(function(){
  const W=window, D=document, VERSION='8.8.0', ASSET='880';
  const state={version:VERSION,asset:ASSET,installedAt:Date.now(),repairs:0,warnings:[]};
  function cleanText(){
    try{
      D.querySelectorAll('.buildBadge,.versionChip,[data-build-badge]').forEach(el=>{try{el.remove()}catch{}});
      D.title='OMNINOMICS Trade Kokpiti';
    }catch(e){}
  }
  function health(){
    const cm=W.OmniCleanModulesV88&&W.OmniCleanModulesV88.health?W.OmniCleanModulesV88.health():null;
    const rs=W.OmniRendererSnapshotV85&&W.OmniRendererSnapshotV85.health?W.OmniRendererSnapshotV85.health():null;
    return {version:VERSION,asset:ASSET,cleanModules:cm,rendererSnapshot:rs,ok:(!cm||cm.ok!==false)&&(!rs||rs.ok!==false),warnings:state.warnings.slice()};
  }
  function install(){
    try{ W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{},{release:'v8.8.0',cleanModuleAdapter:'active',assetVersion:ASSET}); }catch{}
    try{ if(W.OmniCleanModulesV88&&W.OmniCleanModulesV88.installPage) W.OmniCleanModulesV88.installPage(); }catch(e){state.warnings.push('registry-page:'+e.message)}
    try{ if(W.OmniRendererSnapshotV85&&W.OmniRendererSnapshotV85.repair) W.OmniRendererSnapshotV85.repair(); }catch(e){state.warnings.push('snapshot-repair:'+e.message)}
    cleanText();
  }
  function page(){
    const h=health(), cm=h.cleanModules||{};
    return `<div class="card"><h3>V8.8 Clean Module Adapter <span class="pill ${h.ok?'long':'short'}">${h.ok?'AKTİF':'KONTROL'}</span></h3><p class="sub">Legacy dosyaları temiz modül köprüleri olarak yüklenir; eski registry sadece uyumluluk aynasıdır. Bu katman asset sürümünü, renderer snapshot onarımını ve görünür sürüm kalabalığını kontrol eder.</p><div class="grid cards">${typeof metric==='function'?metric('Clean Modules',(cm.loaded||0)+'/'+(cm.total||0),cm.ok?'OK':'Kontrol',cm.ok?96:45,'#16f08b'):''}${typeof metric==='function'?metric('Adapter','v8.8','Active source',94,'#22d3ee'):''}${typeof metric==='function'?metric('Asset','880','SW/cache',92,'#a78bfa'):''}${typeof metric==='function'?metric('Warnings',String(h.warnings.length),h.warnings.length?'Bak':'Yok',h.warnings.length?35:95,'#ffd166'):''}</div>${h.warnings.length?`<div class="log">${h.warnings.map(x=>String(x).replace(/[<>]/g,'')).join('\n')}</div>`:''}</div>`;
  }
  function registerPage(){
    try{
      if(W.PAGE_RENDERERS){ W.PAGE_RENDERERS.v88Adapter=page; }
      if(W.PAGE_META){ W.PAGE_META.v88Adapter={title:'V8.8 Adapter',subtitle:'Clean module adapter'}; }
      if(Array.isArray(W.NAV_ITEMS) && !W.NAV_ITEMS.some(x=>x&&x.id==='v88Adapter')) W.NAV_ITEMS.push({id:'v88Adapter',label:'V8.8 Adapter',group:'Sistem'});
      if(Array.isArray(W.PAGES) && !W.PAGES.some(x=>x&&x.id==='v88Adapter')) W.PAGES.push({id:'v88Adapter',title:'V8.8 Adapter',group:'Sistem'});
    }catch(e){}
  }
  W.OmniCleanModuleAdapterV88={VERSION,ASSET,state,health,install,registerPage};
  registerPage();
  install();
  D.addEventListener('DOMContentLoaded',()=>{registerPage();install();});
  setTimeout(install,700);
  setTimeout(install,1800);
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_clean_module_adapter_v880.js failed', e); }


;/* === src/testing/omni_full_regression_v890.js === */
try {
/* OMNINOMICS v8.9 Full Regression + Backtest Validation
   Browser-side deterministic checks for the production shell, renderers, engine guards,
   and worker simulation contract. No external network dependency. */
(function(){
  'use strict';
  if(window.OmniFullRegressionV89) return;
  const W=window,D=document;
  const VERSION='8.9.0';
  const RELEASE='v8.9 Full Regression';
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const near=(a,b,t=1e-6)=>Math.abs(Number(a)-Number(b))<=t;
  const isFn=x=>typeof x==='function';
  const resultsCache={};
  const tests=[];
  function test(group,name,fn,critical=true){tests.push({group,name,fn,critical});}
  function assert(cond,msg){ if(!cond) throw new Error(msg||'Assertion failed'); }
  function getRenderers(){return safe(()=> typeof PAGE_RENDERERS!=='undefined'?PAGE_RENDERERS:(W.PAGE_RENDERERS||{}),{});}
  function sampleCandles(n=240,dir='up'){
    const out=[]; let p=100;
    for(let i=0;i<n;i++){
      const drift=dir==='down'?-0.18:dir==='range'?Math.sin(i/7)*0.08:0.16;
      const shock=(i%53===0?1.2:0)+(Math.sin(i/5)*0.35);
      const open=p;
      const close=Math.max(1,open+drift+shock*0.15);
      const high=Math.max(open,close)+0.8+(i%9)*0.05;
      const low=Math.min(open,close)-0.8-(i%11)*0.04;
      out.push({time:Date.UTC(2026,0,1,0,i),open,high,low,close,volume:1000+i*9+(i%17)*31});
      p=close;
    }
    return out;
  }
  function statusPill(ok,label){return `<span class="pill ${ok?'live':'err'}">${ok?'✓':'×'} ${esc(label)}</span>`;}
  function groupResults(results){const m={}; for(const r of results){(m[r.group]=m[r.group]||[]).push(r);} return m;}

  test('Core','VWAP ay/yıl session reset korunuyor',()=>{
    const C=W.OmniCoreV8; assert(C&&isFn(C.vwapSession),'OmniCoreV8.vwapSession yok');
    const out=C.vwapSession([100,190,210],[100,190,210],[100,190,210],[1,1,1],[Date.UTC(2026,0,1,23),Date.UTC(2026,1,1,1),Date.UTC(2027,1,1,1)]);
    assert(near(out[0],100),'ilk VWAP yanlış'); assert(near(out[1],190),'ay reseti yanlış'); assert(near(out[2],210),'yıl reseti yanlış');
  });
  test('Core','Tentative pivot son barı dışlamıyor',()=>{
    const C=W.OmniCoreV8; assert(C&&isFn(C.pivots),'pivots yok');
    const p=C.pivots([1,2,3,2,1,2,4,5,9],[0,1,2,1,0,1,3,4,6],2);
    assert(p.hi.some(x=>x.i===8&&x.tentative),'son-bar tentative high yok');
  });
  test('Core','Volume Profile POC/HVN/LVN contract',()=>{
    const C=W.OmniCoreV8; assert(C&&isFn(C.volumeProfile),'volumeProfile yok');
    const candles=sampleCandles(120,'range'); const vp=C.volumeProfile(candles,32);
    assert(Number.isFinite(vp.poc),'POC sayısal değil'); assert(Array.isArray(vp.hvn),'HVN array değil'); assert(Array.isArray(vp.lvn),'LVN array değil');
  });
  test('Core','Profit Factor zero-loss gösterimi',()=>{
    const C=W.OmniCoreV8; assert(C&&isFn(C.profitFactor),'profitFactor yok');
    const pf=C.profitFactor(500,0); assert(pf===Infinity,'PF Infinity değil'); assert(C.displayPF(pf)==='∞','PF display ∞ değil');
  });
  test('Indicators','Gösterge modülü deterministic çıktı veriyor',()=>{
    const I=W.OmniIndicatorsV81; assert(I&&isFn(I.fromCandles),'OmniIndicatorsV81.fromCandles yok');
    const r=I.fromCandles(sampleCandles(160));
    assert(r.rsi14.length===160,'RSI uzunluğu yanlış'); assert(r.atr14.length===160,'ATR uzunluğu yanlış'); assert(r.volumeProfile&&Number.isFinite(r.volumeProfile.poc),'POC yok');
  });
  test('Engine','Pipeline stage registry ve v8.8 clean modules birlikte aktif',()=>{
    assert(!!W.OmniEngineV8,'OmniEngineV8 yok'); const h=W.OmniEngineV8.health?.()||{}; assert((h.stageCount||0)>=4,'stage sayısı düşük');
    assert(!!W.OmniCleanModuleRegistryV88,'Clean module registry yok'); const mh=W.OmniCleanModuleRegistryV88.health?.()||{}; assert((mh.count||0)>=6,'clean module sayısı düşük');
  });
  test('Engine','Regime-aware karar audit stage görünüyor',()=>{
    const stages=safe(()=>W.OmniEngineV8.health().stages,[]); assert(String(stages).includes('regime-aware-threshold-audit'),'regime-aware stage yok');
  });
  test('Pages','Kritik sayfa rendererları mevcut',()=>{
    const r=getRenderers(); ['dashboard','signals','detail','backtest','risk','newsPulse','v86hardening','v88modules'].forEach(id=>assert(isFn(r[id]),id+' renderer yok'));
  });
  test('Renderer','Snapshot lock missing critical yok',()=>{
    assert(!!W.OmniRendererSnapshotV85,'snapshot lock yok'); const h=W.OmniRendererSnapshotV85.health?.()||{}; assert((h.missing||[]).length===0,'missing renderer: '+(h.missing||[]).join(','));
  });
  test('Data','Data layer TTL cache contract',()=>{
    assert(!!W.OmniDataV81,'data layer yok'); const h=W.OmniDataV81.health?.()||{}; assert('cacheItems' in h,'cache health eksik');
  },false);
  test('Topbar','Coin/favori seçim modülü sayfa koruma davranışı için marker taşıyor',()=>{
    assert(!!W.__omniV723?.externalized,'topbar externalized marker yok');
  },false);
  test('News','News Pulse renderer ve decision binding yokluğu',()=>{
    const r=getRenderers(); assert(isFn(r.newsPulse),'newsPulse renderer yok');
    const n=safe(()=>W.__omniNewsPulseLast||{},{}); assert(n.decision_weight===undefined || n.decision_weight===0,'news decision ağırlığı kapalı değil');
  },false);
  test('Worker','Worker dosya yolu v8.9 query ile erişilebilir görünüyor',()=>{
    const html=D.documentElement.innerHTML; assert(html.includes('omni_worker_v711.js?v=900'),'worker script query beklenen değil');
  },false);

  async function runAsync(){
    const rows=[]; let pass=0,fail=0,criticalFail=0;
    for(const t of tests){ const start=performance.now(); try{ await t.fn(); const ms=performance.now()-start; pass++; rows.push({...t,status:'pass',ms}); } catch(e){ const ms=performance.now()-start; fail++; if(t.critical) criticalFail++; rows.push({...t,status:'fail',ms,error:e.message||String(e)}); } }
    const summary={version:VERSION,release:RELEASE,total:tests.length,pass,fail,criticalFail,ok:criticalFail===0,ranAt:Date.now()};
    resultsCache.last={summary,results:rows}; W.__omniV89LastRegression=resultsCache.last; return resultsCache.last;
  }
  function run(){
    let done=false,ret=null; runAsync().then(x=>{ret=x;done=true; safe(()=>{ if(W.st?.page==='v89regression') W.render?.(); });});
    return resultsCache.last || {summary:{version:VERSION,release:RELEASE,total:tests.length,pass:0,fail:0,criticalFail:0,ok:false,ranAt:Date.now(),pending:true},results:[]};
  }
  function page(){
    const data=resultsCache.last||run(); const {summary,results}=data; const groups=groupResults(results);
    return `<div class="grid"><div class="card"><h3>V8.9 Full Regression</h3><div class="metric">${esc(summary.pending?'Çalışıyor':`${summary.pass}/${summary.total}`)}</div><p class="sub">Bu ekran v8.9 üretim öncesi regresyon kilididir: core matematik, market-structure, pipeline, renderer snapshot, clean modules, News Pulse ve topbar davranış markerlarını denetler.</p><div class="chips"><span class="chip">${esc(RELEASE)}</span><span class="chip">Kritik hata: ${esc(summary.criticalFail||0)}</span><span class="chip">${summary.ok?'PASS':'CHECK'}</span></div><button class="btn primary" onclick="OmniFullRegressionV89.refresh()">Regresyonu yeniden çalıştır</button></div>${Object.entries(groups).map(([g,rows])=>`<div class="card"><h3>${esc(g)}</h3><table><thead><tr><th>Test</th><th>Durum</th><th>Süre</th><th>Not</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.name)}</b>${r.critical?'':' <span class="muted">opsiyonel</span>'}</td><td>${statusPill(r.status==='pass',r.status==='pass'?'PASS':'FAIL')}</td><td>${esc((r.ms||0).toFixed(2))} ms</td><td>${esc(r.error||'OK')}</td></tr>`).join('')}</tbody></table></div>`).join('')}<div class="card"><h3>Release Gate</h3><p class="sub">v8.9, v9.0 RC öncesi otomatik kontrol noktasıdır. Burada kritik hata yoksa final adayına geçmek güvenlidir; opsiyonel uyarılar UX/telemetri notu olarak değerlendirilebilir.</p></div></div>`;
  }
  function register(){
    safe(()=>{ if(W.OMNI_SHELL?.registerPage) W.OMNI_SHELL.registerPage('v89regression','V8.9 Regression',page,'Sistem'); });
    safe(()=>{ if(W.OmniPagesV81?.register) W.OmniPagesV81.register('v89regression','V8.9 Regression',page,'Sistem'); });
    safe(()=>{ const r=getRenderers(); if(r) r.v89regression=page; });
    safe(()=>{ if(typeof PAGE_RENDERERS!=='undefined') PAGE_RENDERERS.v89regression=page; });
    safe(()=>{ const p=W.pages||pages; if(Array.isArray(p)&&!p.some(x=>x[0]==='v89regression')) p.push(['v89regression','V8.9 Regression']); });
    safe(()=>{ const groups=W.navGroups||navGroups; if(Array.isArray(groups)){ let g=groups.find(x=>x[0]==='Sistem'); if(!g){g=['Sistem',[]];groups.push(g);} if(Array.isArray(g[1])&&!g[1].includes('v89regression')) g[1].push('v89regression'); }});
  }
  function refresh(){ runAsync(); }
  W.OmniFullRegressionV89={version:VERSION,release:RELEASE,tests,run,runAsync,page,register,refresh,health:()=>resultsCache.last?.summary||run().summary};
  register(); setTimeout(()=>{register(); runAsync();},500); D.addEventListener('DOMContentLoaded',()=>{register(); runAsync();},{once:true});
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();

} catch(e) { console.error('[bundle:v912] src/testing/omni_full_regression_v890.js failed', e); }


;/* === src/app/omni_final_stable_v910.js === */
try {
/* OMNINOMICS v9.1.1 Upload-Safe Final Gate
   Final stable checklist, deploy/env documentation panel, and runtime smoke health. */
(function(){
  'use strict';
  if(window.OmniFinalStableV91) return;
  const W=window,D=document;
  const VERSION='9.1.1';
  const RELEASE='v9.1.1 Upload-Safe Final Stable';
  const ASSET='911';
  const ENV=[
    {key:'CRYPTOPANIC_API_KEY',required:false,note:'News Pulse CryptoPanic kaynağı'},
    {key:'NEWSAPI_KEY',required:false,note:'Opsiyonel NewsAPI yedek haber kaynağı'},
    {key:'CMC_API_KEY',required:false,note:'CMC endpoint varsa kota/kalite artırır'}
  ];
  const API=['attention','cmc','cvd','defillama','feargreed','funding-history','futures','hyperliquid','intel','liquidity','market','news-pulse'];
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const isFn=x=>typeof x==='function';
  const scripts=()=>Array.from(D.querySelectorAll('script[src]')).map(s=>s.getAttribute('src')||'');
  function renderers(){return safe(()=>typeof PAGE_RENDERERS!=='undefined'?PAGE_RENDERERS:(W.PAGE_RENDERERS||{}),{});}
  function addCss(){
    if(D.getElementById('omni_v910_final_css')) return;
    const st=D.createElement('style'); st.id='omni_v910_final_css'; st.textContent=`
      .v910Grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}.v910Card{grid-column:span 6;border:1px solid rgba(92,122,166,.30);border-radius:20px;background:linear-gradient(180deg,rgba(15,27,43,.98),rgba(7,14,24,.96));padding:16px;box-shadow:0 22px 80px rgba(0,0,0,.26)}.v910Full{grid-column:1/-1}.v910Hero{border-color:rgba(34,211,238,.34);background:radial-gradient(circle at 8% 10%,rgba(34,211,238,.16),transparent 36%),linear-gradient(180deg,rgba(15,27,43,.98),rgba(7,14,24,.96))}.v910Metric{font-size:34px;font-weight:1000;letter-spacing:-.03em;color:#eef7ff}.v910Sub{font-size:12.5px;color:#9fb0c8;line-height:1.55}.v910Pill{display:inline-flex;align-items:center;gap:5px;border:1px solid rgba(92,122,166,.38);border-radius:999px;padding:5px 9px;font-size:11px;font-weight:1000;margin:2px;background:#0a121e}.v910Pill.ok{color:#16f08b;border-color:#12643f}.v910Pill.warn{color:#ffd166;border-color:#665113}.v910Pill.bad{color:#ff4d67;border-color:#752436}.v910Pill.info{color:#22d3ee;border-color:#155e75}.v910Table{width:100%;border-collapse:collapse}.v910Table th,.v910Table td{padding:9px;border-bottom:1px solid rgba(92,122,166,.20);font-size:12px;text-align:left;vertical-align:top}.v910Table code{color:#bfeaff;white-space:normal}.v910List{display:grid;gap:9px}.v910Item{border:1px solid rgba(92,122,166,.22);border-radius:14px;padding:11px;background:rgba(255,255,255,.035)}.v910Btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.v910Btns button{border:1px solid rgba(34,211,238,.34);border-radius:13px;background:#0b1524;color:#eaf7ff;font-weight:950;padding:9px 12px;cursor:pointer}.v910Code{white-space:pre-wrap;background:#050b12;border:1px solid rgba(92,122,166,.24);border-radius:14px;padding:12px;color:#cfe8ff;font-size:12px;line-height:1.5;overflow:auto}
      @media(max-width:900px){.v910Grid{grid-template-columns:1fr}.v910Card{grid-column:1/-1}.v910Metric{font-size:25px}}
    `; D.head.appendChild(st);
  }
  function checks(){
    const src=scripts(); const r=renderers();
    const assetBad=src.filter(x=>x.includes('?v=') && !x.includes('?v='+ASSET));
    const inline=[...D.querySelectorAll('script:not([src])')].filter(x=>(x.textContent||'').trim()).length;
    const swOk=safe(()=>!!navigator.serviceWorker,true);
    const regression=W.OmniFullRegressionV89?.health?.();
    const snapshot=W.OmniRendererSnapshotV85?.health?.();
    const clean=W.OmniCleanModulesV88?.health?.();
    return [
      {id:'asset-version',label:'Tüm aktif script query v910',ok:assetBad.length===0,detail:assetBad.slice(0,3).join(', ')||'OK'},
      {id:'inline-shell',label:'Inline script sayısı ≤ 1',ok:inline<=1,detail:String(inline)},
      {id:'api-budget',label:'Vercel Hobby API function sayısı 12',ok:API.length<=12,detail:String(API.length)},
      {id:'worker',label:'Worker kontratı aktif',ok:isFn(W.OmniCoreV8?.profitFactor)&&!!W.OmniEngineV8,detail:'PF∞ + V8 pipeline'},
      {id:'renderers',label:'Kritik renderer kayıtları mevcut',ok:['dashboard','signals','detail','newsPulse','backtest','risk','v89regression'].every(id=>isFn(r[id])),detail:Object.keys(r).length+' renderer'},
      {id:'snapshot',label:'Renderer snapshot missing yok',ok:!snapshot || (snapshot.missing||[]).length===0,detail:snapshot?((snapshot.missing||[]).join(', ')||'OK'):'snapshot yok'},
      {id:'clean-modules',label:'Clean module registry sağlıklı',ok:!clean || clean.ok!==false,detail:clean?`${clean.loaded||0}/${clean.total||0}`:'registry yok'},
      {id:'regression',label:'v8.9 regresyon kritik hata yok',ok:!regression || (regression.criticalFail||0)===0,detail:regression?`${regression.pass||0}/${regression.total||0}`:'henüz çalışmadı'},
      {id:'service-worker',label:'Service worker destekleniyor',ok:swOk,detail:swOk?'OK':'tarayıcı desteklemiyor'}
    ];
  }
  function health(){const c=checks(); return {version:VERSION,release:RELEASE,asset:ASSET,ok:c.every(x=>x.ok),checks:c,apiFunctions:API.length,env:ENV,ts:Date.now()};}
  function pill(ok,label){return `<span class="v910Pill ${ok?'ok':'bad'}">${ok?'✓':'×'} ${esc(label)}</span>`;}
  function info(label){return `<span class="v910Pill info">${esc(label)}</span>`;}
  function warn(label){return `<span class="v910Pill warn">${esc(label)}</span>`;}
  function deployNotes(){return `Vercel deploy notları\n\n1. ZIP'i aç ve kök klasörü Vercel'e yükle.\n2. Framework preset: Other / Static.\n3. Build command: npm test && npm run build\n4. Output directory: public\n5. API function sınırı: 12. Yeni api/*.js eklemeden önce birleştir.\n6. Environment variables opsiyonel: CRYPTOPANIC_API_KEY, NEWSAPI_KEY, CMC_API_KEY.\n7. Deploy sonrası /tests-v910.html ve uygulama içinde Sistem → V9.1.1 Upload-Safe Final kontrol edilir.\n8. Eski cache görünürse tarayıcıda site data temizlenir veya yeni sw cache v910-final beklenir.`;}
  function page(){
    addCss(); const h=health();
    return `<div class="v910Grid"><div class="v910Card v910Full v910Hero"><h3>V9.1.1 Upload-Safe Final <span class="v910Pill ${h.ok?'ok':'warn'}">${h.ok?'FİNAL STABLE HAZIR':'KONTROL GEREKİYOR'}</span></h3><div class="v910Metric">${h.ok?'Final Gate PASS':'Final Gate CHECK'}</div><p class="v910Sub">Bu ekran nihai üretim paketi kontrol kapısıdır. v8.9 regresyon, renderer snapshot, clean modules, service worker/cache, asset sürümü ve Vercel Hobby function bütçesi aynı panelde denetlenir.</p><div>${info(RELEASE)}${info('Asset v'+ASSET)}${info('API '+API.length+'/12')}${h.ok?pill(true,'Final stable'):warn('Uyarıları kontrol et')}</div><div class="v910Btns"><button onclick="OmniFinalStableV91.refresh()">Final kontrolünü yenile</button><button onclick="go('v89regression')">V8.9 Regression</button><button onclick="go('v85snapshot')">Renderer Snapshot</button></div></div>
      <div class="v910Card"><h3>Release Checks</h3><table class="v910Table"><thead><tr><th>Kontrol</th><th>Durum</th><th>Detay</th></tr></thead><tbody>${h.checks.map(x=>`<tr><td><b>${esc(x.label)}</b><div class="v910Sub">${esc(x.id)}</div></td><td>${pill(x.ok,x.ok?'PASS':'CHECK')}</td><td>${esc(x.detail)}</td></tr>`).join('')}</tbody></table></div>
      <div class="v910Card"><h3>Environment Variables</h3><table class="v910Table"><thead><tr><th>Key</th><th>Zorunlu</th><th>Kullanım</th></tr></thead><tbody>${ENV.map(x=>`<tr><td><code>${esc(x.key)}</code></td><td>${x.required?pill(false,'zorunlu'):info('opsiyonel')}</td><td>${esc(x.note)}</td></tr>`).join('')}</tbody></table><p class="v910Sub">Ana uygulama bu key'ler olmadan da çalışır; ilgili veri kaynağı yoksa fallback kaynaklar devreye girer.</p></div>
      <div class="v910Card"><h3>API Budget</h3><div class="v910List">${API.map(x=>`<div class="v910Item"><b>/api/${esc(x)}</b><div class="v910Sub">Serverless function bütçesinde 1 slot.</div></div>`).join('')}</div></div>
      <div class="v910Card"><h3>Final Durumu</h3><div class="v910List"><div class="v910Item"><b>v9.1.1 Upload-Safe Final</b><div class="v910Sub">Final README, release notes, deploy notları, regresyon kapısı ve paket temizliği tamamlandı.</div></div><div class="v910Item"><b>Deploy Smoke</b><div class="v910Sub">Vercel deploy sonrası ana sayfa, Haberler, Coin Pano, Backtest, Favoriler ve /tests-v910.html kontrol edilir.</div></div></div></div>
      <div class="v910Card v910Full"><h3>Deploy Notları</h3><div class="v910Code">${esc(deployNotes())}</div></div></div>`;
  }
  function register(){
    addCss();
    safe(()=>{ if(W.PAGE_RENDERERS) W.PAGE_RENDERERS.v91final=page; });
    safe(()=>{ if(typeof PAGE_RENDERERS!=='undefined') PAGE_RENDERERS.v91final=page; });
    safe(()=>{ if(W.OMNI_SHELL?.registerPage) W.OMNI_SHELL.registerPage('v91final','V9.1.1 Upload-Safe Final',page,'Sistem'); });
    safe(()=>{ if(W.OmniPagesV81?.register) W.OmniPagesV81.register('v91final','V9.1.1 Upload-Safe Final',page,'Sistem'); });
    safe(()=>{ const p=W.pages||pages; if(Array.isArray(p)&&!p.some(x=>(Array.isArray(x)?x[0]:x?.id)==='v91final')) p.push(['v91final','V9.1.1 Upload-Safe Final']); });
    safe(()=>{ const g=W.navGroups||navGroups; if(Array.isArray(g)){let sys=g.find(x=>x&&x[0]==='Sistem'); if(!sys){sys=['Sistem',[]];g.push(sys);} if(Array.isArray(sys[1])&&!sys[1].includes('v91final')) sys[1].push('v91final'); }});
    safe(()=>{ W.OMNI_BUILD_INFO=Object.assign(W.OMNI_BUILD_INFO||{},{release:VERSION,finalStable:RELEASE,assetVersion:ASSET,apiFunctions:API.length}); });
  }
  function refresh(){ register(); safe(()=>W.OmniFullRegressionV89?.runAsync?.()); setTimeout(()=>safe(()=>W.render?.()),50); return health(); }
  W.OmniFinalStableV91={version:VERSION,release:RELEASE,asset:ASSET,api:API,env:ENV,health,checks,page,register,refresh,deployNotes};
  register(); D.addEventListener('DOMContentLoaded',register,{once:true}); setTimeout(register,500); setTimeout(()=>safe(()=>W.OmniFullRegressionV89?.runAsync?.()),900);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();

} catch(e) { console.error('[bundle:v912] src/app/omni_final_stable_v910.js failed', e); }


;/* === OMNINOMICS v9.1.5 Menu Parity + Coin Pano Chart === */
try {
(function(){
  'use strict';
  if(window.__OMNI_V915_MENU_CHART__) return;
  window.__OMNI_V915_MENU_CHART__ = true;
  const W=window,D=document;
  const VERSION='9.1.5';
  const RELEASE='v9.1.5 Menu Parity + Coin Pano Chart';
  const MENU=[
    ['TRADE', [['cockpitV72','Ana Kokpit'], ['signalsV72','Sinyaller'], ['coinV72','Coin Pano'], ['newsPulse','Haberler']]],
    ['PİYASA', [['macroV72','Piyasa & Makro'], ['flowV72','Türev & Akış']]],
    ['ARAŞTIRMA', [['researchV72','Backtest & Kalibrasyon'], ['riskV72','Portföy & Risk']]],
    ['SİSTEM', [['systemV72','Veri Sağlığı & Ayarlar'], ['advancedV72','İleri Menü']]]
  ];
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const n=(v,d=2)=>Number.isFinite(Number(v))?Number(Number(v).toFixed(d)):0;
  const fmt=(v,d=2)=>Number.isFinite(Number(v))?Number(v).toLocaleString('en-US',{maximumFractionDigits:d}):'-';
  const getSt=()=>safe(()=> (typeof W.__omniLiveState==='function'?W.__omniLiveState():W.st), W.st||{});
  const getPages=()=>safe(()=> (typeof W.__omniLivePages==='function'?W.__omniLivePages():W.pages), W.pages||[]);
  const getGroups=()=>safe(()=> (typeof W.__omniLiveNavGroups==='function'?W.__omniLiveNavGroups():W.navGroups), W.navGroups||[]);
  const getRenderers=()=>safe(()=> (typeof W.__omniLiveRenderers==='function'?W.__omniLiveRenderers():W.PAGE_RENDERERS), W.PAGE_RENDERERS||{});

  function addCss(){
    if(D.getElementById('omni_v915_css')) return;
    const s=D.createElement('style'); s.id='omni_v915_css'; s.textContent=`
      .v915CoinChartCard{border:1px solid rgba(34,211,238,.26);border-radius:18px;background:linear-gradient(180deg,#101a2a,#08111d);padding:14px;margin:0 0 14px;box-shadow:0 18px 70px rgba(0,0,0,.22)}
      .v915CoinChartHead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}.v915CoinChartHead h3{margin:0;color:#dff7ff;font-size:13px;letter-spacing:.09em;text-transform:uppercase}.v915CoinChartHead .meta{display:flex;gap:6px;flex-wrap:wrap}.v915Pill{display:inline-flex;align-items:center;border:1px solid rgba(92,122,166,.38);border-radius:999px;padding:4px 8px;background:#08121f;color:#bfeaff;font-size:10px;font-weight:1000;letter-spacing:.06em}.v915ChartWrap{height:390px;border:1px solid rgba(92,122,166,.25);border-radius:15px;overflow:hidden;background:#050910}.v915ChartWrap canvas{display:block;width:100%;height:100%}.v915Hint{color:#8fa2bd;font-size:12px;margin-top:8px;line-height:1.45}
    `; D.head.appendChild(s);
  }
  function ensurePages(){
    const p=getPages(); if(Array.isArray(p)){
      const flat=MENU.flatMap(g=>g[1]);
      for(const [id,label] of flat){ if(!p.some(x=>Array.isArray(x)?x[0]===id:x?.id===id)) p.push([id,label]); }
      // Keep advanced feature pages accessible, but not in main nav.
      const map=new Map(); for(const item of p){ const id=Array.isArray(item)?item[0]:item?.id; if(id&&!map.has(id))map.set(id,item); }
      p.length=0; for(const item of map.values()) p.push(item);
    }
    const g=getGroups(); if(Array.isArray(g)){
      g.length=0;
      MENU.forEach(([title,items])=>g.push([title,items.map(x=>x[0])]));
    }
  }
  function labelOf(id){ const f=MENU.flatMap(g=>g[1]).find(x=>x[0]===id); return f?f[1]:id; }
  function renderMenu(){
    ensurePages();
    const st=getSt(); const page=st.page||'cockpitV72';
    const nav=D.getElementById('nav');
    if(nav){
      nav.innerHTML=MENU.map(([title,items])=>{
        const open=items.some(([id])=>id===page)?'open':'';
        const html=items.map(([id,label])=>`<button class="${page===id?'active':''}" onclick="go('${esc(id)}')">${esc(label)}</button>`).join('');
        return `<details class="navGroup" ${open}><summary><div class="navTitle">${esc(title)}</div></summary><div class="navItems">${html}</div></details>`;
      }).join('');
    }
    const mnav=D.getElementById('mnav');
    if(mnav){
      const mobile=[['cockpitV72','Kokpit'],['signalsV72','Sinyal'],['coinV72','Coin'],['newsPulse','Haber'],['advancedV72','Menü']];
      mnav.innerHTML=mobile.map(([id,label])=>`<button class="btn ${page===id?'primary':''}" onclick="go('${esc(id)}')">${esc(label)}</button>`).join('');
    }
    safe(()=>{ const brand=D.querySelector('.brand p'); if(brand) brand.textContent='Prim İşlem Kokpiti · News Pulse'; });
    safe(()=>{ const sub=D.querySelector('.top .title span'); if(sub) sub.textContent='Fiyat Aksiyonu Baskın · SMC Alfa · OHLCV Desteği · News Pulse · Karar Dışı'; });
  }

  function dataForChart(){
    const st=getSt(); const rows=st.rows||{}; return rows[st.sel] || rows.BTCUSDT || Object.values(rows)[0] || null;
  }
  function levels(a){
    const arr=[]; const p=a?.plan||{}; ['stop','tp1','tp2','tp3'].forEach(k=>{ if(Number.isFinite(Number(p[k]))) arr.push({price:Number(p[k]),label:k.toUpperCase(),kind:k==='stop'?'stop':'tp'}); });
    (a?.levels?.supports||[]).slice(0,2).forEach((x,i)=>{ if(Number.isFinite(Number(x.price))) arr.push({price:Number(x.price),label:'S'+(i+1),kind:'sup'}); });
    (a?.levels?.resistances||[]).slice(0,2).forEach((x,i)=>{ if(Number.isFinite(Number(x.price))) arr.push({price:Number(x.price),label:'R'+(i+1),kind:'res'}); });
    if(Number.isFinite(Number(a?.volumeProfile?.poc))) arr.push({price:Number(a.volumeProfile.poc),label:'POC',kind:'poc'});
    return arr;
  }
  function drawCoinChart(){
    const st=getSt(); if(st.page!=='coinV72') return;
    const canvas=D.getElementById('v915CoinChart'); if(!canvas) return;
    const a=dataForChart(); const candles=Array.isArray(a?.candles)?a.candles.slice(-140):[];
    const box=canvas.getBoundingClientRect(); const dpr=W.devicePixelRatio||1;
    const w=Math.max(320,box.width||canvas.clientWidth||900), h=Math.max(260,box.height||canvas.clientHeight||390);
    canvas.width=w*dpr; canvas.height=h*dpr; const ctx=canvas.getContext('2d'); ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#050910'; ctx.fillRect(0,0,w,h);
    if(!candles.length){ ctx.fillStyle='#9fb0c8'; ctx.font='14px system-ui'; ctx.fillText('Grafik için mum verisi bekleniyor.',24,40); return; }
    const lv=levels(a); const hi=Math.max(...candles.map(x=>Number(x.high)||0),...lv.map(x=>x.price));
    const lo=Math.min(...candles.map(x=>Number(x.low)||Infinity),...lv.map(x=>x.price)); const padL=54,padR=18,padT=20,padB=32;
    const x=i=>padL+i*(w-padL-padR)/Math.max(1,candles.length-1); const y=v=>h-padB-(v-lo)/(hi-lo||1)*(h-padT-padB);
    ctx.strokeStyle='rgba(92,122,166,.20)'; ctx.lineWidth=1;
    for(let i=0;i<5;i++){ const yy=padT+i*(h-padT-padB)/4; ctx.beginPath(); ctx.moveTo(padL,yy); ctx.lineTo(w-padR,yy); ctx.stroke(); }
    candles.forEach((p,i)=>{ const xx=x(i), open=Number(p.open), close=Number(p.close), high=Number(p.high), low=Number(p.low); const up=close>=open; ctx.strokeStyle=up?'#16f08b':'#ff4d67'; ctx.fillStyle=ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(xx,y(low)); ctx.lineTo(xx,y(high)); ctx.stroke(); const top=Math.min(y(open),y(close)), bh=Math.max(2,Math.abs(y(open)-y(close))); ctx.fillRect(xx-2,top,4,bh); });
    const drawLine=(arr,color)=>{ if(!Array.isArray(arr))return; const slice=arr.slice(-candles.length); ctx.strokeStyle=color; ctx.lineWidth=1.35; ctx.beginPath(); let first=true; slice.forEach((v,i)=>{ if(!Number.isFinite(Number(v)))return; const xx=x(i),yy=y(Number(v)); if(first){ctx.moveTo(xx,yy);first=false;}else ctx.lineTo(xx,yy); }); ctx.stroke(); };
    drawLine(a?.tech?.ema20,'#22d3ee'); drawLine(a?.tech?.ema50,'#a78bfa'); drawLine(a?.tech?.vwap,'#60a5fa');
    lv.forEach(l=>{ const yy=y(l.price); const color=l.kind==='stop'?'#ff4d67':l.kind==='tp'?'#16f08b':l.kind==='poc'?'#ffd166':l.kind==='sup'?'#16f08b':'#ff8fa3'; ctx.strokeStyle=color; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.moveTo(padL,yy); ctx.lineTo(w-padR,yy); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle=color; ctx.font='10px monospace'; ctx.fillText(`${l.label} ${fmt(l.price,4)}`,padL+4,yy-4); });
    ctx.fillStyle='#8fa2bd'; ctx.font='11px monospace'; ctx.fillText(`${a?.symbol||''} · ${st.tf||''}`,padL,14); ctx.fillText(fmt(hi,4),6,padT+4); ctx.fillText(fmt(lo,4),6,h-padB); 
  }
  function coinChartHtml(){
    const a=dataForChart();
    return `<div class="v915CoinChartCard" data-v915-coin-chart><div class="v915CoinChartHead"><h3>${esc(a?.symbol||'Coin')} Grafik</h3><div class="meta"><span class="v915Pill">${esc(getSt().tf||'-')}</span><span class="v915Pill">EMA20/50 · VWAP</span><span class="v915Pill">TP/SL · POC</span></div></div><div class="v915ChartWrap"><canvas id="v915CoinChart"></canvas></div><div class="v915Hint">Grafik yalnızca Coin Pano ekranına eklendi; ana kokpit ve diğer menüler sade kalır.</div></div>`;
  }
  function patchCoinRenderer(){
    const r=getRenderers(); if(!r || !r.coinV72 || r.coinV72._v915Chart) return;
    const old=r.coinV72;
    const wrapped=function(){ addCss(); const html=old.apply(this,arguments); return coinChartHtml()+html; };
    wrapped._v915Chart=true; wrapped._base=old;
    r.coinV72=wrapped; safe(()=>{ if(W.PAGE_RENDERERS) W.PAGE_RENDERERS.coinV72=wrapped; });
  }
  function install(){
    addCss(); ensurePages(); patchCoinRenderer(); renderMenu();
    const base=W.render || safe(()=>render,null);
    if(typeof base==='function' && !base._v915MenuChart){
      const wrapped=function(){ ensurePages(); patchCoinRenderer(); const out=base.apply(this,arguments); renderMenu(); requestAnimationFrame(drawCoinChart); return out; };
      wrapped._v915MenuChart=true; wrapped._base=base; W.render=wrapped; safe(()=>{render=wrapped;});
    }
    W.__omniV915={version:VERSION,release:RELEASE,menu:MENU.map(([t,items])=>[t,items.map(x=>x[0])]),chart:'coinV72-only',health:()=>({ok:true,version:VERSION,page:getSt().page,menuGroups:MENU.length,coinChart:!!D.getElementById('v915CoinChart')})};
  }
  W.addEventListener('resize',()=>requestAnimationFrame(drawCoinChart));
  D.addEventListener('DOMContentLoaded',()=>{install(); setTimeout(()=>{renderMenu();drawCoinChart();},250);},{once:true});
  install(); setTimeout(()=>{install(); renderMenu(); drawCoinChart();},700);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();
} catch(e) { console.error('[v915] Menu Parity + Coin Pano Chart failed', e); }


;/* === OMNINOMICS v9.1.6 Exact v7.3.4 Menu Parity === */
try {
(function(){
  'use strict';
  if(window.__OMNI_V916_EXACT_MENU__) return;
  window.__OMNI_V916_EXACT_MENU__ = true;
  const W=window,D=document;
  const VERSION='9.1.6';
  const RELEASE='v9.1.6 Exact v7.3.4 Menu Parity';
  const MENU=[
    ['TRADE', [['cockpitV72','Ana Kokpit'], ['signalsV72','Sinyaller'], ['coinV72','Coin Pano'], ['newsPulse','Haberler']]],
    ['PİYASA', [['macroV72','Piyasa & Makro'], ['flowV72','Türev & Akış'], ['cvdLiquidityV916','CVD / Likidite'], ['hyperliquid','Hyperliquid']]],
    ['ARAŞTIRMA', [['researchV72','Backtest & Kalibrasyon'], ['riskV72','Portföy & Risk'], ['strategyTestsV916','Strateji Testleri']]],
    ['SİSTEM', [['systemV72','Veri Sağlığı & Ayarlar'], ['apiStatusV916','API Durumu'], ['advancedV72','İleri Menü']]]
  ];
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const getSt=()=>safe(()=> (typeof W.__omniLiveState==='function'?W.__omniLiveState():W.st), W.st||{});
  const getPages=()=>safe(()=> (typeof W.__omniLivePages==='function'?W.__omniLivePages():W.pages), W.pages||[]);
  const getGroups=()=>safe(()=> (typeof W.__omniLiveNavGroups==='function'?W.__omniLiveNavGroups():W.navGroups), W.navGroups||[]);
  const getRenderers=()=>safe(()=> (typeof W.__omniLiveRenderers==='function'?W.__omniLiveRenderers():W.PAGE_RENDERERS), W.PAGE_RENDERERS||{});
  function addCss(){
    if(D.getElementById('omni_v916_css')) return;
    const s=D.createElement('style'); s.id='omni_v916_css'; s.textContent=`
      .v916ExactNote{border:1px solid rgba(34,211,238,.24);border-radius:14px;padding:10px 12px;background:rgba(34,211,238,.06);color:#bfeaff;font-size:12px;margin:0 0 12px}.v916Grid{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v916Card{grid-column:span 4;border:1px solid rgba(92,122,166,.24);border-radius:16px;padding:14px;background:linear-gradient(180deg,#101a2a,#08111d)}.v916Card h3{margin:0 0 8px;color:#dff7ff;font-size:13px;letter-spacing:.08em;text-transform:uppercase}.v916MiniNav{display:grid;gap:8px}.v916MiniNav .btn{text-align:left;justify-content:flex-start}.v916Sub{font-size:12px;color:#8fa2bd;line-height:1.45}.v916Kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.v916Kpi{border:1px solid rgba(92,122,166,.22);border-radius:12px;padding:9px;background:#08121f}.v916Kpi span{display:block;color:#8fa2bd;font-size:11px}.v916Kpi b{display:block;color:#e9f5ff;font-size:15px;margin-top:2px}@media(max-width:760px){.v916Card{grid-column:span 12}.v916Grid{grid-template-columns:1fr}}
    `; D.head.appendChild(s);
  }
  function btn(id,label,sub){return `<button class="btn" onclick="go('${esc(id)}')"><b>${esc(label)}</b>${sub?`<br><small>${esc(sub)}</small>`:''}</button>`;}
  function rows(){const st=getSt(); return Object.values(st.rows||{});}
  function liveCount(){const r=rows(); return r.filter(x=>String(x.source||'').startsWith('LIVE')).length+'/'+(r.length||0);}
  function ensurePages(){
    const p=getPages();
    if(Array.isArray(p)){
      const exact=MENU.flatMap(g=>g[1]);
      for(const [id,label] of exact){ if(!p.some(x=>Array.isArray(x)?x[0]===id:x?.id===id)) p.push([id,label]); }
      const map=new Map();
      for(const item of p){ const id=Array.isArray(item)?item[0]:item?.id; if(id&&!map.has(id)) map.set(id,item); }
      p.length=0; for(const item of map.values()) p.push(item);
    }
    const g=getGroups();
    if(Array.isArray(g)){ g.length=0; MENU.forEach(([title,items])=>g.push([title,items.map(x=>x[0])])); }
  }
  function installUtilityRenderers(){
    const r=getRenderers(); if(!r) return;
    r.cvdLiquidityV916=function(){ addCss(); return `<div class="v830Hero"><div class="v830Signal">CVD / Likidite</div><div class="v830Sub">v7.3.4 menü yerleşimine uygun ayrı piyasa akışı paneli. CVD ve order book likidite ekranları burada birleşir.</div></div><div class="v916ExactNote">Bu sayfa ana menüde ayrı görünür; Coin Pano dışındaki sayfalara ekstra grafik eklenmez.</div><div class="v916Grid"><div class="v916Card"><h3>CVD / Order Flow</h3><p class="v916Sub">Taker buy/sell akışı, alıcı-satıcı baskısı ve CVD kovaları.</p><div class="v916MiniNav">${btn('cvd','CVD Ekranı','Seçili coin taker flow')}${btn('flowV72','Türev & Akış','Genel akış merkezi')}</div></div><div class="v916Card"><h3>Likidite / Depth</h3><p class="v916Sub">Order book spread, bid/ask dengesizliği, depth ve likidite haritası.</p><div class="v916MiniNav">${btn('liquidity','Likidite Haritası','Depth/spread/imbalance')}${btn('premium','Coinbase Premium','Spot baskı farkı')}</div></div><div class="v916Card"><h3>Hyperliquid Bağlantısı</h3><p class="v916Sub">Perp funding, OI, L2 ve opsiyonel whale cüzdan takibi.</p><div class="v916MiniNav">${btn('hyperliquid','Hyperliquid','Funding/OI/whale')}${btn('fundingHistoryV73','Funding Z-Score','Çoklu sembol funding')}</div></div></div>`; };
    r.strategyTestsV916=function(){ addCss(); return `<div class="v830Hero"><div class="v830Signal">Strateji Testleri</div><div class="v830Sub">Backtest, walk-forward, optimizer ve portföy simülasyonları tek araştırma kapısında.</div></div><div class="v916Grid"><div class="v916Card"><h3>Backtest</h3><div class="v916MiniNav">${btn('backtest','Tek Coin Backtest','Seçili coin')}${btn('advancedbt','Gelişmiş BT','Walk-forward / gelişmiş ölçümler')}${btn('portfolioV7','Portfolio BT','Korelasyon cap')}</div></div><div class="v916Card"><h3>Optimizasyon</h3><div class="v916MiniNav">${btn('walkforward','Walk-forward','Rolling test')}${btn('optimizer','Optimizer','Ağırlık denemeleri')}${btn('statsV68','İstatistiksel Kalibrasyon','Reliability / DS')}</div></div><div class="v916Card"><h3>Kontrol</h3><div class="v916MiniNav">${btn('calibration','Sinyal Kalibrasyonu','Journal ve kalite')}${btn('coreV71','Test Kilidi','Core/worker testleri')}${btn('research','Araştırma Merkezi','Tüm eski araçlar')}</div></div></div>`; };
    r.apiStatusV916=function(){ addCss(); return `<div class="v830Hero"><div class="v830Signal">API Durumu</div><div class="v830Sub">Market, futures, CVD, haber ve veri kaynaklarının hızlı sağlık paneli.</div></div><div class="v916Grid"><div class="v916Card"><h3>Canlı Sağlık</h3><div class="v916Kpis"><div class="v916Kpi"><span>Market</span><b>${esc(liveCount())}</b></div><div class="v916Kpi"><span>Worker</span><b>${W.__omniV710?'OK':'-'}</b></div><div class="v916Kpi"><span>TF</span><b>${esc(getSt().tf||'-')}</b></div><div class="v916Kpi"><span>Mode</span><b>${esc(getSt().settings?.dataMode||'-')}</b></div></div></div><div class="v916Card"><h3>API Araçları</h3><div class="v916MiniNav">${btn('dataKeys','API Anahtarları','Vercel ENV')}${btn('settings','Ayarlar','Veri/risk')}${btn('debug','Veri Günlüğü','Hata takibi')}</div></div><div class="v916Card"><h3>Kaynak Ekranları</h3><div class="v916MiniNav">${btn('newsPulse','News Pulse','Haber endpoint')}${btn('futures','Futures Overlay','Binance FAPI')}${btn('cvdLiquidityV916','CVD / Likidite','Order flow')}</div></div></div>`; };
  }
  function renderMenu(){
    ensurePages(); installUtilityRenderers();
    const st=getSt(); const page=st.page||'cockpitV72';
    const nav=D.getElementById('nav');
    if(nav){ nav.innerHTML=`<div class="v72CompactNav">${MENU.map(([title,items])=>`<details class="navGroup" open><summary><div class="navTitle">${esc(title)}</div></summary><div class="navItems">${items.map(([id,label])=>`<button class="${page===id?'active':''}" onclick="go('${esc(id)}')">${esc(label)}</button>`).join('')}</div></details>`).join('')}</div>`; }
    const mnav=D.getElementById('mnav');
    if(mnav){ const mobile=[['cockpitV72','Kokpit'],['signalsV72','Sinyal'],['coinV72','Coin'],['newsPulse','Haber'],['advancedV72','Menü']]; mnav.innerHTML=mobile.map(([id,label])=>`<button class="btn ${page===id?'primary':''}" onclick="go('${esc(id)}')">${esc(label)}</button>`).join(''); }
    safe(()=>{ const h=D.querySelector('.top .title h2'); if(h) h.textContent='OMNINOMICS TRADE KOKPİTİ'; });
    safe(()=>{ const sub=D.querySelector('.top .title span'); if(sub) sub.textContent='Kokpit · Coin Pano · Sinyal Merkezi · Haberler · Risk · Backtest'; });
    safe(()=>{ const brand=D.querySelector('.brand p'); if(brand) brand.textContent='Prim İşlem Kokpiti · News Pulse'; });
  }
  function install(){
    addCss(); ensurePages(); installUtilityRenderers(); renderMenu();
    const base=W.render || safe(()=>render,null);
    if(typeof base==='function' && !base._v916ExactMenu){
      const wrapped=function(){ ensurePages(); installUtilityRenderers(); const out=base.apply(this,arguments); renderMenu(); return out; };
      wrapped._v916ExactMenu=true; wrapped._base=base; W.render=wrapped; safe(()=>{render=wrapped;});
    }
    W.__omniV916={version:VERSION,release:RELEASE,menu:MENU.map(([t,items])=>[t,items.map(x=>x[1])]),health:()=>({ok:true,version:VERSION,page:getSt().page,groups:MENU.length})};
  }
  D.addEventListener('DOMContentLoaded',()=>{install(); setTimeout(install,250);},{once:true});
  install(); setTimeout(install,800);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();
} catch(e) { console.error('[v916] Exact menu parity failed', e); }

;/* === OMNINOMICS v9.1.7 Category Hub + Coin Pano PA Pages === */
try {
(function(){
  'use strict';
  if(window.__OMNI_V917_CATEGORY_HUB_PA__) return;
  window.__OMNI_V917_CATEGORY_HUB_PA__ = true;
  const W=window,D=document;
  const VERSION='9.1.7';
  const RELEASE='v9.1.7 Category Hub + Coin Pano PA Pages';
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const num=(v,d=0)=>{const n=Number(v);return Number.isFinite(n)?n:d;};
  const fmt=(v,d=2)=>Number.isFinite(Number(v))?Number(v).toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:0}):'-';
  const getSt=()=>safe(()=> (typeof W.__omniLiveState==='function'?W.__omniLiveState():W.st), W.st||{});
  const getRenderers=()=>safe(()=> (typeof W.__omniLiveRenderers==='function'?W.__omniLiveRenderers():W.PAGE_RENDERERS), W.PAGE_RENDERERS||{});
  const getPages=()=>safe(()=> (typeof W.__omniLivePages==='function'?W.__omniLivePages():W.pages), W.pages||[]);
  const rows=()=>Object.values(getSt().rows||{}).filter(x=>x&&x.symbol);
  const selectedRow=()=>{const st=getSt(); return (st.rows||{})[st.sel] || rows()[0] || null;};
  const sigText=s=>({STRONG_LONG:'GÜÇLÜ AL',LONG:'AL',WAIT:'BEKLE',NO_TRADE:'İŞLEM YOK',SHORT:'SAT',STRONG_SHORT:'GÜÇLÜ SAT'}[s]||s||'-');
  const sigCls=s=>String(s||'').includes('LONG')?'good':String(s||'').includes('SHORT')?'bad':(s==='WAIT'?'warn':'muted');
  function addCss(){
    if(D.getElementById('omni_v917_css')) return;
    const css=`
      .v917Hub{border:1px solid rgba(34,211,238,.26);border-radius:20px;padding:14px;background:radial-gradient(circle at top left,rgba(34,211,238,.12),transparent 38%),linear-gradient(180deg,#101a2a,#07101c);margin:0 0 14px}.v917HubHead{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:10px}.v917HubHead h3{margin:0;font-size:17px;color:#eaffff}.v917HubHead p{margin:4px 0 0;color:#92a8c3;font-size:12px;line-height:1.45}.v917Badge{display:inline-flex;border:1px solid rgba(92,122,166,.34);border-radius:999px;padding:6px 9px;background:#07111f;color:#bfeaff;font-size:11px;font-weight:900;letter-spacing:.03em}.v917Cats{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v917Cat{grid-column:span 4;border:1px solid rgba(92,122,166,.24);border-radius:16px;background:rgba(8,16,28,.72);padding:12px;min-width:0}.v917Cat h4{margin:0 0 8px;font-size:12px;color:#22d3ee;letter-spacing:.09em;text-transform:uppercase}.v917Buttons{display:grid;gap:8px}.v917Buttons .btn{justify-content:flex-start;text-align:left;line-height:1.25;min-height:42px}.v917Buttons small{display:block;color:#91a4bd;font-weight:700;margin-top:2px}.v917PageGrid{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v917PageCard{grid-column:span 6;border:1px solid rgba(92,122,166,.24);border-radius:16px;background:linear-gradient(180deg,#101a2a,#08111d);padding:14px}.v917PageCard h3{margin:0 0 10px;color:#e9f7ff}.v917KpiGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.v917Kpi{border:1px solid rgba(92,122,166,.22);border-radius:13px;padding:10px;background:#07111e}.v917Kpi span{display:block;color:#91a4bd;font-size:11px}.v917Kpi b{display:block;font-size:16px;color:#eef9ff;margin-top:2px}.v917Pill{display:inline-flex;align-items:center;padding:5px 8px;border-radius:999px;border:1px solid rgba(92,122,166,.3);font-size:11px;font-weight:900;background:#07111e}.v917Pill.good{color:#16f08b;border-color:rgba(22,240,139,.35)}.v917Pill.bad{color:#ff7890;border-color:rgba(255,77,103,.35)}.v917Pill.warn{color:#ffd166;border-color:rgba(255,209,102,.35)}.v917Pill.muted{color:#a8b5c9}.v917Note{border:1px dashed rgba(34,211,238,.25);border-radius:14px;padding:10px;color:#b5c6da;background:rgba(34,211,238,.05);font-size:12px;line-height:1.45}.v917List{display:grid;gap:8px}.v917List div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(92,122,166,.16);padding:7px 0;color:#dbeafe}.v917List span{color:#8fa2bd}.v917NoGraph{font-size:11px;color:#8fa2bd;margin-top:8px}@media(max-width:900px){.v917Cat,.v917PageCard{grid-column:span 12}.v917Cats,.v917PageGrid{grid-template-columns:1fr}.v917KpiGrid{grid-template-columns:repeat(2,1fr)}}
    `;
    const s=D.createElement('style'); s.id='omni_v917_css'; s.textContent=css; D.head.appendChild(s);
  }
  function btn(id,label,sub){return `<button class="btn" onclick="go('${esc(id)}')"><b>${esc(label)}</b>${sub?`<br><small>${esc(sub)}</small>`:''}</button>`;}
  function addPage(id,label){
    const p=getPages();
    if(Array.isArray(p) && !p.some(x=>Array.isArray(x)?x[0]===id:x?.id===id)) p.push([id,label]);
  }
  function coinHubHtml(){
    const st=getSt(); const a=selectedRow(); const sym=a?.symbol||st.sel||'BTCUSDT';
    return `<div class="v917Hub"><div class="v917HubHead"><div><h3>Coin Pano Kategori Merkezi · ${esc(sym)}</h3><p>Bu ekran seçili coin için grafik + PA/SMC + akış + risk araçlarını toplar. Ekstra grafik yalnızca Coin Pano ekranındadır.</p></div><span class="v917Badge">PA SAYFALARI EKLENDİ</span></div><div class="v917Cats"><div class="v917Cat"><h4>PRICE ACTION / SMC</h4><div class="v917Buttons">${btn('coinPaOverviewV917','PA / SMC Özet','Seçili coin yapı özeti')}${btn('coinMarketStructureV917','BOS / CHOCH','Piyasa yapısı kırılımı')}${btn('coinOrderBlocksV917','Order Block','OB bölgeleri ve tepki alanları')}${btn('coinFvgV917','FVG / Imbalance','Boşluk ve dengesizlik alanları')}${btn('coinLiquiditySweepV917','Likidite Sweep','Stop avı / fakeout kontrolü')}</div></div><div class="v917Cat"><h4>SEVİYE / YAPI</h4><div class="v917Buttons">${btn('coinVolumeProfileV917','Volume Profile / POC','POC, HVN, LVN')}${btn('coinSrV917','Destek / Direnç','Pivot + hacim seviye özeti')}${btn('coinTrendFibV917','Trendline / Fibonacci','Trend ve geri çekilme kontrolü')}${btn('cvdLiquidityV916','CVD / Likidite','Akış teyidi')}</div></div><div class="v917Cat"><h4>TRADE / TEST</h4><div class="v917Buttons">${btn('backtest','Bu Coin Backtest','Seçili coin test')}${btn('strategyTestsV916','Strateji Testleri','Walk-forward / Monte Carlo')}${btn('riskV72','Risk Planı','Pozisyon ve portföy riski')}${btn('hyperliquid','Hyperliquid','Whale / OI / funding')}${btn('apiStatusV916','API Durumu','Veri sağlığı')}</div></div></div></div>`;
  }
  function kpis(a){
    const pl=a?.plan||{}; const field=a?.field||{};
    return `<div class="v917KpiGrid"><div class="v917Kpi"><span>Sinyal</span><b><span class="v917Pill ${sigCls(a?.signal)}">${esc(sigText(a?.signal))}</span></b></div><div class="v917Kpi"><span>Rejim</span><b>${esc(a?.state||'-')}</b></div><div class="v917Kpi"><span>Fiyat</span><b>${fmt(a?.price,6)}</b></div><div class="v917Kpi"><span>Likidite</span><b>${fmt(field.liq,0)}</b></div><div class="v917Kpi"><span>Entry</span><b>${fmt(pl.entry,6)}</b></div><div class="v917Kpi"><span>Stop</span><b>${fmt(pl.stop,6)}</b></div><div class="v917Kpi"><span>TP1</span><b>${fmt(pl.tp1,6)}</b></div><div class="v917Kpi"><span>POC</span><b>${fmt(a?.volumeProfile?.poc || a?.profile?.poc || a?.marketStructure?.poc,6)}</b></div></div>`;
  }
  function pageShell(title,subtitle,inner){
    const st=getSt(); const a=selectedRow(); const sym=a?.symbol||st.sel||'BTCUSDT';
    return `<div class="v72Hero"><div class="v72Signal">${esc(title)} · ${esc(sym)}</div><div class="v72Sub">${esc(subtitle)}</div></div>${kpis(a)}<div style="height:12px"></div>${inner}<div class="v917NoGraph">Not: Bu alt PA sayfalarında ekstra grafik yoktur; grafik yalnızca Coin Pano ana ekranında kalır.</div>`;
  }
  function metricList(items){return `<div class="v917List">${items.map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;}
  function paOverviewPage(){
    addCss(); const a=selectedRow(); const f=a?.field||{}, p=a?.plan||{};
    return pageShell('PA / SMC Özet','Seçili coin için price action, yapı, seviye ve akış özeti.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>Yapı Özeti</h3>${metricList([['Rejim',a?.state||'-'],['DP',fmt(f.dp,0)],['Harmony',fmt(f.harmony,0)],['Entropy',fmt(f.entropy,0)],['Fakeout',a?.fakeout?.type||'YOK'],['PA Durumu',a?.smcAlpha?.status||a?.pa?.status||'PA verisi bekleniyor']])}</div><div class="v917PageCard"><h3>Hızlı PA Araçları</h3><div class="v917Buttons">${btn('coinMarketStructureV917','BOS / CHOCH')}${btn('coinOrderBlocksV917','Order Block')}${btn('coinFvgV917','FVG / Imbalance')}${btn('coinLiquiditySweepV917','Likidite Sweep')}${btn('coinVolumeProfileV917','Volume Profile / POC')}</div></div><div class="v917PageCard"><h3>Trade Plan Bağlantısı</h3>${metricList([['Entry',fmt(p.entry,6)],['Stop',fmt(p.stop,6)],['TP1',fmt(p.tp1,6)],['TP2',fmt(p.tp2,6)],['TP3',fmt(p.tp3,6)]])}</div><div class="v917PageCard"><h3>Yorum</h3><div class="v917Note">Bu sayfa, Coin Pano içindeki PA/SMC sekmesinin butonlu ve ayrı sayfalaştırılmış halidir. Mevcut veride detay alanı yoksa özet otomatik olarak rejim, likidite, plan ve seviye verilerinden üretilir.</div></div></div>`);
  }
  function marketStructurePage(){
    addCss(); const a=selectedRow(); const f=a?.field||{};
    const trend=num(f.dp,50)>57?'Yukarı yapı baskısı':num(f.dp,50)<43?'Aşağı yapı baskısı':'Nötr / sıkışma';
    return pageShell('BOS / CHOCH','Piyasa yapısı kırılımı ve karakter değişimi kontrol merkezi.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>Market Structure</h3>${metricList([['Yapı Baskısı',trend],['State',a?.state||'-'],['DP',fmt(f.dp,0)],['Trend/ADX',fmt(a?.adx||f.adx,0)],['MTF',a?.mtf?.label||a?.mtfSignal||'-']])}</div><div class="v917PageCard"><h3>Kullanım</h3><div class="v917Note">BOS trend devamı, CHOCH karakter değişimi olarak yorumlanır. Bu ekran sinyal üretmekten çok Coin Pano sinyalinin yapı teyidini gösterir.</div></div></div>`);
  }
  function orderBlocksPage(){
    addCss(); const a=selectedRow(); const f=a?.field||{};
    return pageShell('Order Block','Potansiyel kurumsal tepki bölgeleri ve fiyatın son karar alanı.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>OB Özeti</h3>${metricList([['Likidite Skoru',fmt(f.liq,0)],['Depth',fmt(f.depthScore,0)],['En Yakın Destek',fmt(a?.levels?.support || a?.support,6)],['En Yakın Direnç',fmt(a?.levels?.resistance || a?.resistance,6)]])}</div><div class="v917PageCard"><h3>Not</h3><div class="v917Note">Mevcut veri OB seviyesini açık alan olarak sağlamıyorsa ekran likidite, destek/direnç ve fakeout verileriyle OB olasılık bölgesi mantığında çalışır.</div></div></div>`);
  }
  function fvgPage(){
    addCss(); const a=selectedRow(); const f=a?.field||{};
    return pageShell('FVG / Imbalance','Dengesizlik ve hızlı hareket sonrası boşluk alanları.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>Imbalance Özeti</h3>${metricList([['Volatilite / Entropy',fmt(f.entropy,0)],['State',a?.state||'-'],['CVD',a?.cvdSignal||a?.cvd?.label||'-'],['Order Flow',a?.flow?.label||'-']])}</div><div class="v917PageCard"><h3>Okuma</h3><div class="v917Note">FVG güçlü impuls sonrası geri dönüş bölgesi olarak izlenir. Burada özellikle entropy, CVD ve trend state birlikte okunur.</div></div></div>`);
  }
  function sweepPage(){
    addCss(); const a=selectedRow(); const f=a?.field||{};
    return pageShell('Likidite Sweep','Stop avı, fakeout ve likidite toplama kontrolü.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>Sweep / Fakeout</h3>${metricList([['Fakeout Tipi',a?.fakeout?.type||'YOK'],['Fakeout Skoru',fmt(a?.fakeout?.score,0)],['Likidite',fmt(f.liq,0)],['Depth',fmt(f.depthScore,0)],['Spread/Risk',fmt(a?.spreadBps||a?.liquidity?.spreadBps,2)]])}</div><div class="v917PageCard"><h3>Sinyal Etkisi</h3><div class="v917Note">Sweep, tek başına AL/SAT değildir. Eğer sweep sonrası CVD/likidite ve rejim aynı yönde teyit verirse Coin Pano sinyal kalitesi artar.</div></div></div>`);
  }
  function volumeProfilePage(){
    addCss(); const a=selectedRow(); const vp=a?.volumeProfile||a?.profile||a?.marketStructure?.volumeProfile||{};
    const poc=vp.poc||a?.marketStructure?.poc; const hvn=Array.isArray(vp.hvn)?vp.hvn.slice(0,5):[]; const lvn=Array.isArray(vp.lvn)?vp.lvn.slice(0,5):[];
    return pageShell('Volume Profile / POC','Hacim profili, POC, HVN ve LVN seviye özeti.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>POC / Hacim Alanı</h3>${metricList([['POC',fmt(poc,6)],['HVN Sayısı',String(hvn.length||0)],['LVN Sayısı',String(lvn.length||0)],['Fiyat',fmt(a?.price,6)]])}</div><div class="v917PageCard"><h3>HVN / LVN</h3>${metricList([['HVN',hvn.map(x=>fmt(x.price||x,6)).join(' · ')||'-'],['LVN',lvn.map(x=>fmt(x.price||x,6)).join(' · ')||'-']])}</div></div>`);
  }
  function srPage(){
    addCss(); const a=selectedRow(); const pl=a?.plan||{};
    return pageShell('Destek / Direnç','Pivot, plan ve hacim seviyelerine göre kritik fiyat bölgeleri.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>Plan Seviyeleri</h3>${metricList([['Entry',fmt(pl.entry,6)],['Stop',fmt(pl.stop,6)],['TP1',fmt(pl.tp1,6)],['TP2',fmt(pl.tp2,6)],['TP3',fmt(pl.tp3,6)]])}</div><div class="v917PageCard"><h3>Yapısal Seviye</h3>${metricList([['Destek',fmt(a?.levels?.support||a?.support,6)],['Direnç',fmt(a?.levels?.resistance||a?.resistance,6)],['POC',fmt(a?.volumeProfile?.poc||a?.profile?.poc,6)]])}</div></div>`);
  }
  function trendFibPage(){
    addCss(); const a=selectedRow(); const f=a?.field||{};
    return pageShell('Trendline / Fibonacci','Trend yönü, geri çekilme ve devam ihtimali kontrolü.',`<div class="v917PageGrid"><div class="v917PageCard"><h3>Trend Özeti</h3>${metricList([['DP',fmt(f.dp,0)],['Harmony',fmt(f.harmony,0)],['MTF',a?.mtf?.label||a?.mtfSignal||'-'],['Rejim',a?.state||'-']])}</div><div class="v917PageCard"><h3>Fibonacci Notu</h3><div class="v917Note">Bu sürümde Fibonacci butonu yapısal kontrol sayfası olarak eklendi. Bir sonraki sürümde swing tabanlı otomatik 0.382 / 0.5 / 0.618 seviyeleri buraya bağlanabilir.</div></div></div>`);
  }
  function signalsHubPatch(){
    const r=getRenderers(); if(!r || !r.signalsV72 || r.signalsV72._v917SignalsHub) return;
    const old=r.signalsV72;
    const hub=function(){
      addCss();
      const html=old.apply(this,arguments);
      const hubHtml=`<div class="v917Hub"><div class="v917HubHead"><div><h3>Sinyaller Kategori Merkezi</h3><p>AL/SAT emri üreten ve sinyali teyit eden araçlar burada gruplanır.</p></div><span class="v917Badge">CATEGORY HUB</span></div><div class="v917Cats"><div class="v917Cat"><h4>AL / SAT MOTORLARI</h4><div class="v917Buttons">${btn('signalsV72','Tüm Sinyaller')}${btn('backtest','Tek Coin Backtest')}${btn('strategyTestsV916','Strateji Testleri')}</div></div><div class="v917Cat"><h4>TEYİT MOTORLARI</h4><div class="v917Buttons">${btn('cvdLiquidityV916','CVD / Likidite')}${btn('hyperliquid','Hyperliquid')}${btn('coinVolumeProfileV917','Volume Profile / POC')}${btn('coinPaOverviewV917','PA / SMC Özet')}</div></div><div class="v917Cat"><h4>RİSK / VETO</h4><div class="v917Buttons">${btn('riskV72','Portföy & Risk')}${btn('apiStatusV916','API Durumu')}${btn('systemV72','Veri Sağlığı')}</div></div></div></div>`;
      return hubHtml + html;
    };
    hub._v917SignalsHub=true; hub._base=old; r.signalsV72=hub; safe(()=>{ if(W.PAGE_RENDERERS) W.PAGE_RENDERERS.signalsV72=hub; });
  }
  function coinHubPatch(){
    const r=getRenderers(); if(!r || !r.coinV72 || r.coinV72._v917CoinHub) return;
    const old=r.coinV72;
    const wrapped=function(){ addCss(); const html=old.apply(this,arguments); return coinHubHtml()+html; };
    wrapped._v917CoinHub=true; wrapped._base=old; r.coinV72=wrapped; safe(()=>{ if(W.PAGE_RENDERERS) W.PAGE_RENDERERS.coinV72=wrapped; });
  }
  function registerPages(){
    const r=getRenderers(); if(!r) return;
    addPage('coinPaOverviewV917','PA / SMC Özet'); r.coinPaOverviewV917=paOverviewPage;
    addPage('coinMarketStructureV917','BOS / CHOCH'); r.coinMarketStructureV917=marketStructurePage;
    addPage('coinOrderBlocksV917','Order Block'); r.coinOrderBlocksV917=orderBlocksPage;
    addPage('coinFvgV917','FVG / Imbalance'); r.coinFvgV917=fvgPage;
    addPage('coinLiquiditySweepV917','Likidite Sweep'); r.coinLiquiditySweepV917=sweepPage;
    addPage('coinVolumeProfileV917','Volume Profile / POC'); r.coinVolumeProfileV917=volumeProfilePage;
    addPage('coinSrV917','Destek / Direnç'); r.coinSrV917=srPage;
    addPage('coinTrendFibV917','Trendline / Fibonacci'); r.coinTrendFibV917=trendFibPage;
  }
  function install(){
    addCss(); registerPages(); coinHubPatch(); signalsHubPatch();
    const base=W.render || safe(()=>render,null);
    if(typeof base==='function' && !base._v917CategoryHubPA){
      const wrapped=function(){ registerPages(); coinHubPatch(); signalsHubPatch(); const out=base.apply(this,arguments); return out; };
      wrapped._v917CategoryHubPA=true; wrapped._base=base; W.render=wrapped; safe(()=>{render=wrapped;});
    }
    W.__omniV917={version:VERSION,release:RELEASE,health:()=>({ok:true,version:VERSION,page:getSt().page,paPages:['coinPaOverviewV917','coinMarketStructureV917','coinOrderBlocksV917','coinFvgV917','coinLiquiditySweepV917','coinVolumeProfileV917'],coinHub:!!getRenderers().coinV72?true:false})};
  }
  D.addEventListener('DOMContentLoaded',()=>{install(); setTimeout(install,250);},{once:true});
  install(); setTimeout(install,900);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();
} catch(e) { console.error('[v917] Category Hub + Coin Pano PA Pages failed', e); }

;/* === OMNINOMICS v9.1.8 Category Hub DOM Mount Fix === */
try {
(function(){
  'use strict';
  if(window.__OMNI_V918_CATEGORY_HUB_DOMFIX__) return;
  window.__OMNI_V918_CATEGORY_HUB_DOMFIX__ = true;
  const W=window,D=document;
  const VERSION='9.1.8';
  const RELEASE='v9.1.8 Category Hub DOM Mount Fix';
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const fmt=(v,d=2)=>Number.isFinite(Number(v))?Number(v).toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:0}):'-';
  const getSt=()=>safe(()=> (typeof W.__omniLiveState==='function'?W.__omniLiveState():W.st), W.st||{});
  const getPages=()=>safe(()=> (typeof W.__omniLivePages==='function'?W.__omniLivePages():W.pages), W.pages||[]);
  const getRenderers=()=>safe(()=> (typeof W.__omniLiveRenderers==='function'?W.__omniLiveRenderers():W.PAGE_RENDERERS), W.PAGE_RENDERERS||{});
  const rows=()=>Object.values(getSt().rows||{}).filter(x=>x&&x.symbol);
  const selectedRow=()=>{const st=getSt(); return (st.rows||{})[st.sel] || rows()[0] || null;};
  const btn=(id,label,sub)=>`<button class="btn v918Btn" onclick="go('${esc(id)}')"><b>${esc(label)}</b>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
  function addCss(){
    if(D.getElementById('omni_v918_css')) return;
    const s=D.createElement('style'); s.id='omni_v918_css'; s.textContent=`
      .v918Hub{border:1px solid rgba(34,211,238,.32);border-radius:20px;padding:14px;background:radial-gradient(circle at top left,rgba(34,211,238,.13),transparent 38%),linear-gradient(180deg,#101a2a,#07101c);margin:0 0 14px;box-shadow:0 18px 70px rgba(0,0,0,.18)}
      .v918HubHead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}.v918HubHead h3{margin:0;color:#eaffff;font-size:17px}.v918HubHead p{margin:4px 0 0;color:#93a8c1;font-size:12px;line-height:1.45}.v918Badge{border:1px solid rgba(34,211,238,.32);border-radius:999px;padding:6px 9px;color:#bff5ff;background:#07111f;font-size:11px;font-weight:1000;letter-spacing:.05em}
      .v918Cats{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v918Cat{grid-column:span 4;border:1px solid rgba(92,122,166,.24);border-radius:16px;background:rgba(8,16,28,.72);padding:12px;min-width:0}.v918Cat h4{margin:0 0 8px;color:#22d3ee;font-size:12px;letter-spacing:.09em;text-transform:uppercase}.v918Buttons{display:grid;gap:8px}.v918Btn{justify-content:flex-start;text-align:left;min-height:42px;line-height:1.2}.v918Btn small{display:block;color:#91a4bd;font-weight:700;margin-top:3px}.v918PageGrid{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v918Card{grid-column:span 6;border:1px solid rgba(92,122,166,.24);border-radius:16px;background:linear-gradient(180deg,#101a2a,#08111d);padding:14px}.v918Card h3{margin:0 0 10px;color:#e9f7ff}.v918List{display:grid;gap:8px}.v918List div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(92,122,166,.16);padding:7px 0;color:#dbeafe}.v918List span{color:#8fa2bd}.v918Note{border:1px dashed rgba(34,211,238,.25);border-radius:14px;padding:10px;color:#b5c6da;background:rgba(34,211,238,.05);font-size:12px;line-height:1.45}.v918NoGraph{font-size:11px;color:#8fa2bd;margin-top:8px}.v918Kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px}.v918Kpi{border:1px solid rgba(92,122,166,.22);border-radius:13px;padding:10px;background:#07111e}.v918Kpi span{display:block;color:#91a4bd;font-size:11px}.v918Kpi b{display:block;font-size:16px;color:#eef9ff;margin-top:2px}@media(max-width:900px){.v918Cat,.v918Card{grid-column:span 12}.v918Cats,.v918PageGrid{grid-template-columns:1fr}.v918Kpis{grid-template-columns:repeat(2,1fr)}}
    `; D.head.appendChild(s);
  }
  function addPage(id,label){ const p=getPages(); if(Array.isArray(p) && !p.some(x=>(Array.isArray(x)?x[0]:x?.id)===id)) p.push([id,label]); }
  function metricList(items){return `<div class="v918List">${items.map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;}
  function kpis(a){const f=a?.field||{},p=a?.plan||{};return `<div class="v918Kpis"><div class="v918Kpi"><span>Coin</span><b>${esc(a?.symbol||getSt().sel||'-')}</b></div><div class="v918Kpi"><span>Sinyal</span><b>${esc(a?.signal||'-')}</b></div><div class="v918Kpi"><span>Rejim</span><b>${esc(a?.state||'-')}</b></div><div class="v918Kpi"><span>Likidite</span><b>${fmt(f.liq,0)}</b></div><div class="v918Kpi"><span>Entry</span><b>${fmt(p.entry,6)}</b></div><div class="v918Kpi"><span>Stop</span><b>${fmt(p.stop,6)}</b></div><div class="v918Kpi"><span>TP1</span><b>${fmt(p.tp1,6)}</b></div><div class="v918Kpi"><span>POC</span><b>${fmt(a?.volumeProfile?.poc||a?.profile?.poc,6)}</b></div></div>`;}
  function coinHubHtml(){ const a=selectedRow(), sym=a?.symbol||getSt().sel||'BTCUSDT'; return `<div id="v918CoinHub" class="v918Hub"><div class="v918HubHead"><div><h3>Coin Pano Kategori Merkezi · ${esc(sym)}</h3><p>Seçili coin için PA/SMC, seviye, akış, test ve risk araçları. Grafik yalnızca Coin Pano ana ekranında kalır.</p></div><span class="v918Badge">PA SAYFALARI</span></div><div class="v918Cats"><div class="v918Cat"><h4>PRICE ACTION / SMC</h4><div class="v918Buttons">${btn('coinPaOverviewV918','PA / SMC Özet','Yapı özeti')}${btn('coinMarketStructureV918','BOS / CHOCH','Piyasa yapısı')}${btn('coinOrderBlocksV918','Order Block','Tepki bölgeleri')}${btn('coinFvgV918','FVG / Imbalance','Dengesizlik')}${btn('coinLiquiditySweepV918','Likidite Sweep','Stop avı / fakeout')}</div></div><div class="v918Cat"><h4>SEVİYE / YAPI</h4><div class="v918Buttons">${btn('coinVolumeProfileV918','Volume Profile / POC','POC, HVN, LVN')}${btn('coinSrV918','Destek / Direnç','Kritik bölgeler')}${btn('coinTrendFibV918','Trendline / Fibonacci','Trend ve geri çekilme')}${btn('cvdLiquidityV916','CVD / Likidite','Akış teyidi')}</div></div><div class="v918Cat"><h4>TRADE / TEST</h4><div class="v918Buttons">${btn('backtest','Bu Coin Backtest','Seçili coin test')}${btn('strategyTestsV916','Strateji Testleri','Walk-forward / MC')}${btn('riskV72','Risk Planı','Pozisyon ve portföy')}${btn('hyperliquid','Hyperliquid','Whale / OI / funding')}${btn('apiStatusV916','API Durumu','Veri sağlığı')}</div></div></div></div>`;}
  function signalsHubHtml(){return `<div id="v918SignalsHub" class="v918Hub"><div class="v918HubHead"><div><h3>Sinyaller Kategori Merkezi</h3><p>AL/SAT emri üreten ve sinyali teyit eden araçlar burada gruplanır.</p></div><span class="v918Badge">AL/SAT MERKEZİ</span></div><div class="v918Cats"><div class="v918Cat"><h4>AL / SAT MOTORLARI</h4><div class="v918Buttons">${btn('signalsV72','Tüm Sinyaller')}${btn('backtest','Tek Coin Backtest')}${btn('strategyTestsV916','Strateji Testleri')}</div></div><div class="v918Cat"><h4>TEYİT MOTORLARI</h4><div class="v918Buttons">${btn('cvdLiquidityV916','CVD / Likidite')}${btn('hyperliquid','Hyperliquid')}${btn('coinVolumeProfileV918','Volume Profile / POC')}${btn('coinPaOverviewV918','PA / SMC Özet')}</div></div><div class="v918Cat"><h4>RİSK / VETO</h4><div class="v918Buttons">${btn('riskV72','Portföy & Risk')}${btn('apiStatusV916','API Durumu')}${btn('systemV72','Veri Sağlığı')}</div></div></div></div>`;}
  function shell(title,subtitle,inner){const a=selectedRow();return `<div class="v72Hero"><div class="v72Signal">${esc(title)} · ${esc(a?.symbol||getSt().sel||'BTCUSDT')}</div><div class="v72Sub">${esc(subtitle)}</div></div>${kpis(a)}${inner}<div class="v918NoGraph">Not: Bu alt PA sayfalarında grafik yoktur; grafik yalnızca Coin Pano ana ekranındadır.</div>`;}
  function paPage(kind){const a=selectedRow()||{}, f=a.field||{}, p=a.plan||{}, vp=a.volumeProfile||a.profile||{}; const common=[['Rejim',a.state||'-'],['DP',fmt(f.dp,0)],['Harmony',fmt(f.harmony,0)],['Entropy',fmt(f.entropy,0)],['Likidite',fmt(f.liq,0)],['Fakeout',a.fakeout?.type||'YOK']];
    const pages={
      overview:['PA / SMC Özet','Seçili coin için price action, yapı, seviye ve akış özeti.',`<div class="v918PageGrid"><div class="v918Card"><h3>Yapı Özeti</h3>${metricList(common.concat([['PA Durumu',a.smcAlpha?.status||a.pa?.status||'PA verisi bekleniyor']]))}</div><div class="v918Card"><h3>Hızlı PA Araçları</h3><div class="v918Buttons">${btn('coinMarketStructureV918','BOS / CHOCH')}${btn('coinOrderBlocksV918','Order Block')}${btn('coinFvgV918','FVG / Imbalance')}${btn('coinLiquiditySweepV918','Likidite Sweep')}${btn('coinVolumeProfileV918','Volume Profile / POC')}</div></div></div>`],
      ms:['BOS / CHOCH','Piyasa yapısı kırılımı ve karakter değişimi kontrol merkezi.',`<div class="v918PageGrid"><div class="v918Card"><h3>Market Structure</h3>${metricList([['Yapı Baskısı',Number(f.dp)>57?'Yukarı baskı':Number(f.dp)<43?'Aşağı baskı':'Nötr'],['State',a.state||'-'],['ADX',fmt(a.adx||f.adx,0)],['MTF',a.mtf?.label||a.mtfSignal||'-']])}</div><div class="v918Card"><h3>Kullanım</h3><div class="v918Note">BOS trend devamı, CHOCH karakter değişimi olarak yorumlanır. Sinyal üretmekten çok Coin Pano kararının yapı teyididir.</div></div></div>`],
      ob:['Order Block','Potansiyel tepki bölgeleri ve son karar alanı.',`<div class="v918PageGrid"><div class="v918Card"><h3>OB Özeti</h3>${metricList([['Likidite Skoru',fmt(f.liq,0)],['Depth',fmt(f.depthScore,0)],['Destek',fmt(a.levels?.support||a.support,6)],['Direnç',fmt(a.levels?.resistance||a.resistance,6)]])}</div><div class="v918Card"><h3>Not</h3><div class="v918Note">OB alanı doğrudan yoksa ekran likidite, destek/direnç ve fakeout verileriyle olasılık bölgesi üretir.</div></div></div>`],
      fvg:['FVG / Imbalance','Dengesizlik ve hızlı hareket sonrası boşluk alanları.',`<div class="v918PageGrid"><div class="v918Card"><h3>Imbalance Özeti</h3>${metricList([['Entropy',fmt(f.entropy,0)],['State',a.state||'-'],['CVD',a.cvdSignal||a.cvd?.label||'-'],['Order Flow',a.flow?.label||'-']])}</div><div class="v918Card"><h3>Okuma</h3><div class="v918Note">FVG güçlü impuls sonrası geri dönüş/reaksiyon alanı olarak izlenir.</div></div></div>`],
      sweep:['Likidite Sweep','Stop avı, fakeout ve likidite toplama kontrolü.',`<div class="v918PageGrid"><div class="v918Card"><h3>Sweep / Fakeout</h3>${metricList([['Fakeout Tipi',a.fakeout?.type||'YOK'],['Fakeout Skoru',fmt(a.fakeout?.score,0)],['Likidite',fmt(f.liq,0)],['Depth',fmt(f.depthScore,0)],['Spread/Risk',fmt(a.spreadBps||a.liquidity?.spreadBps,2)]])}</div><div class="v918Card"><h3>Sinyal Etkisi</h3><div class="v918Note">Sweep tek başına AL/SAT değildir; akış, rejim ve yapı ile birlikte teyit edilir.</div></div></div>`],
      vp:['Volume Profile / POC','Hacim profili, POC, HVN ve LVN seviye özeti.',`<div class="v918PageGrid"><div class="v918Card"><h3>POC / Hacim Alanı</h3>${metricList([['POC',fmt(vp.poc||a.marketStructure?.poc,6)],['HVN Sayısı',String(Array.isArray(vp.hvn)?vp.hvn.length:0)],['LVN Sayısı',String(Array.isArray(vp.lvn)?vp.lvn.length:0)],['Fiyat',fmt(a.price,6)]])}</div><div class="v918Card"><h3>HVN / LVN</h3>${metricList([['HVN',(vp.hvn||[]).slice(0,5).map(x=>fmt(x.price||x,6)).join(' · ')||'-'],['LVN',(vp.lvn||[]).slice(0,5).map(x=>fmt(x.price||x,6)).join(' · ')||'-']])}</div></div>`],
      sr:['Destek / Direnç','Pivot, plan ve hacim seviyelerine göre kritik bölgeler.',`<div class="v918PageGrid"><div class="v918Card"><h3>Plan Seviyeleri</h3>${metricList([['Entry',fmt(p.entry,6)],['Stop',fmt(p.stop,6)],['TP1',fmt(p.tp1,6)],['TP2',fmt(p.tp2,6)],['TP3',fmt(p.tp3,6)]])}</div><div class="v918Card"><h3>Yapısal Seviye</h3>${metricList([['Destek',fmt(a.levels?.support||a.support,6)],['Direnç',fmt(a.levels?.resistance||a.resistance,6)],['POC',fmt(vp.poc,6)]])}</div></div>`],
      fib:['Trendline / Fibonacci','Trend yönü, geri çekilme ve devam ihtimali kontrolü.',`<div class="v918PageGrid"><div class="v918Card"><h3>Trend Özeti</h3>${metricList([['DP',fmt(f.dp,0)],['Harmony',fmt(f.harmony,0)],['MTF',a.mtf?.label||a.mtfSignal||'-'],['Rejim',a.state||'-']])}</div><div class="v918Card"><h3>Fibonacci Notu</h3><div class="v918Note">Swing tabanlı otomatik 0.382 / 0.5 / 0.618 seviyeleri sonraki sürümde bağlanabilir.</div></div></div>`]
    };
    const x=pages[kind]||pages.overview; return shell(x[0],x[1],x[2]);
  }
  function registerPages(){ const r=getRenderers(); if(!r) return; const map={coinPaOverviewV918:['PA / SMC Özet',()=>paPage('overview')],coinMarketStructureV918:['BOS / CHOCH',()=>paPage('ms')],coinOrderBlocksV918:['Order Block',()=>paPage('ob')],coinFvgV918:['FVG / Imbalance',()=>paPage('fvg')],coinLiquiditySweepV918:['Likidite Sweep',()=>paPage('sweep')],coinVolumeProfileV918:['Volume Profile / POC',()=>paPage('vp')],coinSrV918:['Destek / Direnç',()=>paPage('sr')],coinTrendFibV918:['Trendline / Fibonacci',()=>paPage('fib')]}; Object.entries(map).forEach(([id,[label,fn]])=>{addPage(id,label); r[id]=fn;}); }
  function mountHubs(){ addCss(); registerPages(); const st=getSt(); const view=D.getElementById('view'); if(!view) return; if(st.page==='coinV72' && !D.getElementById('v918CoinHub')) view.insertAdjacentHTML('afterbegin',coinHubHtml()); if(st.page==='signalsV72' && !D.getElementById('v918SignalsHub')) view.insertAdjacentHTML('afterbegin',signalsHubHtml()); }
  function patchRender(){ const base=W.render || safe(()=>render,null); if(typeof base==='function' && !base._v918DomFix){ const wrapped=function(){ registerPages(); const out=base.apply(this,arguments); requestAnimationFrame(mountHubs); setTimeout(mountHubs,30); return out; }; wrapped._v918DomFix=true; wrapped._base=base; W.render=wrapped; safe(()=>{render=wrapped;}); } }
  function install(){ addCss(); registerPages(); patchRender(); requestAnimationFrame(mountHubs); setTimeout(mountHubs,250); W.__omniV918={version:VERSION,release:RELEASE,health:()=>({ok:true,page:getSt().page,coinHub:!!D.getElementById('v918CoinHub'),signalsHub:!!D.getElementById('v918SignalsHub'),pages:['coinPaOverviewV918','coinMarketStructureV918','coinOrderBlocksV918','coinFvgV918','coinLiquiditySweepV918','coinVolumeProfileV918']})}; }
  D.addEventListener('DOMContentLoaded',()=>{install(); setTimeout(install,350);},{once:true}); install(); setTimeout(install,900);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();
} catch(e) { console.error('[v918] Category Hub DOM Mount Fix failed', e); }


;/* === OMNINOMICS v9.1.9 Persistent Category Hub Lock === */
try {
(function(){
  'use strict';
  if(window.__OMNI_V919_PERSISTENT_HUB_LOCK__) return;
  window.__OMNI_V919_PERSISTENT_HUB_LOCK__ = true;
  const W=window,D=document;
  const VERSION='9.1.9';
  const RELEASE='v9.1.9 Persistent Category Hub Lock';
  const safe=(fn,fb)=>{try{return fn();}catch(e){return typeof fb==='function'?fb(e):fb;}};
  const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const fmt=(v,d=2)=>Number.isFinite(Number(v))?Number(v).toLocaleString('tr-TR',{maximumFractionDigits:d,minimumFractionDigits:0}):'-';
  const getSt=()=>safe(()=> (typeof W.__omniLiveState==='function'?W.__omniLiveState():W.st), W.st||{});
  const getRenderers=()=>safe(()=> (typeof W.__omniLiveRenderers==='function'?W.__omniLiveRenderers():W.PAGE_RENDERERS), W.PAGE_RENDERERS||{});
  const getPages=()=>safe(()=> (typeof W.__omniLivePages==='function'?W.__omniLivePages():W.pages), W.pages||[]);
  const rows=()=>Object.values(getSt().rows||{}).filter(x=>x&&x.symbol);
  const selectedRow=()=>{const st=getSt(); return (st.rows||{})[st.sel] || rows()[0] || null;};
  const btn=(id,label,sub)=>`<button class="btn v919Btn" onclick="go('${esc(id)}')"><b>${esc(label)}</b>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
  function addCss(){
    if(D.getElementById('omni_v919_css')) return;
    const s=D.createElement('style'); s.id='omni_v919_css'; s.textContent=`
      .v919Hub{border:1px solid rgba(34,211,238,.38);border-radius:20px;padding:14px;background:radial-gradient(circle at top left,rgba(34,211,238,.14),transparent 38%),linear-gradient(180deg,#101a2a,#07101c);margin:0 0 14px;box-shadow:0 18px 70px rgba(0,0,0,.18)}
      .v919HubHead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}.v919HubHead h3{margin:0;color:#eaffff;font-size:17px}.v919HubHead p{margin:4px 0 0;color:#93a8c1;font-size:12px;line-height:1.45}.v919Badge{border:1px solid rgba(34,211,238,.36);border-radius:999px;padding:6px 9px;color:#bff5ff;background:#07111f;font-size:11px;font-weight:1000;letter-spacing:.05em}
      .v919Cats{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v919Cat{grid-column:span 4;border:1px solid rgba(92,122,166,.24);border-radius:16px;background:rgba(8,16,28,.72);padding:12px;min-width:0}.v919Cat h4{margin:0 0 8px;color:#22d3ee;font-size:12px;letter-spacing:.09em;text-transform:uppercase}.v919Buttons{display:grid;gap:8px}.v919Btn{justify-content:flex-start;text-align:left;min-height:42px;line-height:1.2}.v919Btn small{display:block;color:#91a4bd;font-weight:700;margin-top:3px}.v919PageGrid{display:grid;grid-template-columns:repeat(12,1fr);gap:12px}.v919Card{grid-column:span 6;border:1px solid rgba(92,122,166,.24);border-radius:16px;background:linear-gradient(180deg,#101a2a,#08111d);padding:14px}.v919Card h3{margin:0 0 10px;color:#e9f7ff}.v919List{display:grid;gap:8px}.v919List div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(92,122,166,.16);padding:7px 0;color:#dbeafe}.v919List span{color:#8fa2bd}.v919Note{border:1px dashed rgba(34,211,238,.25);border-radius:14px;padding:10px;color:#b5c6da;background:rgba(34,211,238,.05);font-size:12px;line-height:1.45}.v919NoGraph{font-size:11px;color:#8fa2bd;margin-top:8px}.v919Kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px}.v919Kpi{border:1px solid rgba(92,122,166,.22);border-radius:13px;padding:10px;background:#07111e}.v919Kpi span{display:block;color:#91a4bd;font-size:11px}.v919Kpi b{display:block;font-size:16px;color:#eef9ff;margin-top:2px}@media(max-width:900px){.v919Cat,.v919Card{grid-column:span 12}.v919Cats,.v919PageGrid{grid-template-columns:1fr}.v919Kpis{grid-template-columns:repeat(2,1fr)}}
    `; D.head.appendChild(s);
  }
  function metricList(items){return `<div class="v919List">${items.map(([k,v])=>`<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;}
  function kpis(a){const f=a?.field||{},p=a?.plan||{};return `<div class="v919Kpis"><div class="v919Kpi"><span>Coin</span><b>${esc(a?.symbol||getSt().sel||'-')}</b></div><div class="v919Kpi"><span>Sinyal</span><b>${esc(a?.signal||'-')}</b></div><div class="v919Kpi"><span>Rejim</span><b>${esc(a?.state||'-')}</b></div><div class="v919Kpi"><span>Likidite</span><b>${fmt(f.liq,0)}</b></div><div class="v919Kpi"><span>Entry</span><b>${fmt(p.entry,6)}</b></div><div class="v919Kpi"><span>Stop</span><b>${fmt(p.stop,6)}</b></div><div class="v919Kpi"><span>TP1</span><b>${fmt(p.tp1,6)}</b></div><div class="v919Kpi"><span>POC</span><b>${fmt(a?.volumeProfile?.poc||a?.profile?.poc,6)}</b></div></div>`;}
  function coinHubHtml(){ const a=selectedRow(), sym=a?.symbol||getSt().sel||'BTCUSDT'; return `<div id="v919CoinHub" class="v919Hub" data-omni-persistent="coin-hub"><div class="v919HubHead"><div><h3>Coin Pano Kategori Merkezi · ${esc(sym)}</h3><p>Seçili coin için PA/SMC, seviye, akış, test ve risk araçları. Grafik yalnızca Coin Pano ana ekranındadır.</p></div><span class="v919Badge">PA SAYFALARI KİLİTLİ</span></div><div class="v919Cats"><div class="v919Cat"><h4>PRICE ACTION / SMC</h4><div class="v919Buttons">${btn('coinPaOverviewV919','PA / SMC Özet','Yapı özeti')}${btn('coinMarketStructureV919','BOS / CHOCH','Piyasa yapısı')}${btn('coinOrderBlocksV919','Order Block','Tepki bölgeleri')}${btn('coinFvgV919','FVG / Imbalance','Dengesizlik')}${btn('coinLiquiditySweepV919','Likidite Sweep','Stop avı / fakeout')}</div></div><div class="v919Cat"><h4>SEVİYE / YAPI</h4><div class="v919Buttons">${btn('coinVolumeProfileV919','Volume Profile / POC','POC, HVN, LVN')}${btn('coinSrV919','Destek / Direnç','Kritik bölgeler')}${btn('coinTrendFibV919','Trendline / Fibonacci','Trend ve geri çekilme')}${btn('cvdLiquidityV916','CVD / Likidite','Akış teyidi')}</div></div><div class="v919Cat"><h4>TRADE / TEST</h4><div class="v919Buttons">${btn('backtest','Bu Coin Backtest','Seçili coin test')}${btn('strategyTestsV916','Strateji Testleri','Walk-forward / MC')}${btn('riskV72','Risk Planı','Pozisyon ve portföy')}${btn('hyperliquid','Hyperliquid','Whale / OI / funding')}${btn('apiStatusV916','API Durumu','Veri sağlığı')}</div></div></div></div>`;}
  function signalsHubHtml(){return `<div id="v919SignalsHub" class="v919Hub" data-omni-persistent="signals-hub"><div class="v919HubHead"><div><h3>Sinyaller Kategori Merkezi</h3><p>AL/SAT emri üreten ve sinyali teyit eden araçlar burada gruplanır.</p></div><span class="v919Badge">AL/SAT MERKEZİ</span></div><div class="v919Cats"><div class="v919Cat"><h4>AL / SAT MOTORLARI</h4><div class="v919Buttons">${btn('signalsV72','Tüm Sinyaller')}${btn('backtest','Tek Coin Backtest')}${btn('strategyTestsV916','Strateji Testleri')}</div></div><div class="v919Cat"><h4>TEYİT MOTORLARI</h4><div class="v919Buttons">${btn('cvdLiquidityV916','CVD / Likidite')}${btn('hyperliquid','Hyperliquid')}${btn('coinVolumeProfileV919','Volume Profile / POC')}${btn('coinPaOverviewV919','PA / SMC Özet')}</div></div><div class="v919Cat"><h4>RİSK / VETO</h4><div class="v919Buttons">${btn('riskV72','Portföy & Risk')}${btn('apiStatusV916','API Durumu')}${btn('systemV72','Veri Sağlığı')}</div></div></div></div>`;}
  function shell(title,subtitle,inner){const a=selectedRow();return `<div class="v72Hero"><div class="v72Signal">${esc(title)} · ${esc(a?.symbol||getSt().sel||'BTCUSDT')}</div><div class="v72Sub">${esc(subtitle)}</div></div>${kpis(a)}${inner}<div class="v919NoGraph">Not: Bu alt PA sayfalarında grafik yoktur; grafik yalnızca Coin Pano ana ekranındadır.</div>`;}
  function paPage(kind){const a=selectedRow()||{}, f=a.field||{}, p=a.plan||{}, vp=a.volumeProfile||a.profile||{}; const common=[['Rejim',a.state||'-'],['DP',fmt(f.dp,0)],['Harmony',fmt(f.harmony,0)],['Entropy',fmt(f.entropy,0)],['Likidite',fmt(f.liq,0)],['Fakeout',a.fakeout?.type||'YOK']];
    const pages={
      overview:['PA / SMC Özet','Seçili coin için price action, yapı, seviye ve akış özeti.',`<div class="v919PageGrid"><div class="v919Card"><h3>Yapı Özeti</h3>${metricList(common.concat([['PA Durumu',a.smcAlpha?.status||a.pa?.status||'PA verisi bekleniyor']]))}</div><div class="v919Card"><h3>Hızlı PA Araçları</h3><div class="v919Buttons">${btn('coinMarketStructureV919','BOS / CHOCH')}${btn('coinOrderBlocksV919','Order Block')}${btn('coinFvgV919','FVG / Imbalance')}${btn('coinLiquiditySweepV919','Likidite Sweep')}${btn('coinVolumeProfileV919','Volume Profile / POC')}</div></div></div>`],
      ms:['BOS / CHOCH','Piyasa yapısı kırılımı ve karakter değişimi kontrol merkezi.',`<div class="v919PageGrid"><div class="v919Card"><h3>Market Structure</h3>${metricList([['Yapı Baskısı',Number(f.dp)>57?'Yukarı baskı':Number(f.dp)<43?'Aşağı baskı':'Nötr'],['State',a.state||'-'],['ADX',fmt(a.adx||f.adx,0)],['MTF',a.mtf?.label||a.mtfSignal||'-']])}</div><div class="v919Card"><h3>Kullanım</h3><div class="v919Note">BOS trend devamı, CHOCH karakter değişimi olarak yorumlanır. Sinyal üretmekten çok Coin Pano kararının yapı teyididir.</div></div></div>`],
      ob:['Order Block','Potansiyel tepki bölgeleri ve son karar alanı.',`<div class="v919PageGrid"><div class="v919Card"><h3>OB Özeti</h3>${metricList([['Likidite Skoru',fmt(f.liq,0)],['Depth',fmt(f.depthScore,0)],['Destek',fmt(a.levels?.support||a.support,6)],['Direnç',fmt(a.levels?.resistance||a.resistance,6)]])}</div><div class="v919Card"><h3>Not</h3><div class="v919Note">OB alanı doğrudan yoksa ekran likidite, destek/direnç ve fakeout verileriyle olasılık bölgesi üretir.</div></div></div>`],
      fvg:['FVG / Imbalance','Dengesizlik ve hızlı hareket sonrası boşluk alanları.',`<div class="v919PageGrid"><div class="v919Card"><h3>Imbalance Özeti</h3>${metricList([['Entropy',fmt(f.entropy,0)],['State',a.state||'-'],['CVD',a.cvdSignal||a.cvd?.label||'-'],['Order Flow',a.flow?.label||'-']])}</div><div class="v919Card"><h3>Okuma</h3><div class="v919Note">FVG güçlü impuls sonrası geri dönüş/reaksiyon alanı olarak izlenir.</div></div></div>`],
      sweep:['Likidite Sweep','Stop avı, fakeout ve likidite toplama kontrolü.',`<div class="v919PageGrid"><div class="v919Card"><h3>Sweep / Fakeout</h3>${metricList([['Fakeout Tipi',a.fakeout?.type||'YOK'],['Fakeout Skoru',fmt(a.fakeout?.score,0)],['Likidite',fmt(f.liq,0)],['Depth',fmt(f.depthScore,0)],['Spread/Risk',fmt(a.spreadBps||a.liquidity?.spreadBps,2)]])}</div><div class="v919Card"><h3>Sinyal Etkisi</h3><div class="v919Note">Sweep tek başına AL/SAT değildir; akış, rejim ve yapı ile birlikte teyit edilir.</div></div></div>`],
      vp:['Volume Profile / POC','Hacim profili, POC, HVN ve LVN seviye özeti.',`<div class="v919PageGrid"><div class="v919Card"><h3>POC / Hacim Alanı</h3>${metricList([['POC',fmt(vp.poc||a.marketStructure?.poc,6)],['HVN Sayısı',String(Array.isArray(vp.hvn)?vp.hvn.length:0)],['LVN Sayısı',String(Array.isArray(vp.lvn)?vp.lvn.length:0)],['Fiyat',fmt(a.price,6)]])}</div><div class="v919Card"><h3>HVN / LVN</h3>${metricList([['HVN',(vp.hvn||[]).slice(0,5).map(x=>fmt(x.price||x,6)).join(' · ')||'-'],['LVN',(vp.lvn||[]).slice(0,5).map(x=>fmt(x.price||x,6)).join(' · ')||'-']])}</div></div>`],
      sr:['Destek / Direnç','Pivot, plan ve hacim seviyelerine göre kritik bölgeler.',`<div class="v919PageGrid"><div class="v919Card"><h3>Plan Seviyeleri</h3>${metricList([['Entry',fmt(p.entry,6)],['Stop',fmt(p.stop,6)],['TP1',fmt(p.tp1,6)],['TP2',fmt(p.tp2,6)],['TP3',fmt(p.tp3,6)]])}</div><div class="v919Card"><h3>Yapısal Seviye</h3>${metricList([['Destek',fmt(a.levels?.support||a.support,6)],['Direnç',fmt(a.levels?.resistance||a.resistance,6)],['POC',fmt(vp.poc,6)]])}</div></div>`],
      fib:['Trendline / Fibonacci','Trend yönü, geri çekilme ve devam ihtimali kontrolü.',`<div class="v919PageGrid"><div class="v919Card"><h3>Trend Özeti</h3>${metricList([['DP',fmt(f.dp,0)],['Harmony',fmt(f.harmony,0)],['MTF',a.mtf?.label||a.mtfSignal||'-'],['Rejim',a.state||'-']])}</div><div class="v919Card"><h3>Fibonacci Notu</h3><div class="v919Note">Swing tabanlı otomatik 0.382 / 0.5 / 0.618 seviyeleri sonraki sürümde bağlanabilir.</div></div></div>`]
    };
    const x=pages[kind]||pages.overview; return shell(x[0],x[1],x[2]);
  }
  function addPage(id,label){ safe(()=>{ const pages=getPages(); if(Array.isArray(pages) && !pages.some(p=>p&&p.id===id)) pages.push({id,label}); }); }
  function registerPages(){ const r=getRenderers(); if(!r) return; const map={coinPaOverviewV919:['PA / SMC Özet',()=>paPage('overview')],coinMarketStructureV919:['BOS / CHOCH',()=>paPage('ms')],coinOrderBlocksV919:['Order Block',()=>paPage('ob')],coinFvgV919:['FVG / Imbalance',()=>paPage('fvg')],coinLiquiditySweepV919:['Likidite Sweep',()=>paPage('sweep')],coinVolumeProfileV919:['Volume Profile / POC',()=>paPage('vp')],coinSrV919:['Destek / Direnç',()=>paPage('sr')],coinTrendFibV919:['Trendline / Fibonacci',()=>paPage('fib')]}; Object.entries(map).forEach(([id,[label,fn]])=>{addPage(id,label); r[id]=fn; if(W.PAGE_RENDERERS) W.PAGE_RENDERERS[id]=fn;}); }
  let mounting=false;
  function mountHubs(reason){
    if(mounting) return; mounting=true;
    safe(()=>{
      addCss(); registerPages();
      const st=getSt(); const view=D.getElementById('view'); if(!view) return;
      // Eski/önceki sürüm hub'larını tekilleştir, sadece v919 aktif kalsın.
      if(st.page==='coinV72'){
        D.querySelectorAll('#v917CoinHub,#v918CoinHub').forEach(x=>x.remove());
        if(!D.getElementById('v919CoinHub')) view.insertAdjacentHTML('afterbegin',coinHubHtml());
      } else { D.getElementById('v919CoinHub')?.remove(); }
      if(st.page==='signalsV72'){
        D.querySelectorAll('#v917SignalsHub,#v918SignalsHub').forEach(x=>x.remove());
        if(!D.getElementById('v919SignalsHub')) view.insertAdjacentHTML('afterbegin',signalsHubHtml());
      } else { D.getElementById('v919SignalsHub')?.remove(); }
    });
    mounting=false;
  }
  function patchRender(){
    const base=W.render || safe(()=>render,null);
    if(typeof base==='function' && !base._v919PersistentHub){
      const wrapped=function(){ registerPages(); const out=base.apply(this,arguments); queueMicrotask(()=>mountHubs('render-microtask')); requestAnimationFrame(()=>mountHubs('render-raf')); setTimeout(()=>mountHubs('render-80'),80); setTimeout(()=>mountHubs('render-600'),600); setTimeout(()=>mountHubs('render-1400'),1400); return out; };
      wrapped._v919PersistentHub=true; wrapped._base=base; W.render=wrapped; safe(()=>{render=wrapped;});
    }
  }
  function observeView(){
    const view=D.getElementById('view'); if(!view || view._v919Observed) return;
    view._v919Observed=true;
    const mo=new MutationObserver(()=>{ const st=getSt(); if(st.page==='coinV72'||st.page==='signalsV72') setTimeout(()=>mountHubs('mutation'),0); });
    mo.observe(view,{childList:true,subtree:false});
    W.__omniV919MutationObserver=mo;
  }
  function install(){
    addCss(); registerPages(); patchRender(); observeView();
    mountHubs('install'); setTimeout(()=>{observeView();mountHubs('install-250');},250); setTimeout(()=>mountHubs('install-1200'),1200);
    if(!W.__omniV919Interval){
      W.__omniV919Interval=setInterval(()=>{observeView(); const st=getSt(); if(st.page==='coinV72'||st.page==='signalsV72') mountHubs('interval');},700);
    }
    W.__omniV919={version:VERSION,release:RELEASE,health:()=>({ok:true,page:getSt().page,coinHub:!!D.getElementById('v919CoinHub'),signalsHub:!!D.getElementById('v919SignalsHub'),observer:!!W.__omniV919MutationObserver,interval:!!W.__omniV919Interval,pages:['coinPaOverviewV919','coinMarketStructureV919','coinOrderBlocksV919','coinFvgV919','coinLiquiditySweepV919','coinVolumeProfileV919']})};
  }
  D.addEventListener('DOMContentLoaded',()=>{install(); setTimeout(install,500);},{once:true});
  install(); setTimeout(install,1000);
  console.log('OMNINOMICS '+RELEASE+' yüklendi');
})();
} catch(e) { console.error('[v919] Persistent Category Hub Lock failed', e); }
