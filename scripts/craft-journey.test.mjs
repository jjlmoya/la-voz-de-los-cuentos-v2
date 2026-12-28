import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {craftProjects,craftMaterialIcons,normalizeJourney,journeyForFit,journeyNeedsFitReview,finishAction,projectImage} from '../apps/web/src/lib/craft-projects.mjs';
import {petoDecoration} from '../apps/web/src/lib/peto-decoration.mjs';
import {wearableSuggestions} from '../apps/web/src/lib/wearable-patterns.mjs';
import {corkPrintMarkup} from '../apps/web/src/lib/cork-print.mjs';
import {craftStepMarks} from '../apps/web/src/lib/craft-step-marks.mjs';
test('four featured projects have complete local visual steps',()=>{
  assert.equal(craftProjects.length,4);
  for(const p of craftProjects)for(const image of [p.cover,...p.steps.map(s=>s[0])])
    assert.ok(existsSync('apps/web/public'+projectImage(image)),image);
});
test('every material has a matching illustration',()=>{
  const component = readFileSync('apps/web/src/components/CraftMaterialArt.astro','utf8');
  for (const project of craftProjects) {
    const icons = craftMaterialIcons[project.id];
    assert.equal(icons.length,project.materials.length,project.id);
    for (const icon of icons) assert.ok(component.includes("kind === '"+icon+"'"),icon);
  }
});
test('photo marks refer to real steps and include an action',()=>{
  const steps=new Set(craftProjects.flatMap(project=>project.steps.map(step=>step[0])));
  for (const [image,marks] of Object.entries(craftStepMarks)) {
    assert.ok(steps.has(image),image);
    assert.ok(marks.action && marks.paths.length,image);
  }
});
test('changing cork size resets steps while keeping the materials checklist', () => {
  const raw={fitRevision:1,completed:[0,1],current:2,materials:[0,2],baseChecks:['apoya']};
  assert.equal(journeyNeedsFitReview(raw,2),true);
  assert.deepEqual(journeyForFit(raw,craftProjects[0],2),{completed:[],current:-1,materials:[0,2]});
  assert.equal(journeyForFit(raw,craftProjects[0],1).current,2);
  assert.equal(journeyForFit({completed:[0],current:1},craftProjects[0],0).current,1);
});
test('journeys complete in order and recover safely from invalid storage',()=>{
  for(const p of craftProjects){
    let state=normalizeJourney({completed:[2,99],current:99,materials:[0,0,-1]},p);
    assert.deepEqual(state,{completed:[],current:-1,materials:[0]});
    state=finishAction(state,p);
    for(let i=0;i<p.steps.length;i++)state=finishAction(state,p);
    assert.equal(state.current,p.steps.length);
    assert.equal(state.completed.length,p.steps.length);
    assert.deepEqual(finishAction(state,p),state);
    assert.equal(finishAction({...state,current:-1},p).current,p.steps.length);
  }
});
test('sunflower template scales with the cork and prints at actual size',()=>{
  const a=petoDecoration(wearableSuggestions('pinafore',75,45));
  const b=petoDecoration(wearableSuggestions('pinafore',120,70));
  assert.ok(b.width>a.width);
  assert.match(corkPrintMarkup(a,'Girasol'),/20 mm/);
});

test('older peto journeys retain completed work when measurement is introduced', async () => {
  const {upgradeCraftJourneys}=await import('../apps/web/src/lib/craft-projects.mjs');
  const old={peto:{completed:[0,1,2],current:3,materials:[0]},cara:{completed:[0],current:1}};
  const updated=upgradeCraftJourneys(old);
  assert.deepEqual(updated.peto.completed,[0,1,2,3,4,5]);
  assert.equal(updated.peto.current,6);
  assert.deepEqual(updated.cara,old.cara);
  assert.deepEqual(upgradeCraftJourneys(updated),updated);
  assert.deepEqual(upgradeCraftJourneys({peto:{completed:[],current:0}}).peto.completed,[]);
});
test('pinafore strap estimate reaches from chest over the top to rear waist', async () => {
  const {suggestedStrapLength}=await import('../apps/web/src/lib/pinafore-pattern.mjs');
  assert.equal(suggestedStrapLength(75,45,32),73);
  assert.ok(suggestedStrapLength(75,70,32)>suggestedStrapLength(75,45,32));
});

