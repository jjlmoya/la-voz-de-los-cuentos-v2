import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {wardrobeBasics, wardrobeThumbnail} from '../apps/web/src/lib/wardrobe-pieces.mjs';
import {wearableHref} from '../apps/web/src/lib/workshop-wearables.mjs';
import {faceShapes,faceTones} from '../apps/web/src/lib/face-designs.mjs';
import {wardrobe} from '../apps/web/src/lib/wardrobe.ts';
import {workshopRoutes} from '../apps/web/src/lib/workshop-catalog.mjs';
import {craftProjects} from '../apps/web/src/lib/craft-projects.mjs';
import {wardrobeImageManifest} from '../apps/web/src/lib/wardrobe-image-manifest.mjs';
import {wardrobeTintClass} from '../apps/web/src/lib/wardrobe-images.mjs';
for (const {guide} of workshopRoutes()) {
  if (!guide.digital) continue;
  assert.ok(existsSync('apps/web/public' + guide.digital), guide.id + ' · imagen del armario');
  const image = wardrobeImageManifest[guide.digital];
  assert.ok(image, guide.id + ' · imagen optimizada');
  for (const size of [160,320]) {
    assert.ok(existsSync('apps/web/public/armario/thumbs/' + size + '/' + guide.digital.slice('/armario/'.length)),
      guide.id + ' · miniatura ' + size);
  }
}
assert.equal(craftProjects.find(project => project.id === 'peto').digital,
  workshopRoutes().find(({guide}) => guide.id === 'ropa-coat-jardin').guide.digital, 'peto del armario');
