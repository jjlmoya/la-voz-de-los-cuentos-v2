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
