import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import {workshopGuides} from '../apps/web/src/lib/cork-guides.mjs';
import {guideHref} from '../apps/web/src/lib/workshop-catalog.mjs';
import {craftProjects} from '../apps/web/src/lib/craft-projects.mjs';

const chrome = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(existsSync);
if (!chrome) throw Error('Define CHROME_BIN.');
const dir = mkdtempSync(join(tmpdir(), 'cork-live-print-'));
const browser = spawn(chrome, ['--headless','--disable-gpu','--no-first-run',
  '--remote-debugging-port=0','--user-data-dir=' + join(dir, 'profile'),'about:blank'], {stdio:'ignore'});
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws;
try {
  const portFile = join(dir, 'profile', 'DevToolsActivePort');
  for (let i=0; i<100 && !existsSync(portFile); i++) await sleep(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const target = await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', {method:'PUT'}).then(r => r.json());
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { ws.onopen=resolve; ws.onerror=reject; });
  let id=0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data), task = pending.get(message.id);
    if (!task) return;
    pending.delete(message.id);
    message.error ? task.reject(Error(message.error.message)) : task.resolve(message.result);
  };
  const send = (method, params={}) => new Promise((resolve,reject) => {
    const key=++id; pending.set(key,{resolve,reject}); ws.send(JSON.stringify({id:key,method,params}));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const origin = process.env.CORK_PREVIEW_URL || 'http://localhost:4321';
  const illustratedGuides = workshopGuides.filter(guide => !craftProjects.some(project => project.guideId === guide.id));
  const routes = [
    ['ropa/pieza-jardin/', 'main'],
    ['ropa/pieza-jardin/', 'flower'],
    ['extremidades/brazos-con-manos/', 'main'],
    ['caras/cara-pintada/', 'main'],
    ['bases/base-de-carton/', 'main'],
    ['bases/base-de-carton/', 'collar'],
    ['bases/base-de-carton/', 'braces'],
    ...illustratedGuides.flatMap(guide => {
      const route=guideHref(guide.id).replace('/taller-de-corcho/','');
      const extra=['bow','glasses','pinafore','top-hat','feather-hat'].includes(guide.patternKind);
      return extra ? [[route,'guide'],[route,'extra']] : [[route,'guide']];
    }),
    ['ropa/corona/', 'legacy'],
  ];
  await send('Page.enable');
  for (const [caseIndex, [route, part]] of routes.entries()) {
    if (part === 'legacy') {
      await evaluate(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2',JSON.stringify({
        activeId:'grande',profiles:[{id:'grande',name:'Grande',circumference:400,bodyHeight:100,fitRevision:0,overrides:{}}]
      }))`);
    }
    const path = '/taller-de-corcho/' + route;
    const query='?qa-print=' + caseIndex;
    await send('Page.navigate',{url:origin + path + query});
    let ready=false;
    for (let i=0; i<100; i++) {
      ready=await evaluate('location.pathname === ' + JSON.stringify(path) + ' && location.search === ' + JSON.stringify(query) + ' && document.readyState === "complete" && !!document.querySelector("[data-print-dialog]")');
      if (ready) break;
      await sleep(100);
    }
    assert.ok(ready, route + ' cargada');
    if (['legacy','guide','extra'].includes(part)) {
      await evaluate('document.querySelector("' + (part === 'extra' ? '[data-extra-print]' : '[data-guide-print]') + '").click()');
    } else {
      if (route.startsWith('ropa/pieza-jardin/')) {
        await evaluate(`(()=>{const input=document.querySelector('[data-strap-measure]');input.value='40';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      }
      if (route.startsWith('bases/')) {
        await evaluate(`(()=>{const input=document.querySelector('[data-base-measure]');input.value='75';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      }
      if (route.startsWith('extremidades/')) {
        await evaluate(`(()=>{const input=document.querySelector('[data-arm-band-measure]');input.value='75';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      }
      await evaluate('document.querySelector("[data-open-pattern]").click();document.querySelector("[data-print-part=' + part + ']").click()');
    }
    const count = await evaluate('document.querySelectorAll("[data-pattern-pages] .pattern-sheet").length');
    assert.ok(count > 0, route + ' genera hojas');
    assert.equal(await evaluate('document.querySelector("[data-print-dialog]").open'),true);
    const pdf = join(dir, 'case-' + caseIndex + '.pdf');
    const output = await send('Page.printToPDF',{preferCSSPageSize:true,printBackground:false});
    writeFileSync(pdf,Buffer.from(output.data,'base64'));
    const info = execFileSync('pdfinfo',[pdf],{encoding:'utf8'});
    assert.equal(Number(/Pages:\s+(\d+)/.exec(info)?.[1]),count,route + ' · páginas reales');
    const raster = join(dir, 'raster');
    execFileSync('pdftoppm',['-f','1','-l','1','-r','254','-singlefile',pdf,raster]);
    const ppm = readFileSync(raster + '.ppm');
    const header = /^P6\s+(\d+)\s+(\d+)\s+255\s/.exec(ppm.subarray(0,100).toString('ascii'));
    assert.ok(header, route + ' · raster válido');
    const width=Number(header[1]), height=Number(header[2]), offset=header[0].length;
    let found=false;
    for (let y=Math.floor(height*.78); y<height*.94 && !found; y++) {
      let run=0;
      for (let x=20; x<340; x++) {
        const i=offset+(y*width+x)*3;
        if (ppm[i]<100 && ppm[i+1]<100 && ppm[i+2]<100) run++;
        else { if (run>=202 && run<=206) found=true; run=0; }
      }
    }
    assert.ok(found, route + ' · línea de control de 20 mm a escala');
    console.log(route + part + ' · ' + count + ' hojas reales');
  }
} finally {
  ws?.close(); browser.kill();
  await sleep(300);
  try { rmSync(dir,{recursive:true,force:true}); } catch {}
}
