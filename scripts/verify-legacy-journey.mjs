import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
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
  async function go(path) {
    const url=new URL(path,origin);
    await send('Page.navigate',{url:url.href});
    for(let i=0;i<100;i++){
      if(await ev('location.pathname === '+JSON.stringify(url.pathname)+' && document.readyState === "complete" && !!document.querySelector(".guide-steps.steps-interactive")')) {await sleep(200);return;}
      await sleep(100);
    }
    throw Error('No cargó '+path);
  }
  await send('Page.enable'); await send('Runtime.enable');
  for(const width of [390,1280]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
    await go('/taller-de-corcho/ropa/pieza-nora-violin/');
    const dimensions = await ev(`(() => {
      const field=document.querySelector('[data-guide-form] [name=pieceWidth]');
      field.value='12.5';
      field.dispatchEvent(new Event('input',{bubbles:true}));
      const path=document.querySelector('[data-guide-path]');
      const before=path.getAttribute('d');
      field.closest('.pattern-field').querySelector('[data-adjust="1"]').click();
      return [field.value,document.querySelector('.pattern-dimensions b').textContent,path.getAttribute('d')!==before];
    })()`);
    assert.deepEqual(dimensions,['13.5','13.5',true]);
    await go('/taller-de-corcho/ropa/pieza-nora-violin/');
    assert.equal(await ev('document.querySelector("[data-guide-form] [name=pieceWidth]").value'),'13.5');
    const fitState = () => ev(`[
      document.querySelector('[data-guide-form] [name=pieceWidth]').value,
      document.querySelector('[data-guide-print]').disabled,
      document.querySelector('[data-fit-confirm]').getBoundingClientRect().width > 0
    ]`);
    const increaseHeight = () => ev(`document.querySelector('[data-measure-adjust=bodyHeight][data-delta="1"]').click()`);
    await ev(`document.querySelector('[data-edit-current]').click()`);
    await increaseHeight();
    await ev('document.querySelector(".close-editor button").click()');
    assert.deepEqual(await fitState(), ['13.5',true,true], 'changing height pauses custom printing immediately');
    await ev('window.dispatchEvent(new Event("beforeprint"))');
    assert.equal(await ev('document.querySelectorAll("[data-pattern-pages] .pattern-sheet").length'),0);
    await ev('document.querySelector("[data-cork-add]").click();document.querySelector("[data-custom-cork]").click();document.querySelector(".close-editor button").click()');
    assert.deepEqual(await fitState(), ['11',false,false], 'new cork starts without a pending fit');
    await ev('document.querySelector("[data-cork-card]").click()');
    assert.deepEqual(await fitState(), ['13.5',true,true], 'review belongs to the original cork');
    await ev(`document.querySelector('[data-guide-form] [data-adjust="1"]').click();
      document.querySelector('[data-fit-confirm]').click()`);
    assert.deepEqual(await fitState(), ['14.5',false,false], 'review keeps the adjusted pattern');
    await go('/taller-de-corcho/ropa/pieza-nora-violin/');
    assert.deepEqual(await fitState(), ['14.5',false,false], 'confirmation survives a reload');
    await ev('document.querySelector("[data-guide-print]").click()');
    assert.equal(await ev('document.querySelector("[data-print-dialog]").open'),true);
    await ev('window.dispatchEvent(new StorageEvent("storage",{key:null}))');
    assert.equal(await ev('document.querySelector("[data-print-dialog]").open'),false,'profile refresh clears stale preview');
    await increaseHeight();
    assert.deepEqual(await fitState(), ['14.5',true,true]);
    await ev('document.querySelector("[data-guide-reset]").click()');
    assert.deepEqual(await fitState(), ['12',false,false], 'reset fits the new 47 mm height');
    await ev('localStorage.clear()');
    await go('/taller-de-corcho/ropa/pieza-nora-violin/');
    await ev('document.querySelector("[data-guide-reset]").click()');
    assert.equal(await ev('document.querySelector("[data-guide-form] [name=pieceWidth]").value'),'11');
    const route='/taller-de-corcho/ropa/pieza-mago/';
    await go(route);
    assert.equal(await ev('document.querySelectorAll(".step-thumbnail use").length === document.querySelectorAll("[data-step-index]").length'),true,'each step has a drawing');
    assert.equal(await ev('Array.from(document.querySelectorAll(".step-thumbnail use")).every(use => {const target=document.querySelector(use.getAttribute("href"));return !!target && use.getBBox().width>0})'),true,'step drawings resolve');
    await ev('document.querySelectorAll("[data-step-select]")[document.querySelectorAll("[data-step-select]").length-1].click()');
    assert.equal(await ev('(()=>{const n=document.querySelector("[data-step-navigation]"),b=n.querySelector("[aria-current=step]"),r=b.getBoundingClientRect(),v=n.getBoundingClientRect();return r.left>=v.left-1 && r.right<=v.right+1})()'),true,'current drawing stays in view');
    await ev('document.querySelector("[data-step-select]").click()');
    const originalFelt = await ev('document.querySelector("[data-material-label]").textContent');
    await ev(`(()=>{const input=document.querySelector('[data-guide-form] [name=pieceWidth]');
      input.value='140';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.notEqual(await ev('document.querySelector("[data-material-label]").textContent'), originalFelt, 'Felt size follows measurements');
    await ev('document.querySelector("[data-guide-reset]").click()');
    assert.equal(await ev('document.querySelector("[data-material-label]").textContent'), originalFelt, 'Felt size resets');
    await ev('document.querySelectorAll("[data-step-select]")[2].click();document.querySelector("[data-step-next]").click()');
    assert.equal(await ev('document.querySelectorAll(".step-done").length === 1'),true);
    await send('Page.navigate',{url:origin+'/taller-de-corcho/'});
    const card = '[data-home-guide=ropa-hat-mago]';
    for(let i=0;i<100;i++){
      if(await ev(`document.querySelector('${card} a')?.hash === '#pasos'`)) break;
      await sleep(100);
    }
    assert.equal(await ev(`document.querySelector('${card} a').hash`),'#pasos','return directly to assembly');
    assert.equal(await ev(`document.querySelector('${card} .workshop-progress-ring').getAttribute('stroke-dasharray')`),'12.5 100','one of eight steps');
    await ev(`document.querySelector('${card} a').click()`);
    for(let i=0;i<100;i++){
      if(await ev('location.hash === "#pasos" && document.readyState === "complete" && !!document.querySelector(".steps-interactive")')) break;
      await sleep(100);
    }
    await sleep(250);
    assert.equal(await ev(`(() => {
      const r=document.querySelector('[data-step-index="3"]').getBoundingClientRect();
      return r.height > 0 && r.top >= 0 && r.top < innerHeight;
    })()`),true,'saved step is in view');
    assert.equal(await ev('document.querySelector("[data-step-status]").textContent.includes("Paso 4")'),true);
    assert.equal(await ev('document.querySelectorAll(".step-done").length'),1);
    assert.equal(await ev('document.querySelector("[data-step-progress]").getAttribute("aria-valuenow")'),'1','progress reflects completed steps');
    const original = await ev('document.querySelector("[data-cork-card][aria-pressed=true]").dataset.corkCard');
    await ev('document.querySelector("[data-cork-add]").click();document.querySelector("[data-custom-cork]").click();document.querySelector(".close-editor button").click()');
    assert.equal(await ev('document.querySelectorAll(".step-done").length === 0'),true);
    await ev('Array.from(document.querySelectorAll("[data-cork-card]")).find(card=>card.dataset.corkCard==='+JSON.stringify(original)+').click()');
    assert.equal(await ev('document.querySelectorAll(".step-done").length === 1'),true);
    await ev('document.querySelector("[data-show-all-steps]").click()');
    assert.equal(await ev('document.querySelectorAll("[data-step-index]:not([hidden])").length'),await ev('document.querySelectorAll("[data-step-index]").length'));
    await ev('document.querySelector("[data-show-all-steps]").click()');
    const count=await ev('document.querySelectorAll("[data-step-index]").length');
    for(let i=0;i<count;i++){
      await ev('document.querySelectorAll("[data-step-select]")['+i+'].click();document.querySelector("[data-step-next]").click()');
    }
    assert.equal(await ev('!document.querySelector("[data-step-finish]").hidden'),true);
    await send('Page.navigate',{url:origin+'/taller-de-corcho/'});
    let homeReady=false;
    for(let i=0;i<100;i++){
      homeReady=await ev('location.pathname === "/taller-de-corcho/" && document.readyState === "complete" && document.querySelector("[data-home-guide=ropa-hat-mago] [data-category-resume]")?.textContent === "Ver resultado"');
      if(homeReady) break;
      await sleep(100);
    }
    assert.ok(homeReady,'La portada muestra el progreso de la guía');
    assert.equal(await ev(`document.querySelector('${card} .is-complete .workshop-earned').getBoundingClientRect().width > 0`),true,'completion star');
    await ev(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2',JSON.stringify({
      activeId:'primer-corcho', profiles:[{id:'primer-corcho',pendingFits:['ropa-hat-mago'],
        overrides:{'ropa-hat-mago':{pieceWidth:140}}}]
    })); dispatchEvent(new StorageEvent('storage',{key:'lvc:v1:guest:taller:corchos:v2'}))`);
    assert.deepEqual(await ev(`[
      document.querySelector('${card} a').hash,
      document.querySelector('${card} [data-category-resume]').textContent,
      document.querySelector('${card} .needs-review .workshop-icon').getBoundingClientRect().width > 0
    ]`),['#plantilla','Revisar medidas',true],'pending adjustments take priority over a finished journey');
    await ev('localStorage.clear();dispatchEvent(new StorageEvent("storage",{key:null}))');
    assert.equal(await ev(`document.querySelector('${card} a').hash`),'','fresh guide opens at the top');
    console.log('Guías del catálogo · '+width+' px');
  }
} finally {ws?.close();browser.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
