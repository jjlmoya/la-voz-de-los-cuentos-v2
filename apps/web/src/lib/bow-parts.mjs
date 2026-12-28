import { makeWearablePattern, wearableExtraPattern } from './wearable-patterns.mjs';

export function bowParts(values) {
  const bow = makeWearablePattern('bow', values);
  const extra = wearableExtraPattern('bow', values);
  const r = Math.max(2, Math.min(8, (Number(values.garmentHeight) || 10) * .28));
  const starStart = extra.path.indexOf(' M');
  return [
    {key:'bow', path:bow.path, guide:bow.guide, viewBox:'0 0 '+bow.width+' '+bow.canvasHeight},
    {key:'band', path:extra.path.slice(0,starStart), guide:extra.guide, viewBox:'0 0 '+extra.width+' 10'},
    {key:'star', path:extra.path.slice(starStart+1), guide:'', viewBox:'0 10 '+(2*r+4)+' '+(2*r+4)},
  ];
}
