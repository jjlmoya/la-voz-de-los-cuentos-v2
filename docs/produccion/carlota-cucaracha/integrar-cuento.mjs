import { readFile, writeFile, mkdir, readdir, access, rename, rm } from 'node:fs/promises';
import { resolve, dirname, relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCatalog } from '../../../packages/content/index.mjs';
import { validateStoryAdventure } from '../../../packages/content/adventure.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const pending = join(root, 'docs/produccion/carlota-cucaracha/catalogo-pendiente');
const source = JSON.parse(await readFile(join(root, 'docs/produccion/vastoria/carlota-y-el-tremendo-tac/manuscrito.json'), 'utf8'));
const namespace = 'carlota-cucaracha';
const storyId = `${namespace}:cuento:carlota-y-el-tremendo-tac`;
const sagaId = `${namespace}:saga:principal`;
const styleId = `${namespace}:estilo:principal`;
const worldId = 'vastoria:mundo:principal';
const storyDirectory = 'metadata/carlota-cucaracha/cuentos/carlota-y-el-tremendo-tac';
const character = slug => `${namespace}:personaje:${slug}`;
const carlota = character('carlota-cucaracha');
const caracol = character('don-caracol');
const mariposa = character('dona-mariposa');
const place = slug => `vastoria:lugar:${slug}`;
const mainPlace = place('rosal-del-estanque');
const places = {casas:place('casas-del-rosal'),'camino-estanque':place('camino-de-la-raiz'),'rincon-estanque':place('rincon-del-estanque'),'camino-casa':place('camino-de-la-raiz')};
const ramitaId = 'vastoria:objeto:ramita-de-dibujo';

const reference = (relation, id) => ({relation,id});
const base = (id,kind,title) => ({id,kind,title,status:'propuesta',version:1,language:'es-ES'});
async function readJson(path) { return JSON.parse(await readFile(path,'utf8')); }
async function writePending(path, value) { const target=join(pending,path); await mkdir(dirname(target),{recursive:true}); await writeFile(target,JSON.stringify(value,null,2)+'\n'); }