test('older base journeys preserve completed actions after adding the bottom measurement', async () => {
  const {upgradeCraftJourneys}=await import('../apps/web/src/lib/craft-projects.mjs');
  const updated=upgradeCraftJourneys({base:{completed:[0,1],current:2,materials:[0]}});
  assert.deepEqual(updated.base.completed,[0,1,2,3]);
  assert.equal(updated.base.current,4);
  assert.deepEqual(upgradeCraftJourneys(updated),updated);
});

test('older arm journeys retain their work until the band measurement is confirmed', async () => {
  const {upgradeCraftJourneys}=await import('../apps/web/src/lib/craft-projects.mjs');
  const updated=upgradeCraftJourneys({brazos:{completed:[0,1,2],current:3,materials:[0]}});
  assert.deepEqual(updated.brazos.completed,[]);
  assert.equal(updated.brazos.current,0);
  assert.deepEqual(updated.brazos.previousArms,{completed:[0,1,2,3],current:4});
  assert.deepEqual(upgradeCraftJourneys(updated),updated);
  const done=upgradeCraftJourneys({brazos:{completed:[0,1,2,3],current:4}});
  assert.equal(done.brazos.current,0);
  assert.equal(done.brazos.previousArms.current,7);
  assert.equal(done.brazos.previousArms.completed.length,7);
});

test('pinafore journeys preserve completed strap work when sewing steps expand', async () => {
  const {upgradeCraftJourneys}=await import('../apps/web/src/lib/craft-projects.mjs');
  const migrate=(completed,current)=>upgradeCraftJourneys({peto:{revision:3,completed,current,materials:[0]}});
  const inProgress=migrate([0,1,2,3,4,5,6,7,8],9);
  assert.equal(inProgress.peto.current,9);
  assert.equal(inProgress.peto.completed.length,9);
  const finishedStraps=migrate([0,1,2,3,4,5,6,7,8,9],10);
  assert.deepEqual(finishedStraps.peto.completed,Array.from({length:12},(_,i)=>i));
  assert.equal(finishedStraps.peto.current,12);
  const done=migrate(Array.from({length:11},(_,i)=>i),11);
  assert.equal(done.peto.current,13);
  assert.deepEqual(done.peto.completed,Array.from({length:13},(_,i)=>i));
  assert.deepEqual(upgradeCraftJourneys(done),done);
});

test('base checks accept only the three distinct observations', async () => {
  const {normalizeBaseChecks, baseReady} = await import('../apps/web/src/lib/craft-projects.mjs');
  assert.deepEqual(normalizeBaseChecks(['apoya','apoya','unknown','estable']), ['apoya','estable']);
  assert.equal(baseReady(['apoya','estable']), false);
  assert.equal(baseReady(['estable','sujeta','apoya']), true);
  assert.equal(baseReady(null), false);
});

test('splitting old tool groups keeps the ticks once and allows independent changes', async () => {
  const {upgradeCraftJourneys} = await import('../apps/web/src/lib/craft-projects.mjs');
  const saved = upgradeCraftJourneys({
    peto:{revision:4,materials:[5,7]}, brazos:{revision:3,materials:[3,4]}, base:{revision:2,materials:[3]},
  });
  assert.deepEqual(saved.peto.materials,[5,7,9,10]);
  assert.deepEqual(saved.brazos.materials,[3,4,5,6,7,8,9]);
  assert.deepEqual(saved.base.materials,[3,7]);
  saved.brazos.materials = [4];
  assert.deepEqual(upgradeCraftJourneys(saved),saved);
});

test('existing face paint checks migrate once, without rechecking individual pots', async () => {
  const {upgradeCraftJourneys} = await import('../apps/web/src/lib/craft-projects.mjs');
  const saved = upgradeCraftJourneys({cara:{materials:[1,2],materialRevision:2}});
  assert.deepEqual(saved.cara.materials,[1,2,5,6]);
  saved.cara.materials = [1,2];
  assert.deepEqual(upgradeCraftJourneys(saved),saved);
});
