import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog, readCatalog, paginateStory } from './index.mjs';

const source = await readCatalog();
const copy = () => structuredClone(source.entities);

test('el catálogo real conecta cuento, personajes, arte y producciones en ambas direcciones', () => {
  const story = source.stories[0];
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
  const story = entities.find(entity => entity.kind === 'cuento');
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
