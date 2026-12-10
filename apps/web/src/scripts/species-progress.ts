const prefix = 'cuentos:especie:';
const sessionDiscoveries = new Set<string>();

export function hasDiscoveredSpecies(id: string) {
  if (sessionDiscoveries.has(id)) return true;
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      if (window[storageName].getItem(prefix + id) === '1') return true;
    } catch {}
  }
  return false;
}

export function discoverSpecies(id: string) {
  if (hasDiscoveredSpecies(id)) return false;
  sessionDiscoveries.add(id);
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[storageName].setItem(prefix + id, '1');
      break;
    } catch {}
  }
  return true;
}
