import { z } from 'zod';

const text = z.string().min(1);
const base = { id: z.string().regex(/^[a-z0-9-]+$/), title: text, description: text, sourceStory: text, targetStory: text };
export const worldConnectionSchema = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('personaje'), subject: text }).strict(),
  z.object({ ...base, type: z.literal('objeto'), subject: text }).strict(),
  z.object({ ...base, type: z.literal('fenomeno'), sourcePhenomenon: text, targetPhenomenon: text }).strict(),
  z.object({ ...base, type: z.literal('relato') }).strict(),
]);

export function validateWorldConnections(world, get) {
  const ids = new Set();
  const linked = (id, kind) => {
    const entity = get(id);
    if (!entity || entity.kind !== kind) throw new Error(`${world.id}: conexión requiere ${kind}: ${id}`);
    if (!world.references.some(ref => ref.id === id)) throw new Error(`${world.id}: conexión sin referencia cruzada a ${id}`);
    return entity;
  };
  for (const connection of world.connections ?? []) {
    if (ids.has(connection.id)) throw new Error(`${world.id}: conexión duplicada ${connection.id}`);
    ids.add(connection.id);
    const source = linked(connection.sourceStory, 'cuento');
    const target = linked(connection.targetStory, 'cuento');
    if (source.world !== world.id || source.world === target.world) throw new Error(`${world.id}: la conexión necesita un cuento de origen y otro mundo de destino`);
    if (connection.type === 'personaje') {
      linked(connection.subject, 'personaje');
      if (![source, target].every(story => story.cast.includes(connection.subject))) throw new Error(`${world.id}: personaje sin aparición en ambos cuentos`);
    }
    if (connection.type === 'objeto') {
      const items = [source, target].map(story => story.book.adventure?.items.find(item => item.id === connection.subject));
      if (items.some(item => !item) || items[0].title !== items[1].title) throw new Error(`${world.id}: objeto reutilizable sin identidad compartida en ambos cuentos`);
    }
    if (connection.type === 'fenomeno') {
      const first = linked(connection.sourcePhenomenon, 'fenomeno');
      const second = linked(connection.targetPhenomenon, 'fenomeno');
      if (first.world !== source.world || second.world !== target.world
        || !first.sources.some(ref => ref.story === source.id) || !second.sources.some(ref => ref.story === target.id)) throw new Error(`${world.id}: fenómeno sin evidencia en ambos mundos`);
    }
  }
}

// Incoming and outgoing threads share one identity, so neither end needs a copy.
export function connectionsForWorld(catalog, worldId) {
  return catalog.entities.filter(entity => entity.kind === 'mundo').flatMap(origin => (origin.connections ?? []).flatMap(connection => {
    const source = catalog.get(connection.sourceStory);
    const target = catalog.get(connection.targetStory);
    if (![source.world, target.world].includes(worldId)) return [];
    const destination = catalog.get(worldId === source.world ? target.world : source.world);
    const destinationStory = worldId === source.world ? target : source;
    return [{ ...connection, key: `${origin.id}:${connection.id}`, destination, destinationStory }];
  }));
}
