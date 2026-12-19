import { createRequire } from 'node:module';
import { readdir, stat } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const { default: sharp } = await import(pathToFileURL(require.resolve('sharp')).href);
const imageExtension = /\.(?:png|jpe?g|jfif|gif|avif|jxl|bmp|tiff?|svg|ico|icns|jp2|j2k|psd|heic|heif)$/i;
const ignoredDirectories = new Set(['node_modules', 'dist', 'build', '.astro', '.git', 'vendor']);
const archivedIllustrationDirectories = new Set([
  'docs/produccion/tupi-y-su-sombrero/arte/originales',
  'docs/produccion/tupi-y-su-sombrero/arte/perfiles',
  'docs/produccion/tupi-y-su-sombrero/arte/verticales',
  'tmp/tupi-lote-vertical'
]);
const maxDimension = 2200;
const maxBytes = 1.5 * 1024 * 1024;
const fixHint = 'Solución: ejecuta `node scripts/prepare-illustration.mjs <origen> <destino.webp>`, sustituye el original y actualiza sus referencias.';

async function* walk(directory) {
  const relativeDirectory = relative(root, directory).replaceAll('\\', '/');
  if (archivedIllustrationDirectories.has(relativeDirectory)) return;
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    if (directory === root && entry.name === 'output' && entry.isDirectory()) continue;
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.isFile()) yield path;
  }
}

export function isYoutubeThumbnail(name) {
  return /^metadata\/[^/]+\/cuentos\/[^/]+\/miniaturas\/youtube\/candidatas\/[^/]+\.jpe?g$/i.test(name.replaceAll('\\', '/'));
}

export async function inspectImageAssets() {
  const issues = [];
  for await (const path of walk(root)) {
    const name = relative(root, path);
    const extension = extname(path);
    const thumbnail = isYoutubeThumbnail(name);
    const format = thumbnail ? 'jpeg' : 'webp';
    if (!thumbnail && imageExtension.test(extension)) {
      issues.push(`${name}: usa .webp; se encontró ${extension}. ${fixHint}`);
      continue;
    }
    if (!thumbnail && extension.toLowerCase() !== '.webp') continue;

    const file = await stat(path);
    let metadata;
    try {
      metadata = await sharp(path).metadata();
    } catch {
      issues.push(`${name}: no se puede leer como imagen ${format}. ${fixHint}`);
      continue;
    }
    if (metadata.format !== format) issues.push(`${name}: la extensión ${extension} no coincide con su formato real. ${fixHint}`);
    if (metadata.width > maxDimension || metadata.height > maxDimension) {
      issues.push(`${name}: ${metadata.width}x${metadata.height} excede ${maxDimension}px. ${fixHint}`);
    }
    if (file.size > maxBytes) {
      issues.push(`${name}: ${Math.ceil(file.size / 1024)} KiB excede 1536 KiB. ${fixHint}`);
    }
  }
  return issues;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const issues = await inspectImageAssets();
  if (issues.length) {
    console.error(`Reglas de imagen incumplidas (${issues.length}):\n- ${issues.join('\n- ')}`);
    process.exitCode = 1;
  } else {
    console.log('Las imágenes cumplen las reglas de formato y optimización.');
  }
}
