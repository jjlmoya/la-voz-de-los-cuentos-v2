import { makeWearablePattern, wearableExtraPattern } from './wearable-patterns.mjs';

export function structuredHatParts(kind, values) {
  const main = makeWearablePattern(kind, values);
  const extra = wearableExtraPattern(kind, values);
  const normalize = (key, part) => ({key, width:part.width, height:part.canvasHeight, path:part.path, guide:part.guide});
  if (kind === 'feather-hat') return [normalize('body', main), normalize('feather', extra)];
  const w = Math.min(700, Math.max(5, Number(values.pieceWidth) || 75));
  const h = Math.min(250, Math.max(5, Number(values.capHeight) || 25));
  const length = w + Math.min(8, w * .12);
  const r = w / (2 * Math.PI);
  const ribbonHeight = Math.max(3, Math.min(10, h * .2));
  const rect = (key, width, height) => ({key, width, height, path:'M0 0H'+width+'V'+height+'H0Z', guide:''});
  const disk = {key:'lid', width:2*r, height:2*r,
    path:'M0 '+r+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z', guide:''};
  return [
    normalize('brim', main), rect('crown', length, h), disk,
    rect('ribbon', length, ribbonHeight),
  ];
}
