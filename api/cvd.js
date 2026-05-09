
function corsOrigin(req){
  const origin = req && req.headers ? String(req.headers.origin || '') : '';
  const extra = String(process.env.ALLOWED_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean);
  const ok = !origin || /^https:\/\/.*\.vercel\.app$/.test(origin) || /^https:\/\/.*omninomics\.(com|app)$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin) || extra.includes(origin);
  return ok ? (origin || '*') : 'null';
}

// OMNINOMICS v5.2.6 — CVD / Order Flow API
// Binance aggTrades üzerinden agresif alıcı/satıcı hacim farkı üretir.

const BINANCE = [
  'https://api.binance.com',
  'https://api1.binance.com',
  'https://api2.binance.com',
  'https://api3.binance.com'
];
function cleanSymbol(v){return String(v||'BTCUSDT').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,20) || 'BTCUSDT';}
function cleanLimit(v){return Math.max(100, Math.min(1000, Number(v)||1000));}
async function getJson(url, timeout=6500){
  const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(), timeout);
  try{
    const r=await fetch(url,{signal:ctrl.signal,headers:{'accept':'application/json','user-agent':'OmninomicsCVD/5.2.6'}});
    const text=await r.text(); let j; try{j=JSON.parse(text)}catch{j=text}
    if(!r.ok)throw new Error(`HTTP ${r.status}: ${typeof j==='string'?j.slice(0,160):JSON.stringify(j).slice(0,160)}`);
    return j;
  } finally {clearTimeout(t)}
}
async function anyJson(urls){return await Promise.any(urls.map(u=>getJson(u)));}
module.exports = async function handler(req,res){
  const headers={
    'Access-Control-Allow-Origin':corsOrigin(req),'Vary':'Origin',
    'Access-Control-Allow-Headers':'Content-Type',
    'Access-Control-Allow-Methods':'GET, OPTIONS',
    'Cache-Control':'public, max-age=60, s-maxage=60, stale-while-revalidate=120',
    'Content-Type':'application/json'
  };
  Object.entries(headers).forEach(([k,v])=>res.setHeader(k,v));
  if((req.method||'GET')==='OPTIONS'){res.status(204).send('');return;}
  const symbol=cleanSymbol(req.query?.symbol), limit=cleanLimit(req.query?.limit), mode=String(req.query?.mode||'agg').toLowerCase();
  try{
    if(mode==='kline'){
      const urls=BINANCE.map(b=>`${b}/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=1m&limit=${Math.min(1000,limit)}`);
      const rows=await anyJson(urls);
      let cvd=0,buckets=[],lastPrice=0,buyQuote=0,sellQuote=0;
      for(const k of rows){const ts=Number(k[0]), close=Number(k[4]), quote=Number(k[7]||0), takerBuy=Number(k[10]||0), takerSell=Math.max(0,quote-takerBuy); lastPrice=close; buyQuote+=takerBuy; sellQuote+=takerSell; cvd+=takerBuy-takerSell; buckets.push({time:ts,buyQuote:takerBuy,sellQuote:takerSell,cvd,count:Number(k[8]||0)});}
      return res.status(200).send(JSON.stringify({symbol,source:'BINANCE 1m kline taker buy/sell',mode:'kline',count:rows.length,buyQuote,sellQuote,totalQuote:buyQuote+sellQuote,cvd,lastPrice,buckets,updatedAt:Date.now()}));
    }
    const urls=BINANCE.map(b=>`${b}/api/v3/aggTrades?symbol=${encodeURIComponent(symbol)}&limit=${limit}`);
    const rows=await anyJson(urls);
    if(!Array.isArray(rows)||!rows.length)throw new Error('aggTrades boş döndü');
    let buyQuote=0,sellQuote=0,buyBase=0,sellBase=0,cvd=0,lastPrice=0;
    const bucketMs=5*60*1000, map=new Map();
    for(const t of rows){
      const price=Number(t.p), qty=Number(t.q), quote=price*qty, ts=Number(t.T)||Date.now(); lastPrice=price;
      // Binance aggTrade m=true ise buyer maker -> agresif satıcı hacmi kabul edilir.
      const aggressiveSell=!!t.m;
      if(aggressiveSell){sellQuote+=quote;sellBase+=qty;cvd-=quote;} else {buyQuote+=quote;buyBase+=qty;cvd+=quote;}
      const key=Math.floor(ts/bucketMs)*bucketMs; const b=map.get(key)||{time:key,buyQuote:0,sellQuote:0,cvd:0,count:0};
      if(aggressiveSell){b.sellQuote+=quote;b.cvd-=quote;} else {b.buyQuote+=quote;b.cvd+=quote;} b.count++; map.set(key,b);
    }
    const buckets=[...map.values()].sort((a,b)=>a.time-b.time);
    res.status(200).send(JSON.stringify({symbol,source:'BINANCE aggTrades',count:rows.length,buyQuote,sellQuote,buyBase,sellBase,totalQuote:buyQuote+sellQuote,cvd,lastPrice,buckets,updatedAt:Date.now()}));
  }catch(e){res.status(502).send(JSON.stringify({symbol,error:e.message||String(e),source:'CVD ERROR',updatedAt:Date.now()}));}
};
