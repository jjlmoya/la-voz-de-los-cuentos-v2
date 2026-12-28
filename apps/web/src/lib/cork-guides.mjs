import { makeCorkPattern, craftSuggestions } from './cork-patterns.mjs';
import { detailSizes, makeDetailPattern } from './cork-details.mjs';
import { wearableRecipes } from './workshop-wearables.mjs';
import { makeWearablePattern } from './wearable-patterns.mjs';
import { supportSuggestions, supportPlatformPattern } from './support-geometry.mjs';
import { makeArmPattern } from './arm-pattern.mjs';

export const workshopGuides = [
  {
    id: 'crown', digital: '/armario/corona-bordado.webp', categoryId: 'ropa', slug: 'corona', template: 'crown', art: 'crown', fieldSet: 'crown', measureSet: 'crown', number: '01', category: 'Ropa', title: 'Corona de fieltro',
    description: 'Una corona que rodea la parte alta del corcho y se cierra con una costura lateral.',
    materials: [['felt','1 retal de fieltro amarillo dorado'],['paper','Papel A4, lápiz y regla'],['pen','1 rotulador textil rojo no tóxico'],['thread','1 aguja e hilo dorado'],['scissors','1 tijera']],
    steps: [
      ['measure', 'Mide la parte alta', 'Rodea el corcho con una tira de papel. Marca el punto donde se juntan los extremos y mide la tira con una regla.'],
      ['prepare', 'Pasa el patrón al fieltro', 'Ajusta el alto e imprime al 100 %. Comprueba la línea de 20 mm. Calca el borde sobre el fieltro dorado. Copia las rayas de costura, el rombo y la línea inferior.'],
      ['cut', 'Recorta la corona', 'Corta por la línea exterior, siguiendo cada pico y cada valle. Conserva los dos extremos completos para el solape.'],
      ['decorate', 'Pinta la piedra y borda el borde', 'Prueba el rotulador rojo en un retal. Rellena el rombo sin salir de la marca. Si hay línea inferior, una persona adulta la borda con puntadas cortas de hilo dorado. Deja secar según el envase.'],
      ['sew', 'Cose el solape', 'Prueba la tira alrededor del corcho. Retírala y superpón los extremos hasta que coincidan las dos rayas. Una persona adulta cose ambas capas con varias puntadas.'],
      ['assemble', 'Coloca la corona', 'Desliza la corona desde arriba. El borde plano queda abajo y la costura detrás. Comprueba que se sostiene sin apretar el corcho.'],
    ],
    print: 'Imprimir patrón de corona',
  },
  {
    id: 'face', categoryId: 'caras', slug: 'cara-pintada', template: 'face', art: 'face', fieldSet: 'face', measureSet: 'face', number: '02', category: 'Cara', title: 'Cara pintada en el corcho',
    description: 'Ojos, boca y mejillas dibujados directamente sobre la superficie del corcho.',
    materials: [['cork','Corcho limpio'],['pencil','Lápiz de grafito'],['paint','Pintura acrílica al agua'],['brush','Pincel fino']],
    steps: [
      ['measure', 'Elige la zona de la cara', 'Limpia el polvo con un paño seco. Usa pintura infantil no tóxica apta para manualidades. Elige el frente más liso. Deja espacio arriba para la ropa o el sombrero. Las medidas indican una zona frontal aproximada.'],
      ['prepare', 'Marca con lápiz suave', 'Prueba primero en la parte de atrás. Marca dos puntos guía a la misma altura. Traza alrededor la forma elegida y dibuja la boca. La guía de proporciones te ayuda a colocar los rasgos.'],
      ['cut', 'Pinta los ojos y la boca', 'Con un pincel fino y poca pintura, repasa los puntos y la curva. Da una capa fina. Si el corcho absorbe la pintura, espera a que se seque y añade otra capa.'],
      ['assemble', 'Añade detalles y deja secar', 'Añade dos mejillas con pequeños toques de color. Deja secar según las indicaciones de la pintura. Practica otras expresiones en papel antes de pintarlas en otro corcho.'],
    ],
    print: 'Imprimir guía de proporciones',
  },
  {
    id: 'base', categoryId: 'bases', slug: 'base-de-carton', template: 'base', art: 'base', fieldSet: 'base', measureSet: 'base', number: '03', category: 'Soporte', title: 'Soporte rígido de cartón',
    description: 'Una plataforma doble con un aro ajustado y dos refuerzos de cartón que sujetan el corcho.',
    materials: [['card','Cartón rígido'],['paper','Papel y regla'],['scissors','Tijeras'],['tape','Cinta de papel']],
    steps: [
      ['measure', 'Mide el corcho y la base', 'Rodea la parte inferior con papel y mide su contorno. Escríbelo en la ficha. La plataforma debe sobresalir por todos los lados y dejar espacio detrás para los refuerzos.'],
      ['prepare', 'Traza dos plataformas', 'Imprime el óvalo al 100 % y comprueba la línea de 20 mm. Calca dos óvalos iguales sobre cartón rígido. Una persona adulta ayuda a cortar el cartón.'],
      ['cut', 'Une las capas', 'Recorta los dos óvalos. Pégalos con cinta de papel alrededor de todo el borde. Comprueba que la plataforma queda plana.'],
      ['join', 'Forma el aro y los refuerzos', 'Imprime el aro y los dos refuerzos. Recorta la tira en cartón flexible y corta las ranuras hasta la línea discontinua. Dobla las pestañas de 8 mm hacia fuera y fíjalas a la plataforma con cinta. Fija con cinta un borde de cada triángulo al aro y el otro a la plataforma, por detrás.'],
      ['assemble', 'Coloca y prueba', 'Apoya el corcho dentro del aro. Debe tocar la plataforma y quedar sujeto sin apretar. Prueba con un toque suave. Si se inclina, amplía la base o ajusta el aro y los refuerzos.'],
    ],
    print: 'Imprimir plataforma ovalada',
  },
  {
    id: 'arms', categoryId: 'extremidades', slug: 'brazos-con-manos', template: 'hand', art: 'arms', fieldSet: 'arms', measureSet: 'arms', number: '04', category: 'Extremidad', title: 'Brazos con manos',
    description: 'Dos brazos de cordón con manos de fieltro, unidos a una banda desmontable. Para sostener el muñeco, usa un soporte rígido.',
    materials: [['cord','Cordón de algodón'],['felt','Fieltro fino'],['thread','Hilo y aguja'],['scissors','Tijeras']],
    steps: [
      ['measure', 'Mide y prepara el cordón', 'Usa cordón de algodón de unos 2 mm. Corta dos trozos iguales con la longitud indicada. Los 3 mm de cada extremo quedan dentro de la mano y sobre la banda.'],
      ['prepare', 'Calca las manos y la banda', 'Imprime al 100 % y comprueba la línea de 20 mm. Calca dos veces A y dos veces B en el fieltro. Calca C una vez. Las rayas señalan las uniones.'],
      ['cut', 'Recorta las cinco piezas', 'Corta por las líneas continuas. Conserva juntas las dos A y las dos B. Pasa las marcas de los lados a la banda con un lápiz suave.'],
      ['hand-sew', 'Cose cada mano', 'Pon una punta del cordón entre las dos A, entrando 3 mm por la muñeca. Una persona adulta cose el borde y atraviesa el cordón con varias puntadas. Repite con las dos B.'],
      ['band-sew', 'Sujeta los brazos a la banda', 'Con la banda plana, cose cada extremo libre sobre una marca lateral. Deja 3 mm de cordón sobre el fieltro y da varias puntadas atravesándolo. Las manos quedan hacia fuera.'],
      ['wrap', 'Rodea el corcho', 'Coloca el centro de la banda delante del corcho. Los brazos quedan a los lados. Lleva los extremos hacia atrás y cose el solape con ayuda adulta.'],
      ['assemble', 'Comprueba las uniones', 'Tira muy suavemente de cada mano. Si alguna punta se mueve, refuerza las puntadas. Para mantener el muñeco de pie, añade el soporte rígido de cartón de la sección Bases.'],
    ],
    print: 'Imprimir manos y banda',
  },
  ...wearableRecipes,
];

