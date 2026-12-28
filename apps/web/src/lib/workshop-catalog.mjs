import { wearableMaterialList } from './wearable-materials.mjs';
import { wearableSuggestions } from './wearable-patterns.mjs';
import { workshopGuides } from './cork-guides.mjs';

export const workshopCategories = [
  { id: 'ropa', title: 'Ropa', description: 'Prendas de fieltro y sus patrones.', cover: 'crown' },
  { id: 'caras', title: 'Caras', description: 'Expresiones y formas de decorar la cara.', cover: 'face' },
  { id: 'extremidades', title: 'Extremidades', description: 'Brazos de cordón con manos de fieltro.', cover: 'arms' },
  { id: 'bases', title: 'Bases', description: 'Plataformas y sujeciones rígidas para mantener el corcho de pie.', cover: 'base' },
];

export function guidesInCategory(categoryId) {
  return workshopGuides.filter(guide => guide.categoryId === categoryId);
}

export function guideHref(guideId) {
  const guide = workshopGuides.find(item => item.id === guideId);
  return guide ? `/taller-de-corcho/${guide.categoryId}/${guide.slug}/` : undefined;
}

export function categoryHref(categoryId) {
  return `/taller-de-corcho/${categoryId}/`;
}

export function workshopHomeHref(categoryId) {
  return '/taller-de-corcho/#' + (workshopCategories.some(category => category.id === categoryId) ? categoryId : 'proyectos');
}

export function workshopRoutes() {
  return workshopGuides.map(guide => ({
    category: workshopCategories.find(category => category.id === guide.categoryId),
    guide, href: guideHref(guide.id), slug: guide.slug,
  }));
}

export function normalizeCatalogText(value) {
  return String(value ?? '').toLocaleLowerCase('es').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

const searchTerms = {
  face:'pintar pintura ojos boca mejillas expresión',
  base:'patas base sujeción sujetar sostener equilibrio plataforma',
  hand:'brazos manos extremidades cordón',
  crown:'corona gorro cabeza',
  dress:'vestido ropa mangas tirantes',
  pinafore:'peto ropa tirantes bolsillo',
  cone:'gorro sombrero cabeza',
  brim:'sombrero ala copa cabeza',
  'top-hat':'chistera sombrero copa ala',
  'feather-hat':'sombrero gorro pluma',
  jacket:'chaqueta abrigo ropa mangas',
  shoe:'zapatos calzado pies',
  boots:'botas calzado pies',
  glasses:'gafas lentes patillas',
  bow:'lazo pajarita',
};

export function guideSearchText(guide) {
  const materials = guide.template === 'wearable'
    ? wearableMaterialList(guide, {circumference:75, bodyHeight:45, ...wearableSuggestions(guide.patternKind,75,45),
        hatStyle:guide.hatStyle, dressMotif:guide.dressMotif})
    : guide.materials ?? [];
  return normalizeCatalogText([
    guide.title, guide.category, guide.categoryId, workshopCategories.find(item => item.id === guide.categoryId)?.title,
    guide.description, guide.id, guide.value, searchTerms[guide.patternKind ?? guide.template],
    guide.patternKind, ...materials.map(([, label]) => label),
  ].filter(Boolean).join(' '));
}

export function matchesCatalogSearch(searchText, query) {
  const terms = normalizeCatalogText(query).split(' ').filter(Boolean);
  const text = normalizeCatalogText(searchText);
  return terms.every(term => text.includes(term));
}
