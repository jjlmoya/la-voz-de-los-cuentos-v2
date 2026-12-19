import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readCatalog } from './index.mjs';
import { entitySchema } from './schema.mjs';
import { storyPath, initialStorySpread } from './adventure.mjs';

const catalog = await readCatalog();
const story = catalog.get('tupi:cuento:tupi-y-el-agujero-de-repuesto');
const { spreads, adventure } = story.book;

test('el manuscrito y el libro conservan cada párrafo en orden', async () => {
  const manuscript = await readFile(new URL('../../docs/produccion/tupi-y-su-sombrero/manuscrito.md', import.meta.url), 'utf8');
  const paragraphs = manuscript.split(/\r?\n\r?\n/).map(p => p.trim()).filter(p => p && !p.startsWith('#'));
  assert.deepEqual(story.scenes.flatMap(scene => scene.blocks.map(block => block.text)), paragraphs);
  const blocks = new Map(story.scenes.flatMap(scene => scene.blocks.map(block => [block.id, block.text])));
  for (const spread of spreads) {
    const words = spread.blocks.map(id => blocks.get(id)).join(' ').split(/\s+/).length;
    assert.ok(words <= 80, spread.id + ': ' + words);
  }
});

test('la decisión libre conserva dos finales y protege enlaces de otra ruta', () => {
  assert.deepEqual(adventure.items, []);
  const first = storyPath(spreads, adventure, { choices: { '10-el-ala': 'tirar' } });
  const second = storyPath(spreads, adventure, { choices: { '10-el-ala': 'soltar' } });
  assert.equal(first.at(-1).id, '14-la-manta-compartida');
  assert.equal(second.at(-1).id, '18-el-viento-llama');
  assert.equal(initialStorySpread(spreads, adventure, {}, '18-el-viento-llama'), '10-el-ala');
  assert.equal(initialStorySpread(spreads, adventure, { choices: { '10-el-ala': 'tirar' } }, '18-el-viento-llama'), '14-la-manta-compartida');
});

test('el esquema admite decisiones sin objetos y exige objetos para las entregas', () => {
  assert.equal(entitySchema.safeParse(story).success, true);
  const copy = structuredClone(story);
  delete copy.book.adventure.graph;
  copy.book.adventure.fork = { spread: '10-el-ala', item: 'objeto', whenGiven: 'uno', otherwise: 'otro' };
  assert.equal(entitySchema.safeParse(copy).success, false);
});

test('el hallazgo propuesto apunta al bloque y al mundo correctos', () => {
  const spider = catalog.get('pendaria:especie:arana-de-trama-abierta');
  assert.equal(spider.status, 'propuesta');
  assert.equal(spider.preview, true);
  const sighting = spider.sightings[0];
  assert.equal(sighting.story, story.id);
  assert.ok(spreads.find(spread => spread.id === '03-la-aguja').blocks.includes(sighting.block));
  assert.ok(spider.references.some(ref => ref.relation === 'mundo' && ref.id === story.world));
  const map = catalog.get(catalog.get(story.world).map);
  const point = map.points.find(point => point.place === story.setting);
  assert.deepEqual([point.x, point.y], [.34, .17]);
});

test('los álbumes de Tupi y Sombrero tienen tres etapas distintas y referencias propias', () => {
  for (const who of ['tupi', 'sombrero']) {
    const character = catalog.get('tupi:personaje:' + who);
    const album = character.lifeAlbum;
    assert.equal(album.editorialStatus, 'propuesta');
    assert.equal(album.stages.length, 3);
    assert.equal(album.stages.at(-1).illustration, character.facePortrait);
    assert.equal(new Set(album.stages.map(stage => stage.illustration)).size, 3);
    if (who === 'tupi') {
      assert.ok(album.stages[0].age < album.stages[1].age && album.stages[1].age < album.stages[2].age);
    } else {
      assert.deepEqual(album.stages.map(stage => stage.ageLabel), ['Miles de años', 'Cientos de años', 'Actualidad']);
    }
    assert.equal(character.notebook.facts.length, 6);
    assert.equal(character.notebook.questions.length, 8);
    for (const stage of album.stages) {
      const art = catalog.get(stage.illustration);
      assert.ok(art.references.some(ref => ref.relation === 'personaje' && ref.id === character.id));
    }
  }
});

test('las aperturas llevan movimiento de grafito y los sonidos enlazan su arte', () => {
  for (const spread of spreads) {
    const art = catalog.get(spread.illustration);
    assert.equal(art.layers.filter(layer => layer.type === 'atmosphere' && layer.style === 'graphite').length, 1);
    for (const layer of art.layers.filter(layer => layer.type === 'onomatopoeia')) {
      assert.ok(layer.artwork);
      assert.equal(catalog.get(layer.artwork).kind, 'ilustracion');
      assert.ok(art.references.some(ref => ref.relation === 'efecto-visual' && ref.id === layer.artwork));
    }
  }
  assert.equal(catalog.get('tupi:ilustracion:11-la-noche-del-silbido').layers.filter(layer => layer.type === 'onomatopoeia').length, 2);
});
