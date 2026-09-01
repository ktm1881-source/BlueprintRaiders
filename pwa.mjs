/* Hosting gate. Checks the flat pack can actually install and run offline from a
   GitHub Pages project subpath (https://user.github.io/<repo>/), where any
   absolute path is a 404 waiting to happen. */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const packDir = join(root, 'pack');
const read = f => readFileSync(join(packDir, f), 'utf8');
const has = f => existsSync(join(packDir, f));
const fails = [];
const fail = (code, m) => fails.push(`[${code}] ${m}`);

/* ---------- manifest ---------- */
const mf = JSON.parse(read('manifest.webmanifest'));
for (const k of ['name', 'short_name', 'start_url', 'scope', 'display', 'background_color', 'theme_color', 'icons']) {
  if (!mf[k]) fail('MF.field', `manifest is missing "${k}"`);
}
if (mf.name.length > 45) fail('MF.name', 'name is too long for an installed launcher label');
if (mf.short_name.length > 12) fail('MF.short', `short_name "${mf.short_name}" will be truncated on a home screen`);
if (!/^\.\/?$/.test(mf.start_url)) fail('MF.start', `start_url "${mf.start_url}" must be relative ("./") to survive a project subpath`);
if (!/^\.\/?$/.test(mf.scope)) fail('MF.scope', `scope "${mf.scope}" must be relative ("./")`);
if (!['standalone', 'fullscreen', 'minimal-ui'].includes(mf.display)) fail('MF.display', 'display must be an app-like mode to be installable');
if (mf.id) fail('MF.id', 'a manifest id resolves against the origin, so it collides between project pages \u2014 omit it');

const png = mf.icons.filter(i => i.type === 'image/png');
const sizes = new Set(png.map(i => i.sizes));
if (!sizes.has('192x192')) fail('MF.icon192', 'installability needs a 192x192 PNG icon');
if (!sizes.has('512x512')) fail('MF.icon512', 'installability needs a 512x512 PNG icon');
if (!mf.icons.some(i => String(i.purpose || '').includes('maskable')))
  fail('MF.maskable', 'no maskable icon \u2014 Android will letterbox the launcher tile');
for (const i of mf.icons) {
  if (i.src.startsWith('/') || /^https?:/.test(i.src)) fail('MF.abs', `icon src "${i.src}" is absolute and breaks on a subpath`);
  else if (!has(i.src)) fail('MF.missing', `manifest lists an icon that is not in the pack: ${i.src}`);
}

/* ---------- service worker ---------- */
const sw = read('sw.js');
const listed = [...sw.matchAll(/'([^']+\.(?:js|css|html|svg|png|webmanifest))'/g)].map(m => m[1]);
for (const f of listed) {
  if (f.startsWith('/')) fail('SW.abs', `precache entry "${f}" is absolute`);
  else if (!has(f)) fail('SW.missing', `precache entry "${f}" is not in the pack`);
}
for (const f of ['index.html', 'app.js', 'ui.js', 'engine.js', 'content.js', 'styles.css', 'manifest.webmanifest']) {
  if (!listed.includes(f)) fail('SW.gap', `${f} is never precached, so the app will not open offline`);
}
if (!/self\.skipWaiting/.test(sw)) fail('SW.skip', 'service worker never calls skipWaiting, so updates stall behind old tabs');
if (!/clients\.claim/.test(sw)) fail('SW.claim', 'service worker never claims clients on activate');
if (!/caches\.keys/.test(sw)) fail('SW.clean', 'old cache versions are never deleted');
if (!/mode === 'navigate'|request\.mode/.test(sw)) fail('SW.nav', 'no navigation fallback \u2014 a deep refresh offline will white-screen');

/* ---------- shell ---------- */
const html = read('index.html');
for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  const u = m[1];
  if (/^(https?:|data:|#)/.test(u)) continue;
  if (u.startsWith('/')) fail('HTML.abs', `"${u}" is an absolute path and 404s under /<repo>/`);
  else if (!has(u)) fail('HTML.missing', `index.html references a missing file: ${u}`);
}
for (const need of ['rel="manifest"', 'apple-touch-icon', 'viewport-fit=cover', 'theme-color']) {
  if (!html.includes(need)) fail('HTML.meta', `index.html is missing ${need}`);
}
if (!has('.nojekyll')) fail('GH.jekyll', 'no .nojekyll file \u2014 GitHub Pages will skip files beginning with an underscore');

const bytes = ['index.html', 'app.js', 'ui.js', 'engine.js', 'content.js', 'styles.css']
  .reduce((a, f) => a + readFileSync(join(packDir, f)).length, 0);

console.log('HOSTING GATE');
console.log(`  manifest ok \u00b7 ${mf.icons.length} icons \u00b7 ${listed.length} precached files \u00b7 pack code ${(bytes / 1024).toFixed(0)} KB`);
if (fails.length) {
  console.log(`\n  ${fails.length} FAILURE(S):`);
  for (const f of fails) console.log('   x ' + f);
  process.exit(1);
}
console.log('  installable from a project subpath, offline after first load\n');
