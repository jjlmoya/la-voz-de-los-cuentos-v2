const round = value => Math.round(value * 10) / 10;

export function collarLength(circumference) {
  const c = Math.max(20, Math.min(400, Number(circumference) || 75));
  return round(c + Math.min(8, c * .12));
}

export function braceDimensions(collarHeight) {
  const height = round(Math.max(5, Math.min(20, (Number(collarHeight) || 16) - 8)));
  return { height, width: round(height * 1.5) };
}

// The measured perimeter is converted to a circular footprint for a conservative fit check.
export function supportFit({ baseWidth, baseDepth, baseCircumference, collarHeight, bodyHeight }) {
  const diameter = baseCircumference / Math.PI;
  const brace = braceDimensions(collarHeight);
  const minWidth = Math.ceil(diameter + 4);
  const minDepth = Math.ceil(diameter + 2 * (brace.width + 2));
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
  return {
    baseCircumference: circumference,
    baseWidth: Math.max(Math.ceil(diameter + 4), Math.round(diameter * 2.5), Math.ceil(bodyHeight * .8)),
    baseDepth: Math.max(Math.ceil(diameter + 2 * (brace.width + 2)), Math.round(diameter * 2), Math.ceil(bodyHeight * .7)),
    collarWidth: collarLength(circumference), collarHeight,
  };
}
