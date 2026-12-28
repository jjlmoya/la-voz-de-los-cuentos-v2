import {wardrobeImageManifest} from './wardrobe-image-manifest.mjs';

export function wardrobeImage(path, displayWidth = 120) {
  const entry = wardrobeImageManifest[path];
  if (!entry) return {src:path};
  const file = path.slice('/armario/'.length);
  const variants = new Map();
  for (const size of [160,320]) {
    if (!variants.has(entry[size])) variants.set(entry[size], '/armario/thumbs/' + size + '/' + file);
  }
  return {
    src:variants.get(entry[160]),
    srcset:[...variants].map(([width, url]) => url + ' ' + width + 'w').join(', '),
    sizes:displayWidth + 'px',
  };
}
