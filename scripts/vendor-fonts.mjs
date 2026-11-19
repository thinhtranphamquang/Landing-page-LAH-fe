// Development-only font refresh. Builds use the checked-in WOFF2 files.
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = path.join(root, 'src/assets/fonts');
const licenses = path.join(root, 'public/licenses');
await mkdir(folder, { recursive: true });
await mkdir(licenses, { recursive: true });
const cssUrl = 'https://fonts.googleapis.com/css2?family=Epilogue:wght@700;800&family=Inter:wght@400;500;600&family=Raleway:wght@100;300;400;500;700;900&display=swap';
const response = await fetch(cssUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' }, signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error('Cannot fetch official font CSS');
const css = await response.text();
const files = new Map(), landing = [], commerce = [];
for (const match of css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face\s*\{[^}]+\})/g)) {
  const [, subset, block] = match;
  if (!['latin', 'latin-ext', 'vietnamese'].includes(subset)) continue;
  const family = /font-family:\s*'([^']+)'/.exec(block)?.[1];
  const url = /url\(([^)]+)\)/.exec(block)?.[1];
  if (!family || !url || new URL(url).hostname !== 'fonts.gstatic.com') throw new Error('Unexpected font source');
  const filename = `${family.toLowerCase()}-${subset}.woff2`;
  if (files.has(filename) && files.get(filename).url !== url) throw new Error('Font variants require distinct filenames');
  files.set(filename, { family, subset, url });
  // Epilogue also styles the landing newsletter heading; keep it shared.
  (family === 'Inter' ? commerce : landing).push(`/* ${family}: ${subset} */\n${block.replace(url, `../assets/fonts/${filename}`)}`);
}
if (![...files.values()].some(f => f.family === 'Raleway' && f.subset === 'vietnamese')) throw new Error('Missing Vietnamese font coverage');
for (const [filename, item] of files) {
  const r = await fetch(item.url, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Cannot fetch ${filename}`);
  const data = Buffer.from(await r.arrayBuffer());
  await writeFile(path.join(folder, filename), data);
  item.bytes = data.length; item.sha256 = createHash('sha256').update(data).digest('hex');
}
for (const family of ['Raleway', 'Epilogue', 'Inter']) {
  const url = `https://raw.githubusercontent.com/google/fonts/main/ofl/${family.toLowerCase()}/OFL.txt`;
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Cannot fetch ${family} license`);
  await writeFile(path.join(licenses, `OFL-${family}.txt`), (await r.text()).replace(/[ \t]+(?=\r?$)/gm, ''));
}
await writeFile(path.join(root, 'src/styles/fonts.css'), landing.join('\n\n')+'\n');
await writeFile(path.join(root, 'src/styles/commerce-fonts.css'), commerce.join('\n\n')+'\n');
await writeFile(path.join(folder, 'sources.json'), JSON.stringify({ cssUrl, retrieved: new Date().toISOString().slice(0, 10), files: Object.fromEntries(files) }, null, 2)+'\n');
console.log(JSON.stringify([...files].map(([file, {bytes}]) => ({file,bytes}))));
