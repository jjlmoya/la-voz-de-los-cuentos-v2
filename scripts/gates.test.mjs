import test from 'node:test';
import assert from 'node:assert/strict';
import {compileGates,gateState} from '../packages/maps/gates.mjs';

const stories = ['a','b','c'].map(id => ({
  id, version:1, setting:'origin', book:{adventure:{items:[{id:'stone-'+id}],routes:[{id:'left'}]}},
}));
const maps = [{id:'atlas',spots:[{place:'cave',target:{kind:'map',id:'secret'}},{place:'origin',target:{kind:'story'}}]},{id:'secret',spots:[]}];
const requires = stories.map(({id}) => ({story:id,item:'stone-'+id,consume:true}));
const rule = {map:'atlas',place:'cave',requires};
const stones = requires.map(({item}) => ({id:item}));
test('three independent stones open the optional map once in either order', () => {
  const [gate] = compileGates([rule],stories,maps);
  for (const bag of [stones,[...stones].reverse()]) {
    assert.equal(gateState(gate,bag.slice(1),()=>null).available,false);
    assert.deepEqual(gateState(gate,bag,()=>null).consume,stones.map(s=>s.id));
  }
  assert.equal(gateState(gate,[...stones.slice(1),{...stones[0],state:'delivered'}],()=>null).available,false);
  assert.deepEqual(gateState(gate,[],()=>null,['cave']),{available:true,consume:[]});
});
test('old saves keep the main route independent of missing decisions', () => {
  const [gate] = compileGates([{...rule,requires:[{story:'a',route:'left'}]}],stories,maps);
  assert.equal(gateState(gate,[],()=>null).available,false);
  assert.equal(gateState(gate,[],()=>({routesSeen:['left']})).available,true);
  assert.throws(()=>compileGates([{...rule,place:'origin'}],stories,maps));
  assert.throws(()=>compileGates([{...rule,requires:[{story:'a',item:'missing'}]}],stories,maps));
  assert.throws(()=>compileGates([rule],stories.map(s=>({...s,setting:'cave'})),maps));
});
