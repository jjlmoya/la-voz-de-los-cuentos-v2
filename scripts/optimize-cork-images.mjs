import {createRequire} from 'node:module';
import {readFile, writeFile, mkdir, stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {craftProjects} from '../apps/web/src/lib/craft-projects.mjs';

const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const sharp = require('sharp');
const root = new URL('../apps/web/public/taller-corcho/projects/', import.meta.url);
const manifestFile = new URL('../apps/web/src/lib/craft-image-manifest.mjs', import.meta.url);
const write = process.argv.includes('--write');
const names = new Set(['cara-lienzo', ...craftProjects.flatMap(project => [
  project.id === 'peto' ? 'peto-1' : project.id + '-1',
  project.cover, ...project.steps.map(step => step[0]),
])]);
const hash = data => createHash('sha256').update(data).digest('hex');
let previous = {};
try { previous = (await import(manifestFile.href)).craftImageManifest; } catch {}
const manifest = {};
let before = 0, after = 0;
for (const name of names) {
  const file = new URL(name + '.webp', root);
  const original = await readFile(file);
  before += original.length;
  // Reuse already optimized masters to avoid repeated lossy encoding.
  let full = original;
  if (previous[name]?.hash !== hash(original)) {
    const candidate = await sharp(original).resize({width:900, withoutEnlargement:true})
      .webp({quality:78, effort:6}).toBuffer();
    if (candidate.length < full.length) full = candidate;
  }
  const meta = await sharp(full).metadata();
  const entry = {width:meta.width, height:meta.height, hash:hash(full)};
  after += full.length;
  if (write && full !== original) await writeFile(file, full);
  for (const width of [160,480]) {
    const variant = await sharp(full).resize({width, withoutEnlargement:true})
      .webp({quality:width === 160 ? 72 : 76, effort:6}).toBuffer();
    const meta = await sharp(variant).metadata();
    entry['w' + width] = meta.width;
    after += variant.length;
    if (write) {
      await mkdir(new URL(width + '/', root), {recursive:true});
      await writeFile(new URL(width + '/' + name + '.webp', root), variant);
    }
  }
  manifest[name] = entry;
}
if (write) await writeFile(manifestFile, 'export const craftImageManifest = ' + JSON.stringify(manifest, null, 2) + ';\n');
console.log(`${names.size} imágenes · ${Math.round(before/1024)} KiB originales · ${Math.round(after/1024)} KiB con variantes`);
console.log(write ? 'WebP y manifiesto guardados.' : 'Simulación. Usa --write para guardar.');
