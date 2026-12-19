// Prepara imágenes ya generadas para su revisión. Nunca modifica el catálogo.
import { createRequire } from 'node:module';
import { readFile, readdir, mkdir, mkdtemp, rename, rm, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, basename, join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const sharp = require('sharp');
const limit = 1536 * 1024;
const extensions = new Set(['png', 'webp', 'jpg', 'jpeg', 'tif', 'tiff']);

export async function inspectBatch(manifest, sourceDirectory) {
  const files = await readdir(sourceDirectory, { withFileTypes: true });
  const errors = [];
  const sources = [];
  for (const item of manifest.images) {
    const matches = files.filter(file => file.isFile() &&
      new RegExp('^' + item.id + '\\.[a-z]+$', 'i').test(file.name) &&
      extensions.has(file.name.split('.').at(-1).toLowerCase()));
    if (matches.length !== 1) {
      errors.push(item.id + ': se esperaba un archivo con ese número y se encontraron ' + matches.length);
      continue;
    }
    const source = join(sourceDirectory, matches[0].name);
    try {
      const image = sharp(source);
      const meta = await image.metadata();
      if (!meta.width || !meta.height || !extensions.has(meta.format)) throw new Error('formato no admitido');
      if (meta.pages && meta.pages > 1) throw new Error('se necesita una imagen de una sola página');
      const actualAspectRatio = meta.width / meta.height;
      const expectedAspectRatio = item.aspectRatio ?? 1;
      if (Math.abs(actualAspectRatio - expectedAspectRatio) > 0.035) {
        const shape = expectedAspectRatio === 0.75 ? 'vertical 3:4' : 'cuadrada';
        throw new Error(`se esperaba una imagen ${shape}, sin recorte automático`);
      }
      if (item.transparent) {
        if (!meta.hasAlpha) throw new Error('la lámina necesita transparencia');
        const stats = await image.stats();
        if (stats.channels.at(-1).min === 255) throw new Error('el canal alfa es completamente opaco');
      }
      sources.push({ item, source, meta });
    } catch (error) {
      errors.push(item.id + ': ' + error.message);
    }
  }
  return { sources, errors };
}

export async function stageBatch(manifest, sourceDirectory, destinationDirectory) {
  const { sources, errors } = await inspectBatch(manifest, sourceDirectory);
  if (errors.length) throw new Error(errors.join('\n'));
  const output = resolve(destinationDirectory);
  try { await stat(output); throw new Error('La carpeta de salida ya existe: ' + output); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  await mkdir(dirname(output), { recursive: true });
  const temporary = await mkdtemp(join(dirname(output), '.tupi-preparacion-'));
  const report = [];
  try {
    for (const { item, source, meta } of sources) {
      const original = await readFile(source);
      const sha256 = createHash('sha256').update(original).digest('hex');
      let data;
      for (const quality of [86, 82, 78, 74, 70]) {
        data = await sharp(original).rotate().resize({
          width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true
        }).webp({ quality, alphaQuality: 100, effort: 6 }).toBuffer();
        if (data.length <= limit) break;
      }
      if (data.length > limit) throw new Error(item.id + ': excede 1536 KiB');
      const target = resolve(temporary, item.destination);
      const rel = relative(temporary, target);
      if (rel.startsWith('..') || isAbsolute(rel) || !rel.endsWith('.webp')) {
        throw new Error(item.id + ': destino no válido');
      }
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, data);
      const final = await sharp(data).metadata();
      report.push({
        id: item.id, title: item.title, source: basename(source), sha256,
        destination: item.destination, width: final.width, height: final.height,
        aspectRatio: Number((final.width / final.height).toFixed(3)),
        bytes: data.length, transparent: final.hasAlpha,
        warnings: Math.min(meta.width, meta.height) < 1000 ? ['Resolución de origen inferior a 1000 píxeles.'] : [],
        review: 'pendiente'
      });
    }
    await writeFile(join(temporary, 'informe-revision.json'), JSON.stringify(report, null, 2) + '\n');
    await rename(temporary, output);
  } catch (error) {
    await rm(temporary, { recursive: true, force: true });
    throw error;
  }
  return report;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [source, output] = process.argv.slice(2);
  if (!source || !output) throw new Error('Uso: node scripts/preparar-lote-tupi.mjs carpeta-origen carpeta-nueva-de-revision');
  const manifest = JSON.parse(await readFile(resolve(root, 'docs/produccion/tupi-y-su-sombrero/lote-arte.json'), 'utf8'));
  const report = await stageBatch(manifest, resolve(source), resolve(output));
  console.log(report.length + ' imágenes preparadas en ' + resolve(output) + '. Revisión visual pendiente.');
}
