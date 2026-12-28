import { normalizeFaceDesign } from './face-designs.mjs';
export const workshopStorageKey = 'taller:corchos:v2';
export const legacyWorkshopKey = 'lvc:cork-workshop:v1';
const validNumber = (n, min, max) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
export function newCorkProfile(id, name = 'Mi corcho') {
  return { id, name, circumference: 75, bodyHeight: 45, overrides: {}, faceDesign: normalizeFaceDesign() };
}
export function normalizeWorkshop(raw, legacy) {
  const clean = (entry, id) => {
    const base = newCorkProfile(id, typeof entry?.name === 'string' && entry.name.trim() ? entry.name.trim().slice(0, 40) : 'Mi corcho');
    base.faceDesign = normalizeFaceDesign(entry?.faceDesign);
    if (validNumber(entry?.circumference, 20, 400)) base.circumference = entry.circumference;
    if (validNumber(entry?.bodyHeight, 10, 250)) base.bodyHeight = entry.bodyHeight;
    if (entry?.overrides && typeof entry.overrides === 'object') {
      for (const [guide, fields] of Object.entries(entry.overrides)) {
        if (!/^[a-z0-9-]+$/.test(guide) || !fields || typeof fields !== 'object') continue;
        base.overrides[guide] = Object.fromEntries(Object.entries(fields).filter(([key, n]) => validNumber(n, key === 'strapWidth' ? 2 : 5, 700)));
      }
    }
    return base;
  };
  const profiles = Array.isArray(raw?.profiles) ? raw.profiles.slice(0, 100)
    .filter((p, index, list) => typeof p?.id === 'string' && /^[a-z0-9-]{1,64}$/.test(p.id) && list.findIndex(x => x?.id === p.id) === index)
    .map(p => clean(p, p.id)) : [];
  if (!profiles.length) profiles.push(clean(legacy, 'primer-corcho'));
  return { profiles, activeId: profiles.some(p => p.id === raw?.activeId) ? raw.activeId : profiles[0].id };
}
export function activeCork(state) {
  return state.profiles.find(p => p.id === state.activeId) ?? state.profiles[0];
}
