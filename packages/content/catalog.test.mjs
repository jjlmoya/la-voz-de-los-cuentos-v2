import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog, readCatalog, paginateStory } from './index.mjs';

const source = await readCatalog();
const copy = () => structuredClone(source.entities);

test('un juego enlaza su cuento en ambas direcciones y exige ambos idiomas', () => {
  const game = source.entities.find(entity => entity.kind === 'juego');
  assert.ok(game);
  assert.ok(source.related(game.story).some(link => link.entity.id === game.id));
  const entities = copy();
  entities.find(entity => entity.id === game.id).languages = ['es'];
  assert.throws(() => createCatalog(entities));
});

test('un juego no puede usar una ficha de personaje como ilustración de portada', () => {
  const entities = copy();
  const game = entities.find(entity => entity.kind === 'juego');
  game.poster = 'finalizador:personaje:nora';
  assert.throws(() => createCatalog(entities), /debe ser ilustracion/);
});

function secondSaga() {
  const ids = new Map(source.entities.map(entity => [entity.id, entity.id.startsWith('finalizador:')
    ? entity.id.replace('finalizador:', 'segunda:')
    : `segunda:${entity.id}`]));
  const entities = JSON.parse(JSON.stringify(source.entities), (_key, value) => typeof value === 'string' ? ids.get(value) ?? value : value);
  for (const entity of entities) if (entity.slug) entity.slug = `segunda-${entity.slug}`;
  return entities;
}

test('dos sagas comparten catálogo conservando mundos, reparto y rutas independientes', () => {
  const groups = [copy(), secondSaga()];
  const identities = groups.map(entities => new Set(entities.map(entity => entity.id)));
  const entities = groups.flat();
  const catalog = createCatalog(entities);
  assert.deepEqual(new Set(catalog.stories.map(story => story.id)), new Set(entities.filter(entity => entity.kind === 'cuento').map(entity => entity.id)));
  for (const story of catalog.stories) {
    const prefix = story.id.split(':')[0] + ':';
    assert.ok(story.cast.every(id => id.startsWith(prefix)));
    assert.equal(catalog.get(story.world).kind, 'mundo');
    assert.equal(catalog.get(story.setting).world, story.world);
    const ownIdentities = identities.find(ids => ids.has(story.id));
    assert.ok(catalog.related(story.id).every(link => ownIdentities.has(link.entity.id)));
  }
});

test('multiple sagas can share one world and its established locations', () => {
  const entities = copy();
  const originalStory = source.stories.find(story => story.id === 'finalizador:cuento:la-cancion-de-nora');
  const world = entities.find(entity => entity.id === originalStory.world);
  const secondSaga = structuredClone(entities.find(entity => entity.id === originalStory.references.find(ref => ref.relation === 'saga').id));
  const secondStory = structuredClone(originalStory);

  secondSaga.id = 'segunda:saga';
  secondSaga.slug = 'segunda-saga';
  secondSaga.title = 'Second Saga';
  secondSaga.presentation.world = world.id;
  secondSaga.references = secondSaga.references.map(reference => reference.relation === 'cuento'
    ? { ...reference, id: 'segunda:cuento:la-cancion-de-nora' }
    : reference);

  secondStory.id = 'segunda:cuento:la-cancion-de-nora';
  secondStory.slug = 'segunda-la-cancion-de-nora';
  secondStory.title = 'A Story in the Shared World';
  secondStory.order = 2;
  const storyReferences = new Map([
    ['saga', { relation: 'saga', id: secondSaga.id }],
    ['world', { relation: 'mundo', id: world.id }],
    ['setting', { relation: 'escenario', id: secondStory.setting }],
    ...secondStory.cast.map(id => [id, { relation: 'personaje', id }]),
    [secondStory.hero, { relation: 'ilustracion', id: secondStory.hero }],
    ...secondStory.book.spreads.map(spread => [spread.illustration, { relation: 'ilustracion', id: spread.illustration }]),
  ]);
  secondStory.references = [...storyReferences.values()];

  const originalSagas = world.references.filter(reference => reference.relation === 'saga').map(reference => reference.id);
  world.references.push({ relation: 'saga', id: secondSaga.id });
  entities.push(secondSaga, secondStory);

  const catalog = createCatalog(entities);
  assert.equal(catalog.get(secondSaga.id).presentation.world, world.id);
  assert.equal(catalog.get(secondStory.id).world, world.id);
  assert.equal(catalog.get(secondStory.id).setting, originalStory.setting);
  assert.deepEqual(
    catalog.get(world.id).references.filter(reference => reference.relation === 'saga').map(reference => reference.id).sort(),
    [...originalSagas, secondSaga.id].sort(),
  );
});

test('el catálogo rechaza un escenario situado en un mundo distinto al del cuento', () => {
  const entities = [...copy(), ...secondSaga()];
  entities.find(entity => entity.kind === 'cuento').world = 'segunda:mundo:principal';
  assert.throws(() => createCatalog(entities), /el escenario pertenece a otro mundo/);
});

