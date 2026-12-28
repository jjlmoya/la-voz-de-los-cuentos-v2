import { corkPrintMarkup } from '../lib/cork-print.mjs';

const dialogControllers = new WeakMap<HTMLDialogElement, AbortController>();

type Printable = { width: number; canvasHeight: number; path: string; guide?: string; kind?: string };

function mountPrintPreview(dialog: HTMLDialogElement, preview: HTMLElement) {
  const controls = dialog.querySelector<HTMLElement>('[data-preview-controls]')!;
  const tiles = controls.querySelector<HTMLElement>('[data-preview-tiles]')!;
  const grid = controls.querySelector<HTMLElement>('[data-preview-grid]')!;
  const modes = [...controls.querySelectorAll<HTMLButtonElement>('[data-preview-mode-button]')];
  const sheets = [...preview.querySelectorAll<HTMLElement>('.pattern-sheet')];
  const views = sheets.map(sheet => {
    const svg = sheet.querySelector<SVGSVGElement>(':scope > svg')!;
    const original = svg.getAttribute('viewBox')!;
    const tile = svg.viewBox.baseVal;
    const bounds = svg.querySelector<SVGPathElement>(':scope > path')!.getBBox();
    const x = Math.max(tile.x, bounds.x - 3), y = Math.max(tile.y, bounds.y - 3);
    const right = Math.min(tile.x + tile.width, bounds.x + bounds.width + 3);
    const bottom = Math.min(tile.y + tile.height, bounds.y + bounds.height + 3);
    const crop = right > x && bottom > y ? [x,y,right-x,bottom-y] : null;
    return {svg, original, crop};
  });
  let selected = 0, mode = 'pieces';
  grid.replaceChildren();
  const columns = Math.max(...sheets.map(sheet => Number(sheet.dataset.sheetColumn))) + 1;
  grid.style.gridTemplateColumns = 'repeat(' + columns + ', minmax(0, 1fr))';
  const buttons = sheets.map((sheet, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(index + 1);
    button.setAttribute('aria-label', 'Hoja ' + (index + 1) + ', fila ' + (Number(sheet.dataset.sheetRow)+1) +
      ', columna ' + (Number(sheet.dataset.sheetColumn)+1));
    button.addEventListener('click', () => { selected = index; render(); });
    grid.append(button);
    return button;
  });
  function render() {
    preview.dataset.previewMode = mode;
    sheets.forEach((sheet, index) => {
      sheet.hidden = index !== selected;
      const {svg, original, crop} = views[index];
      svg.setAttribute('viewBox', mode === 'pieces' && crop ? crop.join(' ') : original);
      if (mode === 'pieces' && crop) svg.style.aspectRatio = crop[2] + ' / ' + crop[3];
      else svg.style.aspectRatio = '';
      buttons[index].setAttribute('aria-pressed', String(index === selected));
    });
    modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.previewModeButton === mode)));
  }
  modes.forEach(button => {
    button.onclick = () => { mode = button.dataset.previewModeButton!; render(); };
  });
  controls.hidden = false;
  tiles.hidden = sheets.length < 2;
  render();
}

export function prepareCorkPrint(pattern: Printable, name: string) {
  const pages = document.querySelector<HTMLElement>('[data-pattern-pages]')!;
  pages.innerHTML = corkPrintMarkup(pattern, name);
  pages.dataset.prepared = 'true';
}

export function printCorkPattern(pattern: Printable, name: string) {
  prepareCorkPrint(pattern, name);
  const dialog = document.querySelector<HTMLDialogElement>('[data-print-dialog]');
  if (!dialog || typeof dialog.showModal !== 'function') { window.print(); return; }
  const pages = document.querySelector<HTMLElement>('[data-pattern-pages]')!;
  const preview = dialog.querySelector<HTMLElement>('[data-print-preview]')!;
  preview.innerHTML = pages.innerHTML;
  const count = preview.querySelectorAll('.pattern-sheet').length;
  dialog.querySelector<HTMLElement>('[data-print-count]')!.textContent = count === 1 ? '1 hoja A4' : count + ' hojas A4';
  const trigger = document.activeElement as HTMLElement | null;
  dialogControllers.get(dialog)?.abort();
  const controller = new AbortController();
  dialogControllers.set(dialog, controller);
  dialog.querySelector('[data-print-close]')!.addEventListener('click', () => dialog.close(), { signal:controller.signal });
  dialog.querySelector('[data-print-confirm]')!.addEventListener('click', () => {
    pages.dataset.prepared = 'true';
    window.print();
  }, { signal:controller.signal });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    delete pages.dataset.prepared;
    preview.replaceChildren();
    trigger?.focus();
    controller.abort();
    dialogControllers.delete(dialog);
  }, { signal:controller.signal });
  dialog.showModal();
  mountPrintPreview(dialog, preview);
}

window.addEventListener('afterprint', () => {
  const pages = document.querySelector<HTMLElement>('[data-pattern-pages]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-print-dialog]');
  if (pages && !dialog?.open) delete pages.dataset.prepared;
});
