const round = value => Math.round(value * 10) / 10;
const rect = (w, h) => 'M0 0H'+w+'V'+h+'H0Z';

// Each part uses its own millimetre coordinates. The sheet layout is shared with the illustrations.
// A starting estimate for a flat-topped cylindrical cork. Always check with paper.
export function suggestedStrapLength(circumference, bodyHeight, garmentHeight) {
  const bibTop = Math.min(bodyHeight, garmentHeight);
  const waistTop = bibTop * .47;
  return Math.round(Math.max(8, circumference / Math.PI + Math.max(0, bodyHeight - bibTop) + Math.max(0, bodyHeight - waistTop) + 6));
}

export function pinaforeParts(values) {
  const waist = Math.min(700, Math.max(20, Number(values.pieceWidth) || 75));
  const height = Math.min(250, Math.max(16, Number(values.garmentHeight) || 32));
  const overlap = round(Math.min(8, waist * .12));
  const bodyW = round(waist + overlap), bodyH = round(height * .47);
  const bibW = round(Math.max(6, waist * .29)), bibH = round(height - bodyH + 3);
  const pocketW = round(bibW * .64), pocketH = round(Math.min(bibH * .52, bibW * .7));
  const strapW = round(Math.min(20, Math.max(2, Number(values.strapWidth) || waist * .055)));
  const strapH = round(Math.min(700, Math.max(8, Number(values.strapLength) || waist / Math.PI + 6)));
  const front = waist / 2, notch = Math.min(waist * .2, bodyW * .2), notchH = bodyH * .3;
  const bodyPath = 'M0 0H'+bodyW+'V'+bodyH+'H'+round(front+notch/2)+'L'+round(front)+' '+round(bodyH-notchH)+
    'L'+round(front-notch/2)+' '+bodyH+'H0Z';
  const bodyGuide = 'M'+waist+' 0V'+bodyH+' M'+round(front-bibW/2)+' 0V3 M'+round(front+bibW/2)+' 0V3';
  const bibPath = 'M'+round(bibW*.06)+' 0H'+round(bibW*.94)+'L'+bibW+' '+bibH+'H0Z';
  const pocketPath = 'M0 0H'+pocketW+'V'+round(pocketH*.65)+'Q'+pocketW+' '+pocketH+' '+round(pocketW/2)+' '+pocketH+
    'Q0 '+pocketH+' 0 '+round(pocketH*.65)+'Z';
  return [
    {key:'body', letter:'A', name:'Cuerpo', width:bodyW, height:bodyH, path:bodyPath, guide:bodyGuide},
    {key:'bib', letter:'B', name:'Peto', width:bibW, height:bibH, path:bibPath, guide:'M0 '+round(bibH-3)+'H'+bibW},
    {key:'pocket', letter:'C', name:'Bolsillo', width:pocketW, height:pocketH, path:pocketPath, guide:''},
    {key:'strap', letter:'D', name:'Tirante', width:strapW, height:strapH, path:rect(strapW,strapH), guide:'M0 3H'+strapW+' M0 '+round(strapH-3)+'H'+strapW},
  ];
}

// Heights are measured from the bottom of the cork, with a small hem clearance.
export function pinaforePlacement(values, bodyHeight) {
  const [body,bib] = pinaforeParts(values);
  const round = n => Math.round(n * 10) / 10;
  const garmentHeight = body.height + bib.height - 3;
  const hem = Math.min(3, bodyHeight * .06, Math.max(0, bodyHeight - garmentHeight));
  const front = round(garmentHeight + hem);
  const back = round(body.height + hem);
  return {front, back, fits:front <= bodyHeight && back < front};
}

export function pinaforePattern(values) {
  const [body,bib,pocket,strap] = pinaforeParts(values);
  const gap = 8, row = body.height + gap, strapsY = row + Math.max(bib.height,pocket.height) + gap;
  const placed = [
    [body,2,2], [bib,2,round(row+2)], [pocket,round(bib.width+gap+2),round(row+2)],
    [strap,2,round(strapsY+2)], [strap,round(strap.width+gap+2),round(strapsY+2)],
  ];
  const paths = [], guides = [], labels = [];
  for (const [part,x,y] of placed) {
    paths.push(translatePinaforePath(part.path,x,y));
    if (part.guide) guides.push(translatePinaforePath(part.guide,x,y));
    labels.push({x:round(x+part.width/2),y:round(y+part.height/2+1),text:part.letter});
  }
  return {
    kind:'pinafore', width:round(Math.max(body.width,bib.width+gap+pocket.width,2*strap.width+gap)+4),
    canvasHeight:round(strapsY+strap.height+4), path:paths.join(' '), guide:guides.join(' '), labels,
  };
}

// The paths above use absolute M, H, V, L and Q commands, with a relative-free close.
function translatePinaforePath(path, dx, dy) {
  return path.replace(/([MHVLQZ])([^MHVLQZ]*)/g, (_, command, args) => {
    if (command === 'Z') return 'Z ';
    const numbers = args.trim().split(/\s+/).filter(Boolean).map(Number);
    const shifted = numbers.map((n,i) => round(n + (command === 'H' ? dx : command === 'V' ? dy : i % 2 ? dy : dx)));
    return command + shifted.join(' ') + ' ';
  });
}

export function pinaforeFit(values) {
  const [,,,strap] = pinaforeParts(values);
  const max = maxPinaforeStrapWidth(values);
  return strap.width > max
    ? ['Reduce el ancho de los tirantes a ' + max + ' mm o amplía la cintura del patrón.']
    : [];
}

// Round down so the largest selectable width always fits the bib.
export function maxPinaforeStrapWidth(values) {
  const [,bib] = pinaforeParts(values);
  return Math.min(20, Math.floor(bib.width * .4 * 10) / 10);
}
