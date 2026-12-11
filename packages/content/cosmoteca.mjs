import { z } from 'zod';

const text = z.string().min(1);
export const phenomenonSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  world: text, artwork: text,
  summary: text, observation: text, boundary: text,
  sources: z.array(z.object({ story: text, scene: text })).min(1),
});

export function validatePhenomenon(entity, get) {
  const require = (id, kind) => {
    const target = get(id);
    if (!target || target.kind !== kind) throw new Error(`${entity.id}: ${id} debe ser ${kind}`);
    if (!entity.references.some(reference => reference.id === id)) throw new Error(`${entity.id}: falta referencia cruzada a ${id}`);
    return target;
  };
  require(entity.world, 'mundo');
  require(entity.artwork, 'ilustracion');
  for (const source of entity.sources) {
    const story = require(source.story, 'cuento');
    if (story.world !== entity.world || !story.scenes.some(scene => scene.id === source.scene)) throw new Error(`${entity.id}: fuente narrativa inválida`);
  }
}
