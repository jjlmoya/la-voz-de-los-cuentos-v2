export function hasCompletedStory(reading: unknown): boolean {
  return typeof reading === 'object' && reading !== null && 'finished' in reading && reading.finished === true;
}
