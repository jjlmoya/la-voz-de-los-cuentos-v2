import test from 'node:test';
import assert from 'node:assert/strict';
import { toMapPoint, fromMapPoint, mapViewSchema, parseMapRegistry, discoveryMask, mapMarkerAnchor } from './model.mjs';

const map = (id = 'world') => ({ id, title: 'Un mundo', artworkVersion: 1, image: { src: '/map.webp', width: 2000, height: 1000, alt: 'Mapa pintado' }, spots: [] });
const spot = { id: 'village', place: 'saga:lugar:villa', label: 'Una villa', position: [.4,.51] };

test('la esquina superior izquierda y el ecuador no se invierten al convertir coordenadas', () => {
  assert.deepEqual(toMapPoint([0,0],2000,1000),[1000,0]);
  assert.deepEqual(toMapPoint([.5,.5],2000,1000),[500,1000]);
  assert.deepEqual(toMapPoint([1,1],2000,1000),[0,2000]);
});
test('el viaje de ida y vuelta conserva la posición al cambiar resolución', () => {
  for (const [w,h] of [[2000,1000],[6000,3000],[900,1700]]) {
    const [lat,lng] = toMapPoint(spot.position,w,h);
    const p = fromMapPoint(lat,lng,w,h);
    assert.ok(Math.abs(p[0]-.4)<1e-10 && Math.abs(p[1]-.51)<1e-10);
  }
});
test('se rechazan puntos fuera del arte y dimensiones inválidas', () => {
  assert.throws(()=>mapViewSchema.parse({...map(),spots:[{...spot,position:[1.1,.5]}]}));
  assert.throws(()=>mapViewSchema.parse({...map(),image:{...map().image,width:0}}));
});
test('los destinos de cuentos no admiten URLs externas ni javascript', () => {
  for (const href of ['javascript:alert(1)','https://example.com','//example.com']) assert.throws(()=>mapViewSchema.parse({...map(),spots:[{...spot,target:{kind:'story',href}}]}));
  assert.doesNotThrow(()=>mapViewSchema.parse({...map(),spots:[{...spot,target:{kind:'story',href:'/cuentos/un-cuento/?hoja=la-plaza'}}]}));
});
test('no se aceptan identificadores de mapa ni puntos repetidos', () => {
  assert.throws(()=>parseMapRegistry([map(),map()]));
  assert.throws(()=>mapViewSchema.parse({...map(),spots:[spot,spot]}));
});
test('un mapa interior debe existir en el registro compartido', () => {
  const world = {...map(),spots:[{...spot,target:{kind:'map',id:'village-map'}}]};
  assert.throws(()=>parseMapRegistry([world]));
  assert.equal(parseMapRegistry([world,map('village-map')]).size,2);
});

test('la niebla descubre todos los lugares con proporciones del mundo',()=>{
  const mask=discoveryMask([{position:[.334,.5]},{position:[.7,.8]}],2000,1000,.14,.085);
  assert.equal((mask.match(/radial-gradient/g)||[]).length,2);
  assert.match(mask,/ellipse 14% 28% at 33.4% 52.5%/);
  assert.match(mask,/at 70% 82.5%/);
});
test('un mapa sin lugares permanece bajo la capa de niebla completa',()=>{
  assert.equal(discoveryMask([],2000,1000,.14,.085),'');
});

test('el anclaje coloca la base del icono sobre el punto del mapa', () => {
  assert.deepEqual(mapMarkerAnchor({ icon: { src: '/lugar.webp' } }), [80, 85]);
  assert.deepEqual(mapMarkerAnchor({ icon: { src: '/lugar.webp' }, cutNorth: true }), [80, 0]);
  assert.deepEqual(mapMarkerAnchor({}), [80, 12]);
});
