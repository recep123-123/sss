
function corsOrigin(req){
  const origin = req && req.headers ? String(req.headers.origin || '') : '';
  const extra = String(process.env.ALLOWED_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean);
  const ok = !origin || /^https:\/\/.*\.vercel\.app$/.test(origin) || /^https:\/\/.*omninomics\.(com|app)$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin) || extra.includes(origin);
  return ok ? (origin || '*') : 'null';
}
function setCorsHeaders(req,res,extra={}){
  const headers={
    'Access-Control-Allow-Origin':corsOrigin(req),
    'Vary':'Origin',
    'Access-Control-Allow-Headers':'Content-Type, x-omni-cmc-key, x-cmc-api-key, x-coinmarketcap-key, x-omni-cg-key',
    'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
    ...extra
  };
  Object.entries(headers).forEach(([k,v])=>res.setHeader(k,v));
  if((req.method||'GET')==='OPTIONS'){res.status(204).send(''); return true;}
  return false;
}

// OMNINOMICS v5.2.3 — CoinMarketCap Market Context API
// Türkçe UI için hafif istihbarat katmanı. Karar motoruna bağlı değildir.
// Gerekli env: CMC_API_KEY veya COINMARKETCAP_API_KEY

const BASE = 'https://pro-api.coinmarketcap.com';
const UA = 'Omninomics/5.2.3 cmc-top100-marketcap';
const CACHE = globalThis.__OMNI_CMC_CACHE__ || new Map();
globalThis.__OMNI_CMC_CACHE__ = CACHE;

function envApiKey(){ return process.env.CMC_API_KEY || process.env.COINMARKETCAP_API_KEY || ''; }
function headerApiKey(req){
  return String(req?.headers?.['x-omni-cmc-key'] || req?.headers?.['x-cmc-api-key'] || req?.headers?.['x-coinmarketcap-key'] || '').trim();
}
function queryApiKey(req){
  // Son çare fallback. Normalde uygulama POST body/header kullanır; URL loglarında key görünmesin diye bunu UI tarafında varsayılan yapmıyoruz.
  return String(req?.query?.cmc_key || req?.query?.key || '').trim();
}
function bodyApiKey(req){
  try{
    const b = req?.body;
    if(!b) return '';
    if(typeof b === 'string'){
      const j = JSON.parse(b || '{}');
      return String(j.cmc_key || j.key || j.cmcApiKey || '').trim();
    }
    return String(b.cmc_key || b.key || b.cmcApiKey || '').trim();
  }catch{return ''}
}
function apiKey(reqOrKey){
  if(typeof reqOrKey === 'string') return reqOrKey.trim() || envApiKey();
  return headerApiKey(reqOrKey) || bodyApiKey(reqOrKey) || queryApiKey(reqOrKey) || envApiKey();
}
function keySig(k){ k=String(k||''); return k ? (k.slice(0,6)+':'+k.slice(-4)) : 'env'; }
function now(){ return Date.now(); }
function cacheGet(key, ttlMs){ const x=CACHE.get(key); if(!x) return null; if(now()-x.t>ttlMs) return null; return x.v; }
function cacheSet(key, v){ CACHE.set(key,{t:now(),v}); return v; }
function num(v){ const n=Number(v); return Number.isFinite(n)?n:null; }
function cleanLimit(v, d=100){ const n=Math.max(1,Math.min(1000,Number(v)||d)); return Math.round(n); }
function safeStr(v){ return String(v||'').replace(/[\u0000-\u001f<>]/g,'').trim(); }

