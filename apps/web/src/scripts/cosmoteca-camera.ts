const solarStage = document.querySelector<HTMLElement>('.solar-system');
const solarViewport = document.querySelector<HTMLElement>('.cosmoteca-solar');
let zoom = 1;
let fitScale = 1;
let panX = 0;
let panY = 0;
let drag: {
  pointerId: number;
  x: number;
  y: number;
  panX: number;
  panY: number;
  minPanX: number;
  maxPanX: number;
  minPanY: number;
  maxPanY: number;
  active: boolean;
} | undefined;

function safePanBounds(targets: HTMLElement[], viewport: DOMRect) {
  let minX = Number.NEGATIVE_INFINITY;
  let maxX = Number.POSITIVE_INFINITY;
  let minY = Number.NEGATIVE_INFINITY;
  let maxY = Number.POSITIVE_INFINITY;
  const margin = 6;
  // Keep at least half of each visible sphere on-screen; off-screen planets remain reachable by panning toward them.
  let protectedTargets = 0;
  for (const target of targets) {
    const rect = target.getBoundingClientRect();
    if (rect.right <= viewport.left || rect.left >= viewport.right || rect.bottom <= viewport.top || rect.top >= viewport.bottom) continue;
    const minVisibleX = Math.min(rect.width, Math.max(margin, rect.width / 2));
    const minVisibleY = Math.min(rect.height, Math.max(margin, rect.height / 2));
    minX = Math.max(minX, viewport.left + minVisibleX - rect.right);
    maxX = Math.min(maxX, viewport.right - minVisibleX - rect.left);
    minY = Math.max(minY, viewport.top + minVisibleY - rect.bottom);
    maxY = Math.min(maxY, viewport.bottom - minVisibleY - rect.top);
    protectedTargets += 1;
  }
  return protectedTargets && minX <= maxX && minY <= maxY ? { minX, maxX, minY, maxY } : undefined;
}

function getDragPanLimits() {
  if (!solarStage || !solarViewport) return undefined;
  const viewport = solarViewport.getBoundingClientRect();
  const planets = [...solarStage.querySelectorAll<HTMLButtonElement>('.planet-world')];
  const spheres = planets
    .map(planet => planet.querySelector<HTMLElement>('img, canvas'))
    .filter((sphere): sphere is HTMLElement => sphere !== null);
  const sun = solarStage.querySelector<HTMLElement>('.solar-star');
  const allTargets = [...spheres, ...(sun ? [sun] : [])];
  let bounds = safePanBounds(allTargets, viewport);

  if (!bounds) {
    const selected = planets.find(planet => planet.getAttribute('aria-pressed') === 'true');
    const selectedSphere = selected?.querySelector<HTMLElement>('img, canvas');
    bounds = selectedSphere && sun ? safePanBounds([selectedSphere, sun], viewport) : undefined;
    bounds ??= selectedSphere ? safePanBounds([selectedSphere], viewport) : undefined;
    bounds ??= sun ? safePanBounds([sun], viewport) : undefined;
  }
  if (!bounds) return undefined;

  const sceneWidth = Number(solarStage.dataset.sceneWidth);
  const sceneHeight = Number(solarStage.dataset.sceneHeight);
  const uiScale = fitScale * zoom;
  const cameraLimitX = Math.min(Math.max(0, (sceneWidth * uiScale - solarViewport.clientWidth) / 2), solarViewport.clientWidth * .28);
  const cameraLimitY = Math.min(Math.max(0, (sceneHeight * uiScale - solarViewport.clientHeight) / 2), solarViewport.clientHeight * .3);
  const minPanX = Math.max(-cameraLimitX, panX + bounds.minX);
  const maxPanX = Math.min(cameraLimitX, panX + bounds.maxX);
  const minPanY = Math.max(-cameraLimitY, panY + bounds.minY);
  const maxPanY = Math.min(cameraLimitY, panY + bounds.maxY);
  return minPanX <= maxPanX && minPanY <= maxPanY ? { minPanX, maxPanX, minPanY, maxPanY } : undefined;
}

function bringFocusedPlanetIntoView(planet: HTMLElement) {
  if (!solarViewport) return;
  const limits = getDragPanLimits();
  if (!limits) return;
  const viewport = solarViewport.getBoundingClientRect();
  const target = planet.getBoundingClientRect();
  const focusStyle = getComputedStyle(planet);
  const ringOutset = (Number.parseFloat(focusStyle.outlineOffset) || 0)
    + (Number.parseFloat(focusStyle.outlineWidth) || 0);
  const scaleX = planet.offsetWidth ? target.width / planet.offsetWidth : 1;
  const scaleY = planet.offsetHeight ? target.height / planet.offsetHeight : 1;
  const marginX = Math.ceil(Math.max(6, ringOutset * scaleX + 2));
  const marginY = Math.ceil(Math.max(6, ringOutset * scaleY + 2));
  const deltaX = target.left < viewport.left + marginX
    ? viewport.left + marginX - target.left
    : target.right > viewport.right - marginX ? viewport.right - marginX - target.right : 0;
  const deltaY = target.top < viewport.top + marginY
    ? viewport.top + marginY - target.top
    : target.bottom > viewport.bottom - marginY ? viewport.bottom - marginY - target.bottom : 0;
  panX = Math.max(limits.minPanX, Math.min(limits.maxPanX, panX + deltaX));
  panY = Math.max(limits.minPanY, Math.min(limits.maxPanY, panY + deltaY));
  renderSolarView();
}

