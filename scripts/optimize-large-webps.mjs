import {createRequire} from 'node:module';
import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const sharp = createRequire(new URL('../apps/web/package.json', import.meta.url))('sharp');
const root = new URL('../apps/web/public/', import.meta.url);
const manifestFile = new URL('./optimized-webp-manifest.json', import.meta.url);
const files = [
  'armario/calzones-delante.webp',
  'armario/chaleco-delante-v2.webp',
  'armario/teatro.webp',
  'armario/observatorio.webp',
  'objetos/cuna-de-fresno-en-tocon.webp',
  'games/king-trousers/poses.webp',
  'games/king-trousers/vega.webp',
  'games/king-trousers/duel.webp',
  'games/king-trousers/finale.webp',
  'games/king-trousers/cast.webp',
  'games/king-trousers/river.webp',
  'games/king-trousers/views.webp',
  'games/king-trousers/props.webp',
];
const write = process.argv.includes('--write');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
let previous = {};
try { previous = JSON.parse(await readFile(manifestFile, 'utf8')); } catch {}
const manifest = {};
for (const file of files) {
  const url = new URL(file, root);
  const input = await readFile(url);
  if (previous[file]?.hash === hash(input)) {
    manifest[file] = previous[file];
    continue;
  }
  const candidate = await sharp(input).webp({quality:84, alphaQuality:100, effort:6}).toBuffer();
  const output = candidate.length < input.length ? candidate : input;
  manifest[file] = {before:input.length, after:output.length, hash:hash(output)};
  console.log(file, input.length, 'a', output.length);
  if (write && output !== input) await writeFile(url, output);
}
if (write) await writeFile(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
