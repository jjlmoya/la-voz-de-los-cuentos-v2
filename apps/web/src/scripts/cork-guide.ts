import { bindWorkshopSteps, updateStepToken } from './workshop-steps';
import { mountPatternDials } from './pattern-dial';
import { wearableMaterialList } from '../lib/wearable-materials.mjs';
import { workshopGuides, workshopMeasurements, selectedGuidePattern, makeWorkshopStrip } from '../lib/cork-guides.mjs';
import { wearableSuggestions, wearableExtraPattern } from '../lib/wearable-patterns.mjs';
import { normalizeFaceDesign, faceDesignFromQuery, faceShapes, faceTones, faceExpressions } from '../lib/face-designs.mjs';
import { corkPatterns, crownMaterialList } from '../lib/cork-patterns.mjs';
import { collarLength, braceDimensions, supportFit } from '../lib/support-geometry.mjs';
import { pinaforeFit } from '../lib/pinafore-pattern.mjs';
import { armFit } from '../lib/arm-pattern.mjs';
import { jacketFit } from '../lib/jacket-pattern.mjs';
import { strawFit, strawParts } from '../lib/straw-hat-pattern.mjs';
import { structuredHatParts } from '../lib/structured-hat-parts.mjs';
import { bowParts } from '../lib/bow-parts.mjs';
import { wizardFit } from '../lib/wizard-hat-pattern.mjs';
import { scarfFit } from '../lib/scarf-pattern.mjs';
import { shortsFit } from '../lib/shorts-pattern.mjs';
import { vestFit } from '../lib/vest-pattern.mjs';
import { capeDimensions, leafCapeFit } from '../lib/leaf-cape-pattern.mjs';
import { dressFit } from '../lib/dress-pattern.mjs';
import { prepareCorkPrint, printCorkPattern } from './cork-print';

import { progress } from '../lib/progress';
import { readGuideJourney, readStoredGuideJourney, completeGuideStep, guideJourneyKey } from '../lib/legacy-journey.mjs';
import { workshopStorageKey, legacyWorkshopKey, normalizeWorkshop, activeCork, addCorkProfile, corkPresets, updateCorkDimensions, needsCorkFitReview, reviewCorkFit } from '../lib/workshop-profiles.mjs';
import { saveWorkshopState } from './workshop-storage';
import { corkMeasureVisual } from '../lib/cork-measure-visual.mjs';
type GuideId = string;
type Values = ReturnType<typeof workshopMeasurements> & { circumference: number; bodyHeight: number };
function load() {
  try {
    return normalizeWorkshop(JSON.parse(progress.getItem(workshopStorageKey) || 'null'),
      JSON.parse(localStorage.getItem(legacyWorkshopKey) || 'null'));
  } catch { return normalizeWorkshop(null, null); }
}
function persist(state: ReturnType<typeof load>) {
  return saveWorkshopState(state);
}

