import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createCatalog } from './index.mjs';
import { initialStorySpread, nextStoryRoute, storyPath } from './adventure.mjs';

// Validate the real graph independently of the image-production schedule.
async function readEntities(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map(async entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return readEntities(path);
    return entry.name.endsWith('.json') ? [JSON.parse(await readFile(path, 'utf8'))] : [];
  }));
  return groups.flat();
}
const root = fileURLToPath(new URL('../../metadata/', import.meta.url));
const catalog = createCatalog(await readEntities(root));
const nora = catalog.get('finalizador:cuento:la-cancion-de-nora');
const rey = catalog.get('finalizador:cuento:los-pantalones-del-rey');

test('la entrega de un objeto de otro cuento no abre la ruta de Lía ni la de Nora', () => {
  for (const [story, other] of [[rey, nora], [nora, rey]]) {
    const { adventure, spreads } = story.book;
    const foreignDelivery = { givenItems: [other.book.adventure.fork.item] };
    assert.equal(nextStoryRoute(adventure, foreignDelivery), adventure.fork.otherwise);
    const delivered = { givenItems: [adventure.fork.item] };
    assert.equal(nextStoryRoute(adventure, delivered), adventure.fork.whenGiven);
    for (const state of [delivered, { route: adventure.fork.otherwise }]) {
      const route = nextStoryRoute(adventure, state);
      const path = storyPath(spreads, adventure, state);
      assert.equal(path.at(-1).id, adventure.routes.find(candidate => candidate.id === route).ending);
      assert.ok(path.every(spread => !spread.route || spread.route === route));
      const otherEnding = adventure.routes.find(candidate => candidate.id !== route).ending;
      assert.equal(initialStorySpread(spreads, adventure, state, otherEnding), adventure.fork.spread);
    }
  }
});

test('las fichas de Lía conservan procedencia, orientación de objeto y escenas de descubrimiento propias', () => {
  const item = rey.book.adventure.items.find(candidate => candidate.id === rey.book.adventure.fork.item);
  assert.equal(item.recipient, 'finalizador:personaje:lia');
  assert.equal(item.request.rotation, 0);
  assert.notEqual(item.id, nora.book.adventure.fork.item);
  assert.ok(rey.book.adventure.fallbackText.includes('Lía'));
  assert.ok(nora.book.adventure.fallbackText.includes('Nora'));
  assert.ok(!rey.book.adventure.fallbackText.includes('Nora'));
  const paths = [{givenItems:[item.id]}, {route:rey.book.adventure.fork.otherwise}].map(state =>
    new Set(storyPath(rey.book.spreads, rey.book.adventure, state).flatMap(spread => spread.blocks)));
  for (const species of catalog.entities.filter(entity => entity.kind === 'especie')) {
    for (const sighting of species.sightings.filter(candidate => candidate.story === rey.id)) {
      assert.ok(paths.some(path => path.has(sighting.block)), species.id);
    }
  }
  for (const id of ["tresdedos-de-ribera", "rana-de-la-ceja-corta", "platano-de-sombra"]) {
    const sightings = catalog.get("pendaria:especie:" + id).sightings.filter(s => s.story === rey.id && s.target);
    assert.ok(paths.every(path => sightings.some(s => path.has(s.block))), id);
  }
  const atlas = catalog.get('finalizador:mapa:mundo');
  const destination = atlas.points.find(point => point.place === rey.setting);
  assert.ok(destination.discoveredBy.some(source => source.story === rey.id));
  assert.ok(atlas.points.some(point => point.place === nora.setting));
});

test('Los pantalones del rey respeta el máximo de 80 palabras por apertura en ambas rutas', () => {
  const texts = new Map(rey.scenes.flatMap(scene => scene.blocks.map(block => [block.id, block.text])));
  for (const spread of rey.book.spreads) {
    const words = spread.blocks.map(id => texts.get(id)).join(' ').trim().split(/\s+/);
    assert.ok(words.length <= 80, `${spread.id} tiene ${words.length} palabras`);
  }
});
