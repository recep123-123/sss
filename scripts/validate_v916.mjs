
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=process.cwd();
function assert(ok,msg){ if(!ok){ console.error('FAIL:',msg); process.exit(1); } }
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
assert(pkg.version==='9.1.6','package version must be 9.1.6');
const html=fs.readFileSync(path.join(root,'public/index.html'),'utf8');
assert(html.includes('/omni_app_bundle_v916.js?v=916'),'index must load v916 bundle');
const sw=fs.readFileSync(path.join(root,'public/sw.js'),'utf8');
assert(sw.includes('omninomics-v916-exact-menu-static'),'sw cache must be v916');
assert(sw.includes('/omni_app_bundle_v916.js'),'sw must cache v916 bundle');
const bundle=fs.readFileSync(path.join(root,'public/omni_app_bundle_v916.js'),'utf8');
assert(bundle.includes('v9.1.6 Exact v7.3.4 Menu Parity'),'bundle must include v916 patch');
assert(bundle.includes("['newsPulse','Haberler']"),'menu must include Haberler');
assert(bundle.includes('v915CoinChart'),'Coin Pano chart canvas must exist');
assert(!fs.existsSync(path.join(root,'public/omni_app_bundle_v914.js')),'old v914 bundle should not remain in public');
for(const rel of ['public/omni_app_bundle_v916.js','public/omni_worker_v711.js','public/sw.js']){
  const code=fs.readFileSync(path.join(root,rel),'utf8');
  try{ new vm.Script(code,{filename:rel}); } catch(e){ console.error('Syntax error in',rel,e.message); process.exit(1); }
}
const apiDir=path.join(root,'api');
const apis=fs.readdirSync(apiDir).filter(f=>f.endsWith('.js'));
assert(apis.length<=12,'Vercel Hobby API function count must stay <=12');
for(const f of apis){ const code=fs.readFileSync(path.join(apiDir,f),'utf8'); try{ new vm.Script(code,{filename:'api/'+f}); } catch(e){ console.error('Syntax error in api/'+f,e.message); process.exit(1); } }
console.log(`v9.1.6 validation OK · API functions: ${apis.length} · public flat bundle active`);
