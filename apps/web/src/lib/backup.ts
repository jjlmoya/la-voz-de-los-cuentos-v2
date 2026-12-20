import { z } from 'zod';
import { identity, profileStore, activeKey, migrate } from './progress.ts';

const strings = z.array(z.string());
const path = z.string().regex(/^\/(?!\/)[^\s\\]*$/);
const story = z.object({storyId:z.string(), title:z.string(), href:path, startedAt:z.number()});
const schemas = new Map<string,z.ZodType>([
  ['cuentos:corcho:v1',z.strictObject({coat:z.union([z.string().regex(/^#[0-9a-f]{6}$/i),z.enum(['sin','peto','luna','jardin','rey-calzones','capa-carlota','chaleco-tupi'])]),hat:z.enum(['sin','boina','copa','lazo','pluma','magia','corona','mago','paja','sombrero-carlota']),accessory:z.enum(['sin','panuelo','estrella','gafas','nora-violin','pala-corteza']).optional(),neck:z.enum(['sin','lazo','panuelo']).optional(),shape:z.enum(['round','star','mate','mate-star','esmalte']).optional(),buttons:z.enum(['natural','azul','verde','rojo','star']).optional(),shoes:z.enum(['natural','azul','verde','rojo','boots']).optional(),scene:z.enum(['teatro','bosque','observatorio']).optional(),eyes:z.enum(['sin','gafas']).optional()})],
  [identity, z.strictObject({name:z.string().max(32)})],
  ['cuentos:historias-iniciadas:v1', story.array()],
  ['cuentos:misiones:v2', story.extend({id:z.string(), status:z.enum(['active','completed']), description:z.string(), completion:z.object({type:z.enum(['story-ending','item-delivered','wardrobe-drop']),itemId:z.string().optional(),dropId:z.string().optional()})}).array()],
  ['cuentos:inventario:v1', z.object({id:z.string(),title:z.string(),image:path.optional(),sourceHref:path.optional(),state:z.enum(['held','delivered']).optional()}).array()],
  ['cuentos:universo:v1', z.object({worlds:strings,places:strings,laws:strings,games:strings}).partial()],
  ['cuentos:preferencias', z.object({night:z.boolean(),pendingAwards:strings,theme:z.enum(['light','dark','warm']),font:z.number()}).partial()],
]);
const reading = z.object({
  memories:z.record(z.string(),z.number().nullable()), routesSeen:strings, choices:z.record(z.string(),z.string()), givenItems:strings, pathSpreadIds:strings, route:z.string(), spreadId:z.string(),
  finished:z.boolean(), saved:z.boolean(), readThrough:z.boolean(), furthestSpread:z.int().nonnegative(),
}).partial();
function schema(key: string) {
  if (schemas.has(key)) return schemas.get(key);
  if (/^cuentos:libro:[\w:-]+:[\w.-]+$/.test(key)) return reading;
  if (/^cuentos:(album|secretos|preguntas):[\w:-]+:[\w.-]+$/.test(key)) return strings;
  if (/^cuentos:especie:[\w:-]+$/.test(key)) return z.literal(1);
  if (key === 'cuentos:juegos:idioma') return z.enum(['es','en']);
  if (key === 'lvc-cosmoteca:pendaria:color') return z.literal('complete');
  if (key === 'cuentos:pendaria:entre-colores:v1' || /^cuentos:[\w-]+:cuento:[\w-]+:[\w-]+:juego:[\w-]+:v1(:save|:completed)?$/.test(key))
    return key.endsWith(':completed') ? z.number().nonnegative() : z.json();
}

const format = z.strictObject({
  version:z.literal(1), app:z.literal('cuentos'), data:z.record(z.string(),z.string()),
});
export function parseBackup(text: string) {
  const {data} = format.parse(JSON.parse(text));
  if (!Object.hasOwn(data, identity)) throw new Error('Falta el perfil');
  for (const [key,value] of Object.entries(data)) {
    const validator = schema(key);
    if (!validator) throw new Error('Clave desconocida');
    validator.parse(['cuentos:juegos:idioma','lvc-cosmoteca:pendaria:color'].includes(key) ? value : JSON.parse(value));
  }
  return data;
}

export function exportBackup(storage: Storage, id: string) {
  migrate(storage);
  const data = Object.fromEntries(profileStore(storage,id).entries().filter(([key]) => schema(key)));
  data[identity] ??= JSON.stringify({name:''});
  const sorted = Object.fromEntries(Object.keys(data).sort().map(key => [key,data[key]]));
  const text = JSON.stringify({app:'cuentos',version:1,data:sorted});
  parseBackup(text);
  return text;
}

export function restore(storage: Storage, text: string, replace?: string, select = true) {
  const data = parseBackup(text);
  const id = replace ?? crypto.randomUUID();
  const target = profileStore(storage,id);
  const before = target.entries();
  try {
    for (const [key] of before) target.removeItem(key);
    for (const [key,value] of Object.entries(data)) target.setItem(key,value);
    if (select) storage.setItem(activeKey,id);
    return id;
  } catch (error) {
    for (const [key] of target.entries()) target.removeItem(key);
    for (const [key,value] of before) target.setItem(key,value);
    throw error;
  }
}