export function workshopMeasurements(circumference, bodyHeight, crownHeight) {
  const size = craftSuggestions(circumference, bodyHeight);
  const crown = makeCorkPattern('crown', { circumference, bodyHeight, height: crownHeight });
  const details = detailSizes(circumference, bodyHeight);
  return {
    pieceWidth: Math.max(5, circumference), crownWidth: crown.top, crownHeight: crown.height, garmentHeight: Math.max(5, Math.round(bodyHeight * .5)), overlap: crown.overlap,
    faceWidth: details.face.width, faceHeight: details.face.height,
    ...supportSuggestions(circumference, bodyHeight),
    armLength: size.arm, armCutLength: size.arm + 6, handWidth: Math.max(7, details.hand.width), handHeight: Math.max(10, details.hand.height),
    bandWidth: crown.top, bandHeight: 8, armBandCircumference:circumference,
  };
}

export function guidePrintPattern(guide, circumference, bodyHeight, crownHeight) {
  const sizes = detailSizes(circumference, bodyHeight);
  if (guide === 'crown') return makeCorkPattern('crown', { circumference, bodyHeight, height: crownHeight });
  if (guide === 'face') return makeDetailPattern('face', sizes.face.width, sizes.face.height);
  if (guide === 'base') return supportPlatformPattern(supportSuggestions(circumference, bodyHeight));
  return makeArmPattern({ ...workshopMeasurements(circumference, bodyHeight, crownHeight), circumference });
}

