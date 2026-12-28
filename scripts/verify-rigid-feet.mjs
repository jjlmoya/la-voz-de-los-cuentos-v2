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
  const route=new URL('/taller-de-corcho/bases/pies-rigidos/',process.env.CORK_PREVIEW_URL || 'http://localhost:4321').href;
  async function load(){await send('Page.navigate',{url:route});for(let i=0;i<100;i++){if(await ev('document.readyState==="complete" && document.querySelector("[data-feet]")?.dataset.ready === "true"'))return;await sleep(100)}throw Error('load timeout')}
  await send('Page.enable');await send('Runtime.enable');
  for(const width of [320,390,1280]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});await load();
    await ev('localStorage.clear()');await load();
    assert.equal(await ev('document.querySelector("[data-shoe]").textContent'),'21 × 10 × 8 mm');
    assert.equal(await ev('document.documentElement.scrollWidth <= innerWidth'),true,'overflow '+width);
    const nav=await ev('Array.from(document.querySelectorAll(".step-dots [data-jump]")).map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})');
    assert.ok(nav.every(b=>b.w>=44 && b.h>=44),'step targets remain tappable');
    if(width===390) assert.ok(nav.every(b=>Math.abs(b.y-nav[0].y)<1),'all seven steps fit on one row');
    if(width===320) assert.equal(new Set(nav.map(b=>b.y)).size,2,'small screens use two balanced rows');

    await ev('document.querySelectorAll("[data-jump]")[1].click();document.querySelectorAll(".step-help summary")[0].click()');
    assert.equal(await ev('document.querySelectorAll(".step-help")[0].open'),true,'troubleshooting opens');
    await ev('document.querySelectorAll("[data-jump]")[0].click()');
    await ev('document.querySelectorAll("[data-jump]")[0].click()');

    await ev('document.querySelector("[data-open=template]").click()');
    assert.equal(await ev('document.querySelector("[data-dialog=template]").open'),true);
    assert.equal(await ev('document.querySelectorAll("[data-dialog=template] .template-shoes .template-shoe").length'),2);
    await ev('document.querySelector("[data-dialog=template] .template-assembly-part summary").click()');
    const alignment=await ev('(()=>{const box=s=>{const r=document.querySelector("[data-dialog=template] "+s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};return [1,2].map(n=>[box(".assembly-shoes .template-shoe:nth-child("+n+") i"),box(".assembly-cork .template-holes i:nth-child("+n+")")])})()');
    for (const [shoe,hole] of alignment) assert.ok(Math.hypot(shoe[0]-hole[0],shoe[1]-hole[1])<2,'assembly centers align');
    await send('Emulation.setEmulatedMedia',{media:'print'});
    const printed=await ev('(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return {square:q(".print-square").width,cork:q(".feet-print .template-cork").width,shoe:q(".feet-print .template-shoe").height}})()');
    assert.ok(Math.abs(printed.square-20*96/25.4)<1,'20 mm calibration square');
    assert.ok(Math.abs(printed.cork-75/Math.PI*96/25.4)<1,'cork print diameter');
    assert.ok(Math.abs(printed.shoe-21*96/25.4)<1,'shoe print length');
    await send('Emulation.setEmulatedMedia',{media:''});
    const pdf=await send('Page.printToPDF',{preferCSSPageSize:true,displayHeaderFooter:false});
    const bytes=Buffer.from(pdf.data,'base64').toString('latin1');
    assert.equal((bytes.match(/\/Type\s*\/Page\b/g)||[]).length,1,'template fits one PDF page');
    const mediaBox=bytes.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
    assert.ok(mediaBox && Math.abs(Number(mediaBox[1])-595.28)<2 && Math.abs(Number(mediaBox[2])-841.89)<2,'A4 PDF');


    await ev('document.querySelector("[data-dialog=template] [data-close]").click()');
    await ev('document.querySelector("[data-open=kit]").click()');
    assert.equal(await ev('document.querySelector("[data-dialog=kit]").open'),true);
    await ev('document.querySelector("[data-dialog=kit] [data-close]").click();document.querySelector("[data-open=measure]").click()');
    await ev('document.querySelector("[data-edit-current]").click();(()=>{const input=document.querySelector("[data-measure-form] [name=circumference]");input.value="90";input.dispatchEvent(new Event("input",{bubbles:true}))})();document.querySelector("dialog.cork-editor-container").close();document.querySelector("[data-dialog=measure] [data-close]").click()');
    assert.equal(await ev('document.querySelector("[data-shoe]").textContent'),'25 × 12 × 8 mm');
    await ev('document.querySelector("[data-open=template]").click()');
    const template=await ev('(()=>{const q=s=>document.querySelector(s).getBoundingClientRect();return {width:q(".rigid-template-preview .template-shoe").width,spacing:(q(".rigid-template-preview .template-holes i:nth-child(2)").left-q(".rigid-template-preview .template-holes i:first-child").left)}})()');
    assert.ok(Math.abs(template.width-12*96/25.4*1.5)<1,'preview follows cork width');
    assert.ok(Math.abs(template.spacing-13*96/25.4*1.5)<1,'preview follows hole spacing');
    await ev('document.querySelector("[data-dialog=template] [data-close]").click()');

    await ev('document.querySelector("[data-next]").click();document.querySelector("[data-next]").click()');
    assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Paso 3 de 7');
    await load();assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Paso 3 de 7','resume');
    await ev('document.querySelector("[data-open=measure]").click();document.querySelector("[data-cork-add]").click();document.querySelector("[data-preset]").click()');
    assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Paso 1 de 7','new cork starts independently');
    await ev('document.querySelectorAll("[data-cork-card]")[0].click();document.querySelector("[data-dialog=measure] [data-close]").click()');
    assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Paso 3 de 7','previous cork resumes');

    await ev('for(let i=0;i<5;i++)document.querySelector("[data-next]").click()');
    assert.equal(await ev('document.querySelector("[data-finished]").hidden'),false);
    assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Comprobar montaje');
    await ev('document.querySelectorAll("[data-foot-check]")[0].click()');
    assert.equal(await ev('document.querySelector("[data-finish-status]").textContent'),'1 de 3 pruebas');
    await load();
    assert.equal(await ev('document.querySelectorAll("[data-foot-check]")[0].checked'),true,'partial checks persist');
    await ev('document.querySelectorAll("[data-foot-check]")[1].click();document.querySelectorAll("[data-foot-check]")[2].click()');
    assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Montaje comprobado');

    await ev('document.querySelector("[data-restart]").click()');
    assert.equal(await ev('document.querySelector("[data-count]").textContent'),'Paso 1 de 7');
    await ev('for(let i=0;i<7;i++)document.querySelector("[data-next]").click()');
    assert.equal(await ev('document.querySelectorAll("[data-foot-check]:checked").length'),0,'restart clears checks');

    await ev('document.querySelector("[data-open=measure]").click();document.querySelector("[data-edit-current]").click();(()=>{const input=document.querySelector("[data-measure-form] [name=circumference]");input.value="150";input.dispatchEvent(new Event("input",{bubbles:true}))})();document.querySelector("dialog.cork-editor-container").close();document.querySelector("[data-dialog=measure] [data-close]").click()');
    assert.equal(await ev('document.querySelector("[data-warning]").hidden'),false);
    assert.equal(await ev('document.querySelector("[data-next]").disabled'),true);
    assert.equal(await ev('Array.from(document.querySelectorAll("[data-jump]")).every(b=>b.disabled)'),true,'invalid size blocks step navigation');

    console.log('OK '+width+'px');
  }
  assert.deepEqual(errors,[]);
}finally{ws?.close();chrome.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
