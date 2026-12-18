import { createCatalog } from '../index.mjs';

// Test-only twins reuse existing artwork; they never enter metadata or publication.
export function connectedUniverse(source) {
  const original = structuredClone(source.entities);
  const story = original.find(entity => entity.id === 'finalizador:cuento:la-cancion-de-nora');
  const saga = story.references.find(reference => reference.relation === 'saga');
  const artwork = story.book.spreads[0].illustration;
  original.push({
    id: 'finalizador:fenomeno:conexion-prueba', kind: 'fenomeno', title: 'Fenómeno de ensayo', status: 'borrador', version: 1, language: 'es-ES',
    slug: 'conexion-prueba', world: story.world, artwork, summary: 'Ficha de ensayo.', observation: 'Observación de prueba.', boundary: 'Límite de prueba.',
    sources: [{ story: story.id, scene: story.scenes[0].id }],
    references: [{ relation: 'saga', id: saga.id }, { relation: 'mundo', id: story.world }, { relation: 'ilustracion', id: artwork }, { relation: 'cuento', id: story.id }],
  });
  // Keep the source namespace in the test ID: different worlds can legitimately
  // use the same local ID (for example, `mapa:mundo`).
  const ids = new Map(original.map(entity => [entity.id, `ensayo:${entity.id.replaceAll(':', '-')}`]));
  const twins = JSON.parse(JSON.stringify(original), (_key, value) => typeof value === 'string' ? ids.get(value) ?? value : value);
  for (const entity of twins) if (entity.slug) entity.slug = `ensayo-${entity.slug}`;
  const twinStory = twins.find(entity => entity.id === ids.get(story.id));
  const world = original.find(entity => entity.id === story.world);
  const twinWorld = twins.find(entity => entity.id === twinStory.world);
  world.title = 'Mundo de ensayo A';
  twinWorld.title = 'Mundo de ensayo B';
  const character = story.cast[0];
  twinStory.cast.push(character);
  twinStory.references.push({ relation: 'personaje', id: character });
  const phenomenon = original.find(entity => entity.kind === 'fenomeno');
  const common = { sourceStory: story.id, targetStory: twinStory.id };
  world.connections = [
    { ...common, id: 'viajero', type: 'personaje', title: 'El viajero de ambos mundos', description: 'Una misma ficha de personaje aparece en los dos repartos de ensayo.', subject: character },
    { ...common, id: 'objeto', type: 'objeto', title: 'Un objeto en dos viajes', description: 'Los dos cuentos de ensayo comparten el identificador del objeto.', subject: story.book.adventure.items[0].id },
    { ...common, id: 'pregunta', type: 'fenomeno', title: 'Una pregunta compartida', description: 'Las dos Cosmotecas documentan una relación con fuentes propias.', sourcePhenomenon: phenomenon.id, targetPhenomenon: ids.get(phenomenon.id) },
    { ...common, id: 'relatos', type: 'relato', title: 'Dos historias que se encuentran', description: 'Una relación de ensayo entre cuentos conclusivos.' },
  ];
  for (const id of [story.id, twinStory.id, character, phenomenon.id, ids.get(phenomenon.id)]) {
    if (!world.references.some(ref => ref.id === id)) world.references.push({ relation: 'conexion', id });
  }
  return createCatalog([...original, ...twins]);
}