export const guideFields = {
  wearable: [['pieceWidth', 'Medida de ajuste', 5, 700], ['garmentHeight', 'Alto de la pieza', 5, 250]],
  crown: [['crownHeight', 'Alto de la corona', 5, 250]],
  garment: [['garmentHeight', 'Alto de la prenda', 5, 250]],
  face: [['faceWidth', 'Ancho frontal', 5, 300], ['faceHeight', 'Alto de la cara', 5, 150]],
  base: [['baseCircumference', 'Contorno inferior del corcho', 20, 400], ['baseWidth', 'Ancho de la base', 5, 700], ['baseDepth', 'Fondo de la base', 5, 300], ['collarHeight', 'Alto del collar con pestañas', 16, 100]],
  arms: [['armLength', 'Largo visible de cada brazo', 5, 300], ['handWidth', 'Ancho de la mano', 5, 700], ['handHeight', 'Alto de la mano', 5, 300], ['bandWidth', 'Largo de la banda', 5, 700], ['bandHeight', 'Alto de la banda', 5, 300], ['armBandCircumference','Contorno a la altura de los brazos',20,400]],
};

export function selectedGuidePattern(template, values, patternKind, faceDesign) {
  if (template === 'wearable') return makeWearablePattern(patternKind, values);
  if (['crown', 'skirt', 'pinafore', 'cape'].includes(template)) {
    return makeCorkPattern(template, {
      circumference: values.circumference, bodyHeight: values.bodyHeight,
      height: template === 'crown' ? values.crownHeight : values.garmentHeight,
    });
  }
  if (template === 'face') return makeDetailPattern('face', values.faceWidth, values.faceHeight, faceDesign);
  if (template === 'base') return supportPlatformPattern(values);
  if (template === 'hand') return makeArmPattern(values);
  throw new Error(`Plantilla desconocida: ${template}`);
}

