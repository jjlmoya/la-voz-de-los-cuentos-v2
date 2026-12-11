import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInventoryStore, normalizeInventory, inventoryKey } from '../apps/web/src/lib/reader-inventory.ts';

const item = id => ({ id, title: `Objeto ${id}`, description: 'Un recuerdo', world: 'Pendaria', sourceHref: '/cuentos/la-cancion-de-nora/' });
function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}
test('twenty unique objects persist between store instances without duplicates', () => {
  const saved = storage();
  const first = createInventoryStore(saved);
  for (let index = 0; index < 20; index++) assert.equal(first.collect(item(String(index))), true);
  assert.equal(first.collect(item('0')), false);
  assert.equal(createInventoryStore(saved).list().length, 20);
});
test('invalid saved data and unsafe item URLs are ignored', () => {
  const saved = storage();
  saved.setItem(inventoryKey, '{broken');
  assert.deepEqual(createInventoryStore(saved).list(), []);
  assert.deepEqual(normalizeInventory({ items: [item('1')] }), []);
  const items = normalizeInventory([null, {}, item('1'), item('1'), { ...item('2'), image: '//external.test/a.png', sourceHref: 'javascript:alert(1)' }]);
  assert.equal(items.length, 2);
  assert.equal(items[1].image, undefined);
  assert.equal(items[1].sourceHref, undefined);
});
test('unavailable storage keeps collected objects for the current page', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  for (const saved of [undefined, broken]) {
    const inventory = createInventoryStore(saved);
    assert.equal(inventory.collect(item('1')), true);
    assert.equal(inventory.collect(item('2')), true);
    assert.equal(inventory.list().length, 2);
    assert.equal(inventory.collect(item('1')), false);
  }
});

test('giving an owned object removes only that object and persists the change', () => {
  const saved = storage();
  const inventory = createInventoryStore(saved);
  inventory.collect(item('bow'));
  inventory.collect(item('another-world'));
  assert.equal(inventory.remove('missing'), false);
  assert.equal(inventory.remove('bow'), true);
  assert.equal(inventory.remove('bow'), false);
  assert.deepEqual(createInventoryStore(saved).list().map(item => item.id), ['another-world']);
  assert.equal(inventory.collect(item('bow')), true);
});
