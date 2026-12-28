import test from 'node:test';
import assert from 'node:assert/strict';
import {corkMeasureVisual} from '../apps/web/src/lib/cork-measure-visual.mjs';

test('cork measurement drawing follows the circular approximation', () => {
  const shape=corkMeasureVisual(75,45);
  assert.ok(Math.abs(shape.diameter - 75/Math.PI) < 1e-8);
  assert.ok(corkMeasureVisual(120,45).diameter > shape.diameter);
  assert.notEqual(corkMeasureVisual(75,70).side,shape.side);
});

test('measurement drawings remain finite and within the view box at supported limits', () => {
  for (const circumference of [20,75,400]) for (const height of [10,45,250]) {
    const shape=corkMeasureVisual(circumference,height);
    for (const path of [shape.side,shape.heightMark,shape.widthMark]) assert.doesNotMatch(path,/NaN|Infinity/);
    assert.ok(shape.rx > 0 && shape.rx <= 85);
    assert.ok(shape.bottom+shape.ry+10 < 210);
  }
});
