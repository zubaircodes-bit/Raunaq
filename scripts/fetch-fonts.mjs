// Downloads OFL-licensed Anton and Barlow Condensed (latin subset) from Google Fonts
// and stores them in public/fonts so the app can self-host them. Run once: node scripts/fetch-fonts.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const CSS_URL =
  'https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700&display=swap';
const outDir = path.resolve('public/fonts');

const css = await (await fetch(CSS_URL, { headers: { 'User-Agent': UA } })).text();
const blocks = css.split('/*').map((b) => b.trim()).filter(Boolean);
const rules = [];
for (const block of blocks) {
  const subset = block.slice(0, block.indexOf('*/')).trim();
  if (subset !== 'latin') continue;
  const body = block.slice(block.indexOf('*/') + 2);
  const family = /font-family: '([^']+)'/.exec(body)?.[1];
  const weight = /font-weight: (\d+)/.exec(body)?.[1] ?? '400';
  const url = /url\((https:[^)]+\.woff2)\)/.exec(body)?.[1];
  if (!family || !url) continue;
  const file = `${family.toLowerCase().replace(/\s+/g, '-')}-${weight}.woff2`;
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, file), buf);
  rules.push(
    `@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-weight: ${weight};\n  font-display: swap;\n  src: url('./${file}') format('woff2');\n}`
  );
  console.log(`saved ${file} (${buf.length} bytes)`);
}
await writeFile(path.join(outDir, 'fonts.css'), rules.join('\n\n') + '\n');
console.log(`wrote fonts.css with ${rules.length} fonts`);
