import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { makeCorkPattern, patternTiles } from '../apps/web/src/lib/cork-patterns.mjs';
import { wizardPattern } from '../apps/web/src/lib/wizard-hat-pattern.mjs';
import { scarfPattern } from '../apps/web/src/lib/scarf-pattern.mjs';
import { shortsPattern } from '../apps/web/src/lib/shorts-pattern.mjs';
import { vestPattern } from '../apps/web/src/lib/vest-pattern.mjs';
import { leafCapePattern } from '../apps/web/src/lib/leaf-cape-pattern.mjs';
import { dressPattern } from '../apps/web/src/lib/dress-pattern.mjs';
import { jacketPattern } from '../apps/web/src/lib/jacket-pattern.mjs';
import { makeArmPattern } from '../apps/web/src/lib/arm-pattern.mjs';
import { workshopMeasurements } from '../apps/web/src/lib/cork-guides.mjs';
import { makeDetailPattern } from '../apps/web/src/lib/cork-details.mjs';
import { supportPlatformPattern, supportSuggestions } from '../apps/web/src/lib/support-geometry.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { makeWearablePattern, wearableSuggestions } from '../apps/web/src/lib/wearable-patterns.mjs';

const chrome = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(existsSync);
if (!chrome) throw new Error('Define CHROME_BIN con la ruta de Chrome o Chromium.');
const dir = mkdtempSync(join(tmpdir(), 'cork-print-'));
const css = readFileSync('apps/web/src/styles/cork-workshop.css', 'utf8');
function run(command, args) {
  const result = spawnSync(command, args, { encoding:'utf8', timeout:45000, maxBuffer:4 * 1024 * 1024, env:{...process.env, LC_ALL:'C'} });
  if (result.error || result.status !== 0) throw new Error(command + ': ' + (result.error?.message || result.stderr));
  return result.stdout;
}
function calibrationPixels(ppm) {
  // Poppler emits an uncompressed P6 image at 254 dpi, or 10 pixels per millimetre.
  const header = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(ppm.subarray(0, 100).toString('ascii'));
  assert.ok(header, 'Formato PPM inesperado');
  const width = Number(header[1]), height = Number(header[2]), offset = header[0].length;
  let best = 0;
  for (let y = Math.floor(height * .79); y < height * .92; y++) {
    let runLength = 0;
    for (let x = 20; x < 340; x++) {
      const i = offset + (y * width + x) * 3;
      if (ppm[i] < 100 && ppm[i+1] < 100 && ppm[i+2] < 100) runLength++;
      else { if (runLength >= 190 && runLength <= 210) best = Math.max(best, runLength); runLength = 0; }
    }
  }
  return best;
}
try {
  const cases = [
  ['gorro-mago', wizardPattern(wearableSuggestions('cone',96,58))],
  ['panuelo', scarfPattern(wearableSuggestions('scarf',96,58))],
  ['calzoncillos', shortsPattern(wearableSuggestions('shorts',96,58))],
  ['chaleco', vestPattern(wearableSuggestions('vest',96,58))],
  ['vestido', dressPattern({...wearableSuggestions('dress',96,58),dressMotif:'flower'})],
  ['chaqueta', jacketPattern(wearableSuggestions('jacket',96,58))],
  ['corona', makeCorkPattern('crown', {circumference:96,bodyHeight:58,height:17})],
  ['corona-varias-hojas', makeCorkPattern('crown', {circumference:400,bodyHeight:100,height:30})],
  ['brazos', makeArmPattern({...workshopMeasurements(96,58,14), circumference:96})],
    ['capa', leafCapePattern(wearableSuggestions('cape',400,250))],
    ['base', makeDetailPattern('base', 76, 80)],
    ['base-con-marcas', supportPlatformPattern(supportSuggestions(96,58))],
    ['peto', makeWearablePattern('pinafore', wearableSuggestions('pinafore', 96, 58))],
    ['vista-abierta', makeDetailPattern('base', 76, 80), true],
  ];
  for (const [name, pattern, dialogOpen] of cases) {
    const markup = corkPrintMarkup(pattern, name);
    if (patternTiles(pattern).length > 1) {
      assert.ok(markup.includes('Recorta el margen por la línea gris'), name + ' · instrucciones de unión');
      const tiles = patternTiles(pattern);
      for (const tile of tiles) {
        if (tile.column > 0) assert.ok(markup.includes('M' + (tile.x + 4) + ' ' + tile.y + 'v220'), name + ' · corte vertical');
        if (tile.row > 0) assert.ok(markup.includes('M' + tile.x + ' ' + (tile.y + 4) + 'h180'), name + ' · corte horizontal');
      }
    }
    const html = '<!doctype html><html lang="es"><meta charset="utf-8"><style>' + css +
      '</style><body><header>Cabecera web</header><main><div class="workshop-shell">' +
      '<nav class="workshop-nav">Navegación</nav><div class="cork-workshop">Guía' +
      (dialogOpen ? '<dialog class="print-dialog">Vista previa</dialog>' : '') + '</div>' +
      '<div class="pattern-print">' + corkPrintMarkup(pattern, name) +
      '</div></div></main><footer>Pie web</footer>' +
      (dialogOpen ? '<script>document.querySelector("dialog").showModal()</script>' : '') + '</body></html>';
    const source = join(dir, name + '.html'), pdf = join(dir, name + '.pdf');
    writeFileSync(source, html);
    run(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      '--user-data-dir=' + join(dir, 'chrome-profile'), '--no-pdf-header-footer',
      '--print-to-pdf=' + pdf, pathToFileURL(source).href]);
    const info = run('pdfinfo', [pdf]);
    const pages = Number(/Pages:\s+(\d+)/.exec(info)?.[1]);
    const size = /Page size:\s+([\d.]+) x ([\d.]+) pts/.exec(info);
    assert.equal(pages, patternTiles(pattern).length, name + ' · número de hojas');
    assert.ok(size && Math.abs(Number(size[1]) - 595.28) < 1 && Math.abs(Number(size[2]) - 841.89) < 1, name + ' · tamaño A4');
    const raster = join(dir, name);
    run('pdftoppm', ['-f','1','-l','1','-r','254','-singlefile',pdf,raster]);
    // The .4 mm stroke adds four pixels to the line's 20 mm centre-to-centre span.
    const pixels = calibrationPixels(readFileSync(raster + '.ppm')) - 4;
    assert.ok(pixels >= 198 && pixels <= 202, name + ' · línea de control: ' + pixels + ' píxeles');
    console.log(name + ' · ' + pages + (pages === 1 ? ' hoja' : ' hojas') + ' A4 · línea de 20 mm comprobada');
  }
} finally {
  if (process.env.KEEP_CORK_PRINT_CHECK === '1') console.log('Archivos de prueba en ' + dir);
  else rmSync(dir, {recursive:true, force:true});
}
