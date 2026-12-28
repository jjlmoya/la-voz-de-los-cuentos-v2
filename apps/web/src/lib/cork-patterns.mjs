export const corkPatterns = {
  crown: {
    name: 'Corona',
    heightRatio: 0.3,
    steps: [
      'Recorta la corona siguiendo los picos y la base.',
      'Rodea la parte alta del corcho con el fieltro. Marca dónde se superponen los extremos.',
      'Pide a una persona adulta que cosa los extremos entre sí. Si queda ajustada, deslízala suavemente sobre el corcho.',
    ],
  },
  skirt: {
    name: 'Falda',
    heightRatio: 0.5,
    steps: [
      'Recorta el trapecio y coloca el borde corto alrededor de la cintura del corcho.',
      'Marca la zona donde se juntan los extremos. La parte ancha queda abajo.',
      'Pide ayuda para coser los extremos o sujetarlos con velcro cosido al fieltro.',
    ],
  },
  pinafore: {
    name: 'Peto con falda',
    heightRatio: 0.85,
    steps: [
      'Recorta el cuerpo del peto y la falda en una sola pieza. Coloca el saliente pequeño delante del corcho.',
      'Rodea la cintura con la parte ancha y cose los extremos por detrás con ayuda adulta.',
      'Mide con papel dos tirantes desde el peto, por encima del corcho, hasta la espalda. Recorta dos tiras de fieltro y pide ayuda para coserlas.',
    ],
  },
  cape: {
    name: 'Capa',
    heightRatio: 0.75,
    steps: [
      'Recorta el trapecio y coloca el borde corto alrededor de la parte alta del corcho.',
      'Deja que el borde ancho caiga hacia abajo. Ajusta la abertura en la parte delantera.',
      'Pide ayuda para coser una pequeña pestaña de fieltro entre los extremos superiores si la necesitas. Evita cordones largos.',
    ],
  },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const rounded = value => Math.round(value * 10) / 10;

export function makeCorkPattern(kind, measurements) {
  kind = Object.hasOwn(corkPatterns, kind) ? kind : 'crown';
  const pattern = corkPatterns[kind];
  const circumference = clamp(Number(measurements.circumference) || 75, 20, 400);
  const bodyHeight = clamp(Number(measurements.bodyHeight) || 45, 10, 250);
  const overlap = rounded(Math.min(8, circumference * 0.12));
  const suggestedHeight = Math.round(bodyHeight * pattern.heightRatio);
  const height = rounded(clamp(Number(measurements.height) || suggestedHeight, 5, bodyHeight));
  const top = rounded(circumference + overlap);
  const bottom = rounded(kind === 'crown' ? top : circumference * (kind === 'skirt' ? 1.35 : kind === 'pinafore' ? 1.08 : 1.6) + overlap);
  const pad = 2;
  const width = rounded(bottom + pad * 2);
  const canvasHeight = rounded(height + pad * 2);
  let points;
  let guide = '';
  let decoration = '';
  if (kind === 'crown') {
    // Repeat the first part of the crown in the overlap so the peaks meet at the seam.
    const halfTooth = circumference / 10;
    const edgeY = x => {
      const phase = (x / halfTooth) % 2;
      const rise = phase <= 1 ? phase : 2 - phase;
      return pad + height * .48 * (1 - rise);
    };
    points = [[pad, edgeY(0)]];
    for (let i = 1; i * halfTooth < top - .001; i++) {
      const x = i * halfTooth;
      points.push([pad + x, edgeY(x)]);
    }
    points.push([pad + top, edgeY(top)]);
    points.push([pad + top, pad + height], [pad, pad + height]);
    const seams = [overlap / 2, circumference + overlap / 2];
    guide = seams.map(x => 'M' + rounded(pad + x) + ' ' + rounded(edgeY(x) + .5) +
      'V' + rounded(pad + height - .5)).join(' ');
    // The front lies opposite the back seam. The diamond is painted and the lower line is stitched.
    const center = pad + circumference / 2 + overlap / 2;
    const jewelY = pad + height * .73;
    const radius = Math.min(circumference * .06, height * .16);
    const n = rounded;
    decoration = 'M' + n(center) + ' ' + n(jewelY - radius) +
      'L' + n(center + radius) + ' ' + n(jewelY) +
      'L' + n(center) + ' ' + n(jewelY + radius) +
      'L' + n(center - radius) + ' ' + n(jewelY) + 'Z';
    if (height >= 10 && circumference >= 35) {
      decoration += ' M' + n(pad + overlap + 2) + ' ' + n(pad + height * .95) +
        'H' + n(pad + circumference - 2);
    }
  } else if (kind === 'pinafore') {
    const inset = (bottom - top) / 2;
    const center = pad + bottom / 2;
    const waist = pad + height * 0.38;
    points = [
      [center - top * 0.18, pad], [center + top * 0.18, pad],
      [center + top * 0.22, waist], [pad + inset + top, waist],
      [pad + bottom, pad + height], [pad, pad + height],
      [pad + inset, waist], [center - top * 0.22, waist],
    ];
  } else {
    const inset = (bottom - top) / 2;
    points = [[pad + inset, pad], [pad + inset + top, pad], [pad + bottom, pad + height], [pad, pad + height]];
  }
  const path = points.map(([x, y], i) => `${i ? 'L' : 'M'}${rounded(x)} ${rounded(y)}`).join(' ') + ' Z';
  return { kind, circumference, bodyHeight, overlap, height, top, bottom, width, canvasHeight, path, guide, decoration };
}

export const printTile = { width: 180, height: 220, overlap: 8 };

export function patternTiles(pattern) {
  const { width, height, overlap } = printTile;
  const stepX = width - overlap;
  const stepY = height - overlap;
  const columns = Math.max(1, Math.ceil((pattern.width - overlap) / stepX));
  const rows = Math.max(1, Math.ceil((pattern.canvasHeight - overlap) / stepY));
  return Array.from({ length: rows * columns }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    return { x: column * stepX, y: row * stepY, column, row, columns, rows, index: index + 1 };
  });
}

// Approximate starting sizes. The user checks these against the actual cork.
export function craftSuggestions(circumference, bodyHeight) {
  const diameter = circumference / Math.PI;
  const mm = value => Math.max(1, Math.round(value));
  return {
    arm: mm(bodyHeight * 0.35),
    leg: mm(bodyHeight * 0.3),
    hand: mm(diameter * 0.35),
    foot: mm(diameter * 0.55),
    faceBand: mm(circumference + Math.min(8, circumference * 0.12)),
    baseWidth: mm(diameter * 2.5),
    baseDepth: mm(diameter * 2),
  };
}

export function crownMaterialList(values) {
  const pattern = makeCorkPattern('crown', { circumference:values.circumference, bodyHeight:values.bodyHeight, height:values.crownHeight });
  const width = Math.ceil((pattern.width + 10) / 10);
  const height = Math.ceil((pattern.canvasHeight + 10) / 10);
  const sheets = patternTiles(pattern).length;
  const thread = Math.ceil((pattern.circumference * 2 + pattern.height * 6 + 200) / 100) * 10;
  return [
    ['felt', '1 retal de fieltro amarillo dorado de al menos ' + width + ' × ' + height + ' cm'],
    ['paper', sheets + (sheets === 1 ? ' hoja A4' : ' hojas A4') + ' para imprimir, 1 lápiz y 1 regla'],
    ['pen', '1 rotulador textil rojo no tóxico para la piedra central'],
    ['thread', '1 aguja y ' + thread + ' cm de hilo dorado'],
    ['scissors', '1 tijera para cortar con ayuda adulta'],
  ];
}
