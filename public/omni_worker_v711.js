/* OMNINOMICS v7.3.0 Pro Core worker - realistic backtest + walk-forward */
// OMNINOMICS v710 worker — core lock simulation engine
// Includes softer dynamic slippage, effective riskPct, live-aligned fast thresholds, timeout-safe message handling.
function avg(a){return a.length?a.reduce((s,x)=>s+Number(x||0),0)/a.length:0}
function std(a){let m=avg(a);return Math.sqrt(avg(a.map(x=>(Number(x||0)-m)*(Number(x||0)-m))))||0}
function clamp(v,a=0,b=100){v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):a}
function ema(arr,p){let out=Array(arr.length).fill(null),k=2/(p+1);if(arr.length<p)return out;let prev=avg(arr.slice(0,p));out[p-1]=prev;for(let i=p;i<arr.length;i++){prev=Number(arr[i]||0)*k+prev*(1-k);out[i]=prev}return out}
function rsi(c,p=14){let o=Array(c.length).fill(null);if(c.length<=p)return o;let g=0,l=0;for(let i=1;i<=p;i++){let d=Number(c[i])-Number(c[i-1]);d>=0?g+=d:l-=d}let ag=g/p,al=l/p;const val=()=>ag===0&&al===0?50:(al?100-100/(1+ag/al):100);o[p]=val();for(let i=p+1;i<c.length;i++){let d=Number(c[i])-Number(c[i-1]);ag=(ag*(p-1)+Math.max(d,0))/p;al=(al*(p-1)+Math.max(-d,0))/p;o[i]=val()}return o}
function atr(h,l,c,p=14){let tr=c.map((_,i)=>i?Math.max(Number(h[i])-Number(l[i]),Math.abs(Number(h[i])-Number(c[i-1])),Math.abs(Number(l[i])-Number(c[i-1]))):Number(h[i])-Number(l[i]));let out=Array(c.length).fill(null);if(c.length<p)return out;out[p-1]=avg(tr.slice(0,p));for(let i=p;i<c.length;i++)out[i]=(out[i-1]*(p-1)+tr[i])/p;return out}
function garmanKlass(c,period=14){const k=2*Math.log(2)-1,out=Array(c.length).fill(null);for(let i=period-1;i<c.length;i++){let s=0;for(let j=i-period+1;j<=i;j++){const x=c[j];if(!x||x.low<=0||x.open<=0)continue;const lhl=Math.log(x.high/x.low),lco=Math.log(x.close/x.open);s+=0.5*lhl*lhl-k*lco*lco}out[i]=Math.sqrt(Math.max(0,s/period))*Number(c[i].close||0)}return out}
function ddStats(eq){let peak=eq[0]||1,maxDd=0,dd=[];for(const x of eq){peak=Math.max(peak,x);let d=(peak-x)/(peak||1);dd.push(d);maxDd=Math.max(maxDd,d)}return{maxDd,dd}}
function retStats(eq){let rets=[];for(let i=1;i<eq.length;i++)rets.push((eq[i]-eq[i-1])/(eq[i-1]||1));let m=avg(rets),s=std(rets)||0,neg=rets.filter(x=>x<0),sdn=std(neg)||0;return{sharpe:s?m/s*Math.sqrt(252):0,sortino:sdn?m/sdn*Math.sqrt(252):0,rets}}
function moments(a){let m=avg(a),s=std(a)||1,n=a.length||1;let skew=avg(a.map(x=>Math.pow((x-m)/s,3)));let kurt=avg(a.map(x=>Math.pow((x-m)/s,4)));return{skew,kurt,n}}
function deflatedSharpe(sr,rets,trials=8){let mo=moments(rets||[]),n=Math.max(2,mo.n);let denom=1-mo.skew*sr+((mo.kurt-1)/4)*sr*sr;let ds=denom>0?sr*Math.sqrt((n-1)/denom):sr;let multiple=Math.sqrt(Math.log(Math.max(2,trials))/n);return ds-multiple}
// v6.7.1: softer, capped dynamic slippage. Base 4 bps, max total 50 bps unless user overrides.
function dynamicSlip(base,bar,settings){let slip=Number(base)||0;try{const o=Number(bar.open)||Number(bar.close)||1,hi=Number(bar.high)||o,lo=Number(bar.low)||o;const atrPct=Math.max(0,(hi-lo)/o);if(settings&&settings.dynamicSlippage!==false){slip+=Math.max(0,atrPct-0.01)*0.25;}const maxSlip=Number(settings&&settings.maxSlipPct!=null?settings.maxSlipPct:0.005);slip=Math.min(maxSlip,Math.max(0.00002,slip));}catch{}return slip}
function enterPx(open,side,fee,slip){return side==='long'?open*(1+slip+fee):open*(1-slip-fee)}
function exitPx(px,side,fee,slip){return side==='long'?px*(1-slip-fee):px*(1+slip+fee)}
function exitRawForHit(pos,bar,hit){if(hit==='STOP'){if(pos.side==='long')return Math.min(Number(bar.open)||pos.stop,pos.stop);return Math.max(Number(bar.open)||pos.stop,pos.stop)}return hit==='TP'?pos.tp:Number(bar.close||pos.entry)}
function firstHit(pos,bar,mode='stopFirst'){const stopHit=pos.side==='long'?Number(bar.low)<=pos.stop:Number(bar.high)>=pos.stop;const tpHit=pos.side==='long'?Number(bar.high)>=pos.tp:Number(bar.low)<=pos.tp;if(stopHit&&tpHit){if(mode==='tpFirst')return 'TP';return 'STOP'}if(stopHit)return 'STOP';if(tpHit)return 'TP';return null}
function finalize(account,cash,tr,eq){let pnl=cash-account,wins=tr.filter(x=>x.pnl>0),loss=tr.filter(x=>x.pnl<=0),grossWin=wins.reduce((s,x)=>s+x.pnl,0),grossLoss=Math.abs(loss.reduce((s,x)=>s+x.pnl,0));let dds=ddStats(eq),rsu=retStats(eq),ret=pnl/account*100,calmar=dds.maxDd?ret/(dds.maxDd*100):0;let ds=deflatedSharpe(rsu.sharpe,rsu.rets,8);return{pnl,ret,trades:tr,eq,ddSeries:dds.dd,dd:dds.maxDd,win:tr.length?wins.length/tr.length:0,pf:grossLoss>0?grossWin/grossLoss:(grossWin>0?Infinity:0),sharpe:rsu.sharpe,deflatedSharpe:ds,sortino:rsu.sortino,calmar,mar:calmar,avgR:tr.length?avg(tr.map(t=>t.rMultiple||0)):0,assumptions:{sameBar:true,gapAware:true,fee:true,slippage:true,slippageModel:'v710-soft-capped',riskSizing:'riskPct-effective-with-cap',coreLock:'v735-engine-integrity'}}}
function closePos(pos,bar,hit,cash,tr,fee,baseSlip,settings){const slip=dynamicSlip(baseSlip,bar,settings);const raw=exitRawForHit(pos,bar,hit);const ex=exitPx(raw,pos.side,fee,slip);const pnl=pos.side==='long'?(ex-pos.entry)*pos.size:(pos.entry-ex)*pos.size;cash+=pnl;tr.push({...pos,exit:ex,pnl,time:bar.time,status:hit,rMultiple:pos.risk?pnl/(pos.risk*pos.size):0,slip});return cash}
function closePartial(pos,bar,raw,status,cash,tr,fee,baseSlip,settings,pct){const slip=dynamicSlip(baseSlip,bar,settings);pct=clamp(pct||0.5,0.05,0.95);const closeSize=pos.size*pct;const ex=exitPx(raw,pos.side,fee,slip);const pnl=pos.side==='long'?(ex-pos.entry)*closeSize:(pos.entry-ex)*closeSize;cash+=pnl;tr.push({...pos,size:closeSize,exit:ex,pnl,time:bar.time,status,rMultiple:pos.risk?pnl/(pos.risk*closeSize):0,slip,partial:true});pos.size-=closeSize;pos.partialTaken=true;pos.stop=pos.entry;return cash}
function positionSize(cash,entry,risk,riskPct,settings){settings=settings||{};const maxPct=Number(settings.maxNotionalPct!=null?settings.maxNotionalPct:0.50);const lev=Math.max(1,Number(settings.leverage||settings.maxLeverage||1));const open=Math.max(1,Number(settings.openPositions||settings.activePositions||1));const maxPortfolioRiskPct=Number(settings.maxPortfolioRiskPct!=null?settings.maxPortfolioRiskPct:0);const effRiskPct=maxPortfolioRiskPct>0?Math.min(Number(riskPct)||1,maxPortfolioRiskPct/open):((Number(riskPct)||1)/open);const riskSize=cash*(effRiskPct/100)/risk;const capSize=cash*maxPct*lev/entry;return{size:Math.max(0,Math.min(riskSize,capSize)),capHit:riskSize>capSize,riskSize,capSize,maxPct,leverage:lev,effRiskPct,openPositions:open,maxPortfolioRiskPct}}
function simulate(c, signals = [], settings = {}) {
  let account = Number(settings.accountSize) || 10000;
  let cash = account;
  let pos = null;
  let tr = [];
  let eq = [cash];
  let fee = Number(settings.fee ?? 0.0006);
  let baseSlip = Number(settings.slip ?? 0.0004);
  let mode = settings.intraBarMode || 'stopFirst';
  if (mode !== 'tpFirst') mode = 'stopFirst';
  let riskPct = Number(settings.riskPct) || 1;
  let partialTp = settings.partialTp !== false;
  let partialPct = Number(settings.partialPct ?? 0.5);
  const byIndex = new Map();

  for (const s of signals || []) {
    const i = Number(s.i);
    if (Number.isFinite(i) && i > 0) byIndex.set(i, s);
  }

  for (let i = 1; i < c.length; i++) {
    const bar = c[i];

    if (pos) {
      if (partialTp && !pos.partialTaken && Number.isFinite(pos.tp1) && pos.tp1 !== pos.tp) {
        const h1 = firstHit({ ...pos, tp: pos.tp1 }, bar, mode);
        if (h1 === 'STOP') {
          cash = closePos(pos, bar, 'STOP', cash, tr, fee, baseSlip, settings);
          pos = null;
        } else if (h1 === 'TP') {
          cash = closePartial(pos, bar, pos.tp1, 'TP1_PARTIAL', cash, tr, fee, baseSlip, settings, partialPct);
          if (!(pos && pos.size > 0)) pos = null;
        }
      }

      if (pos) {
        const hit = firstHit(pos, bar, mode);
        if (hit) {
          cash = closePos(pos, bar, hit, cash, tr, fee, baseSlip, settings);
          pos = null;
        }
      }
    }

    const sig = byIndex.get(i);
    if (!pos && sig) {
      const side = String(sig.side || '').toLowerCase();
      if (side === 'long' || side === 'short') {
        const slip = dynamicSlip(baseSlip, bar, settings);
        const rawOpen = Number(bar.open) || Number(bar.close);
        const entry = enterPx(rawOpen, side, fee, slip);
        const stop = Number(sig.stop);
        const tp1 = Number(sig.tp1);
        const tpFinal = Number(sig.tp || sig.tp2 || sig.tp1);
        const tp2 = Number(sig.tp2);
        const tp3 = Number(sig.tp3);
        const risk = Math.abs(entry - stop);

        if (Number.isFinite(stop) && Number.isFinite(tpFinal) && risk > 0) {
          const ps = positionSize(cash, entry, risk, riskPct, settings);
          const size = ps.size;
          if (size > 0) {
            pos = {
              side, entry, stop, tp: tpFinal,
              tp1: Number.isFinite(tp1) ? tp1 : tpFinal,
              tp2, tp3, size,
              time: bar.time,
              signal: sig.signal,
              quality: sig.quality,
              risk, slip,
              capHit: ps.capHit,
              capSize: ps.capSize,
              riskSize: ps.riskSize,
              effRiskPct: ps.effRiskPct,
              openPositions: ps.openPositions
            };

            const h1 = (partialTp && Number.isFinite(pos.tp1) && pos.tp1 !== pos.tp)
              ? firstHit({ ...pos, tp: pos.tp1 }, bar, mode)
              : null;

            if (h1 === 'STOP') {
              cash = closePos(pos, bar, 'STOP', cash, tr, fee, baseSlip, settings);
              pos = null;
            } else if (h1 === 'TP') {
              cash = closePartial(pos, bar, pos.tp1, 'TP1_PARTIAL', cash, tr, fee, baseSlip, settings, partialPct);
              if (!(pos && pos.size > 0)) pos = null;
            } else {
              const hitSame = firstHit(pos, bar, mode);
              if (hitSame) {
                cash = closePos(pos, bar, hitSame, cash, tr, fee, baseSlip, settings);
                pos = null;
              }
            }
          }
        }
      }
    }

    eq.push(cash);
  }

  if (pos) {
    const last = c.at(-1);
    const slip = dynamicSlip(baseSlip, last, settings);
    const ex = exitPx(Number(last.close), pos.side, fee, slip);
    const pnl = pos.side === 'long' ? (ex - pos.entry) * pos.size : (pos.entry - ex) * pos.size;
    cash += pnl;
    tr.push({ ...pos, exit: ex, pnl, time: last.time, status: 'KAPANIŞ', rMultiple: pos.risk ? pnl / (pos.risk * pos.size) : 0, slip });
    eq.push(cash);
  }

  const out = finalize(account, cash, tr, eq);
  out.assumptions = { ...out.assumptions, intraBarMode: mode, partialTp, partialPct, riskSizing: 'portfolio-aware-riskPct-with-cap' };
  return out;
}
function fastBt(c,settings={}){let cl=c.map(x=>Number(x.close)),h=c.map(x=>Number(x.high)),l=c.map(x=>Number(x.low)),e20=ema(cl,20),e50=ema(cl,50),e200=ema(cl,200),rs=rsi(cl),at=atr(h,l,cl),gk=garmanKlass(c),signals=[];const minQ=Number(settings.minQuality!=null?settings.minQuality:62),gap=Number(settings.signalGap!=null?settings.signalGap:3);for(let i=90;i<c.length;i++){let price=cl[i-1],a=at[i-1]||price*.015,g=gk[i-1]||a;let entropyAdd=Math.abs(g-a)/(a||1)>.75?8:0;let trend=(price>e20[i-1]?8:-8)+(e20[i-1]>e50[i-1]?10:-10)+(e50[i-1]>(e200[i-1]||e50[i-1])?7:-7),mom=((rs[i-1]||50)-50)*.45,q=clamp(55+trend+mom-entropyAdd),sq=clamp(55-trend-mom-entropyAdd),side=q>=minQ&&q>sq+gap?'long':sq>=minQ&&sq>q+gap?'short':null;if(side){let entry=Number(c[i].open),a2=at[i-1]||entry*.015,stop,tp;if(side==='long'){stop=Math.min(...l.slice(Math.max(0,i-20),i),entry-a2);tp=entry+a2*3.2}else{stop=Math.max(...h.slice(Math.max(0,i-20),i),entry+a2);tp=entry-a2*3.2}signals.push({i,side,stop,tp,quality:Math.max(q,sq),signal:side==='long'?'LONG':'SHORT'})}}return simulate(c,signals,settings)}
function autocorr(a,lag=1){a=(a||[]).map(Number).filter(Number.isFinite);if(a.length<=lag+2)return 0;let m=avg(a),num=0,den=0;for(let i=0;i<a.length;i++){let x=a[i]-m;den+=x*x;if(i>=lag)num+=(a[i]-m)*(a[i-lag]-m)}return den?num/den:0}
function stationaryMc(trades,n=1000,block=0){
  trades=trades||[];let N=trades.length;let pnls=trades.map(t=>Number(t.pnl)||0);
  let ac=Math.abs(autocorr(pnls,1));let meanBlock=block&&block>1?block:Math.max(2,Math.round(Math.pow(Math.max(2,N),1/3)*Math.max(1,ac*5)));
  let p=1/meanBlock,vals=[];
  for(let r=0;r<n;r++){
    let cash=0,peak=0,dd=0,idx=Math.floor(Math.random()*Math.max(1,N));
    if(!N){vals.push({pnl:0,dd:0});continue}
    for(let k=0;k<N;k++){
      if(Math.random()<p)idx=Math.floor(Math.random()*N);
      const t=trades[idx%N]; idx++;
      cash+=Number(t.pnl)||0; peak=Math.max(peak,cash); dd=Math.max(dd,peak-cash);
    }
    vals.push({pnl:cash,dd});
  }
  vals.sort((a,b)=>a.pnl-b.pnl);return{p5:vals[Math.floor(n*.05)]||null,median:vals[Math.floor(n*.5)]||null,p95:vals[Math.floor(n*.95)]||null,dist:vals.filter((_,i)=>i%20===0),method:'politis-romano-stationary-bootstrap',block:meanBlock,ac1:ac};
}
function mc(trades,n=1000,block=0){return stationaryMc(trades,n,block)}

