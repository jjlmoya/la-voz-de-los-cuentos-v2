import { catalog } from './catalog';
import { worlds } from './discovery';

export const bestiaryWorlds = worlds.slice().sort((a, b) => a.title.localeCompare(b.title, 'es'));

export function speciesWorld(species) {
  return catalog.get(species.references.find(ref => ref.relation === 'mundo').id);
}

function allSpeciesInWorld(worldId: string) {
  return catalog.related(worldId)
    .filter(({ entity, relation }) => entity.kind === 'especie' && relation === 'mundo')
    .map(({ entity }) => entity);
}

export function speciesInWorld(worldId: string) {
  return allSpeciesInWorld(worldId)
    .filter(entity => entity.status === 'aprobado' || (entity.status === 'propuesta' && entity.preview === true))
    .sort((a, b) => a.title.localeCompare(b.title, 'es'));
}

export function speciesTargetsBySpread(story) {
  const targets = new Map<string, { species: ReturnType<typeof catalog.get>; position: { x: number; y: number; width: number; height: number } }[]>();
  const spreadByBlock = new Map<string, string>(story.book.spreads.flatMap(spread =>
    spread.blocks.map(block => [block, spread.id]),
  ));
  for (const { entity, relation } of catalog.related(story.id)) {
    if (relation !== 'cuento' || entity.kind !== 'especie') continue;
    if (entity.status !== 'aprobado' && !(entity.status === 'propuesta' && entity.preview === true && story.status === 'borrador')) continue;
    for (const { story: storyId, block, target } of entity.sightings) {
      if (storyId !== story.id || !target) continue;
      const spread = spreadByBlock.get(block);
      if (!spread) continue;
      const group = targets.get(spread) ?? [];
      group.push({ species: entity, position: target });
      targets.set(spread, group);
    }
  }
  return targets;
}

export function bestiaryHref(world?, species?) {
  if (!world) return '/bestiario/';
  return species ? `/bestiario/${world.slug}/${species.slug}/` : `/bestiario/${world.slug}/`;
}
