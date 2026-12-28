import {craftImageManifest} from './craft-image-manifest.mjs';
import {wardrobeThumbnail} from './wardrobe-pieces.mjs';
export const craftMaterialIcons = {
  peto:['cork','felt-coral','markers','thread','needle','scissors','pattern','paper','buttons','ruler','pencil'],
  cara:['cork','pencil','paint','brush','cloth','paint','paint'],
  brazos:['felt-coral','felt-teal','cord','thread','scissors','needle','ruler','pencil','pattern','paper'],
  base:['card','card-flex','tape','ruler','pattern','scissors','paper','pencil'],
};
// The four introductory projects. Each image shows the action beside it.
export const craftProjects = [
  {
    id:'peto', categoryId:'ropa', category:'Ropa', title:'Peto de jardín', href:'/taller-de-corcho/ropa/pieza-jardin/',
    cover:'peto-union-4', digital:wardrobeThumbnail('coat','peto'), guideId:'ropa-coat-jardin', template:'wearable', kind:'pinafore',
    materials:['1 corcho medido','1 pieza de fieltro naranja óxido de 15 × 15 cm','3 rotuladores textiles finos no tóxicos, amarillo, marrón y verde','1 m de hilo crema','1 aguja de coser','1 tijera','1 plantilla','1 tira de papel','2 botones de madera natural de 5 mm con agujeros','1 regla','1 lápiz'],
    steps:[
      ['peto-tirante-papel-v2','Marca el tirante en papel',"Pon un extremo del papel donde irá la parte alta del peto. Pásalo sobre el corcho hasta la cintura de atrás y marca los dos extremos."],
      ['peto-tirante-regla','Mide el papel',"Estira el papel y mide entre las marcas. Escribe los milímetros. La plantilla añade 3 mm en cada extremo para coser."],
      ['peto-recorte-v2','Recorta las piezas',"Calca el cuerpo A, el peto B, el bolsillo C y dos tirantes D. Una persona adulta recorta los bordes continuos."],
      ['peto-pintura-amarillo','Pinta los pétalos',"Prueba el amarillo en un retal. Dibuja seis pétalos sobre el bolsillo."],
      ['peto-pintura-marron','Pinta el centro','Rellena el centro con el rotulador marrón.'],
      ['peto-pintura-verde','Pinta la hoja','Añade una hoja verde debajo. Deja secar la pintura según el envase.'],
      ['peto-bolsillo-v2','Cose el bolsillo',"Cuando se seque la pintura, coloca el bolsillo sobre el peto. Cose los lados y la base. Deja libre el borde de arriba."],
      ['peto-union-v2','Une el peto',"Pon 3 mm del borde inferior del peto sobre el centro del cuerpo. Una persona adulta cose la unión."],
      ['peto-cierre-v2','Cierra la cintura',"Rodea el corcho con el cuerpo del peto. Marca el solape detrás. Retira la ropa y cose el cierre."],
      ['peto-tirantes-plano','Cose los tirantes delante',"Marca dónde llegan los tirantes detrás con el peto sobre el corcho. Retira la ropa. Una persona adulta cose los dos extremos delanteros al peto."],
      ['peto-tirantes-espalda','Cose los tirantes detrás',"Pon cada extremo libre sobre la cintura trasera, en su marca. Una persona adulta cose los dos extremos con varias puntadas."],
      ['peto-boton','Añade los botones',"Una persona adulta cose un botón sobre cada unión delantera. Pasa el hilo por los agujeros y el fieltro. Remata por detrás."],
      ['peto-union-4','Prueba el peto','Desliza la prenda sobre el corcho. Comprueba que el bolsillo y los tirantes quedan delante.'],
    ],
  },
  {
    id:'cara', categoryId:'caras', category:'Cara', title:'Sonrisa pintada', href:'/taller-de-corcho/caras/cara-pintada/',
    cover:'cara-4', guideId:'face', template:'face',
    materials:['1 corcho limpio','1 lápiz suave','Marrón','1 pincel fino','1 paño seco','Rosa','Blanco'],
    steps:[
      ['cara-limpia-v2','Limpia el corcho','Pasa el paño seco por la zona más lisa. Ese será el frente.'],
      ['cara-2','Dibuja la sonrisa','Marca dos ojos a la misma altura y una curva pequeña debajo. Hazlo suave con el lápiz.'],
      ['cara-3','Pinta los rasgos','Con marrón oscuro, pinta los dos ojos y repasa la curva con el pincel fino.'],
      ['cara-mejillas-v2','Añade las mejillas','Da un toque rosa a cada lado. Deja secar el tiempo indicado en la pintura.'],
    ],
  },
  {
    id:'brazos', categoryId:'extremidades', category:'Extremidades', title:'Brazos con manos', href:'/taller-de-corcho/extremidades/brazos-con-manos/',
    cover:'brazos-4', guideId:'arms', template:'hand',
    materials:['1 pieza de fieltro coral de 10 × 10 cm para las manos','1 tira de fieltro verde azulado de 15 × 3 cm para la banda','2 trozos iguales de cordón de algodón verde azulado de 2 mm','1 m de hilo crema','1 tijera','1 aguja','1 regla','1 lápiz','1 plantilla','1 tira de papel'],
    steps:[
      ['brazos-marca-banda','Marca el contorno','Rodea el corcho con papel a la altura de los brazos. Marca dónde se juntan los extremos.'],
      ['brazos-mide-banda','Mide la banda','Estira el papel. Mide entre las marcas y escribe los milímetros. La plantilla añadirá el solape para cerrar.'],
      ['brazos-union-1','Recorta el fieltro',"Calca dos capas de cada mano y una banda de fieltro. Recorta por las líneas continuas con ayuda adulta."],
      ['brazos-check-2','Corta los cordones','Mide y corta dos cordones iguales con la regla.'],
      ['brazos-union-2','Cose las manos',"Mete 3 mm de cordón entre las dos capas de una mano. Una persona adulta cose el borde y atraviesa el cordón. Repite con la otra mano."],
      ['brazos-banda-costura','Cose los brazos a la banda',"Deja la banda plana. Pon 3 mm de cada cordón sobre una marca lateral, con las manos hacia fuera. Una persona adulta cose atravesando el cordón."],
      ['brazos-check-3','Prueba la banda',"Rodea el corcho con la banda. Marca el solape detrás y retira la banda."],
      ['brazos-union-4','Cierra la banda','Una persona adulta cose el solape con la banda fuera del corcho.'],
      ['brazos-check-4','Comprueba las manos','Desliza la banda sobre el corcho. Tira muy suavemente de cada mano y refuerza las puntadas si se mueve.'],
    ],
  },
  {
    id:'base', categoryId:'bases', category:'Soporte', title:'Base rígida de cartón', href:'/taller-de-corcho/bases/base-de-carton/',
    cover:'base-4', guideId:'base', template:'base',
    materials:['1 trozo de cartón rígido marrón de 20 × 20 cm','1 tira de cartón flexible marrón de 20 × 5 cm','1 rollo de cinta de papel','1 regla','1 plantilla','1 tijera para que la use una persona adulta','1 tira de papel','1 lápiz'],
    steps:[
      ['base-medida-1','Rodea la parte baja','Pasa una tira de papel alrededor de la base del corcho.'],
      ['base-medida-4','Mide el contorno','Marca el solape. Estira el papel y escribe los milímetros hasta la marca.'],
      ['base-1','Recorta las piezas',"Imprime las plantillas. Calca los óvalos y los refuerzos en cartón rígido. Copia el círculo y las rayas en el óvalo superior. Calca el aro en cartón flexible. Una persona adulta corta las piezas."],
      ['base-2','Une los óvalos','Apila los dos óvalos con las marcas arriba. Rodea el borde con cinta de papel para formar una base firme.'],
      ['base-detail-1','Corta las pestañas','Una persona adulta hace cortes hasta la línea discontinua del collar.'],
      ['base-detail-2','Cierra el collar',"Rodea la parte baja del corcho con el aro. Pega el solape con cinta y retira el corcho."],
      ['base-detail-3','Fija el collar a la base','Dobla las pestañas hacia fuera. Pégalas a la plataforma con cinta.'],
      ['base-detail-4','Añade los refuerzos',"Pon un triángulo sobre cada raya trasera. Pega con cinta un borde al aro y el otro a la plataforma."],
      ['base-4','Prueba la base','Mete el corcho en el collar hasta que toque la base. Dale un toque suave y ajusta la cinta si se mueve.'],
    ],
  },
];
export const projectImage = (name, variant = 'full') => '/taller-corcho/projects/' +
  (variant === 'full' ? '' : variant + '/') + name + '.webp';
