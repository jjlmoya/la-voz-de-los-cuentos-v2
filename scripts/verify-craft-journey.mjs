import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import { workshopGuides } from '../apps/web/src/lib/cork-guides.mjs';
import { guideHref } from '../apps/web/src/lib/workshop-catalog.mjs';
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
    const url = new URL(path, origin);
    await send('Page.navigate',{url:url.href});
    for(let i=0;i<100;i++){if(await ev('location.pathname === '+JSON.stringify(url.pathname)+' && location.search === '+JSON.stringify(url.search)+' && document.readyState === "complete" && !!document.querySelector(".craft-shell, .measure-panel") && (!document.querySelector("[data-craft-player]") || document.querySelector("[data-craft-player]").dataset.craftReady === "true")')) {await sleep(200);return;}await sleep(100)}
    throw Error('No cargó '+path);
  }
  await send('Page.enable');await send('Runtime.enable');
  const projects=[['ropa/pieza-jardin/',13],['caras/cara-pintada/',4],['extremidades/brazos-con-manos/',9],['bases/base-de-carton/',9]];
  for(const width of [320,390,1280]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600});
    await go('/taller-de-corcho/medidas/');
    assert.equal(await ev('document.querySelector(".workshop-back a").getAttribute("href")'),'/taller-de-corcho/','workshop return link');
    assert.equal(await ev('document.querySelector("[data-measure-pick=circumference]").getAttribute("aria-pressed")'),'true','contour selected');
    await ev('document.querySelector("[data-measure-pick=bodyHeight]").click()');
    assert.equal(await ev('document.activeElement.name'),'bodyHeight','visual height opens its input');
    assert.equal(await ev('document.querySelector("[data-focused-measure]").dataset.focusedMeasure'),'bodyHeight','height highlighted');
    await ev('document.querySelector("[data-measure-pick=circumference]").click()');
    assert.equal(await ev('document.activeElement.name'),'circumference','visual contour opens its input');
    const originalShape=await ev('document.querySelector("[data-cork-side]").getAttribute("d")');
    await ev(`(()=>{const input=document.querySelector('[name=circumference]');input.value='110';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.notEqual(await ev('document.querySelector("[data-cork-side]").getAttribute("d")'),originalShape,'live cork shape');
    assert.equal(await ev('document.querySelector("[data-visual-circumference]").textContent'),'110 mm','live circumference');
    await ev('localStorage.clear()');
    await ev('document.querySelector(".measure-help").open=true');
    assert.equal(await ev('document.querySelectorAll(".measure-help li").length'),3,'measurement steps');
    assert.equal(await ev('document.querySelector(".measure-help li img").decode().then(()=>document.querySelector(".measure-help li img").naturalWidth>0)'),true,'measurement photo');
    assert.equal(await ev('document.documentElement.scrollWidth > innerWidth + 1'),false,'measurement overflow');
    assert.equal(await ev('document.querySelectorAll("[data-cork-select]").length'),0,'no cork dropdown');
    const originalCard = await ev('document.querySelector("[data-cork-card][aria-pressed=true]").dataset.corkCard');
    await ev('document.querySelector("[data-cork-add]").click();document.querySelector("[data-custom-cork]").click()');
    assert.equal(await ev('document.querySelectorAll("[data-cork-card]").length'),2,'add visual cork card');
    await ev('document.querySelectorAll("[data-measure-adjust=bodyHeight]")[1].click()');
    assert.equal(await ev('document.querySelector("[name=bodyHeight]").value'),'46','height stepper');
    assert.equal(await ev('document.querySelector("[data-visual-height]").textContent'),'46 mm','live visual height');
    await ev('Array.from(document.querySelectorAll("[data-cork-card]")).find(card=>card.dataset.corkCard==='+JSON.stringify(originalCard)+').click()');
    assert.equal(await ev('document.querySelector("[name=bodyHeight]").value'),'45','switch restores original cork');
    await ev('document.querySelector("[data-cork-delete]").click();document.querySelector("[data-delete-yes]").click()');
    assert.equal(await ev('document.querySelectorAll("[data-cork-card]").length'),1,'delete visual cork card');
    await ev('localStorage.clear()');
    await go('/taller-de-corcho/');
    await go('/taller-de-corcho/ropa/pieza-jardin/');
    await ev('document.querySelector("[data-stage=materials] [data-material]").click();document.querySelectorAll("[data-jump]")[7].click();document.querySelector("[data-stage]:not([hidden]) [data-felt-help]").click()');
    assert.ok(await ev('document.querySelector("[data-material-count]").textContent.startsWith("1 de ")'),'material progress updates');
    assert.equal(await ev('document.querySelector("[data-felt-help-dialog]").open'),true,'sewing help opens');
    assert.equal(await ev('document.querySelector("[data-felt-prev]").disabled'),true,'first sewing step');
    await ev('document.querySelector("[data-felt-next]").click();document.querySelector("[data-felt-next]").click();document.querySelector("[data-felt-prev]").click()');
    assert.equal(await ev('document.querySelector("[data-felt-step=\\"1\\"]").hidden'),false,'sewing previous');
    await ev('document.querySelector("[data-felt-next]").click();document.querySelector("[data-felt-next]").click();document.querySelector("[data-felt-next]").click()');
    await sleep(100);
    assert.equal(await ev('!document.querySelector("[data-felt-help-dialog]").open && document.activeElement.matches("[data-felt-help]")'),true,'sewing help returns focus');
    assert.equal(await ev('document.querySelector("[data-stage=materials] [data-material]").checked'),true,'materials preserved');
    await go('/taller-de-corcho/');
    assert.equal(await ev('document.querySelector(".profile-link [data-cork] [id] image").getAttribute("href")'),'/armario/thumbs/160/corcho.webp','compact header cork');
    assert.equal(await ev('Array.from(document.querySelectorAll(".profile-link [data-cork] image[href]")).every(e=>e.getAttribute("href").startsWith("/armario/thumbs/160/"))'),true,'compact header clothing');
    const clothes = workshopGuides.filter(guide => guide.categoryId === 'ropa');
    const expectedClothingLinks = clothes.map(guide => guideHref(guide.id)).sort();
    assert.deepEqual(await ev('Array.from(document.querySelectorAll("#ropa .workshop-category-link"), a => a.getAttribute("href")).sort()'), expectedClothingLinks, 'all clothing opens directly from the home');
    assert.equal(await ev('document.querySelectorAll("[data-category-tile]").length'),4,'four photographed projects');
    for (const [category,project] of [['caras','cara'],['extremidades','brazos'],['bases','base']]) {
      assert.equal(await ev(`!!document.querySelector('#${category} h2') && document.querySelectorAll('#${category} [data-category-tile="${project}"]').length === 1`),true,'separate category '+category);
      const response=await fetch(origin+'/taller-de-corcho/'+category+'/',{redirect:'manual'});
      assert.equal(response.headers.get('location'),'/taller-de-corcho/#'+category,'category returns to its section');
    }
    for (const id of ['caras','extremidades','bases','ropa']) {
      const shortcut = await ev(`(() => {
        const link = document.querySelector('[data-shortcut="${id}"]');
        const rect = link.getBoundingClientRect();
        link.click();
        return [rect.width >= 44 && rect.height >= 44, !!link.querySelector('svg'), location.hash,
          document.querySelector(':target h2')?.textContent === link.textContent.trim()];
      })()`);
      assert.deepEqual(shortcut,[true,true,'#'+id,true],'illustrated shortcut to '+id);
      await sleep(80);
      assert.equal(await ev(`(() => {
        const rect=document.querySelector('#${id} .workshop-category-link').getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= innerHeight;
      })()`),true,'first project in view for '+id);
    }
    assert.equal(await ev('Array.from(document.querySelectorAll(".workshop-category-tile")).every(e=>e.getBoundingClientRect().width>0 && e.getBoundingClientRect().height>0)'),true,'all cards visible');
    assert.equal(await ev('Array.from(document.querySelectorAll(".workshop-category-picture")).every(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width/r.height-1.5)<0.02})'),true,'uniform image ratio');
    assert.equal(await ev('document.querySelectorAll(".workshop-home .workshop-more, .workshop-home [href*=mas-guias], .workshop-home .step-number").length'),0,'no intermediate catalogs or step labels');
    assert.equal(await ev('document.querySelectorAll(".workshop-home input[type=search], [data-workshop-query], [data-catalog-search]").length'),0,'no search');
    assert.equal(await ev('Array.from(document.querySelectorAll(".workshop-category-link img")).every(img=>img.srcset.length > 0)'),true,'responsive images');
    assert.equal(await ev('Array.from(document.querySelectorAll(".workshop-category-link")).every(link=>link.getAttribute("href").split("/").filter(Boolean).length===3)'),true,'direct project access');
    await send('Page.navigate',{url:origin+'/taller-de-corcho/catalogo/?q=sombrero'});
    let redirected=false;
    for(let i=0;i<100;i++){
      redirected=await ev('location.pathname === "/taller-de-corcho/" && location.search === "" && !!document.querySelector(".workshop-home")');
      if(redirected) break;
      await sleep(100);
    }
    assert.ok(redirected,'old catalog returns to the single home');
    await go('/taller-de-corcho/');
    assert.equal(await ev('getComputedStyle(document.querySelector(".backpack-toggle")).position'), 'relative', 'backpack stays clear of projects');
    await ev(`localStorage.setItem('lvc:v1:guest:taller:recorridos:v1:primer-corcho',
      JSON.stringify({peto:{revision:3,completed:[0,1],current:2}}));
      dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));`);
    assert.equal(await ev('document.querySelector("[data-category-tile=peto] [data-category-resume]").textContent'), 'Continuar', 'restored home progress');
    assert.equal(await ev('document.querySelector("[data-category-tile=peto] .workshop-category-link").getAttribute("href")'),'/taller-de-corcho/ropa/pieza-jardin/','resume opens project');
    await ev("localStorage.removeItem('lvc:v1:guest:taller:recorridos:v1:primer-corcho');dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));");
    for (const category of ['ropa','caras','extremidades','bases']) {
      const response = await fetch(origin + '/taller-de-corcho/' + category + '/', {redirect:'manual'});
      assert.equal(response.status, 302, 'old category redirects');
      assert.ok(response.headers.get('location').startsWith('/taller-de-corcho/#'), 'single home destination');
    }
    if (width === 390) {
      for (const [contour,expected] of [[75,'done'],[82,'2']]) {
        await ev(`localStorage.clear();
          localStorage.setItem('lvc:v1:guest:taller:recorridos:v1:primer-corcho',JSON.stringify({
            brazos:{revision:2,fitRevision:0,completed:[0,1,2,3,4,5,6],current:7,materials:[]}}));`);
        await go('/taller-de-corcho/extremidades/brazos-con-manos/?qa=measure-'+contour);
        await ev(`document.querySelector('[data-stage="0"] [data-next]').click()`);
        await ev(`(()=>{const e=document.querySelector('[data-arm-band-measure]');e.value='${contour}';e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
        await ev(`document.querySelector('[data-stage="1"] [data-next]').click()`);
        assert.equal(await ev('document.querySelector("[data-stage]:not([hidden])").dataset.stage'),expected,'restore only matching arm dimensions');
      }
      await ev('localStorage.clear()');
      await ev(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2',JSON.stringify({
        activeId:'primer-corcho',profiles:[{id:'primer-corcho',name:'Prueba',circumference:75,bodyHeight:45,
          overrides:{'ropa-coat-jardin':{strapWidth:20}}}]}));
        localStorage.setItem('lvc:v1:guest:taller:recorridos:v1:primer-corcho',JSON.stringify({
          peto:{revision:4,fitRevision:0,completed:[0,1,2,3],current:1,materials:[]}}));`);
      await go('/taller-de-corcho/ropa/pieza-jardin/?qa=strap-fit');
      assert.equal(await ev(`document.querySelector('[data-stage="1"] [data-next]').disabled`),true,'wide straps block progress');
      assert.equal(await ev('document.querySelector("[data-strap-width-details]").open'),true,'width correction visible');
      await ev('document.querySelector("[data-open-pattern]:not([disabled])").click()');
      assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),true,'wide straps block printing');
      await ev('document.querySelector("[data-picker-close]").click();(()=>{const e=document.querySelector("[data-strap-width]");e.value="3";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.equal(await ev('document.querySelector("[data-strap-width]").validity.valid'),true,'corrected width fits');
      assert.equal(await ev(`document.querySelector('[data-stage="1"] [data-next]').disabled`),true,'measurement still required');
      assert.equal(await ev('JSON.parse(localStorage.getItem("lvc:v1:guest:taller:recorridos:v1:primer-corcho")).peto.completed.length'),2,'cutting must be repeated after width change');
      await ev('(()=>{const e=document.querySelector("[data-strap-measure]");e.value="67";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.equal(await ev(`document.querySelector('[data-stage="1"] [data-next]').disabled`),false,'valid measurement and width allow progress');
      await ev('(()=>{const e=document.querySelector("[data-strap-measure]");e.value="";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
      assert.equal(await ev(`document.querySelector('[data-stage="1"] [data-next]').disabled`),true,'cleared strap measurement blocks progress');
      await ev(`document.querySelector('[data-stage="1"] [data-open-pattern]').click()`);
      assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),true,'cleared strap measurement blocks stale print');
      assert.equal(await ev('!JSON.parse(localStorage.getItem("lvc:v1:guest:taller:corchos:v2")).profiles[0].overrides["ropa-coat-jardin"].strapLength'),true,'cleared measurement is not saved');
      assert.equal(await ev('!document.querySelector("[data-measure-error]").hidden'),true,'measurement error is visible');
      await ev('document.querySelector("[data-picker-close]").click();(()=>{const e=document.querySelector("[data-strap-measure]");e.value="67";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
      await ev(`document.querySelector('[data-stage="1"] [data-open-pattern]').click()`);
      assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),false,'corrected pattern can print');
      await ev('document.querySelector("[data-print-part=main]").click()');
      assert.equal(await ev('document.querySelector("[data-print-dialog]").open'),true,'corrected template preview');
      await ev('document.querySelector("[data-print-close]").click();localStorage.clear()');
    }
    const selector = (value) => 'document.querySelector(' + JSON.stringify(value) + ')';
    for(const [route,total] of projects){
      await go('/taller-de-corcho/'+route);
      assert.equal(await ev('document.querySelectorAll("[data-stage][hidden] img[src], [data-stage][hidden] img[srcset]").length'),0,'inactive stage images stay unloaded');
      if (width < 600 && route.startsWith('ropa/')) assert.ok(await ev('Array.from(document.querySelectorAll(".workshop-steps button")).every(b=>b.getBoundingClientRect().right<=innerWidth && !b.disabled)'),'all thumbnails fit and are accessible');
      if (route.startsWith('ropa/')) {
        await ev(`localStorage.setItem('lvc:v1:guest:taller:recorridos:v1:primer-corcho',
          JSON.stringify({peto:{revision:3,completed:[0,1],current:2}}));
          dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));`);
        assert.equal(await ev(`!document.querySelector('[data-stage="2"]').hidden`), true, 'restored player');
        await ev("localStorage.removeItem('lvc:v1:guest:taller:recorridos:v1:primer-corcho');dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));");
      }
      const source=await ev('document.querySelector(".craft-steps img").src');
      assert.match(source,/\/160\//,'thumbnail '+route);
      const stageSource=await ev('document.querySelector("[data-stage=materials] img").decode().then(()=>document.querySelector("[data-stage=materials] img").currentSrc)');
      if(width < 600) assert.match(stageSource,/\/480\//,'mobile image '+route);
      const overflow=await ev('document.documentElement.scrollWidth > innerWidth + 1');
      assert.equal(overflow,false,route+' overflow');
      assert.equal(await ev('document.querySelectorAll("[data-stage]:not([hidden])").length'),1);
      assert.equal(await ev('Array.from(document.querySelectorAll(".craft-material-list label")).every(label=>!!label.querySelector("svg[aria-hidden=true]") && !!label.querySelector("input[type=checkbox]") && !!label.querySelector("[data-material-text]"))'),true,'illustrated materials '+route);
      await ev('document.querySelector("[data-stage=materials] [data-zoom-photo]").click()');
      assert.equal(await ev('document.querySelector("[data-photo-dialog]").open && !!document.querySelector("[data-photo-content] img")'),true,'photo zoom');
      assert.equal(await ev('document.documentElement.scrollWidth <= innerWidth + 1'),true,'zoom fits viewport');
      await ev('document.querySelector("[data-photo-close]").click()');
      assert.equal(await ev('!document.querySelector("[data-photo-dialog]").open'),true,'close photo zoom');
      assert.equal(await ev('new Promise(resolve=>requestAnimationFrame(()=>resolve(document.activeElement.matches("[data-zoom-photo]"))))'),true,'zoom restores focus');
      assert.equal(await ev('document.querySelector("[role=progressbar]").getAttribute("aria-valuenow")'),'0');
      await ev('document.querySelector("[data-show-steps]").click()');
      assert.equal(await ev('document.querySelector("[data-show-steps]").getAttribute("aria-expanded")'),'true');
      assert.equal(await ev('document.querySelector("[data-jump=\\"1\\"]").disabled'),false);
      await ev('document.querySelector("[data-material]").click()');
      if(await ev('!!document.querySelector("[data-open-pattern]")')){
        await ev('document.querySelector("[data-open-pattern]").click()');
        assert.equal(await ev('document.querySelector("[data-pattern-picker]").open'),true);
        if(route.startsWith('ropa/') || route.startsWith('bases/') || route.startsWith('extremidades/')) {
          assert.equal(await ev('document.querySelector("[data-measure-go]").getAttribute("aria-label")'), route.startsWith('bases/') ? 'Medir la base' : route.startsWith('extremidades/') ? 'Medir la banda' : 'Medir tirantes');
          assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),true);
          await ev('document.querySelector("[data-measure-go]").click()');
          await ev('document.querySelectorAll("[data-stage]")[1].querySelector("[data-next]").click()');
          await ev('(()=>{const e=document.querySelector("[data-strap-measure], [data-base-measure], [data-arm-band-measure]");e.value="67";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
          const dial = '[data-stage="1"] .pattern-dial';
          assert.equal(await ev('document.querySelector("[data-measure-go] svg") !== null'),true,'measure icon survives status changes');
          await ev(selector(dial + ' [data-adjust="1"]') + '.click()');
          assert.equal(await ev(selector(dial + ' input') + '.value'),'68','adjust measured length');
          assert.equal(await ev('document.querySelector("[data-cut-length]").textContent'),
            route.startsWith('ropa/') ? 'Tirante · 74 mm' : route.startsWith('bases/') ? 'Collar · 76 mm' : 'Banda · 76 mm');
          await ev(selector(dial + ' [data-adjust="-1"]') + '.click()');
          assert.equal(await ev(selector(dial + ' input') + '.value'),'67');
          await ev('document.querySelectorAll("[data-jump]")[0].click()');
          await ev('document.querySelector("[data-open-pattern]").click()');
        }
        await ev('document.querySelector("[data-print-part=main]").click()');
        assert.equal(await ev('document.querySelector("[data-print-dialog]").open && !!document.querySelector("[data-print-preview] .pattern-sheet")'),true);
        await ev('document.querySelector("[data-print-close]").click()');
        const parts = route.startsWith('ropa/') ? ['flower'] : route.startsWith('bases/') ? ['collar','braces'] : [];
        for (const part of parts) {
          await ev('document.querySelector("[data-open-pattern]").click()');
          await ev('document.querySelector("[data-print-part=' + part + ']").click()');
          assert.equal(await ev('document.querySelector("[data-print-dialog]").open && !!document.querySelector("[data-print-preview] .pattern-sheet")'),true,'print '+part);
          await ev('document.querySelector("[data-print-close]").click()');
        }
      }
      const stage = (n) => '[data-stage="' + n + '"]';
      await ev(selector('[data-stage=materials] [data-next]') + '.click()');
      const first = route.startsWith('ropa/') || route.startsWith('bases/') || route.startsWith('extremidades/') ? 1 : 0;
      if(route.startsWith('ropa/')) {
        assert.equal(await ev('!document.querySelector("[data-placement]").hidden && /mm/.test(document.querySelector("[data-placement-front]").textContent)'),true,'placement');
      }
      if(route.startsWith('extremidades/')) {
        assert.match(await ev(selector(stage(1) + ' [data-step-copy]') + '.textContent'), /Mide entre las marcas/);
        assert.match(await ev(selector(stage(3) + ' [data-step-copy]') + '.textContent'), /Corta 2 cordones de [0-9.,]+ mm/);
        await ev('(()=>{const e=document.querySelector("[data-arm-band-measure]");e.value="";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
        assert.equal(await ev(selector(stage(1) + ' [data-next]') + '.disabled'),true,'missing band measure blocks progress');
        assert.equal(await ev('JSON.parse(localStorage.getItem("lvc:v1:guest:taller:corchos:v2")).profiles[0].overrides.arms.bandWidth === undefined'),true,'clearing the paper measurement clears the cut length');
        await ev(selector(stage(1) + ' [data-open-pattern]') + '.click()');
        assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),true,'missing band measure blocks printing');
        await ev('document.querySelector("[data-picker-close]").click()');
        await ev('(()=>{const e=document.querySelector("[data-arm-band-measure]");e.value="82";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
        assert.equal(await ev('JSON.parse(localStorage.getItem("lvc:v1:guest:taller:corchos:v2")).profiles[0].overrides.arms.bandWidth'),90,'band follows measured contour');
        await ev(selector(stage(1) + ' [data-open-pattern]') + '.click()');
        assert.equal(await ev('document.querySelector("[data-pattern-picker]").open'),true,'hand template');
        await ev('document.querySelector("[data-picker-close]").click()');
      }
      await ev(selector(stage(first) + ' [data-next]') + '.click()');
      assert.equal(await ev('document.querySelector(".craft-journey").classList.contains("is-compact")'),true,'compact step navigation');
      assert.equal(await ev('document.activeElement.matches("[data-stage-heading]")'),true,'focus moves to the action');
      if (width <= 640) {
        assert.equal(await ev(`(()=>{const label=document.querySelector('[data-journey-label]').getBoundingClientRect();
          const button=document.querySelector('[data-show-steps]').getBoundingClientRect();
          return button.left >= label.right && Math.abs(button.top-label.top)<20;})()`),true,'mobile controls share a row');
      }
      await ev('document.querySelector("[data-show-steps]").click()');
      assert.equal(await ev('document.querySelector(".craft-steps").classList.contains("is-expanded")'),true,'expand steps');
      await ev('document.querySelector("[data-show-steps]").click()');
      assert.equal(await ev('document.querySelector("[data-show-steps]").getAttribute("aria-expanded")'),'false');
      await go('/taller-de-corcho/'+route);
      assert.equal(await ev('!' + selector(stage(first+1)) + '.hidden'),true,'resume '+route);
      assert.equal(await ev('Number(document.querySelector("[role=progressbar]").getAttribute("aria-valuenow"))'),first+1);
      assert.equal(await ev('document.querySelectorAll(".craft-steps .is-done").length'),first+1);
      await ev(selector('[data-jump="-1"]') + '.click()');
      assert.equal(await ev(selector('[data-material]') + '.checked'),true,'materials '+route);
      await ev(selector('[data-stage=materials] [data-next]') + '.click()');
      for(let i=first+1;i<total;i++){
        if (route.startsWith('ropa/') && [2,6,7,9,10,11].includes(i)) {
          assert.equal(await ev('!!document.querySelector("[data-stage]:not([hidden]) [data-step-marks]")'),true,
            'marcas de corte y costura del peto · paso ' + (i+1));
        }
        if (await ev('!!document.querySelector("[data-stage]:not([hidden]) [data-mark-toggle]")')) {
          await ev('document.querySelector("[data-stage]:not([hidden]) [data-mark-toggle]").click()');
          assert.equal(await ev('document.querySelector("[data-stage]:not([hidden]) [data-step-marks]").hasAttribute("hidden")'),true,'hide marks');
          await ev('document.querySelector("[data-stage]:not([hidden]) [data-mark-toggle]").click();document.querySelector("[data-stage]:not([hidden]) [data-zoom-photo]").click()');
          assert.equal(await ev('!!document.querySelector("[data-photo-content] .craft-marked-photo [data-step-marks]")'),true,'zoom retains marks '+width+' '+route+' '+i);
          await ev('document.querySelector("[data-photo-close]").click();document.querySelector("[data-stage]:not([hidden]) [data-zoom-photo]").click();');
          await sleep(50);
          assert.equal(await ev('document.querySelector("[data-photo-dialog]").open && !!document.querySelector("[data-photo-content] .craft-marked-photo")'),true,'reopened zoom stays visible');
          await ev('document.querySelector("[data-photo-close]").click()');
        }
        if((route.startsWith('ropa/') || route.startsWith('bases/')) && i === 1) await ev('(()=>{const e=document.querySelector("[data-strap-measure], [data-base-measure]");e.value="67";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
        if(route.startsWith('bases/') && i === 1) {
          assert.equal(await ev(selector(stage(i) + ' [data-support-braces]') + '.children.length'),2,'two rear brace marks');
          const originalView = await ev(selector(stage(i) + ' [data-support-placement] svg') + '.getAttribute("viewBox")');
          await ev('(()=>{const e=document.querySelector("[data-base-measure]");e.value="";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
          assert.equal(await ev(selector(stage(i) + ' [data-next]') + '.disabled'),true,'cleared base measurement blocks progress');
          await ev(selector(stage(i) + ' [data-open-pattern]') + '.click()');
          assert.equal(await ev('Array.from(document.querySelectorAll("[data-print-part]")).every(button=>button.disabled)'),true,'cleared base measurement blocks stale print');
          assert.equal(await ev('!document.querySelector("[data-measure-error]").hidden'),true,'base measurement error is visible');
          await ev('document.querySelector("[data-picker-close]").click();(()=>{const e=document.querySelector("[data-base-measure]");e.value="67";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
        }
        if(route.startsWith('bases/') && i === 1) {
          await ev('document.querySelector("[data-base-size-controls]").open=true');
          await ev('(()=>{const e=document.querySelector("[data-base-width]");e.value="5";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
          assert.equal(await ev(selector(stage(i) + ' [data-next]') + '.disabled'),true,'small platform blocked');
          await ev('(()=>{const e=document.querySelector("[data-base-width]");e.value="80";e.dispatchEvent(new Event("input",{bubbles:true}));})()');
          assert.equal(await ev(selector(stage(i) + ' [data-next]') + '.disabled'),false,'adjusted platform fits');
          assert.notEqual(await ev(selector(stage(i) + ' [data-support-placement] svg') + '.getAttribute("viewBox")'),originalView,'placement follows platform size');
          await ev(selector(stage(i) + ' [data-open-pattern]') + '.click();document.querySelector("[data-print-part=main]").click()');
          assert.equal(await ev('document.querySelector("[data-print-preview] .pattern-legend").textContent.includes("Copia el círculo")'),true,'printed placement legend');
          await ev('document.querySelector("[data-print-close]").click()');
          await go('/taller-de-corcho/'+route);
          assert.equal(await ev('document.querySelector("[data-base-width]").value'),'80','platform width persists');
          assert.equal(await ev('!' + selector(stage(i)) + '.hidden'),true,'resume sizing');
        }
        if((route.startsWith('ropa/') || route.startsWith('bases/')) && i === 2) {
          await ev(selector(stage(i) + ' [data-open-pattern]') + '.click()');
          assert.equal(await ev('document.querySelector("[data-pattern-picker]").open && !document.querySelector("[data-print-part=main]").disabled'),true,'cutting template '+route);
          await ev('document.querySelector("[data-picker-close]").click()');
        }
        if(route.startsWith('ropa/') && i === 3) {
          await ev('document.querySelector("[data-flower-guide]").click()');
          assert.equal(await ev('document.querySelector("[data-print-dialog]").open'),true);
          assert.equal(await ev(`(()=>{
            const svg=document.querySelector('[data-print-preview] svg');
            const [flower,outline]=svg.querySelectorAll('path');
            const length=flower.getTotalLength();
            for(let d=0;d<=length;d+=.1) if(!outline.isPointInFill(flower.getPointAtLength(d))) return false;
            return length>0;
          })()`),true,'flower stays within pocket');
          await ev('document.querySelector("[data-print-close]").click()');
        }
        if (route.startsWith('bases/') && i === total - 1) {
          assert.equal(await ev(selector(stage(i) + ' [data-next]') + '.disabled'), true, 'base requires checks');
          await ev('document.querySelectorAll("[data-base-check]")[0].click()');
          await go('/taller-de-corcho/'+route);
          assert.equal(await ev('document.querySelectorAll("[data-base-check]")[0].checked'), true, 'base check persists');
          await ev('document.querySelectorAll("[data-base-check]")[1].click();document.querySelectorAll("[data-base-check]")[2].click()');
          assert.equal(await ev(selector(stage(i) + ' [data-next]') + '.disabled'), false, 'base checks complete');
          await ev('document.querySelector("[data-base-adjust]").click()');
          assert.equal(await ev('document.querySelector("[data-base-size-controls]").open'),true,'adjustment opens sizing');
          await ev('document.querySelector("[data-jump=\\"' + i + '\\"]").click()');
          assert.equal(await ev('document.querySelectorAll("[data-base-check]:checked").length'),0,'adjustment resets checks');
          await ev('document.querySelectorAll("[data-base-check]").forEach(e=>e.click())');
        }
        await ev(selector(stage(i) + ' [data-next]') + '.click()');
      }
      assert.equal(await ev('!' + selector('[data-stage=done]') + '.hidden'),true);
      await ev('document.querySelector("[data-restart]").click();document.querySelector("[data-restart-yes]").click()');
      assert.equal(await ev('!document.querySelector("[data-stage=materials]").hidden'),true);
    }
    await go('/taller-de-corcho/caras/cara-pintada/?ojos=esmalte&color=azul&expresion=sorpresa');
    assert.equal(await ev('document.querySelector("h1").textContent'), 'Cara sorpresa');
    const paints = () => ev(`Array.from(document.querySelectorAll('[data-paint]:not([hidden])'), pot =>
      [pot.textContent.trim().toLowerCase(),pot.querySelector('input').checked])`);
    assert.deepEqual(await paints(),[['azul',false],['rosa',false],['blanco',false]],'three requested paints');
    assert.equal(await ev(`getComputedStyle(document.querySelector('[data-paint="2"] svg g')).fill`),'rgb(52, 93, 155)','blue paint pot');
    assert.equal(await ev(`getComputedStyle(document.querySelector('[data-face-chip] [data-face-part=surprise-mouth] ellipse')).stroke`),'rgb(52, 93, 155)','mouth uses the same paint');
    await ev(`document.querySelectorAll('[data-paint] input').forEach(input=>input.click())`);
    assert.equal(await ev('document.querySelector("[data-material-count]").textContent'),'3 de 7');
    assert.equal(await ev('document.querySelectorAll("[data-face-composite]")[2].hidden === false'),true);
    assert.equal(await ev('document.querySelectorAll("[data-face-thumb]").length'),4,'custom thumbnails match the painted face');
    assert.equal(await ev('Array.from(document.querySelectorAll("[data-step-marks]")).every(e=>e.hasAttribute("hidden"))'),true,'custom face uses its own geometry');
    await ev(`(()=>{document.querySelector('[data-stage=materials] [data-next]').click();for(let i=0;i<2;i++)document.querySelector('[data-stage]:not([hidden]) [data-next]').click();document.querySelector('[data-stage]:not([hidden]) [data-zoom-photo]').click()})()`);
    assert.equal(await ev('!!document.querySelector("[data-photo-content] [data-face-overlay] path")'),true,'custom face zoom');
    await ev('document.querySelector("[data-photo-close]").click()');
    await ev('document.querySelector("[data-open-pattern]").click();document.querySelector("[data-print-part=main]").click()');
    assert.equal(await ev('document.querySelector("[data-print-dialog]").open && !!document.querySelector("[data-print-preview] .pattern-sheet")'),true);
    await go('/taller-de-corcho/caras/cara-pintada/');
    assert.equal(await ev('document.querySelector("h1").textContent'), 'Cara sorpresa');
    assert.deepEqual(await paints(),[['azul',true],['rosa',true],['blanco',true]],'individual paint checks survive reload');
    await ev(`document.querySelector('[name=face-expression][value=dormida]').click()`);
    assert.deepEqual(await paints(),[['azul',true],['rosa',true]],'sleeping eyes require no highlights');
    assert.equal(await ev('document.querySelector("[data-material-count]").textContent'),'2 de 6');
    await ev(`document.querySelector('[data-stage=materials] [data-next]').click();
      document.querySelector('[data-stage="0"] [data-next]').click();
      document.querySelector('[data-jump="-1"]').click();
      document.querySelector('[data-face-options] input[name=face-shape][value=round]').click();
      document.querySelector('[data-face-options] input[name=face-tone][value=natural]').click();
      document.querySelector('[data-face-options] input[name=face-expression][value=alegre]').click();`);
    assert.equal(await ev('document.querySelector("h1").textContent'), 'Sonrisa pintada');
    assert.deepEqual(await paints(),[['marrón',false],['rosa',true]],'switching ink only clears changed supplies');
    assert.equal(await ev('document.querySelectorAll("[data-face-thumb]").length'),0,'standard thumbnails restored');
    assert.equal(await ev('Array.from(document.querySelectorAll("[data-face-composite]")).every(e=>e.hidden && !e.parentElement.querySelector("img").hidden)'),true,'standard photos restored');
    assert.equal(await ev('document.querySelector("[data-journey-count]").textContent.startsWith("0 de")'),true,'changed design resets progress');
    await go('/taller-de-corcho/caras/cara-pintada/');
    assert.equal(await ev('document.querySelector("[data-face-options] input[name=face-expression]:checked").value'),'alegre','face choice saved');
    await ev('document.querySelector("[data-face-options] input[name=face-shape][value=mate-star]").click()');
    assert.equal(await ev('document.querySelectorAll("[data-material-text]")[2].textContent.includes("marrón mate")'),true,'paint finish follows the selected shape');
    // A second cork must have an independent journey and use its own measurements.
    await ev(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2', JSON.stringify({
      activeId:'segundo', profiles:[{id:'segundo',name:'Segundo',circumference:120,bodyHeight:70,overrides:{}}]
    }))`);
    await go('/taller-de-corcho/ropa/pieza-jardin/');
    assert.equal(await ev('document.querySelector("[data-active-cork]").textContent.includes("120")'),true);
    assert.equal(await ev('!document.querySelector("[data-stage=materials]").hidden'),true);
    assert.equal(await ev('document.querySelectorAll("[data-material-text]")[1].textContent.includes("azul")'),true);
    await ev(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2', JSON.stringify({
      activeId:'mini', profiles:[{id:'mini',name:'Mini',circumference:20,bodyHeight:10,overrides:{}}]
    }))`);
    await go('/taller-de-corcho/ropa/pieza-jardin/');
    assert.equal(await ev('!document.querySelector("[data-placement-warning]").hidden && document.querySelector("[data-stage=\\"0\\"] [data-next]").disabled'),true,'short cork warning');
    await ev('document.querySelector("[data-open-pattern]").click()');
    assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),true,'short cork print disabled');
    await ev('document.querySelector("[data-picker-close]").click()');
    await ev(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2',JSON.stringify({
      activeId:'uno',profiles:[{id:'uno',name:'Uno',circumference:75,bodyHeight:45,fitRevision:0,
      overrides:{'ropa-coat-jardin':{strapLength:72},crown:{crownHeight:14},arms:{armBandCircumference:75,bandWidth:83},base:{baseCircumference:74}}}]
    }));
    localStorage.setItem('lvc:v1:guest:taller:recorridos:v1:uno',JSON.stringify({
      peto:{revision:3,fitRevision:0,completed:[0,1],current:2,materials:[0]},
      cara:{fitRevision:0,completed:[0],current:1,materials:[0]}
    }));`);
    await go('/taller-de-corcho/medidas/');
    await ev(`window.__originalSetItem=Storage.prototype.setItem; Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')};
      (()=>{const input=document.querySelector('[name=circumference]');input.value='89';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.equal(await ev('!!document.querySelector("[data-workshop-storage-warning]") && document.querySelector("[data-cork-status]").textContent.includes("Sin guardar")'),true,'failed save is visible');
    await ev('Storage.prototype.setItem=window.__originalSetItem;');
    await ev(`(()=>{const input=document.querySelector('[name=circumference]');input.value='90';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.equal(await ev('!document.querySelector("[data-workshop-storage-warning]")'),true,'successful retry clears warning');
    await go('/taller-de-corcho/caras/cara-pintada/');
    assert.equal(await ev('!document.querySelector("[data-fit-notice]").hidden && !document.querySelector("[data-stage=materials] [data-next]").disabled'),true,'restarted journey without manual fit');
    await go('/taller-de-corcho/ropa/pieza-jardin/');
    assert.equal(await ev('!document.querySelector("[data-fit-review]").hidden'),true,'changed fit warning');
    assert.equal(await ev('document.querySelector("[data-stage=materials] [data-next]").disabled && document.querySelector("[data-material]").checked'),true,'reset steps, retain materials');
    await ev('document.querySelector("[data-open-pattern]").click()');
    assert.equal(await ev('document.querySelector("[data-print-part=main]").disabled'),true,'stale pattern blocked');
    await ev('document.querySelector("[data-picker-close]").click()');
    await go('/taller-de-corcho/ropa/corona/');
    assert.equal(await ev('!document.querySelector("[data-fit-review]").hidden && document.querySelector("[data-guide-print]").disabled'),true,'legacy fit review');
    await ev(`window.__originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')};
      document.querySelector('[data-fit-review-form]').requestSubmit();`);
    await sleep(200);
    assert.equal(await ev('!document.querySelector("[data-fit-review-error]").hidden && document.querySelector("[data-guide-print]").disabled'),true,'failed review remains locked');
    await ev('Storage.prototype.setItem=window.__originalSetItem;');
    await go('/taller-de-corcho/ropa/pieza-jardin/');
    await ev(`window.__originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError')};
      document.querySelector('[data-fit-review-form]').requestSubmit();`);
    await sleep(200);
    assert.equal(await ev('!document.querySelector("[data-fit-review-error]").hidden && document.querySelector("[data-stage=materials] [data-next]").disabled'),true,'failed project review remains locked');
    await ev('Storage.prototype.setItem=window.__originalSetItem;');
    assert.equal(await ev('document.querySelector("[data-fit-review-form] input").value'),'66','review asks for paper without the two seam allowances');
    await ev(`document.querySelector('[data-fit-review-form] [data-adjust="1"]').click()`);
    assert.equal(await ev('document.querySelector("[data-review-length]").textContent'),'Tirante · 73 mm','the cut strip updates once per tap');
    await ev('document.querySelector("[data-fit-review-form]").requestSubmit()');
    await sleep(500);
    await go('/taller-de-corcho/ropa/pieza-jardin/');
    assert.equal(await ev('document.querySelector("[data-fit-review]").hidden && !document.querySelector("[data-stage=materials] [data-next]").disabled'),true,'review unlocks project');
    assert.equal(await ev(`JSON.parse(localStorage.getItem('lvc:v1:guest:taller:corchos:v2')).profiles[0].overrides['ropa-coat-jardin'].strapLength`),73,'review saves adjustment with seams once');
    assert.equal(await ev('document.querySelector("[data-strap-measure]").value'),'67','step and review agree');
    await go('/taller-de-corcho/extremidades/brazos-con-manos/');
    assert.equal(await ev('document.querySelectorAll("[data-fit-review-form] input").length'),1,'band length is derived, not a second choice');
    await ev(`document.querySelector('[data-fit-review-form] [data-adjust="1"]').click()`);
    assert.equal(await ev('document.querySelector("[data-review-length]").textContent'),'Banda · 84 mm');
    await ev('document.querySelector("[data-fit-review-form]").requestSubmit()');
    await sleep(500);
    assert.deepEqual(await ev(`JSON.parse(localStorage.getItem('lvc:v1:guest:taller:corchos:v2')).profiles[0].overrides.arms`),{armBandCircumference:76,bandWidth:84});
    await go('/taller-de-corcho/bases/base-de-carton/');
    await ev('document.querySelector("[data-fit-reset]").click()');
    await sleep(500);
    assert.deepEqual(await ev(`(()=>{const p=JSON.parse(localStorage.getItem('lvc:v1:guest:taller:corchos:v2')).profiles[0];
      return [p.overrides.base === undefined,p.pendingFits,p.overrides.arms.bandWidth]})()`),[true,['crown'],84],'reset affects only the current piece');
    assert.equal(await ev('document.querySelector("[data-base-measure]").value'),'','reset asks for a real contour again');
    await go('/taller-de-corcho/extremidades/brazos-con-manos/');
    await ev(`document.querySelector('[data-material="4"]').click();
      const input=document.querySelector('[data-arm-band-measure]');
      input.value='120'; input.dispatchEvent(new Event('input',{bubbles:true}))`);
    const paperLabel = `document.querySelector('[data-material-text="9"]').textContent`;
    assert.match(await ev(paperLabel), /14 cm/,'paper follows actual arm contour');
    await go('/taller-de-corcho/extremidades/brazos-con-manos/');
    assert.match(await ev(paperLabel), /14 cm/,'paper length survives reload');
    assert.deepEqual(await ev(`[4,6,7,8,9].map(n => document.querySelector('[data-material="'+n+'"]').checked)`),
      [true,false,false,false,false],'marking scissors leaves the other tools independent');
    await ev(`localStorage.setItem('lvc:v1:guest:taller:corchos:v2',JSON.stringify({
      activeId:'grande',profiles:[{id:'grande',name:'Grande',circumference:400,bodyHeight:100,fitRevision:0,overrides:{}}]
    }))`);
    await go('/taller-de-corcho/ropa/corona/');
    const crownDecoration = await ev('document.querySelector("[data-guide-decoration]").getAttribute("d")');
    await ev(`(()=>{const input=document.querySelector('[name=crownHeight]');input.value='24';input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    assert.notEqual(await ev('document.querySelector("[data-guide-decoration]").getAttribute("d")'),crownDecoration,'decoration scales with crown');
    assert.ok(await ev('document.querySelector("[data-material-label]").textContent.includes("fieltro amarillo dorado")'),'specific crown materials');
    await ev('document.querySelector("[data-guide-print]").click()');
    assert.ok(await ev(`document.querySelector('[data-pattern-pages] [stroke-dasharray=".7 .7"]') !== null`),'decoration prints');
    assert.ok(await ev('document.querySelectorAll("[data-preview-grid] button").length > 1'),'multi-sheet navigation');
    const printedViewBox=await ev('document.querySelector("[data-pattern-pages] .pattern-sheet > svg").getAttribute("viewBox")');
    await ev('document.querySelector("[data-preview-mode-button=sheet]").click();document.querySelectorAll("[data-preview-grid] button")[1].click()');
    assert.equal(await ev('document.querySelector("[data-print-preview] .pattern-sheet:not([hidden])").dataset.sheetIndex'),'2','select second sheet');
    assert.equal(await ev('document.querySelector("[data-print-preview] .pattern-sheet:not([hidden]) > svg").getAttribute("viewBox")'),'172 0 180 220','sheet view at print scale');
    await ev('document.querySelector("[data-preview-mode-button=pieces]").click()');
    assert.equal(await ev('document.querySelector("[data-pattern-pages] .pattern-sheet > svg").getAttribute("viewBox")'),printedViewBox,'preview leaves print unchanged');
    await ev('document.querySelector("[data-print-close]").click()');
    await ev(`localStorage.setItem('lvc:v1:guest:taller:guia:v1:grande:crown',JSON.stringify({current:4,completed:[0,1,2,3,4]}))`);
    await go('/taller-de-corcho/');
    await go('/taller-de-corcho/ropa/corona/');
    assert.equal(await ev('document.querySelector("[data-step-select][aria-current=step]").dataset.stepSelect'),'3','new decoration remains to do');
    await ev('document.querySelector("[data-step-next]").click()');
    assert.equal(await ev(`JSON.parse(localStorage.getItem('lvc:v1:guest:taller:guia:v1:grande:crown')).revision`),2,'migrated crown progress saved');
    await ev('localStorage.clear()');
    await go('/taller-de-corcho/');
    console.log('Recorridos, impresión y persistencia correctos · '+width+' px');
  }
} finally {ws?.close();browser.kill();await sleep(300);try{rmSync(dir,{recursive:true,force:true})}catch{}}
