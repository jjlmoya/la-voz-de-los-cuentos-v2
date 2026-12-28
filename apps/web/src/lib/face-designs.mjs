export const faceShapes = {
  round: { label:'Redondos', star:false, gloss:false },
  star: { label:'Estrellas', star:true, gloss:false },
  mate: { label:'Redondos mate', star:false, gloss:false },
  'mate-star': { label:'Estrellas mate', star:true, gloss:false },
  esmalte: { label:'Estrellas esmaltadas', star:true, gloss:true },
};
export const faceTones = {
  natural: { label:'Marrón', ink:'#68432f' },
  azul: { label:'Azul', ink:'#345d9b' },
  verde: { label:'Verde', ink:'#39744b' },
  rojo: { label:'Rojo', ink:'#a4473d' },
};
export const faceExpressions = {
  alegre: { label:'Alegre', instruction:'Dibuja una curva hacia arriba para la sonrisa.' },
  sorpresa: { label:'Sorpresa', instruction:'Dibuja una pequeña boca ovalada y abre un poco más los ojos.' },
  dormida: { label:'Dormida', instruction:'Dibuja dos curvas suaves para los ojos cerrados y una boca pequeña.' },
};
export function normalizeFaceDesign(value) {
  return {
    shape: Object.hasOwn(faceShapes, value?.shape) ? value.shape : 'round',
    tone: Object.hasOwn(faceTones, value?.tone) ? value.tone : 'natural',
    expression: Object.hasOwn(faceExpressions, value?.expression) ? value.expression : 'alegre',
  };
}
export function faceEyePath(cx, cy, rx, ry, shape) {
  const n = value => +value.toFixed(3);
  if (faceShapes[shape]?.star) {
    return Array.from({length:10}, (_,i) => {
      const angle = -Math.PI/2 + i*Math.PI/5, radius = i%2 ? .46 : 1;
      return (i ? 'L' : 'M') + n(cx + Math.cos(angle)*rx*radius) + ' ' + n(cy + Math.sin(angle)*ry*radius);
    }).join(' ') + 'Z';
  }
  return 'M'+n(cx-rx)+' '+n(cy)+'a'+n(rx)+' '+n(ry)+' 0 1 0 '+n(rx*2)+' 0a'+n(rx)+' '+n(ry)+' 0 1 0 '+n(-rx*2)+' 0Z';
}
export function facePaintGeometry(width, height, design) {
  const d=normalizeFaceDesign(design), w=width, h=height;
  const cx=2+w/2, cy=2+h*.36, dx=w*.22;
  const rx=Math.min(w*.085,h*.14), ry=Math.min(w*.105,h*.17);
  let eyes;
  let highlights='';
  if (d.expression === 'dormida') {
    eyes=[cx-dx,cx+dx].map(x=>'M'+(x-rx)+' '+cy+'q'+rx+' '+ry+' '+(2*rx)+' 0').join(' ');
  } else {
    const eyeHeight=ry*(d.expression === 'sorpresa' ? 1.2 : 1);
    eyes=[cx-dx,cx+dx].map(x=>faceEyePath(x,cy,rx,eyeHeight,d.shape)).join(' ');
    if (faceShapes[d.shape].gloss) {
      highlights = [cx-dx,cx+dx].map(x=>' M'+(x-rx*.35)+' '+(cy-ry*.25)+'l'+(rx*.4)+' '+(-ry*.25)).join('');
    }
  }
  const my=2+h*.72, mx=Math.min(w*.16,h*.18);
  const mouth=d.expression === 'sorpresa'
    ? faceEyePath(cx,my,mx*.43,h*.12,'round')
    : 'M'+(cx-mx)+' '+my+'q'+mx+' '+(h*(d.expression === 'dormida' ? .06 : .23))+' '+(2*mx)+' 0';
  return {eyes, mouth, highlights, cheeks:[{x:cx-w*.36,y:2+h*.62},{x:cx+w*.36,y:2+h*.62}], cheekRadius:Math.min(w*.06,h*.08), eyeSpacing:2*dx};
}
export function faceDrawingGuide(width, height, design) {
  const {eyes,mouth,highlights}=facePaintGeometry(width,height,design);
  return eyes+' '+mouth+highlights;
}
export function faceDesignFromQuery(search, fallback) {
  const params=new URLSearchParams(search), base=normalizeFaceDesign(fallback);
  return normalizeFaceDesign({
    shape:params.get('ojos') ?? base.shape,
    tone:params.get('color') ?? base.tone,
    expression:params.get('expresion') ?? base.expression,
  });
}
