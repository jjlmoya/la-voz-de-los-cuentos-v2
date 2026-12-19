// Storyboards de encuadre. Usan recortes de la referencia del autor.
// Son maquetas de composición, pendientes de ilustración original.
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../..');
const require=createRequire(resolve(root,'apps/web/package.json'));
const sharp=require('sharp');
const ref=resolve(root,'docs/referencias/tupi-y-su-sombrero/tupi-referencia.webp');
const out=resolve(root,'metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes');
const plan=JSON.parse(await readFile(resolve(root,'docs/produccion/tupi-y-su-sombrero/plan-aperturas.json'),'utf8'));
const W=1312,H=1199;
const svg=(body,w=1000,h=1000)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const hatMask='M150 250 C155 140 265 25 390 10 C500 15 540 105 613 185 L685 250 L747 292 L785 389 L846 417 Q1055 443 1099 544 Q1106 622 1001 695 Q942 718 896 673 L899 628 L924 600 L963 608 L968 632 L940 653 L927 645 L935 630 L924 634 Q920 666 947 672 Q1002 680 1008 598 Q979 550 907 550 L828 531 L740 516 Q534 582 244 731 L239 707 Q247 666 282 636 L385 552 L420 505 L437 419 L437 326 Q432 214 362 157 Q296 138 245 225 Q191 314 233 365 Q271 391 311 348 Q340 316 311 279 Q294 258 270 285 Q253 312 278 322 L291 306 Q283 330 261 323 Q236 306 251 280 Q274 246 304 262 Q349 281 335 329 Q316 385 258 390 Q168 381 150 280 Z';
const fullMask=hatMask+' M460 617 L733 511 Q818 508 846 577 L839 689 L787 715 L719 728 L657 749 L624 793 L659 839 Q719 863 740 928 L752 1043 L723 1057 L715 1102 L757 1132 L758 1163 L518 1166 L513 1107 L501 1088 L498 1161 L341 1161 L334 1109 L345 1040 L336 1017 L344 975 L382 946 L371 931 Q389 844 452 771 L494 723 Z';
const faceMask='M487 620 L681 548 L734 526 L797 545 L834 603 L847 686 L794 724 L728 752 L660 752 L585 749 L514 735 L477 709 Z';
const soloMask='M345 744 L430 644 Q564 576 740 516 Q812 525 843 586 L847 684 L797 720 L719 728 L657 749 L624 793 L659 839 Q719 863 740 928 L752 1043 L723 1057 L715 1102 L757 1132 L758 1163 L518 1166 L513 1107 L501 1088 L498 1161 L341 1161 L334 1109 L345 1040 L336 1017 L344 975 L382 946 L371 931 Q389 844 452 771 L494 723 Z';
const hatFaceMask='M420 410 L530 380 L684 295 L742 306 L752 420 L714 476 L618 516 L513 526 L426 478 Z';
const handMask='M487 873 Q522 863 555 881 L595 905 L611 951 L590 970 L546 967 L512 944 L488 922 Z M630 876 Q672 853 698 879 L724 922 L708 958 L673 967 L637 943 Z';
const raw=await sharp(ref).greyscale().raw().toBuffer();
const rgba=Buffer.alloc(W*H*4);
for(let i=0;i<raw.length;i++){
 const g=raw[i];rgba[i*4]=35;rgba[i*4+1]=35;rgba[i*4+2]=33;
 rgba[i*4+3]=Math.max(0,Math.min(255,Math.round((245-g)*255/210)));
}
async function cut(mask,box){
 const alpha=await sharp(svg(`<path d="${mask}" fill="white"/>`,W,H)).png().toBuffer();
 return sharp(rgba,{raw:{width:W,height:H,channels:4}}).composite([{input:alpha,blend:'dest-in'}]).png().toBuffer()
  .then(buf=>sharp(buf).extract(box).png().toBuffer());
}
// Completa el contorno del pelo en el recorte de estudio, bajo la cara original.
const hairOutline='M345 744 Q380 678 435 629 Q509 549 617 520 Q706 492 770 525 Q820 546 842 609 L793 556 Q760 519 740 516 Q564 576 430 644 Z';
let strands='';
for(let i=0;i<900;i++){
 const x=347+(i*73%500),y=500+(i*47%253),len=14+(i*19%46);
 strands+=`<path d="M${x} ${y} q-8 12 -${len*.55} ${len}" fill="none" stroke="${['#323230','#55554e','#77776e'][i%3]}" stroke-width="${[2.2,1.3,1.1][i%3]}" stroke-linecap="round"/>`;
}
const hair=await sharp(svg(`<defs><clipPath id="h"><path d="${hairOutline}"/></clipPath></defs><path d="${hairOutline}" fill="#deded7"/><g clip-path="url(#h)">${strands}</g>`,W,H)).png().toBuffer();
const soloCut=await cut(soloMask,{left:330,top:510,width:530,height:655});
const soloStudy=await sharp(hair).extract({left:330,top:510,width:530,height:655}).composite([{input:soloCut}]).png().toBuffer();
const art={
 solo:soloStudy,
 hatFace:await cut(hatFaceMask,{left:420,top:295,width:335,height:235}),
 pair:await cut(fullMask,{left:145,top:0,width:965,height:1170}),
 hat:await cut(hatMask,{left:145,top:0,width:965,height:740}),
 face:await cut(faceMask,{left:475,top:510,width:380,height:250}),
 hands:await cut(handMask,{left:480,top:860,width:250,height:115})
};
const stroke='#777770',light='#b0afa7',paper='#f7f6f1';
const g=(x,y,s,body,ang=0)=>`<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
const p=(d,fill='none',color=stroke,w=2)=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
const el=(x,y,rx,ry,fill='none',color=stroke,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${color}" stroke-width="${w}"/>`;
function boot(x,y,s=1,hole=false){return g(x,y,s,
 p('M17 5 Q42 13 67 2 L70 56 Q84 66 103 72 Q116 78 110 88 Q64 101 15 88 L11 75 Z',paper)+
 p('M12 76 Q60 89 111 81 L112 90 Q65 101 15 89 Z','#deddd5')+
 p('M22 18 Q43 22 61 12 M24 34 Q43 38 59 29 M26 48 Q43 50 58 43','none',light)+
 (hole?el(75,84,12,4,'#aaa99e'):''));}
