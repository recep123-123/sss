
function corsOrigin(req){
  const origin = req && req.headers ? String(req.headers.origin || '') : '';
  const extra = String(process.env.ALLOWED_ORIGINS || '').split(',').map(x=>x.trim()).filter(Boolean);
  const ok = !origin || /^https:\/\/.*\.vercel\.app$/.test(origin) || /^https:\/\/.*omninomics\.(com|app)$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin) || extra.includes(origin);
  return ok ? (origin || '*') : 'null';
}
// OMNINOMICS v6.4 — Hyperliquid ücretsiz public veri motoru
// Resmi public info endpoint kullanılır: https://api.hyperliquid.xyz/info
// Modlar: overview | symbol | whale

const HL_INFO = 'https://api.hyperliquid.xyz/info';
const DEFAULT_TIMEOUT = 9500;

function n(v, d = null) {
  const x = Number(v);
  return Number.isFinite(x) ? x : d;
}
function round(v, d = 6) {
  const x = n(v, 0);
  const p = Math.pow(10, d);
  return Math.round(x * p) / p;
}
function cleanCoin(v) {
  return String(v || 'BTC')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/USDT$/,'')
    .replace(/USD$/,'') || 'BTC';
}
function symbolFromCoin(coin) { return `${cleanCoin(coin)}USDT`; }
function pct(v) { const x = n(v, 0); return round(x * 100, 5); }

async function postInfo(body, timeout = DEFAULT_TIMEOUT) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const r = await fetch(HL_INFO, {
      method: 'POST',
      signal: ctrl.signal,
      headers: {
        'content-type': 'application/json',
        'accept': 'application/json',
        'user-agent': 'Omninomics/6.4 Hyperliquid Public Data'
      },
      body: JSON.stringify(body || {})
    });
    const text = await r.text();
    let j;
    try { j = JSON.parse(text); } catch { j = text; }
    if (!r.ok) {
      const msg = typeof j === 'string' ? j.slice(0, 180) : JSON.stringify(j).slice(0, 180);
      throw new Error(`Hyperliquid HTTP ${r.status}: ${msg}`);
    }
    return j;
  } finally { clearTimeout(t); }
}

function normalizeMetaAndCtxs(payload) {
  const meta = Array.isArray(payload) ? payload[0] : payload?.meta;
  const ctxs = Array.isArray(payload) ? payload[1] : payload?.assetCtxs;
  const universe = Array.isArray(meta?.universe) ? meta.universe : [];
  const rows = universe.map((u, i) => {
    const c = (ctxs || [])[i] || {};
    const coin = cleanCoin(u.name || c.coin || c.name);
    const mark = n(c.markPx ?? c.markPrice ?? c.midPx ?? c.oraclePx, null);
    const mid = n(c.midPx ?? c.markPx ?? c.oraclePx, mark);
    const oracle = n(c.oraclePx ?? c.oraclePrice, mark);
    const funding = n(c.funding ?? c.fundingRate, 0);
    const oi = n(c.openInterest ?? c.oi, 0);
    const vol = n(c.dayNtlVlm ?? c.dayBaseVlm ?? c.volume24h ?? c.dayVolume, 0);
    const impact = Array.isArray(c.impactPxs) ? c.impactPxs.map(x => n(x, null)) : [];
    const impactBid = impact[0];
    const impactAsk = impact[1];
    const impactSpreadPct = mark && impactBid && impactAsk ? Math.abs(impactAsk - impactBid) / mark * 100 : null;
    const premiumPct = mark && oracle ? (mark - oracle) / oracle * 100 : n(c.premium, 0) * 100;
    const leverage = n(u.maxLeverage, null);
    const liqScore = liquidityScore({ vol, oi, impactSpreadPct });
    const crowding = crowdingScore({ funding, premiumPct, oi, vol });
    return {
      coin,
      symbol: symbolFromCoin(coin),
      name: u.name || coin,
      szDecimals: n(u.szDecimals, null),
      maxLeverage: leverage,
      markPrice: mark,
      midPrice: mid,
      oraclePrice: oracle,
      fundingRate: funding,
      fundingRatePct: pct(funding),
      openInterest: oi,
      dayVolumeUsd: vol,
      premiumPct: round(premiumPct || 0, 4),
      impactBid,
      impactAsk,
      impactSpreadPct: impactSpreadPct === null ? null : round(impactSpreadPct, 5),
      liquidityScore: liqScore,
      crowdingScore: crowding.score,
      crowdingBias: crowding.bias,
      decisionHint: crowding.hint
    };
  }).filter(x => x.coin && (x.markPrice || x.openInterest || x.dayVolumeUsd));
  return rows;
}

