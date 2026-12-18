import {readFile,writeFile,mkdir} from 'node:fs/promises';
const dir='docs/produccion/carlota-cucaracha';
const pending=dir+'/catalogo-pendiente/metadata/mundos/vastoria/bestiario';
const story='carlota-cucaracha:cuento:carlota-y-el-tremendo-tac';
const zones=JSON.parse(await readFile(dir+'/zonas-bestiario.json','utf8'));
const definitions=[
 ['cucaracha','Cucaracha','fauna','Las antenas','Tiene dos antenas largas y un cuerpo protegido por cubiertas castañas. Debajo se distingue el vientre en segmentos dorados.','Sus antenas exploran el espacio que hay delante. Las patas articuladas encuentran apoyos entre la tierra y las raíces.'],
 ['caracol','Caracol','fauna','La concha','Su concha naranja dibuja una espiral. El cuerpo blando se extiende por debajo y avanza cerca del suelo.','Los ojos se elevan sobre dos tentáculos largos. Otros dos, más cortos, quedan cerca de la boca.'],
 ['mariposa','Mariposa','fauna','Las alas','Sus alas se abren a ambos lados de un cuerpo fino. Las de este ejemplar combinan tonos coral, crema y castaño.','Las mariposas se posan en hojas y pueden volar entre los tallos.'],
 ['rosal','Rosal','flora','Los pétalos','Sus flores tienen muchos pétalos superpuestos. En las ramas crecen hojas de bordes dentados y pequeñas espinas.','Los capullos cerrados y las rosas abiertas pueden compartir una misma planta.'],
 ['junco','Junco','flora','Los tallos','Tiene tallos largos que crecen agrupados.','Se observa en la orilla húmeda del estanque.'],
 ['roble','Roble','flora','La hoja','Sus hojas tienen bordes lobulados y un nervio central marcado. Su tronco se ramifica en una copa amplia.','Las hojas caídas conservan la forma de sus lóbulos.'],
 ['cochinilla','Cochinilla','fauna','Las placas','Su cuerpo bajo está cubierto por pequeñas placas articuladas.','Recorre la hojarasca húmeda y busca rincones protegidos.'],
 ['margarita','Margarita','flora','El centro','Sus flores tienen un centro amarillo rodeado de pétalos claros. Crecen sobre tallos delgados.','Las flores abiertas atraen a pequeños insectos que se posan en ellas.'],
 ['nenufar','Nenúfar','flora','Las hojas flotantes','Sus hojas anchas flotan en el agua. Las flores se abren sobre la superficie con pétalos de colores claros.','Una hendidura en la hoja permite reconocer su forma redondeada.'],
 ['mariquita','Mariquita','fauna','Los puntos','Tiene un cuerpo redondeado y cubiertas rojas con puntos oscuros. Sus seis patas se mueven bajo el cuerpo.','Las cubiertas protegen las alas que utiliza para volar.'],
 ['saltamontes','Saltamontes','fauna','Las patas traseras','Sus patas traseras son largas y se doblan junto al cuerpo. Tiene antenas finas y alas recogidas.','Las patas traseras le ayudan a saltar entre los tallos.'],
 ['abeja','Abeja','fauna','Las bandas','Su cuerpo tiene bandas doradas y oscuras y dos pares de alas. Sus antenas se alzan sobre la cabeza.','Visita flores y recoge polen mientras se desplaza entre ellas.'],
 ['hormiga','Hormiga','fauna','Las antenas','Tiene tres partes principales en el cuerpo, seis patas y dos antenas acodadas.','Las antenas le permiten explorar el camino y reconocer señales de otras hormigas.'],
 ['escarabajo','Escarabajo','fauna','Las cubiertas','Sus alas anteriores forman cubiertas duras sobre el cuerpo ovalado. Tiene seis patas y dos antenas.','Las cubiertas protegen las alas que quedan debajo.'],
 ['trebol','Trébol','flora','Los folíolos','Sus hojas suelen dividirse en tres folíolos redondeados que salen de un mismo tallo.','Los tallos crecen cerca del suelo y forman pequeños grupos de hojas.'],
 ['hibisco','Hibisco','flora','Los estambres','Sus flores tienen cinco pétalos anchos y una columna de estambres que sobresale del centro.','Los bordes de sus hojas suelen ser dentados.']
];
await mkdir(pending,{recursive:true});
for(const [slug,title,category,featureLabel,description,observation] of definitions){
 const sightings=[];
 for(const [spread,entries] of Object.entries(zones)){
  for(const [species,x,y,w,h] of entries){
   if(species!==slug)continue;
   const width=w/100,height=h/100;
   const cx=Math.min(1-width/2,Math.max(width/2,x/100));
   const cy=Math.min(1-height/2,Math.max(height/2,y/100));
   sightings.push({story,block:spread+'-01',target:{x:cx,y:cy,width,height}});
  }
 }
 if(!sightings.length)throw Error('Sin avistamientos: '+slug);
 const entity={id:'vastoria:especie:'+slug,kind:'especie',title,status:'aprobado',version:1,language:'es-ES',references:[{relation:'mundo',id:'vastoria:mundo:principal'},{relation:'cuento',id:story}],slug,category,featureLabel,description,observation,file:'metadata/mundos/vastoria/bestiario/'+slug+'.webp',alt:['cucaracha','caracol','mariposa'].includes(slug)?'Ilustración de '+title.toLowerCase()+' con el dibujo y la paleta del cuento, sobre fondo transparente.':'Boceto de campo de '+title.toLowerCase()+', sobre fondo transparente.',sightings};
 await writeFile(pending+'/'+slug+'.json',JSON.stringify(entity,null,2)+'\n');
}
console.log('Registradas '+definitions.length+' especies en '+Object.keys(zones).length+' aperturas.');
