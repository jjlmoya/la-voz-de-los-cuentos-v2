import test from 'node:test';
import assert from 'node:assert/strict';
import { graphStoryPath, initialStorySpread, validateGraphAdventure } from './adventure.mjs';
const spreads = ['start','first','tool','feet','rejoin','second','tap','mud','together'].map(id => ({id}));
const adventure = {
 items:[{id:'pala',foundOn:'start',giveOn:'first',recipient:'carlota'}],
 routes:['tap','mud','together'].map(id=>({id,ending:id,resolution:id})),
 graph:{start:'start',nodes:[
 {spread:'start',next:'first'},
 {spread:'first',defaultChoice:'feet',choices:[{id:'tool',label:'Pala',next:'tool',item:'pala'},{id:'feet',label:'Huellas',next:'feet'}]},
 {spread:'tool',next:'rejoin'},{spread:'feet',next:'rejoin'},{spread:'rejoin',next:'second'},
 {spread:'second',defaultChoice:'tap',choices:['tap','mud','together'].map(id=>({id,label:id,next:id}))},
 ...['tap','mud','together'].map(spread=>({spread}))]}
};
const story={id:'test',cast:['carlota'],book:{adventure,spreads}};
const ids=state=>graphStoryPath(spreads,adventure,state).map(page=>page.id);
test('two independent decisions rejoin and lead to all three complete endings',()=>{
 validateGraphAdventure(story,()=>{});
 for(const first of ['tool','feet']) for(const ending of ['tap','mud','together']) {
  const state={choices:{first,second:ending},givenItems:first==='tool'?['pala']:[]};
  const path=ids(state);
  assert.equal(path.at(-1),ending);
  assert.ok(path.includes(first));
  assert.ok(!path.includes(first==='tool'?'feet':'tool'));
  assert.equal(path.filter(id=>id==='rejoin').length,1);
  assert.deepEqual(ids(JSON.parse(JSON.stringify(state))),path);
 }
});
test('possession cannot substitute for delivery and default path is complete',()=>{
 assert.ok(!ids({choices:{first:'tool'}}).includes('tool'));
 assert.deepEqual(ids({}),['start','first','feet','rejoin','second','tap']);
});
test('deep links follow object defaults and stop at an undecided free choice',()=>{
 assert.equal(initialStorySpread(spreads,adventure,{}), 'start');
 assert.equal(initialStorySpread(spreads,adventure,{},'tap'),'second');
 assert.equal(initialStorySpread(spreads,adventure,{choices:{first:'feet'}},'mud'),'second');
 assert.equal(initialStorySpread(spreads,adventure,{choices:{first:'feet',second:'mud'}},'mud'),'mud');
});
test('graph rejects cycles, unreachable pages, invalid defaults and inaccessible tools',()=>{
 for(const mutate of [
  value=>value.graph.nodes.find(node=>node.spread==='feet').next='start',
  value=>value.graph.nodes[0].next='second',
  value=>value.graph.nodes[1].defaultChoice='tool',
  value=>value.items[0].foundOn='tool',
  value=>value.graph.nodes[0].next='missing',
  value=>value.routes[0].ending='first',
 ]) {
  const candidate=structuredClone(story);
  mutate(candidate.book.adventure);
  assert.throws(()=>validateGraphAdventure(candidate,()=>{}));
 }
});

test('removing delivery changes the first branch while preserving the independent final choice',()=>{
 const state={choices:{first:'tool',second:'together'},givenItems:['pala']};
 assert.ok(ids(state).includes('tool'));
 state.givenItems=[];
 const path=ids(state);
 assert.ok(path.includes('feet'));
 assert.equal(path.at(-1),'together');
});

import { storyBlockText } from './adventure.mjs';
test('optional accompanying instrument changes text only after delivery',()=>{
 const block={text:'Todos acompañan con palmas.',alternateText:{itemGiven:'capsula',text:'Todos acompañan y Mariposa agita la cápsula.'}};
 assert.equal(storyBlockText(block,{}),block.text);
 assert.equal(storyBlockText(block,{givenItems:['otro']}),block.text);
 assert.equal(storyBlockText(block,{givenItems:['capsula']}),block.alternateText.text);
 assert.equal(storyBlockText(block,{givenItems:[]}),block.text);
});