const wardrobeImages = [
  ...wardrobeBasics.map(([slot,value,file]) => [slot,value,file]),
  ...wardrobe.map(item => [item.slot,item.value,item.condition === 'mission' ? item.thumbnail :
    item.slot === 'coat' ? 'vestido' : item.value]),
  ...['natural','azul','verde','rojo'].map(value => ['shoes',value,'zapatos']),
  ['shoes','boots','botas'],
];
for (const [slot,value,file] of wardrobeImages) {
  const guide = slot === 'hat' && value === 'corona'
    ? workshopRoutes().find(({guide}) => guide.id === 'crown')?.guide
    : workshopRoutes().find(({guide}) => guide.slot === slot && guide.value === value)?.guide;
  assert.ok(guide, slot + ':' + value + ' · guía física');
  assert.equal(guide.digital, wardrobeThumbnail(slot,file), slot + ':' + value + ' · mismo modelo del armario');
}
for (const color of ['azul','verde','rojo']) assert.ok(wardrobeTintClass('shoes',color).includes('wardrobe-tint-' + color));
const chrome=process.env.CHROME_BIN || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
if(!chrome) throw Error('Define CHROME_BIN.');
const dir=mkdtempSync(join(tmpdir(),'craft-test-'));
const browser=spawn(chrome,['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;
try {
  const portFile=join(dir,'DevToolsActivePort');
  for(let i=0;i<100&&!existsSync(portFile);i++)await sleep(100);
  const port=readFileSync(portFile,'utf8').split('\n')[0];
  const target=await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
  ws=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let id=0;const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown') console.error(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);if(pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}};
  const send=(method,params={})=>new Promise((r,j)=>{const n=++id;pending.set(n,[r,j]);ws.send(JSON.stringify({id:n,method,params}))});
  const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
  const origin=process.env.CORK_PREVIEW_URL||'http://localhost:4321';
  async function go(path, selector) {
    const url=new URL(path,origin);
    await send('Page.navigate',{url:url.href});
    for(let i=0;i<100;i++){
      if(await ev('location.pathname === '+JSON.stringify(url.pathname)+' && location.search === '+JSON.stringify(url.search)+' && document.readyState === "complete" && !!document.querySelector('+JSON.stringify(selector)+')')) {await sleep(250);return;}
      await sleep(100);
    }
    throw Error('No cargó '+path);
  }
  await send('Page.enable'); await send('Runtime.enable');
  for(const width of [390,1280]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
    await go('/perfil/','#fitting');
    await ev('document.querySelector("#profile-tab-armario").click()');
    assert.equal(await ev('!document.querySelector("#profile-panel-armario").hidden'),true);
    await ev('document.querySelector("[data-category=buttons]").click();document.querySelector("[data-wear=shape][data-piece=esmalte]").click();document.querySelector("[data-wear=buttons][data-piece=azul]").click()');
    const href=await ev('document.querySelector("[data-physical-guide]").getAttribute("href")');
    const target=new URL(href,origin);
    assert.equal(target.pathname,'/taller-de-corcho/caras/cara-pintada/');
    assert.equal(target.searchParams.get('ojos'),'esmalte');
    assert.equal(target.searchParams.get('color'),'azul');
    await go(target.pathname+target.search,'[data-craft-player]');
    assert.equal(await ev('document.querySelectorAll("[data-face-composite]")[2].hidden'),false);
    await go('/perfil/','#fitting');
    await ev('document.querySelector("#profile-tab-armario").click()');
    await ev('document.querySelector("[data-category=coat]").click();document.querySelector("[data-wear=coat][data-piece=jardin]").click()');
    assert.equal(await ev('document.querySelector("[data-physical-guide]").getAttribute("href")'),'/taller-de-corcho/ropa/pieza-jardin/');
    assert.equal(await ev('document.querySelector("#fitting .garden-arms").getAttribute("display")'),'inline','garden arms visible');
    assert.equal(await ev('document.querySelectorAll("#fitting .garden-arms image[href]").length'),2,'both felt arms loaded');

    for (const [slot,value] of wardrobeBasics) {
      const selector='[data-wear='+JSON.stringify(slot)+'][data-piece='+JSON.stringify(value)+']';
      await ev('document.querySelector('+JSON.stringify('[data-category='+slot+']')+').click()');
      await ev('document.querySelector('+JSON.stringify(selector)+').click()');
      if (!await ev('document.querySelector('+JSON.stringify(selector)+').getAttribute("aria-pressed") === "true"')) {
        await ev('document.querySelector('+JSON.stringify(selector)+').click()');
      }
      assert.equal(await ev('document.querySelector("[data-physical-guide]").getAttribute("href")'),wearableHref(slot,value),slot+':'+value);
    }
    await ev('document.querySelector("[data-category=buttons]").click()');
    for (const shape of Object.keys(faceShapes)) for (const tone of Object.keys(faceTones)) {
      await ev('document.querySelector('+JSON.stringify('[data-wear=shape][data-piece='+JSON.stringify(shape)+']')+').click();document.querySelector('+JSON.stringify('[data-wear=buttons][data-piece='+JSON.stringify(tone)+']')+').click()');
      const face=new URL(await ev('document.querySelector("[data-physical-guide]").getAttribute("href")'),origin);
      assert.equal(face.searchParams.get('ojos'),shape);
      assert.equal(face.searchParams.get('color'),tone);
    }
    await ev('document.querySelector("[data-category=shoes]").click()');
    for (const value of ['natural','azul','verde','rojo','boots']) {
      await ev('document.querySelector('+JSON.stringify('[data-wear=shoes][data-piece='+JSON.stringify(value)+']')+').click()');
      assert.equal(await ev('document.querySelector("[data-physical-guide]").getAttribute("href")'),wearableHref('shoes',value));
    }
    await ev('document.querySelector("[data-category=scene]").click()');
    assert.equal(await ev('document.querySelector("[data-physical-guide]").hidden'),true,'scenes have no physical pattern');
    for (const slug of ['nora-violin','pala-corteza','calzado-azul','calzado-boots']) {
      await go('/taller-de-corcho/ropa/pieza-' + slug + '/','[data-accessory-art]');
      const before=await ev('document.querySelector("[data-accessory-outline]").getAttribute("d")');
      await ev('(()=>{const input=document.querySelector("[data-guide-form] [name=garmentHeight]");input.value=String(Number(input.value)+5);input.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.notEqual(await ev('document.querySelector("[data-accessory-outline]").getAttribute("d")'),before,slug + ' · dibujo adaptable');
      assert.equal(await ev('document.querySelector("[data-accessory-outline]").getAttribute("d") === document.querySelector("[data-guide-path]").getAttribute("d")'),true,slug + ' · dibujo y plantilla coinciden');
      if (slug.startsWith('calzado')) {
        assert.equal(await ev('document.querySelector("[data-footwear-detail]").getAttribute("d") === document.querySelector("[data-guide-line]").getAttribute("d")'),true,slug + ' · bordado adaptable');
        assert.equal(await ev('document.querySelector(".guide-step a[href*=base-de-carton]").getAttribute("href")'),'/taller-de-corcho/bases/base-de-carton/');
      }
      await ev('document.querySelector("[data-guide-reset]").click()');
    }
    for (const slug of ['paja','sombrero-carlota']) {
      await go('/taller-de-corcho/ropa/pieza-' + slug + '/','[data-straw-art]');
      assert.equal(await ev('Array.from(document.querySelectorAll("[data-straw-art]")).every(svg=>Array.from(svg.querySelectorAll("use")).some(use=>!use.closest("defs")))'),true,slug + ' · todas las escenas ilustradas');
      const before=await ev('document.querySelector("[data-straw-outline=gore]").getAttribute("d")');
      await ev('(()=>{const input=document.querySelector("[data-guide-form] [name=capHeight]");input.value=String(Number(input.value)+3);input.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.notEqual(await ev('document.querySelector("[data-straw-outline=gore]").getAttribute("d")'),before,slug + ' · copa adaptable');
      await ev('document.querySelector("[data-guide-reset]").click()');
    }
    for (const [slug,field,part] of [['copa','capHeight','crown'],['pluma','featherLength','feather']]) {
      await go('/taller-de-corcho/ropa/pieza-' + slug + '/','[data-structured-hat]');
      assert.equal(await ev('Array.from(document.querySelectorAll("[data-structured-hat]")).every(svg=>!!svg.querySelector("[data-structured-scene] path, [data-structured-scene] use, [data-structured-scene] ellipse"))'),true,slug + ' · escenas ilustradas');
      const selector='[data-structured-part=' + part + ']';
      const before=await ev('document.querySelector('+JSON.stringify(selector)+').getAttribute("d")');
      await ev('(()=>{const input=document.querySelector("[data-guide-form] [name='+field+']");input.value=String(Number(input.value)+3);input.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.notEqual(await ev('document.querySelector('+JSON.stringify(selector)+').getAttribute("d")'),before,slug + ' · pieza adaptable');
      await ev('document.querySelector("[data-guide-reset]").click()');
    }
    await go('/taller-de-corcho/ropa/pieza-estrella/','[data-bow-art]');
    assert.equal(await ev('Array.from(document.querySelectorAll("[data-bow-art]")).every(svg=>!!svg.querySelector(":scope > use, :scope > g:not(defs), :scope > path[d]"))'),true,'lazo · escenas');
    const starBefore=await ev('document.querySelector("[data-bow-part=star]").getAttribute("d")');
    await ev('(()=>{const input=document.querySelector("[data-guide-form] [name=garmentHeight]");input.value=String(Number(input.value)+3);input.dispatchEvent(new Event("input",{bubbles:true}));})()');
    assert.notEqual(await ev('document.querySelector("[data-bow-part=star]").getAttribute("d")'),starBefore,'lazo · estrella adaptable');
    await ev('document.querySelector("[data-guide-reset]").click()');
    for (const [slug,filter] of [
      ['calzado-azul','190deg'],['calzado-verde','115deg'],['calzado-rojo','-26deg'],['7452ad','95deg']
    ]) {
      await go('/taller-de-corcho/ropa/pieza-' + slug + '/','.workshop-guide-digital img');
      assert.ok(await ev('getComputedStyle(document.querySelector(".workshop-guide-digital img")).filter.includes(' + JSON.stringify(filter) + ')'),
        slug + ' · color del armario');
      assert.equal(await ev('document.querySelector(".workshop-guide-digital img").decode().then(()=>true)'),true,slug + ' · imagen cargada');
      assert.equal(await ev('document.querySelector("[data-guide-resume]").getAttribute("href")'),'#materiales',slug + ' · acceso a materiales');
      const initialPath=await ev('document.querySelector("[data-hero-path]").getAttribute("d")');
      await ev('(()=>{const input=document.querySelector("[data-guide-form] input[type=number]");input.value=String(Number(input.value)+1);input.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.notEqual(await ev('document.querySelector("[data-hero-path]").getAttribute("d")'),initialPath,slug + ' · patrón de portada adaptable');
      assert.equal(await ev('document.querySelector("[data-hero-path]").getAttribute("d") === document.querySelector("[data-guide-path]").getAttribute("d")'),true,slug + ' · portada y plantilla coinciden');
    }
    await ev('localStorage.clear()');
    console.log('Armario y guías físicas · '+width+' px');
  }
  const choices=[...wardrobeBasics.map(([slot,value])=>[slot,value]),...wardrobe.map(item=>[item.slot,item.value]),
    ...['natural','azul','verde','rojo','boots'].map(value=>['shoes',value])];
  const routes=[...new Set(choices.map(([slot,value])=>wearableHref(slot,value)))];
  for (let i=0;i<routes.length;i+=4) {
    await Promise.all(routes.slice(i,i+4).map(async route=>{
      assert.ok(route,'Missing physical guide');
      const response=await fetch(new URL(route,origin));
      assert.equal(response.status,200,route);
      const html=await response.text();
      assert.ok(html.includes('</html>') && (html.includes('data-guide=') || html.includes('data-craft-player')),
        route + ' · página renderizada completa');
    }));
  }
  console.log(routes.length+' rutas físicas disponibles');
} finally {ws?.close();browser.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
