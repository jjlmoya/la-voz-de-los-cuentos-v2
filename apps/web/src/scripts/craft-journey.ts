import { mountPatternDials } from './pattern-dial';
import { craftProjects, craftStorageKey, normalizeBaseChecks, baseReady, normalizeJourney, journeyForFit, journeyNeedsFitReview, finishAction, upgradeCraftJourneys, projectImage, projectImageSrcset } from '../lib/craft-projects.mjs';
import { progress } from '../lib/progress';
import { workshopStorageKey, legacyWorkshopKey, normalizeWorkshop, activeCork, needsCorkFitReview } from '../lib/workshop-profiles.mjs';
import { guideJourneyKey, readStoredGuideJourney } from '../lib/legacy-journey.mjs';
import { workshopGuides, workshopMeasurements, selectedGuidePattern, makeWorkshopStrip } from '../lib/cork-guides.mjs';
import { wearableSuggestions } from '../lib/wearable-patterns.mjs';
import { braceDimensions, collarLength, supportSuggestions, supportFit, supportPlacement } from '../lib/support-geometry.mjs';
import { faceDesignFromQuery, normalizeFaceDesign, facePaintGeometry, faceTones, faceShapes } from '../lib/face-designs.mjs';
import { petoDecoration } from '../lib/peto-decoration.mjs';
import { pinaforeParts, pinaforePlacement, maxPinaforeStrapWidth } from '../lib/pinafore-pattern.mjs';
import { armBandLength, armFit } from '../lib/arm-pattern.mjs';
import { printCorkPattern } from './cork-print';
import { mountFitReview } from './fit-review';
import { saveWorkshopState } from './workshop-storage';

