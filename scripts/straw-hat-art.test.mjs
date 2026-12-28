import test from 'node:test';
import assert from 'node:assert/strict';
import { strawParts, strawPattern } from '../apps/web/src/lib/straw-hat-pattern.mjs';
import { wearableSuggestions } from '../apps/web/src/lib/wearable-patterns.mjs';

for (const hatStyle of ['daisy','carlota']) {
  test('piezas del sombrero ' + hatStyle + ' conservan sus uniones y adornos', () => {
    const values = {...wearableSuggestions('brim',75,45),hatStyle};
    const parts = strawParts(values);
    assert.deepEqual(parts.map(p=>p.letter),hatStyle==='carlota'?['A','B','C','D','E','F','G','H','I']:['A','B','C','D','E','F']);
    assert.equal((parts[0].guide.match(/M/g)??[]).length,5);
    assert.equal((parts[1].path.match(/M/g)??[]).length,2);
    assert.notEqual(strawParts({...values,capHeight:values.capHeight+3})[0].path,parts[0].path);
    assert.equal(strawPattern(values).labels.length,parts.length);
  });
}
