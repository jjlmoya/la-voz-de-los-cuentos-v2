import { readCatalog } from '@cuentos/content';
import type { ImageMetadata } from 'astro';
import { root } from 'astro:config/server';
import { fileURLToPath } from 'node:url';

export const catalog = await readCatalog(fileURLToPath(new URL('../../', root)));
const images = import.meta.glob<ImageMetadata>('../../../../metadata/**/*.webp', {
  eager: true,
  import: 'default',
});

export function illustration(id: string) {
  const entity = catalog.get(id);
  const image = images[`../../../../${entity.file}`];
  if (!image) throw new Error(`Ilustración sin importar: ${entity.file}`);
  return { entity, image };
}

export function illustrationImage(id: string) {
  return illustration(id).image;
}

export function catalogAsset(path: string) {
  const image = images[`../../../../${path}`];
  if (!image) throw new Error(`Recurso de catálogo sin importar: ${path}`);
  return image;
}