function liquidityScore({ vol, oi, impactSpreadPct }) {
  let s = 45;
  if (vol > 5e9) s += 30; else if (vol > 1e9) s += 24; else if (vol > 2e8) s += 16; else if (vol > 5e7) s += 9; else s -= 6;
  if (oi > 1e9) s += 16; else if (oi > 2e8) s += 10; else if (oi > 5e7) s += 4;
  if (impactSpreadPct !== null) {
    if (impactSpreadPct < 0.03) s += 12;
    else if (impactSpreadPct < 0.10) s += 6;
    else if (impactSpreadPct > 0.35) s -= 18;
    else if (impactSpreadPct > 0.20) s -= 10;
  }
  return Math.max(0, Math.min(100, Math.round(s)));
}

function crowdingScore({ funding, premiumPct, oi, vol }) {
  let score = 0;
  const f = n(funding, 0);
  const p = n(premiumPct, 0);
  if (f > 0.001) score += 35;
  else if (f > 0.0005) score += 24;
  else if (f > 0.00025) score += 12;
  if (f < -0.001) score -= 35;
  else if (f < -0.0005) score -= 24;
  else if (f < -0.00025) score -= 12;
  if (p > 0.20) score += 18; else if (p > 0.08) score += 8;
  if (p < -0.20) score -= 18; else if (p < -0.08) score -= 8;
  const activity = vol && oi ? Math.min(20, Math.log10(Math.max(1, vol + oi)) * 2 - 8) : 0;
  score += Math.sign(score) * Math.max(0, activity);
  const abs = Math.abs(score);
  const bias = score > 20 ? 'LONG_CROWDING' : score < -20 ? 'SHORT_CROWDING' : 'NEUTRAL';
  const hint = bias === 'LONG_CROWDING' ? 'Long kalabalık: long sinyallerde ceza, short/reversal için teyit.' : bias === 'SHORT_CROWDING' ? 'Short kalabalık: short sinyallerde ceza, long squeeze için teyit.' : 'Nötr funding/premium.';
  return { score: Math.max(0, Math.min(100, Math.round(abs))), bias, hint };
}

function normalizeL2Book(book, mark) {
  const raw = book?.levels || book?.data?.levels || [];
  const bids = (raw[0] || []).map(x => ({ px: n(x.px ?? x[0], null), sz: n(x.sz ?? x[1], null), n: n(x.n ?? x[2], null) })).filter(x => x.px && x.sz);
  const asks = (raw[1] || []).map(x => ({ px: n(x.px ?? x[0], null), sz: n(x.sz ?? x[1], null), n: n(x.n ?? x[2], null) })).filter(x => x.px && x.sz);
  const bestBid = bids[0]?.px || null;
  const bestAsk = asks[0]?.px || null;
  const mid = mark || (bestBid && bestAsk ? (bestBid + bestAsk) / 2 : null);
  const spreadBps = mid && bestBid && bestAsk ? (bestAsk - bestBid) / mid * 10000 : null;
  const bidUsd = bids.slice(0, 20).reduce((s, x) => s + x.px * x.sz, 0);
  const askUsd = asks.slice(0, 20).reduce((s, x) => s + x.px * x.sz, 0);
  const total = bidUsd + askUsd || 1;
  return { bids, asks, bestBid, bestAsk, spreadBps: spreadBps === null ? null : round(spreadBps, 3), bidUsd: round(bidUsd, 0), askUsd: round(askUsd, 0), imbalance: round((bidUsd - askUsd) / total, 4) };
}

async function getOverview(limit = 120) {
  const raw = await postInfo({ type: 'metaAndAssetCtxs' });
  const rows = normalizeMetaAndCtxs(raw)
    .sort((a, b) => (b.openInterest || 0) - (a.openInterest || 0))
    .slice(0, Math.max(1, Math.min(250, Number(limit) || 120)));
  const totals = rows.reduce((s, x) => {
    s.openInterest += n(x.openInterest, 0);
    s.dayVolumeUsd += n(x.dayVolumeUsd, 0);
    if (x.crowdingBias === 'LONG_CROWDING') s.longCrowded++;
    if (x.crowdingBias === 'SHORT_CROWDING') s.shortCrowded++;
    return s;
  }, { openInterest: 0, dayVolumeUsd: 0, longCrowded: 0, shortCrowded: 0 });
  return { ok: true, mode: 'overview', source: 'Hyperliquid Public API', rows, totals, updatedAt: Date.now() };
}

