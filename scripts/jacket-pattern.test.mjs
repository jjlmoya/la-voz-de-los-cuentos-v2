import test from 'node:test';
import assert from 'node:assert/strict';
import { jacketParts, jacketPattern, jacketFit } from '../apps/web/src/lib/jacket-pattern.mjs';
import { wearableSuggestions, makeWearablePattern, wearableFields } from '../apps/web/src/lib/wearable-patterns.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';

function segments(path) {
  return [...path.matchAll(/([MLQZ])([^MLQZ]*)/g)].map(([,command,args])=>
    [command,...args.trim().split(/\s+/).filter(Boolean).map(Number)]);
}
function quadraticLength(start, segment) {
  const [,cx,cy,x,y]=segment;
  let previous=start, total=0;
  for(let i=1;i<=200;i++) {
    const t=i/200, u=1-t;
    const current=[u*u*start[0]+2*u*t*cx+t*t*x,u*u*start[1]+2*u*t*cy+t*t*y];
    total+=Math.hypot(current[0]-previous[0],current[1]-previous[1]);
    previous=current;
  }
  return total;
}
test('las curvas de cada manga coinciden con las sisas de los paneles',()=>{
  for (const [circumference,height] of [[40,30],[75,45],[96,58],[250,180],[400,250]]) {
    const values=wearableSuggestions('jacket',circumference,height);
    const [a,b,c,d]=jacketParts(values);
    const front=segments(a.path), sleeve=segments(d.path);
    const armhole=quadraticLength(front[2].slice(1),front[3]);
    const cap1=quadraticLength(sleeve[0].slice(1),sleeve[1]);
    const cap2=quadraticLength(sleeve[1].slice(-2),sleeve[2]);
    assert.ok(Math.abs(armhole-cap1)<.05 && Math.abs(armhole-cap2)<.05);
    assert.equal(a.width,b.width);
    assert.equal(c.width,2*a.width);
    assert.deepEqual(jacketFit(values),[]);
    assert.equal(makeWearablePattern('jacket',values).path,jacketPattern(values).path);
  }
});
test('la plantilla incluye cinco piezas, leyenda y largo editable de manga',()=>{
  const values=wearableSuggestions('jacket',96,58);
  const pattern=jacketPattern(values);
  assert.deepEqual(pattern.labels.map(x=>x.text),['A','B','C','D','D']);
  assert.ok(wearableFields('jacket').some(([key])=>key==='sleeveLength'));
  assert.match(corkPrintMarkup(pattern,'Chaqueta'),/D Mangas ×2/);
  assert.ok(jacketFit({pieceWidth:20,garmentHeight:5,sleeveLength:2}).length);
});
