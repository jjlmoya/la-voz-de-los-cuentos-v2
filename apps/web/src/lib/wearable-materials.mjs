import {patternTiles} from './cork-patterns.mjs';
import {makeWearablePattern, wearableExtraPattern} from './wearable-patterns.mjs';
import {structuredHatParts} from './structured-hat-parts.mjs';

const fabricColors = {
  '#33847e':'verde azulado', luna:'violeta', '#7452ad':'violeta',
  panuelo:'amarillo dorado', mago:'violeta', estrella:'coral', paja:'color paja',
  jardin:'azul vaquero', gafas:'marrón oscuro', 'nora-violin':'marrón madera',
  'rey-calzones':'crema', 'sombrero-carlota':'color paja', 'capa-carlota':'verde hoja',
  'pala-corteza':'marrón corteza', 'chaleco-tupi':'gris oscuro', copa:'azul oscuro',
  pluma:'verde', natural:'marrón', azul:'azul', verde:'verde', rojo:'rojo', boots:'marrón',
};

function clothSize(kind, values) {
  const main = makeWearablePattern(kind, values);
  const extra = wearableExtraPattern(kind, values);
  // Allow the printed pieces to sit side by side with room for tracing.
  const width = ['violin','shovel','shoe','boots'].includes(kind) ? main.width * 2 + 8 : main.width + (extra ? extra.width + 8 : 0);
  const height = Math.max(main.canvasHeight, extra?.canvasHeight ?? 0);
  return Math.ceil((width + 10) / 10) + ' × ' + Math.ceil((height + 10) / 10) + ' cm';
}

export function wearableMaterialList(guide, values) {
  const kind = guide.patternKind;
  const color = fabricColors[guide.value] ?? 'del color elegido';
  const size = clothSize(kind, values);
  const felt = ['felt', '1 retal de fieltro ' + color + ' de al menos ' + size];
  const mainPattern = makeWearablePattern(kind, values);
  const extraPattern = wearableExtraPattern(kind, values);
  const sheets = patternTiles(mainPattern).length + (extraPattern ? patternTiles(extraPattern).length : 0);
  const paper = ['paper', sheets + (sheets === 1 ? ' hoja A4' : ' hojas A4') + ' para imprimir, 1 lápiz y 1 regla'];
  const scissors = ['scissors', '1 tijera para cortar con ayuda adulta'];
  const thread = ['thread', '1 aguja y 1 m de hilo ' + ({
    dress:'dorado', jacket:'violeta claro', scarf:'crema', shorts:'crema', vest:'gris',
    cape:'crema', cone:'dorado', brim:'color miel', 'top-hat':'dorado', 'feather-hat':'verde claro',
    bow:'crema', glasses:'marrón', violin:'crema', shoe:'del color del fieltro', boots:'crema',
  }[kind] ?? 'crema')];
  const ribbon = kind === 'top-hat' ? structuredHatParts(kind, values).find(part => part.key === 'ribbon') : null;
  const extras = {
    dress:[], jacket:[],
    pinafore:[['pen','3 rotuladores textiles no tóxicos, amarillo, marrón y verde']],
    scarf:[],
    cone:[['felt','1 retal de fieltro dorado para la cinta'],['card','1 retal de cartón fino para reforzar el ala']],
    brim:[['felt','1 retal de fieltro ' + (guide.hatStyle === 'carlota' ? 'coral y 1 rosa' : 'crema y 1 amarillo') + ' y 1 verde para las hojas'],['card','1 retal de cartón fino para reforzar el ala'],['thread','30 cm de hilo miel claro para alternar las puntadas']],
    shorts:[['paint','1 pintura textil granate no tóxica y 1 pincel de punta redonda']],
    vest:[['felt','1 retal gris claro para 2 bolsillos y 1 retal crema para el cierre']],
    cape:[['felt','1 retal de fieltro crema para 4 hojas grandes y 8 pequeñas'],['cord','1 cordón de algodón de ' + (values.capeTrimLength ?? values.pieceWidth) + ' mm para decorar']],
    bow:[['felt','1 retal de fieltro amarillo para la estrella']],
    glasses:[], violin:[],
    shovel:[['card','1 retal de cartón fino para 2 siluetas'],['tape','1 rollo de cinta de papel']],
    violin:[['thread','30 cm de hilo marrón oscuro para el puente']],
    'top-hat':ribbon ? [['felt','1 tira de fieltro naranja de al menos ' + Math.ceil(ribbon.width) + ' × ' + Math.ceil(ribbon.height) + ' mm']] : [],
    'feather-hat':[['felt','1 retal de fieltro naranja para la pluma']],
    shoe:[['paper','1 tira de papel para 2 pestañas de 6 × 4 mm'],['tape','1 rollo de cinta de papel para fijar las pestañas']],
    boots:[['paper','1 tira de papel para 2 pestañas de 6 × 4 mm'],['tape','1 rollo de cinta de papel para fijar las pestañas']],
  }[kind] ?? [];
  return [felt, ...extras, paper, scissors, thread];
}

// Swatches follow the same colors as the material list, including separate trims.
export function wearableFeltColors(guide, index) {
  if (index === 0) return [guide.color || '#438c7b'];
  const extras = {
    cone:['#e4ab37'],
    brim:guide.hatStyle === 'carlota' ? ['#d97862','#e8a4b4','#64834c'] : ['#efe0a5','#e4ab37','#64834c'],
    vest:['#aaa9a5','#efe0a5'], cape:['#efe0a5'], bow:['#e4ab37'],
    'feather-hat':['#d58a36'], 'top-hat':['#d17a42'],
  };
  return extras[guide.patternKind] ?? [guide.color || '#438c7b'];
}
