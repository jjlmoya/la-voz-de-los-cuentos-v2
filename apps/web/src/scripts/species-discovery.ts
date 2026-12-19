import { hideCollectedReaderMarkers } from '../lib/reader-discovery-settings';
import { discoverSpecies, hasDiscoveredSpecies } from './species-progress';

const markersBySpecies = new Map<string, (() => void)[]>();
let dismissActive: (() => void) | undefined;

function refreshMarkers() {
  for (const [id, markers] of markersBySpecies) {
    if (hasDiscoveredSpecies(id)) markers.forEach(markFound => markFound());
  }
}

for (const scene of document.querySelectorAll<HTMLElement>('[data-species-scene]')) {
  const reward = scene.querySelector<HTMLElement>('[data-species-reward]');
  const message = scene.querySelector<HTMLElement>('[data-species-message]');
  const name = scene.querySelector<HTMLElement>('[data-species-name]');
  const portrait = scene.querySelector<HTMLElement>('[data-species-portrait]');
  if (!reward || !message || !name || !portrait) continue;

  let timer: ReturnType<typeof setTimeout>;
  const dismiss = () => {
    clearTimeout(timer);
    reward.hidden = true;
    if (dismissActive === dismiss) dismissActive = undefined;
  };
  scene.closest('[data-book]')?.addEventListener('cuentos:page-changed', dismiss);

  for (const target of scene.querySelectorAll<HTMLButtonElement>('[data-species-target]')) {
    const { speciesTarget: id, speciesTitle: title } = target.dataset;
    const group = target.closest('[data-species-group]');
    const artwork = group?.querySelector('template');
    const hotspot = group?.querySelector<HTMLButtonElement>('.species-target');
    if (!id || !title || !artwork || !hotspot) continue;
    target.hidden = false;
    hotspot.hidden = false;
    const markFound = () => {
      if (hideCollectedReaderMarkers) {
        target.hidden = target.disabled = true;
        hotspot.hidden = hotspot.disabled = true;
        return;
      }
      target.dataset.found = '';
      target.setAttribute('aria-label', `Hallazgo guardado: ${title}`);
    };
    const markers = markersBySpecies.get(id) ?? [];
    markers.push(markFound);
    markersBySpecies.set(id, markers);
    const discover = () => {
      if (target.disabled) return;
      const firstFind = discoverSpecies(id);
      markers.forEach(mark => mark());
      if (firstFind) window.dispatchEvent(new CustomEvent('cuentos:species-discovered', { detail: { id } }));
      dismissActive?.();
      portrait.replaceChildren(artwork.content.cloneNode(true));
      message.textContent = firstFind ? 'Guardado en el bestiario' : 'Ya descubierto';
      name.textContent = title;
      reward.hidden = false;
      dismissActive = dismiss;
      timer = setTimeout(dismiss, 2600);
    };
    target.addEventListener('click', discover);
    hotspot.addEventListener('click', discover);
  }
}
refreshMarkers();
window.addEventListener('pageshow', refreshMarkers);
window.addEventListener('storage', refreshMarkers);
