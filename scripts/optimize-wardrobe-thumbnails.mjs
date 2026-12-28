import {createRequire} from 'node:module';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {wardrobeBasics, wardrobeThumbnail} from '../apps/web/src/lib/wardrobe-pieces.mjs';
import {wearableRecipes} from '../apps/web/src/lib/workshop-wearables.mjs';

const sharp = createRequire(new URL('../apps/web/package.json', import.meta.url))('sharp');
const root = new URL('../apps/web/public/armario/', import.meta.url);
const manifestFile = new URL('../apps/web/src/lib/wardrobe-image-manifest.mjs', import.meta.url);
const write = process.argv.includes('--write');
const extra = ['boton','boton-estrella','mate','mate-star','esmalte','zapatos','botas','teatro','bosque','observatorio','peto','corona-bordado','rayas',
  'corcho','patillas','violin-delante','calzones-delante','calzones-detras','copa','copa-detras','pluma','pluma-detras',
  ...['botas','jardin','paja','sombrero-carlota','capa-carlota','chaleco-tupi','pala-corteza','luna','vestido','panuelo','estrella','mago','corona'].map(name => name + '-bordado-detras')];
const files = new Set([
  ...wardrobeBasics.map(([slot,,file]) => wardrobeThumbnail(slot,file).split('/').at(-1)),
  ...wearableRecipes.map(item => item.digital.split('/').at(-1)),
  ...extra.map(name => name + '.webp'),
]);
const manifest = {};
let originalBytes = 0, thumbBytes = 0;
for (const file of [...files].sort()) {
  const source = await readFile(new URL(file, root));
  const entry = {};
  originalBytes += source.length;
  for (const width of [160, 320]) {
    const bytes = await sharp(source).resize({width, withoutEnlargement:true})
      .webp({quality:76, effort:6}).toBuffer();
    const meta = await sharp(bytes).metadata();
    entry[width] = meta.width;
    if (width === 160) thumbBytes += bytes.length;
    if (write) {
      await mkdir(new URL('thumbs/' + width + '/', root), {recursive:true});
      await writeFile(new URL('thumbs/' + width + '/' + file, root), bytes);
    }
  }
  entry.hash = createHash('sha256').update(source).digest('hex');
  manifest['/armario/' + file] = entry;
}
if (write) await writeFile(manifestFile, 'export const wardrobeImageManifest = ' + JSON.stringify(manifest, null, 2) + ';\n');
console.log(files.size + ' imágenes · originales ' + Math.round(originalBytes/1024) + ' KiB · miniaturas 160 ' + Math.round(thumbBytes/1024) + ' KiB');
