import { z } from 'zod';

const unit = z.number().min(0).max(1);
export const positionSchema = z.tuple([unit, unit]);
const storyLinkSchema = z.object({
  href: z.string().regex(/^\/cuentos\/[a-z0-9-]+\/(?:\?hoja=[a-z0-9-]+)?$/),
  title: z.string().optional(),
  image: z.object({src:z.string(),alt:z.string()}).optional(),
}).strict();
export const mapTargetSchema = z.discriminatedUnion('kind', [
  storyLinkSchema.extend({ kind: z.literal('story') }),
  z.object({ kind: z.literal('stories'), stories: z.array(storyLinkSchema).min(2) }).strict(),
  z.object({ kind: z.literal('map'), id: z.string().min(1) }).strict(),
]);
export const mapSpotSchema = z.object({
  id: z.string().min(1), place: z.string().min(1), label: z.string().min(1), position: positionSchema,
  cutNorth: z.boolean().optional(),
  icon: z.object({src:z.string(),alt:z.string()}).optional(),
  polygon: z.array(positionSchema).min(3).optional(), target: mapTargetSchema.optional(),
}).strict();
export const mapViewSchema = z.object({
  id: z.string().min(1), title: z.string().min(1), artworkVersion: z.number().int().positive(),
  image: z.object({ src: z.string().min(1), width: z.number().positive(), height: z.number().positive(), alt: z.string().min(1) }).strict(),
  spots: z.array(mapSpotSchema), equator: unit.optional(),
  fog: z.object({src:z.string().min(1),opacity:unit,revealRadius:z.number().min(.02).max(.4),feather:z.number().min(.01).max(.3)}).strict().optional(),
}).strict().superRefine((map, ctx) => {
  const ids = new Set();
  map.spots.forEach((spot, index) => {
    if (ids.has(spot.id)) ctx.addIssue({ code: 'custom', path: ['spots', index, 'id'], message: 'Identificador de zona repetido' });
    ids.add(spot.id);
  });
});
export function parseMapRegistry(input) {
  const maps = z.array(mapViewSchema).min(1).parse(input);
  const registry = new Map(maps.map(map => [map.id, map]));
  if (registry.size !== maps.length) throw new Error('Identificador de mapa repetido');
  for (const map of maps) for (const spot of map.spots) {
    if (spot.target?.kind === 'map' && !registry.has(spot.target.id)) throw new Error(`Mapa interior desconocido: ${spot.target.id}`);
  }
  return registry;
}
export function toMapPoint([x, y], width, height) { return [height * (1 - y), width * x]; }
export function fromMapPoint(lat, lng, width, height) { return [Math.max(0, Math.min(1, lng / width)), Math.max(0, Math.min(1, 1 - lat / height))]; }

export function discoveryMask(spots, width, height, radius, feather) {
  const percent = value => Number((value * 100).toFixed(5));
  const clearEdge = Math.max(10,100-feather/radius*100);
  return spots.map(spot => `radial-gradient(ellipse ${percent(radius)}% ${percent(radius*width/height)}% at ${percent(spot.position[0])}% ${percent(spot.position[1]+.025)}%, transparent 0%, transparent ${Number(clearEdge.toFixed(5))}%, #000 100%)`).join(',');
}

// Leaflet anchors icons at the ground. Icons cut at the equator begin there.
export function mapMarkerAnchor({ icon, cutNorth }) {
  return [80, icon ? (cutNorth ? 0 : 85) : 12];
}
