// Recursos tipográficos transparentes para los sonidos de la saga.
// Requiere sharp y la familia Chalkboard (disponible en macOS).
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const require=createRequire(resolve(root,'apps/web/package.json'));
const sharp=require('sharp');
const sounds=[
 {slug:'fuuu',text:'¡Fuuu!',size:142},
 {slug:'chas',text:'¡Chas!',size:142},
 {slug:'fiiiiii',text:'¡Fiiiiii!',size:128}
];
const dir=resolve(root,'metadata/tupi/imagenes/efectos');
await mkdir(dir,{recursive:true});
for(const {slug,text,size} of sounds){
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="700" height="230" viewBox="0 0 700 230">
 <defs><pattern id="pencil" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
 <rect width="9" height="9" fill="#c6c5bd"/><path d="M1 0 V9 M5 1 V7" stroke="#52524c" stroke-width="1.7" opacity=".8"/>
 </pattern></defs>
 <g transform="rotate(-4 350 115)">
 <text x="350" y="165" text-anchor="middle" font-family="Chalkboard, sans-serif" font-size="${size}" font-weight="bold" fill="url(#pencil)" stroke="#3b3b37" stroke-width="2.2" stroke-linejoin="round">${text}</text>
 <path d="M39 82 l-17 -12 M45 101 l-22 -3 M652 111 l24 -6 M649 127 l20 6" fill="none" stroke="#65645d" stroke-width="3" stroke-linecap="round"/>
 </g></svg>`);
 const file=`metadata/tupi/imagenes/efectos/${slug}.webp`;
 await sharp(svg).webp({quality:90,alphaQuality:100}).toFile(resolve(root,file));
 const entity={id:`tupi:ilustracion:sonido-${slug}`,kind:'ilustracion',title:`Sonido ${text}`,status:'borrador',version:1,language:'es-ES',
 references:[{relation:'saga',id:'tupi:saga'},{relation:'estilo',id:'tupi:estilo:principal'}],file,
 alt:`La onomatopeya ${text} en letras de grafito inclinadas, con pequeñas rayas de movimiento.`,
 promptBrief:`Recurso tipográfico transparente para ${text}. Letras grises de grafito, textura irregular y contorno legible.`};
 await writeFile(resolve(root,`metadata/tupi/ilustraciones/sonido-${slug}.json`),JSON.stringify(entity,null,2)+'\n');
}
