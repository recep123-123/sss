import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';

const root = process.cwd();
function read(p){ return fs.readFileSync(path.join(root,p),'utf8'); }
function assert(c,m){ if(!c){ console.error('FAIL:',m); process.exit(1); } }
const pkg=JSON.parse(read('package.json'));
assert(pkg.version==='9.1.3','package version 9.1.3');
const idx=read('public/index.html');
assert(idx.includes('/omni_app_bundle_v913.js?v=913'),'index uses v913 bundle');
const bundle=read('public/omni_app_bundle_v913.js');
assert(bundle.includes('__omniRuntimeGlobalBridgeV913'),'runtime bridge marker exists');
assert(bundle.includes("'st','PAGE_RENDERERS'"),'st/PAGE_RENDERERS bridge list exists');
const sw=read('public/sw.js');
assert(sw.includes('v913') || sw.includes('data-bridge'),'sw v913/data bridge');
const publicFiles=[];
function walk(dir){ for(const f of fs.readdirSync(dir)){ const p=path.join(dir,f); const st=fs.statSync(p); if(st.isDirectory()) walk(p); else publicFiles.push(p); } }
walk(path.join(root,'public'));
for(const f of publicFiles.filter(f=>f.endsWith('.js'))){ const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8'}); assert(r.status===0,`syntax ${path.relative(root,f)} ${r.stderr}`); }
const apiFiles=fs.readdirSync(path.join(root,'api')).filter(f=>f.endsWith('.js'));
assert(apiFiles.length<=12,'API function count <= 12');
for(const f of apiFiles){ const p=path.join(root,'api',f); const r=spawnSync(process.execPath,['--check',p],{encoding:'utf8'}); assert(r.status===0,`syntax api/${f} ${r.stderr}`); }
console.log(`v9.1.3 validation OK · data bridge active · API functions: ${apiFiles.length}`);
