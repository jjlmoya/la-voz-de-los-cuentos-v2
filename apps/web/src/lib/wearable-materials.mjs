import {patternTiles} from './cork-patterns.mjs';
import {makeWearablePattern, wearableExtraPattern} from './wearable-patterns.mjs';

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
  const width = main.width + (extra ? extra.width + 8 : 0);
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
    'top-hat':[], 'feather-hat':[['felt','1 retal de fieltro crema para la pluma']],
    shoe:[], boots:[],
  }[kind] ?? [];
  const noThread = kind === 'shovel';
  return [felt, ...extras, paper, scissors, ...(noThread ? [] : [thread])];
}
