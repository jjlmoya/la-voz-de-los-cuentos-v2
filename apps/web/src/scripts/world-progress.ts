import { progress } from '../lib/progress.ts';
import { worldProgress, completedLocations } from '@cuentos/content/world-progress';
import { discoveries } from '../lib/world-progress';
import { listStoryMissions } from '../lib/reader-missions';
import { hasDiscoveredSpecies } from './species-progress';

function refresh() {
  document.querySelectorAll<HTMLElement>('[data-world-progress]').forEach(root => {
    const { manifest, stories, locations } = JSON.parse(root.querySelector('[data-world-manifest]')!.textContent!);
    const read = stories.filter(story => {
      try { return JSON.parse(progress.getItem(`cuentos:libro:${story.id}:${story.version}`) ?? '{}')?.finished === true; } catch { return false; }
    }).map(story => story.id);
    const completed = {
      places: discoveries('places'), laws: discoveries('laws'), games: discoveries('games'), stories: read,
      missions: listStoryMissions().filter(mission => mission.status === 'completed').map(mission => mission.id),
      species: manifest.species.filter(hasDiscoveredSpecies),
    };
    const finishedPlaces = completedLocations(locations, completed);
    const result = worldProgress(manifest, { ...completed, locations: finishedPlaces });
    root.querySelector('[data-world-exploration]')!.textContent = `${result.categories.places.percent}%`;
    root.querySelectorAll<HTMLElement>('[data-location-state]').forEach(label => {
      const id = label.dataset.locationState!;
      label.textContent = finishedPlaces.includes(id) ? 'Completado' : completed.places.includes(id) ? 'Explorado · Quedan descubrimientos' : 'Por explorar';
    });
    root.querySelectorAll<HTMLElement>('[data-location-requirement]').forEach(label => {
      const location = locations.find(entry => entry.id === label.dataset.locationRequirement);
      const kind = label.dataset.requirementKind!;
      const ids: string[] = location.requirements[kind];
      const found = new Set(completed[kind] ?? []);
      label.textContent = `${ids.filter(id => found.has(id)).length}/${ids.length}`;
    });
    root.querySelector('[data-world-percent]')!.textContent = `${result.percent}%`;
    Object.entries(result.categories).forEach(([kind, value]: [string, any]) => {
      const count = root.querySelector(`[data-world-count="${kind}"]`);
      if (count) count.textContent = `${value.completed}/${value.total}`;
      const stamp = root.querySelector<HTMLElement>(`[data-world-stamp="${kind}"]`);
      if (stamp) stamp.dataset.state = value.completed === 0 ? 'empty' : value.completed === value.total ? 'complete' : 'active';
    });
  });
}
refresh();
for (const event of ['pageshow', 'storage', 'cuentos:universe-changed', 'cuentos:reading-progress', 'cuentos:missions-changed', 'cuentos:species-discovered']) window.addEventListener(event, refresh);
