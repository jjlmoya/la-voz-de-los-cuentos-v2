// A side view using a circular cross-section as an approximation.
export function corkMeasureVisual(circumference, height) {
  const diameter = Math.max(20,Math.min(400,Number(circumference) || 75)) / Math.PI;
  const h = Math.max(10,Math.min(250,Number(height) || 45));
  const scale = Math.min(170 / diameter, 126 / h);
  const rx = diameter * scale / 2, ry = Math.min(12,rx * .2);
  const cx = 126, top = 22 + ry, bottom = top + h * scale;
  const left = cx-rx, right = cx+rx, lineY=bottom+ry+10;
  const n = value => +value.toFixed(2);
  return {
    diameter, cx, rx:n(rx), ry:n(ry), top:n(top), bottom:n(bottom),
    side:'M'+n(left)+' '+n(top)+'V'+n(bottom)+'A'+n(rx)+' '+n(ry)+' 0 0 0 '+n(right)+' '+n(bottom)+'V'+n(top)+'Z',
    contourY:n((top+bottom)/2),
    heightMark:'M246 '+n(top)+'V'+n(bottom)+' M241 '+n(top)+'H251 M241 '+n(bottom)+'H251 M'+n(right+3)+' '+n(top)+'H239 M'+n(right+3)+' '+n(bottom)+'H239',
    widthMark:'M'+n(left)+' '+n(lineY)+'H'+n(right)+' M'+n(left)+' '+n(lineY-4)+'v8 M'+n(right)+' '+n(lineY-4)+'v8',
    topViewRadius:n(Math.max(14,Math.min(37,rx*.83))),
  };
}