// Paragraph numbers refer to the unmodified editorial manuscript, starting at one.
const speakers = {
 c01:{7:carlota},c02:{4:carlota,6:carlota},c03:{4:mariposa,5:carlota},
 c04:{3:carlota,5:carlota,6:mariposa,7:caracol},c05:{4:carlota,6:caracol},
 c06:{4:mariposa,8:carlota},c07:{6:carlota,9:carlota},c08:{2:caracol,4:mariposa,6:carlota},
 r_pala01:{5:carlota},r_pala02:{4:carlota,6:mariposa,7:carlota},
 r_huellas01:{4:carlota,6:caracol},r_huellas02:{5:carlota},
 c10:{2:mariposa,3:caracol,4:carlota},f_tac03:{7:caracol},
 f_huellas01:{3:carlota,5:mariposa,7:carlota},f_huellas02:{5:carlota,6:caracol},
 f_huellas03:{5:mariposa},f_semilla01:{2:carlota,5:carlota},f_semilla03:{9:caracol},
};
const titles = {
 c01:'El primer tac',c02:'Un paso más',c03:'Los vecinos despiertos',c04:'Mañana buscamos',c05:'El camino de la raíz',c06:'La hoja que cruje',c07:'La botita en el barro',c08:'La corteza y las huellas',
 r_pala01:'Un poco de corteza',r_pala02:'Las botas de acuerdo',r_huellas01:'Un baile dibujado',r_huellas02:'La botita vuelve',c09:'Probamos junto al estanque',c10:'Una hora para bailar',c11:'La función de la tarde',
 f_tac01:'Las botas responden',f_tac02:'Una vuelta bajo el sombrero',f_tac03:'El último tac',f_tac04:'Un paso para mañana',
 f_huellas01:'El baile de las huellas',f_huellas02:'Un baile de caracol',f_huellas03:'El dibujo terminado',f_huellas04:'Recordar el baile',
 f_semilla01:'Todos acompañan',f_semilla02:'El sombrero marca el ritmo',f_semilla03:'Sitio para Don Caracol',f_semilla04:'La música del descanso',
};
const alt = {
 c01:'Carlota se inclina sorprendida al tocar un guijarro con su botita rosa.',c02:'Carlota inventa un paso y una reverencia junto a la entrada de su casa al anochecer.',c03:'Don Caracol bosteza con los dos tentáculos asomados y Doña Mariposa aparta la hoja de su refugio.',c04:'Carlota baja la bota con cuidado al ver a sus vecinos cansados.',
 c05:'Carlota, Don Caracol y Doña Mariposa llegan a una gran raíz por el sendero de tierra.',c06:'Carlota se asoma por la rotura de una hoja de roble. A su lado hay un trozo de corteza.',c07:'Carlota levanta una pata descalza y descubre la botita retenida en el barro.',c08:"Carlota, con una bota puesta y un pie descalzo, mira la botita atrapada en el barro. La corteza está en suelo firme y asoman los ojos de Don Caracol.",
 r_pala01:"Carlota se sujeta a una raíz y usa la corteza para apartar el barro de la botita vacía. Lleva la otra bota puesta.",r_pala02:'Carlota vuelve a calzarse la bota limpia y observa las huellas con Doña Mariposa.',r_huellas01:'Carlota dibuja una curva con el pie descalzo desde el borde firme del barro.',r_huellas02:'Carlota recupera la botita apartando despacio el barro con las patas.',
 c09:'Carlota prueba sus pasos sobre la piedra baja del estanque mientras Don Caracol espera en la orilla firme.',c10:'Doña Mariposa regresa por el aire hacia Carlota y Don Caracol junto al estanque.',c11:'Carlota se ajusta el sombrero delante del público reunido entre la piedra y la orilla.',
 f_tac01:'Carlota mira sus botas rosas sobre la piedra mientras toca el ala de su sombrero.',f_tac02:'El sombrero se desliza sobre los ojos de Carlota durante una vuelta.',f_tac03:'Carlota se quita el sombrero al terminar y los vecinos aplauden desde el suelo firme.',f_tac04:'Carlota descansa en su cama con las botitas juntas en el suelo.',
 f_huellas01:"Carlota sostiene la ramita bifurcada junto a las huellas hundidas en el barro. Doña Mariposa señala dos marcas.",f_huellas02:'Don Caracol deja una línea junto a las huellas de Carlota.',f_huellas03:'Los vecinos miran el dibujo del baile dejando paso a Don Caracol.',f_huellas04:'Carlota termina de limpiar sus botas en casa antes de acostarse.',
 f_semilla01:'Carlota levanta el sombrero para invitar a sus vecinos a acompañar el baile.',f_semilla02:"Carlota baila con el sombrero puesto en la orilla seca. Don Caracol está a su lado y Doña Mariposa vuela sobre el camino.",f_semilla03:'Carlota termina con una reverencia para Don Caracol y los vecinos la miran.',f_semilla04:'Carlota deja las botas junto a su cama y se acurruca para dormir.',
};
const endings = [
 {id:'huellas',ending:'f_huellas04',resolution:'Carlota comparte un baile de huellas y conserva el recuerdo del dibujo al volver a casa.'},
 {id:'juntos',ending:'f_semilla04',resolution:'Carlota invita al público a acompañarla, termina a la señal acordada y escucha el descanso del vecindario.'},
];
let positions = {};
try { positions = await readJson(join(root,'docs/produccion/carlota-cucaracha/zonas-objetos.json')); } catch(error) { if(error.code!=='ENOENT') throw error; }
const scenes = source.spreads.map(spread => {
 const paragraphs=spread.text.split('\n\n');
 let alternatives;
 if(spread.alternateText) {
  alternatives=spread.alternateText.text.split('\n\n');
  // The final alternate paragraph contains two consecutive narrative actions.
  if(alternatives.length===paragraphs.length-1) {
   const last=alternatives.pop(); const at=last.indexOf('Los vecinos');
   if(at<0) throw new Error(`No se puede alinear alternateText en ${spread.id}`);
   alternatives.push(last.slice(0,at).trim(),last.slice(at));
  }
  if(alternatives.length!==paragraphs.length) throw new Error(`Variante con párrafos incompatibles en ${spread.id}`);
 }
 const blocks=paragraphs.map((text,index)=>{
  const speaker=speakers[spread.id]?.[index+1];
  if(text.startsWith('—')&&!speaker) throw new Error(`Falta voz en ${spread.id}, párrafo ${index+1}`);
  return {id:`${spread.id}-${String(index+1).padStart(2,'0')}`,kind:speaker?'dialogue':'narration',text,...(speaker?{speaker}:{}),...(alternatives&&alternatives[index]!==text?{alternateText:{itemGiven:spread.alternateText.itemGiven,text:alternatives[index]}}:{})};
 });
 for(const field of ['text','alternateText']) {
  const words=blocks.reduce((sum,block)=>sum+(field==='text'?block.text:block.alternateText?.text??block.text).trim().split(/\s+/).length,0);
  if(words>80) throw new Error(`${spread.id} supera 80 palabras en ${field}`);
 }
 return {id:spread.id,title:titles[spread.id]??spread.id,places:spread.id==='f_huellas04'?[place('camino-de-la-raiz'),place('casas-del-rosal')]:[places[spread.place]],blocks};
});
const fork = { spread:'c11', item:ramitaId, whenGiven:'huellas', otherwise:'juntos' };
function item(id,title,description,image,foundOn,giveOn,message,received) {
 const coordinates=positions[id]??{};
 return {id,title,description,image,foundOn,giveOn,recipient:carlota,position:coordinates.found??{x:.22,y:.65,width:.13,height:.13},request:{message,received,position:coordinates.give??{x:.5,y:.48,width:.2,height:.25}}};
}
const items=[
 item(ramitaId,'Ramita de dibujo','Una ramita con dos puntas para trazar curvas en el barro.','/objetos/ramita-de-dibujo.webp','c10','c11','Una ramita serviría para dibujar en el barro.','¡Gracias! Voy a dibujar una curva.')];

