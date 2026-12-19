import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { inspectBatch, stageBatch } from './preparar-lote-tupi.mjs';
const require = createRequire(new URL('../apps/web/package.json', import.meta.url));
const sharp = require('sharp');

test('el lote documentado tiene 30 destinos únicos y la araña requiere transparencia', async () => {
  const manifest = JSON.parse(await readFile(new URL('../docs/produccion/tupi-y-su-sombrero/lote-arte.json', import.meta.url)));
  assert.equal(manifest.images.length, 30);
  assert.equal(new Set(manifest.images.map(image => image.destination)).size, 30);
  assert.deepEqual(manifest.images.map(image => image.id), Array.from({length: 30}, (_, i) => String(i + 1).padStart(2, '0')));
  assert.equal(manifest.images.find(image => image.id === '09').transparent, true);
});

test('la preparación conserva originales, exige transparencia y no sobrescribe resultados', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'tupi-lote-test-'));
  try {
    const source = join(temporary, 'originales'), output = join(temporary, 'revision');
    await mkdir(source);
    const manifest = { images: [
      { id: '01', title: 'Retrato', destination: 'metadata/tupi/retrato.webp', transparent: false },
      { id: '09', title: 'Araña', destination: 'metadata/tupi/arana.webp', transparent: true }
    ] };
    await sharp({create:{width:120,height:120,channels:3,background:'#ddd'}}).png().toFile(join(source,'01.png'));
    assert.equal((await inspectBatch(manifest,source)).errors.length, 1);
    await sharp({create:{width:120,height:120,channels:3,background:'#ddd'}}).png().toFile(join(source,'09.png'));
    assert.match((await inspectBatch(manifest,source)).errors[0], /transparencia/);
    await sharp({create:{width:120,height:120,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).png().toFile(join(source,'09.png'));
    const original = await readFile(join(source,'01.png'));
    const report = await stageBatch(manifest,source,output);
    assert.equal(report.length,2);
    assert.equal(report[1].transparent,true);
    assert.equal(report[0].review,'pendiente');
    assert.deepEqual(await readFile(join(source,'01.png')),original);
    assert.equal((await sharp(join(output,manifest.images[0].destination)).metadata()).format,'webp');
    await assert.rejects(stageBatch(manifest,source,output),/ya existe/);
    assert.deepEqual((await readdir(source)).sort(),['01.png','09.png']);
  } finally { await rm(temporary,{recursive:true,force:true}); }
});

test('se rechazan encuadres no cuadrados y destinos fuera de la carpeta de revisión', async () => {
  const temporary = await mkdtemp(join(tmpdir(),'tupi-lote-test-'));
  try {
    const source=join(temporary,'originales'); await mkdir(source);
    const manifest={images:[{id:'01',title:'Prueba',destination:'../fuera.webp',transparent:false}]};
    await sharp({create:{width:120,height:90,channels:3,background:'#ddd'}}).png().toFile(join(source,'01.png'));
    assert.match((await inspectBatch(manifest,source)).errors[0],/cuadrada/);
    await sharp({create:{width:120,height:120,channels:3,background:'#ddd'}}).png().toFile(join(source,'01.png'));
    await assert.rejects(stageBatch(manifest,source,join(temporary,'revision')),/destino no válido/);
  } finally { await rm(temporary,{recursive:true,force:true}); }
});

test('admite aperturas verticales 3:4 y rechaza otra proporción', async () => {
  const temporary = await mkdtemp(join(tmpdir(),'tupi-lote-test-'));
  try {
    const source=join(temporary,'originales'); await mkdir(source);
    const manifest={images:[{id:'10',title:'Apertura',destination:'metadata/tupi/apertura.webp',transparent:false,aspectRatio:0.75}]};
    await sharp({create:{width:90,height:120,channels:3,background:'#ddd'}}).png().toFile(join(source,'10.png'));
    assert.deepEqual((await inspectBatch(manifest,source)).errors,[]);
    await sharp({create:{width:120,height:90,channels:3,background:'#ddd'}}).png().toFile(join(source,'10.png'));
    assert.match((await inspectBatch(manifest,source)).errors[0],/vertical 3:4/);
  } finally { await rm(temporary,{recursive:true,force:true}); }
});
