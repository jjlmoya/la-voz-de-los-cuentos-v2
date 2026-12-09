import { catalog } from './catalog';

export const sagas = catalog.entities.filter(entity => entity.kind === 'saga');
export const worlds = [...new Set(sagas.map(saga => saga.presentation.world))].map(id => catalog.get(id));
export function sagaOf(entity) {
  return entity.kind === 'saga' ? entity : catalog.get(entity.references.find(ref => ref.relation === 'saga').id);
}
export function inSaga(saga, kind) {
  return catalog.entities.filter(entity => entity.kind === kind && entity.references.some(ref => ref.relation === 'saga' && ref.id === saga.id));
}
export const storyHref = story => `/cuentos/${story.slug}/`;
export const sagaHref = saga => `/sagas/${saga.slug}/`;
export const worldHref = entity => {
  const world = entity.kind === 'mundo' ? entity : catalog.get(entity.world);
  return `/mundos/${world.slug}/`;
};
