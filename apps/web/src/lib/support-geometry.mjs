const round = value => Math.round(value * 10) / 10;

export function collarLength(circumference) {
  const c = Math.max(20, Math.min(400, Number(circumference) || 75));
  return round(c + Math.min(8, c * .12));
}

export function braceDimensions(collarHeight) {
  const height = round(Math.max(5, Math.min(20, (Number(collarHeight) || 16) - 8)));
  return { height, width: round(height * 1.5) };
}

// The front is at the bottom of the printed oval. Both braces point towards the back.
export function supportPlacement({baseWidth, baseDepth, baseCircumference, collarHeight}) {
  const radius = baseCircumference / (2 * Math.PI);
  const brace = braceDimensions(collarHeight);
  const cx = 2 + baseWidth / 2, cy = 2 + baseDepth / 2;
  const offset = radius * .35;
  const start = Math.sqrt(radius * radius - offset * offset);
  return {
    cx, cy, radius, brace,
    braces:[-1,1].map(side => ({
      x:cx + side * offset, startY:cy - start, endY:cy - start - brace.width,
    })),
  };
}

function minimumPlatformDepth(width, circumference, collarHeight) {
  const radius = circumference / (2 * Math.PI);
  const brace = braceDimensions(collarHeight);
  const offset = radius * .35;
  // Keep the brace feet and the collar at least 2 mm inside the oval.
  const innerRadius = Math.max(radius, width / 2 - 2);
  const rear = Math.sqrt(radius * radius - offset * offset) + brace.width;
  const depth = 4 + 2 * rear / Math.sqrt(1 - (offset / innerRadius) ** 2);
  return Math.ceil(Math.max(circumference / Math.PI + 4, depth));
}

export function supportPlatformPattern(values) {
  const w = Math.min(700, Math.max(5, Number(values.baseWidth) || 5));
  const h = Math.min(300, Math.max(5, Number(values.baseDepth) || 5));
  const {cx, cy, radius:r, braces} = supportPlacement({...values, baseWidth:w, baseDepth:h});
  const path = `M2 ${cy} A${w/2} ${h/2} 0 1 0 ${w+2} ${cy} A${w/2} ${h/2} 0 1 0 2 ${cy} Z`;
  const guide = [
    `M${cx-r} ${cy} A${r} ${r} 0 1 0 ${cx+r} ${cy} A${r} ${r} 0 1 0 ${cx-r} ${cy} Z`,
    ...braces.map(b => `M${b.x} ${b.startY} V${b.endY}`),
  ].join(' ');
  return {kind:'support-platform', width:+(w+4).toFixed(2), canvasHeight:+(h+4).toFixed(2), path, guide};
}

// The measured perimeter is converted to a circular footprint for a conservative fit check.
export function supportFit({ baseWidth, baseDepth, baseCircumference, collarHeight, bodyHeight }) {
  const diameter = baseCircumference / Math.PI;
  const brace = braceDimensions(collarHeight);
  const minWidth = Math.ceil(diameter + 4);
  const minDepth = Math.max(Math.ceil(diameter + 2 * (brace.width + 2)),
    minimumPlatformDepth(Math.max(minWidth, baseWidth), baseCircumference, collarHeight));
  const errors = [];
  if (baseWidth < minWidth) errors.push('Amplía el ancho de la base a ' + minWidth + ' mm como mínimo.');
  if (baseDepth < minDepth) errors.push('Amplía el fondo a ' + minDepth + ' mm para dejar sitio a los refuerzos.');
  const warnings = [];
  if (baseWidth < bodyHeight * .8 || baseDepth < bodyHeight * .7) {
    warnings.push('El corcho es alto respecto a la plataforma. Amplíala y comprueba la estabilidad con un toque suave.');
  }
  return { diameter, brace, minWidth, minDepth, errors, warnings };
}

export function supportSuggestions(circumference, bodyHeight) {
  const diameter = circumference / Math.PI;
  const collarHeight = Math.max(16, Math.min(40, Math.round(bodyHeight * .3) + 3));
  const brace = braceDimensions(collarHeight);
  const baseWidth = Math.max(Math.ceil(diameter + 4), Math.round(diameter * 2.5), Math.ceil(bodyHeight * .8));
  return {
    baseCircumference: circumference,
    baseWidth,
    baseDepth: Math.max(Math.ceil(diameter + 2 * (brace.width + 2)), minimumPlatformDepth(baseWidth, circumference, collarHeight), Math.round(diameter * 2), Math.ceil(bodyHeight * .7)),
    collarWidth: collarLength(circumference), collarHeight,
  };
}
