import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readCatalog, repositoryRoot } from '../packages/content/index.mjs';

const sharp = createRequire(new URL('../apps/web/package.json', import.meta.url))('sharp');
const catalog = await readCatalog();
const slugs = ['carlota-cucaracha', 'don-caracol', 'dona-mariposa'];
const pending = 'docs/produccion/carlota-cucaracha/catalogo-pendiente';
const editorial = JSON.parse(await readFile(resolve(repositoryRoot, 'docs/produccion/carlota-cucaracha/perfiles-revisados.json'), 'utf8')).profiles;

test('las fichas conservan su identidad sin resumir escenas de los cuentos', async () => {
  const removed = {
    'carlota-cucaracha': [/aquella noche despertó/i, /bota del barro/i, /dejaste de bailar sobre la raíz/i],
    'don-caracol': [/cuando Carlota perdió la bota/i, /dijiste .primero probamos/i, /entrando en el baile/i],
    'dona-mariposa': [/aquella noche/i, /volaste hacia las casas antes de la función/i, /huellas del barro/i],
    damian: [/una sola maleta por atar/i, /¿Siempre queda una correa\?/i, /maleta más difícil/i],
    lia: [/teatro de tres tablillas/i, /¿Para qué tienen bolsillos tus tablas\?/i],
    nico: [/pantalón por sombrero/i, /¿Un pantalón sirve de sombrero\?/i],
    nora: [/hoy tiene una nota difícil/i, /se ríe de los embudos/i, /su canción le enseña/i],
    simon: [/un rey que pierde algo importantísimo/i],
  };
  for (const [slug, patterns] of Object.entries(removed)) {
    const saga = slugs.includes(slug) ? 'carlota-cucaracha' : 'finalizador';
    const path = resolve(repositoryRoot, `metadata/${saga}/personajes/${slug}/ficha.json`);
    const character = JSON.parse(await readFile(path, 'utf8'));
    const prose = [
      character.description, character.readerDescription, ...(character.about ?? []),
      ...(character.notebook?.facts ?? []).map(fact => fact.value),
      ...(character.notebook?.questions ?? []).flatMap(question => [question.question, question.answer, question.shortAnswer]),
    ].filter(Boolean).join('\n');
    for (const pattern of patterns) assert.doesNotMatch(prose, pattern, slug);
  }
});

for (const slug of slugs) {
  test(`el álbum de ${slug} tiene tres caras distintas y transparentes`, async () => {
    const character = catalog.get(`carlota-cucaracha:personaje:${slug}`);
    const stages = character.lifeAlbum.stages;
    assert.equal(stages.length, 3);
    assert.deepEqual(stages.map(stage => stage.id), ['infancia', 'anterior', 'actual']);
    assert.ok(stages.every((stage, index) => !index || stage.age > stages[index - 1].age));
    assert.equal(stages[2].illustration, character.facePortrait);
    const hashes = new Set();
    for (const stage of stages) {
      const art = catalog.get(stage.illustration);
      const path = resolve(repositoryRoot, art.file);
      const bytes = await readFile(path);
      hashes.add(createHash('sha256').update(bytes).digest('hex'));
      const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const alpha = (x, y) => data[(y * info.width + x) * 4 + 3];
      for (const [x, y] of [[0, 0], [info.width - 1, 0], [0, info.height - 1], [info.width - 1, info.height - 1]]) {
        assert.ok(alpha(x, y) < 20, `${slug} ${stage.id}: fondo opaco`);
      }
      let transparent = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] < 20) transparent++;
      assert.ok(transparent / (info.width * info.height) > .1, `${slug} ${stage.id}: falta transparencia`);
      assert.match(art.productionNote, /transparen/i);
    }
    assert.equal(hashes.size, 3);
  });

  test(`la ficha de ${slug} está completa y coincide con la edición preparada`, async () => {
    const path = `metadata/carlota-cucaracha/personajes/${slug}/ficha.json`;
    const character = JSON.parse(await readFile(resolve(repositoryRoot, path), 'utf8'));
    const staged = JSON.parse(await readFile(resolve(repositoryRoot, pending, path), 'utf8'));
    assert.deepEqual(character, staged);
    assert.deepEqual(character, editorial[slug].ficha);
    for (const asset of ['retrato', 'cara-frontal', 'cara-infancia', 'cara-anterior']) {
      const art = JSON.parse(await readFile(resolve(repositoryRoot, `metadata/carlota-cucaracha/personajes/${slug}/${asset}.json`), 'utf8'));
      assert.deepEqual(art, editorial[slug][asset]);
    }
    assert.ok(character.about.length >= 2 && character.about.every(p => p.trim().length > 30));
    assert.equal(character.notebook.facts.length, 6);
    assert.equal(character.notebook.questions.length, 8);
    assert.equal(new Set(character.notebook.questions.map(q => q.question)).size, 8);
    assert.ok(character.notebook.questions.every(q => q.answer.length > 20));
    assert.ok(character.voice.direction && character.appearance.direction && character.tagline);
  });
}
