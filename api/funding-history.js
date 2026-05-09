
function cleanSymbol(v){return String(v||'BTCUSDT').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/USD$/,'USDT').slice(0,20)||'BTCUSDT'}
function stats(vals){
  vals=(vals||[]).map(Number).filter(Number.isFinite);
  const mean=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;
  const std=vals.length?Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/vals.length):0;
  const last=vals.at(-1)??0;
  return {last,mean,std,z:std?(last-mean)/std:0,history:vals};
}
async function fetchFunding(sym,limit){
  const url=`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${sym}&limit=${limit}`;
  const r=await fetch(url,{headers:{'user-agent':'omninomics-v730'}});
  const j=await r.json();
  if(!r.ok||!Array.isArray(j))throw new Error(`${sym}: ${j?.msg||('HTTP '+r.status)}`);
  const vals=j.map(x=>Number(x.fundingRate)*100).filter(Number.isFinite);
  const s=stats(vals);
  return {symbol:sym,...s,raw:j.slice(-limit)};
}
async function mapLimit(list,limit,fn){
  const out=new Array(list.length);let i=0;
  async function worker(){while(i<list.length){const idx=i++;try{out[idx]=await fn(list[idx])}catch(e){out[idx]={symbol:list[idx],error:e.message||String(e)}}}}
  await Promise.all(Array.from({length:Math.min(limit,list.length)},worker));
  return out;
}
module.exports=async function handler(req,res){
  try{
    const raw=String(req.query?.symbols||req.query?.symbol||'BTCUSDT');
    const symbols=[...new Set(raw.split(',').map(cleanSymbol).filter(Boolean))].slice(0,60);
    const limit=Math.max(20,Math.min(100,Number(req.query?.limit||100)));
    const rows=await mapLimit(symbols,6,s=>fetchFunding(s,limit));
    const okRows=rows.filter(x=>!x.error);
    const extremes=[...okRows].sort((a,b)=>Math.abs(b.z||0)-Math.abs(a.z||0)).slice(0,15);
    const breadth={positive:okRows.filter(x=>x.last>0).length,negative:okRows.filter(x=>x.last<0).length,extremePositive:okRows.filter(x=>x.z>1.5).length,extremeNegative:okRows.filter(x=>x.z<-1.5).length,count:okRows.length};
    res.setHeader('Access-Control-Allow-Origin','*');
    res.setHeader('Cache-Control','public, max-age=300, s-maxage=300, stale-while-revalidate=600');
    res.json(symbols.length===1?rows[0]:{source:'Binance Futures Funding',mode:'multi-zscore-v730',limit,rows,extremes,breadth,updatedAt:Date.now()});
  }catch(e){res.status(502).json({error:e.message||String(e)})}
}
