import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canTransferItem } from '../apps/web/src/lib/item-custody.ts';
import { createInventoryStore } from '../apps/web/src/lib/reader-inventory.ts';

test('one reusable object travels between stories without duplication or simultaneous loans', () => {
  const saved = new Map();
  const storage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
  const first = createInventoryStore(storage);
  const object = { id: 'universe:object:compass', title: 'Brújula', description: 'Un objeto viajero', world: 'Primer mundo' };
  first.collect(object);
  assert.equal(canTransferItem(first.list()[0], 'story:a', false), true);
  first.setState(object.id, 'delivered', 'story:a');
  const second = createInventoryStore(storage);
  assert.equal(second.collect({ ...object, world: 'Segundo mundo' }), false);
  assert.equal(canTransferItem(second.list()[0], 'story:b', false), false);
  assert.equal(canTransferItem(second.list()[0], 'story:b', true), false);
  assert.equal(canTransferItem(second.list()[0], 'story:a', true), true);
  first.setState(object.id, 'held');
  assert.equal(canTransferItem(second.list()[0], 'story:b', false), true);
  second.setState(object.id, 'delivered', 'story:b');
  assert.equal(canTransferItem(first.list()[0], 'story:a', true), false);
  assert.equal(first.list().length, 1);
});

test('unavailable items and legacy loans retain safe transfer rules', () => {
  assert.equal(canTransferItem(undefined, 'story:a', false), false);
  assert.equal(canTransferItem({ state: 'delivered' }, 'story:a', false), false);
  assert.equal(canTransferItem({ state: 'delivered' }, 'story:a', true), true);
  assert.equal(canTransferItem({ state: 'held' }, 'story:a', true), false);
});
