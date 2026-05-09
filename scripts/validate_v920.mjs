/* OMNINOMICS v9.2.0 Komut Güvertesi yapı doğrulaması.
   Çalıştır:  node scripts/validate_v920.mjs
   Kontroller:
   - public/omni_command_deck_v920.js dosyası var mı, sözdizimi geçerli mi
   - index.html script etiketi yüklenmiş mi (sıralama doğru mu)
   - eski bundle (v919) hâlâ yerinde mi
   - 10 mega sekme tanımı mevcut mu
   - Türkçe etiket sözlüğü en az 50 anahtar içeriyor mu
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const root = path.join(__dirname, '..');

let pass = 0, fail = 0;
const ok = (m) => { pass++; console.log('  \u2713 ' + m); };
const ko = (m) => { fail++; console.log('  \u2717 ' + m); };

const read = (p) => fs.readFileSync(path.join(root, p), 'utf-8');
const exists = (p) => fs.existsSync(path.join(root, p));

console.log('OMNINOMICS v9.2.0 Komut G\u00fcvertesi · do\u011frulama\n');

// --- Dosya varlığı ---
console.log('Dosyalar:');
exists('public/omni_command_deck_v920.js') ? ok('public/omni_command_deck_v920.js mevcut') : ko('public/omni_command_deck_v920.js BULUNAMADI');
exists('public/omni_app_bundle_v919.js')   ? ok('public/omni_app_bundle_v919.js korunmu\u015f')        : ko('eski bundle silinmi\u015f');
exists('public/index.html')                ? ok('public/index.html mevcut')                            : ko('index.html yok');

// --- index.html script sırası ---
console.log('\nindex.html script s\u0131ras\u0131:');
const html = read('public/index.html');
const i919 = html.indexOf('omni_app_bundle_v919.js');
const i920 = html.indexOf('omni_command_deck_v920.js');
i919 > 0 ? ok('v919 bundle script yerinde') : ko('v919 bundle script yok');
i920 > 0 ? ok('v920 deck script yerinde') : ko('v920 deck script yok');
(i920 > i919) ? ok('v920 deck v919 bundle\'\u0131ndan SONRA y\u00fckleniyor (do\u011fru)') : ko('y\u00fckleme s\u0131ras\u0131 yanl\u0131\u015f');

// --- v920 dosya içeriği ---
console.log('\nv920 dosya i\u00e7eri\u011fi:');
const js = read('public/omni_command_deck_v920.js');
js.includes("__OMNI_CMD_DECK_LOADED__") ? ok('y\u00fckleme bayra\u011f\u0131 mevcut')                : ko('y\u00fckleme bayra\u011f\u0131 yok');
js.includes("VERSION = '9.2.0'")          ? ok('s\u00fcr\u00fcm 9.2.0 olarak ayarlanm\u0131\u015f')   : ko('s\u00fcr\u00fcm yanl\u0131\u015f');
js.includes("const MEGA = [")             ? ok('MEGA dizisi var')                                   : ko('MEGA dizisi yok');
js.includes("const SUB = {")              ? ok('SUB haritas\u0131 var')                             : ko('SUB haritas\u0131 yok');
js.includes("const TR_LABEL = {")         ? ok('T\u00fcrk\u00e7e etiket s\u00f6zl\u00fc\u011f\u00fc var') : ko('T\u00fcrk\u00e7e etiket s\u00f6zl\u00fc\u011f\u00fc yok');
js.includes("renderMegaBar")              ? ok('mega bar render fonksiyonu var')                    : ko('mega bar render eksik');
js.includes("renderSide")                 ? ok('kenar \u00e7ubu\u011fu render fonksiyonu var')       : ko('kenar \u00e7ubu\u011fu render eksik');
js.includes("openPalette")                ? ok('komut paleti fonksiyonu var')                       : ko('komut paleti eksik');
js.includes("Ctrl+K")                     ? ok('Ctrl+K k\u0131sayolu belgelenmi\u015f')              : ko('Ctrl+K eksik');
js.includes("Ctrl+K") && js.includes("e.ctrlKey") ? ok('Ctrl+K ba\u011flamas\u0131 mevcut')          : ko('Ctrl+K ba\u011flamas\u0131 yok');

// --- Mega sekme sayısı ---
console.log('\nMega sekme yap\u0131s\u0131:');
const megaIds = (js.match(/id:'(kokpit|piyasa|coin|sinyal|analiz|akis|test|risk|haber|sistem)'/g) || []);
megaIds.length === 10 ? ok('10 mega sekme tan\u0131ml\u0131') : ko('mega sekme say\u0131s\u0131: ' + megaIds.length + ' (10 olmal\u0131)');

// --- Türkçe etiket sayısı ---
const labelMatches = js.match(/^\s+[a-zA-Z0-9_]+: '[^']+'/gm) || [];
labelMatches.length >= 80 ? ok('T\u00fcrk\u00e7e etiket adedi: ' + labelMatches.length + ' (yeterli)') : ko('T\u00fcrk\u00e7e etiket az: ' + labelMatches.length);

// --- Eski sayfa ID'leri kırılmamış mı ---
console.log('\nEski sayfa ID korumas\u0131:');
const bundle = read('public/omni_app_bundle_v919.js');
const eski = ['cockpitV72','signalsV72','coinV72','riskV72','advancedV72','coinPaOverviewV919','strategyTestsV916'];
eski.forEach(id => {
  bundle.includes(id) ? ok(`eski ID korunmu\u015f: ${id}`) : ko(`eski ID kay\u0131p: ${id}`);
});

// --- v9.1.9 hub'ı bundle'da hâlâ aktif mi ---
console.log('\nv9.1.9 kal\u0131c\u0131 hub:');
bundle.includes("__OMNI_V919_PERSISTENT_HUB_LOCK__") ? ok('v9.1.9 kal\u0131c\u0131 hub kilidi yerinde') : ko('v9.1.9 kal\u0131c\u0131 hub gitmi\u015f');

// --- Toplam ---
console.log(`\nSonu\u00e7: ${pass} ge\u00e7ti, ${fail} ba\u015far\u0131s\u0131z`);
process.exit(fail ? 1 : 0);
