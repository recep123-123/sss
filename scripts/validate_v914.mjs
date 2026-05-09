import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root = process.cwd();
const must = [
  'public/index.html',
  'public/sw.js',
  'public/omni_worker_v711.js',
  'public/omni_app_bundle_v914.js',
  'api/market.js',
  'api/news-pulse.js',
  'vercel.json',
  'package.json'
];
for (const f of must) if (!fs.existsSync(path.join(root,f))) throw new Error('missing '+f);
const idx = fs.readFileSync('public/index.html','utf8');
if (!idx.includes('__omniLiveState=function(){return st}')) throw new Error('missing explicit live state bridge');
if (!idx.includes('/omni_app_bundle_v914.js?v=914')) throw new Error('index bundle ref not v914');
const sw = fs.readFileSync('public/sw.js','utf8');
if (!sw.includes('omninomics-v914-live-bridge-static')) throw new Error('sw cache not v914');
if (!sw.includes('/omni_app_bundle_v914.js')) throw new Error('sw missing v914 bundle asset');
const bundle = fs.readFileSync('public/omni_app_bundle_v914.js','utf8');
if (!bundle.includes('__omniRuntimeGlobalBridgeV914')) throw new Error('bundle bridge not v914');
if (!bundle.includes('__omniLiveState')) throw new Error('bundle does not use explicit live state accessor');
// Syntax check JS files
const jsFiles=[];
function walk(d){ for(const e of fs.readdirSync(d,{withFileTypes:true})){ const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.isFile()&&p.endsWith('.js')) jsFiles.push(p); }}
walk('public'); walk('api');
for (const f of jsFiles) { new vm.Script(fs.readFileSync(f,'utf8'), {filename:f}); }
const apiCount = fs.readdirSync('api').filter(f=>f.endsWith('.js')).length;
if (apiCount > 12) throw new Error('api function count exceeds Hobby limit: '+apiCount);
console.log('v9.1.4 validation OK · explicit live state bridge active · API functions:', apiCount);