async function getSymbol(symbol) {
  const coin = cleanCoin(symbol);
  const overview = await getOverview(250);
  const row = overview.rows.find(x => x.coin === coin) || null;
  let l2 = null, l2Error = null;
  try { l2 = normalizeL2Book(await postInfo({ type: 'l2Book', coin }), row?.markPrice); }
  catch (e) { l2Error = e.message || String(e); }
  return { ok: true, mode: 'symbol', source: 'Hyperliquid Public API', symbol: symbolFromCoin(coin), coin, row, l2, l2Error, updatedAt: Date.now() };
}

function normalizeUserState(user, j) {
  const positions = (j?.assetPositions || []).map(p => {
    const pos = p.position || p;
    const coin = cleanCoin(pos.coin || p.coin);
    const szi = n(pos.szi ?? pos.size, 0);
    const mark = n(pos.markPx ?? pos.entryPx ?? pos.positionValue, 0);
    const value = Math.abs(n(pos.positionValue, 0) || (mark ? szi * mark : 0));
    return {
      coin,
      symbol: symbolFromCoin(coin),
      side: szi > 0 ? 'LONG' : szi < 0 ? 'SHORT' : 'FLAT',
      size: szi,
      entryPx: n(pos.entryPx, null),
      leverage: n(pos.leverage?.value ?? pos.leverage, null),
      liquidationPx: n(pos.liquidationPx, null),
      unrealizedPnl: n(pos.unrealizedPnl, null),
      positionValue: round(value, 2)
    };
  }).filter(x => x.side !== 'FLAT');
  const longUsd = positions.filter(x => x.side === 'LONG').reduce((s, x) => s + x.positionValue, 0);
  const shortUsd = positions.filter(x => x.side === 'SHORT').reduce((s, x) => s + x.positionValue, 0);
  return { user, accountValue: n(j?.marginSummary?.accountValue ?? j?.crossMarginSummary?.accountValue, null), totalNtlPos: n(j?.marginSummary?.totalNtlPos ?? j?.crossMarginSummary?.totalNtlPos, null), longUsd: round(longUsd, 2), shortUsd: round(shortUsd, 2), netUsd: round(longUsd - shortUsd, 2), positions };
}

async function getWhales(users) {
  const list = String(users || '').split(/[,\n\s]+/).map(x => x.trim()).filter(x => /^0x[a-fA-F0-9]{40}$/.test(x)).slice(0, 12);
  if (!list.length) return { ok: true, mode: 'whale', source: 'Hyperliquid Public API', wallets: [], totals: { longUsd: 0, shortUsd: 0, netUsd: 0 }, updatedAt: Date.now(), warning: 'Cüzdan adresi girilmedi.' };
  const results = await Promise.allSettled(list.map(async user => normalizeUserState(user, await postInfo({ type: 'clearinghouseState', user }, 9000))));
  const wallets = results.map((r, i) => r.status === 'fulfilled' ? r.value : { user: list[i], error: r.reason?.message || String(r.reason), positions: [] });
  const totals = wallets.reduce((s, w) => { s.longUsd += n(w.longUsd, 0); s.shortUsd += n(w.shortUsd, 0); s.netUsd += n(w.netUsd, 0); return s; }, { longUsd: 0, shortUsd: 0, netUsd: 0 });
  Object.keys(totals).forEach(k => totals[k] = round(totals[k], 2));
  return { ok: true, mode: 'whale', source: 'Hyperliquid Public API', wallets, totals, updatedAt: Date.now() };
}

module.exports = async function handler(req, res) {
  const headers = {
    'Access-Control-Allow-Origin': corsOrigin(req),
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Cache-Control': 'public, max-age=20, s-maxage=20, stale-while-revalidate=60',
    'Content-Type': 'application/json'
  };
  Object.entries(headers).forEach(([k, v]) => res.setHeader(k, v));
  if ((req.method || 'GET') === 'OPTIONS') return res.status(204).send('');
  try {
    const q = req.query || {};
    let body = {};
    if (req.method === 'POST') {
      if (typeof req.body === 'string') { try { body = JSON.parse(req.body || '{}'); } catch { body = {}; } }
      else body = req.body || {};
    }
    const mode = String(q.mode || body.mode || 'overview').toLowerCase();
    let out;
    if (mode === 'symbol') out = await getSymbol(q.symbol || body.symbol || 'BTCUSDT');
    else if (mode === 'whale') out = await getWhales(q.wallets || body.wallets || body.users || '');
    else out = await getOverview(q.limit || body.limit || 120);
    res.status(200).send(JSON.stringify(out));
  } catch (e) {
    res.status(502).send(JSON.stringify({ ok: false, source: 'Hyperliquid ERROR', error: e.message || String(e), updatedAt: Date.now() }));
  }
};