export function projectImageSrcset(name) {
  const image = craftImageManifest[name];
  if (!image) return projectImage(name);
  return [[160,image.w160],[480,image.w480],['full',image.width]]
    .map(([variant,width]) => projectImage(name,variant) + ' ' + width + 'w').join(', ');
}
export const baseCheckIds = ['apoya','sujeta','estable'];
export function normalizeBaseChecks(raw) {
  return baseCheckIds.filter(id => Array.isArray(raw) && raw.includes(id));
}
export function baseReady(raw) {
  return normalizeBaseChecks(raw).length === baseCheckIds.length;
}
export const craftStorageKey = 'taller:recorridos:v1';
export function normalizeJourney(raw, project) {
  const count = project.steps.length;
  const completed = [];
  const input = Array.isArray(raw?.completed) ? raw.completed : [];
  while (completed.length < count && input.includes(completed.length)) completed.push(completed.length);
  const materials = Array.isArray(raw?.materials) ? [...new Set(raw.materials.filter(n => Number.isInteger(n) && n >= 0 && n < project.materials.length))] : [];
  const current = Number.isInteger(raw?.current) && raw.current >= -1 && (raw.current < count || raw.current === count && completed.length === count) ? raw.current : -1;
  return {completed, materials, current};
}
export function journeyForFit(raw, project, fitRevision = 0) {
  if ((raw?.fitRevision ?? 0) !== fitRevision) {
    return normalizeJourney({materials:raw?.materials}, project);
  }
  return normalizeJourney(raw, project);
}
export function journeyNeedsFitReview(raw, fitRevision = 0) {
  return !!raw && (raw.fitRevision ?? 0) !== fitRevision;
}
export function finishAction(raw, project) {
  const state = normalizeJourney(raw, project);
  if (state.current < 0) return {...state, current:state.completed.length};
  if (state.current >= project.steps.length) return state;
  const completed = state.current === project.steps.length - 1
    ? project.steps.map((_, index) => index)
    : state.current === state.completed.length ? [...state.completed, state.current] : state.completed;
  return {...state, completed, current:state.current + 1};
}

