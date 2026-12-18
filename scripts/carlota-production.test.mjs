import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { readCatalog, repositoryRoot } from '../packages/content/index.mjs';
import { storyPath, nextStoryRoute } from '../packages/content/adventure.mjs';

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
