import { corkPrintMarkup } from '../lib/cork-print.mjs';

const dialogControllers = new WeakMap<HTMLDialogElement, AbortController>();

type Printable = { width: number; canvasHeight: number; path: string; guide?: string; kind?: string };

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
}

window.addEventListener('afterprint', () => {
  const pages = document.querySelector<HTMLElement>('[data-pattern-pages]');
  const dialog = document.querySelector<HTMLDialogElement>('[data-print-dialog]');
  if (pages && !dialog?.open) delete pages.dataset.prepared;
});
