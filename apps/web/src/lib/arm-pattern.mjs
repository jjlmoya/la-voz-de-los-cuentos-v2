const round = n => Math.round(n * 100) / 100;
const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || min));
export function armBandLength(circumference) {
  const c = clamp(circumference, 20, 400);
  return Math.round((c + Math.min(8, c * .12)) * 10) / 10;
}

// Coordinates are in millimetres. Mirroring keeps both hands exactly the same size.
export function handOutline(width, height, x = 0, y = 0, mirrored = false) {
  const w = clamp(width, 5, 700), h = clamp(height, 5, 300);
  const p = (a, b) => round(x + (mirrored ? 1 - a : a) * w) + ' ' + round(y + b * h);
  return 'M'+p(.24,1)+' L'+p(.19,.78)+' C'+p(.03,.61)+' '+p(0,.43)+' '+p(.10,.39)+
    ' C'+p(.19,.35)+' '+p(.24,.48)+' '+p(.30,.53)+' L'+p(.30,.25)+
    ' C'+p(.30,0)+' '+p(.93,0)+' '+p(.94,.27)+' L'+p(.94,.67)+
    ' Q'+p(.93,.83)+' '+p(.80,1)+' Z';
}

export function armBandMarks(width, circumference) {
  const w = clamp(width, 5, 700);
  const c = clamp(circumference || w / 1.12, 5, 700);
  // The seam is at the back. The two sides lie a quarter-turn from the front.
  return [round(c / 4), round(c * 3 / 4)].filter(x => x < w);
}

export function makeArmPattern(values) {
  const w = clamp(values.handWidth, 5, 700), h = clamp(values.handHeight, 5, 300);
  const bw = clamp(values.bandWidth, 5, 700), bh = clamp(values.bandHeight, 5, 300);
  const gap = 8, bx = 2, by = round(h + gap + 2), secondX = round(w + gap + 2);
  const circumference = values.armBandCircumference ?? values.circumference;
  const marks = armBandMarks(bw, circumference);
  const band = 'M'+bx+' '+by+'H'+round(bx+bw)+'V'+round(by+bh)+'H'+bx+'Z';
  const ticks = marks.map(x => 'M'+round(bx+x)+' '+by+'v'+bh).join(' ');
  return {
    kind:'arms', width:round(Math.max(2*w+gap,bw)+4), canvasHeight:round(h+gap+bh+4),
    path:[handOutline(w,h,2,2),handOutline(w,h,secondX,2,true),band].join(' '),
    guide:[ticks, ...(Number.isFinite(circumference) && bw > circumference ? ['M'+round(bx+circumference)+' '+by+'v'+bh] : []), 'M'+round(2+w*.32)+' '+round(2+h-3)+'H'+round(2+w*.76),
      'M'+round(secondX+w*.24)+' '+round(2+h-3)+'H'+round(secondX+w*.68)].join(' '),
    labels:[{x:round(2+w/2),y:round(2+h*.36),text:'A'},{x:round(secondX+w/2),y:round(2+h*.36),text:'B'},
      {x:round(bx+bw/2),y:round(by+bh*.7),text:'C'}],
  };
}

export function armFit(values) {
  const errors = [];
  if (values.handWidth < 7 || values.handHeight < 10)
    errors.push('Para sujetar el cordón de 2 mm, usa manos de al menos 7 × 10 mm.');
  if (values.bandHeight < 6) errors.push('La banda necesita al menos 6 mm de alto para coser el cordón.');
  if (Number.isFinite(values.bodyHeight) && values.bandHeight > values.bodyHeight - 2)
    errors.push('La banda debe dejar 1 mm libre arriba y abajo del corcho.');
  if (values.bandWidth < (values.armBandCircumference ?? values.circumference) + 2)
    errors.push('Añade al menos 2 mm al contorno del corcho para cerrar la banda.');
  return errors;
}
