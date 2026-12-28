import {craftImageManifest} from './craft-image-manifest.mjs';
// The four introductory projects. Each image shows the action beside it.
export const craftProjects = [
  {
    id:'peto', categoryId:'ropa', category:'Ropa', title:'Peto de jardín', href:'/taller-de-corcho/ropa/pieza-jardin/',
    cover:'peto-union-4', digital:'/armario/peto.webp', guideId:'ropa-coat-jardin', template:'wearable', kind:'pinafore',
    materials:['1 corcho medido','1 pieza de fieltro azul vaquero de 15 × 15 cm','3 rotuladores textiles finos no tóxicos, amarillo, marrón y verde','1 m de hilo crema y 30 cm de hilo amarillo','1 aguja de coser','1 tijera y 1 regla','1 plantilla a medida','1 tira de papel y 1 lápiz','2 botones de madera natural de 5 mm con agujeros'],
    steps:[
      ['peto-tirante-papel-v2','Marca el tirante en papel','Pasa la tira desde el borde del peto, sobre el corcho, hasta la cintura trasera. Marca los dos puntos.'],
      ['peto-tirante-regla','Mide el papel','Estira la tira. Mide entre las dos marcas y escribe los milímetros. Añadiremos 6 mm para coser.'],
      ['peto-recorte-v2','Recorta las piezas','Calca A, B y C una vez y D dos veces. Una persona adulta recorta por la línea continua.'],
      ['peto-pintura-amarillo','Pinta los pétalos','Prueba el rotulador amarillo en un retal. Dibuja seis pétalos en C.'],
      ['peto-pintura-marron','Pinta el centro','Rellena el centro con el rotulador marrón.'],
      ['peto-pintura-verde','Pinta la hoja','Añade una hoja verde debajo. Deja secar la pintura según el envase.'],
      ['peto-bolsillo-v2','Cose el bolsillo','Con la pintura seca, pon C sobre B. Cose los lados y la base. Deja abierta la parte de arriba.'],
      ['peto-union-v2','Une el peto','Solapa 3 mm de B sobre el centro de A. Una persona adulta cose la unión.'],
      ['peto-cierre-v2','Cierra la cintura','Rodea el corcho con A. Marca el solape detrás, retira la ropa y cose el cierre.'],
      ['peto-tirantes-plano','Añade los tirantes','Marca dónde llegan los dos D. Retira la ropa. Una persona adulta cose los cuatro extremos y los dos botones delanteros.'],
      ['peto-union-4','Prueba el peto','Desliza la prenda sobre el corcho. Comprueba que el bolsillo y los tirantes quedan delante.'],
    ],
  },
  {
    id:'cara', categoryId:'caras', category:'Cara', title:'Sonrisa pintada', href:'/taller-de-corcho/caras/cara-pintada/',
    cover:'cara-4', guideId:'face', template:'face',
    materials:['1 corcho limpio','1 lápiz suave','2 pinturas al agua no tóxicas, marrón oscuro y rosa','1 pincel fino','1 paño seco'],
    steps:[
      ['cara-1','Limpia el corcho','Pasa el paño seco por la zona más lisa. Ese será el frente.'],
      ['cara-2','Dibuja la sonrisa','Marca dos ojos a la misma altura y una curva pequeña debajo. Hazlo suave con el lápiz.'],
      ['cara-3','Pinta los rasgos','Con marrón oscuro, pinta los dos ojos y repasa la curva con el pincel fino.'],
      ['cara-4','Añade las mejillas','Da un toque rosa a cada lado. Deja secar el tiempo indicado en la pintura.'],
    ],
  },
  {
    id:'brazos', categoryId:'extremidades', category:'Extremidades', title:'Brazos con manos', href:'/taller-de-corcho/extremidades/brazos-con-manos/',
    cover:'brazos-4', guideId:'arms', template:'hand',
    materials:['1 pieza de fieltro coral de 10 × 10 cm para las manos','1 tira de fieltro verde azulado de 15 × 3 cm para la banda','2 trozos iguales de cordón de algodón de 2 mm','1 m de hilo crema y 1 aguja','1 tijera y 1 plantilla a medida'],
    steps:[
      ['brazos-union-1','Recorta el fieltro','Calca A y B dos veces cada una y C una vez. Recorta por la línea continua.'],
      ['brazos-check-2','Corta los cordones','Mide y corta dos cordones iguales con la regla.'],
      ['brazos-union-2','Cose las manos','Pon 3 mm de cordón entre las dos capas de cada mano. Una persona adulta cose el borde y atraviesa el cordón.'],
      ['brazos-banda-costura','Cose los brazos a la banda','Pon 3 mm de cada punta sobre las marcas de C. Una persona adulta cose las puntas con varias puntadas.'],
      ['brazos-check-3','Prueba la banda','Rodea el corcho con C. Marca el solape detrás y retira la banda.'],
      ['brazos-union-4','Cierra la banda','Una persona adulta cose el solape con la banda fuera del corcho.'],
      ['brazos-check-4','Comprueba las manos','Desliza la banda sobre el corcho. Tira muy suavemente de cada mano y refuerza las puntadas si se mueve.'],
    ],
  },
  {
    id:'base', categoryId:'bases', category:'Soporte', title:'Base rígida de cartón', href:'/taller-de-corcho/bases/base-de-carton/',
    cover:'base-4', guideId:'base', template:'base',
    materials:['1 trozo de cartón rígido marrón de 20 × 20 cm','1 tira de cartón flexible marrón de 20 × 5 cm','1 rollo de cinta de papel','1 regla y 1 lápiz','1 plantilla a medida','1 tijera para que la use una persona adulta','1 tira de papel'],
    steps:[
      ['base-medida-1','Rodea la parte baja','Pasa una tira de papel alrededor de la base del corcho.'],
      ['base-medida-4','Mide el contorno','Marca el solape. Estira el papel y escribe los milímetros hasta la marca.'],
      ['base-1','Recorta las piezas','Una persona adulta recorta dos óvalos, el collar y dos refuerzos triangulares con la plantilla.'],
      ['base-2','Une los óvalos','Apila los dos óvalos. Rodea el borde con cinta de papel para formar una base firme.'],
      ['base-detail-1','Corta las pestañas','Una persona adulta hace cortes hasta la línea discontinua del collar.'],
      ['base-detail-2','Cierra el collar','Rodea el corcho con el collar. Pega el solape con cinta y retira el corcho.'],
      ['base-detail-3','Fija el collar a la base','Dobla las pestañas hacia fuera. Pégalas a la plataforma con cinta.'],
      ['base-detail-4','Añade los refuerzos','Pega un triángulo a cada lado, entre el collar y la plataforma.'],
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
export const craftStorageKey = 'taller:recorridos:v1';
export function normalizeJourney(raw, project) {
  const count = project.steps.length;
  const completed = [];
  const input = Array.isArray(raw?.completed) ? raw.completed : [];
  while (completed.length < count && input.includes(completed.length)) completed.push(completed.length);
  const materials = Array.isArray(raw?.materials) ? [...new Set(raw.materials.filter(n => Number.isInteger(n) && n >= 0 && n < project.materials.length))] : [];
  const current = Number.isInteger(raw?.current) && raw.current >= -1 && raw.current <= completed.length ? raw.current : -1;
  return {completed, materials, current};
}
export function finishAction(raw, project) {
  const state = normalizeJourney(raw, project);
  if (state.current < 0) return {...state, current:state.completed.length};
  if (state.current >= project.steps.length) return state;
  const completed = [...state.completed];
  if (!completed.includes(state.current)) completed.push(state.current);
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
  if (arms && arms.revision !== 2) {
    const completed = Array.isArray(arms.completed) ? arms.completed.filter(n => Number.isInteger(n) && n >= 0 && n < 4) : [];
    const map = [[0,1],[2],[3],[4,5,6]];
    const currentMap = [0,2,3,4,7];
    result.brazos = {...arms, revision:2, completed:completed.flatMap(n => map[n]),
      current:Number.isInteger(arms.current) && arms.current >= 0 ? currentMap[arms.current] ?? -1 : -1};
  }
  let old = result.peto;
  if (old && old.revision !== 2 && old.revision !== 3) {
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
  return result;
}
