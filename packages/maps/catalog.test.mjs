import test from 'node:test';
import assert from 'node:assert/strict';
import { compileMapRegistry } from './catalog.mjs';

function fixture({ childArt = true, position = true, published = true } = {}) {
  const world = { id:'world',kind:'mapa',world:'planet',scope:'planet',title:'Un mundo',publication:published ? 'publicar':'no-publicar',artwork:'world-art',artworkVersion:1,points:[{place:'village',...(position ? {x:.4,y:.51}:{}),discoveredBy:[{story:'story',scene:'intro'}]}] };
  const child = {id:'local',kind:'mapa',world:'planet',scope:'village',title:'La villa',publication:'publicar',...(childArt ? {artwork:'local-art',artworkVersion:1}:{}),points:[]};
  const village = {id:'village',title:'La villa',map:'local'};
  const story = {id:'story',slug:'un-cuento',scenes:[{id:'intro',blocks:[{id:'b1',kind:'narration',text:'Hola'}]}],book:{spreads:[{id:'primera-hoja',blocks:['b1']}]}};
  const entities = [world,child,village,story];
  return {entities,get:id=>entities.find(item=>item.id===id),related:()=>[]};
}
const resolve = async id => ({src:`/${id}.webp`,width:2000,height:1000,alt:'Un mapa'});

test('la localidad abre su mapa interior cuando tiene arte disponible',async()=>{
  const views=await compileMapRegistry(fixture(),'world',resolve);
  assert.equal(views.length,2);
  assert.deepEqual(views[0].spots[0].target,{kind:'map',id:'local'});
});
test('sin mapa interior el destino abre la hoja real que descubre el lugar',async()=>{
  const views=await compileMapRegistry(fixture({childArt:false}),'world',resolve);
  assert.equal(views.length,1);
  assert.deepEqual(views[0].spots[0].target,{kind:'story',href:'/cuentos/un-cuento/?hoja=primera-hoja'});
});
test('dos cuentos en el mismo lugar comparten un marcador y conservan sus aperturas', async () => {
  const catalog = fixture({ childArt: false });
  catalog.entities.push({
    id: 'second', slug: 'otro-cuento', title: 'Otro cuento', hero: 'second-cover',
    scenes: [{ id: 'arrival', blocks: [{ id: 'b2', kind: 'narration', text: 'Hola de nuevo' }] }],
    book: { spreads: [{ id: 'la-llegada', blocks: ['b2'] }] },
  });
  const point = catalog.get('world').points[0];
  point.discoveredBy.push({ story: 'second', scene: 'arrival' }, { story: 'story', scene: 'intro' });
  const [view] = await compileMapRegistry(catalog, 'world', resolve);
  assert.equal(view.spots.length, 1);
  assert.deepEqual(view.spots[0].target, {
    kind: 'stories',
    stories: [
      { href: '/cuentos/un-cuento/?hoja=primera-hoja' },
      { href: '/cuentos/otro-cuento/?hoja=la-llegada', title: 'Otro cuento', image: { src: '/second-cover.webp', alt: 'Un mapa' } },
    ],
  });
});
test('no se inventan coordenadas para puntos todavía sin colocar',async()=>{
  const views=await compileMapRegistry(fixture({position:false}),'world',resolve);
  assert.deepEqual(views[0].spots,[]);
});
test('los mapas no publicados necesitan modo de vista previa explícito',async()=>{
  assert.deepEqual(await compileMapRegistry(fixture({published:false}),'world',resolve),[]);
  assert.equal((await compileMapRegistry(fixture({published:false}),'world',resolve,{preview:true})).length,2);
});
