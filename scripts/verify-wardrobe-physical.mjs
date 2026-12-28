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
    await ev('localStorage.clear()');
    console.log('Armario y guías físicas · '+width+' px');
  }
} finally {ws?.close();browser.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
