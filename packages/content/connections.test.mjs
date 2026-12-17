import { test } from 'node:test';
import assert from 'node:assert/strict';
import { worldConnectionSchema, validateWorldConnections, connectionsForWorld } from './connections.mjs';
import { createCatalog, readCatalog } from './index.mjs';
import { connectedUniverse } from './testing/connected-universe.mjs';

function fixture(type) {
  const connection = { id: 'thread', title: 'Un hilo', description: 'Una relación documentada.', type, sourceStory: 'story:a', targetStory: 'story:b',
    ...(type === 'personaje' || type === 'objeto' ? { subject: 'shared:item' } : {}),
    ...(type === 'fenomeno' ? { sourcePhenomenon: 'law:a', targetPhenomenon: 'law:b' } : {}),
  };
  const world = { id: 'world:a', kind: 'mundo', connections: [connection], references: ['story:a', 'story:b', 'shared:item', 'law:a', 'law:b'].map(id => ({ id })) };
  const entities = [world, { id: 'world:b', kind: 'mundo', connections: [] },
    ...['a', 'b'].map(id => ({ id: `story:${id}`, kind: 'cuento', world: `world:${id}`, cast: ['shared:item'], book: { adventure: { items: [{ id: 'shared:item', title: 'La brújula' }] } } })),
    { id: 'shared:item', kind: 'personaje' },
    ...['a', 'b'].map(id => ({ id: `law:${id}`, kind: 'fenomeno', world: `world:${id}`, sources: [{ story: `story:${id}` }] })),
  ];
  const get = id => entities.find(entity => entity.id === id);
  return { world, connection, entities, get };
}

for (const type of ['personaje', 'objeto', 'fenomeno', 'relato']) {
  test(`${type}: a documented connection resolves from both worlds without duplication`, () => {
    const data = fixture(type);
    worldConnectionSchema.parse(data.connection);
    validateWorldConnections(data.world, data.get);
    const first = connectionsForWorld(data, 'world:a');
    const second = connectionsForWorld(data, 'world:b');
    assert.equal(first[0].destination.id, 'world:b');
    assert.equal(second[0].destination.id, 'world:a');
    assert.equal(first[0].key, second[0].key);
    assert.deepEqual(connectionsForWorld(data, 'unknown'), []);
  });
}

test('connections require distinct worlds, cross-references and unique identities', () => {
  for (const mutate of [
    data => { data.get('story:b').world = 'world:a'; },
    data => { data.world.references = []; },
    data => { data.world.connections.push(structuredClone(data.connection)); },
    data => { data.connection.sourceStory = 'story:b'; },
  ]) {
    const data = fixture('relato');
    mutate(data);
    assert.throws(() => validateWorldConnections(data.world, data.get));
  }
});

test('a shared name cannot substitute for an actual character, item or phenomenon appearance', () => {
  for (const type of ['personaje', 'objeto', 'fenomeno']) {
    const data = fixture(type);
    if (type === 'personaje') data.get('story:b').cast = [];
    if (type === 'objeto') data.get('story:b').book.adventure.items[0].id = 'another:item';
    if (type === 'fenomeno') data.get('law:b').sources = [];
    assert.throws(() => validateWorldConnections(data.world, data.get));
  }
});

test('the real catalog rejects invalid connection metadata and does not invent destinations', async () => {
  const catalog = await readCatalog();
  const world = catalog.entities.find(entity => entity.kind === 'mundo');
  assert.deepEqual(connectionsForWorld(catalog, world.id), []);
  const entities = structuredClone(catalog.entities);
  entities.find(entity => entity.id === world.id).connections = [{ ...fixture('relato').connection, sourceStory: catalog.stories[0].id }];
  assert.throws(() => createCatalog(entities), /conexión/);
});

test('a complete two-world catalog accepts all connection types with real schemas and references', async () => {
  const catalog = connectedUniverse(await readCatalog());
  const worlds = catalog.entities.filter(entity => entity.kind === 'mundo' && entity.title.startsWith('Mundo de ensayo'));
  assert.equal(worlds.length, 2);
  for (const world of worlds) {
    const connections = connectionsForWorld(catalog, world.id);
    assert.equal(connections.length, 4);
    assert.deepEqual(new Set(connections.map(connection => connection.type)), new Set(['personaje', 'objeto', 'fenomeno', 'relato']));
    for (const connection of connections) assert.notEqual(connection.destination.id, world.id);
  }
});