export const stepMeasures = {
  wearable: [[], [], [], []],
  'hand-accessory': [[['pieceWidth','Ancho'],['garmentHeight','Largo']], [], [], [], [], [], []],
  footwear: [[['pieceWidth','Largo'],['garmentHeight','Alto']], [], [], [], [], [], []],
  'structured-top': [[['pieceWidth','Contorno'],['garmentHeight','Ancho del ala'],['capHeight','Alto de la copa']], [], [], [], [], [], []],
  'structured-feather': [[['pieceWidth','Contorno'],['garmentHeight','Alto'],['featherLength','Largo de la pluma']], [], [], [], [], [], []],
  bow: [[['pieceWidth','Ancho del lazo'],['garmentHeight','Alto del lazo'],['bandLength','Largo de la banda']], [], [], [], [], [], []],
  glasses: [[], [], [], [], [], []],
  brim: [
    [['pieceWidth','Contorno de cabeza'],['garmentHeight','Ancho del ala'],['capHeight','Alto de la copa']],
    [], [], [], [], [], [], [], [],
  ],
  'brim-carlota': [
    [['pieceWidth','Contorno de cabeza'],['garmentHeight','Ancho del ala'],['capHeight','Alto de la copa']],
    [], [], [], [], [], [], [], [], [],
  ],
  cone: [
    [['pieceWidth','Contorno de cabeza'],['garmentHeight','Alto de la copa'],['wizardBrimWidth','Ancho del ala']],
    [], [], [], [], [], [], [],
  ],
  scarf: [
    [['pieceWidth','Contorno del cuello'],['garmentHeight','Ancho de banda'],['scarfTailLength','Largo de extremos']],
    [], [], [], [], [], [], [],
  ],
  shorts: [
    [['pieceWidth','Contorno de cintura'],['garmentHeight','Alto de los calzoncillos']],
    [], [], [], [], [], [], [],
  ],
  vest: [
    [['pieceWidth','Contorno del cuerpo'],['garmentHeight','Alto del chaleco']],
    [], [], [], [], [], [], [],
  ],
  cape: [
    [['pieceWidth','Contorno superior'],['garmentHeight','Largo de la capa'],['capeOverlap','Solape']],
    [], [], [], [['capeTrimLength','Largo del cordón']], [], [],
  ],
  jacket: [
    [['pieceWidth','Contorno del cuerpo'],['garmentHeight','Alto de la chaqueta'],['sleeveLength','Largo desde la sisa']],
    [], [], [], [], [], [],
  ],
  dress: [
    [['pieceWidth','Contorno del cuerpo'],['garmentHeight','Alto del vestido']],
    [], [], [], [], [], [],
  ],
  pinafore: [
    [['pieceWidth','Contorno de cintura'],['strapLength','Largo con solapes']],
    [['garmentHeight','Alto de la prenda'],['strapWidth','Ancho del tirante']],
    [], [], [], [], [['strapLength','Largo del tirante']],
  ],
  crown: [
    [['circumference', 'Contorno']],
    [['crownWidth', 'Ancho con solape'], ['crownHeight', 'Alto']],
    [],
    [],
    [['overlap', 'Solape sugerido']],
    [],
  ],
  face: [
    [['faceWidth', 'Ancho frontal'], ['faceHeight', 'Alto de la cara']],
    [],
    [],
    [],
  ],
  base: [
    [['baseWidth', 'Ancho'], ['baseDepth', 'Fondo']],
    [],
    [],
    [['collarWidth', 'Largo del aro'], ['collarHeight', 'Alto con pestañas']],
    [],
  ],
  arms: [
    [['armCutLength', 'Largo de cada cordón']],
    [['handWidth', 'Ancho de la mano'], ['handHeight', 'Alto']],
    [['bandWidth', 'Largo de la banda'], ['bandHeight', 'Alto']],
    [],
    [],
    [],
    [],
  ],
};

export function makeWorkshopStrip(width, height, tabs = false) {
  const w = Math.min(700, Math.max(5, Number(width) || 5));
  const h = Math.min(300, Math.max(tabs ? 16 : 5, Number(height) || 5));
  const slits = [];
  if (tabs) {
    for (let x = 12; x < w; x += 10) slits.push(`M${x + 2} ${h + 2}v-8`);
  }
  return {
    width: w + 4, canvasHeight: h + 4,
    path: `M2 2H${w + 2}V${h + 2}H2Z ${slits.join(' ')}`,
    guide: tabs ? `M2 ${h - 6}H${w + 2}` : '',
  };
}
