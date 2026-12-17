import { test } from 'node:test';
import assert from 'node:assert/strict';
import { worldProgress, completedLocations, compileWorldProgress } from './world-progress.mjs';
import { readCatalog } from './index.mjs';
import { compileMapRegistry } from '../maps/catalog.mjs';

test('only available content counts; duplicate and obsolete discoveries cannot inflate progress', () => {
  const result = worldProgress({ places: ['village', 'square', 'square'], stories: ['nora'], laws: ['unfinished'] }, { places: ['square', 'square', 'old'], stories: ['nora'], laws: 'unfinished' });
  assert.equal(result.total, 4);
  assert.equal(result.completed, 2);
  assert.equal(result.percent, 50);
  assert.deepEqual(result.categories.places, { completed: 1, total: 2, percent: 50 });
  assert.equal(result.categories.laws.completed, 0);
});

test('empty catalogs are not presented as complete and new content lowers completion honestly', () => {
  assert.equal(worldProgress({}).percent, 0);
  const saved = { games: ['experiment'] };
  assert.equal(worldProgress({ games: ['experiment'] }, saved).percent, 100);
  assert.equal(worldProgress({ games: ['experiment', 'another'] }, saved).percent, 50);
});

test('a visit alone cannot finish a location and unvisited or empty locations cannot be completed', () => {
  const locations = [{ id: 'village', requirements: { stories: ['nora'], games: ['violin'] } }, { id: 'empty', requirements: { stories: [] } }];
  assert.deepEqual(completedLocations(locations, { places: ['village', 'empty'] }), []);
  assert.deepEqual(completedLocations(locations, { stories: ['nora'], games: ['violin'] }), []);
  assert.deepEqual(completedLocations(locations, { places: ['village'], stories: ['nora'], games: ['violin'] }), ['village']);
  assert.deepEqual(completedLocations([{ id: 'village', requirements: { games: ['violin', 'new-game'] } }], { places: ['village'], games: ['violin'] }), []);
});

test('real world requirements include its independent game, missions and species', async () => {
  const catalog = await readCatalog();
  const world = catalog.entities.find(entity => entity.kind === 'mundo');
  const maps = await compileMapRegistry(catalog, world.map, async () => ({ src: '/map.webp', width: 1000, height: 600, alt: 'Mapa' }), { preview: true });
  const { manifest, locations } = compileWorldProgress(catalog, world.id, maps);
  const village = locations.find(location => location.id === 'finalizador:lugar:villa-a-medias');
  assert.ok(village.requirements.games.includes('finalizador:juego:nora-violin'));
  assert.ok(village.links.some(link => link.href === '/cuentos/la-cancion-de-nora/#juego-el-violin-de-nora'));
  assert.ok(!village.links.some(link => link.href.startsWith('/juegos/')));
  assert.ok(village.requirements.missions.length > 0);
  assert.ok(village.requirements.species.length > 0);
  assert.equal(worldProgress(manifest, { ...manifest, locations: completedLocations(locations, manifest) }).percent, 100);
  const withoutGames = completedLocations(locations, { ...manifest, games: [] });
  assert.ok(!withoutGames.includes(village.id));
  for (const location of locations.filter(location => !location.requirements.games?.length)) {
    assert.ok(withoutGames.includes(location.id));
  }
});

test('world manifests isolate stories, games and discoveries from other worlds', () => {
  const entities = [
    { kind: 'cuento', id: 'story-a', world: 'a', setting: 'place-a', book: { missions: [] }, version: 1 },
    { kind: 'cuento', id: 'story-b', world: 'b', setting: 'place-b', book: { missions: [] }, version: 1 },
    { kind: 'juego', id: 'game-b', story: 'story-b' },
  ];
  const result = compileWorldProgress({ entities }, 'a', []);
  assert.deepEqual(result.manifest.stories, ['story-a']);
  assert.deepEqual(result.manifest.games, []);
});