function readJson(key:string) {
  try { return JSON.parse(progress.getItem(key) || 'null'); } catch { return null; }
}
function loadWorkshop() {
  let legacy = null;
  try { legacy = JSON.parse(localStorage.getItem(legacyWorkshopKey) || 'null'); } catch {}
  return normalizeWorkshop(readJson(workshopStorageKey), legacy);
}
const workshop = loadWorkshop();
const cork = activeCork(workshop);
// Progress belongs to the reader and to the selected physical cork.
const key = craftStorageKey + ':' + cork.id;
let stored = upgradeCraftJourneys(readJson(key));
let storageAvailable = true;
function save() {
  try { progress.setItem(key, JSON.stringify(stored)); storageAvailable = true; }
  catch { storageAvailable = false; }
}
function saveWorkshop() {
  const saved = saveWorkshopState(workshop);
  if (!saved) storageAvailable = false;
  return saved;
}
function showCardProgress(tile: HTMLElement, started: boolean, completed: number, total: number, review = false) {
  const badge = tile.querySelector<HTMLElement>('.workshop-category-progress')!;
  const label = badge.querySelector<HTMLElement>('[data-category-resume]')!;
  const done = completed === total;
  badge.hidden = !started && !review;
  badge.classList.toggle('needs-review', review);
  badge.classList.toggle('is-complete', done);
  label.textContent = review ? 'Revisar medidas' : done ? 'Ver resultado' : 'Continuar';
  badge.title = label.textContent;
  badge.querySelector('.workshop-progress-ring')!.setAttribute('stroke-dasharray', (100 * completed / total) + ' 100');
}
function updateCards() {
  const latestCork = activeCork(loadWorkshop());
  const latest = upgradeCraftJourneys(readJson(craftStorageKey + ':' + latestCork.id));
  document.querySelectorAll<HTMLElement>('[data-category-tile]').forEach(tile => {
    const project = craftProjects.find(p => p.id === tile.dataset.categoryTile);
    if (!project) return;
    const state = journeyForFit(latest[project.id], project, latestCork.fitRevision);
    const started = state.materials.length > 0 || state.completed.length > 0 || state.current >= 0;
    showCardProgress(tile, started, state.completed.length, project.steps.length, needsCorkFitReview(latestCork, project.guideId));
  });
  document.querySelectorAll<HTMLElement>('[data-home-guide]').forEach(tile => {
    const guide = workshopGuides.find(item => item.id === tile.dataset.homeGuide);
    if (!guide) return;
    const state = readStoredGuideJourney(readJson(guideJourneyKey(latestCork.id, guide.id)), guide.steps.length, guide.id);
    const started = state.completed.length > 0 || state.current > 0;
    const review = needsCorkFitReview(latestCork, guide.id);
    showCardProgress(tile, started, state.completed.length, guide.steps.length, review);
    const link = tile.querySelector<HTMLAnchorElement>('.workshop-category-link')!;
    const base = link.getAttribute('href')!.split('#')[0];
    link.setAttribute('href', base + (review ? '#plantilla' : started ? '#pasos' : ''));
  });
}
updateCards();
window.addEventListener('pageshow', event => { if (event.persisted) updateCards(); });
window.addEventListener('storage', updateCards);
const player = document.querySelector<HTMLElement>('[data-craft-player]');
if (player) {
  const project = craftProjects.find(p => p.id === player.dataset.projectId)!;
  const pendingFit = mountFitReview(player.querySelector('[data-fit-review]'), cork, project.guideId, saveWorkshop);
  let state = journeyForFit(stored[project.id], project, cork.fitRevision);
  let previousArms = project.id === 'brazos' && !journeyNeedsFitReview(stored.brazos, cork.fitRevision) ? stored.brazos?.previousArms : null;
  let baseChecks: string[] = journeyNeedsFitReview(stored.base, cork.fitRevision) ? [] : normalizeBaseChecks(stored.base?.baseChecks);
  const stages = [...player.querySelectorAll<HTMLElement>('[data-stage]')];
  const jumps = [...player.querySelectorAll<HTMLButtonElement>('[data-jump]')];
  const count = player.querySelector<HTMLElement>('[data-journey-count]')!;
  const label = player.querySelector<HTMLElement>('[data-journey-label]')!;
  const bar = player.querySelector<HTMLElement>('[data-journey-bar]')!;
  const stepList = player.querySelector<HTMLElement>('.craft-steps')!;
  const showSteps = player.querySelector<HTMLButtonElement>('[data-show-steps]')!;
  function loadThumbnail(image: HTMLImageElement) {
    if (image.dataset.thumbSrc) {
      image.src = image.dataset.thumbSrc;
      delete image.dataset.thumbSrc;
    }
  }
  const thumbnails = [...stepList.querySelectorAll<HTMLImageElement>('[data-thumb-src]')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        loadThumbnail(entry.target as HTMLImageElement);
        observer.unobserve(entry.target);
      }
    }, {root:stepList, rootMargin:'0px 70px'});
    thumbnails.forEach(image => observer.observe(image));
  } else thumbnails.forEach(loadThumbnail);
  function loadStageImages(stage: HTMLElement) {
    stage.querySelectorAll<HTMLImageElement>('img[data-craft-src]').forEach(image => {
      if (image.hidden || image.closest('[data-face-composite][hidden]')) return;
      if (image.dataset.craftSrcset) image.srcset = image.dataset.craftSrcset;
      image.src = image.dataset.craftSrc!;
      delete image.dataset.craftSrc;
      delete image.dataset.craftSrcset;
    });
  }
  const photoDialog = player.querySelector<HTMLDialogElement>('[data-photo-dialog]')!;
  const photoContent = photoDialog.querySelector<HTMLElement>('[data-photo-content]')!;
  let photoTrigger: HTMLButtonElement | null = null;
  player.querySelectorAll<HTMLButtonElement>('[data-zoom-photo]').forEach(button => button.addEventListener('click', () => {
    const holder = button.closest('.craft-stage-image')!;
    const composite = holder.querySelector<HTMLElement>('[data-face-composite]:not([hidden])');
    const original = composite || holder.querySelector('img:not([hidden])');
    if (!original) return;
    const copy = original.cloneNode(true) as HTMLElement;
    const image = copy instanceof HTMLImageElement ? copy : copy.querySelector('img')!;
    image.removeAttribute('srcset');
    image.removeAttribute('sizes');
    image.removeAttribute('loading');
    image.removeAttribute('fetchpriority');
    image.src = composite ? projectImage('cara-lienzo') : button.dataset.zoomSrc!;
    const marks = holder.querySelector<SVGElement>('[data-step-marks]:not([hidden])');
    if (marks && !composite) {
      const wrapper = document.createElement('div');
      wrapper.className = 'craft-marked-photo';
      wrapper.append(copy, marks.cloneNode(true));
      photoContent.replaceChildren(wrapper);
    } else photoContent.replaceChildren(copy);
    photoDialog.querySelector<HTMLElement>('[data-photo-title]')!.textContent = button.dataset.zoomTitle || 'Foto ampliada';
    photoTrigger = button;
    photoDialog.showModal();
  }));
  photoDialog.querySelector('[data-photo-close]')?.addEventListener('click', () => photoDialog.close());
  photoDialog.addEventListener('click', event => { if (event.target === photoDialog) photoDialog.close(); });
  photoDialog.addEventListener('close', () => {
    if (photoDialog.open) return;
    photoContent.replaceChildren();
    photoTrigger?.focus();
    photoTrigger = null;
  });
  player.querySelectorAll<HTMLButtonElement>('[data-mark-toggle]').forEach(button => button.addEventListener('click', () => {
    const stage = button.closest('[data-stage]')!;
    const marks = stage.querySelector<SVGElement>('[data-step-marks]')!;
    const legend = stage.querySelector<HTMLElement>('[data-mark-legend]');
    const visible = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed',String(visible));
    marks.toggleAttribute('hidden',!visible);
    if (legend) legend.hidden = !visible;
  }));
  const status = player.querySelector<HTMLElement>('[data-save-status]')!;
  const total = project.steps.length;
  function revealCurrentStep() {
    if (showSteps.getAttribute('aria-expanded') === 'true') return;
    const active = stepList.querySelector<HTMLElement>('[aria-current="step"]');
    if (!active) return;
    const left = active.getBoundingClientRect().left - stepList.getBoundingClientRect().left + stepList.scrollLeft;
    if (left < stepList.scrollLeft || left + active.offsetWidth > stepList.scrollLeft + stepList.clientWidth) {
      stepList.scrollLeft = Math.max(0, left - (stepList.clientWidth - active.offsetWidth) / 2);
    }
  }
  function setStepsExpanded(expanded:boolean) {
    showSteps.setAttribute('aria-expanded', String(expanded));
    showSteps.querySelector('span')!.textContent = expanded ? 'Cerrar' : 'Pasos';
    showSteps.setAttribute('aria-label', expanded ? 'Cerrar lista de pasos' : 'Pasos del proyecto');
    stepList.classList.toggle('is-expanded', expanded);
    if (!expanded) revealCurrentStep();
  }
  showSteps.addEventListener('click', () => {
    setStepsExpanded(showSteps.getAttribute('aria-expanded') !== 'true');
  });
  function persist() {
    stored = {...stored, [project.id]:{...state, fitRevision:cork.fitRevision, ...(project.id === 'peto' ? {revision:4} : project.id === 'brazos' ? {revision:3, ...(previousArms ? {previousArms} : {})} : project.id === 'base' ? {revision:2, baseChecks} : {})}};
    save();
  }
  function render(focus = false) {
    const fitNotice = player.querySelector<HTMLElement>('[data-fit-notice]')!;
    fitNotice.hidden = pendingFit || !journeyNeedsFitReview(stored[project.id], cork.fitRevision);
    const stage = state.current < 0 ? 'materials' : state.current >= total ? 'done' : String(state.current);
    player.querySelector('.craft-journey')?.classList.toggle('is-compact', stage !== 'materials');
    for (const el of stages) {
      el.hidden = el.dataset.stage !== stage;
      if (!el.hidden) loadStageImages(el);
    }
    count.textContent = state.completed.length + ' de ' + total + ' pasos';
    label.textContent = stage === 'materials' ? 'Tu progreso' : stage === 'done' ? 'Proyecto terminado' : 'Paso ' + (state.current + 1) + ' de ' + total;
    bar.style.width = (state.completed.length / total * 100) + '%';
    bar.parentElement?.setAttribute('aria-valuenow', String(state.completed.length));
    for (const button of jumps) {
      const n = Number(button.dataset.jump);
      button.disabled = n > state.completed.length || (pendingFit && n >= 0);
      button.classList.toggle('is-done', n >= 0 && state.completed.includes(n));
      button.querySelector('.craft-step-number')!.textContent = n >= 0 && state.completed.includes(n) ? '✓' : n < 0 ? 'M' : String(n + 1);
      if ((n === -1 && stage === 'materials') || (n >= 0 && stage === String(n))) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    }
    revealCurrentStep();
    player.querySelectorAll<HTMLInputElement>('[data-material]').forEach(input => {
      input.checked = state.materials.includes(Number(input.dataset.material));
    });
    const visibleMaterials = [...player.querySelectorAll<HTMLInputElement>('[data-material]')]
      .filter(input => !input.closest('li')?.hidden);
    const readyMaterials = visibleMaterials.filter(input => input.checked).length;
    player.querySelector<HTMLElement>('[data-material-count]')!.textContent =
      readyMaterials + ' de ' + visibleMaterials.length;
    player.querySelector<HTMLElement>('[data-material-bar]')!.style.width =
      (visibleMaterials.length ? readyMaterials / visibleMaterials.length * 100 : 0) + '%';
    if (project.id === 'base') {
      player.querySelectorAll<HTMLInputElement>('[data-base-check]').forEach(input => {
        input.checked = baseChecks.includes(input.dataset.baseCheck!);
      });
      player.querySelector<HTMLButtonElement>('[data-stage="' + (total - 1) + '"] [data-next]')!.disabled = !baseReady(baseChecks);
    }
    if (pendingFit) player.querySelectorAll<HTMLButtonElement>('[data-next]').forEach(button => { button.disabled = true; });
    const start = player.querySelector<HTMLButtonElement>('[data-stage="materials"] [data-next]')!;
    start.querySelector('span')!.textContent = state.completed.length ? 'Continuar' : 'Empezar';
    status.textContent = storageAvailable ? 'Progreso guardado en este dispositivo.' : 'No se pudo guardar el progreso en este dispositivo.';
    if (focus) {
      setStepsExpanded(false);
      const heading = stages.find(el => el.dataset.stage === stage)?.querySelector<HTMLElement>('[data-stage-heading]');
      if (heading && stage !== 'materials' && stage !== 'done') {
        heading.setAttribute('aria-label', 'Paso ' + (state.current + 1) + ' de ' + total + ' · ' + heading.textContent);
      }
      heading?.focus({preventScroll:true});
      player.querySelector('.craft-journey')?.scrollIntoView({block:'start', behavior:'instant'});
    }
  }
  player.querySelectorAll<HTMLInputElement>('[data-base-check]').forEach(input => input.addEventListener('change', () => {
    const id = input.dataset.baseCheck!;
    baseChecks = normalizeBaseChecks(input.checked ? [...baseChecks, id] : baseChecks.filter(item => item !== id));
    persist(); render();
  }));
  player.querySelector('[data-base-adjust]')?.addEventListener('click', () => {
    baseChecks = []; state.current = 1; persist(); render(true);
    const controls = player.querySelector<HTMLDetailsElement>('[data-base-size-controls]');
    if (controls) controls.open = true;
  });
  player.querySelector('[data-base-recheck]')?.addEventListener('click', () => {
    baseChecks = []; persist(); render();
    player.querySelector<HTMLInputElement>('[data-base-check]')?.focus();
  });
  player.querySelectorAll<HTMLInputElement>('[data-material]').forEach(input => input.addEventListener('change', () => {
    const n = Number(input.dataset.material);
    state.materials = input.checked ? [...new Set([...state.materials, n])] : state.materials.filter((i:number) => i !== n);
    persist(); render();
  }));
  player.querySelectorAll<HTMLButtonElement>('[data-next]').forEach(button => button.addEventListener('click', () => {
    const measure = button.closest('[data-stage]')?.querySelector<HTMLInputElement>('[data-strap-measure], [data-base-measure], [data-arm-band-measure]');
    if (measure && !measure.reportValidity()) return;
    if (project.id === 'brazos' && state.current === 1 && previousArms) {
      const saved = cork.overrides[project.guideId];
      if (saved?.armBandCircumference === previousArms.circumference && values.bandWidth === previousArms.bandWidth) {
        const completed = [...new Set([0,1,...previousArms.completed.map((n:number) => n+2)])].sort((a,b) => a-b);
        state = {...state, completed, current:Math.min(project.steps.length, Math.max(2, previousArms.current+2))};
      } else state = finishAction(state, project);
      previousArms = null; persist(); render(true); return;
    }
    state = finishAction(state, project); persist(); render(true);
  }));
  player.querySelectorAll<HTMLButtonElement>('[data-back]').forEach(button => button.addEventListener('click', () => {
    state.current = Math.max(-1, state.current - 1); persist(); render(true);
  }));
  for (const button of jumps) button.addEventListener('click', () => {
    const n = Number(button.dataset.jump);
    if (n > state.completed.length) return;
    state.current = n; persist(); render(true);
  });
  const confirm = player.querySelector<HTMLElement>('[data-restart-confirm]')!;
  player.querySelector('[data-restart]')?.addEventListener('click', () => { confirm.hidden = false; });
  player.querySelector('[data-restart-no]')?.addEventListener('click', () => { confirm.hidden = true; });
  player.querySelector('[data-restart-yes]')?.addEventListener('click', () => {
    state = normalizeJourney(null, project); baseChecks = []; previousArms = null; confirm.hidden = true; persist(); render(true);
  });
  const corkLink = player.querySelector<HTMLElement>('[data-active-cork]');
  if (corkLink) {
    corkLink.textContent = cork.name + ' · ' + cork.circumference + ' × ' + cork.bodyHeight + ' mm';
    corkLink.setAttribute('aria-label', 'Editar medidas de ' + corkLink.textContent);
    corkLink.title = corkLink.textContent;
  }
  const baseValues = {...workshopMeasurements(cork.circumference, cork.bodyHeight, Math.max(5,Math.round(cork.bodyHeight*.3))),
    ...(project.kind ? wearableSuggestions(project.kind, cork.circumference, cork.bodyHeight) : {}),
    ...cork.overrides[project.guideId], circumference:cork.circumference, bodyHeight:cork.bodyHeight};
  if (project.template === 'base') {
    const suggested = supportSuggestions(baseValues.baseCircumference, cork.bodyHeight);
    Object.assign(baseValues, {
      baseWidth:cork.overrides[project.guideId]?.baseWidth ?? suggested.baseWidth,
      baseDepth:cork.overrides[project.guideId]?.baseDepth ?? suggested.baseDepth,
      collarWidth:collarLength(baseValues.baseCircumference),
    });
  }
  const values = baseValues;
  if (previousArms && previousArms.circumference === undefined) {
    previousArms = {...previousArms, circumference:cork.circumference, bandWidth:values.bandWidth};
  }
  if (project.id === 'cara') {
    // Keep the drawing on the visible front of even a small cork.
    values.faceWidth = Math.min(values.faceWidth, cork.circumference / Math.PI * .85);
    values.faceHeight = Math.min(values.faceHeight, cork.bodyHeight * .65);
  }
  if (project.id === 'brazos') {
    player.querySelector<HTMLElement>('[data-step-copy="3"]')!.textContent =
      'Corta 2 cordones de ' + (values.armLength + 6) + ' mm cada uno.';
  }
  let faceDesign = normalizeFaceDesign(cork.faceDesign);
  if (project.id === 'cara') {
    function resetFaceJourney() {
      state.completed = [];
      state.current = -1;
      state.materials = state.materials.filter((index:number) => index !== 2);
      persist();
    }
    const previousDesign = faceDesign;
    faceDesign = faceDesignFromQuery(location.search, faceDesign);
    if (['ojos','color','expresion'].some(key => new URLSearchParams(location.search).has(key))) {
      cork.faceDesign = faceDesign;
      saveWorkshop();
      if (JSON.stringify(previousDesign) !== JSON.stringify(faceDesign)) resetFaceJourney();
    }
    function renderFace() {
      const geometry = facePaintGeometry(values.faceWidth, values.faceHeight, faceDesign);
      const spacing = player.querySelector<HTMLElement>('[data-face-spacing]');
      const top = Math.max(0, Math.min(cork.bodyHeight * .25, cork.bodyHeight - values.faceHeight));
      if (spacing) spacing.textContent = 'Ojos · ' + geometry.eyeSpacing.toFixed(1) + ' mm entre centros · ' +
        (top + values.faceHeight * .36).toFixed(1) + ' mm desde arriba';
      const title = faceDesign.expression === 'sorpresa' ? 'Cara sorpresa' : faceDesign.expression === 'dormida' ? 'Cara dormida' : project.title;
      player.querySelector('h1')!.textContent = title;
      stages[2].querySelector('[data-stage-heading]')!.textContent = faceDesign.expression === 'alegre' ? project.steps[1][1] : 'Dibuja la expresión';
      const ink = faceTones[faceDesign.tone].ink;
      const tone = faceTones[faceDesign.tone].label.toLowerCase();
      const paintTone = ['mate','mate-star'].includes(faceDesign.shape) ? tone + ' mate' : tone;
      const gloss = faceShapes[faceDesign.shape].gloss && faceDesign.expression !== 'dormida';
      const copy = player.querySelectorAll<HTMLElement>('[data-step-copy]');
      if (faceDesign.expression === 'dormida') {
        copy[1].textContent = 'Marca dos curvas suaves a la misma altura y una sonrisa pequeña.';
        copy[2].textContent = 'Repasa las curvas con pintura ' + tone + ' y un pincel fino.';
      } else {
        copy[1].textContent = 'Marca dos ' + (faceShapes[faceDesign.shape].star ? 'estrellas' : 'ojos') + ' a la misma altura y ' + (faceDesign.expression === 'sorpresa' ? 'una boca ovalada.' : 'una sonrisa pequeña.');
        copy[2].textContent = 'Pinta los ojos y la boca con ' + tone + '.' + (gloss ? ' Cuando seque, añade un toque blanco en cada ojo.' : '');
      }
      const materials = player.querySelectorAll<HTMLElement>('[data-material-text]');
      materials[2].textContent = (gloss ? '3 pinturas' : '2 pinturas') + ' al agua no tóxicas, ' + paintTone + ', rosa' + (gloss ? ' y blanco' : '');
      const standard = faceDesign.shape === 'round' && faceDesign.tone === 'natural' && faceDesign.expression === 'alegre';
      player.querySelectorAll<HTMLElement>('[data-step-marks], [data-mark-toggle], [data-mark-legend]').forEach(element => { element.hidden = false; });
      player.querySelectorAll('[data-face-done-composite], [data-face-thumb]').forEach(element => element.remove());
      player.querySelectorAll<HTMLImageElement>('[data-face-original-thumb]').forEach(image => { image.hidden = false; });
      const done = player.querySelector<HTMLElement>('[data-stage="done"] .craft-stage-image')!;
      done.querySelector('img')!.hidden = false;
      player.querySelectorAll<HTMLElement>('[data-face-composite]').forEach(composite => {
        composite.hidden = true;
        composite.parentElement!.querySelector('img')!.hidden = false;
      });
      if (!standard) player.querySelectorAll('[data-step-marks], [data-mark-toggle], [data-mark-legend]').forEach(element => { element.setAttribute('hidden',''); });
      if (!standard) player.querySelectorAll<HTMLElement>('[data-face-composite]').forEach((composite, index) => {
        const holder = composite.parentElement!;
        holder.querySelector('img')!.hidden = true;
        composite.hidden = false;
        const svg = composite.querySelector('svg')!;
        // Map the measured frontal drawing onto the front of the reference cork.
        const diameter = cork.circumference / Math.PI;
        const w = Math.min(245, 249 * values.faceWidth / diameter);
        const h = Math.min(490, 538 * values.faceHeight / cork.bodyHeight);
        const x = 450 - w/2, y = 20 + 538 * top / cork.bodyHeight;
        const stroke = index === 1 ? '#76644d' : ink;
        const fill = index === 1 || faceDesign.expression === 'dormida' ? 'none' : ink;
        svg.innerHTML = index === 0 ? '' : '<g transform="translate('+x+' '+y+') scale('+(w/values.faceWidth)+' '+(h/values.faceHeight)+') translate(-2 -2)" opacity="'+(index === 1 ? '.65' : '1')+'">' +
          '<path d="'+geometry.eyes+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".45" stroke-linecap="round"/>' +
          '<path d="'+geometry.mouth+'" fill="none" stroke="'+stroke+'" stroke-width=".55" stroke-linecap="round"/>' +
          (index >= 2 && gloss ? '<path d="'+geometry.highlights+'" stroke="white" fill="none" stroke-width=".5" stroke-linecap="round"/>' : '') +
          (index === 3 ? geometry.cheeks.map((c:{x:number,y:number}) => '<circle cx="'+c.x+'" cy="'+c.y+'" r="'+geometry.cheekRadius+'" fill="#d77d83" opacity=".8"/>').join('') : '') + '</g>';
      });
      if (!standard) {
        const last = player.querySelector<HTMLElement>('[data-stage="3"] [data-face-composite]')!;
        done.querySelector('img')!.hidden = true;
        const finished = last.cloneNode(true) as HTMLElement;
        finished.dataset.faceDoneComposite = '';
        done.append(finished);
        player.querySelectorAll<HTMLButtonElement>('[data-jump]:not([data-jump="-1"])').forEach(button => {
          const stage = player.querySelector<HTMLElement>('[data-stage="' + button.dataset.jump + '"]')!;
          const overlay = stage.querySelector('[data-face-overlay]')!;
          const original = button.querySelector('img')!;
          original.dataset.faceOriginalThumb = '';
          original.hidden = true;
          const thumb = document.createElement('span');
          thumb.className = 'craft-face-thumb';
          thumb.dataset.faceThumb = '';
          const image = document.createElement('img');
          image.src = projectImage('cara-lienzo', 160);
          image.alt = '';
          image.decoding = 'async';
          thumb.append(image, overlay.cloneNode(true));
          button.prepend(thumb);
        });
      }
    }
    const options = player.querySelector<HTMLElement>('[data-face-options]')!;
    function syncFaceOptions() {
      for (const [key,value] of Object.entries(faceDesign)) {
        const input = options.querySelector<HTMLInputElement>('input[name="face-' + key + '"][value="' + value + '"]');
        if (input) input.checked = true;
      }
      const ink = faceTones[faceDesign.tone].ink;
      options.style.setProperty('--face-option-ink', ink);
      options.querySelectorAll<SVGSVGElement>('[data-face-preview]').forEach(preview => {
        preview.dataset.faceShape = faceDesign.shape;
        preview.dataset.faceExpression = preview.dataset.faceFixedExpression ?? faceDesign.expression;
        preview.style.setProperty('--face-ink', ink);
      });
    }
    options.addEventListener('change', () => {
      const selected = (key:string) => options.querySelector<HTMLInputElement>('input[name="face-' + key + '"]:checked')?.value;
      const next = normalizeFaceDesign({shape:selected('shape'),tone:selected('tone'),expression:selected('expression')});
      if (JSON.stringify(next) === JSON.stringify(faceDesign)) return;
      faceDesign = next;
      syncFaceOptions();
      cork.faceDesign = next;
      saveWorkshop();
      resetFaceJourney();
      const url = new URL(location.href);
      if (['ojos','color','expresion'].some(key => url.searchParams.has(key))) {
        url.searchParams.set('ojos', next.shape);
        url.searchParams.set('color', next.tone);
        url.searchParams.set('expresion', next.expression);
        history.replaceState(history.state, '', url);
      }
      renderFace();
      render();
    });
    syncFaceOptions();
    renderFace();
  }
  const picker = player.querySelector<HTMLDialogElement>('[data-pattern-picker]');
  let fitsPeto = true;
  let fitsStraps = true;
  player.querySelector('[data-flower-guide]')?.addEventListener('click', () => {
    if (pendingFit) return;
    printCorkPattern(petoDecoration(values), 'Guía de dibujo del girasol');
  });
  if (picker) {
    const main = selectedGuidePattern(project.template, values, project.kind);
    const size = (n:number) => Math.ceil((n + 10) / 10);
    const materials = player.querySelectorAll<HTMLElement>('[data-material-text]');
    if (project.id === 'peto') {
      materials[1].textContent = '1 pieza de fieltro azul vaquero de al menos ' + size(main.width) + ' × ' + size(main.canvasHeight) + ' cm';
      materials[7].textContent = '1 tira de papel de al menos ' + size(2 * cork.bodyHeight + cork.circumference / Math.PI) + ' cm de largo y ' + Math.max(10, Math.ceil(values.strapWidth)) + ' mm de ancho, 1 lápiz';
      const placement = pinaforePlacement(values, cork.bodyHeight);
      fitsPeto = placement.fits;
      player.querySelector<HTMLButtonElement>('[data-stage="0"] [data-next]')!.disabled = !fitsPeto;
      player.querySelector<HTMLElement>('[data-placement]')!.hidden = !placement.fits;
      player.querySelector<HTMLElement>('[data-placement-warning]')!.hidden = placement.fits;
      player.querySelector<HTMLElement>('[data-placement-front]')!.textContent = placement.front + ' mm';
      player.querySelector<HTMLElement>('[data-placement-back]')!.textContent = placement.back + ' mm';
      const bib = pinaforeParts(values)[1];
      const buttonSize = [5,4,3].find(size => size <= bib.width * .26 && size <= bib.height * .35);
      if (buttonSize) {
        materials[8].textContent = '2 botones de madera natural de ' + buttonSize + ' mm con agujeros';
        materials[3].textContent = '1 m de hilo crema';
      } else {
        materials[8].closest('li')!.hidden = true;
        const stage = player.querySelector<HTMLElement>('[data-stage="11"]')!;
        stage.querySelector<HTMLElement>('[data-stage-heading]')!.textContent = 'Comprueba los tirantes';
        stage.querySelector<HTMLElement>('[data-step-copy]')!.textContent =
          'En este tamaño no caben botones. Comprueba que las cuatro uniones están cosidas.';
        const image = stage.querySelector<HTMLImageElement>('.craft-stage-image img')!;
        image.dataset.craftSrc = projectImage('peto-tirantes-plano',480);
        image.dataset.craftSrcset = projectImageSrcset('peto-tirantes-plano');
        image.alt = 'Cose los tirantes delante';
        const zoom = stage.querySelector<HTMLElement>('[data-zoom-photo]')!;
        zoom.dataset.zoomSrc = projectImage('peto-tirantes-plano');
        zoom.dataset.zoomTitle = 'Cose los tirantes delante';
        zoom.setAttribute('aria-label','Ampliar foto · Cose los tirantes delante');
        stage.querySelectorAll('[data-step-marks], [data-mark-toggle], [data-mark-legend]').forEach(element => element.setAttribute('hidden',''));
        const jump = player.querySelector<HTMLElement>('[data-jump="11"]')!;
        jump.setAttribute('aria-label','Paso 12 · Comprueba los tirantes');
        jump.querySelector<HTMLElement>('.craft-step-name')!.textContent = 'Comprueba los tirantes';
        jump.querySelector<HTMLImageElement>('img')!.dataset.thumbSrc = projectImage('peto-tirantes-plano',160);
      }
    }
    if (project.id === 'brazos') {
      materials[0].textContent = '1 pieza de fieltro coral de al menos ' + size(values.handWidth * 2 + 8) + ' × ' + size(values.handHeight * 2 + 8) + ' cm';
      materials[1].textContent = '1 tira de fieltro verde azulado de al menos ' + size(values.bandWidth) + ' × ' + size(values.bandHeight) + ' cm';
      materials[2].textContent = '2 cordones de algodón verde azulado de 2 mm, de ' + (values.armLength + 6) + ' mm de largo cada uno';
      materials[4].textContent = '1 tijera, 1 regla, 1 lápiz, 1 tira de papel de al menos ' + Math.ceil((cork.circumference+20)/10) + ' cm y 1 plantilla a medida';
    }
    if (project.id === 'base') {
      materials[0].textContent = '1 cartón rígido marrón de al menos ' + size(values.baseWidth * 2) + ' × ' + size(values.baseDepth + 30) + ' cm';
      materials[1].textContent = '1 tira de cartón flexible marrón de al menos ' + size(values.collarWidth) + ' × ' + size(values.collarHeight) + ' cm';
      materials[6].textContent = '1 tira de papel de al menos ' + size(cork.circumference + 20) + ' cm';
    }
    picker.querySelector<HTMLElement>('[data-pattern-measures]')!.textContent =
      'Para ' + cork.name + ' · contorno ' + cork.circumference + ' mm · altura ' + cork.bodyHeight + ' mm.';
    let open = player.querySelector<HTMLButtonElement>('[data-open-pattern]')!;
    player.querySelectorAll<HTMLButtonElement>('[data-open-pattern]').forEach(trigger => trigger.addEventListener('click', () => { open = trigger; picker.showModal(); }));
    const measure = player.querySelector<HTMLInputElement>('[data-strap-measure]');
    const baseMeasure = player.querySelector<HTMLInputElement>('[data-base-measure]');
    const armMeasure = player.querySelector<HTMLInputElement>('[data-arm-band-measure]');
    mountPatternDials(player);
    const cutLength = player.querySelector<HTMLElement>('[data-cut-length]');
    const savedLength = cork.overrides[project.guideId]?.strapLength;
    const savedBase = cork.overrides[project.guideId]?.baseCircumference;
    const savedArm = cork.overrides[project.guideId]?.armBandCircumference;
    if (measure && savedLength) measure.value = String(Math.round((savedLength - 6) * 10) / 10);
    if (baseMeasure && savedBase) baseMeasure.value = String(savedBase);
    if (armMeasure && savedArm) armMeasure.value = String(savedArm);
    function showMeasureError(input: HTMLInputElement) {
      const error = player!.querySelector<HTMLElement>('[data-measure-error]')!;
      const valid = input.validity.valid && Number.isFinite(input.valueAsNumber);
      error.hidden = valid;
      error.textContent = valid ? '' : 'Escribe una medida entre ' + input.min + ' y ' + input.max + ' mm.';
      input.setAttribute('aria-invalid',String(!valid));
      updatePrintAccess();
      return valid;
    }
    function invalidateCutting() {
      state.completed = state.completed.filter((n:number) => n < 2);
      baseChecks = [];
      persist();
    }
    function clearMeasurement(key: 'strapLength' | 'baseCircumference' | 'armBandCircumference') {
      const saved = cork.overrides[project.guideId];
      if (!saved || saved[key] === undefined) return;
      delete saved[key];
      invalidateCutting(); saveWorkshop();
    }
    const prompt = picker.querySelector<HTMLElement>('[data-measure-prompt]');
    const mainButton = picker.querySelector<HTMLButtonElement>('[data-print-part=main]')!;
    const strapWidth = player.querySelector<HTMLInputElement>('[data-strap-width]');
    const strapWidthError = player.querySelector<HTMLElement>('[data-strap-width-error]');
    if (strapWidth && strapWidthError) {
      const max = maxPinaforeStrapWidth(values);
      strapWidth.max = String(max);
      strapWidth.value = String(values.strapWidth);
      player.querySelector<HTMLElement>('[data-strap-width-limit]')!.textContent =
        'De 2 a ' + max.toLocaleString('es') + ' mm';
      function checkWidth() {
        fitsStraps = strapWidth!.validity.valid && Number.isFinite(strapWidth!.valueAsNumber);
        const thickness = Math.max(4, Math.min(36, 36 * (Number(strapWidth!.value) || 2) / max));
        const top = 28 - thickness / 2, bottom = 28 + thickness / 2;
        const shape = player!.querySelector<SVGRectElement>('[data-strap-width-shape]')!;
        shape.setAttribute('y',String(top)); shape.setAttribute('height',String(thickness));
        player!.querySelector('[data-strap-width-arrow]')!.setAttribute('d',
          'M146 '+top+'V'+bottom+' M141 '+top+'H151 M141 '+bottom+'H151');
        strapWidthError!.hidden = fitsStraps;
        strapWidthError!.textContent = fitsStraps ? '' : 'Ajusta el ancho entre 2 y ' + max + ' mm antes de imprimir.';
        if (!fitsStraps) player!.querySelector<HTMLDetailsElement>('[data-strap-width-details]')!.open = true;
        player!.querySelector<HTMLButtonElement>('[data-stage="1"] [data-next]')!.disabled = pendingFit || !fitsStraps;
      }
      checkWidth();
      strapWidth.addEventListener('input', () => {
        checkWidth();
        if (fitsStraps && values.strapWidth !== strapWidth.valueAsNumber) {
          values.strapWidth = strapWidth.valueAsNumber;
          cork.overrides[project.guideId] = {...cork.overrides[project.guideId], strapWidth:values.strapWidth};
          invalidateCutting(); saveWorkshop(); render();
        }
        updatePrintAccess();
      });
    }
    function updatePrintAccess() {
      const currentMeasure = project.id === 'base' ? baseMeasure : project.id === 'brazos' ? armMeasure : measure;
      const measureValid = !!currentMeasure && currentMeasure.validity.valid && Number.isFinite(currentMeasure.valueAsNumber);
      if (cutLength) {
        cutLength.hidden = !measureValid;
        if (measureValid) {
          const mm = currentMeasure!.valueAsNumber;
          const length = project.id === 'base' ? collarLength(mm) : project.id === 'brazos' ? armBandLength(mm) : mm + 6;
          const piece = project.id === 'base' ? 'Collar' : project.id === 'brazos' ? 'Banda' : 'Tirante';
          const margin = (length - mm) * 100 / length;
          cutLength.style.setProperty('--left', (project.id === 'peto' ? margin / 2 : 0) + '%');
          cutLength.style.setProperty('--right', (project.id === 'peto' ? margin / 2 : margin) + '%');
          cutLength.style.setProperty('--strip', project.id === 'peto' ? '#355c89' : project.id === 'base' ? '#96653a' : '#237664');
          cutLength.textContent = piece + ' · ' + length.toLocaleString('es', {maximumFractionDigits:1}) + ' mm';
        }
      }
      const platformValid = project.id !== 'base' || (
        [...player!.querySelectorAll<HTMLInputElement>('[data-base-width], [data-base-depth]')].every(input => input.validity.valid) &&
        supportFit(values).errors.length === 0);
      const ready = !pendingFit && measureValid && platformValid &&
        !!(project.id === 'base' ? cork.overrides[project.guideId]?.baseCircumference : project.id === 'brazos' ? cork.overrides[project.guideId]?.armBandCircumference : cork.overrides[project.guideId]?.strapLength);
      if (prompt) {
        const armErrors = project.id === 'brazos' ? armFit(values) : [];
        if (project.id === 'brazos') {
          player!.querySelector<HTMLElement>('[data-arm-fit-warning]')!.hidden = !armErrors.length;
          player!.querySelector<HTMLElement>('[data-arm-fit-error]')!.textContent = armErrors.join(' ');
        }
        prompt.querySelector('p')!.textContent = !fitsPeto ? 'Este peto necesita un corcho más alto.' : !fitsStraps ? 'Ajusta el ancho de los tirantes antes de imprimir.' : !platformValid ? 'Revisa el tamaño de la plataforma.' : armErrors.length ? 'Revisa el tamaño de las manos y la banda.' : ready ? 'Puedes revisar la medida antes de imprimir.' : project.id === 'base' ? 'Mide primero el contorno inferior del corcho.' : project.id === 'brazos' ? 'Mide el contorno a la altura de los brazos.' : 'Mide primero el papel para ajustar los tirantes.';
        const measureGo = prompt.querySelector('button')!;
        measureGo.querySelector('span')!.textContent = !fitsPeto ? 'Corchos' : !fitsStraps || !platformValid || armErrors.length ? 'Ajustar' : ready ? 'Revisar' : 'Medir';
        measureGo.setAttribute('aria-label', !fitsPeto ? 'Elegir otro corcho' : !fitsStraps ? 'Ajustar ancho' : !platformValid ? 'Revisar plataforma' : armErrors.length ? 'Revisar tamaños' : ready ? 'Revisar medida' : project.id === 'base' ? 'Medir la base' : project.id === 'brazos' ? 'Medir la banda' : 'Medir tirantes');
        mainButton.disabled = !ready || !fitsPeto || !fitsStraps;
        if (project.id === 'base') picker.querySelectorAll<HTMLButtonElement>('[data-print-part]').forEach(button => { button.disabled = !ready; });
        if (project.id === 'brazos') picker.querySelectorAll<HTMLButtonElement>('[data-print-part]').forEach(button => { button.disabled = !ready || armFit(values).length > 0; });
        if (project.id === 'peto') picker.querySelectorAll<HTMLButtonElement>('[data-print-part]').forEach(button => { button.disabled = !fitsPeto || !fitsStraps || (button === mainButton && !ready); });
        if (project.id === 'base' || project.id === 'peto' || project.id === 'brazos') {
          player!.querySelector<HTMLButtonElement>('[data-stage="1"] [data-next]')!.disabled =
            !ready || !fitsPeto || !fitsStraps || !!armErrors.length;
        }
      if (pendingFit) picker.querySelectorAll<HTMLButtonElement>('[data-print-part]').forEach(button => { button.disabled = true; });
      }
    }
    updatePrintAccess();
    picker.querySelector('[data-measure-go]')?.addEventListener('click', () => {
      if (!fitsPeto) { location.href = '/taller-de-corcho/medidas/'; return; }
      picker.close(); state.current = (!fitsStraps || project.id === 'brazos') && state.completed.includes(0) ? 1 : 0; persist(); render(true);
      if (!fitsStraps) {
        const details = player.querySelector<HTMLDetailsElement>('[data-strap-width-details]')!;
        details.open = true;
        if (state.current === 1) strapWidth?.focus();
      }
    });
    measure?.addEventListener('input', () => {
      if (!showMeasureError(measure)) { clearMeasurement('strapLength'); return; }
      const length = Math.round((measure.valueAsNumber + 6) * 10) / 10;
      if (values.strapLength !== length) invalidateCutting();
      cork.overrides[project.guideId] = {...cork.overrides[project.guideId], strapLength:length};
      Object.assign(values, {strapLength:length});
      updatePrintAccess();
      const updated = selectedGuidePattern(project.template, values, project.kind);
      const size = (n:number) => Math.ceil((n + 10) / 10);
      materials[1].textContent = '1 pieza de fieltro azul vaquero de al menos ' + size(updated.width) + ' × ' + size(updated.canvasHeight) + ' cm';
      saveWorkshop();
    });
    armMeasure?.addEventListener('input', () => {
      if (!showMeasureError(armMeasure)) { clearMeasurement('armBandCircumference'); return; }
      const circumference = armMeasure.valueAsNumber;
      const bandWidth = armBandLength(circumference);
      if (values.armBandCircumference !== circumference || values.bandWidth !== bandWidth) invalidateCutting();
      Object.assign(values, {armBandCircumference:circumference, bandWidth});
      cork.overrides[project.guideId] = {...cork.overrides[project.guideId], armBandCircumference:circumference, bandWidth};
      materials[1].textContent = '1 tira de fieltro verde azulado de al menos ' + Math.ceil((bandWidth+10)/10) + ' × ' + Math.ceil((values.bandHeight+10)/10) + ' cm';
      materials[4].textContent = '1 tijera, 1 regla, 1 lápiz, 1 tira de papel de al menos ' + Math.ceil((circumference+20)/10) + ' cm y 1 plantilla a medida';
      saveWorkshop(); updatePrintAccess();
    });
    player.querySelector('[data-arm-reset-size]')?.addEventListener('click', () => {
      const defaults = workshopMeasurements(cork.circumference, cork.bodyHeight, Math.max(5,Math.round(cork.bodyHeight*.3)));
      const circumference = values.armBandCircumference;
      const sizes = {handWidth:defaults.handWidth, handHeight:defaults.handHeight, bandHeight:defaults.bandHeight, bandWidth:armBandLength(circumference)};
      Object.assign(values,sizes);
      cork.overrides[project.guideId] = {...cork.overrides[project.guideId], ...sizes};
      previousArms = null; invalidateCutting(); updatePrintAccess();
      if (saveWorkshop()) location.reload();
    });
    const baseWidth = player.querySelector<HTMLInputElement>('[data-base-width]');
    const baseDepth = player.querySelector<HTMLInputElement>('[data-base-depth]');
    const baseError = player.querySelector<HTMLElement>('[data-base-size-error]');
    function updateBaseSize() {
      if (!baseWidth || !baseDepth || !baseError) return;
      baseWidth.value = String(values.baseWidth);
      baseDepth.value = String(values.baseDepth);
      const placement = supportPlacement(values);
      player!.querySelectorAll<HTMLElement>('[data-support-placement]').forEach(figure => {
        figure.querySelector('svg')!.setAttribute('viewBox','0 0 '+(values.baseWidth+4)+' '+(values.baseDepth+4));
        const oval = figure.querySelector('[data-support-oval]')!;
        for (const [key,value] of Object.entries({cx:placement.cx,cy:placement.cy,rx:values.baseWidth/2,ry:values.baseDepth/2})) oval.setAttribute(key,String(value));
        const circle = figure.querySelector('[data-support-circle]')!;
        for (const [key,value] of Object.entries({cx:placement.cx,cy:placement.cy,r:placement.radius})) circle.setAttribute(key,String(value));
        figure.querySelectorAll('[data-support-braces] line').forEach((line,index) => {
          const b = placement.braces[index];
          for (const [key,value] of Object.entries({x1:b.x,x2:b.x,y1:b.startY,y2:b.endY})) line.setAttribute(key,String(value));
        });
      });
      const fit = supportFit(values);
      baseError.textContent = [...fit.errors, ...fit.warnings].join(' ');
      player.querySelector<HTMLButtonElement>('[data-stage="1"] [data-next]')!.disabled = pendingFit || fit.errors.length > 0;
      updatePrintAccess();
      if (fit.errors.length) picker!.querySelectorAll<HTMLButtonElement>('[data-print-part]').forEach(button => { button.disabled = true; });
      materials[0].textContent = '1 cartón rígido marrón de al menos ' + Math.ceil((values.baseWidth * 2 + 10) / 10) + ' × ' + Math.ceil((values.baseDepth + 40) / 10) + ' cm';
    }
    function onBaseSizeInput() {
      if (!baseWidth || !baseDepth || !baseWidth.validity.valid || !baseDepth.validity.valid) {
        if (baseError) baseError.textContent = 'Revisa el ancho y el fondo de la plataforma.';
        player.querySelector<HTMLButtonElement>('[data-stage="1"] [data-next]')!.disabled = true;
        updatePrintAccess();
        return;
      }
      if (values.baseWidth !== baseWidth.valueAsNumber || values.baseDepth !== baseDepth.valueAsNumber) invalidateCutting();
      values.baseWidth = baseWidth.valueAsNumber;
      values.baseDepth = baseDepth.valueAsNumber;
      cork.overrides[project.guideId] = {...cork.overrides[project.guideId], baseWidth:values.baseWidth, baseDepth:values.baseDepth};
      saveWorkshop();
      persist(); updateBaseSize();
    }
    baseWidth?.addEventListener('input', onBaseSizeInput);
    baseDepth?.addEventListener('input', onBaseSizeInput);
    if (project.id === 'base') updateBaseSize();
    baseMeasure?.addEventListener('input', () => {
      if (!showMeasureError(baseMeasure)) { clearMeasurement('baseCircumference'); return; }
      const circumference = baseMeasure.valueAsNumber;
      if (values.baseCircumference !== circumference) invalidateCutting();
      const suggested = supportSuggestions(circumference, cork.bodyHeight);
      const old = cork.overrides[project.guideId] ?? {};
      cork.overrides[project.guideId] = {...old, baseCircumference:circumference};
      Object.assign(values, suggested, {
        baseWidth:Math.max(suggested.baseWidth, old.baseWidth || 0),
        baseDepth:Math.max(suggested.baseDepth, old.baseDepth || 0),
        collarWidth:collarLength(circumference),
      });
      const fit = supportFit(values);
      updatePrintAccess();
      if (fit.errors.length) mainButton.disabled = true;
      updateBaseSize();
      materials[0].textContent = '1 cartón rígido marrón de al menos ' + Math.ceil((values.baseWidth * 2 + 10) / 10) + ' × ' + Math.ceil((values.baseDepth + 40) / 10) + ' cm';
      materials[1].textContent = '1 tira de cartón flexible marrón de al menos ' + Math.ceil((values.collarWidth + 10) / 10) + ' × ' + Math.ceil((values.collarHeight + 10) / 10) + ' cm';
      saveWorkshop();
    });
    picker.querySelector('[data-picker-close]')?.addEventListener('click', () => picker.close());
    picker.querySelectorAll<HTMLButtonElement>('[data-print-part]').forEach(button => button.addEventListener('click', () => {
      if (pendingFit) return;
      let pattern = selectedGuidePattern(project.template, values, project.kind, faceDesign);
      if (project.id === 'cara') pattern = {...pattern, path:pattern.guide, guide:'', kind:'face'};
      let title = project.title;
      if (button.dataset.printPart === 'flower') {
        pattern = petoDecoration(values); title = 'Guía de dibujo del girasol';
      } else if (button.dataset.printPart === 'collar') {
        pattern = makeWorkshopStrip(values.collarWidth, values.collarHeight, true); title = 'Collar con pestañas';
      } else if (button.dataset.printPart === 'braces') {
        const {height:h,width:w} = braceDimensions(values.collarHeight);
        pattern = {width:2*w+10,canvasHeight:h+4,path:'M2 2v'+h+'h'+w+'Z M'+(w+6)+' 2v'+h+'h'+w+'Z',guide:''};
        title = 'Dos refuerzos';
      }
      picker.close(); open.focus(); printCorkPattern(pattern, title);
    }));
  }
  render();
  player.dataset.craftReady = 'true';
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (JSON.stringify(loadWorkshop()) !== JSON.stringify(workshop)) { location.reload(); return; }
    stored = upgradeCraftJourneys(readJson(key));
    state = journeyForFit(stored[project.id], project, cork.fitRevision);
    if (project.id === 'brazos') previousArms = journeyNeedsFitReview(stored.brazos, cork.fitRevision) ? null : stored.brazos?.previousArms;
    baseChecks = journeyNeedsFitReview(stored.base, cork.fitRevision) ? [] : normalizeBaseChecks(stored.base?.baseChecks);
    render();
  });
}
window.addEventListener('storage', event => {
  if (event.key === null || event.key?.endsWith(':' + workshopStorageKey) || event.key === 'lvc:v1:active' || event.key?.endsWith(':' + key) || (!player && event.key?.includes(':' + craftStorageKey + ':'))) {
    stored = upgradeCraftJourneys(readJson(key));
    if (player) location.reload(); else updateCards();
  }
});
