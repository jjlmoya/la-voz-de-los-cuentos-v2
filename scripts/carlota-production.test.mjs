import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { readCatalog, repositoryRoot } from '../packages/content/index.mjs';
import { storyPath, nextStoryRoute } from '../packages/content/adventure.mjs';
import { compileMapRegistry } from '../packages/maps/catalog.mjs';

const catalog = await readCatalog();
const story = catalog.get('carlota-cucaracha:cuento:carlota-y-el-tremendo-tac');
const { spreads, adventure } = story.book;

test('la dirección de arte cubre las aperturas vigentes del cuento', async () => {
  const direction = await readFile(resolve(repositoryRoot, 'docs/produccion/carlota-cucaracha/direccion-arte-aperturas.md'), 'utf8');
  const ids = [...direction.matchAll(/^\| (c\d+|r_\w+\d+|f_\w+\d+) \|/gm)].map(match => match[1]);
  assert.deepEqual(ids, spreads.map(spread => spread.id));
  for (const scene of story.scenes) {
    const spread = spreads.find(item => item.id === scene.id);
    assert.equal(catalog.get(spread.illustration).title, scene.title);
  }
});

test('Carlota usa la bifurcación y la custodia del lector compartido', () => {
  assert.equal(adventure.graph, undefined);
  const [ramita] = adventure.items;
  assert.equal(adventure.items.length, 1);
  assert.equal(adventure.fork.item, ramita.id);
  const delivered = { givenItems: [ramita.id] };
  assert.equal(storyPath(spreads, adventure, delivered).at(-1).id, 'f_huellas04');
  const recovered = { givenItems: [], route: nextStoryRoute(adventure, {}) };
  assert.equal(storyPath(spreads, adventure, recovered).at(-1).id, 'f_semilla04');
});

test('cada apertura tiene una ilustración distinta y avistamientos vinculados', async () => {
  const hashes = new Set();
  const species = catalog.related(story.id).filter(entry => entry.relation === 'cuento' && entry.entity.kind === 'especie').map(entry => entry.entity);
  assert.equal(species.length, 16);
  const blocks = new Set(story.scenes.flatMap(scene => scene.blocks.map(block => block.id)));
  for (const spread of spreads) {
    const art = catalog.get(spread.illustration);
    const bytes = await readFile(resolve(repositoryRoot, art.file));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    hashes.add(createHash('sha256').update(bytes).digest('hex'));
    assert.ok(species.some(entry => entry.sightings.some(sighting => sighting.story === story.id && spread.blocks.includes(sighting.block))), spread.id);
  }
  assert.equal(hashes.size, spreads.length);
  for (const entry of species) {
    await access(resolve(repositoryRoot, entry.file));
    for (const sighting of entry.sightings.filter(item => item.story === story.id)) {
      assert.ok(blocks.has(sighting.block));
      assert.ok(sighting.target && sighting.target.x >= 0 && sighting.target.x <= 1 && sighting.target.y >= 0 && sighting.target.y <= 1);
    }
  }
});

test('la portada de la saga tiene una ilustración propia y sitúa a Carlota en Vastoria', () => {
  const saga = catalog.get('carlota-cucaracha:saga:principal');
  const cover = catalog.get(saga.presentation.hero);
  assert.equal(cover.kind, 'ilustracion');
  assert.match(cover.alt, /Carlota.*Vastoria/);
  assert.ok(!spreads.some(spread => catalog.get(spread.illustration).file === cover.file));
});

test('el mapamundi muestra el icono del Rosal y abre su mapa interior', async () => {
  const maps = await compileMapRegistry(catalog, 'vastoria:mapa:mundo', async id => {
    const art = catalog.get(id);
    return { src: '/' + art.file, width: 1774, height: 887, alt: art.alt };
  });
  const world = maps.find(map => map.id === 'vastoria:mapa:mundo');
  const spot = world.spots.find(item => item.place === 'vastoria:lugar:rosal-del-estanque');
  assert.match(spot.icon.src, /rosal-del-estanque-icono\.webp$/);
  assert.deepEqual(spot.target, { kind:'map', id:'vastoria:mapa:rosal-del-estanque' });
  assert.equal(maps.find(map => map.id === spot.target.id).spots.length, 3);
});
