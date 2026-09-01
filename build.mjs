/* Bundles the flat pack into one offline HTML file. Fails loudly. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pack = f => readFileSync(join(root, 'pack', f), 'utf8');
const ORDER = ['content.js', 'engine.js', 'ui.js', 'app.js'];
const fails = [];

/* ---------- strip module syntax ---------- */
function strip(src, name) {
  let s = src.replace(/^import\s[\s\S]*?;\s*$/gm, '');
  s = s.replace(/^export\s+(?=(const|let|var|function|class)\b)/gm, '');
  if (/^\s*export\s/m.test(s)) fails.push(`${name}: an export form the bundler does not handle survived`);
  if (/^\s*import\s/m.test(s)) fails.push(`${name}: an import survived stripping`);
  return `/* ===== ${name} ===== */\n` + s.trim() + '\n';
}

let js = ORDER.map(f => strip(pack(f), f)).join('\n');
js = js.replace(/if \('serviceWorker' in navigator[\s\S]*?\n\}\n?/, '');

/* ---------- duplicate top-level declarations ---------- */
{
  const seen = new Map();
  for (const m of js.matchAll(/^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm)) {
    if (seen.has(m[1])) fails.push(`duplicate top-level declaration "${m[1]}" \u2014 modules collide in the bundle`);
    seen.set(m[1], true);
  }
  console.log(`  top-level bindings: ${seen.size}`);
}

/* ---------- assets ---------- */
const css = pack('styles.css');
const icon = pack('icon.svg');
const manifest = JSON.parse(pack('manifest.webmanifest'));
const b64 = f => readFileSync(join(root, 'pack', f)).toString('base64');
const iconURI = 'data:image/svg+xml;base64,' + Buffer.from(icon, 'utf8').toString('base64');
const png192 = 'data:image/png;base64,' + b64('icon-192.png');
const png180 = 'data:image/png;base64,' + b64('icon-180.png');
manifest.icons = [
  { src: png192, sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: iconURI, sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
];
manifest.start_url = '.';
manifest.scope = '.';
const manifestURI = 'data:application/manifest+json;base64,' + Buffer.from(JSON.stringify(manifest), 'utf8').toString('base64');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,maximum-scale=1">
<title>Blueprint Raiders: Systems Architect</title>
<meta name="description" content="Learn Unreal Engine 5 Blueprints from zero through an extraction-shooter skilling RPG. Offline, no accounts.">
<meta name="theme-color" content="#0a0c0b">
<meta name="color-scheme" content="dark">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="BP Raiders">
<link rel="manifest" href="${manifestURI}">
<link rel="icon" href="${iconURI}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${png180}">
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
<script>
${js}
</script>
</body>
</html>
`;

if (/<\/script>/i.test(js)) fails.push('bundle contains a literal </script> and would break the single file');
if (!html.includes('id="app"')) fails.push('mount point missing');

mkdirSync(join(root, 'build'), { recursive: true });
const out = join(root, 'build', 'blueprint-raiders.html');
writeFileSync(out, html);
writeFileSync(join(root, 'build', 'bundle.js'), js);

console.log('BUILD');
console.log(`  ${out}`);
console.log(`  html ${(html.length / 1024).toFixed(0)} KB \u00b7 script ${(js.length / 1024).toFixed(0)} KB \u00b7 css ${(css.length / 1024).toFixed(0)} KB`);
if (fails.length) {
  console.log(`\n  ${fails.length} FAILURE(S):`);
  for (const f of fails) console.log('   x ' + f);
  process.exit(1);
}
console.log('  bundle assertions passed\n');
