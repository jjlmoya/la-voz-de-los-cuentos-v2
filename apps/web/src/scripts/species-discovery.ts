import { discoverSpecies, hasDiscoveredSpecies } from './species-progress';

const markersBySpecies = new Map<string, (() => void)[]>();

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
  const link = scene.querySelector<HTMLAnchorElement>('[data-species-open]');
  const close = scene.querySelector<HTMLButtonElement>('[data-species-close]');
  if (!reward || !message || !name || !portrait || !link || !close) continue;

  let activeTarget: HTMLButtonElement | undefined;
  for (const target of scene.querySelectorAll<HTMLButtonElement>('[data-species-target]')) {
    const { speciesTarget: id, speciesTitle: title, speciesHref: href } = target.dataset;
    const artwork = target.querySelector('template');
    if (!id || !title || !href || !artwork) continue;
    target.hidden = false;
    const markFound = () => {
      target.dataset.found = '';
      target.setAttribute('aria-label', `Ver hallazgo: ${title}`);
    };
    const markers = markersBySpecies.get(id) ?? [];
    markers.push(markFound);
    markersBySpecies.set(id, markers);
    target.addEventListener('click', () => {
      const firstFind = discoverSpecies(id);
      markers.forEach(mark => mark());
      if (firstFind) window.dispatchEvent(new CustomEvent('cuentos:species-discovered', { detail: { id } }));
      activeTarget = target;
      link.href = href;
      portrait.replaceChildren(artwork.content.cloneNode(true));
      const anchor = target.style.getPropertyValue('--target-y');
      reward.style.setProperty('--reward-anchor', anchor);
      reward.dataset.side = Number.parseFloat(anchor) >= 48 ? 'above' : 'below';
      reward.hidden = false;
      message.textContent = firstFind ? '¡Nuevo hallazgo!' : 'En tu bestiario';
      name.textContent = title;
      if (firstFind && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        reward.animate([
          { opacity: 0, transform: 'translateY(12px) rotate(-2deg) scale(.96)' },
          { opacity: 1, transform: 'translateY(-3px) rotate(1deg) scale(1.02)', offset: .7 },
          { opacity: 1, transform: 'translateY(0) rotate(0) scale(1)' },
        ], { duration: 350, easing: 'ease-out' });
      }
    });
  }
  close.addEventListener('click', () => {
    reward.hidden = true;
    activeTarget?.focus({ preventScroll: true });
  });
}
refreshMarkers();
window.addEventListener('pageshow', refreshMarkers);
window.addEventListener('storage', refreshMarkers);
