export const wardrobeBasics = [
  ['hat','corona','corona','Corona'],
  ['coat','#33847e','vestido','Vestido bordado'],
  ['accessory','panuelo','panuelo','Pañuelo'],
  ['hat','mago','mago','Gorro de mago'],
  ['coat','luna','luna','Vestido de luna'],
  ['accessory','estrella','estrella','Lazo de estrella'],
  ['hat','paja','paja','Sombrero de margarita'],
  ['coat','jardin','peto','Peto de jardín'],
  ['accessory','gafas','gafas','Gafas redondas'],
];
export function wardrobeThumbnail(slot, file) {
  if (file === 'copa' || file === 'pluma') return '/armario/' + file + '.webp';
  if (file.endsWith('-miniatura')) return '/armario/' + file + '.webp';
  if (file === 'paja') return '/armario/canotier.webp';
  if (file === 'violin-delante' || file === 'calzones-delante') return '/armario/' + file + '.webp';
  return '/armario/' + file + (['buttons','shape','shoes','scene'].includes(slot) ? '' : '-bordado') + '.webp';
}