const promptOverrides = {
  "c08": "Carlota, con una bota puesta y un pie descalzo, mira la botita atrapada en el barro. La corteza está en suelo firme y asoman los ojos de Don Caracol. Conservar la escala y el lugar de docs/produccion/carlota-cucaracha/geografia.md y la referencia aprobada de Carlota.",
  "r_pala01": "Carlota se sujeta a una raíz y usa la corteza para apartar el barro de la botita vacía. Lleva la otra bota puesta. Conservar la escala y el lugar de docs/produccion/carlota-cucaracha/geografia.md y la referencia aprobada de Carlota.",
  "f_huellas01": "Carlota sostiene la ramita bifurcada junto a las huellas hundidas en el barro. Doña Mariposa señala dos marcas. Conservar la escala y el lugar de docs/produccion/carlota-cucaracha/geografia.md y la referencia aprobada de Carlota.",
  "f_semilla02": "Carlota baila con el sombrero puesto en la orilla seca. Don Caracol está a su lado y Doña Mariposa vuela sobre el camino. Conservar la escala y el lugar de docs/produccion/carlota-cucaracha/geografia.md y la referencia aprobada de Carlota."
};

const artId=id=>`${namespace}:ilustracion:tac-${id.replaceAll('_','-')}`;
const story={...base(storyId,'cuento',source.title),slug:'carlota-y-el-tremendo-tac',order:1,subtitle:'Unas botitas con mucho que contar y unos vecinos con ganas de dormir.',description:'Carlota descubre que sus botas hacen música. Busca un lugar para bailar, recupera una botita traviesa y prepara una función junto al estanque.',cast:[carlota,caracol,mariposa],setting:mainPlace,world:worldId,locations:[...new Set(Object.values(places))],hero:artId('c01'),scenes,book:{format:'libro-ilustrado',spreads:scenes.map(scene=>({id:scene.id,illustration:artId(scene.id),blocks:scene.blocks.map(block=>block.id),...(scene.id.startsWith('f_')?{route:scene.id.startsWith('f_huellas')?'huellas':'juntos'}:{})})),missions:[{id:'terminar-funcion',title:'Una función de Carlota',description:'Acompaña a Carlota hasta el final de una función.',completion:{type:'story-ending'}}],adventure:{items,fork,routes:endings}},closure:{type:'conclusivo',resolution:'Carlota encuentra un lugar y una hora para compartir su baile respetando el descanso de sus vecinos. En todos los recorridos recupera su botita y vuelve a casa.',sequelRequired:false},continuity:{common:['Las dos botitas se recuperan antes de la función.','Los vecinos acuerdan terminar antes de que oscurezca y respetan el paso de Don Caracol.','El sombrero retirado señala el final de las dos funciones.'],routes:endings,objects:'Los objetos recogidos permanecen en la mochila si no se entregan. Carlota los conserva hasta que se recuperan. La ramita se recoge en c10 y se entrega en c11. Sin entrega, Carlota invita al vecindario a bailar.'},references:[reference('saga',sagaId),reference('estilo',styleId),reference('mundo',worldId),reference('lugar',mainPlace),...new Set(Object.values(places))].map(value=>typeof value==='string'?reference('lugar',value):value).concat([carlota,caracol,mariposa].map(id=>reference('personaje',id)),source.spreads.map(spread=>reference('ilustracion',artId(spread.id))))};
validateStoryAdventure(story,()=>{});
await writePending(`${storyDirectory}/cuento.json`,story);
for(const scene of scenes) {
 const art={...base(artId(scene.id),'ilustracion',titles[scene.id]??scene.id),file:`${storyDirectory}/imagenes/${scene.id}.webp`,alt:alt[scene.id],usedByBlocks:scene.blocks.map(block=>block.id),promptBrief:promptOverrides[scene.id]??`${alt[scene.id]} Conservar el lugar y la escala de docs/produccion/carlota-cucaracha/geografia.md y la referencia aprobada de Carlota. Consultar el encargo de esta apertura en direccion-arte-aperturas.md.`,layers:[],references:[reference('saga',sagaId),reference('estilo',styleId),reference('cuento',storyId),...scene.places.map(id=>reference('lugar',id))]};
 await writePending(`${storyDirectory}/ilustraciones/${scene.id}.json`,art);
}

