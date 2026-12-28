const round = value => Math.round(value * 10) / 10;
const fmt = value => Math.round(value * 100) / 100;

// The paper follows the sides and back at waist level, leaving the face free.
export function suggestedStrapLength(circumference, bodyHeight, garmentHeight) {
  const rise = Math.max(0, bodyHeight - garmentHeight) * .28;
  return Math.round(2 * Math.hypot(circumference * .22, rise) + circumference * .44 + 6);
}

// Develop the skirt as an annular sector. The upper arc fits the waist
// and the lower arc is longer to leave room for the flare at the back.
export function pinaforeWrapGeometry(values) {
  const waist = Math.min(700, Math.max(20, Number(values.pieceWidth) || 75));
  const height = Math.min(250, Math.max(16, Number(values.garmentHeight) || 32));
  const overlap = Math.min(8, waist * .12);
  const flare = Math.min(waist * .5, height * Math.PI * 1.7);
  const angle = flare / height, inner = (waist + overlap) / angle, outer = inner + height;
  const half = angle / 2, extent = outer * Math.sin(Math.min(half, Math.PI/2));
  const minY = Math.min(inner*Math.cos(half), outer*Math.cos(half));
  const point = (r,t) => [fmt(extent+r*Math.sin(t)),fmt(r*Math.cos(t)-minY)];
  const pair = (r,t) => point(r,t).join(' ');
  const large = angle > Math.PI ? 1 : 0;
  const arc = (r,from,to,sweep) => 'M'+pair(r,from)+'A'+fmt(r)+' '+fmt(r)+' 0 '+large+' '+sweep+' '+pair(r,to);
  const path = arc(inner,-half,half,0)+'L'+pair(outer,half)+'A'+fmt(outer)+' '+fmt(outer)+' 0 '+large+' 1 '+pair(outer,-half)+'Z';
  const inset = Math.min(2,height*.09), trim = Math.min(.04,half*.1);
  const stitching = arc(inner+inset,-half+trim,half-trim,0)+' '+arc(outer-inset,-half+trim,half-trim,0);
  return {width:fmt(2*extent),height:fmt(outer-minY),path,stitching,center:extent,
    waistY:inner-minY,overlap,heightOnCork:height,top:2*inner*Math.sin(half),
    topLength:waist+overlap,hemLength:waist+overlap+flare};
}

export function pinaforeParts(values) {
  const wrap = pinaforeWrapGeometry(values);
  const pocketW = round(Math.max(6, Math.min(Number(values.pieceWidth)*.27, 55)));
  const pocketH = round(Math.max(5, Math.min(wrap.heightOnCork*.43, pocketW*.9)));
  const strapW = round(Math.min(20, Math.max(2, Number(values.strapWidth) || Number(values.pieceWidth)*.055)));
  const strapH = round(Math.min(700, Math.max(8, Number(values.strapLength) || Number(values.pieceWidth)+6)));
  const pocketPath = 'M0 0H'+pocketW+'V'+round(pocketH*.65)+'Q'+pocketW+' '+pocketH+' '+round(pocketW/2)+' '+pocketH+
    'Q0 '+pocketH+' 0 '+round(pocketH*.65)+'Z';
  const pocketX = fmt(wrap.center - pocketW/2), pocketY = fmt(wrap.waistY + wrap.heightOnCork*.27);
  const pocketGuide = translatePinaforePath(pocketPath, pocketX, pocketY);
  return [
    {key:'body',letter:'A',name:'Falda',width:wrap.width,height:wrap.height,path:wrap.path,
      guide:pocketGuide+' '+wrap.stitching},
    {key:'pocket',letter:'B',name:'Bolsillo',width:pocketW,height:pocketH,path:pocketPath,guide:''},
    {key:'strap',letter:'C',name:'Tira',width:strapW,height:strapH,
      path:'M0 0H'+strapW+'V'+strapH+'H0Z',guide:'M0 3H'+strapW+' M0 '+round(strapH-3)+'H'+strapW},
  ];
}

export function pinaforePlacement(values, bodyHeight) {
  const height = pinaforeWrapGeometry(values).heightOnCork;
  const hem = Math.min(3, bodyHeight * .06, Math.max(0, bodyHeight-height));
  const front = round(height+hem);
  return {front, back:front, fits:front <= bodyHeight};
}

export function pinaforePattern(values) {
  const [body,pocket,strap] = pinaforeParts(values);
  const gap = 8, row = body.height + gap, strapX = pocket.width + gap + 2;
  const placed = [[body,2,2],[pocket,2,round(row+2)],[strap,round(strapX),round(row+2)]];
  const paths = [], guides = [], labels = [];
  for (const [part,x,y] of placed) {
    paths.push(translatePinaforePath(part.path,x,y));
    if (part.guide) guides.push(translatePinaforePath(part.guide,x,y));
    labels.push({x:round(x+part.width/2),y:round(y+part.height/2+1),text:part.letter});
  }
  return {kind:'pinafore',width:round(Math.max(body.width,pocket.width+gap+strap.width)+4),
    canvasHeight:round(row+Math.max(pocket.height,strap.height)+4),path:paths.join(' '),guide:guides.join(' '),labels};
}

// All pattern commands use absolute coordinates.
function translatePinaforePath(path, dx, dy) {
  return path.replace(/([MHVLQAZ])([^MHVLQAZ]*)/g, (_,command,args) => {
    if (command === 'Z') return 'Z ';
    const numbers=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return command+numbers.map((n,i)=>fmt(n+(command==='A' ? (i===5?dx:i===6?dy:0) : command==='H'?dx:command==='V'?dy:i%2?dy:dx))).join(' ')+' ';
  });
}

export function maxPinaforeStrapWidth(values) {
  return Math.min(20, Math.max(2, Math.floor(Number(values.pieceWidth)*.08*10)/10));
}
export function pinaforeFit(values) {
  const [, ,strap] = pinaforeParts(values), max = maxPinaforeStrapWidth(values);
  return strap.width > max ? ['Reduce el ancho de la tira a '+max+' mm.'] : [];
}
