import { listStoryMissions } from '../lib/reader-missions';

function discovered(id: string) {
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try { if (window[storageName].getItem(`cuentos:especie:${id}`) === '1') return true; }
    catch {}
  }
  return false;
}

function renderCard(card: HTMLElement) {
  const key = card.dataset.readingKey;
  if (!key) return;
  const title = card.dataset.storyTitle ?? 'Cuento';
  const missionIds = (card.dataset.missionIds ?? '').split(' ').filter(Boolean);
  const missions = listStoryMissions().filter(mission => missionIds.includes(mission.id));
  const completedMissions = missions.filter(mission => mission.status === 'completed').length;
  const missionState = missionIds.length > 0 && completedMissions === missionIds.length ? 'completed' : 'active';
  const missionLabel = `${completedMissions} de ${missionIds.length} misiones completadas`;
  if (missionIds.length) card.dataset.missionState = missionState;
  else delete card.dataset.missionState;
  const missionBadge = card.querySelector<HTMLElement>('[data-story-missions]');
  if (missionBadge) missionBadge.hidden = missionIds.length === 0;
  missionBadge?.setAttribute('aria-label', missionLabel);
  const missionText = card.querySelector<HTMLElement>('[data-story-missions-label]');
  if (missionText) missionText.textContent = `${completedMissions}/${missionIds.length} misiones`;

  const ids = (card.dataset.discoveryIds ?? '').split(' ').filter(Boolean);
  const count = ids.filter(discovered).length;
  const collectionComplete = ids.length > 0 && count === ids.length;
  const stars = card.querySelector<HTMLElement>('.story-discovery-stars');
  if (stars) {
    stars.classList.toggle('is-complete', collectionComplete);
    stars.setAttribute('aria-label', `${count} de ${ids.length} descubrimientos encontrados${collectionComplete ? ', colección completa' : ''}`);
    const countLabel = stars.querySelector<HTMLElement>('[data-discovery-count]');
    if (countLabel) countLabel.textContent = String(count);
  }
  const discoveryDescription = ids.length === 0 ? 'Este cuento no tiene descubrimientos.' : `${count} de ${ids.length} descubrimientos encontrados.`;
  const missionDescription = missionIds.length ? `${title}: ${missionLabel}.` : '';
  card.setAttribute('aria-label', `${title}. ${missionDescription} ${discoveryDescription}`.trim());
}

function refresh() {
  document.querySelectorAll<HTMLElement>('[data-story-progress]').forEach(renderCard);
}

refresh();
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', refresh);
window.addEventListener('cuentos:reading-progress', refresh);
window.addEventListener('cuentos:species-discovered', refresh);
window.addEventListener('cuentos:missions-changed', refresh);