function cup(x,y,s=1){return g(x,y,s,p('M67 16 C103 8 103 52 68 55 L65 43 C89 38 91 23 68 29 Z',paper)+p('M3 13 L13 65 Q40 75 66 63 L75 13 Z',paper)+el(39,13,36,8,paper)+p('M15 54 Q38 62 65 54','none',light));}
function stove(x,y,s=1){return g(x,y,s,p('M34 14 L34 -60 L52 -60 L52 15',paper)+p('M7 23 Q47 7 87 23 L92 104 Q52 116 5 103 Z','#e0dfd7')+el(47,23,41,9,paper)+p('M19 48 Q45 37 74 47 L75 85 Q46 97 20 85 Z',paper)+p('M17 105 L12 122 M78 108 L84 124')+p('M27 83 Q32 69 37 75 Q43 62 49 75 Q57 66 65 81','none',light));}
function bench(x,y,s=1){return g(x,y,s,p('M5 8 L146 4 L165 17 L20 23 Z',paper)+p('M20 23 L165 17 L163 26 L21 32 Z','#e2e0d8')+p('M30 31 L25 73 L35 74 L42 29 M142 27 L150 69 L160 68 L154 25',paper)+p('M34 14 L135 10','none',light));}
function door(x,y,s=1,open=false){return g(x,y,s,
 p('M0 0 L95 2 L96 187 L0 187 Z',paper)+p('M8 9 L87 10 L87 182 L8 182 Z',open?'#e7e6df':paper)+
 (open?p('M86 10 L132 27 L133 185 L87 182 Z',paper)+p('M96 23 L96 172 M111 28 L112 178 M122 33 L123 181','none',light):
 p('M26 12 L26 181 M48 12 L48 181 M69 12 L69 181','none',light)+el(75,100,3,3,stroke)));}
