import { progress } from '../lib/progress.ts';

export const outfitKey = 'cuentos:corcho:v1';
export type Outfit = {coat:string; hat:string};
export function outfit():Outfit {
  try {
    const value = JSON.parse(progress.getItem(outfitKey) ?? '{}');
    return {coat:value.coat ?? '#33847e',hat:value.hat ?? 'sin'};
  } catch { return {coat:'#33847e',hat:'sin'}; }
}
export function dress(node:SVGElement, design:Outfit) {
  node.dataset.style = design.hat;
  if (/^#[0-9a-f]{6}$/i.test(design.coat)) node.style.setProperty('--coat',design.coat);
}
export function portraits() {
  const design = outfit();
  document.querySelectorAll<SVGElement>('[data-cork]').forEach(node => dress(node,design));
}
