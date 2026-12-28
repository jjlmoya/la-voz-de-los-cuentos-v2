import { progress } from '../lib/progress';
import { workshopStorageKey } from '../lib/workshop-profiles.mjs';

export function saveWorkshopState(state: unknown): boolean {
  try {
    progress.setItem(workshopStorageKey, JSON.stringify(state));
    const warning = document.querySelector('[data-workshop-storage-warning]');
    if (warning) {
      warning.remove();
      const status = document.querySelector('[data-cork-status]');
      if (status) status.textContent = 'Guardado en este dispositivo.';
    }
    return true;
  } catch {
    if (!document.querySelector('[data-workshop-storage-warning]')) {
      const warning = document.createElement('p');
      warning.className = 'workshop-storage-warning';
      warning.dataset.workshopStorageWarning = '';
      warning.setAttribute('role', 'alert');
      warning.textContent = 'No se pudieron guardar los corchos en este dispositivo. Revisa el almacenamiento y vuelve a intentarlo.';
      document.querySelector('.cork-workshop, .craft-player')?.prepend(warning);
    }
    return false;
  }
}