// The pending map is rebuilt from the approved artwork coordinates, not the old sketch.
const localMapId='vastoria:mapa:rosal-del-estanque';
const mapArtId='vastoria:ilustracion:rosal-del-estanque';
await writePending('metadata/mundos/vastoria/mapas/rosal-del-estanque.json',{
 ...base(localMapId,'mapa','El Rosal del Estanque'),world:worldId,scope:mainPlace,publication:'publicar',artwork:mapArtId,artworkVersion:1,description:'Las casas están al oeste. El camino rodea la raíz y llega al rincón del estanque.',
 points:[['casas-del-rosal',.18,.36,'c01'],['camino-de-la-raiz',.40,.44,'c05'],['rincon-del-estanque',.70,.40,'c09']].map(([slug,x,y,scene])=>({place:place(slug),x,y,discoveredBy:[{story:storyId,scene}]})),
 productionLandmarks:{mud:{x:.43,y:.58},pond:{x:.76,y:.67}},references:[reference('mundo',worldId),reference('lugar',mainPlace),reference('ilustracion',mapArtId),...['casas-del-rosal','camino-de-la-raiz','rincon-del-estanque'].map(slug=>reference('lugar',place(slug)))],
});
await writePending('metadata/mundos/vastoria/mapas/ilustracion-rosal-del-estanque.json',{
 ...base(mapArtId,'ilustracion','Plano del Rosal del Estanque'),purpose:'mapa',file:'metadata/mundos/vastoria/mapas/imagenes/rosal-del-estanque.webp',alt:'Plano de un rosal enorme con tres refugios entre sus raíces al oeste, un sendero alrededor de la raíz, barro junto al camino y una superficie firme junto al estanque del este.',references:[reference('mapa',localMapId)],
});
const world=await readJson(join(root,'metadata/mundos/vastoria/mundo.json'));
if(!world.references.some(ref=>ref.relation==='saga'&&ref.id===sagaId)) world.references.push(reference('saga',sagaId));
await writePending('metadata/mundos/vastoria/mundo.json',world);
const worldMap=await readJson(join(root,'metadata/mundos/vastoria/mapa.json'));
worldMap.points=worldMap.points.filter(point=>point.place!==mainPlace);
worldMap.points.push({place:mainPlace,x:.218,y:.310,discoveredBy:[{story:storyId,scene:'c01'}]});
if(!worldMap.references.some(ref=>ref.id===mainPlace)) worldMap.references.push(reference('lugar',mainPlace));
await writePending('metadata/mundos/vastoria/mapa.json',worldMap);
console.log(`Preparadas ${scenes.length} aperturas, un punto de entrega, ${endings.length} finales y ${items.length} objetos en ${relative(root,pending)}.`);

