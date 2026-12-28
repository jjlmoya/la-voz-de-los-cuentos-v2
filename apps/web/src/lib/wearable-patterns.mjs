import { makeCorkPattern } from './cork-patterns.mjs';
import { pinaforeParts, pinaforePattern, suggestedStrapLength } from './pinafore-pattern.mjs';
import { jacketPattern } from './jacket-pattern.mjs';
import { dressPattern } from './dress-pattern.mjs';
import { strawPattern } from './straw-hat-pattern.mjs';
import { wizardPattern } from './wizard-hat-pattern.mjs';
import { scarfPattern } from './scarf-pattern.mjs';
import { shortsPattern } from './shorts-pattern.mjs';
import { vestPattern } from './vest-pattern.mjs';
import { capeDimensions, leafCapePattern } from './leaf-cape-pattern.mjs';

export const wearableKinds = {
  dress: ['Contorno del cuerpo', .68, 1],
  shorts: ['Contorno de cintura', .35, 1],
  skirt: ['Contorno de cintura', .5, 1],
  cape: ['Contorno superior', .7, 1],
  pinafore: ['Contorno de cintura', .7, 1],
  vest: ['Contorno del cuerpo', .55, 1],
  cone: ['Contorno de la cabeza', .55, 1],
  brim: ['Contorno de la cabeza', .25, 1],
  scarf: ['Contorno del cuello', .16, 1],
  bow: ['Ancho del lazo', .22, .23],
  glasses: ['Ancho de las gafas', .18, .3],
  violin: ['Ancho del violín', .65, .25],
  shovel: ['Ancho de la pala', .6, .2],
  shoe: ['Largo del zapato', .18, .23],
  boots: ['Largo de la bota', .32, .25],
  'top-hat': ['Contorno de la cabeza', .25, 1],
  'feather-hat': ['Contorno de la cabeza', .48, 1],
  jacket: ['Contorno del cuerpo', .58, 1],
};
export function wearableSuggestions(kind, circumference, bodyHeight) {
  const [, ratio, factor] = wearableKinds[kind] ?? wearableKinds.skirt;
  const result = { pieceWidth: Math.max(5, Math.round(circumference * factor)), garmentHeight: Math.max(5, Math.round(bodyHeight * ratio)) };
  if (kind === 'violin' || kind === 'shovel') {
    result.pieceWidth = Math.max(5, Math.round(bodyHeight * factor));
    result.garmentHeight = Math.max(5, Math.round(bodyHeight * (kind === 'violin' ? .65 : .6)));
  }
  if (kind === 'cone') {
    result.garmentHeight=Math.max(25,result.garmentHeight);
    result.wizardBrimWidth=Math.max(5,Math.min(60,Math.round(circumference*.15)));
  }
  if (kind === 'scarf') {
    result.garmentHeight=Math.max(6,Math.min(30,result.garmentHeight));
    result.scarfTailLength=Math.max(10,Math.round(bodyHeight*.42));
  }
  if (kind === 'shorts') result.garmentHeight=Math.max(18,result.garmentHeight);
  if (kind === 'vest') {
    result.garmentHeight=Math.max(24,result.garmentHeight);
  }
  if (kind === 'jacket') {
    result.garmentHeight = Math.max(16, result.garmentHeight);
    result.sleeveLength = Math.max(5, Math.round(result.garmentHeight * .42));
  }
  if (kind === 'pinafore') result.strapLength = suggestedStrapLength(circumference, bodyHeight, result.garmentHeight);
  if (kind === 'dress') result.garmentHeight = Math.max(20, result.garmentHeight);
  if (kind === 'cape') {
    const {overlap,trimLength}=capeDimensions(circumference);
    result.capeOverlap=overlap;
    result.capeTrimLength=trimLength;
    result.garmentHeight=Math.max(20,result.garmentHeight);
  }
  if (kind === 'pinafore') result.strapWidth = Math.max(2, Math.min(10, Math.round(circumference * .055 * 10) / 10));
  if (['bow','glasses'].includes(kind)) result.bandLength = Math.round(circumference + Math.min(8, circumference * .12));
  if (kind === 'glasses') {
    result.pieceWidth = Math.max(5, Math.round(circumference * .32));
    result.garmentHeight = Math.max(5, Math.round(result.pieceWidth * .53));
    result.templeLength = Math.max(8, Math.round(circumference * .12));
    result.bandLength = Math.max(5, Math.round(circumference - result.pieceWidth - 2 * result.templeLength + 12));
  }
  if (kind === 'brim') {
    result.garmentHeight=Math.max(5,Math.min(60,result.garmentHeight));
    result.capHeight=Math.max(8,Math.min(100,Math.round(bodyHeight*.2)));
  }
  if (kind === 'top-hat') result.capHeight = Math.max(8, Math.round(bodyHeight * .55));
  if (kind === 'feather-hat') result.featherLength = Math.max(8, Math.round(bodyHeight * .65));
  return result;
}
export function wearableFields(kind) {
  const heightLabels = {scarf:'Ancho de la banda',cape:'Largo de la capa sobre el fieltro',brim:'Ancho del ala','top-hat':'Ancho del ala','feather-hat':'Alto del sombrero',cone:'Alto del gorro',bow:'Alto del lazo',glasses:'Alto de las gafas',violin:'Largo del violín',shovel:'Largo de la pala',shoe:'Alto del zapato',boots:'Alto de la bota'};
  const wrapped = ['skirt','cape'].includes(kind);
  const fields = [['pieceWidth',wearableKinds[kind]?.[0] ?? 'Medida de ajuste',['scarf','cone','brim'].includes(kind) ? 40 : ['vest','shorts'].includes(kind) ? 60 : kind === 'dress' ? 40 : wrapped || kind === 'pinafore' ? 20 : 5,wrapped || ['vest','shorts','scarf','cone','brim'].includes(kind) ? 400 : 700],
    ['garmentHeight',heightLabels[kind] ?? 'Alto de la pieza',['dress','cape'].includes(kind) ? 20 : kind === 'brim' ? 5 : kind === 'cone' ? 25 : kind === 'scarf' ? 6 : kind === 'vest' ? 24 : kind === 'shorts' ? 18 : ['pinafore','jacket'].includes(kind) ? 16 : 5,kind === 'scarf' ? 40 : kind === 'cone' ? 200 : kind === 'brim' ? 60 : 250]];
  if (kind === 'cone') fields.push(['wizardBrimWidth','Ancho del ala',5,60]);
  if (kind === 'scarf') fields.push(['scarfTailLength','Largo de cada extremo',10,150]);
  if (kind === 'pinafore') fields.push(['strapLength','Largo de cada tirante',8,700]);
  if (kind === 'pinafore') fields.push(['strapWidth','Ancho de cada tirante',2,20]);
  if (kind === 'jacket') fields.push(['sleeveLength','Largo de manga desde la sisa',5,150]);
  if (['bow','glasses'].includes(kind)) fields.push(['bandLength',kind === 'glasses' ? 'Largo de banda trasera con uniones' : 'Largo de la banda con cierre',5,700]);
  if (kind === 'glasses') fields.push(['templeLength','Largo de cada patilla con uniones',8,300]);
  if (kind === 'brim') fields.push(['capHeight','Alto de la copa',8,100]);
  if (kind === 'top-hat') fields.push(['capHeight','Alto de la copa',5,250]);
  if (kind === 'feather-hat') fields.push(['featherLength','Largo de la pluma',8,300]);
  return fields;
}
export function makeWearablePattern(kind, values) {
  if (kind === 'pinafore') return pinaforePattern(values);
  if (kind === 'jacket') return jacketPattern(values);
  if (kind === 'dress') return dressPattern(values);
  if (kind === 'cape') return leafCapePattern(values);
  if (kind === 'vest') return vestPattern(values);
  if (kind === 'shorts') return shortsPattern(values);
  if (kind === 'scarf') return scarfPattern(values);
  if (kind === 'cone') return wizardPattern(values);
  if (kind === 'brim') return strawPattern(values);
  const w = Math.min(700, Math.max(5, Number(values.pieceWidth) || 75));
  const h = Math.min(300, Math.max(5, Number(values.garmentHeight) || 20));
  if (kind === 'skirt') {
    return makeCorkPattern(kind, { circumference: Math.min(400, w), bodyHeight: Math.max(h, values.bodyHeight || h), height: h });
  }
  const p = (x,y) => (2+x*w).toFixed(2) + ' ' + (2+y*h).toFixed(2);
  let path = '', guide = '', width = w+4, canvasHeight = h+4, labels = [];
  if (kind === 'feather-hat') {
    const radius = w / (2*Math.PI);
    const slant = Math.hypot(radius,h);
    const angle = Math.min(2*Math.PI-.01, (w+Math.min(5,w*.08))/slant);
    const points = [[0,0]];
    for (let i=0;i<=80;i++) {
      const a = -angle/2 + angle*i/80;
      points.push([slant*Math.sin(a), slant*Math.cos(a)]);
    }
    const minX=Math.min(...points.map(v=>v[0])), minY=Math.min(...points.map(v=>v[1]));
    const maxX=Math.max(...points.map(v=>v[0])), maxY=Math.max(...points.map(v=>v[1]));
    width=maxX-minX+4; canvasHeight=maxY-minY+4;
    path=points.map(([x,y],i)=>(i?'L':'M')+(x-minX+2).toFixed(2)+' '+(y-minY+2).toFixed(2)).join(' ')+' Z';
    const at=(a,r)=>[(r*Math.sin(a)-minX+2).toFixed(2),(r*Math.cos(a)-minY+2).toFixed(2)].join(' ');
    const seam=-angle/2+Math.min(5,w*.08)/slant;
    const fold=Array.from({length:81},(_,i)=>at(-angle/2+angle*i/80,Math.max(1,slant-2)));
    guide='M'+at(seam,slant*.12)+' L'+at(seam,slant*.98)+' '+fold.map((pt,i)=>(i?'L':'M')+pt).join(' ');
  } else if (kind === 'top-hat') {
    const r=w/(2*Math.PI), outer=r+h, c=outer+2;
    width=canvasHeight=2*outer+4;
    const circle = radius => 'M'+(c-radius).toFixed(2)+' '+c.toFixed(2)+'a'+radius.toFixed(2)+' '+radius.toFixed(2)+' 0 1 0 '+(2*radius).toFixed(2)+' 0a'+radius.toFixed(2)+' '+radius.toFixed(2)+' 0 1 0 '+(-2*radius).toFixed(2)+' 0Z';
    path=circle(outer)+' '+circle(r);
  } else if (kind === 'bow') {
    path='M'+p(.5,.3)+' C'+p(.25,-.08)+' '+p(0,-.08)+' '+p(0,.15)+' L'+p(0,.85)+' C'+p(0,1.08)+' '+p(.25,1.08)+' '+p(.5,.7)+' C'+p(.75,1.08)+' '+p(1,1.08)+' '+p(1,.85)+' L'+p(1,.15)+' C'+p(1,-.08)+' '+p(.75,-.08)+' '+p(.5,.3)+'Z';
    guide='M'+p(.45,.25)+' V'+(2+h*.75)+' M'+p(.55,.25)+' V'+(2+h*.75);
  } else if (kind === 'glasses') {
    const eye = x => 'M'+p(x,.5)+'a'+(w*.17).toFixed(2)+' '+(h*.32).toFixed(2)+' 0 1 0 '+(w*.34).toFixed(2)+' 0a'+(w*.17).toFixed(2)+' '+(h*.32).toFixed(2)+' 0 1 0 '+(-w*.34).toFixed(2)+' 0Z';
    path='M'+p(0,.24)+' Q'+p(.2,-.12)+' '+p(.43,.3)+' Q'+p(.5,.15)+' '+p(.57,.3)+' Q'+p(.8,-.12)+' '+p(1,.24)+' L'+p(1,.77)+' Q'+p(.8,1.2)+' '+p(.57,.72)+' Q'+p(.5,.52)+' '+p(.43,.72)+' Q'+p(.2,1.2)+' '+p(0,.77)+'Z '+eye(.04)+' '+eye(.62);
  } else if (kind === 'violin') {
    path='M'+p(.42,0)+' L'+p(.58,0)+' L'+p(.58,.42)+' C'+p(.95,.36)+' '+p(.98,.57)+' '+p(.75,.64)+' C'+p(1.2,.7)+' '+p(1,1)+' '+p(.5,1)+' C'+p(0,1)+' '+p(-.2,.7)+' '+p(.25,.64)+' C'+p(.02,.57)+' '+p(.05,.36)+' '+p(.42,.42)+'Z';
    guide=[.46,.5,.54].map(x=>'M'+p(x,.08)+' L'+p(x,.84)).join(' ')+' M'+p(.32,.72)+' L'+p(.68,.72);
  } else if (kind === 'shovel') {
    path='M'+p(.32,0)+' H'+(2+w*.68)+' V'+(2+h*.12)+' H'+(2+w*.58)+' V'+(2+h*.55)+' L'+p(1,.55)+' Q'+p(1,1)+' '+p(.5,1)+' Q'+p(0,1)+' '+p(0,.55)+' H'+(2+w*.42)+' V'+(2+h*.12)+' H'+(2+w*.32)+'Z';
  } else if (kind === 'shoe') {
    path='M'+p(.1,.05)+' Q'+p(.25,0)+' '+p(.4,.05)+' L'+p(.45,.34)+' Q'+p(.6,.45)+' '+p(.77,.43)+' C'+p(1,.45)+' '+p(1,.66)+' '+p(.99,.82)+' Q'+p(.98,1)+' '+p(.8,1)+' H'+(2+w*.1)+' Q'+p(0,1)+' '+p(0,.8)+'Z';
    guide='M'+p(.04,.77)+' Q'+p(.5,.91)+' '+p(.96,.77);
  } else if (kind === 'boots') {
    path='M'+p(.08,0)+' H'+(2+w*.45)+' L'+p(.43,.58)+' Q'+p(.6,.65)+' '+p(.77,.65)+' C'+p(1,.65)+' '+p(1,.8)+' '+p(.99,.88)+' Q'+p(.98,1)+' '+p(.8,1)+' H'+(2+w*.1)+' Q'+p(0,1)+' '+p(0,.84)+'Z';
    guide='M'+p(.07,.16)+' H'+(2+w*.45)+' M'+p(.04,.87)+' Q'+p(.5,.96)+' '+p(.97,.87);
  } else throw new Error('Tipo de pieza desconocido');
  return { width, canvasHeight, path, guide, labels, ...(kind === 'glasses' ? {kind:'glasses-frame'} : {}) };
}

