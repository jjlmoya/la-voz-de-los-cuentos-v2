import { progress } from '../lib/progress.ts';
export type DiscoveryKind = 'worlds' | 'places' | 'laws' | 'games';
const key = 'cuentos:universo:v1';
const memory: Record<string, string[]> = {};

export function discoveries(kind: DiscoveryKind): string[] {
  try {
    const saved = JSON.parse(progress.getItem(key) ?? '{}');
    const ids = saved?.[kind];
    const values = [...(Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : []), ...(memory[kind] ?? [])];
    if (kind === 'games') return [...new Set(values.map(id => id === 'entre-colores' ? 'finalizador:juego:entre-colores' : id))];
    return [...new Set(values)];
  } catch { return memory[kind] ?? []; }
}

export function recordDiscovery(kind: DiscoveryKind, id: string) {
  const ids = discoveries(kind);
  if (ids.includes(id)) return;
  memory[kind] = [...ids, id];
  try {
    progress.setItem(key, JSON.stringify(Object.fromEntries((['worlds', 'places', 'laws', 'games'] as const).map(category => [category, discoveries(category)]))));
  } catch {}
  window.dispatchEvent(new CustomEvent('cuentos:universe-changed'));
}
