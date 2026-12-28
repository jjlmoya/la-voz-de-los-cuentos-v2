// The catalog allows jumping to any step, so completion can be non-contiguous.
export function readGuideJourney(raw, count) {
  const completed = Array.isArray(raw?.completed) ? [...new Set(raw.completed.filter(n => Number.isInteger(n) && n >= 0 && n < count))] : [];
  const current = Number.isInteger(raw?.current) && raw.current >= 0 && raw.current < count ? raw.current : 0;
  return {current, completed};
}
export function completeGuideStep(raw, count) {
  const state = readGuideJourney(raw, count);
  const completed = [...new Set([...state.completed, state.current])];
  const next = state.current + 1 < count ? state.current + 1 : Array.from({length:count}, (_, i) => i).find(i => !completed.includes(i)) ?? state.current;
  return {current:next, completed};
}
export const guideJourneyKey = (corkId, guideId) => 'taller:guia:v1:' + corkId + ':' + guideId;

// The crown gained a decoration step before the seam and final fitting.
export function readStoredGuideJourney(raw, count, guideId) {
  if (guideId === 'ropa-accessory-gafas' && raw && raw.revision !== 2) {
    const old = readGuideJourney(raw, 4);
    return readGuideJourney({current:old.current === 3 ? 3 : old.current,
      completed:old.completed.map(index => index === 3 ? 5 : index)}, count);
  }
  if (guideId !== 'crown' || !raw || raw.revision === 2) return readGuideJourney(raw, count);
  const old = readGuideJourney(raw, 5);
  const newIndex = index => index >= 3 ? index + 1 : index;
  const completed = old.completed.map(newIndex);
  const current = old.current >= 3 ? 3 : old.current;
  return readGuideJourney({current, completed}, count);
}
