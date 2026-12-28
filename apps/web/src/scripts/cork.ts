import { progress } from '../lib/progress.ts';
import { wardrobeImage } from '../lib/wardrobe-images.mjs';

export const outfitKey = 'cuentos:corcho:v1';
const eyeFilters:Record<string,string> = {
  natural:'none',
  azul:'hue-rotate(190deg) saturate(.82) brightness(1.12)',
  verde:'hue-rotate(115deg) saturate(.78) brightness(1.12)',
  rojo:'hue-rotate(-24deg) saturate(1.1) brightness(1.06)',
};

const eyeAssets:Record<string,string> = {round:'boton',star:'boton-estrella',mate:'mate','mate-star':'mate-star',esmalte:'esmalte'};
function eyeFilter(shape:string,tone:string) {
  if (shape === 'esmalte') return ({azul:'none',verde:'hue-rotate(-100deg)',rojo:'hue-rotate(135deg)',natural:'sepia(1)'} as Record<string,string>)[tone];
  return eyeFilters[tone] ?? 'none';
}
export function paintButton(image:HTMLImageElement, shape:string, tone:string) {
  image.src = '/armario/'+eyeAssets[shape]+'.webp';
  image.style.filter = eyeFilter(shape,tone);
}

export type Outfit = {coat:string; hat:string; accessory:string; buttons:string; shape:string; shoes:string; scene:string};
function color(value?:string) {
  return value === 'azul' || value === 'verde' || value === 'rojo' ? value : 'natural';
}
export function outfit(source:Pick<Storage, "getItem"> = progress):Outfit {
  let value:Partial<Outfit> = {};
  try {
    const saved = JSON.parse(source.getItem(outfitKey) ?? '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) value = saved;
  } catch {}
  return {
    shape:value.buttons === 'star' ? 'esmalte' : value.shape && Object.hasOwn(eyeAssets,value.shape) ? value.shape : 'round',
    buttons:value.buttons === 'star' ? 'azul' : color(value.buttons),
    shoes:value.shoes === 'boots' ? 'boots' : color(value.shoes),
    scene:value.scene === 'bosque' || value.scene === 'observatorio' ? value.scene : 'teatro',
    coat:value.coat === 'sin' || value.coat === 'luna' || value.coat === 'jardin' || value.coat === 'rey-calzones' || value.coat === 'capa-carlota' || value.coat === 'chaleco-tupi' || value.coat === '#7452ad' ? value.coat : '#33847e',
    hat:value.hat === 'sin' || value.hat === 'mago' || value.hat === 'paja' || value.hat === 'sombrero-carlota' || value.hat === 'copa' || value.hat === 'pluma' ? value.hat : 'corona',
    accessory:value.accessory === 'sin' || value.accessory === 'estrella' || value.accessory === 'gafas' || value.accessory === 'nora-violin' || value.accessory === 'pala-corteza' ? value.accessory : 'panuelo',
  };
}
export function dress(node:SVGElement, design:Outfit) {
  node.dataset.buttons = design.buttons;
  node.dataset.shape = design.shape;
  const eyes = node.querySelector<SVGGElement>('.buttons');
  if (eyes) eyes.style.filter = eyeFilter(design.shape,design.buttons);
  node.dataset.shoes = design.shoes;
  const frame = node.parentElement;
  if (frame?.id === 'fitting' || design.scene !== 'teatro') {
    (frame?.id === 'fitting' ? frame : node).style.backgroundImage = 'url(/armario/'+design.scene+'.webp)';
  } else node.style.removeProperty('background-image');
  for (const piece of node.querySelectorAll<SVGElement>('[data-slot]')) {
    const active = design[piece.dataset.slot as keyof Outfit] === piece.dataset.value;
    piece.setAttribute('display',active ? 'inline' : 'none');
    const images = piece.matches('image[data-src]') ? [piece] : [...piece.querySelectorAll<SVGElement>('image[data-src]')];
    for (const image of images) {
      const source = image.getAttribute('data-src');
      if (active && source) image.setAttribute('href',node.hasAttribute('data-cork-compact') ? wardrobeImage(source,48).src : source);
      else image.removeAttribute('href');
    }
  }
}
export function portraits() {
  const design = outfit();
  document.querySelectorAll<SVGElement>('[data-cork]:not(#fitting svg, [data-reader-gallery] svg)').forEach(node => dress(node,design));
}