export function wearableExtraPattern(kind, values) {
  const c=Math.min(400,Math.max(20,Number(values.circumference)||75));
  const h=Math.min(250,Math.max(10,Number(values.bodyHeight)||45));
  const overlap=Math.min(8,c*.12);
  if (['bow','glasses'].includes(kind)) {
    const w=Math.min(700,Math.max(5,Number(values.bandLength)||c+overlap));
    if (kind === 'glasses') {
      const len=Math.min(300,Math.max(8,Number(values.templeLength)||c/Math.PI*.7));
      return {kind:'glasses-parts',width:Math.max(w,len)+4,canvasHeight:28,
        path:'M2 2H'+(w+2)+'V8H2Z M2 13h'+len+'v5H2Z M2 21h'+len+'v5H2Z',
        guide:'',labels:[]};
    }
    const r=Math.max(2,Math.min(8,(Number(values.garmentHeight)||10)*.28));
    const x=r+2,y=r+12;
    const star=Array.from({length:10},(_,i)=>{
      const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.42:r;
      return (i?'L':'M')+(x+Math.cos(a)*d).toFixed(2)+' '+(y+Math.sin(a)*d).toFixed(2);
    }).join(' ')+'Z';
    return {width:Math.max(w+4,2*r+4),canvasHeight:2*r+16,path:'M2 2H'+(w+2)+'V8H2Z '+star,
      guide:'M5 2V8 M'+(w-1)+' 2V8',labels:[]};
  }
  if (kind === 'pinafore') {
    const strap=pinaforeParts(values)[3], w=strap.width, len=strap.height;
    return {width:2*w+12,canvasHeight:len+4,path:'M2 2H'+(2+w)+'V'+(2+len)+'H2Z M'+(w+10)+' 2H'+(2*w+10)+'V'+(2+len)+'H'+(w+10)+'Z',
      guide:'M2 5H'+(2+w)+' M2 '+(len-1)+'H'+(2+w)+' M'+(w+10)+' 5H'+(2*w+10)+' M'+(w+10)+' '+(len-1)+'H'+(2*w+10),labels:[]};
  }
  if (kind === 'feather-hat') {
    const len=Math.min(300,Math.max(8,Number(values.featherLength)||h*.65)), w=Math.max(5,len*.24);
    return {width:w+4,canvasHeight:len+4,path:'M'+(2+w*.2)+' '+(len+2)+' Q0 '+(len*.45)+' '+(w+2)+' 2 Q'+(w+4)+' '+(len*.65)+' '+(2+w*.2)+' '+(len+2)+'Z',
      guide:'M'+(2+w*.2)+' '+(len+2)+' L'+(w+2)+' 2',labels:[]};
  }
  if (kind === 'top-hat') {
    const brimC=Math.min(700,Math.max(5,Number(values.pieceWidth)||c));
    const r=brimC/(2*Math.PI), d=2*r, y=Math.min(250,Math.max(5,Number(values.capHeight)||h*.2))+8, center=r+2;
    const disk='M2 '+(y+center)+'a'+r+' '+r+' 0 1 0 '+d+' 0a'+r+' '+r+' 0 1 0 '+(-d)+' 0Z';
    return {width:Math.max(brimC+Math.min(8,brimC*.12)+4,d+4),canvasHeight:y+d+4,
      path:'M2 2h'+(brimC+Math.min(8,brimC*.12))+'v'+(y-8)+'H2Z '+disk,guide:'',labels:[{x:2+brimC/2,y:y-8,text:'Copa'},{x:center,y:y+center+1,text:'Tapa'}]};
  }
  return null;
}