async function jsonFiles(directory) {
 const files=[];
 for(const entry of await readdir(directory,{withFileTypes:true})) {
  const path=join(directory,entry.name);
  if(entry.isDirectory()) files.push(...await jsonFiles(path));
  else if(entry.name.endsWith('.json')) files.push(path);
 }
 return files;
}
if(process.argv.includes('--activate') || process.argv.includes('--check')) {
 const stagedPaths=await jsonFiles(join(pending,'metadata'));
 const activePaths=await jsonFiles(join(root,'metadata'));
 const entities=new Map();
 for(const path of activePaths) { const entity=await readJson(path); entities.set(entity.id,entity); }
 for(const path of stagedPaths) { const entity=await readJson(path); entities.set(entity.id,entity); }
 const missing=[];
 for(const entity of entities.values()) if(entity.file) {
  const file=join(root,entity.file);
  try { const bytes=await readFile(file); if(entity.file.endsWith('.webp')&&(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')) throw new Error(`WebP inválido ${entity.file}`); }
  catch(error) { if(error.code==='ENOENT') missing.push(entity.file); else throw error; }
 }
 for(const object of items) try { await access(join(root,'apps/web/public',object.image)); } catch(error) { if(error.code==='ENOENT') missing.push(object.image); else throw error; }
 if(missing.length) throw new Error(`Activación pendiente. Faltan ${missing.length} archivos.\n${missing.join('\n')}`);
 createCatalog([...entities.values()]);
 if (!process.argv.includes('--activate')) { console.log('Comprobación completa. El catálogo está preparado y no se ha activado.'); process.exit(0); }
 const backups=[];
 try {
  for(const path of stagedPaths) {
   const target=join(root,relative(pending,path));
   let previous;try {previous=await readFile(target);}catch(error){if(error.code!=='ENOENT')throw error;}
   backups.push({target,previous});await mkdir(dirname(target),{recursive:true});
   const temporary=target+'.carlota-stage';await writeFile(temporary,await readFile(path));await rename(temporary,target);
  }
 } catch(error) {
  for(const {target,previous} of backups.reverse()) if(previous) await writeFile(target,previous); else await rm(target,{force:true});
  throw error;
 }
 console.log(`Catálogo activado con ${stagedPaths.length} archivos preparados. Ejecuta npm run validate y npm test.`);
}
