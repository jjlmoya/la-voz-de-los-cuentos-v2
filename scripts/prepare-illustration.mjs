import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { mkdir } from 'node:fs/promises';

const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const { default: sharp } = await import(pathToFileURL(require.resolve('sharp')).href);
const [source, destination] = process.argv.slice(2);
if (!source || !destination || !destination.endsWith('.webp')) {
  throw new Error('Uso: node scripts/prepare-illustration.mjs origen destino.webp');
}
if (resolve(source) === resolve(destination)) throw new Error('Conservar el original: origen y destino deben ser distintos.');
await mkdir(dirname(resolve(destination)), { recursive: true });
await sharp(source).rotate().resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82, effort: 6 }).toFile(destination);
const image = await sharp(destination).metadata();
if (image.format !== 'webp') throw new Error('La imagen final debe ser WebP.');
console.log(`${destination}: ${image.width} × ${image.height}, WebP`);
