import { faceDrawingGuide } from './face-designs.mjs';
import { craftSuggestions } from './cork-patterns.mjs';

export const detailKinds = {
  hand: { name: 'Mano', group: 'limbs' },
  shoe: { name: 'Zapato', group: 'limbs' },
  face: { name: 'Guía de proporciones', group: 'face' },
  base: { name: 'Base ovalada', group: 'base' },
};

export function detailSizes(circumference, bodyHeight) {
  const size = craftSuggestions(circumference, bodyHeight);
  const mm = n => Math.max(5, Math.round(n));
  return {
    hand: { width: mm(size.hand), height: mm(size.hand * 1.25) },
    shoe: { width: mm(size.foot), height: mm(size.foot * 0.55) },
    face: { width: mm(circumference / Math.PI * .72), height: mm(bodyHeight * 0.3) },
    base: { width: size.baseWidth, height: size.baseDepth },
  };
}

export function makeDetailPattern(kind, width, height, faceDesign) {
  kind = Object.hasOwn(detailKinds, kind) ? kind : 'hand';
  const w = Math.min(700, Math.max(5, Number(width) || 5));
  const h = Math.min(300, Math.max(5, Number(height) || 5));
  const p = (x, y) => `${+(2 + x * w).toFixed(2)} ${+(2 + y * h).toFixed(2)}`;
  let path;
  let guide = '';
  if (kind === 'hand') {
    path = `M${p(.24,1)} L${p(.19,.78)} C${p(.03,.61)} ${p(-.01,.43)} ${p(.10,.39)} C${p(.19,.35)} ${p(.24,.48)} ${p(.30,.53)} L${p(.30,.25)} C${p(.30,-.04)} ${p(.93,-.04)} ${p(.94,.27)} L${p(.94,.67)} Q${p(.93,.83)} ${p(.80,1)} Z`;
  } else if (kind === 'shoe') {
    path = `M${p(.12,.06)} Q${p(.23,.01)} ${p(.40,.06)} L${p(.43,.34)} Q${p(.56,.44)} ${p(.76,.43)} C${p(.94,.43)} ${p(.99,.60)} ${p(.99,.81)} Q${p(.98,.98)} ${p(.83,.98)} L${p(.12,.98)} Q${p(.03,.96)} ${p(.03,.82)} Z`;
  } else if (kind === 'face') {
    path = `M${p(0,0)} H${w+2} V${h+2} H2 Z`;
    guide = faceDrawingGuide(w, h, faceDesign);
  } else {
    path = `M${p(0,.5)} A${w/2} ${h/2} 0 1 0 ${p(1,.5)} A${w/2} ${h/2} 0 1 0 ${p(0,.5)} Z`;
  }
  return { kind, width: +(w + 4).toFixed(2), canvasHeight: +(h + 4).toFixed(2), pieceWidth: w, pieceHeight: h, path, guide };
}
