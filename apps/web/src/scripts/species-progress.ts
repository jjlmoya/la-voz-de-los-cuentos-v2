import { progress, sessionProgress } from '../lib/progress.ts';
const prefix = 'cuentos:especie:';
const sessionDiscoveries = new Set<string>();

export function hasDiscoveredSpecies(id: string) {
  if (sessionDiscoveries.has(id)) return true;
  for (const storageName of [progress, sessionProgress] as const) {
    try {
      if (storageName.getItem(prefix + id) === '1') return true;
    } catch {}
  }
  return false;
}

export function discoverSpecies(id: string) {
  if (hasDiscoveredSpecies(id)) return false;
  sessionDiscoveries.add(id);
  for (const storageName of [progress, sessionProgress] as const) {
    try {
      storageName.setItem(prefix + id, '1');
      break;
    } catch {}
  }
  return true;
}
