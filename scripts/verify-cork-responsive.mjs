import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const chrome = process.env.CHROME_BIN || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(existsSync);
if (!chrome) throw new Error('Define CHROME_BIN con la ruta de Chrome o Chromium.');
const origin = process.env.CORK_PREVIEW_URL || 'http://localhost:4321';
const dir = mkdtempSync(join(tmpdir(), 'cork-responsive-'));
const browser = spawn(chrome, ['--headless','--disable-gpu','--no-first-run','--no-default-browser-check',
  '--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'], {stdio:'ignore'});
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let socket, exited = false;
browser.on('exit', () => { exited = true; });
try {
  const portFile = join(dir,'DevToolsActivePort');
  for (let i=0; i<100 && !existsSync(portFile) && !exited; i++) await sleep(100);
  if (!existsSync(portFile)) throw new Error('Chrome no abrió el puerto de pruebas.');
  const port = readFileSync(portFile,'utf8').split('\n')[0];
  const target = await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { socket.onopen=resolve; socket.onerror=reject; });
  let id=0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) return;
    const {resolve,reject,timer} = pending.get(message.id);
    clearTimeout(timer); pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
  };
  function send(method, params={}) {
    return new Promise((resolve,reject) => {
      const key=++id;
      const timer=setTimeout(()=>{pending.delete(key);reject(new Error('Tiempo agotado · '+method));},15000);
      pending.set(key,{resolve,reject,timer});
      socket.send(JSON.stringify({id:key,method,params}));
    });
  }
  async function evaluate(expression) {
    const result = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }
  await send('Page.enable'); await send('Runtime.enable');
  const routes = [
    '/taller-de-corcho/','/taller-de-corcho/medidas/','/taller-de-corcho/materiales/',
    '/taller-de-corcho/ropa/pieza-33847e/','/taller-de-corcho/ropa/pieza-luna/',
    '/taller-de-corcho/ropa/pieza-mago/','/taller-de-corcho/ropa/pieza-panuelo/','/taller-de-corcho/ropa/pieza-rey-calzones/','/taller-de-corcho/ropa/pieza-chaleco-tupi/','/taller-de-corcho/ropa/pieza-capa-carlota/','/taller-de-corcho/ropa/corona/','/taller-de-corcho/ropa/pieza-jardin/','/taller-de-corcho/ropa/pieza-7452ad/',
    '/taller-de-corcho/caras/cara-pintada/','/taller-de-corcho/bases/base-de-carton/',
    '/taller-de-corcho/extremidades/brazos-con-manos/',
  ];
  for (const width of [320,390,768,1280]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width<600});
    await send('Emulation.setTouchEmulationEnabled',{enabled:width<600});
    for (const route of routes) {
      const navigation = await send('Page.navigate',{url:origin+route});
      if (navigation.errorText) throw new Error(route+' · '+navigation.errorText);
      let ready=false;
      for (let i=0; i<100; i++) {
        ready=await evaluate(`location.pathname === ${JSON.stringify(route)} && document.readyState === 'complete' && !!document.querySelector('main') && (!document.querySelector('[data-step-navigation]') || !document.querySelector('[data-step-navigation]').hidden)`);
        if (ready) break;
        await sleep(100);
      }
      assert.ok(ready,route+' · la página y sus controles deben estar listos');
      const layout = await evaluate(`(() => {
        const root=document.documentElement;
        const overflow=[...document.querySelectorAll('main *')].filter(el=>{
          const r=el.getBoundingClientRect(), style=getComputedStyle(el);
          return r.width>0 && r.right>innerWidth+2 && style.position!=='absolute' && style.position!=='fixed' && !el.closest('svg');
        }).slice(0,5).map(el=>el.tagName+'.'+String(el.className).slice(0,65));
        return {viewport:innerWidth,scroll:root.scrollWidth,overflow};
      })()`);
      assert.equal(layout.viewport,width,route+' · ancho de pantalla');
      assert.ok(layout.scroll <= width+1,route+' · '+width+' px · ancho '+layout.scroll+' · '+layout.overflow.join(', '));
      if (route.includes('/ropa/pieza-33847e/') || route.includes('/ropa/pieza-luna/')) {
        const expected = route.includes('pieza-luna') ? 'moon' : 'flower';
        const checked = await evaluate(`(() => {
          const section=document.querySelector('[data-guide]');
          const ids=[...section.querySelectorAll('svg [id]')].map(el=>el.id);
          const references=[...section.querySelectorAll('svg use')];
          const svgValid=new Set(ids).size===ids.length && references.every(el=>{const target=document.getElementById((el.getAttribute('href')||'').slice(1));return el.closest('.step-thumbnail') ? target?.matches('svg.cork-art') : target?.tagName.toLowerCase()==='symbol'});
          const input=section.querySelector('input[name="garmentHeight"]');
          const preview=section.querySelector('[data-guide-path]');
          const before=preview.getAttribute('d');
          input.value=String(Number(input.value)+1);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          const changed=preview.getAttribute('d')!==before;
          section.querySelector('[data-guide-print]').click();
          const dialog=document.querySelector('[data-print-dialog]');
          const printed=dialog.open && dialog.querySelector('.pattern-legend')?.textContent.includes('B y C Espalda');
          dialog.querySelector('[data-print-close]').click();
          return section.dataset.dressMotif===${JSON.stringify(expected)} && changed && printed && !dialog.open;
        })()`);
        assert.ok(checked,route+' · bordado, medidas y vista de impresión');
      }
      if (route.includes('/ropa/pieza-mago/')) {
        const checked = await evaluate(`(() => {
          const section=document.querySelector('[data-guide]');
          const ids=[...section.querySelectorAll('svg [id]')].map(el=>el.id);
          const input=section.querySelector('input[name="wizardBrimWidth"]');
          const preview=section.querySelector('[data-guide-path]');
          const before=preview.getAttribute('d');
          input.value=String(Number(input.value)+1);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          section.querySelector('[data-step-select="5"]').click();
          const step=!section.querySelector('[data-step-index="5"]').hidden;
          section.querySelector('[data-guide-print]').click();
          const dialog=document.querySelector('[data-print-dialog]');
          const printed=dialog.open && dialog.querySelector('.pattern-legend')?.textContent.includes('Ala ×2');
          dialog.querySelector('[data-print-close]').click();
          return new Set(ids).size===ids.length && preview.getAttribute('d')!==before && step && printed && !dialog.open;
        })()`);
        assert.ok(checked,route+' · ala, medidas e impresión');
      }
      if (route.includes('/ropa/pieza-panuelo/')) {
        const checked = await evaluate(`(() => {
          const section=document.querySelector('[data-guide]');
          const ids=[...section.querySelectorAll('svg [id]')].map(el=>el.id);
          const input=section.querySelector('input[name="scarfTailLength"]');
          const preview=section.querySelector('[data-guide-path]');
          const before=preview.getAttribute('d');
          input.value=String(Number(input.value)+1);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          section.querySelector('[data-step-select="5"]').click();
          const step=!section.querySelector('[data-step-index="5"]').hidden;
          section.querySelector('[data-guide-print]').click();
          const dialog=document.querySelector('[data-print-dialog]');
          const printed=dialog.open && dialog.querySelector('.pattern-legend')?.textContent.includes('D Nudo');
          dialog.querySelector('[data-print-close]').click();
          return new Set(ids).size===ids.length && preview.getAttribute('d')!==before && step && printed && !dialog.open;
        })()`);
        assert.ok(checked,route+' · nudo, medidas e impresión');
      }
      if (route.includes('/ropa/pieza-rey-calzones/')) {
        const checked = await evaluate(`(() => {
          const section=document.querySelector('[data-guide]');
          const ids=[...section.querySelectorAll('svg [id]')].map(el=>el.id);
          const input=section.querySelector('input[name="pieceWidth"]');
          const preview=section.querySelector('[data-guide-path]');
          const before=preview.getAttribute('d');
          input.value=String(Number(input.value)+1);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          section.querySelector('[data-step-select="3"]').click();
          const step=!section.querySelector('[data-step-index="3"]').hidden;
          section.querySelector('[data-guide-print]').click();
          const dialog=document.querySelector('[data-print-dialog]');
          const printed=dialog.open && dialog.querySelector('.pattern-legend')?.textContent.includes('Cuerpo ×2');
          dialog.querySelector('[data-print-close]').click();
          return new Set(ids).size===ids.length && preview.getAttribute('d')!==before && step && printed && !dialog.open;
        })()`);
        assert.ok(checked,route+' · lunares, medidas e impresión');
      }
      if (route.includes('/ropa/pieza-chaleco-tupi/')) {
        const checked = await evaluate(`(() => {
          const section=document.querySelector('[data-guide]');
          const ids=[...section.querySelectorAll('svg [id]')].map(el=>el.id);
          const references=[...section.querySelectorAll('svg use')];
          const svgValid=new Set(ids).size===ids.length && references.every(el=>{const target=document.getElementById((el.getAttribute('href')||'').slice(1));return el.closest('.step-thumbnail') ? target?.matches('svg.cork-art') : target?.tagName.toLowerCase()==='symbol'});
          const input=section.querySelector('input[name="garmentHeight"]');
          const preview=section.querySelector('[data-guide-path]');
          const before=preview.getAttribute('d');
          input.value=String(Number(input.value)+1);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          section.querySelector('[data-step-select="6"]').click();
          const step=!section.querySelector('[data-step-index="6"]').hidden;
          section.querySelector('[data-guide-print]').click();
          const dialog=document.querySelector('[data-print-dialog]');
          const printed=dialog.open && dialog.querySelector('.pattern-legend')?.textContent.includes('Bolsillos ×2');
          dialog.querySelector('[data-print-close]').click();
          return svgValid && preview.getAttribute('d')!==before && step && printed && !dialog.open;
        })()`);
        assert.ok(checked,route+' · patrón, cierre e impresión');
      }
      if (route.includes('/ropa/pieza-capa-carlota/')) {
        const checked = await evaluate(`(() => {
          const section=document.querySelector('[data-guide]');
          const input=section.querySelector('input[name="pieceWidth"]');
          const preview=section.querySelector('[data-guide-path]');
          const before=preview.getAttribute('d');
          input.value=String(Number(input.value)+1);
          input.dispatchEvent(new Event('input',{bubbles:true}));
          section.querySelector('[data-step-select="4"]').click();
          const trim=section.querySelector('[data-step-index="4"] [data-step-value="capeTrimLength"]').textContent;
          section.querySelector('[data-guide-print]').click();
          const dialog=document.querySelector('[data-print-dialog]');
          const printed=dialog.open && dialog.querySelector('.pattern-legend')?.textContent.includes('Hoja grande ×4');
          dialog.querySelector('[data-print-close]').click();
          return preview.getAttribute('d')!==before && Number(trim)>Number(input.value) && printed && !dialog.open;
        })()`);
        assert.ok(checked,route+' · patrón, cordón e impresión');
      }
      if (route.includes('/materiales/')) {
        const links = await evaluate(`(() => {
          const links=[...document.querySelectorAll('.felt-shortcuts a, .felt-methods a')];
          return links.length === 5 && links.every(a => !!document.getElementById(a.hash.slice(1))) &&
            !!document.querySelector('.felt-supplies a[href*="/bases/"]');
        })()`);
        assert.ok(links,route+' · enlaces de materiales y técnicas');
        if (process.env.CORK_SCREENSHOT_DIR && width === 390) {
          const shot=await send('Page.captureScreenshot',{format:'png'});
          writeFileSync(join(process.env.CORK_SCREENSHOT_DIR,'materiales-movil.png'),Buffer.from(shot.data,'base64'));
        }
      }
      if (route.includes('/ropa/corona/')) {
        const step = await evaluate(`(() => {
          const button=document.querySelector('[data-step-select="3"]');
          if (!button) return false;
          button.click();
          return !document.querySelector('[data-step-index="3"]').hidden && document.querySelector('[data-step-index="0"]').hidden;
        })()`);
        assert.ok(step,route+' · navegación del paso 4');
        if (process.env.CORK_SCREENSHOT_DIR && width === 390) {
          await evaluate("document.querySelector('[data-step-index=\"3\"]').scrollIntoView({block:'start'})");
          await sleep(150);
          const shot=await send('Page.captureScreenshot',{format:'png'});
          writeFileSync(join(process.env.CORK_SCREENSHOT_DIR,'corona-movil.png'),Buffer.from(shot.data,'base64'));
        }
      }
      console.log(width+' px · '+route+' · correcto');
    }
  }
} finally {
  if (socket) socket.close();
  if (!exited) { browser.kill(); for (let i=0;i<30 && !exited;i++) await sleep(100); }
  rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}