function sliceSignals(signals,start,end){
  return (signals||[])
    .filter(s=>Number(s.i)>=start && Number(s.i)<end)
    .map(s=>({...s,i:Number(s.i)-start}));
}
function summarizeFolds(folds,account=10000){
  const rows=folds||[];
  const pnl=rows.reduce((s,x)=>s+Number(x.result&&x.result.pnl||0),0);
  const trades=rows.reduce((s,x)=>s+((x.result&&x.result.trades)||[]).length,0);
  const wins=rows.reduce((s,x)=>s+((x.result&&x.result.trades)||[]).filter(t=>Number(t.pnl)>0).length,0);
  const dd=Math.max(0,...rows.map(x=>Number(x.result&&x.result.dd||0)));
  const pfNumer=rows.reduce((s,x)=>s+((x.result&&x.result.trades)||[]).filter(t=>Number(t.pnl)>0).reduce((a,t)=>a+Number(t.pnl||0),0),0);
  const pfDenom=Math.abs(rows.reduce((s,x)=>s+((x.result&&x.result.trades)||[]).filter(t=>Number(t.pnl)<=0).reduce((a,t)=>a+Number(t.pnl||0),0),0))||1;
  return {pnl,ret:pnl/(account||10000)*100,trades,win:trades?wins/trades:0,dd,pf:pfNumer/pfDenom,folds:rows.length,method:'rolling-walk-forward-v730'};
}
function walkForwardWorkerV730(candles=[],signals=[],settings={}){
  candles=candles||[]; signals=signals||[];
  const n=candles.length;
  const account=Number(settings.accountSize)||10000;
  const trainBars=Math.max(80,Number(settings.wfTrainBars||settings.trainBars||200));
  const testBars=Math.max(24,Number(settings.wfTestBars||settings.testBars||60));
  const step=Math.max(12,Number(settings.wfStepBars||settings.stepBars||testBars));
  const startMin=Math.max(90,trainBars);
  const folds=[];
  if(n<startMin+testBars){return {rows:[],summary:{pnl:0,ret:0,trades:0,win:0,dd:0,pf:0,folds:0,method:'rolling-walk-forward-v730'},warning:'Yeterli mum yok: walk-forward için daha uzun geçmiş gerekli.'};}
  for(let trainEnd=startMin; trainEnd+testBars<=n; trainEnd+=step){
    const testStart=trainEnd;
    const testEnd=Math.min(n,trainEnd+testBars);
    const seg=candles.slice(testStart,testEnd);
    const sig=sliceSignals(signals,testStart,testEnd);
    const result=simulate(seg,sig,{...settings,accountSize:account,intraBarMode:'stopFirst'});
    folds.push({trainStart:Math.max(0,trainEnd-trainBars),trainEnd,testStart,testEnd,signals:sig.length,result});
  }
  const summary=summarizeFolds(folds,account);
  return {rows:folds,summary,assumptions:{trainBars,testBars,step,intraBarMode:'stopFirst',partialTp:settings.partialTp!==false,source:'prebuilt-signal-walk-forward'}};
}

onmessage=e=>{let id;try{const msg=e.data||{};id=msg.id;const {type,candles,settings,signals}=msg;let r;if(type==='simulate')r=simulate(candles||[],signals||[],settings||{});else if(type==='walkforward')r=walkForwardWorkerV730(candles||[],signals||[],settings||{});else if(type==='bt'||type==='incremental')r={...fastBt(candles||[],settings||{}),approximate:true,warning:'v7.3.0: fastBt yaklaşık tarama modudur; ana BT için live analyze signals + worker simulate kullanılmalıdır.'};else throw new Error('unknown worker type');const needsMc=Array.isArray(r.trades);postMessage({id,ok:true,result:needsMc?{...r,mc:mc(r.trades,Number(settings?.mcRuns)||1000,(settings&&settings.mcBlock!=null)?Number(settings.mcBlock):0)}:r})}catch(err){postMessage({id,ok:false,error:err&&err.message?err.message:String(err)})}}
