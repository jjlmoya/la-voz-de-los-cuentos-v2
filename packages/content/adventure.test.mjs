import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog, createCatalog } from './index.mjs';
import { storyPath, selectedStoryRoute, nextStoryRoute, initialStorySpread } from './adventure.mjs';

const source = await readCatalog();
const story = source.stories.find(story => story.id === 'finalizador:cuento:la-cancion-de-nora');
const { adventure, spreads } = story.book;
const delivered = { givenItems: [adventure.fork.item] };

test('only delivery unlocks the original route; possession alone does not', () => {
  assert.equal(nextStoryRoute(adventure, {}), 'sin-arco');
  assert.equal(nextStoryRoute(adventure, { route: 'con-arco' }), 'sin-arco');
  assert.equal(nextStoryRoute(adventure, delivered), 'con-arco');
});

test('each route has its own complete ending and excludes the other story', () => {
  for (const state of [delivered, { route: 'sin-arco' }]) {
    const route = selectedStoryRoute(adventure, state);
    const path = storyPath(spreads, adventure, state);
    assert.ok(path.every(page => !page.route || page.route === route));
    assert.equal(path.at(-1).id, adventure.routes.find(candidate => candidate.id === route).ending);
    assert.equal(path.filter(page => !page.route).length, 5);
    const resumed = JSON.parse(JSON.stringify(state));
    assert.deepEqual(storyPath(spreads, adventure, resumed), path);
  }
});

test('deep links cannot bypass the decision or enter the other route', () => {
  const original = spreads.find(page => page.route === 'con-arco').id;
  const alternative = spreads.find(page => page.route === 'sin-arco').id;
  assert.equal(initialStorySpread(spreads, adventure, {}, original), adventure.fork.spread);
  assert.equal(initialStorySpread(spreads, adventure, delivered, alternative), adventure.fork.spread);
  assert.equal(initialStorySpread(spreads, adventure, delivered, original), original);
  assert.equal(initialStorySpread(spreads, adventure, { route: 'sin-arco' }, undefined, alternative), alternative);
});

test('returning to the decision and delivering the bow changes the route', () => {
  const state = { route: 'sin-arco', ...delivered };
  assert.equal(selectedStoryRoute(adventure, state), 'con-arco');
  assert.equal(storyPath(spreads, adventure, state).at(-1).id, '13-la-ultima-nota');
  assert.equal(selectedStoryRoute(adventure, { givenItems: [] }), undefined);
});

test('catalog rejects unreachable objects, unknown routes and missing endings', () => {
  for (const mutate of [
    candidate => { candidate.book.adventure.items[0].foundOn = '13-la-ultima-nota'; },
    candidate => { candidate.book.spreads.at(-1).route = 'unknown'; },
    candidate => { candidate.book.adventure.routes[1].ending = '13-la-ultima-nota'; },
    candidate => { candidate.book.adventure.fork.item = 'missing'; },
  ]) {
    const entities = structuredClone(source.entities);
    mutate(entities.find(entity => entity.id === story.id));
    assert.throws(() => createCatalog(entities));
  }
});
