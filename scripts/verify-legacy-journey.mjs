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
    const route='/taller-de-corcho/ropa/pieza-mago/';
    await go(route);
    const originalFelt = await ev('document.querySelector("[data-material-label]").textContent');
    await ev(`(()=>{const input=document.querySelector('[data-guide-form] [name=pieceWidth]');
      input.value='140';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.notEqual(await ev('document.querySelector("[data-material-label]").textContent'), originalFelt, 'Felt size follows measurements');
    await ev('document.querySelector("[data-guide-reset]").click()');
    assert.equal(await ev('document.querySelector("[data-material-label]").textContent'), originalFelt, 'Felt size resets');
    await ev('document.querySelectorAll("[data-step-select]")[2].click();document.querySelector("[data-step-next]").click()');
    assert.equal(await ev('document.querySelector("[data-step-status]").textContent.includes("1 hecho")'),true);
    await go(route);
    assert.equal(await ev('document.querySelector("[data-step-status]").textContent.includes("Paso 4")'),true);
    assert.equal(await ev('document.querySelectorAll(".step-done").length'),1);
    const original = await ev('document.querySelector("[data-cork-select]").value');
    await ev('document.querySelector("[data-cork-add]").click()');
    assert.equal(await ev('document.querySelector("[data-step-status]").textContent.includes("0 hechos")'),true);
    await ev('(()=>{const s=document.querySelector("[data-cork-select]");s.value='+JSON.stringify(original)+';s.dispatchEvent(new Event("change",{bubbles:true}));})()');
    assert.equal(await ev('document.querySelector("[data-step-status]").textContent.includes("1 hecho")'),true);
    await ev('document.querySelector("[data-show-all-steps]").click()');
    assert.equal(await ev('document.querySelectorAll("[data-step-index]:not([hidden])").length'),await ev('document.querySelectorAll("[data-step-index]").length'));
    await ev('document.querySelector("[data-show-all-steps]").click()');
    const count=await ev('document.querySelectorAll("[data-step-index]").length');
    for(let i=0;i<count;i++){
      await ev('document.querySelectorAll("[data-step-select]")['+i+'].click();document.querySelector("[data-step-next]").click()');
    }
    assert.equal(await ev('!document.querySelector("[data-step-finish]").hidden'),true);
    await send('Page.navigate',{url:origin+'/taller-de-corcho/ropa/'});
    let catalogReady=false;
    for(let i=0;i<100;i++){
      catalogReady=await ev('location.pathname === "/taller-de-corcho/ropa/" && document.readyState === "complete" && !!document.querySelector("[data-card-journey]:not([hidden])")');
      if(catalogReady) break;
      await sleep(100);
    }
    assert.ok(catalogReady,'El catálogo muestra el progreso');
    await ev('document.querySelector(".category-more-guides summary").click()');
    assert.equal(await ev('document.querySelector("[data-guide-id=ropa-hat-mago] [data-card-journey-action]").textContent'), 'Ver resultado');
    await ev('localStorage.clear()');
    console.log('Guías del catálogo · '+width+' px');
  }
} finally {ws?.close();browser.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
