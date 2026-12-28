import test from 'node:test';
import assert from 'node:assert/strict';
import { faceShapes, faceTones, faceExpressions, normalizeFaceDesign, faceDesignFromQuery, faceDrawingGuide, faceEyePath } from '../apps/web/src/lib/face-designs.mjs';
import { makeDetailPattern } from '../apps/web/src/lib/cork-details.mjs';
import { corkPrintMarkup } from '../apps/web/src/lib/cork-print.mjs';
import { newCorkProfile, normalizeWorkshop } from '../apps/web/src/lib/workshop-profiles.mjs';

test('face choices normalize safely and preserve valid digital selections', () => {
  assert.deepEqual(normalizeFaceDesign({shape:'__proto__',tone:'bad',expression:null}), {shape:'round',tone:'natural',expression:'alegre'});
  assert.deepEqual(faceDesignFromQuery('?ojos=esmalte&color=azul&expresion=sorpresa'), {shape:'esmalte',tone:'azul',expression:'sorpresa'});
  assert.deepEqual(faceDesignFromQuery('?color=verde',{shape:'star',expression:'dormida'}), {shape:'star',tone:'verde',expression:'dormida'});
});

test('each painted guide has scalable, finite geometry and prints as a drawing guide', () => {
  for (const shape of Object.keys(faceShapes)) for (const tone of Object.keys(faceTones)) for (const expression of Object.keys(faceExpressions)) {
    const design={shape,tone,expression};
    const small=faceDrawingGuide(20,12,design);
    const large=faceDrawingGuide(40,24,design);
    assert.ok(small.startsWith('M') && !/NaN|Infinity|undefined/.test(small));
    assert.notEqual(small,large);
    const pattern=makeDetailPattern('face',20,12,design);
    assert.equal(pattern.guide,small);
    assert.match(corkPrintMarkup(pattern,'Cara'),/Pinta directamente sobre el corcho/);
  }
  assert.notEqual(faceEyePath(10,10,3,4,'round'),faceEyePath(10,10,3,4,'star'));
});

test('face designs stay attached to each cork across normalization', () => {
  const a=newCorkProfile('a','Uno'), b=newCorkProfile('b','Dos');
  a.faceDesign={shape:'esmalte',tone:'azul',expression:'sorpresa'};
  const state=normalizeWorkshop({profiles:[a,b],activeId:'a'});
  assert.deepEqual(state.profiles[0].faceDesign,a.faceDesign);
  assert.deepEqual(state.profiles[1].faceDesign,{shape:'round',tone:'natural',expression:'alegre'});
});

test('paint geometry separates outlines, highlights and cheeks for visual previews', async () => {
  const {facePaintGeometry}=await import('../apps/web/src/lib/face-designs.mjs');
  const g=facePaintGeometry(17,14,{shape:'esmalte',tone:'azul',expression:'sorpresa'});
  assert.ok(g.eyes && g.mouth && g.highlights);
  assert.equal(g.cheeks.length,2);
  assert.ok(g.eyeSpacing>0 && g.cheekRadius>0);
  assert.equal(facePaintGeometry(17,14,{shape:'esmalte',expression:'dormida'}).highlights,'');
});
