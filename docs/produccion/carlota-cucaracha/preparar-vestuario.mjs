import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
const require=createRequire(process.cwd()+'/apps/web/package.json');
const sharp=require('sharp');
const source='docs/produccion/carlota-cucaracha/originales-vestuario';
const output='apps/web/public/armario';
async function cropAlpha(path){
 const {data,info}=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let left=info.width,top=info.height,right=-1,bottom=-1;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>55){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 if(right<left)throw Error('Imagen vacía: '+path);
 return sharp(path).extract({left,top,width:right-left+1,height:bottom-top+1}).png().toBuffer();
}
async function place(input,width,height,align='centre'){
 return sharp(input).resize(width,height,{fit:'contain',position:align,background:'#00000000'}).png().toBuffer();
}
async function save(id,front,back){
 await sharp(front).webp({quality:90}).toFile(output+'/'+id+'-bordado.webp');
 await sharp(back).webp({quality:90}).toFile(output+'/'+id+'-bordado-detras.webp');
 const thumb=await sharp(back).composite([{input:front}]).png().toBuffer();
 await sharp(thumb).trim({background:'#00000000',threshold:5}).resize(320,320,{fit:'contain',background:'#00000000'}).webp({quality:88}).toFile(output+'/'+id+'-miniatura.webp');
}
await mkdir(output,{recursive:true});
// El ala posterior aparece detrás de la cabeza. El resto del mismo dibujo queda delante.
{
 const id='sombrero-carlota',width=920,height=432;
 const full=await place(await cropAlpha(source+'/'+id+'-delante.webp'),width,height);
 const {data}=await sharp(full).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const frontPixels=Buffer.from(data),backPixels=Buffer.from(data);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const edge=x<width*.23 || x>width*.77;
  const rear=edge && y<height*(.63+.04*Math.abs(x-width/2)/(width/2));
  const alpha=(y*width+x)*4+3;
  if(rear)frontPixels[alpha]=0; else backPixels[alpha]=0;
 }
 const render=pixels=>sharp(pixels,{raw:{width,height,channels:4}}).png().toBuffer();
 const front=await render(frontPixels),back=await render(backPixels);
 await save(id,front,back);
}
// El escote frontal se abre a todo el ancho del corcho. Los pliegues laterales pasan detrás.
{
 const width=760,height=540;
 const base=await sharp(await cropAlpha(source+'/vestido-carlota-delante.webp')).resize(width,height,{fit:'fill'}).png().toBuffer();
 // Las hojas de los hombros son adornos frontales. El escote queda abierto y ancho.
 const mask=Buffer.from(`<svg width="1536" height="1024" xmlns="http://www.w3.org/2000/svg"><path fill="white" d="M0 0H480V158C485 215 525 263 576 294C570 394 515 510 405 562H0Z"/></svg>`);
 const leaf=await sharp(source+'/capa-carlota-delante.webp').composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
 const left=await sharp(leaf).extract({left:75,top:150,width:510,height:430}).resize(156,120,{fit:'fill'}).png().toBuffer();
 const right=await sharp(left).flop().png().toBuffer();
 const front=await sharp(base).composite([{input:left,left:55,top:25},{input:right,left:549,top:25}]).png().toBuffer();
 const {data}=await sharp(front).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const folds=Buffer.alloc(data.length);
 for(let y=190;y<height-5;y++)for(let x=0;x<width;x++){
  const side=x<155 ? -1 : x>=width-155 ? 1 : 0;
  if(!side)continue;
  const shift=Math.round(9*Math.sin(Math.PI*(y-190)/(height-190)));
  const target=x+side*shift;
  if(target<0 || target>=width)continue;
  const from=(y*width+x)*4,to=((y+3)*width+target)*4;
  data.copy(folds,to,from,from+4);
 }
 const back=await sharp(folds,{raw:{width,height,channels:4}}).png().toBuffer();
 await save('capa-carlota',front,back);
}
// La mano del corcho tapa el mango trasero. La hoja de la pala queda delante.
{
 const id='pala-corteza',width=420,height=760;
 const full=await place(await cropAlpha(source+'/'+id+'-delante.webp'),width,height);
 const slice=async(top,rows)=>{
  const part=await sharp(full).extract({left:0,top,width,height:rows}).png().toBuffer();
  return sharp({create:{width,height,channels:4,background:'#00000000'}}).composite([{input:part,left:0,top}]).png().toBuffer();
 };
 await save(id,await slice(381,height-381),await slice(0,384));
}
console.log('Capas y miniaturas de vestuario preparadas.');