function rack(x,y,s=1){return g(x,y,s,p('M45 2 L53 2 L53 125 L45 125 Z',paper)+p('M49 18 Q26 27 21 13 M49 34 Q75 37 81 18 M49 52 Q25 60 17 45 M49 125 L25 136 M49 125 L76 136') );}
function blanket(x,y,s=1){return g(x,y,s,p('M2 14 Q32 3 62 11 Q105 3 143 12 L151 61 Q118 51 84 64 Q49 54 8 66 Z',paper)+p('M14 24 Q50 16 70 28 M79 20 Q101 15 138 23 M20 51 Q50 41 74 52 M87 44 Q112 36 142 47','none',light));}
function chair(x,y,s=1){return g(x,y,s,p('M12 3 L19 2 L25 57 L65 53 L62 1 L69 0 L76 60 L21 68 Z',paper)+p('M19 57 L68 52 L85 62 L31 72 Z',paper)+p('M29 70 L23 107 M75 65 L82 102 M19 15 L63 11 M21 29 L65 25')); }
function spider(x,y,s=1){let web='';for(let i=0;i<7;i++){const a=(15+i*39)*Math.PI/180;web+=p(`M50 50 L${50+46*Math.cos(a)} ${50+46*Math.sin(a)}`,'none',light,1.1);}for(const r of [14,25,36,46]){let pts=[];for(let i=0;i<24;i++){let a=(15+i*10)*Math.PI/180;pts.push(`${50+r*Math.cos(a)} ${50+r*Math.sin(a)}`);}web+=p('M'+pts.join(' L'),'none',light,1);}for(const d of ['M47 48 L36 36 L25 32','M46 51 L31 45 L19 47','M46 54 L29 60 L19 70','M48 56 L37 71 L31 82','M53 48 L64 35 L75 29','M54 51 L70 44 L82 45','M54 54 L71 60 L82 70','M52 56 L65 71 L70 82'])web+=p(d,'none',stroke,1.8);return g(x,y,s,web+el(50,47,5,8,'#92918a')+el(50,55,4,4,'#777770'));}
function room(){
 let b=p('M0 113 L1000 113 M0 710 L1000 710 M0 710 L212 535 L1000 535','none',light,2);
 for(let y=150;y<530;y+=55)b+=p(`M0 ${y} Q480 ${y-8} 1000 ${y+2}`,'none','#d0cfc7',1.3);
 for(let x=-400;x<1600;x+=115)b+=p(`M${212+(x-212)*.65} 535 L${x} 1000`,'none','#d3d1c9',1.2);
 b+=p('M0 38 L1000 38 M0 69 L1000 69 M50 0 L212 113 M320 0 L390 113 M680 0 L642 113 M960 0 L858 113','none',light,2);
 return b;
}
function exterior(){let b=p('M0 525 Q110 450 226 319 L300 201 L345 170 L404 61 L457 48 L509 8 M1000 520 L911 385 L847 226 L786 192 L732 90 L690 66 L662 8','none',stroke,3);
 b+=p('M0 605 L136 511 L227 397 L272 282 L325 244 L382 111 M1000 583 L892 451 L855 324 L795 260 L746 142','none',light,2);
 for(let i=0;i<14;i++){let x=i*76+16,y=450+Math.sin(i*1.7)*24;b+=p(`M${x} 590 L${x+4} ${y} m-4 60 l-21 -31 m23 13 l19 -37`,'none','#b8b7ae',1.5);}
 b+=p('M0 830 Q220 698 421 751 Q598 778 1000 650 M0 950 Q205 802 430 822 Q600 850 1000 727','none',light,2);
 b+=g(545,413,1.9,p('M0 51 L50 4 L135 24 L153 53 L15 70 Z',paper)+p('M15 69 L142 53 L143 128 L14 147 Z',paper)+p('M15 86 L142 72 M15 104 L141 90 M15 123 L141 109','none',light)+door(72,73,.57));return b;}
