import { normalizeFaceDesign } from './face-designs.mjs';
export const workshopStorageKey = 'taller:corchos:v2';
export const legacyWorkshopKey = 'lvc:cork-workshop:v1';
const validNumber = (n, min, max) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
export function newCorkProfile(id, name = 'Mi corcho') {
  return { id, name, circumference: 75, bodyHeight: 45, fitRevision:0, pendingFits:[], overrides: {}, faceDesign: normalizeFaceDesign() };
}
export function updateCorkDimensions(profile, circumference, bodyHeight) {
  if (!validNumber(circumference,20,400) || !validNumber(bodyHeight,10,250)) return false;
  if (profile.circumference === circumference && profile.bodyHeight === bodyHeight) return false;
  profile.circumference = circumference;
  profile.bodyHeight = bodyHeight;
  profile.fitRevision = Math.min(Number.MAX_SAFE_INTEGER, (profile.fitRevision || 0) + 1);
  profile.pendingFits = Object.keys(profile.overrides ?? {}).filter(id => Object.keys(profile.overrides[id] ?? {}).length);
  return true;
}
export function needsCorkFitReview(profile, guideId) {
  return Array.isArray(profile.pendingFits) && profile.pendingFits.includes(guideId) &&
    Object.keys(profile.overrides?.[guideId] ?? {}).length > 0;
}
export function reviewCorkFit(profile, guideId) {
  profile.pendingFits = (profile.pendingFits ?? []).filter(id => id !== guideId);
}
export function normalizeWorkshop(raw, legacy) {
  const clean = (entry, id) => {
    const base = newCorkProfile(id, typeof entry?.name === 'string' && entry.name.trim() ? entry.name.trim().slice(0, 40) : 'Mi corcho');
    base.faceDesign = normalizeFaceDesign(entry?.faceDesign);
    if (Number.isSafeInteger(entry?.fitRevision) && entry.fitRevision >= 0) base.fitRevision = entry.fitRevision;
    if (validNumber(entry?.circumference, 20, 400)) base.circumference = entry.circumference;
    if (validNumber(entry?.bodyHeight, 10, 250)) base.bodyHeight = entry.bodyHeight;
    if (entry?.overrides && typeof entry.overrides === 'object') {
      for (const [guide, fields] of Object.entries(entry.overrides)) {
        if (!/^[a-z0-9-]+$/.test(guide) || !fields || typeof fields !== 'object') continue;
        base.overrides[guide] = Object.fromEntries(Object.entries(fields).filter(([key, n]) => validNumber(n, key === 'strapWidth' ? 2 : 5, 700)));
      }
    }
    if (Array.isArray(entry?.pendingFits)) base.pendingFits = [...new Set(entry.pendingFits.filter(id => typeof id === 'string' && Object.hasOwn(base.overrides,id)))];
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

// Amorim Neutrocork, cylindrical 24 mm stoppers. The editor uses circumference.
// https://www.amorimcork.com/en/portfolio/d/neutrocork/226/
export const corkPresets = [
  {name:'Corto', diameter:24, height:38},
  {name:'Clásico', diameter:24, height:44},
  {name:'Largo', diameter:24, height:49},
];

export function addCorkProfile(state, id, preset) {
  if (state.profiles.length >= 100 || state.profiles.some(p => p.id === id)) return null;
  const names = new Set(state.profiles.map(p => p.name.trim().toLocaleLowerCase('es')));
  const base = preset?.name ?? 'Corcho';
  let suffix = preset ? 1 : state.profiles.length + 1;
  let name = suffix === 1 ? base : base + ' ' + suffix;
  while (names.has(name.toLocaleLowerCase('es'))) name = base + ' ' + (++suffix);
  const profile = newCorkProfile(id, name);
  if (preset) {
    profile.circumference = Math.round(preset.diameter * Math.PI * 10) / 10;
    profile.bodyHeight = preset.height;
  }
  state.profiles.push(profile);
  state.activeId = id;
  return profile;
}
