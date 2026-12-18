import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog, createCatalog } from './index.mjs';
const catalog = await readCatalog();
const world = 'vastoria:mundo:principal';
const location = {
 id:'vastoria:lugar:qa-world-place',kind:'lugar',title:'Lugar de prueba',slug:'qa-world-place',status:'propuesta',version:1,language:'es-ES',
 world,parent:null,description:'Lugar de un mundo compartido.',readerDescription:'Lugar de prueba.',rules:['Mantener el mundo.'],references:[{relation:'mundo',id:world}],
};
test('a place can belong to a shared world before a saga is published',()=>{
 const result=createCatalog([...catalog.entities,location]);
 assert.equal(result.get(location.id).world,world);
 assert.equal(result.get(location.id).references.some(reference=>reference.relation==='saga'),false);
});
test('standalone places retain their world namespace and cannot cross world parentage',()=>{
 for(const change of [
  value=>{value.id='foreign:lugar:qa-world-place';},
  value=>{value.parent='finalizador:lugar:villa-a-medias';value.references.push({relation:'lugar-padre',id:value.parent});},
  value=>{value.world='missing:mundo:principal';value.references=[{relation:'mundo',id:value.world}];},
 ]) {
  const candidate=structuredClone(location);change(candidate);
  assert.throws(()=>createCatalog([...catalog.entities,candidate]));
 }
});