function base(i){
 switch(i){
 case 1:return exterior();
 case 2:return room()+rack(710,125,1.7)+bench(85,670,3)+p('M0 855 L1000 855','none',light);
 case 3:return room()+rack(670,140,1.6)+spider(840,305,1.17)+bench(80,650,4.6)+cup(485,570,1.15)+boot(630,715,1.3,true);
 case 4:return room()+bench(10,615,6)+boot(75,210,3.8,true)+cup(660,565,2.4)+p('M640 757 Q746 790 861 753 L841 832 Q739 860 659 825 Z',paper);
 case 5:return exterior()+door(72,105,4.1,true);
 case 6:return room()+stove(80,390,2.3)+door(770,80,2.3,true)+chair(478,500,2.9);
 case 7:return room()+bench(35,680,4)+blanket(60,400,4.1);
 case 8:return room()+stove(35,380,2.6)+blanket(665,600,1.9);
 case 9:return room()+door(650,105,2.7,true)+boot(735,715,1.8)+blanket(20,610,3.1);
 case 10:return room()+door(730,65,2.3,true)+boot(735,770,1.6);
 case 11:return room()+door(775,80,2.8,true)+blanket(30,670,2.1);
 case 12:return room()+stove(750,555,2.1);
 case 13:return room()+bench(40,690,5.8)+p('M245 550 Q460 500 690 557 L667 656 Q450 611 239 670 Z',paper);
 case 14:return room()+bench(45,625,3.2)+rack(760,145,3)+blanket(365,465,2.7);
 case 15:return room()+boot(680,750,2.0)+rack(820,120,1.7)+blanket(70,600,3.7);
 case 16:return room()+door(0,55,2.5,true)+boot(460,650,3.3,true);
 case 17:return room()+bench(80,650,5.2)+boot(390,530,2.1,true)+stove(815,270,1.4);
 case 18:return room()+door(765,85,2.1)+stove(650,430,2.3)+bench(100,650,3.5);
 }
}
function mark(){return '<g><rect x="22" y="22" width="128" height="32" rx="4" fill="#f7f6f1" stroke="#aaa99e"/><text x="34" y="44" font-family="sans-serif" font-size="16" fill="#57574f">Maqueta</text></g>'}
async function place(key,x,y,w,flip=false,angle=0){
 let im=sharp(art[key]).resize({width:Math.round(w)});
 if(flip)im=im.flop();
 if(angle)im=im.rotate(angle,{background:{r:0,g:0,b:0,alpha:0}});
 const buf=await im.png().toBuffer();return {input:buf,left:Math.round(x),top:Math.round(y)};
}
// The coordinates are storyboard placements, not final character poses.
const figures={
 1:[['pair',265,560,125]],2:[['hat',650,100,290],['hands',210,505,230]],
 3:[['solo',115,255,310],['hat',485,390,345]],
 4:[['hat',315,325,355]],5:[['hat',380,195,345],['solo',630,390,245]],
 6:[['pair',350,260,370]],7:[['hat',110,385,470],['face',615,240,290]],
 8:[['pair',278,150,390]],9:[['face',45,255,360],['hat',350,485,245]],
 10:[['hat',210,260,520],['hands',120,515,350]],
 11:[['solo',40,310,300],['hat',375,150,390]],
 12:[['hat',70,70,640]],13:[['hat',100,70,535],['hands',160,430,570]],
 14:[['solo',65,310,315],['hat',720,165,250]],
 15:[['hat',45,280,455],['solo',520,260,350]],
 16:[['hat',145,90,600],['hands',220,445,350]],
 17:[['face',25,190,340],['hat',620,130,335],['hands',255,440,440]],
 18:[['solo',120,310,340],['hat',420,480,250]]
};
async function render(background,placements,dest){
 const layers=[];for(const [key,x,y,w,flip,angle] of placements)layers.push(await place(key,x,y,w,flip,angle));
 layers.push({input:svg(mark())});
 await sharp(svg(`<rect width="1000" height="1000" fill="${paper}"/>`+background)).composite(layers).webp({quality:88}).toFile(dest);
}
await mkdir(out,{recursive:true});
for(let i=1;i<=18;i++)await render(base(i),figures[i],resolve(out,plan[i-1].id+'.webp'));
const extras=JSON.parse(await readFile(resolve(root,'docs/produccion/tupi-y-su-sombrero/maquetas-extra.json'),'utf8'));
for(const [i,e] of extras.entries()){
 const dest=resolve(root,e.file);await mkdir(dirname(dest),{recursive:true});
 if(i===0)await render(exterior(),[['pair',85,215,390]],dest);
 if(i===1)await render(room()+door(760,90,2.2,true),[['solo',85,300,350],['hat',455,170,325]],dest);
 if(i===2)await render(exterior(),[],dest);
 if(i===3)await render('',[['solo',150,75,680]],dest);
 if(i===4)await render('',[['face',75,250,850]],dest);
 if(i===5)await render('',[['hat',65,220,875]],dest);
 if(i===6)await render('',[['hatFace',80,185,840]],dest);
}
await sharp(svg(`<rect width="1000" height="1000" fill="${paper}"/>`+spider(100,100,8)+mark())).webp({quality:88}).toFile(resolve(root,'metadata/mundos/pendaria/bestiario/arana-de-trama-abierta.webp'));
