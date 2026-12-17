import { readdir, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const qaDirectory = path.resolve(projectRoot, 'apps/web/public/qa');
const relativeQaPath = path.relative(projectRoot, qaDirectory);

if (relativeQaPath.startsWith('..') || path.isAbsolute(relativeQaPath)) {
  throw new Error('QA directory is outside the project. Refusing to clear it.');
}

let entries = [];
try {
  entries = await readdir(qaDirectory, { withFileTypes: true });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const qaFiles = [];
for (const entry of entries) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;

  const filePath = path.join(qaDirectory, entry.name);
  const contents = await readFile(filePath, 'utf8');
  if (contents.includes('<!-- local-qa-document -->')) qaFiles.push(filePath);
}

if (process.argv.includes('--dry-run')) {
  console.log(`Encontradas ${qaFiles.length} ficha(s) QA local(es):`);
  for (const filePath of qaFiles) console.log(`- ${path.relative(projectRoot, filePath)}`);
} else {
  for (const filePath of qaFiles) await unlink(filePath);
  console.log(`Limpiadas ${qaFiles.length} ficha(s) QA local(es).`);
}
