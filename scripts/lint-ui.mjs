import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const arrows = /[\u2190-\u21ff\u27f0-\u27ff\u2900-\u297f\u2b00-\u2b11\u2794\u2798-\u27af]/u;
const entities = /&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi;
const namedArrow = /^(?:(?:l|r|u|d|h)arr|(?:left|right|up|down|horiz|vert|ne|nw|se|sw).*arrow|.*harpoon.*|.*mapsto.*)$/i;

export function arrowViolations(source) {
  return source.split(/\r?\n/).flatMap((line, index) => {
    const encodedArrow = [...line.matchAll(entities)].some(([, decimal, hex, name]) => {
      if (name) return namedArrow.test(name);
      const codePoint = Number.parseInt(decimal ?? hex, decimal ? 10 : 16);
      return codePoint <= 0x10ffff && arrows.test(String.fromCodePoint(codePoint));
    });
    return arrows.test(line) || encodedArrow ? [index + 1] : [];
  });
}

async function scan(directory) {
  let errors = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) errors += await scan(file);
    else if (/\.(astro|[cm]?[jt]sx?|html|json)$/.test(entry.name)) {
      for (const line of arrowViolations(await readFile(file, 'utf8'))) {
        console.error(`${path.relative(root, file)}:${line}: No añadas flechas de texto. Usa una etiqueta clara; reserva los iconos para controles de navegación.`);
        errors++;
      }
    }
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await scan(path.join(root, 'apps/web/src'));
  if (errors) process.exitCode = 1;
  else console.log('UI: sin flechas de texto en los enlaces ni controles.');
}
