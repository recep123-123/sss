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

// OMNINOMICS v7.3.4 — News Pulse Engine / News Page Fix
// Sources: CryptoPanic (optional key), CryptoCompare, GDELT, RSS, NewsAPI (optional key), FreeNewsApi/Finnhub fallback.
// Policy: display-only. News never changes LONG/SHORT/WAIT. It produces sentiment/impact/relevance labels for UI only.

const DEFAULT_TIMEOUT = 6200;
const UA = 'Omninomics/7.3.3 news-pulse-display-only';
const TRANSLATION_CACHE = globalThis.__OMNI_NEWS_TRANSLATION_CACHE__ || new Map();
const RESPONSE_CACHE = globalThis.__OMNI_NEWS_RESPONSE_CACHE__ || new Map();
globalThis.__OMNI_NEWS_TRANSLATION_CACHE__ = TRANSLATION_CACHE;
globalThis.__OMNI_NEWS_RESPONSE_CACHE__ = RESPONSE_CACHE;

function timeoutFetch(url, opts = {}, ms = DEFAULT_TIMEOUT) {
  const ctl = new AbortController();
  const id = setTimeout(() => ctl.abort(), ms);
  return fetch(url, { ...opts, signal: ctl.signal }).finally(() => clearTimeout(id));
}
function cleanSymbol(s) { return String(s || 'BTCUSDT').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24) || 'BTCUSDT'; }
function baseAsset(symbol) { return cleanSymbol(symbol).replace(/USDT$|USD$|BUSD$|USDC$|TRY$|EUR$/g, '') || 'BTC'; }
function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/').replace(/&nbsp;/g, ' ');
}
function safeText(v) { return decodeHtmlEntities(String(v || '')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(); }
function safeUrl(v) { try { const u = new URL(String(v || '')); return ['https:', 'http:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } }
function clamp(n,min=0,max=100){ n=Number(n); return Number.isFinite(n)?Math.max(min,Math.min(max,n)):min; }
async function mapLimit(items, limit, fn) {
  const arr = Array.from(items || []), out = new Array(arr.length); let next = 0;
  async function worker(){ while(next < arr.length){ const i = next++; out[i] = await fn(arr[i], i); } }
  await Promise.all(Array.from({ length: Math.min(Math.max(1, limit || 3), arr.length || 1) }, worker));
  return out;
}

const ASSET_NAMES = {
  BTC:['btc','bitcoin','bitcoin etf','satoshi'], ETH:['eth','ethereum','ether','spot ether','ethereum etf'],
  SOL:['sol','solana'], BNB:['bnb','binance coin','binance'], XRP:['xrp','ripple'], ADA:['ada','cardano'],
  DOGE:['doge','dogecoin'], AVAX:['avax','avalanche'], LINK:['link','chainlink'], DOT:['dot','polkadot'],
  MATIC:['matic','polygon'], POL:['pol','polygon'], TON:['ton','toncoin'], TRX:['trx','tron'], LTC:['ltc','litecoin'],
  BCH:['bch','bitcoin cash'], UNI:['uni','uniswap'], APT:['apt','aptos'], ARB:['arb','arbitrum'], OP:['op','optimism'],
  NEAR:['near','near protocol'], INJ:['inj','injective'], ATOM:['atom','cosmos'], FIL:['fil','filecoin'],
  SUI:['sui'], SEI:['sei'], TIA:['tia','celestia'], PEPE:['pepe'], WIF:['wif','dogwifhat']
};
function coinTerms(symbol){ const b=baseAsset(symbol); return [...new Set([b.toLowerCase(), ...(ASSET_NAMES[b]||[]), 'crypto', 'bitcoin', 'ethereum'])]; }
function detectCoins(text){
  const t = ` ${String(text||'').toLowerCase()} `;
  const out = [];
  for(const [sym, terms] of Object.entries(ASSET_NAMES)){
    if(terms.some(term => new RegExp(`(^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}([^a-z0-9]|$)`, 'i').test(t))) out.push(sym);
  }
  return [...new Set(out)].slice(0,8);
}
function relevanceScore(text, symbol){
  const base = baseAsset(symbol), t = String(text||'').toLowerCase(); let s = 0;
  const terms = ASSET_NAMES[base] || [base.toLowerCase()];
  if(new RegExp(`(^|[^a-z0-9])${base.toLowerCase()}([^a-z0-9]|$)`, 'i').test(t)) s += 45;
  for(const term of terms){ if(t.includes(term.toLowerCase())) s += term.length <= 4 ? 18 : 28; }
  if(/bitcoin|btc|ethereum|eth|crypto|cryptocurrency|blockchain|stablecoin|defi|exchange|binance|coinbase/.test(t)) s += 18;
  if(/fed|fomc|cpi|pce|inflation|rate|treasury|dollar|dxy|nasdaq|oil|war|sanction|tariff|sec|etf/.test(t)) s += 12;
  return clamp(s,0,100);
}
function sourceWeight(provider, source){
  const p = String(provider||'').toLowerCase(), s = String(source||'').toLowerCase();
  if(p.includes('cryptopanic')) return 24;
  if(p.includes('cryptocompare')) return 19;
  if(p.includes('gdelt')) return 14;
  if(p.includes('rss')) return 12;
  if(p.includes('newsapi')) return 12;
  if(/coindesk|cointelegraph|decrypt|the block|cnbc|yahoo|investing/.test(s)) return 15;
  return 8;
}
function sentimentRaw(text){
  const t = String(text||'').toLowerCase(); let s = 0;
  const neg = [
    [/hack|exploit|breach|stolen|outage|halt|depeg|fraud|bankrupt|insolvency/g, -34],
    [/lawsuit|probe|investigation|sec charges|sanction|ban|delist|regulatory crackdown/g, -28],
    [/war|attack|missile|tariff|oil shock|default|crash|sell[- ]off|liquidation/g, -25],
    [/bearish|plunge|slump|drop|falls|warning|risk/g, -16]
  ];
  const pos = [
    [/approve|approved|approval|etf inflow|record inflow|adoption|partnership|listing/g, 28],
    [/upgrade|mainnet|surge|rally|breakout|bullish|all[- ]time high|ath/g, 22],
    [/rate cut|dovish|easing|liquidity|buyback/g, 16]
  ];
  for(const [rx,w] of neg){ const m=t.match(rx); if(m) s += w * Math.min(3,m.length); }
  for(const [rx,w] of pos){ const m=t.match(rx); if(m) s += w * Math.min(3,m.length); }
  return Math.max(-100, Math.min(100, s));
}
function sentimentLabel(score, text){
  const t=String(text||'').toLowerCase();
  if(/fed|fomc|cpi|pce|inflation|rate|treasury|dollar|dxy|oil|war|tariff|sanction/.test(t) && Math.abs(score)<45) return 'macro-risk';
  if(score >= 18) return 'bullish';
  if(score <= -18) return 'bearish';
  return 'neutral';
}
function severityFromSentiment(score, text){
  const label=sentimentLabel(score,text); if(label==='bullish') return 'bull'; if(label==='bearish') return 'bear'; if(label==='macro-risk') return 'warn'; return 'info';
}
function classify(text) { return severityFromSentiment(sentimentRaw(text), text); }
function impactScore(text) {
  const t = String(text || '').toLowerCase(); let s = 12;
  if (/breaking|urgent|exclusive|just in|live/.test(t)) s += 18;
  if (/fed|fomc|cpi|pce|nfp|payroll|treasury|yields|rate|inflation|dollar|dxy/.test(t)) s += 30;
  if (/sec|etf|blackrock|microstrategy|coinbase|binance|lawsuit|regulation|approval/.test(t)) s += 28;
  if (/hack|exploit|war|attack|oil|iran|israel|china|tariff|sanction|bankrupt|depeg|delist|liquidation/.test(t)) s += 36;
  if (/bitcoin|btc|ethereum|eth|crypto|cryptocurrency|blockchain|stablecoin/.test(t)) s += 18;
  return clamp(s, 0, 100);
}
function importanceLabel(score){ if(score>=82) return 'HIGH IMPACT'; if(score>=64) return 'WATCH'; if(score>=45) return 'MEDIUM'; return 'LOW'; }
function severityLabel(sev) { return ({ bear: 'RİSK', bull: 'POZİTİF', warn: 'DİKKAT', info: 'BİLGİ' })[sev] || 'BİLGİ'; }
function gdeltDateToISO(v) {
  const s = String(v || '');
  if (/^\d{14}$/.test(s)) return `${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}T${s.slice(8,10)}:${s.slice(10,12)}:${s.slice(12,14)}Z`;
  if (/^\d{8}T\d{6}Z?$/.test(s)) return `${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}T${s.slice(9,11)}:${s.slice(11,13)}:${s.slice(13,15)}Z`;
  const d = new Date(s); return Number.isFinite(d.getTime()) ? d.toISOString() : new Date().toISOString();
}
function defaultDescription(item) {
  const sev = severityLabel(item.severity), src = item.source || item.provider || 'haber kaynağı';
  const impact = Number.isFinite(item.impact_score) ? item.impact_score : (Number.isFinite(item.impact) ? item.impact : impactScore(item.title || ''));
  return `${sev} · Kaynak: ${src} · Etki skoru: ${impact}/100 · Haber yalnızca ekranda gösterilir, karar motoruna etkisi 0%.`;
}
function isProbablySystemMessage(x) {
  const src = String(x.source || x.provider || '').toLowerCase(); const t = String(x.title || '').toLowerCase();
  return /fallback|system|omni|note/.test(src) || /haber akışı karar motoruna|ücretsiz haber omurgası|karar ağırlığı|çeviri anahtarı/.test(t);
}
function isMarketRelevant(x, symbol='BTCUSDT') {
  const t = `${x.title || ''} ${x.description || ''}`.toLowerCase(); if (isProbablySystemMessage(x)) return false;
  return relevanceScore(t, symbol) >= 12 || /stocks|market|liquidity|risk assets|central bank/.test(t);
}
function titleKey(title){ return safeText(title).toLowerCase().replace(/[^a-z0-9ığüşöç ]/gi, ' ').replace(/\b(the|a|an|to|of|and|for|in|on|as|with|from|is|are)\b/g,' ').replace(/\s+/g,' ').trim().slice(0,145); }
function normalizeItem(x, symbol='BTCUSDT') {
  const title = safeText(x.title || x.text || '');
  const description = safeText(x.description || x.summary || x.subtitle || x.excerpt || '');
  const text = `${title} ${description}`;
  const sent = Number.isFinite(x.sentiment_score) ? clamp(x.sentiment_score,-100,100) : sentimentRaw(text);
  const impact = Number.isFinite(x.impact_score) ? clamp(x.impact_score) : (Number.isFinite(x.impact) ? clamp(x.impact) : impactScore(text));
  const relevance = Number.isFinite(x.relevance_score) ? clamp(x.relevance_score) : relevanceScore(text, symbol);
  const sw = sourceWeight(x.provider, x.source);
  const freshnessMs = Date.now() - (new Date(x.created_at || x.published_at || Date.now()).getTime() || Date.now());
  const freshness = clamp(26 - freshnessMs / 3600000 * 3, 0, 26);
  const confidence = clamp(35 + sw + Math.min(20, Math.abs(sent)/3) + Math.min(20, impact/5));
  const pulse = clamp(impact * 0.42 + relevance * 0.28 + confidence * 0.18 + freshness * 0.12 + sw * 0.2);
  const raw = { ...x, title, description };
  raw.url = safeUrl(raw.url || raw.link || raw.guid || '');
  raw.created_at = new Date(raw.created_at || raw.published_at || raw.publishedAt || Date.now()).toISOString();
  raw.sentiment_score = sent;
  raw.sentiment_label = raw.sentiment_label || sentimentLabel(sent, text);
  raw.severity = raw.severity || severityFromSentiment(sent, text);
  raw.impact_score = impact;
  raw.impact = impact;
  raw.relevance_score = relevance;
  raw.confidence = confidence;
  raw.pulse_score = pulse;
  raw.importance = raw.importance || importanceLabel(impact);
  raw.coin_tags = Array.isArray(raw.coin_tags) ? raw.coin_tags.slice(0,8) : detectCoins(text);
  raw.symbol_focus = cleanSymbol(symbol);
  raw.display_only = true;
  raw.decision_weight = 0;
  raw.decision_binding = 'DISABLED';
  raw.title_original = title;
  raw.description_original = description;
  raw.title_tr = raw.title_tr || '';
  raw.description_tr = raw.description_tr || '';
  raw.title_display = raw.title_display || title;
  raw.description_display = raw.description_display || description || defaultDescription(raw);
  raw.source_count = Number(raw.source_count || 1);
  raw.sources = Array.isArray(raw.sources) ? raw.sources : [raw.source || raw.provider || 'Kaynak'];
  raw.dedupe_key = titleKey(title);
  return raw;
}
function mergeDuplicate(a,b){
  const newer = (new Date(b.created_at).getTime()||0) > (new Date(a.created_at).getTime()||0) ? b : a;
  const older = newer === b ? a : b;
  const merged = { ...older, ...newer };
  merged.sources = [...new Set([...(a.sources||[]), ...(b.sources||[]), a.source, b.source].filter(Boolean))].slice(0,6);
  merged.source_count = Math.max(Number(a.source_count||1), Number(b.source_count||1), merged.sources.length);
  merged.impact_score = clamp(Math.max(a.impact_score||0,b.impact_score||0) + Math.min(10, (merged.source_count-1)*4));
  merged.impact = merged.impact_score;
  merged.confidence = clamp(Math.max(a.confidence||0,b.confidence||0) + Math.min(12, (merged.source_count-1)*5));
  merged.pulse_score = clamp(Math.max(a.pulse_score||0,b.pulse_score||0) + Math.min(12, (merged.source_count-1)*4));
  merged.importance = importanceLabel(merged.impact_score);
  merged.coin_tags = [...new Set([...(a.coin_tags||[]), ...(b.coin_tags||[])])].slice(0,8);
  return merged;
}
function uniqueItems(items, symbol, mode='global') {
  const byKey = new Map();
  for(const raw of (items || [])){
    if(!raw || !(raw.title || raw.text)) continue;
    const item = normalizeItem(raw, symbol);
    if(!isMarketRelevant(item, symbol)) continue;
    const key = item.dedupe_key; if(!key || key.length < 8) continue;
    const prev = byKey.get(key); byKey.set(key, prev ? mergeDuplicate(prev, item) : item);
  }
  let arr = [...byKey.values()];
  if(mode === 'critical') arr = arr.filter(x => (x.impact_score||0) >= 62 || (x.importance||'').includes('HIGH'));
  if(mode === 'coin') arr = arr.filter(x => (x.relevance_score||0) >= 25 || (x.coin_tags||[]).includes(baseAsset(symbol)));
  return arr.sort((a,b) => {
    const ps = (b.pulse_score||0) - (a.pulse_score||0); if(Math.abs(ps)>0.1) return ps;
    return (new Date(b.created_at).getTime()||0) - (new Date(a.created_at).getTime()||0);
  });
}

function translationProvider() {
  const forced = String(process.env.NEWS_TRANSLATION_PROVIDER || '').toLowerCase().trim(); if (forced && forced !== 'auto') return forced;
  if (process.env.GOOGLE_TRANSLATE_API_KEY) return 'google'; if (process.env.LIBRETRANSLATE_URL) return 'libre';
  return 'mymemory';
}
async function translateWithGoogle(text, target) {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY || ''; if (!key) throw new Error('GOOGLE_TRANSLATE_API_KEY yok');
  const r = await timeoutFetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, { method:'POST', headers:{'content-type':'application/json; charset=utf-8', accept:'application/json', 'user-agent':UA}, body:JSON.stringify({q:text,target,format:'text'}) }, 5000);
  const j = await r.json().catch(()=>({})); if(!r.ok) throw new Error(`Google Translate HTTP ${r.status}`); return safeText(j?.data?.translations?.[0]?.translatedText || '');
}
async function translateWithLibre(text, target) {
  const base = String(process.env.LIBRETRANSLATE_URL || '').replace(/\/$/, ''); if(!base) throw new Error('LIBRETRANSLATE_URL yok');
  const body = { q:text, source:'auto', target, format:'text' }; if(process.env.LIBRETRANSLATE_API_KEY) body.api_key = process.env.LIBRETRANSLATE_API_KEY;
  const r = await timeoutFetch(`${base}/translate`, { method:'POST', headers:{'content-type':'application/json; charset=utf-8', accept:'application/json', 'user-agent':UA}, body:JSON.stringify(body) }, 5200);
  const j = await r.json().catch(()=>({})); if(!r.ok) throw new Error(`LibreTranslate HTTP ${r.status}`); return safeText(j.translatedText || '');
}
async function translateWithMyMemory(text, target) {
  text = safeText(text).slice(0, 430); if(!text) return '';
  const email = process.env.MYMEMORY_EMAIL || process.env.NEWS_TRANSLATION_EMAIL || ''; const key = process.env.MYMEMORY_API_KEY || '';
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${encodeURIComponent(target)}&mt=1${email ? `&de=${encodeURIComponent(email)}` : ''}${key ? `&key=${encodeURIComponent(key)}` : ''}`;
  const r = await timeoutFetch(url, { headers:{accept:'application/json','user-agent':UA} }, 4200);
  const j = await r.json().catch(()=>({})); if(!r.ok) throw new Error(`MyMemory HTTP ${r.status}`); return safeText(j?.responseData?.translatedText || '');
}
async function translateText(text, target='tr') {
  text = safeText(text); if(!text || target === 'en') return { text, provider:'none', translated:false };
  const provider = translationProvider(); if(['none','off','disabled'].includes(provider)) return { text, provider:'none', translated:false };
  const cacheKey = `${provider}:${target}:${text}`; if(TRANSLATION_CACHE.has(cacheKey)) return { text:TRANSLATION_CACHE.get(cacheKey), provider, translated:true, cached:true };
  let translated = '';
  if(provider==='google') translated = await translateWithGoogle(text, target);
  else if(provider==='libre') translated = await translateWithLibre(text, target);
  else if(provider==='mymemory') translated = await translateWithMyMemory(text, target);
  else throw new Error(`Bilinmeyen çeviri sağlayıcı: ${provider}`);
  translated = safeText(translated) || text; TRANSLATION_CACHE.set(cacheKey, translated);
  if(TRANSLATION_CACHE.size > 700) TRANSLATION_CACHE.delete(TRANSLATION_CACHE.keys().next().value);
  return { text: translated, provider, translated: translated !== text };
}
async function translateItems(items, lang) {
  const target = String(lang || process.env.NEWS_LANGUAGE || 'tr').toLowerCase().slice(0, 5);
  const provider = translationProvider(); const errors = []; const slice = (items || []).slice(0, 24);
  const out = await mapLimit(slice, Number(process.env.NEWS_TRANSLATION_CONCURRENCY || 4), async raw => {
    const item = normalizeItem(raw, raw.symbol_focus || 'BTCUSDT'); const descOriginal = item.description_original || defaultDescription(item);
    item.language = target; item.translation_provider = provider; item.translated = false;
    if(target === 'tr' && !['none','off','disabled'].includes(provider)){
      try{
        const combined = `${item.title_original}\n---OMNI_DESC---\n${descOriginal}`;
        const res = await translateText(combined, 'tr');
        const parts = String(res.text || '').split(/\n---OMNI_DESC---\n|---OMNI_DESC---/);
        item.title_tr = safeText(parts[0] || item.title_original); item.description_tr = safeText(parts.slice(1).join(' ') || descOriginal);
        item.title_display = item.title_tr; item.description_display = item.description_tr; item.translated = Boolean(res.translated); item.translation_provider = res.provider || provider;
      }catch(e){ errors.push(e.message || String(e)); item.title_display=item.title_original; item.description_display=descOriginal; item.translation_provider='translation_failed'; }
    } else { item.title_display = target === 'tr' ? item.title_tr || item.title_original : item.title_original; item.description_display = target === 'tr' ? item.description_tr || descOriginal : descOriginal; }
    return item;
  });
  return { items: out, errors:[...new Set(errors)].slice(0,3), provider };
}

async function gdeltQuery(query, label) {
  const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=ArtList&format=json&maxrecords=30&sort=DateDesc&timespan=24h`;
  const r = await timeoutFetch(url, { headers:{accept:'application/json','user-agent':UA} }, 5400);
  const j = await r.json().catch(()=>({})); if(!r.ok) throw new Error(`GDELT ${label} HTTP ${r.status}`);
  return (j.articles || []).slice(0, 30).map(a => ({ source:a.domain || a.sourceCountry || 'GDELT', provider:'GDELT', title:a.title || '', description:a.description || a.summary || '', url:a.url || '', created_at:gdeltDateToISO(a.seendate || a.date) }));
}
async function gdelt(symbol) {
  const base = baseAsset(symbol); const terms = coinTerms(symbol).slice(0,5).join(' OR ');
  const queries = [`(${terms})`, '(Federal Reserve OR Fed OR FOMC OR CPI OR PCE OR inflation OR Treasury OR Nasdaq OR dollar OR oil OR SEC OR ETF)'];
  if(!['BTC','ETH'].includes(base)) queries.unshift(`(${base} OR ${base.toLowerCase()} OR crypto)`);
  const settled = await Promise.allSettled(queries.map((q,i)=>gdeltQuery(q, `q${i+1}`))); const out=[], errors=[];
  for(const s of settled){ if(s.status==='fulfilled') out.push(...s.value); else errors.push(s.reason?.message || String(s.reason)); }
  if(!out.length && errors.length) throw new Error(errors.join('; ')); return out;
}
async function cryptoCompareNews() {
  const url = 'https://min-api.cryptocompare.com/data/v2/news/?lang=EN&categories=BTC,ETH,Market,Regulation,Blockchain&excludeCategories=Sponsored';
  const headers = { accept:'application/json', 'user-agent':UA }; if(process.env.CRYPTOCOMPARE_API_KEY) headers.authorization = `Apikey ${process.env.CRYPTOCOMPARE_API_KEY}`;
  const r = await timeoutFetch(url, { headers }, 4800); const j = await r.json().catch(()=>({}));
  if(!r.ok || j.Response === 'Error') throw new Error(`CryptoCompare ${r.status} ${j.Message || ''}`.trim());
  return (Array.isArray(j.Data) ? j.Data : []).slice(0, 30).map(a => ({ source:a.source_info?.name || a.source || 'CryptoCompare', provider:'CryptoCompare', title:a.title || '', description:a.body || '', url:a.url || '', created_at:a.published_on ? new Date(a.published_on*1000).toISOString() : new Date().toISOString(), coin_tags:Array.isArray(a.categories)?a.categories:undefined }));
}
async function cryptoPanic(symbol) {
  const token = process.env.CRYPTOPANIC_API_KEY || process.env.CRYPTOPANIC_AUTH_TOKEN || process.env.CRYPTOPANIC_TOKEN || '';
  if(!token) return [];
  const base = baseAsset(symbol);
  const currencies = ['BTC','ETH'].includes(base) ? base : `${base},BTC,ETH`;
  const url = `https://cryptopanic.com/api/v1/posts/?auth_token=${encodeURIComponent(token)}&public=true&kind=news&currencies=${encodeURIComponent(currencies)}&filter=hot`;
  const r = await timeoutFetch(url, { headers:{accept:'application/json','user-agent':UA} }, 5200);
  const j = await r.json().catch(()=>({})); if(!r.ok) throw new Error(`CryptoPanic HTTP ${r.status}`);
  const rows = Array.isArray(j.results) ? j.results : [];
  return rows.slice(0, 30).map(a => {
    const votes = a.votes || {}; const pos = Number(votes.positive||0), neg = Number(votes.negative||0), imp = Number(votes.important||0), liked = Number(votes.liked||0), disliked = Number(votes.disliked||0);
    const sent = clamp((pos + liked) * 12 - (neg + disliked) * 12, -100, 100);
    const impact = clamp(35 + imp * 16 + (a.kind === 'news' ? 8 : 0) + (a.currencies?.length ? 8 : 0));
    return { source:a.source?.title || a.source?.domain || 'CryptoPanic', provider:'CryptoPanic', title:a.title || '', description:a.metadata?.description || a.domain || '', url:a.url || a.slug && `https://cryptopanic.com/news/${a.slug}` || '', created_at:a.published_at || new Date().toISOString(), sentiment_score:sent, impact_score:impact, coin_tags:(a.currencies||[]).map(c=>String(c.code||c.title||'').toUpperCase()).filter(Boolean) };
  });
}
function tag(xml, name) { const m = String(xml || '').match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i')); return safeText(m ? m[1] : ''); }
async function rssFeed(url, provider) {
  const r = await timeoutFetch(url, { headers:{accept:'application/rss+xml, application/xml, text/xml, */*','user-agent':UA} }, 5200);
  const xml = await r.text(); if(!r.ok) throw new Error(`${provider} RSS HTTP ${r.status}`);
  let chunks = xml.split(/<item\b/i).slice(1).map(x => '<item' + x.split(/<\/item>/i)[0] + '</item>');
  if(!chunks.length) chunks = xml.split(/<entry\b/i).slice(1).map(x => '<entry' + x.split(/<\/entry>/i)[0] + '</entry>');
  return chunks.slice(0, 18).map(it => ({ source:provider, provider:'RSS', title:tag(it,'title'), description:tag(it,'description') || tag(it,'summary') || tag(it,'content:encoded'), url:tag(it,'link') || tag(it,'guid'), created_at:new Date(tag(it,'pubDate') || tag(it,'updated') || tag(it,'published') || Date.now()).toISOString() }));
}
async function rssNews(symbol) {
  const base = baseAsset(symbol);
  const q = encodeURIComponent([base, 'crypto OR bitcoin OR ethereum OR fed OR cpi OR sec etf'].join(' '));
  const feeds = [
    ['CoinDesk', 'https://www.coindesk.com/arc/outboundfeeds/rss/'], ['Cointelegraph', 'https://cointelegraph.com/rss'],
    ['Decrypt', 'https://decrypt.co/feed'], ['CNBC Markets', 'https://www.cnbc.com/id/100003114/device/rss/rss.html'],
    ['Yahoo Finance BTC', 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=BTC-USD&region=US&lang=en-US'],
    ['Yahoo Finance ETH', 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=ETH-USD&region=US&lang=en-US'],
    ['Google News Query', `https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`]
  ];
  if(!['BTC','ETH'].includes(base)) feeds.push([`Yahoo Finance ${base}`, `https://feeds.finance.yahoo.com/rss/2.0/headline?s=${encodeURIComponent(base)}-USD&region=US&lang=en-US`]);
  const settled = await Promise.allSettled(feeds.map(([name,url])=>rssFeed(url,name))); const out=[], errors=[];
  for(const s of settled){ if(s.status==='fulfilled') out.push(...s.value); else errors.push(s.reason?.message || String(s.reason)); }
  if(!out.length && errors.length) throw new Error(errors.join('; ')); return out;
}
async function newsApi(symbol) {
  const token = process.env.NEWSAPI_KEY || process.env.NEWS_API_KEY || ''; if(!token) return [];
  const query = `${baseAsset(symbol)} OR bitcoin OR ethereum OR crypto OR Fed OR CPI OR SEC OR ETF`;
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=25`;
  const r = await timeoutFetch(url, { headers:{accept:'application/json','user-agent':UA,'x-api-key':token} }, 5000);
  const j = await r.json().catch(()=>({})); if(!r.ok || j.status === 'error') throw new Error(`NewsAPI HTTP ${r.status} ${j.message || ''}`.trim());
  return (Array.isArray(j.articles) ? j.articles : []).map(a => ({ source:a.source?.name || 'NewsAPI', provider:'NewsAPI', title:a.title || '', description:a.description || a.content || '', url:a.url || '', created_at:a.publishedAt || new Date().toISOString() }));
}
async function freeNewsApi(symbol) {
  const token = process.env.FREENEWS_API_KEY || process.env.FREE_NEWS_API_KEY || ''; if(!token) return [];
  const base = baseAsset(symbol).toLowerCase(); const terms = encodeURIComponent(`${base} bitcoin ethereum crypto fed cpi sec etf oil nasdaq dollar`);
  const params = `language=en&order_by=archive&page_size=20&search=${terms}`;
  const hosts = [`https://api.freenewsapi.io/v1/news?${params}`, `https://freenewsapi.io/v1/news?${params}`];
  const headers = { accept:'application/json','user-agent':UA, authorization:`Bearer ${token}`, 'x-api-key':token }; let lastErr='';
  for(const url of hosts){ try{ const r=await timeoutFetch(url,{headers},4600); const j=await r.json().catch(()=>({})); if(!r.ok){ lastErr=`FreeNewsApi HTTP ${r.status}`; continue; } return (Array.isArray(j.data)?j.data:[]).map(a=>({ source:a.publisher||a.source||'FreeNewsApi', provider:'FreeNewsApi', title:a.title||a.subtitle||'', description:a.description||a.summary||a.subtitle||'', url:a.url||a.link||a.original_url||'', created_at:a.published_at||a.publishedAt||new Date().toISOString() })); }catch(e){ lastErr=e.message||String(e); } }
  throw new Error(lastErr || 'FreeNewsApi unavailable');
}
async function finnhub() {
  const token = process.env.FINNHUB_API_KEY || ''; if(!token) return [];
  const r = await timeoutFetch(`https://finnhub.io/api/v1/news?category=general&token=${encodeURIComponent(token)}`, { headers:{accept:'application/json','user-agent':UA} }, 4200);
  const j = await r.json().catch(()=>([])); if(!r.ok) throw new Error(`Finnhub HTTP ${r.status}`);
  return (Array.isArray(j)?j:[]).slice(0,15).map(a=>({ source:a.source||'Finnhub', provider:'Finnhub', title:a.headline||'', description:a.summary||'', url:a.url||'', created_at:a.datetime ? new Date(a.datetime*1000).toISOString() : new Date().toISOString() }));
}

async function collectNews(symbol, mode){
  const sources = [
    ['CryptoPanic', cryptoPanic(symbol)], ['CryptoCompare', cryptoCompareNews()], ['RSS', rssNews(symbol)], ['GDELT', gdelt(symbol)],
    ['NewsAPI', newsApi(symbol)], ['FreeNewsApi', freeNewsApi(symbol)], ['Finnhub', finnhub()]
  ];
  const settled = await Promise.allSettled(sources.map(x=>x[1])); const items=[], errors=[], providerBits=[];
  settled.forEach((x,i)=>{ const name=sources[i][0]; if(x.status==='fulfilled'){ const value=x.value||[]; if(value.length) providerBits.push(name); items.push(...value); } else errors.push(`${name}: ${x.reason?.message || String(x.reason)}`); });
  return { items: uniqueItems(items, symbol, mode).slice(0, 32), errors, providerBits };
}

module.exports = async function handler(req, res) {
  if (typeof setCorsHeaders==='function' && setCorsHeaders(req,res,{'Content-Type':'application/json'})) return;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 's-maxage=45, stale-while-revalidate=180');
  const symbol = cleanSymbol(req.query.symbol || 'BTCUSDT');
  const lang = String(req.query.lang || process.env.NEWS_LANGUAGE || 'tr').toLowerCase().slice(0,5);
  const mode = ['global','coin','critical'].includes(String(req.query.mode||'').toLowerCase()) ? String(req.query.mode).toLowerCase() : 'global';
  const cacheKey = `${symbol}:${lang}:${mode}`; const hit = RESPONSE_CACHE.get(cacheKey);
  if(hit && Date.now() - hit.t < Number(process.env.NEWS_PULSE_CACHE_MS || 55000)){ res.status(200).json({ ...hit.v, cached:true }); return; }
  const errors = [];
  try{
    const raw = await collectNews(symbol, mode); errors.push(...raw.errors);
    const translated = await translateItems(raw.items, lang); errors.push(...translated.errors.map(e => `translation: ${e}`));
    const items = translated.items.map(x => normalizeItem(x, symbol));
    const stats = {
      total: items.length,
      high_impact: items.filter(x => (x.impact_score||0) >= 82).length,
      bullish: items.filter(x => x.sentiment_label === 'bullish').length,
      bearish: items.filter(x => x.sentiment_label === 'bearish').length,
      macro_risk: items.filter(x => x.sentiment_label === 'macro-risk').length,
      coin_focused: items.filter(x => (x.relevance_score||0) >= 40).length
    };
    const payload = { ok:true, version:'v7.3.4-news-page-fix', symbol, base_asset:baseAsset(symbol), mode, language:lang, translation_provider:translated.provider, translation_enabled:!['none','off','disabled'].includes(translated.provider), provider:raw.providerBits.join(' + ') || 'none', sources:raw.providerBits, note:errors.filter(Boolean).slice(0,8).join(' | '), news_available:items.length>0, display_only:true, decision_binding:'DISABLED', decision_weight:0, stats, items };
    RESPONSE_CACHE.set(cacheKey, { t:Date.now(), v:payload }); if(RESPONSE_CACHE.size>80) RESPONSE_CACHE.delete(RESPONSE_CACHE.keys().next().value);
    res.status(200).json(payload);
  }catch(e){
    res.status(200).json({ ok:true, version:'v7.3.4-news-page-fix', symbol, mode, language:lang, provider:'none', news_available:false, display_only:true, decision_binding:'DISABLED', decision_weight:0, note:e.message||String(e), stats:{total:0,high_impact:0,bullish:0,bearish:0,macro_risk:0,coin_focused:0}, items:[] });
  }
};
