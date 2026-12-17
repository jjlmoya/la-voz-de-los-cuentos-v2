import { progress as readerStore } from '../lib/progress.ts';
import { listStartedStories } from '../lib/reader-missions';
import { hasDiscoveredSpecies } from './species-progress';

const root = document.querySelector<HTMLElement>('[data-home-adventure]');
const hero = document.querySelector<HTMLElement>('[data-home-hero]');

type HomeStory = { id: string; title: string; version: number; href: string; image: string; srcset: string; alt: string };

function updateHeroStory() {
  if (!hero) return;
  const choices: HomeStory[] = JSON.parse(hero.dataset.homeStories ?? '[]');
  if (!choices.length) return;

  const started = listStartedStories();
  const startedIds = new Set(started.map(item => item.storyId));
  const unread = choices.find(item => !startedIds.has(item.id));
  const ongoing = [...started].sort((a, b) => b.startedAt - a.startedAt).find(item => {
    const choice = choices.find(story => story.id === item.storyId);
    if (!choice) return false;
    try {
      const progress: unknown = JSON.parse(readerStore.getItem(`cuentos:libro:${choice.id}:${choice.version}`) ?? '{}');
      return !progress || typeof progress !== 'object' || (progress as { finished?: unknown }).finished !== true;
    } catch { return true; }
  });
  const selected = unread ?? choices.find(item => item.id === ongoing?.storyId) ?? choices[0];
  const link = hero.querySelector<HTMLAnchorElement>('[data-home-read-link]');
  const image = hero.querySelector<HTMLImageElement>('[data-home-hero-art]');
  if (link) {
    link.href = selected.href;
    link.hash = ongoing?.storyId === selected.id ? 'lectura' : '';
    const action = unread ? 'Leer' : ongoing ? 'Seguir leyendo' : 'Volver a leer';
    link.querySelector<HTMLElement>('[data-home-read-action]')!.textContent = action;
    link.querySelector<HTMLElement>('[data-home-read-title]')!.textContent = selected.title;
  }
  if (image) {
    const currentStory = hero.dataset.homeCurrentStory ?? hero.dataset.homeInitialStory;
    if (currentStory !== selected.id) {
      image.srcset = selected.srcset;
      image.sizes = '100vw';
      image.src = selected.image;
      image.alt = selected.alt;
      hero.dataset.homeCurrentStory = selected.id;
    }
  }
}

if (root) {
  const speciesIds = (root.dataset.homeSpeciesIds ?? '').split(' ').filter(Boolean);
  const updateBestiary = () => {
    const discovered = speciesIds.filter(hasDiscoveredSpecies).length;
    const percent = speciesIds.length ? Math.round((discovered / speciesIds.length) * 100) : 0;
    root.querySelector<HTMLElement>('[data-home-bestiary-percent]')?.replaceChildren(document.createTextNode(`${percent}%`));
    root.querySelector<HTMLElement>('[data-home-bestiary-count]')?.replaceChildren(document.createTextNode(`${discovered}/${speciesIds.length} hallazgos`));
    const meter = root.querySelector<HTMLElement>('[data-home-bestiary-progress]');
    if (meter) {
      meter.setAttribute('aria-valuenow', String(percent));
      meter.setAttribute('aria-valuetext', `${discovered} de ${speciesIds.length}, ${percent} por ciento`);
      meter.style.setProperty('--bestiary-progress', `${percent}%`);
    }
  };

  updateHeroStory();
  updateBestiary();
  for (const event of ['storage', 'pageshow', 'cuentos:species-discovered']) window.addEventListener(event, updateBestiary);
  for (const event of ['storage', 'pageshow', 'cuentos:missions-changed', 'cuentos:reading-progress']) window.addEventListener(event, updateHeroStory);
}
