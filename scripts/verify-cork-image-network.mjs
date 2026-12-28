import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const chrome = process.env.CHROME_BIN || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
if (!chrome) throw Error('Define CHROME_BIN.');
const origin = new URL(process.env.CORK_PREVIEW_URL || 'http://localhost:4321').origin;
const dir = mkdtempSync(join(tmpdir(),'cork-images-'));
const browser = spawn(chrome,['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
let socket;
try {
  const portFile = join(dir,'DevToolsActivePort');
  for (let i=0;i<100 && !existsSync(portFile);i++) await sleep(100);
  const port = readFileSync(portFile,'utf8').split('\n')[0];
  const target = await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'}).then(response => response.json());
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { socket.onopen=resolve; socket.onerror=reject; });
  let id=0;
  const pending=new Map(), images=new Map();
  socket.onmessage=event => {
    const message=JSON.parse(event.data);
    if (message.method === 'Network.responseReceived') {
      const response=message.params.response;
      if (response.mimeType?.startsWith('image/') && response.url.startsWith(origin+'/')) {
        images.set(message.params.requestId,{url:response.url,loaderId:message.params.loaderId,bytes:0});
      }
    }
    if (message.method === 'Network.loadingFinished') {
      const image=images.get(message.params.requestId);
      if (image) image.bytes=message.params.encodedDataLength;
    }
    if (pending.has(message.id)) {
      const [resolve,reject]=pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(Error(message.error.message)) : resolve(message.result);
    }
  };
  const send=(method,params={}) => new Promise((resolve,reject) => {
    const n=++id;
    pending.set(n,[resolve,reject]);
    socket.send(JSON.stringify({id:n,method,params}));
  });
  const evaluate=async expression => {
    const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled',{cacheDisabled:true});
  for (const width of [390,1280]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
    for (const path of ['/taller-de-corcho/','/taller-de-corcho/ropa/corona/','/taller-de-corcho/ropa/pieza-jardin/','/taller-de-corcho/bases/base-de-carton/']) {
      images.clear();
      const {loaderId}=await send('Page.navigate',{url:origin+path});
      assert.ok(loaderId,'Navigation must create a document: '+path);
      let ready=false;
      for (let i=0;i<100;i++) {
        ready=await evaluate('location.pathname === '+JSON.stringify(path)+' && document.readyState === "complete" && !!document.querySelector(".craft-shell, .workshop-shell")');
        if (ready) break;
        await sleep(100);
      }
      assert.ok(ready,'Page did not load: '+path);
      await sleep(900);
      // Requests from the previous page can finish after navigation starts.
      const rows=[...images.values()].filter(image => image.loaderId === loaderId);
      assert.ok(rows.length && rows.every(image => image.bytes > 0),'Image requests must finish: '+path);
      const bytes=rows.reduce((sum,image) => sum+image.bytes,0);
      const budget=width<600 ? 200*1024 : 450*1024;
      assert.ok(bytes <= budget, width+' px '+path+' uses '+Math.ceil(bytes/1024)+' KiB');
      const avatar=await evaluate('Array.from(document.querySelectorAll(".profile-link [data-cork] image[href]")).every(image=>image.getAttribute("href").startsWith("/armario/thumbs/160/"))');
      assert.ok(avatar,'Header avatar must use thumbnails');
      console.log(width+' px · '+path+' · '+Math.ceil(bytes/1024)+' KiB · '+rows.length+' imágenes');
      if (path === '/taller-de-corcho/') {
        await evaluate('document.querySelector(".footer-scene").scrollIntoView()');
        for (let i=0;i<50 && !await evaluate('!!document.querySelector(".footer-scene > img")');i++) await sleep(100);
        assert.ok(await evaluate('document.querySelector(".footer-scene > img").decode().then(() => document.querySelector(".footer-scene > img").naturalWidth > 0)'),'Footer image loads on approach');
      }
    }
  }
} finally {
  socket?.close(); browser.kill();
  await sleep(300);
  try { rmSync(dir,{recursive:true,force:true}); } catch {}
}