async function getJson(path, params = {}, timeout = 8200, keyOverride = ''){
  const key = apiKey(keyOverride);
  if(!key) throw new Error('CMC_API_KEY tanımlı değil. Vercel Environment Variables içine CMC_API_KEY ekleyin.');
  const u = new URL(BASE + path);
  Object.entries(params).forEach(([k,v])=>{ if(v!==undefined && v!==null && v!=='') u.searchParams.set(k,String(v)); });
  const ctl = new AbortController();
  const id = setTimeout(()=>ctl.abort(), timeout);
  try{
    const r = await fetch(u, { signal: ctl.signal, headers: { 'Accept':'application/json', 'X-CMC_PRO_API_KEY': key, 'User-Agent': UA } });
    const text = await r.text();
    let json; try{ json = JSON.parse(text); }catch{ json = { raw: text.slice(0,500) }; }
    const cmcErrorCode = json?.status?.error_code;
    const hasCmcError = cmcErrorCode !== undefined && cmcErrorCode !== null && String(cmcErrorCode) !== '0';
    if(!r.ok || hasCmcError){
      const msg = json?.status?.error_message || json?.error || text.slice(0,240) || `HTTP ${r.status}`;
      throw new Error(`${path}: ${msg}`);
    }
    return json;
  } finally { clearTimeout(id); }
}

function unwrapQuote(x){ return x?.quote?.USD || x?.quote?.usd || {}; }
function normalizeListing(x){
  const q = unwrapQuote(x);
  const p1h = num(q.percent_change_1h);
  const p24 = num(q.percent_change_24h);
  const p7d = num(q.percent_change_7d);
  return {
    id: x.id,
    cmc_rank: num(x.cmc_rank),
    name: safeStr(x.name),
    symbol: safeStr(x.symbol).toUpperCase(),
    slug: safeStr(x.slug),
    price: num(q.price),
    market_cap: num(q.market_cap),
    volume_24h: num(q.volume_24h),
    percent_change_1h: p1h,
    percent_change_24h: p24,
    percent_change_7d: p7d,
    mover_abs_24h: Math.abs(p24 || 0),
    last_updated: q.last_updated || x.last_updated || null,
    display_only: true,
    decision_binding: 'DISABLED',
    decision_weight: 0
  };
}
function normalizeInfo(data){
  const out = {};
  Object.values(data || {}).forEach(x=>{
    if(!x) return;
    out[String(x.id)] = {
      id: x.id,
      name: safeStr(x.name),
      symbol: safeStr(x.symbol).toUpperCase(),
      slug: safeStr(x.slug),
      logo: x.logo || '',
      category: safeStr(x.category || ''),
      description: safeStr(x.description || '').slice(0, 420),
      date_added: x.date_added || null,
      platform: x.platform ? { id:x.platform.id, name:x.platform.name, symbol:x.platform.symbol, slug:x.platform.slug } : null,
      tags: Array.isArray(x.tags) ? x.tags.slice(0, 8).map(safeStr) : [],
      urls: x.urls || {}
    };
    if(x.symbol) out[String(x.symbol).toUpperCase()] = out[String(x.id)];
  });
  return out;
}
function normalizeGlobal(data){
  const q = data?.quote?.USD || data?.quote?.usd || {};
  return {
    active_cryptocurrencies: num(data?.active_cryptocurrencies),
    active_market_pairs: num(data?.active_market_pairs),
    active_exchanges: num(data?.active_exchanges),
    total_market_cap: num(q.total_market_cap),
    total_volume_24h: num(q.total_volume_24h),
    total_volume_24h_yesterday_percentage_change: num(q.total_volume_24h_yesterday_percentage_change),
    total_market_cap_yesterday_percentage_change: num(q.total_market_cap_yesterday_percentage_change),
    btc_dominance: num(data?.btc_dominance),
    eth_dominance: num(data?.eth_dominance),
    btc_dominance_24h_percentage_change: num(data?.btc_dominance_24h_percentage_change),
    eth_dominance_24h_percentage_change: num(data?.eth_dominance_24h_percentage_change),
    defi_volume_24h: num(data?.defi_volume_24h),
    stablecoin_volume_24h: num(data?.stablecoin_volume_24h),
    derivatives_volume_24h: num(data?.derivatives_volume_24h),
    last_updated: data?.last_updated || null
  };
}
function normalizeIndex(data){
  return {
    value: num(data?.value),
    value_24h_percentage_change: num(data?.value_24h_percentage_change),
    last_update: data?.last_update || data?.update_time || null,
    next_update: data?.next_update || null,
    constituents: Array.isArray(data?.constituents) ? data.constituents.slice(0,20).map(c=>({
      id:c.id, name:safeStr(c.name), symbol:safeStr(c.symbol).toUpperCase(), weight:num(c.weight), priceUsd:num(c.priceUsd), units:num(c.units), url:c.url||''
    })) : []
  };
}