const measureForm = document.querySelector<HTMLFormElement>('[data-measure-form]');
if (measureForm) {
  let state = load();
  let saved = activeCork(state);
  const faceOptions = document.querySelector<HTMLElement>('[data-face-options]');
  let faceDesign = faceOptions ? faceDesignFromQuery(location.search, saved.faceDesign) : normalizeFaceDesign(saved.faceDesign);
  function showFaceDesign() {
    if (!faceOptions) return;
    for (const [name,value] of Object.entries(faceDesign)) {
      const input = faceOptions.querySelector<HTMLInputElement>('input[name="face-' + name + '"][value="' + value + '"]');
      if (input) input.checked = true;
    }
    document.querySelectorAll<SVGSVGElement>('[data-face-preview]').forEach(svg => {
      svg.dataset.faceShape = faceDesign.shape;
      svg.dataset.faceExpression = svg.dataset.faceFixedExpression ?? faceDesign.expression;
      svg.style.setProperty('--face-ink', faceTones[faceDesign.tone].ink);
    });
    const instruction = faceOptions.querySelector<HTMLElement>('[data-face-instruction]')!;
    const shape = faceShapes[faceDesign.shape];
    instruction.textContent = faceExpressions[faceDesign.expression].instruction + ' ' +
      (faceDesign.expression === 'dormida' ? 'Pinta las curvas con un pincel fino.' :
          shape.star ? 'Traza dos estrellas pequeñas con pintura ' + faceTones[faceDesign.tone].label.toLowerCase() + '.' :
          'Pinta dos óvalos pequeños con pintura ' + faceTones[faceDesign.tone].label.toLowerCase() + '.') +
      (shape.gloss && faceDesign.expression !== 'dormida' ? ' Añade un toque claro para el brillo.' : '');
  }
  const cards = document.querySelector<HTMLElement>('[data-cork-cards]')!;
  const cardTemplate = document.querySelector<HTMLTemplateElement>('[data-cork-card-template]')!;
  function renderCards() {
    const existing = new Map([...cards.querySelectorAll<HTMLButtonElement>('[data-cork-card]')].map(card => [card.dataset.corkCard,card] as const));
    const format = (n:number) => new Intl.NumberFormat('es', {maximumFractionDigits:1}).format(n);
    for (const profile of state.profiles) {
      const card = existing.get(profile.id) ?? cardTemplate.content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
      existing.delete(profile.id);
      card.dataset.corkCard = profile.id;
      card.setAttribute('aria-pressed', String(profile.id === state.activeId));
      card.querySelector('[data-card-name]')!.textContent = profile.name;
      card.querySelector('[data-card-circumference]')!.textContent = format(profile.circumference);
      card.querySelector('[data-card-height]')!.textContent = format(profile.bodyHeight);
      const shape = corkMeasureVisual(profile.circumference, profile.bodyHeight);
      const set = (selector:string, attrs:Record<string,number|string>) => {
        const element = card.querySelector(selector);
        for (const [key,value] of Object.entries(attrs)) element?.setAttribute(key,String(value));
      };
      set('[data-card-side]', {d:shape.side});
      set('[data-card-top]', {cx:shape.cx,cy:shape.top,rx:shape.rx,ry:shape.ry});
      set('[data-card-shadow]', {cy:shape.bottom+shape.ry+2,rx:shape.rx+5});
      const strokes = Array.from({length:18}, (_,i) => {
        const x = shape.cx - shape.rx * .8 + ((i*37)%97)/97 * shape.rx * 1.6;
        const y = shape.top + (shape.bottom-shape.top) * (.13 + ((i*23)%89)/89 * .76);
        return 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + Math.min(3,shape.rx*.16).toFixed(1) + ' 1.2';
      }).join(' ');
      set('[data-card-grain]', {d:strokes});
      const pad = Math.max(5, shape.rx*.2);
      set('svg:first-child', {viewBox:[shape.cx-shape.rx-pad,shape.top-shape.ry-pad,shape.rx*2+pad*2,
        shape.bottom-shape.top+shape.ry*2+pad*2].join(' ')});
      if (!card.isConnected) cards.append(card);
    }
    existing.forEach(card => card.remove());
    const addButton = document.querySelector<HTMLButtonElement>('[data-cork-add]')!;
    const count = document.querySelector<HTMLElement>('[data-collection-count]')!;
    count.hidden = state.profiles.length < 2;
    count.textContent = (state.profiles.indexOf(saved)+1) + ' / ' + state.profiles.length;
    addButton.disabled = state.profiles.length >= 100;
    revealActiveCard();
  }
  function revealActiveCard() {
    const active = cards.querySelector<HTMLElement>('[aria-pressed=true]');
    if (active) {
      const row = active.getBoundingClientRect(), box = cards.getBoundingClientRect();
      if (row.left < box.left) cards.scrollLeft += row.left - box.left - 4;
      else if (row.right > box.right) cards.scrollLeft += row.right - box.right + 4;
      if (row.top < box.top) cards.scrollTop += row.top - box.top;
      else if (row.bottom > box.bottom) cards.scrollTop += row.bottom - box.bottom;
    }
  }
  new ResizeObserver(revealActiveCard).observe(cards);
  cards.addEventListener('click', event => {
    const card = (event.target as Element).closest<HTMLButtonElement>('[data-cork-card]');
    if (!card || card.dataset.corkCard === state.activeId) return;
    state.activeId = card.dataset.corkCard!;
    saved = activeCork(state);
    persist(state);
    showSaved();
    setCorkStatus('Guardado');
    cards.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();
  });
  const nameInput = measureForm.elements.namedItem('name') as HTMLInputElement;
  const status = document.querySelector<HTMLElement>('[data-cork-status]')!;
  function setCorkStatus(message: string) {
    status.textContent = document.querySelector('[data-workshop-storage-warning]') ? 'Sin guardar en este dispositivo.' : message;
  }
  const deleteButton = document.querySelector<HTMLButtonElement>('[data-cork-delete]')!;
  const confirmDelete = document.querySelector<HTMLElement>('[data-delete-confirm]')!;
  const circumference = measureForm.elements.namedItem('circumference') as HTMLInputElement;
  const bodyHeight = measureForm.elements.namedItem('bodyHeight') as HTMLInputElement;
  const measureError = document.querySelector<HTMLElement>('[data-measure-error]')!;
  const workspace = measureForm.closest<HTMLElement>('[data-focused-measure]')!;
  function focusMeasure(name: string) {
    if (name !== 'circumference' && name !== 'bodyHeight') return;
    workspace.dataset.focusedMeasure = name;
    workspace.querySelectorAll<HTMLButtonElement>('[data-measure-pick]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.measurePick === name));
    });
  }
  measureForm.addEventListener('focusin', event => {
    focusMeasure((event.target as HTMLInputElement).name || (event.target as HTMLElement).dataset.measureAdjust || '');
  });
  workspace.querySelectorAll<HTMLButtonElement>('[data-measure-pick]').forEach(button => {
    button.addEventListener('click', () => {
      focusMeasure(button.dataset.measurePick!);
      const input = measureForm!.elements.namedItem(button.dataset.measurePick!) as HTMLInputElement;
      input.focus();
      input.select();
    });
  });
  const pages = document.querySelector<HTMLElement>('[data-pattern-pages]');
  function showCorkVisual() {
    const visual=document.querySelector<HTMLElement>('[data-measure-visual]');
    if (!visual) return;
    const shape=corkMeasureVisual(saved.circumference,saved.bodyHeight);
    for (const selector of ['[data-cork-side]','[data-cork-grain]']) visual.querySelector(selector)?.setAttribute('d',shape.side);
    const set = (selector:string, attrs:Record<string,number|string>) => {
      const element=visual.querySelector(selector);
      for (const [key,value] of Object.entries(attrs)) element?.setAttribute(key,String(value));
    };
    set('[data-cork-top]',{cx:shape.cx,cy:shape.top,rx:shape.rx,ry:shape.ry});
    set('[data-cork-contour]',{cx:shape.cx,cy:shape.contourY,rx:shape.rx,ry:shape.ry});
    set('[data-cork-shadow]',{cy:shape.bottom+shape.ry+2,rx:shape.rx+5});
    set('[data-cork-height]',{d:shape.heightMark});
    set('[data-cork-width]',{d:shape.widthMark});
    set('[data-top-view-shadow]',{r:shape.topViewRadius+3});
    set('[data-top-view-face]',{r:shape.topViewRadius});
    set('[data-top-view-grain]',{r:shape.topViewRadius});
    set('[data-top-view-contour]',{r:shape.topViewRadius+3});
    set('[data-top-view-width]',{d:'M'+(300-shape.topViewRadius)+' 105H'+(300+shape.topViewRadius)});
    const format = (n:number) => new Intl.NumberFormat('es',{maximumFractionDigits:1}).format(n) + ' mm';
    for (const [selector,value] of [['[data-visual-height]',saved.bodyHeight],['[data-visual-diameter]',shape.diameter],['[data-visual-circumference]',saved.circumference]] as const) {
      const element=visual.querySelector(selector);
      if (element) element.textContent=format(value);
    }
  }

  function defaultsForMeasures(): Values {
    const { circumference: c, bodyHeight: h } = saved;
    return { circumference: c, bodyHeight: h, ...workshopMeasurements(c, h, Math.max(5, Math.round(h * .3))) };
  }

  const sections = [...document.querySelectorAll<HTMLElement>('[data-guide]')].map(section => {
    const id = section.dataset.guide as GuideId;
    const template = section.dataset.template!;
    const patternKind = section.dataset.patternKind;
    const form = section.querySelector<HTMLFormElement>('[data-guide-form]')!;
    const fields = [...form.querySelectorAll<HTMLInputElement>('input[type=number]')];
    const svg = section.querySelector<SVGSVGElement>('[data-guide-preview]')!;
    const path = section.querySelector<SVGPathElement>('[data-guide-path]')!;
    const line = section.querySelector<SVGPathElement>('[data-guide-line]')!;
    const error = section.querySelector<HTMLElement>('[data-guide-error]')!;
    const name = workshopGuides.find(guide => guide.id === id)!.title;
    const review = form.querySelector<HTMLElement>('[data-fit-review]')!;
    const reviewError = form.querySelector<HTMLElement>('[data-fit-review-error]')!;
    const confirm = form.querySelector<HTMLButtonElement>('[data-fit-confirm]')!;
    const printButtons = form.querySelectorAll<HTMLButtonElement>('[data-guide-print], [data-extra-print], [data-brace-print]');
    const pendingFit = () => needsCorkFitReview(saved, id);

    function syncFields() {
      const pending = pendingFit();
      review.hidden = confirm.hidden = !pending;
      confirm.disabled = !pending;
      reviewError.hidden = true;
      for (const button of printButtons) button.disabled = button.hidden = pending;
      const suggested = defaultsForMeasures();
      if (template === 'wearable') Object.assign(suggested, wearableSuggestions(patternKind, saved.circumference, saved.bodyHeight));
      for (const field of fields) {
        const key = field.name as keyof Values;
        if (key === 'crownHeight' || (key === 'garmentHeight' && template !== 'wearable')) field.max = String(saved.bodyHeight);
        const custom = saved.overrides[id]?.[key];
        const ratio = corkPatterns[template as keyof typeof corkPatterns]?.heightRatio;
        const oldCollar = template === 'base' ? saved.overrides[id]?.collarWidth : undefined;
        const oldCircumference = oldCollar ? Math.max(20, Math.min(400, Math.round((oldCollar > 74.7 ? oldCollar - 8 : oldCollar / 1.12) * 10) / 10)) : undefined;
        if (key === 'collarHeight') field.max = String(Math.min(100, saved.bodyHeight + 8));
        const value = custom ?? (key === 'baseCircumference' && oldCircumference ? oldCircumference :
          key === 'garmentHeight' && ratio ? Math.max(5, Math.round(saved.bodyHeight * ratio)) : suggested[key]);
        if (key === 'collarHeight') { field.value = String(Math.min(value, Number(field.max))); continue; }
        field.value = String(key === 'crownHeight' || (key === 'garmentHeight' && template !== 'wearable') ? Math.min(value, saved.bodyHeight) : value);
      }
    }

    function readValues(): Values {
      const current = defaultsForMeasures();
      if (patternKind === 'brim') Object.assign(current, {hatStyle: section.dataset.hatStyle});
      if (patternKind === 'dress') Object.assign(current, { dressMotif: section.dataset.dressMotif });
      for (const field of fields) current[field.name as keyof Values] = field.valueAsNumber;
      if (patternKind === 'cape') {
        const {overlap,trimLength} = capeDimensions(current.pieceWidth);
        Object.assign(current, {capeOverlap:overlap,capeTrimLength:trimLength});
      }
      current.armCutLength = current.armLength + 6;
      if (template === 'base') current.collarWidth = collarLength(current.baseCircumference);
      return current;
    }

    function render() {
      if (!measureForm!.checkValidity() || !form.checkValidity()) {
        error.textContent = 'Revisa las medidas antes de imprimir.';
        return false;
      }
      error.textContent = '';
      const current = readValues();
      const fit = template === 'base' ? supportFit(current) : null;
      const fitErrors = template === 'hand' ? armFit(current) : patternKind === 'brim' ? strawFit(current) : patternKind === 'cone' ? wizardFit(current) : patternKind === 'scarf' ? scarfFit(current) : patternKind === 'shorts' ? shortsFit(current) : patternKind === 'vest' ? vestFit(current) : patternKind === 'cape' ? leafCapeFit(current) : patternKind === 'dress' ? dressFit(current) : patternKind === 'jacket' ? jacketFit(current) : patternKind === 'pinafore' ? pinaforeFit(current) : fit?.errors ?? [];
      error.textContent = fitErrors.join(' ');
      const warning = section.querySelector<HTMLElement>('[data-guide-warning]');
      if (warning) warning.textContent = fit?.warnings.join(' ') ?? '';
      section.querySelectorAll<HTMLElement>('[data-step-value]').forEach(element => {
        const key = element.dataset.stepValue as keyof Values;
        if (key in current) element.textContent = String(current[key]);
      });
      if (template === 'wearable') {
        const guide = workshopGuides.find(item => item.id === id)!;
        const materials = wearableMaterialList(guide, current);
        section.querySelectorAll<HTMLElement>('[data-material-label]').forEach(label => {
          const material = materials[Number(label.dataset.materialLabel)];
          if (material) label.textContent = material[1];
        });
      }
      if (template === 'crown') {
        const materials = crownMaterialList(current);
        section.querySelectorAll<HTMLElement>('[data-material-label]').forEach(label => {
          const material = materials[Number(label.dataset.materialLabel)];
          if (material) label.textContent = material[1];
        });
      }
      const pattern = selectedGuidePattern(template, current, patternKind, faceDesign);
      if (patternKind === 'bow') {
        const parts = new Map(bowParts(current).map(part => [part.key, part]));
        section.querySelectorAll<SVGSVGElement>('[data-bow-art]').forEach(art => {
          art.querySelectorAll<SVGPathElement>('[data-bow-part], [data-bow-guide]').forEach(path => {
            const part = parts.get(path.dataset.bowPart ?? path.dataset.bowGuide);
            if (part) path.setAttribute('d', path.hasAttribute('data-bow-part') ? part.path : part.guide);
          });
          art.querySelectorAll<SVGSVGElement>('[data-bow-view]').forEach(view => {
            const part = parts.get(view.dataset.bowView);
            if (part) view.setAttribute('viewBox', part.viewBox);
          });
        });
      }
      if (patternKind === 'top-hat' || patternKind === 'feather-hat') {
        const parts = new Map(structuredHatParts(patternKind, current).map(part => [part.key, part]));
        section.querySelectorAll<SVGSVGElement>('[data-structured-hat]').forEach(art => {
          art.querySelectorAll<SVGPathElement>('[data-structured-part], [data-structured-guide]').forEach(path => {
            const part = parts.get(path.dataset.structuredPart ?? path.dataset.structuredGuide);
            if (part) path.setAttribute('d', path.hasAttribute('data-structured-part') ? part.path : part.guide);
          });
          art.querySelectorAll<SVGSVGElement>('[data-structured-view]').forEach(view => {
            const part = parts.get(view.dataset.structuredView);
            if (part) view.setAttribute('viewBox', `0 0 ${part.width} ${part.height}`);
          });
        });
      }
      if (patternKind === 'brim') {
        const parts = new Map(strawParts(current).map(part => [part.key, part]));
        section.querySelectorAll<SVGSVGElement>('[data-straw-art]').forEach(art => {
          art.querySelectorAll<SVGPathElement>('[data-straw-outline], [data-straw-guide]').forEach(path => {
            const part = parts.get(path.dataset.strawOutline ?? path.dataset.strawGuide);
            if (part) path.setAttribute('d', path.hasAttribute('data-straw-outline') ? part.path : part.guide);
          });
          art.querySelectorAll<SVGGElement>('[data-straw-place]').forEach(group => {
            const part = parts.get(group.dataset.strawPlace);
            if (!part) return;
            const [x,y,w,h] = group.dataset.strawBox!.split(',').map(Number);
            const scale = Math.min(w / part.width, h / part.height);
            group.setAttribute('transform', `translate(${x + (w - part.width * scale) / 2} ${y + (h - part.height * scale) / 2}) scale(${scale})`);
          });
        });
      }
      section.querySelectorAll<SVGSVGElement>('[data-accessory-art]').forEach(art => {
        art.querySelector('[data-accessory-outline]')?.setAttribute('d', pattern.path);
        art.querySelector('[data-footwear-detail]')?.setAttribute('d', pattern.guide ?? '');
        art.querySelectorAll<SVGGElement>('[data-accessory-place]').forEach(group => {
          const [x,y,w,h] = group.dataset.accessoryPlace!.split(',').map(Number);
          const scale = Math.min(w / pattern.width, h / pattern.canvasHeight);
          group.setAttribute('transform', `translate(${x + (w - pattern.width * scale) / 2} ${y + (h - pattern.canvasHeight * scale) / 2}) scale(${scale})`);
        });
        art.querySelectorAll<SVGPathElement>('[data-accessory-string]').forEach(string => {
          const x = pattern.width * Number(string.dataset.accessoryString);
          string.setAttribute('d', `M${x} ${pattern.canvasHeight * .08}V${pattern.canvasHeight * .84}`);
        });
        art.querySelector('[data-accessory-bridge]')?.setAttribute('d',
          `M${pattern.width * .32} ${pattern.canvasHeight * .72}H${pattern.width * .68}`);
      });
      svg.querySelector('[data-guide-decoration]')?.setAttribute('d', pattern.decoration ?? '');
      const hero = section.querySelector<SVGSVGElement>('[data-hero-pattern]');
      hero?.setAttribute('viewBox', `0 0 ${pattern.width} ${pattern.canvasHeight}`);
      hero?.querySelector('[data-hero-path]')?.setAttribute('d', pattern.path);
      hero?.querySelector('[data-hero-line]')?.setAttribute('d', pattern.guide ?? '');
      hero?.querySelector('[data-hero-decoration]')?.setAttribute('d', pattern.decoration ?? '');
      svg.setAttribute('viewBox', `0 0 ${pattern.width} ${pattern.canvasHeight}`);
      path.setAttribute('d', pattern.path);
      line.setAttribute('d', 'guide' in pattern ? pattern.guide : '');
      const labels = svg.querySelector('[data-guide-labels]');
      if (labels) {
        labels.replaceChildren(...('labels' in pattern ? pattern.labels : []).map(label => {
          const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          text.setAttribute('x', String(label.x));
          text.setAttribute('y', String(label.y));
          text.setAttribute('font-size', '2.7');
          text.setAttribute('text-anchor', 'middle');
          text.setAttribute('fill', '#745c36');
          text.textContent = label.text;
          return text;
        }));
      }
      return fitErrors.length === 0;
    }
    function canPrint() {
      if (pendingFit()) return false;
      if (!measureForm!.reportValidity() || !form.reportValidity()) return false;
      if (render()) return true;
      error.focus();
      return false;
    }

    mountPatternDials(form);
    function saveFit(reset: boolean) {
      const previous = saved.overrides[id];
      const pending = saved.pendingFits;
      if (reset) delete saved.overrides[id];
      reviewCorkFit(saved, id);
      if (!persist(state)) {
        if (previous) saved.overrides[id] = previous;
        saved.pendingFits = pending;
        reviewError.hidden = false;
        return;
      }
      syncFields();
      render();
      if (!reset) form.querySelector<HTMLButtonElement>('[data-guide-print]')!.focus();
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!pendingFit() || !measureForm!.reportValidity() || !form.reportValidity() || !render()) return;
      saveFit(false);
    });
    form.addEventListener('input', event => {
      const field = event.target as HTMLInputElement;
      if (field.name && field.checkValidity()) {
        saved.overrides[id] = { ...saved.overrides[id], [field.name]: field.valueAsNumber };
        persist(state);
      }
      render();
    });
    section.querySelector('[data-guide-reset]')?.addEventListener('click', () => saveFit(true));
    section.querySelector('[data-guide-print]')?.addEventListener('click', () => {
      if (!canPrint()) return;
      printCorkPattern(selectedGuidePattern(template, readValues(), patternKind, faceDesign), name);
    });
    section.querySelector('[data-brace-print]')?.addEventListener('click', () => {
      if (!canPrint()) return;
      const { height:h, width:w } = braceDimensions(readValues().collarHeight);
      printCorkPattern({width:2*w+10,canvasHeight:h+4,path:'M2 2v'+h+'h'+w+'Z M'+(w+6)+' 2v'+h+'h'+w+'Z',guide:''}, 'Dos refuerzos de cartón');
    });
    section.querySelector('[data-extra-print]')?.addEventListener('click', () => {
      if (!canPrint()) return;
      const current = readValues();
      if (template === 'wearable') {
        const extra = wearableExtraPattern(patternKind, current);
        if (extra) printCorkPattern(extra, (patternKind === 'pinafore' ? 'Dos tirantes · ' : patternKind === 'glasses' ? 'Banda y patillas · ' : 'Piezas adicionales · ') + name);
      }
      if (template === 'base') printCorkPattern(makeWorkshopStrip(current.collarWidth, current.collarHeight, true), 'Collar con pestañas');
      if (template === 'hand') printCorkPattern(makeWorkshopStrip(current.bandWidth, current.bandHeight), 'Banda de brazos');
    });
    return { section, syncFields, render, prepare() {
      if (pendingFit()) return false;
      if (!render()) return false;
      prepareCorkPrint(selectedGuidePattern(template, readValues(), patternKind, faceDesign), name);
      return true;
    } };
  });

  function showSaved(preserveQuery = false) {
    // A profile updated in another tab invalidates any open print preview.
    document.querySelector<HTMLDialogElement>('[data-print-dialog][open]')?.close();
    if (pages) delete pages.dataset.prepared;
    document.dispatchEvent(new CustomEvent('workshop:profile-changed', {detail:saved.id}));
    if (!preserveQuery) faceDesign = normalizeFaceDesign(saved.faceDesign);
    showFaceDesign();
    renderCards();
    deleteButton.hidden = state.profiles.length < 2;
    confirmDelete.hidden = true;
    measureError.textContent = '';
    nameInput.value = saved.name;
    circumference.value = String(saved.circumference);
    bodyHeight.value = String(saved.bodyHeight);
    showCorkVisual();
    document.querySelectorAll<HTMLElement>('[data-measure-summary]').forEach(element => {
      element.textContent = saved.name + " · " + saved.circumference + " × " + saved.bodyHeight + " mm";
    });
    sections.forEach(section => { section.syncFields(); section.render(); });
  }

  faceOptions?.addEventListener('change', () => {
    const checked = (name:string) => faceOptions.querySelector<HTMLInputElement>('input[name="face-' + name + '"]:checked')?.value;
    faceDesign = normalizeFaceDesign({shape:checked('shape'),tone:checked('tone'),expression:checked('expression')});
    const url = new URL(location.href);
    if (['ojos','color','expresion'].some(key => url.searchParams.has(key))) {
      url.searchParams.set('ojos', faceDesign.shape);
      url.searchParams.set('color', faceDesign.tone);
      url.searchParams.set('expresion', faceDesign.expression);
      history.replaceState(history.state, '', url);
    }
    saved.faceDesign = faceDesign;
    persist(state);
    showFaceDesign();
    sections.forEach(section => section.render());
  });
  measureForm.addEventListener('submit', event => event.preventDefault());
  measureForm.querySelectorAll<HTMLButtonElement>('[data-measure-adjust]').forEach(button => {
    button.addEventListener('click', () => {
      const input = measureForm!.elements.namedItem(button.dataset.measureAdjust!) as HTMLInputElement;
      const next = Math.max(Number(input.min), Math.min(Number(input.max), (input.valueAsNumber || Number(input.min)) + Number(button.dataset.delta)));
      input.value = String(Math.round(next * 10) / 10);
      input.dispatchEvent(new Event('input', {bubbles:true}));
    });
  });
  measureForm.addEventListener('input', () => {
    if (!measureForm!.checkValidity()) {
      measureError.textContent = !nameInput.value.trim() ? 'Escribe un nombre.' :
        !circumference.validity.valid ? 'Contorno · 20 a 400 mm' : 'Altura · 10 a 250 mm';
      sections.forEach(section => section.render());
      return;
    }
    measureError.textContent = '';
    saved.name = nameInput.value.trim() || saved.name;
    const changed = updateCorkDimensions(saved, circumference.valueAsNumber, bodyHeight.valueAsNumber);
    showCorkVisual();
    persist(state);
    renderCards();
    document.querySelectorAll<HTMLElement>('[data-measure-summary]').forEach(element => {
      element.textContent = saved.name + ' · ' + saved.circumference + ' × ' + saved.bodyHeight + ' mm';
    });
    setCorkStatus(changed && saved.pendingFits.length ? 'Guardado. Revisa las piezas ajustadas al cambiar de medida.' : 'Guardado');
    sections.forEach(section => { section.syncFields(); section.render(); });
  });
  deleteButton.addEventListener('click', () => {
    confirmDelete.hidden = false;
    document.querySelector<HTMLButtonElement>('[data-delete-no]')?.focus();
  });
  document.querySelector('[data-delete-no]')?.addEventListener('click', () => {
    confirmDelete.hidden = true;
    deleteButton.focus();
  });
  document.querySelector('[data-delete-yes]')?.addEventListener('click', () => {
    if (state.profiles.length < 2) return;
    const index = state.profiles.indexOf(saved);
    state.profiles.splice(index,1);
    state.activeId = state.profiles[Math.min(index,state.profiles.length-1)].id;
    saved = activeCork(state);
    persist(state);
    showSaved();
    editor?.close();
    setCorkStatus('Corcho eliminado.');
    cards.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();
  });
  const editor = document.querySelector<HTMLDialogElement>('dialog.cork-editor-container');
  document.querySelector('[data-edit-current]')?.addEventListener('click', () => editor?.showModal());
  const chooser = document.querySelector<HTMLDialogElement>('[data-cork-chooser]')!;
  document.querySelector('[data-cork-add]')?.addEventListener('click', () => chooser.showModal());
  chooser.querySelector('[data-chooser-close]')!.addEventListener('click', () => chooser.close());
  chooser.querySelectorAll<HTMLButtonElement>('[data-preset], [data-custom-cork]').forEach(button => {
    button.addEventListener('click', () => {
      const preset = corkPresets[Number(button.dataset.preset)];
      const profile = addCorkProfile(state, crypto.randomUUID(), preset);
      chooser.close();
      if (!profile) { setCorkStatus('La colección admite hasta 100 corchos.'); return; }
      saved = profile;
      persist(state);
      showSaved();
      setCorkStatus('Guardado');
      if (preset) cards.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();
      else { editor?.showModal(); nameInput.focus(); nameInput.select(); }
    });
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {state = load(); saved = activeCork(state); showSaved();}
  });
  window.addEventListener('storage', event => {
    if (event.key === progress.key(workshopStorageKey) || event.key === null) { state = load(); saved = activeCork(state); showSaved(); }
  });
  if (pages && sections.length) window.addEventListener('beforeprint', () => {
    if (pages.dataset.prepared) return;
    const focused = sections.find(item => item.section.contains(document.activeElement));
    if (!(focused ?? sections[0]).prepare()) {
      pages.textContent = 'Revisa las medidas de la guía antes de imprimir la plantilla.';
    }
  });
  showSaved(true);
}

