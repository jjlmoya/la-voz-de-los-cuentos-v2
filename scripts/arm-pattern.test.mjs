import test from 'node:test';
import assert from 'node:assert/strict';
import { handOutline, armBandMarks, armBandLength, makeArmPattern, armFit } from '../apps/web/src/lib/arm-pattern.mjs';
import { workshopMeasurements, selectedGuidePattern, guidePrintPattern } from '../apps/web/src/lib/cork-guides.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';

test('las manos en espejo comparten dimensiones y las marcas de unión', () => {
  const values = { ...workshopMeasurements(96, 58, 14), circumference:96 };
  const pattern = makeArmPattern(values);
  assert.notEqual(handOutline(11,14), handOutline(11,14,0,0,true));
  assert.deepEqual(armBandMarks(values.bandWidth,96), [24,72]);
  assert.deepEqual(pattern.labels.map(l => l.text), ['A','B','C']);
  assert.deepEqual(armFit(values), []);
  assert.equal(selectedGuidePattern('hand', values).path, pattern.path);
  assert.equal(guidePrintPattern('arms',96,58,14).path, pattern.path);
  assert.match(corkPrintMarkup(pattern,'Brazos'), /Mano izquierda ×2/);
});

test('arm marks follow the measured band circumference and include the closing overlap', () => {
  const values={...workshopMeasurements(96,58,14),circumference:96,armBandCircumference:82,bandWidth:armBandLength(82)};
  assert.equal(values.bandWidth,90);
  assert.deepEqual(armBandMarks(values.bandWidth,82),[20.5,61.5]);
  const pattern=makeArmPattern(values);
  assert.match(pattern.guide,/M22.5 /);
  assert.match(pattern.guide,/M63.5 /);
  assert.match(pattern.guide,/M84 /);
  assert.deepEqual(armFit(values),[]);
  assert.ok(armFit({...values,bandWidth:83}).length);
  assert.ok(armFit({...values,bodyHeight:10,bandHeight:12}).length);
});

test('la ficha adapta el patrón a tamaños extremos y rechaza uniones inviables', () => {
  for (const [c,h] of [[20,10],[75,45],[400,250]]) {
    const values = { ...workshopMeasurements(c,h,5), circumference:c };
    const pattern = makeArmPattern(values);
    assert.ok(pattern.width >= values.bandWidth);
    assert.ok(pattern.canvasHeight > values.handHeight + values.bandHeight);
    assert.deepEqual(armFit(values), []);
    assert.equal(values.armCutLength, values.armLength + 6);
  }
  assert.equal(armFit({circumference:75,bandWidth:75,bandHeight:5,handWidth:5,handHeight:5}).length, 3);
});