test('las posiciones editoriales usan coordenadas normalizadas completas', () => {
  const entities = copy();
  const point = entities.find(entity => entity.kind === 'mapa' && entity.points.length).points[0];
  point.x = 33.4;
  assert.throws(() => createCatalog(entities));
  point.x = .334;
  delete point.y;
  assert.throws(() => createCatalog(entities), /X e Y juntas/);
});

test('el catálogo real conecta cuento, personajes, arte y producciones en ambas direcciones', () => {
  const story = source.stories.find(story => story.id === 'finalizador:cuento:la-cancion-de-nora');
  const related = source.related(story.id).map(link => link.entity.kind);
  for (const kind of ['saga', 'ilustracion', 'musica', 'audio', 'video']) assert.ok(related.includes(kind), kind);
  for (const id of story.cast) assert.ok(source.related(id).some(link => link.entity.id === story.id));
});

test('una referencia rota bloquea la publicación', () => {
  const entities = copy();
  entities[0].references.push({ relation: 'personaje', id: 'finalizador:personaje:desconocido' });
  assert.throws(() => createCatalog(entities), /referencia inexistente/);
});

test('un personaje no puede cambiar de saga por accidente', () => {
  const entities = copy();
  const character = entities.find(entity => entity.id === 'finalizador:personaje:ines');
  character.id = 'otra-saga:personaje:ines';
  for (const entity of entities) for (const reference of entity.references) {
    if (reference.id === 'finalizador:personaje:ines') reference.id = character.id;
  }
  const story = entities.find(entity => entity.kind === 'cuento' && entity.cast.includes('finalizador:personaje:ines'));
  story.cast = story.cast.map(id => id === 'finalizador:personaje:ines' ? character.id : id);
  for (const scene of story.scenes) for (const block of scene.blocks) {
    if (block.speaker === 'finalizador:personaje:ines') block.speaker = character.id;
  }
  assert.throws(() => createCatalog(entities), /saga incorrecta/);
});

test('los diálogos deben pertenecer al reparto declarado', () => {
  const entities = copy();
  const story = entities.find(entity => entity.kind === 'cuento');
  story.scenes[0].blocks.push({ id: 'intruso', kind: 'dialogue', speaker: 'finalizador:personaje:intruso', text: 'Hola.' });
  assert.throws(() => createCatalog(entities), /voz fuera del reparto/);
});

test('dos entidades no pueden compartir identidad', () => {
  const entities = copy();
  entities.push(structuredClone(entities[0]));
  assert.throws(() => createCatalog(entities), /Identificador duplicado/);
});

test('la cara de una tarjeta debe pertenecer a ese personaje y ser individual', () => {
  const entities = copy();
  const nora = entities.find(entity => entity.id === 'finalizador:personaje:nora');
  const gregorio = entities.find(entity => entity.id === 'finalizador:personaje:gregorio');
  nora.facePortrait = gregorio.facePortrait;
  assert.throws(() => createCatalog(entities), /el retrato debe ser individual/);
});

test('el álbum no admite reutilizar una imagen ni retroceder en edad', () => {
  const entities = copy();
  const character = entities.find(entity => entity.kind === 'personaje' && entity.lifeAlbum);
  const stages = character.lifeAlbum.stages;
  const originalArt = stages[1].illustration;
  stages[1].illustration = stages[0].illustration;
  assert.throws(() => createCatalog(entities), /imágenes repetidas/);
  stages[1].illustration = originalArt;
  stages[1].age = stages[0].age;
  assert.throws(() => createCatalog(entities), /avanzar en edad/);
});

test('los cumpleaños deben existir en el calendario', () => {
  const entities = copy();
  entities.find(entity => entity.kind === 'personaje' && entity.lifeAlbum).lifeAlbum.birthday = { day: 31, month: 2 };
  assert.throws(() => createCatalog(entities), /Cumpleaños imposible/);
});

test('cada secreto tiene identidad propia para poder completar la colección', () => {
  const entities = copy();
  const notebook = entities.find(entity => entity.kind === 'personaje' && entity.notebook).notebook;
  notebook.facts[1].id = notebook.facts[0].id;
  assert.throws(() => createCatalog(entities), /identificadores repetidos/);
});

test('las indicaciones sonoras no pueden sustituir el texto de un diálogo', () => {
  const entities = copy();
  const story = entities.find(entity => entity.kind === 'cuento');
  story.scenes[0].blocks.push({ id: 'sin-voz', kind: 'dialogue', text: 'Hola.' });
  assert.throws(() => createCatalog(entities));
});

test('el libro conserva todo el cuento en su orden sin repetir ni perder párrafos', () => {
  const story = source.stories[0];
  const original = story.scenes.flatMap(scene => scene.blocks).filter(block => block.kind !== 'sound');
  const pages = paginateStory(story);
  assert.deepEqual(pages.flatMap(page => page.blocks), original);
  assert.ok(pages.every(page => page.blocks.length > 0 && source.get(page.illustration).kind === 'ilustracion'));
  assert.equal(pages.at(-1).blocks.at(-1).text, original.at(-1).text);
});

test('cada cuento debe declarar un desenlace conclusivo sin continuación obligatoria', () => {
  const entities = copy();
  entities.find(entity => entity.kind === 'cuento').closure.sequelRequired = true;
  assert.throws(() => createCatalog(entities));
});