async function safeCall(name, fn){
  try{ return { name, ok:true, data: await fn() }; }
  catch(e){ return { name, ok:false, error: e?.message || String(e) }; }
}

async function getTopMovers(limit=100, keyOverride='', force=false){
  // Kullanıcının istediği davranış: CMC ilk 100 listesini piyasa değerine göre getir.
  // Eski sürüm 24s hareket/volatiliteye göre çektiği için düşük hacimli ve market cap'i boş tokenlar üste çıkabiliyordu.
  const cacheKey = `top100_marketcap:${limit}:${keySig(keyOverride)}`;
  const c = !force ? cacheGet(cacheKey, 5*60*1000) : null; if(c) return c;
  const json = await getJson('/v1/cryptocurrency/listings/latest', {
    start:1,
    limit,
    convert:'USD',
    sort:'market_cap',
    sort_dir:'desc',
    cryptocurrency_type:'all'
  }, 8200, keyOverride);
  const raw = Array.isArray(json?.data) ? json.data : [];
  const items = raw.map(normalizeListing)
    .sort((a,b)=> (b.market_cap||0) - (a.market_cap||0) || (a.cmc_rank||999999) - (b.cmc_rank||999999))
    .slice(0, limit);
  return cacheSet(cacheKey, { items, count:items.length, sort_basis:'market_cap_desc', updated_at:new Date().toISOString() });
}


async function getMetadata(ids, keyOverride='', force=false){
  const clean = [...new Set((ids||[]).map(x=>String(x).replace(/[^0-9]/g,'')).filter(Boolean))].slice(0,100);
  if(!clean.length) return {};
  const cacheKey = `info:${clean.join(',')}:${keySig(keyOverride)}`;
  const c = !force ? cacheGet(cacheKey, 24*60*60*1000) : null; if(c) return c;
  const json = await getJson('/v2/cryptocurrency/info', { id: clean.join(',') }, 8200, keyOverride);
  return cacheSet(cacheKey, normalizeInfo(json?.data || {}));
}

async function getContext(limit=100, keyOverride='', force=false){
  const cacheKey = `context:${limit}:${keySig(keyOverride)}`;
  const c = !force ? cacheGet(cacheKey, 5*60*1000) : null; if(c) return c;
  const [global, fear, alt, cmc100, cmc20, movers] = await Promise.all([
    safeCall('global_metrics', async()=> normalizeGlobal((await getJson('/v1/global-metrics/quotes/latest', { convert:'USD' }, 8200, keyOverride)).data)),
    safeCall('fear_and_greed', async()=> (await getJson('/v3/fear-and-greed/latest', {}, 8200, keyOverride)).data),
    safeCall('altcoin_season', async()=> (await getJson('/v1/altcoin-season-index/latest', {}, 8200, keyOverride)).data),
    safeCall('cmc100', async()=> normalizeIndex((await getJson('/v3/index/cmc100-latest', {}, 8200, keyOverride)).data)),
    safeCall('cmc20', async()=> normalizeIndex((await getJson('/v3/index/cmc20-latest', {}, 8200, keyOverride)).data)),
    safeCall('top_movers', async()=> getTopMovers(limit, keyOverride, force))
  ]);
  const ids = movers.ok ? movers.data.items.map(x=>x.id).filter(Boolean).slice(0,100) : [];
  const meta = await safeCall('metadata', async()=> getMetadata(ids, keyOverride, force));
  const errors = [global,fear,alt,cmc100,cmc20,movers,meta].filter(x=>!x.ok).map(x=>`${x.name}: ${x.error}`);
  const result = {
    ok: errors.length < 6,
    language: 'tr',
    display_only: true,
    decision_binding: 'DISABLED',
    decision_weight: 0,
    provider: 'CoinMarketCap',
    updated_at: new Date().toISOString(),
    note: errors.join(' | '),
    global_metrics: global.ok ? global.data : null,
    fear_and_greed: fear.ok ? fear.data : null,
    altcoin_season: alt.ok ? alt.data : null,
    cmc100: cmc100.ok ? cmc100.data : null,
    cmc20: cmc20.ok ? cmc20.data : null,
    top_movers: movers.ok ? movers.data.items : [],
    top100_sort_basis: movers.ok ? movers.data.sort_basis : 'market_cap_desc',
    metadata: meta.ok ? meta.data : {},
    errors
  };
  return cacheSet(cacheKey, result);
}


