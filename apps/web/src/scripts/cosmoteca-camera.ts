const solarStage = document.querySelector<HTMLElement>('.solar-system');
const solarViewport = document.querySelector<HTMLElement>('.cosmoteca-solar');
let zoom = 1;
let fitScale = 1;
let panX = 0;
let panY = 0;
let drag: { pointerId: number; x: number; y: number; panX: number; panY: number } | undefined;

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

solarStage?.addEventListener('wheel', event => {
  if (!(event instanceof WheelEvent) || !event.ctrlKey) return;
  event.preventDefault();
  zoom = Math.min(10, Math.max(.6, +(zoom + (event.deltaY < 0 ? .1 : -.1)).toFixed(2)));
  renderSolarView();
}, { passive: false });

solarStage?.addEventListener('pointerdown', event => {
  if (!(event instanceof PointerEvent) || zoom <= 1.02 || event.target instanceof Element && event.target.closest('.planet-world')) return;
  drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, panX, panY };
  solarStage.classList.add('is-panning');
  solarStage.setPointerCapture(event.pointerId);
});
solarStage?.addEventListener('pointermove', event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  panX = drag.panX + event.clientX - drag.x;
  panY = drag.panY + event.clientY - drag.y;
  renderSolarView();
});

function endSolarPan(event: PointerEvent) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  drag = undefined;
  solarStage?.classList.remove('is-panning');
}
solarStage?.addEventListener('pointerup', endSolarPan);
solarStage?.addEventListener('pointercancel', endSolarPan);

updateFitScale();
renderSolarView();
if (solarViewport) new ResizeObserver(() => {
  updateFitScale();
  renderSolarView();
}).observe(solarViewport);
