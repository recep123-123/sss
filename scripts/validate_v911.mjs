import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const P = rel => path.join(root, rel);
const read = rel => fs.readFileSync(P(rel), 'utf8');
const errors = [];

const required = [
  'public/index.html',
  'public/sw.js',
  'public/omni_worker_v711.js',
  'public/omni_engine_integrity_v735.js',
  'public/src/testing/omni_full_regression_v890.js',
  'public/src/app/omni_final_stable_v910.js',
  'public/tests-v910.html',
  'scripts/validate_v911.mjs',
  'README_FINAL_STABLE_V9_1_1_UPLOAD_SAFE.txt',
  'RELEASE_NOTES_V9_1_1_UPLOAD_SAFE.txt',
  'public/src/app/omni_clean_module_registry_v880.js',
  'public/src/app/omni_clean_module_adapter_v880.js',
  'public/src/modules/risk/omni_risk_engine_v880.js',
  'public/src/modules/stability/omni_stability_layer_v880.js',
  'public/src/modules/data/omni_data_flow_v880.js',
  'public/src/modules/research/omni_research_backtest_v880.js',
  'public/src/modules/core_lock/omni_core_lock_v880.js',
  'public/src/modules/ui/omni_ui_shell_legacy_bridge_v880.js'
];
for (const rel of required) if (!fs.existsSync(P(rel))) errors.push(`missing ${rel}`);

const idx = read('public/index.html');
const sw = read('public/sw.js');
const worker = read('public/omni_worker_v711.js');
const integrity = read('public/omni_engine_integrity_v735.js');
const intel = read('api/intel.js');
const pkg = JSON.parse(read('package.json'));
const finalGate = read('public/src/app/omni_final_stable_v910.js');

if (pkg.version !== '9.1.1') errors.push(`package version ${pkg.version} != 9.1.1`);
if (!idx.includes('/src/app/omni_final_stable_v910.js?v=911')) errors.push('index missing v9.1 final stable script');
if (!idx.includes('/src/testing/omni_full_regression_v890.js?v=911')) errors.push('index missing regression script with v911 asset query');
if (idx.includes('?v=900') || idx.includes('?v=890') || idx.includes('?v=880') || idx.includes('?v=870')) errors.push('index contains stale asset query version');
if (!idx.includes("serviceWorker.register('/sw.js?v=911')")) errors.push('service worker registration is not v911');
if (!sw.includes('omninomics-v911-upload-safe-static')) errors.push('service worker cache is not v911 upload-safe');
if (!sw.includes('/src/app/omni_final_stable_v910.js')) errors.push('service worker does not cache v9.1.1 script');
if (!sw.includes('/tests-v910.html')) errors.push('service worker does not cache tests-v911');
if (!(finalGate.includes('V9.1.1 Upload-Safe Final') || finalGate.includes('V9.1 Final Stable')) || !finalGate.includes('9.1.1')) errors.push('final stable page/gate contract missing');

if (!/function\s+firstHit\([^)]*mode\s*=\s*['"]stopFirst['"]/.test(worker)) errors.push('worker firstHit default is not stopFirst');
if (!/grossLoss\s*>\s*0\s*\?\s*grossWin\s*\/\s*grossLoss\s*:\s*\(grossWin\s*>\s*0\s*\?\s*Infinity\s*:\s*0\)/.test(worker)) errors.push('worker PF zero-loss handling not detected');
if (!/getUTCFullYear\(\).*getUTCMonth\(\).*getUTCDate\(\)/s.test(idx) && !/getUTCFullYear\(\).*getUTCMonth\(\).*getUTCDate\(\)/s.test(integrity)) errors.push('VWAP session full date reset not detected');
if (!/shortQ\s*>?=\s*strongQ[\s\S]{0,170}liq\s*>\s*52[\s\S]{0,170}STRONG_SHORT/.test(integrity) && !/o\.shortQ\s*>?=\s*74[\s\S]{0,160}o\.liq\s*>\s*52[\s\S]{0,160}STRONG_SHORT/.test(idx)) errors.push('STRONG_SHORT liquidity symmetry not detected');
if (!/vals\.length\s*>=\s*24\s*\?\s*pct\(vals\.at\(-1\),\s*vals\.at\(-24\)\)/.test(intel)) errors.push('OI 24h does not use -24 sample');
if (!integrity.includes('volumeProfile') || !integrity.includes('hidden')) errors.push('engine integrity volume profile / hidden divergence signals not detected');

const apiDir = P('api');
const apiCount = fs.readdirSync(apiDir).filter(f => f.endsWith('.js')).length;
if (apiCount !== 12) errors.push(`api function count ${apiCount} != 12`);

// Check every local script src in index resolves to a file and uses v911.
for (const m of idx.matchAll(/<script\s+src="([^"]+)"/g)) {
  const src = m[1];
  if (/^https?:/.test(src)) continue;
  if (!src.includes('?v=911')) errors.push(`script src missing v911 query: ${src}`);
  const file = src.split('?')[0].replace(/^\//, 'public/');
  if (!fs.existsSync(P(file))) errors.push(`script ref missing ${src}`);
}

function walk(dir){
  const out=[];
  for (const name of fs.readdirSync(dir)) {
    const p=path.join(dir,name); const st=fs.statSync(p);
    if (st.isDirectory()) out.push(...walk(p)); else if (name.endsWith('.js')) out.push(p);
  }
  return out;
}
const jsFiles = [...walk(P('public')), ...walk(P('api'))];
for (const file of jsFiles) {
  try { execFileSync('node', ['--check', file], {stdio:'pipe'}); }
  catch (e) { errors.push(`syntax ${path.relative(root,file)}: ${e.stderr?.toString() || e.message}`); }
}

const inlineScripts = [...idx.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1].trim()).filter(Boolean);
if (inlineScripts.length > 1) errors.push(`too many inline scripts: ${inlineScripts.length}`);
inlineScripts.forEach((code,i)=>{
  const tmp=P(`.tmp_inline_v911_${i}.js`);
  fs.writeFileSync(tmp, code);
  try { execFileSync('node', ['--check', tmp], {stdio:'pipe'}); }
  catch(e){ errors.push(`inline script ${i} syntax: ${e.stderr?.toString() || e.message}`); }
  finally { try{fs.unlinkSync(tmp);}catch{} }
});

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`v9.1 Final validation OK · final stable gate active · API functions: ${apiCount} · inline scripts: ${inlineScripts.length}`);
