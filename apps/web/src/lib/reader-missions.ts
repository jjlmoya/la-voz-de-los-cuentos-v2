import { progress, readerId } from '../lib/progress.ts';
export type MissionCompletion = { type: 'story-ending' } | { type: 'item-delivered'; itemId: string } | { type:'wardrobe-drop'; dropId:string };

export type StoryMissionDefinition = {
  id: string;
  storyId: string;
  title: string;
  description: string;
  completion: MissionCompletion;
};

export type StoryMission = StoryMissionDefinition & {
  href: string;
  status: 'active' | 'completed';
  startedAt: number;
  completedAt?: number;
};

export type StartedStory = {
  storyId: string;
  title: string;
  href: string;
  startedAt: number;
};

export type StoryMissionState = { deliveredItemIds: string[]; storyFinished: boolean; wardrobeDropIds?:string[] };

const missionsKey = 'cuentos:misiones:v2';
const storiesKey = 'cuentos:historias-iniciadas:v1';

function readArray<T>(key: string): T[] {
  try {
    const value: unknown = JSON.parse(progress.getItem(key) ?? '[]');
    return Array.isArray(value) ? value as T[] : [];
  } catch { return []; }
}

function notify() {
  window.dispatchEvent(new CustomEvent('cuentos:missions-changed'));
}

export function listStoryMissions() {
  return readArray<StoryMission>(missionsKey);
}

export function listStartedStories() {
  return readArray<StartedStory>(storiesKey);
}

export function startStory(story: Omit<StartedStory, 'startedAt'>, missions: StoryMissionDefinition[], state: StoryMissionState) {
  const stories = listStartedStories();
  if (!stories.some(entry => entry.storyId === story.storyId)) {
    try {
      progress.setItem(storiesKey, JSON.stringify([...stories, { ...story, startedAt: Date.now() }]));
      notify();
    } catch {}
  }

  if (import.meta.env?.DEV && readerId === 'simulation') return;
  const records = listStoryMissions();
  let changed = false;
  const updated = [...records];
  for (const definition of missions) {
    const existingIndex = updated.findIndex(mission => mission.id === definition.id || (
      definition.completion.type === 'wardrobe-drop' && mission.storyId === definition.storyId &&
      mission.completion.type === 'wardrobe-drop' && mission.completion.dropId === definition.completion.dropId
    ));
    const existing = existingIndex < 0 ? undefined : updated[existingIndex];
    const completed = definition.completion.type === 'item-delivered'
      ? state.deliveredItemIds.includes(definition.completion.itemId)
      : definition.completion.type === 'wardrobe-drop'
        ? (state.wardrobeDropIds ?? []).includes(definition.completion.dropId) || existing?.status === 'completed'
        : state.storyFinished || existing?.status === 'completed';
    if (existing && existing.id === definition.id && existing.status === (completed ? 'completed' : 'active')) continue;
    const now = Date.now();
    const mission: StoryMission = {
      ...definition,
      href: story.href,
      status: completed ? 'completed' : 'active',
      startedAt: existing?.startedAt ?? now,
      ...(completed ? { completedAt: existing?.completedAt ?? now } : {}),
    };
    if (existing) updated[existingIndex] = mission;
    else updated.push(mission);
    changed = true;
  }
  if (changed) {
    try { progress.setItem(missionsKey, JSON.stringify(updated)); notify(); } catch {}
  }
}

export function setStoryMissionComplete(id: string, complete: boolean) {
  const records = listStoryMissions();
  const existing = records.find(mission => mission.id === id);
  if (!existing || (existing.status === 'completed') === complete) return;
  const updated = records.map(mission => mission.id === id
    ? { ...mission, status: complete ? 'completed' as const : 'active' as const, ...(complete ? { completedAt: Date.now() } : { completedAt: undefined }) }
    : mission);
  try { progress.setItem(missionsKey, JSON.stringify(updated)); notify(); } catch {}
}
