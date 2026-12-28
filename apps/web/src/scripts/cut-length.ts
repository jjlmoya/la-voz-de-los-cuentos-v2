import { armBandLength } from '../lib/arm-pattern.mjs';
import { collarLength } from '../lib/support-geometry.mjs';

export const strapAllowance = 6;
export const strapCutLength = (mm: number) => Math.round((mm + strapAllowance) * 10) / 10;
export const strapPaperLength = (mm: number) => Math.round((mm - strapAllowance) * 10) / 10;

export function showCutLength(output: HTMLElement, project: string, input: HTMLInputElement | null) {
  output.hidden = !input?.validity.valid || !Number.isFinite(input.valueAsNumber);
  if (!input || output.hidden) return;
  const mm = input.valueAsNumber;
  const length = project === 'base' ? collarLength(mm) : project === 'brazos' ? armBandLength(mm) : strapCutLength(mm);
  const piece = project === 'base' ? 'Collar' : project === 'brazos' ? 'Banda' : 'Tirante';
  const margin = (length - mm) * 100 / length;
  output.style.setProperty('--left', (project === 'peto' ? margin / 2 : 0) + '%');
  output.style.setProperty('--right', (project === 'peto' ? margin / 2 : margin) + '%');
  output.style.setProperty('--strip', project === 'peto' ? '#355c89' : project === 'base' ? '#96653a' : '#237664');
  output.textContent = piece + ' · ' + length.toLocaleString('es', {maximumFractionDigits:1}) + ' mm';
}