// Older journeys started with cutting. Preserve their completed actions after adding measurement.
export function upgradeCraftJourneys(raw) {
  const result = raw && typeof raw === 'object' && !Array.isArray(raw) ? {...raw} : {};
  const base = result.base;
  if (base && base.revision !== 2) {
    const completed = Array.isArray(base.completed) ? base.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 7) : [];
    const started = completed.includes(0);
    result.base = {...base, revision:2, completed:started ? [0,1,...completed.map(n => n+2)] : [],
      current:started && Number.isInteger(base.current) && base.current >= 0 ? base.current+2 : -1};
  }
  const arms = result.brazos;
  if (arms && arms.revision !== 2 && arms.revision !== 3) {
    const completed = Array.isArray(arms.completed) ? arms.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 4) : [];
    const map = [[0,1],[2],[3],[4,5,6]];
    const currentMap = [0,2,3,4,7];
    result.brazos = {...arms, revision:2, completed:completed.flatMap(n => map[n]),
      current:Number.isInteger(arms.current) && arms.current >= 0 ? currentMap[arms.current] ?? -1 : -1};
  }
  const updatedArms = result.brazos;
  if (updatedArms?.revision === 2) {
    const previous = {
      completed:Array.isArray(updatedArms.completed) ? updatedArms.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 7) : [],
      current:Number.isInteger(updatedArms.current) ? updatedArms.current : -1,
    };
    result.brazos = {...updatedArms, revision:3, completed:[], current:previous.current < 0 && !previous.completed.length ? -1 : 0,
      ...(previous.current >= 0 || previous.completed.length ? {previousArms:previous} : {})};
  }
  let old = result.peto;
  if (old && old.revision !== 2 && old.revision !== 3 && old.revision !== 4) {
    const completed = Array.isArray(old.completed) ? old.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 8) : [];
    const started = completed.includes(0);
    old = {...old, revision:2, completed:started ? [0,1,...completed.map(n => n+2)] : [],
      current:started && Number.isInteger(old.current) && old.current >= 0 ? old.current+2 : -1};
  }
  if (old?.revision === 2) {
    const completed = Array.isArray(old.completed) ? old.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 10) : [];
    const expanded = completed.flatMap(n => n === 4 ? [4,5] : [n > 4 ? n+1 : n]);
    result.peto = {...old, revision:3, completed:expanded, current:Number.isInteger(old.current) && old.current > 4 ? old.current+1 : old.current};
  }
  const peto = result.peto;
  if (peto?.revision === 3) {
    const completed = Array.isArray(peto.completed) ? peto.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 11) : [];
    result.peto = {...peto, revision:4,
      completed:completed.flatMap(n => n === 9 ? [9,10,11] : n === 10 ? [12] : [n]),
      current:Number.isInteger(peto.current) && peto.current > 9 ? peto.current+2 : peto.current};
  }
  // The old paint checkbox represented every pot needed for the saved face.
  if (Array.isArray(result.cara?.materials) && result.cara.materials.includes(2) && result.cara.materialRevision !== 3) {
    result.cara = {...result.cara, materialRevision:3, materials:[...new Set([...result.cara.materials,5,6])]};
  }
  // Previously one tick covered several tools. Keep their old indices and append the new ones.
  for (const [id, groups] of Object.entries({
    peto:{5:[9],7:[10]}, brazos:{3:[5],4:[6,7,8,9]}, base:{3:[7]},
  })) {
    const journey = result[id];
    if (!Array.isArray(journey?.materials) || journey.materialRevision === 2) continue;
    const materials = new Set(journey.materials);
    for (const [index, extras] of Object.entries(groups)) {
      if (materials.has(Number(index))) extras.forEach(extra => materials.add(extra));
    }
    result[id] = {...journey, materials:[...materials], materialRevision:2};
  }
  return result;
}
