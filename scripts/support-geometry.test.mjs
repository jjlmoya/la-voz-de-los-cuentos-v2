import test from 'node:test';
import assert from 'node:assert/strict';
import { collarLength, braceDimensions, supportFit, supportSuggestions, supportPlacement, supportPlatformPattern } from '../apps/web/src/lib/support-geometry.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { workshopMeasurements, makeWorkshopStrip } from '../apps/web/src/lib/cork-guides.mjs';

test('suggested supports leave room for the collar and both rear braces across the measurement range', () => {
  for (const circumference of [20, 35, 75, 120, 250, 400]) {
    for (const bodyHeight of [10, 25, 45, 100, 250]) {
      const values = { ...supportSuggestions(circumference, bodyHeight), bodyHeight };
      const fit = supportFit(values);
      assert.deepEqual(fit.errors, []);
      assert.deepEqual(fit.warnings, []);
      assert.ok(values.baseDepth >= fit.diameter + 2 * (fit.brace.width + 2));
      assert.ok(values.collarHeight - 8 <= bodyHeight);
      assert.equal(workshopMeasurements(circumference, bodyHeight, 10).baseCircumference, circumference);
    }
  }
});

test('rejects platforms without room for the cork or braces and warns about tall proportions', () => {
  const values = { baseCircumference: 110, collarHeight: 26, bodyHeight: 150, baseWidth: 10, baseDepth: 50 };
  const fit = supportFit(values);
  assert.equal(fit.errors.length, 2);
  assert.equal(fit.warnings.length, 1);
  assert.ok(fit.minDepth >= 94);
  assert.deepEqual(supportFit({ ...values, baseWidth: 120, baseDepth: 120 }).errors, []);
});

test('printed placement fits the oval at suggested and minimum platform sizes', () => {
  for (const circumference of [20,35,75,120,250,400]) for (const height of [10,45,250]) {
    const suggested = {...supportSuggestions(circumference,height),bodyHeight:height};
    for (const width of [suggested.baseWidth, supportFit(suggested).minWidth]) {
      const depth = supportFit({...suggested,baseWidth:width}).minDepth;
      const values = {...suggested,baseWidth:width,baseDepth:depth};
      assert.deepEqual(supportFit(values).errors,[]);
      const {cx,cy,radius,braces} = supportPlacement(values);
      const inside = (x,y) => ((x-cx)/(width/2-2))**2 + ((y-cy)/(depth/2-2))**2 <= 1+1e-8;
      for (let a=0;a<Math.PI*2;a+=.05) assert.ok(inside(cx+radius*Math.cos(a),cy+radius*Math.sin(a)));
      for (const b of braces) {
        assert.ok(inside(b.x,b.startY) && inside(b.x,b.endY));
        assert.ok(Math.abs(Math.hypot(b.x-cx,b.startY-cy)-radius)<1e-8);
      }
      const pattern = supportPlatformPattern(values);
      assert.equal(pattern.kind,'support-platform');
      assert.ok(pattern.guide.includes(' V'));
      assert.match(corkPrintMarkup(pattern,'Base'),/Copia el círculo y las dos rayas/);
    }
  }
});

test('collar and fold tabs follow the measured bottom and chosen height', () => {
  assert.equal(collarLength(110), 118);
  assert.equal(collarLength(20), 22.4);
  assert.deepEqual(braceDimensions(26), { height: 18, width: 27 });
  const strip = makeWorkshopStrip(collarLength(110), 26, true);
  assert.equal(strip.width, 122);
  assert.equal(strip.canvasHeight, 30);
  assert.match(strip.guide, /M2 20H120/);
  assert.match(strip.path, /v-8/);
});
