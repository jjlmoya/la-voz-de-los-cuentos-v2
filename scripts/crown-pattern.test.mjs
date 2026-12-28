import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCorkPattern } from '../apps/web/src/lib/cork-patterns.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';

const coordinates = path => [...path.matchAll(/([ML])([\d.]+) ([\d.]+)/g)].map(([,command,x,y]) => ({command,x:+x,y:+y}));

test('la corona repite el perfil en el solape y alinea las marcas de costura', () => {
  for (const circumference of [20, 42.5, 75, 96, 220, 400]) {
    const pattern = makeCorkPattern('crown', {circumference,bodyHeight:58,height:17});
    const points = coordinates(pattern.path);
    const marks = [...pattern.guide.matchAll(/M([\d.]+) ([\d.]+)V([\d.]+)/g)];
    assert.equal(marks.length, 2);
    assert.ok(Math.abs((+marks[1][1] - +marks[0][1]) - circumference) < .02);
    assert.equal(marks[0][2], marks[1][2]);
    assert.ok(Math.abs(points.at(-2).x - (2 + pattern.top)) < .02);
    assert.equal(points.at(-1).y, 19);
    assert.match(corkPrintMarkup(pattern,'Corona'), /Superpón los extremos/);
  }
});

test('la altura ajustada y el perfil son imprimibles en varias hojas', () => {
  const pattern = makeCorkPattern('crown',{circumference:400,bodyHeight:250,height:120});
  const markup = corkPrintMarkup(pattern,'Corona');
  assert.match(markup,/Hoja 1 de 3/);
  assert.match(markup,/Esta línea mide 20 mm/);
  assert.ok(pattern.height <= pattern.bodyHeight);
});
