import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const arrows = /[\u2190-\u21ff\u27f0-\u27ff\u2900-\u297f\u2b00-\u2b11\u2794\u2798-\u27af]/u;
const emoji = /[\p{Emoji_Presentation}\p{Emoji_Modifier}]|\p{Extended_Pictographic}\uFE0F|\p{Extended_Pictographic}\u200d\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20e3/u;
const entities = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi;
const namedArrow = /^(?:(?:l|r|u|d|h)arr|(?:left|right|up|down|horiz|vert|ne|nw|se|sw).*arrow|.*harpoon.*|.*mapsto.*)$/i;

function containsProhibitedEntity(line) {
  return [...line.matchAll(entities)].some(([, decimal, hex, name]) => {
    if (name) return namedArrow.test(name);
    const codePoint = Number.parseInt(decimal ?? hex, decimal ? 10 : 16);
    if (codePoint > 0x10ffff) return false;
    const character = String.fromCodePoint(codePoint);
    return arrows.test(character) || emoji.test(character);
  });
}

export function prohibitedSymbolViolations(source) {
  return source.split(/\r?\n/).flatMap((line, index) => {
    return arrows.test(line) || emoji.test(line) || containsProhibitedEntity(line) ? [index + 1] : [];
  });
}

const textExtensions = new Set(['.astro', '.cjs', '.css', '.html', '.js', '.jsx', '.json', '.md', '.mdx', '.mjs', '.mts', '.sh', '.sql', '.svelte', '.svg', '.ts', '.tsx', '.txt', '.toml', '.xml', '.yaml', '.yml', '.vue']);
const textFilenames = new Set(['.editorconfig', '.gitignore']);
const ignoredDirectories = new Set(['.git', '.astro', 'build', 'coverage', 'dist', 'node_modules', 'output', 'vendor']);

async function scan(directory) {
  let errors = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) errors += await scan(file);
    else if (textExtensions.has(path.extname(entry.name).toLowerCase()) || textFilenames.has(entry.name)) {
      for (const line of prohibitedSymbolViolations(await readFile(file, 'utf8'))) {
        console.error(`${path.relative(root, file)}:${line}: No añadas flechas ni emojis.`);
        errors++;
      }
    }
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await scan(root);
  if (errors) process.exitCode = 1;
  else console.log('Repositorio: sin flechas ni emojis en archivos de texto.');
}