function renderSolarView() {
  const uiScale = fitScale * zoom;
  if (solarViewport && solarStage) {
    const sceneWidth = Number(solarStage.dataset.sceneWidth);
    const sceneHeight = Number(solarStage.dataset.sceneHeight);
    const focusX = Number(solarStage.dataset.focusX);
    const maxPanX = Math.min(Math.max(0, (sceneWidth * uiScale - solarViewport.clientWidth) / 2), solarViewport.clientWidth * .28);
    const maxPanY = Math.min(Math.max(0, (sceneHeight * uiScale - solarViewport.clientHeight) / 2), solarViewport.clientHeight * .3);
    panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
    panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
    solarStage.style.setProperty('--view-left', `${solarViewport.clientWidth * .38 - focusX * uiScale + panX}px`);
    solarStage.style.setProperty('--view-top', `${solarViewport.clientHeight / 2 - sceneHeight / 2 * uiScale + panY}px`);
  }
  solarStage?.style.setProperty('--fit-scale', String(fitScale));
  solarStage?.style.setProperty('--zoom', String(zoom));
  solarStage?.style.setProperty('--ui-scale', String(uiScale));
  solarStage?.style.setProperty('--planet-hit-size', `${44 / uiScale}px`);
  solarStage?.classList.toggle('is-zoomed', zoom > 1.02);
  solarViewport?.classList.toggle('is-zoomed', zoom > 1.02);
  const zoomOut = document.querySelector<HTMLButtonElement>('[data-zoom-out]');
  const zoomIn = document.querySelector<HTMLButtonElement>('[data-zoom-in]');
  if (zoomOut) zoomOut.disabled = zoom <= .6;
  if (zoomIn) zoomIn.disabled = zoom >= 10;
}

function updateFitScale() {
  const width = Number(solarStage?.dataset.sceneWidth);
  const height = Number(solarStage?.dataset.sceneHeight);
  if (!solarViewport || !width || !height) return;
  fitScale = Math.min(solarViewport.clientWidth / width, solarViewport.clientHeight / height) * .96;
}

document.querySelector('[data-zoom-in]')?.addEventListener('click', () => {
  zoom = Math.min(10, +(zoom + .25).toFixed(2));
  renderSolarView();
});
document.querySelector('[data-zoom-out]')?.addEventListener('click', () => {
  zoom = Math.max(.6, +(zoom - .25).toFixed(2));
  renderSolarView();
});
document.querySelector('[data-zoom-reset]')?.addEventListener('click', () => {
  zoom = 1;
  panX = 0;
  panY = 0;
  renderSolarView();
});

solarViewport?.addEventListener('wheel', event => {
  if (!(event instanceof WheelEvent) || !event.ctrlKey) return;
  event.preventDefault();
  zoom = Math.min(10, Math.max(.6, +(zoom + (event.deltaY < 0 ? .1 : -.1)).toFixed(2)));
  renderSolarView();
}, { passive: false });

solarViewport?.addEventListener('focusin', event => {
  if (zoom <= 1.02 || !(event.target instanceof Element)) return;
  const planet = event.target.closest<HTMLButtonElement>('.planet-world');
  if (!planet) return;
  requestAnimationFrame(() => {
    if (document.activeElement === planet) bringFocusedPlanetIntoView(planet);
  });
});

solarViewport?.addEventListener('pointerdown', event => {
  if (!(event instanceof PointerEvent) || !event.isPrimary || event.button !== 0 || zoom <= 1.02 || event.target instanceof Element && event.target.closest('.solar-controls, .cosmoteca-intro')) return;
  const limits = getDragPanLimits();
  drag = {
    pointerId: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    panX,
    panY,
    minPanX: limits?.minPanX ?? -Infinity,
    maxPanX: limits?.maxPanX ?? Infinity,
    minPanY: limits?.minPanY ?? -Infinity,
    maxPanY: limits?.maxPanY ?? Infinity,
    active: false,
  };
});
document.addEventListener('pointermove', event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const deltaX = event.clientX - drag.x;
  const deltaY = event.clientY - drag.y;
  if (!drag.active) {
    if (Math.hypot(deltaX, deltaY) < 6) return;
    drag.active = true;
    solarStage?.classList.add('is-panning');
    solarViewport?.classList.add('is-panning');
    solarViewport?.setPointerCapture(event.pointerId);
  }
  panX = Math.max(drag.minPanX, Math.min(drag.maxPanX, drag.panX + deltaX));
  panY = Math.max(drag.minPanY, Math.min(drag.maxPanY, drag.panY + deltaY));
  renderSolarView();
});

function endSolarPan(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  drag = undefined;
  solarStage?.classList.remove('is-panning');
  solarViewport?.classList.remove('is-panning');
}
document.addEventListener('pointerup', endSolarPan);
document.addEventListener('pointercancel', endSolarPan);

updateFitScale();
renderSolarView();
if (solarViewport) new ResizeObserver(() => {
  updateFitScale();
  renderSolarView();
}).observe(solarViewport);