// v6.2.1: CMC key yoksa ücretsiz CoinGecko fallback.
const GECKO_BASE = 'https://api.coingecko.com/api/v3';
async function getGeckoJson(path, params = {}, timeout = 8200){
  const u = new URL(GECKO_BASE + path);
  Object.entries(params).forEach(([k,v])=>{ if(v!==undefined && v!==null && v!=='') u.searchParams.set(k,String(v)); });
  const ctl = new AbortController();
  const id = setTimeout(()=>ctl.abort(), timeout);
  try{
    const r = await fetch(u, { signal: ctl.signal, headers: { 'Accept':'application/json', 'User-Agent':'Omninomics/6.2.1 coingecko-fallback' } });
    const text = await r.text();
    let json; try{ json = JSON.parse(text); }catch{ json = { raw:text.slice(0,500) }; }
    if(!r.ok) throw new Error(json?.error || json?.status?.error_message || text.slice(0,240) || `HTTP ${r.status}`);
    return json;
  } finally { clearTimeout(id); }
}
function geckoListing(x, rank){
  return {
    id: x.id,
    cmc_rank: num(x.market_cap_rank) || rank,
    name: safeStr(x.name),
    symbol: safeStr(x.symbol).toUpperCase(),
    slug: safeStr(x.id),
    price: num(x.current_price),
    market_cap: num(x.market_cap),
    volume_24h: num(x.total_volume),
    percent_change_1h: num(x.price_change_percentage_1h_in_currency),
    percent_change_24h: num(x.price_change_percentage_24h_in_currency ?? x.price_change_percentage_24h),
    percent_change_7d: num(x.price_change_percentage_7d_in_currency),
    mover_abs_24h: Math.abs(num(x.price_change_percentage_24h_in_currency ?? x.price_change_percentage_24h) || 0),
    last_updated: x.last_updated || null,
    logo: x.image || '',
    display_only: true,
    decision_binding: 'DISABLED',
    decision_weight: 0
  };
}
async function getGeckoTop100(limit=100, force=false){
  const cacheKey = `gecko_top100:${limit}`;
  const c = !force ? cacheGet(cacheKey, 60*1000) : null; if(c) return c;
  const arr = await getGeckoJson('/coins/markets', {
    vs_currency:'usd', order:'market_cap_desc', per_page:Math.min(250,limit), page:1, sparkline:false,
    price_change_percentage:'1h,24h,7d'
  }, 9000);
  const items = (Array.isArray(arr)?arr:[]).map((x,i)=>geckoListing(x,i+1)).sort((a,b)=>(b.market_cap||0)-(a.market_cap||0)).slice(0,limit);
  return cacheSet(cacheKey, {items, count:items.length, sort_basis:'market_cap_desc', updated_at:new Date().toISOString()});
}
async function getGeckoContext(limit=100, force=false){
  const cacheKey = `gecko_context:${limit}`;
  const c = !force ? cacheGet(cacheKey, 90*1000) : null; if(c) return c;
  const [global, top] = await Promise.all([
    safeCall('coingecko_global', async()=> await getGeckoJson('/global', {}, 8200)),
    safeCall('coingecko_top100', async()=> await getGeckoTop100(limit, force))
  ]);
  const g = global.ok ? global.data?.data || {} : {};
  const qVol = g.total_volume || {};
  const qMc = g.total_market_cap || {};
  const pct = g.market_cap_percentage || {};
  const stable = (top.ok ? top.data.items : []).filter(x=>['USDT','USDC','DAI','FDUSD','TUSD','USDE'].includes(String(x.symbol).toUpperCase()));
  const global_metrics = {
    active_cryptocurrencies: num(g.active_cryptocurrencies),
    active_market_pairs: num(g.markets),
    active_exchanges: null,
    total_market_cap: num(qMc.usd),
    total_volume_24h: num(qVol.usd),
    total_volume_24h_yesterday_percentage_change: null,
    total_market_cap_yesterday_percentage_change: num(g.market_cap_change_percentage_24h_usd),
    btc_dominance: num(pct.btc),
    eth_dominance: num(pct.eth),
    btc_dominance_24h_percentage_change: null,
    eth_dominance_24h_percentage_change: null,
    stablecoin_volume_24h: stable.reduce((s,x)=>s+(x.volume_24h||0),0),
    stablecoin_market_cap: stable.reduce((s,x)=>s+(x.market_cap||0),0),
    last_updated: g.updated_at ? new Date(g.updated_at*1000).toISOString() : new Date().toISOString()
  };
  const errors = [global,top].filter(x=>!x.ok).map(x=>`${x.name}: ${x.error}`);
  return cacheSet(cacheKey, {
    ok: top.ok || global.ok,
    language:'tr', provider:'CoinGecko Free', fallback_from:'CoinMarketCap', display_only:true, decision_binding:'DISABLED', decision_weight:0,
    updated_at:new Date().toISOString(), note: errors.join(' | '), global_metrics,
    fear_and_greed:null, altcoin_season:null, cmc100:null, cmc20:null,
    top_movers: top.ok ? top.data.items : [], top100_sort_basis:'market_cap_desc', metadata:{}, errors
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=900');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  try{
    const mode = String(req.query?.mode || 'context').toLowerCase();
    const limit = cleanLimit(req.query?.limit, 100);
    const force = String(req.query?.force || req.query?.nocache || '') === '1';
    const requestKey = apiKey(req);
    if(!requestKey){
      // API anahtarı yoksa ücretli CMC yerine ücretsiz CoinGecko fallback devreye girer.
      if(mode === 'movers'){
        const movers = await getGeckoTop100(Math.min(limit,100), force);
        return res.status(200).json({ ok:true, language:'tr', provider:'CoinGecko Free', fallback_from:'CoinMarketCap', display_only:true, decision_binding:'DISABLED', decision_weight:0, updated_at:new Date().toISOString(), top_movers:movers.items, top100_sort_basis:movers.sort_basis||'market_cap_desc', metadata:{} });
      }
      return res.status(200).json(await getGeckoContext(Math.min(limit,100), force));
    }
    if(mode === 'movers'){
      const movers = await getTopMovers(Math.min(limit,100), requestKey, force);
      const meta = await getMetadata(movers.items.map(x=>x.id), requestKey, force);
      return res.status(200).json({ ok:true, language:'tr', provider:'CoinMarketCap', display_only:true, decision_binding:'DISABLED', decision_weight:0, updated_at:new Date().toISOString(), top_movers:movers.items, top100_sort_basis:movers.sort_basis||'market_cap_desc', metadata:meta });
    }
    const ctx = await getContext(Math.min(limit,100), requestKey, force);
    return res.status(200).json(ctx);
  }catch(e){
    try{
      const mode = String(req.query?.mode || 'context').toLowerCase();
      const limit = cleanLimit(req.query?.limit, 100);
      const force = String(req.query?.force || req.query?.nocache || '') === '1';
      if(mode === 'movers'){
        const movers = await getGeckoTop100(Math.min(limit,100), force);
        return res.status(200).json({ ok:true, language:'tr', provider:'CoinGecko Free', fallback_from:'CoinMarketCap', cmc_error:e?.message||String(e), display_only:true, decision_binding:'DISABLED', decision_weight:0, updated_at:new Date().toISOString(), top_movers:movers.items, top100_sort_basis:movers.sort_basis||'market_cap_desc', metadata:{} });
      }
      const ctx = await getGeckoContext(Math.min(limit,100), force);
      ctx.cmc_error = e?.message || String(e);
      return res.status(200).json(ctx);
    }catch(ge){
      return res.status(200).json({ ok:false, language:'tr', provider:'CoinMarketCap/CoinGecko', display_only:true, decision_binding:'DISABLED', decision_weight:0, error:e?.message||String(e), fallback_error:ge?.message||String(ge), global_metrics:null, fear_and_greed:null, altcoin_season:null, cmc100:null, cmc20:null, top_movers:[], metadata:{} });
    }
  }
};