// The full sequence remains readable if JavaScript is unavailable.
for (const section of document.querySelectorAll<HTMLElement>('.guide-steps')) {
  const steps = [...section.querySelectorAll<HTMLElement>('[data-step-index]')];
  const buttons = [...section.querySelectorAll<HTMLButtonElement>('[data-step-select]')];
  const navigation = section.querySelector<HTMLElement>('[data-step-navigation]')!;
  const controls = section.querySelector<HTMLElement>('[data-step-controls]')!;
  const all = section.querySelector<HTMLButtonElement>('[data-show-all-steps]')!;
  const next = section.querySelector<HTMLButtonElement>('[data-step-next]')!;
  const finish = section.querySelector<HTMLAnchorElement>('[data-step-finish]')!;
  const status = section.querySelector<HTMLElement>('[data-step-status]')!;
  const progressBar = section.querySelector<HTMLElement>('[data-step-progress]')!;
  const guideId = section.closest<HTMLElement>('[data-guide]')?.dataset.guide;
  let corkId = activeCork(load()).id;
  let storageKey = guideJourneyKey(corkId, guideId || 'guia');
  function restore() {
    try { return readStoredGuideJourney(JSON.parse(progress.getItem(storageKey) || 'null'), steps.length, guideId); }
    catch { return readGuideJourney(null, steps.length); }
  }
  let journey = restore(), showAll = false, canSave = true;
  let index = journey.current;
  // Reuse the actual step drawings, including their live pattern adjustments.
  // SVG references avoid downloading or duplicating the illustrations.
  steps.forEach((step, i) => {
    const art = step.querySelector<SVGSVGElement>('svg.cork-art');
    const button = buttons[i];
    if (!art || !button) return;
    art.id = 'guide-step-art-' + guideId + '-' + i;
    const preview = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    preview.setAttribute('viewBox', art.getAttribute('viewBox') || '0 0 360 224');
    preview.setAttribute('aria-hidden', 'true');
    preview.setAttribute('focusable', 'false');
    preview.classList.add('step-thumbnail');
    const reference = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    reference.setAttribute('href', '#' + art.id);
    reference.setAttribute('width', '360');
    reference.setAttribute('height', '224');
    preview.append(reference);
    button.prepend(preview);
  });

  function revealStepThumbnail() {
    const button = buttons[index];
    if (!button || !navigation.clientWidth) return;
    const left = button.getBoundingClientRect().left - navigation.getBoundingClientRect().left + navigation.scrollLeft;
    if (left < navigation.scrollLeft) navigation.scrollLeft = left;
    else if (left + button.offsetWidth > navigation.scrollLeft + navigation.clientWidth)
      navigation.scrollLeft = left + button.offsetWidth - navigation.clientWidth;
  }
  const start = section.closest('.guide-section')?.querySelector<HTMLAnchorElement>('.guide-start');
  const selectStep = bindWorkshopSteps(section, i => moveTo(i));
  function saveJourney() {
    journey.current = index;
    try { progress.setItem(storageKey, JSON.stringify(['crown','ropa-accessory-gafas'].includes(guideId || '') ? {...journey, revision:2} : journey)); canSave = true; }
    catch { canSave = false; }
  }
  function update() {
    section.classList.toggle('steps-interactive', !showAll);
    steps.forEach((step, i) => { step.hidden = !showAll && i !== index; });
    const done = journey.completed.length === steps.length;
    buttons.forEach((button, i) => {
      button.classList.toggle('step-done', journey.completed.includes(i));
      button.querySelector('span')!.textContent = String(i+1);
      button.setAttribute('aria-label', 'Paso ' + (i+1) + (journey.completed.includes(i) ? ' · Hecho' : '') + ' · ' + (steps[i].querySelector('h3')?.textContent || ''));
    });

    next.hidden = index === steps.length-1 && done;
    updateStepToken(next,index,steps.length);
    finish.hidden = !(index === steps.length-1 && done);
    status.textContent = 'Paso ' + (index + 1) + ' de ' + steps.length + (canSave ? '' : ' · Sin guardar');
    progressBar.setAttribute('aria-valuenow', String(journey.completed.length));
    progressBar.querySelector<HTMLElement>('span')!.style.width = (journey.completed.length / steps.length * 100) + '%';
    navigation.hidden = controls.hidden = showAll;
    selectStep(showAll ? -1 : index);
    all.textContent = showAll ? 'Paso a paso' : 'Ver todos';
    all.setAttribute('aria-label', showAll ? 'Ver un paso cada vez' : 'Ver todos los pasos');
    all.setAttribute('aria-pressed',String(showAll));
    if (!showAll) revealStepThumbnail();
    if (start?.hasAttribute('data-guide-resume')) {
      const started = journey.completed.length > 0 || journey.current > 0;
      start.textContent = started ? (done ? 'Montaje' : 'Continuar') : 'Materiales';
      start.href = started ? '#pasos' : '#materiales';
    } else if (start) start.textContent = journey.completed.length ? 'Continuar paso a paso' : 'Ir a los pasos';
  }
  function moveTo(nextIndex:number, focus = false) {
    index = Math.max(0, Math.min(steps.length-1,nextIndex));
    saveJourney(); update();
    if (focus) {
      steps[index].querySelector<HTMLElement>('h3')?.focus({preventScroll:true});
      section.scrollIntoView({block:'start', behavior:'instant'});
    }
  }
  navigation.hidden = controls.hidden = all.hidden = false;
  next.addEventListener('click', () => {
    journey.current = index;
    journey = index === steps.length - 1
      ? {current:index, completed:steps.map((_,i)=>i)}
      : completeGuideStep(journey, steps.length);
    moveTo(journey.completed.length === steps.length ? steps.length - 1 : journey.current, true);
  });
  all.addEventListener('click', () => { showAll = !showAll; update(); });
  document.addEventListener('workshop:profile-changed', (event) => {
    corkId = (event as CustomEvent<string>).detail;
    storageKey = guideJourneyKey(corkId, guideId || 'guia');
    journey = restore(); index = journey.current; update();
  });
  window.addEventListener('storage', event => {
    if (event.key === null || event.key?.endsWith(':' + storageKey)) {
      journey = restore(); index = journey.current; update();
    }
  });
  update();
}
