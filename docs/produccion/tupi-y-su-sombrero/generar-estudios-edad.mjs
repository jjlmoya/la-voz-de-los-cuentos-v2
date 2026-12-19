// Estudios esquemáticos de edad para revisar la propuesta editorial.
// No son retratos definitivos. Cada etapa tiene proporciones y silueta propias.
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const require=createRequire(resolve(root,'apps/web/package.json'));
const sharp=require('sharp');
const line=(d,fill='none',w=3)=>`<path d="${d}" fill="${fill}" stroke="#454541" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval=(x,y,rx,ry,fill='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#454541" stroke-width="3"/>`;
const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
function tupi(age){
 const young=age===3, w=young?142:119, top=young?120:103, bottom=young?345:358;
 let s=line(`M${350-w} 230 Q${350-w-8} ${top} 350 ${top} Q${350+w+10} ${top+8} ${350+w} 235 Q${350+w-6} ${bottom} 350 ${bottom} Q${350-w+4} ${bottom-8} ${350-w} 230 Z`,'#e1e0d9');
 const hair=young?'M207 218 Q195 132 270 105 Q350 70 427 109 Q494 131 492 215 L460 180 L440 196 L423 155 L394 185 L372 152 L343 176 L315 144 L284 181 L257 161 Z':'M226 237 Q209 153 276 109 Q355 66 431 118 Q485 149 480 233 L456 209 L473 261 L441 224 L443 189 L413 161 L385 210 L376 159 L343 211 L328 158 L282 224 L280 180 L249 260 L258 207 Z';
 s+=line(hair,'#85847c');
 for(let i=0;i<13;i++){let x=young?236+i*17:242+i*17;let y=young?129+Math.abs(340-x)*.24:124+Math.abs(345-x)*.27;s+=line(`M${x} ${y} q-9 12 -16 ${young?21:40}`,'none',1.8);}
 const ey=young?226:231, ry=young?34:25;
 s+=oval(young?291:295,ey,young?37:38,ry,'#f5f4ee')+oval(406,ey-9,young?36:34,ry,'#f5f4ee');
 s+=oval(young?302:309,ey+2,8,10,'#55554f')+oval(415,ey-6,8,10,'#55554f');
 if(!young)s+=line('M256 229 Q295 235 333 213 M371 217 Q405 224 439 197','none',5);
 s+=line('M344 262 q-6 10 5 13','none',2);
 s+=line(young?'M309 303 Q349 321 392 295':'M307 315 Q350 296 395 294','none',3);
 for(let i=0;i<6;i++){let x=311+i*15,y=young?304+Math.sin(i*.65)*8:314-i*4;s+=line(`M${x} ${y-6} l3 13`,'none',2);}
 return s;
}
function hat(age){
 const small=age===4;
 const body=small
  ?'M119 420 Q181 371 243 348 Q255 296 228 253 Q215 225 193 239 Q175 254 192 267 Q206 270 208 254 Q225 279 198 292 Q152 307 143 270 Q133 213 180 190 Q236 161 279 205 Q308 234 330 280 Q359 330 426 344 Q530 360 563 405 Q574 443 530 450 Q501 453 493 430 Q491 411 507 411 Q520 412 515 425 Q537 435 542 418 Q539 395 502 391 Q378 365 245 412 L119 449 Z'
  :'M84 429 Q150 370 229 333 Q244 278 222 205 Q206 161 176 182 Q137 214 155 245 Q171 267 192 242 Q198 229 188 222 Q179 220 176 232 Q172 211 192 209 Q215 211 210 237 Q205 275 167 274 Q124 266 121 229 Q119 174 161 122 Q207 76 255 112 Q289 136 322 200 Q356 265 421 298 Q514 311 574 354 Q624 400 585 436 Q551 469 518 444 Q502 429 513 409 Q523 391 540 400 Q549 409 536 421 Q529 416 529 409 Q518 428 538 435 Q573 445 587 411 Q599 377 550 358 Q485 335 386 353 Q259 381 84 461 Z';
 let s=line(body,'#a4a39a',4);
 s+=line('M247 322 Q269 329 296 304 Q291 329 267 334 Z','#f5f4ee',3)+line('M304 300 Q334 294 351 265 Q355 286 333 303 Q317 314 304 300 Z','#f5f4ee',3);
 s+=oval(278,326,5,6,'#454541')+oval(320,299,5,6,'#454541');
 s+=line('M282 349 Q334 347 371 307 Q370 332 339 349 Q310 367 282 349 Z','#575750',3);
 for(let i=0;i<5;i++){let x=294+i*15,y=350-i*i*.85;s+=line(`M${x} ${y} l7 -7 l3 10 Z`,'#f5f4ee',1.5);}
 if(small)s=group(18,30,.94,s);
 return s;
}
function sketch(who,age){
 const figure=who==='tupi'?tupi(age):hat(age);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720" viewBox="0 0 700 700">
 <rect width="700" height="700" fill="#f3f2ef"/>
 <g opacity=".17" stroke="#88877f" stroke-width="1">${Array.from({length:28},(_,i)=>`<path d="M${45+i*22} 70 l-35 560"/>`).join('')}</g>
 ${group(0,who==='tupi'?110:78,1,figure)}
 <rect x="20" y="20" width="120" height="28" rx="3" fill="#f3f2ef" stroke="#929189"/>
 <text x="30" y="39" font-family="sans-serif" font-size="15" fill="#55554e">Maqueta</text></svg>`;
 return sharp(Buffer.from(svg)).webp({quality:86}).toBuffer();
}
for(const who of ['tupi','sombrero']){
 const ages=who==='tupi'?[3,8]:[4,14];
 for(const [index,age] of ages.entries()){
  const stage=index===0?'primera-infancia':'etapa-anterior';
  const id=`tupi:ilustracion:${who}-${stage}`;
  const dir=resolve(root,`metadata/tupi/personajes/${who}/imagenes`);
  await mkdir(dir,{recursive:true});
  const file=`metadata/tupi/personajes/${who}/imagenes/${stage}.webp`;
  await writeFile(resolve(root,file),await sketch(who,age));
  const person=`tupi:personaje:${who}`;
  const entity={id,kind:'ilustracion',title:`${who==='tupi'?'Tupi':'Sombrero'} a los ${age} años · maqueta`,status:'borrador',version:1,language:'es-ES',
   references:[{relation:'saga',id:'tupi:saga'},{relation:'estilo',id:'tupi:estilo:principal'},{relation:'personaje',id:person}],file,
   alt:`Estudio esquemático propuesto de ${who==='tupi'?'Tupi':'Sombrero'} a los ${age} años.`,
   promptBrief:who==='tupi'?(age===3?'Cara redonda, mejillas amplias, ojos abiertos y pelo corto desigual. Sin sombrero.':'Cara más estrecha, mechones largos en puntas y mirada alerta. Sin sombrero.'):
    (age===4?'Copa corta apenas curva, ala sencilla y pocos dientes triangulares.':'Copa más larga, una vuelta en el ala y ojos mirando de lado.')};
  await writeFile(resolve(root,`metadata/tupi/ilustraciones/${who}-${stage}.json`),JSON.stringify(entity,null,2)+'\n');
 }
}
