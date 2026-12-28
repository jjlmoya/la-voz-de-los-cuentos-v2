import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os'; import {join} from 'node:path'; import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'rigid-qa-'));
const chromePath=process.env.CHROME_BIN || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync);
if (!chromePath) throw Error('Define CHROME_BIN.');
const chrome=spawn(chromePath,['--headless','--disable-gpu','--no-first-run','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let ws;
try {
  for(let i=0;i<100&&!existsSync(join(dir,'DevToolsActivePort'));i++) await sleep(100);
  const port=readFileSync(join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];
  const target=await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  let id=0;const pending=new Map();const errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);if(pending.has(m.id)){const [r,j]=pending.get(m.id);pending.delete(m.id);m.error?j(Error(m.error.message)):r(m.result)}};
  const send=(method,params={})=>new Promise((r,j)=>{let n=++id;pending.set(n,[r,j]);ws.send(JSON.stringify({id:n,method,params}))});
  const ev=async expression=>{let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);return r.result.value};
  await send('Page.enable');await send('Runtime.enable');
  for(const width of [320,1280]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    for(const path of ['ropa/corona','bases/pies-rigidos','bases/base-de-carton','extremidades/manos-moldeadas','ropa/pieza-jardin']){
      const url=new URL('/taller-de-corcho/'+path+'/',process.env.CORK_PREVIEW_URL || 'http://localhost:4321').href;
      async function load(){
        await send('Page.navigate',{url});
        await sleep(350);
        for(let i=0;i<80;i++){
          if(await ev('document.readyState==="complete" && !!document.querySelector(".workshop-steps")'))return;
          await sleep(100);
        }
        throw Error(path);
      }
      await load();
      await ev('localStorage.clear()');
      await load();
      const last=await ev('document.querySelector(".workshop-steps button:last-child").dataset.jump');
      const current='document.querySelector(".workshop-steps [aria-current]")?.dataset.jump';
      await ev('document.querySelector(".workshop-steps button:last-child").click()');
      assert.equal(await ev(current),last,path);
      assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth+1'),true,path);
      assert.equal(await ev('document.querySelectorAll(".workshop-steps .is-done,.workshop-steps .step-done").length'),0,path);
      await load();
      assert.equal(await ev(current),last,path+' resume');
      await ev('document.querySelectorAll(".workshop-steps button")[1].click()');
      assert.equal(await ev(current),await ev('document.querySelectorAll(".workshop-steps button")[1].dataset.jump'));
      console.log(width,path);
    }
  }
  assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
