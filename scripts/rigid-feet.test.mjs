import test from 'node:test';
import assert from 'node:assert/strict';
import { rigidFeetSize } from '../apps/web/src/lib/rigid-feet.mjs';

test('sizes the shoes and dowels for a standard wine cork', () => {
  const size = rigidFeetSize(75, 45);
  assert.deepEqual(size, { shoeLength:21, shoeWidth:10, shoeHeight:8, visibleLeg:8,
    dowelLength:18, dowelDiameter:3, insertion:5, gap:1, holeSpacing:11 });
});

test('scales with the cork and leaves room around both holes', () => {
  for (const circumference of [57, 65, 75, 85, 94]) {
    const size = rigidFeetSize(circumference, 45);
    assert.ok(size);
    assert.ok(2 * size.shoeWidth + size.gap < circumference / Math.PI);
    assert.ok(size.shoeHeight - size.insertion >= 3);
    assert.equal(size.dowelLength - 2 * size.insertion, size.visibleLeg);
  }
  assert.notEqual(rigidFeetSize(65,45).shoeLength, rigidFeetSize(90,45).shoeLength);
  assert.notEqual(rigidFeetSize(75,30).dowelLength, rigidFeetSize(75,60).dowelLength);
});

test('does not present a cutting plan outside the construction range', () => {
  for (const [circumference,height] of [[20,45],[100,45],[75,10],[75,100],[NaN,45],[75,Infinity]]) {
    assert.equal(rigidFeetSize(circumference,height), null);
  }
});

test('keeps the feet and the 3 mm holes inside the supported cork base', () => {
  for (let tenths = 566; tenths <= 942; tenths++) {
    const circumference = tenths / 10;
    const size = rigidFeetSize(circumference, 45);
    if (!size) continue;
    const radius = circumference / (2 * Math.PI);
    const holeRadius = size.dowelDiameter / 2;
    assert.ok(size.holeSpacing / 2 + holeRadius < radius);
    assert.ok(2 * size.shoeWidth + size.gap < 2 * radius);
    // At 65% of the shoe length the elliptical outline must fit the hole.
    const localWidth = size.shoeWidth * Math.sqrt(1 - (2 * .65 - 1) ** 2);
    assert.ok(localWidth > size.dowelDiameter);
    assert.ok(size.shoeHeight - size.insertion >= 3);
    assert.equal(size.dowelLength, size.visibleLeg + 2 * size.insertion);
  }
});

test('centred load has a positive conservative support margin across the construction range', async () => {
  const {rigidFeetSupportMargin} = await import('../apps/web/src/lib/rigid-feet.mjs');
  assert.equal(rigidFeetSupportMargin(null),null);
  for (let tenths = 566; tenths <= 942; tenths++) {
    for (const height of [25, 45, 70]) {
      const size = rigidFeetSize(tenths / 10,height);
      if (!size) continue;
      const margin = rigidFeetSupportMargin(size);
      assert.ok(margin >= 3, 'centred load stays inside the conservative support rectangle');
      assert.ok(margin <= size.holeSpacing / 2);
      assert.ok(margin <= size.shoeLength * .35 + 1e-9);
    }
  }
});
