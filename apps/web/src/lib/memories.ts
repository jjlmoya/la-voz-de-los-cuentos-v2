export type Memories = Record<string,number | null>;

export function remember(memories:Memories, event:string, at:number | null) {
  if (!Object.hasOwn(memories,event)) memories[event] = at;
}

export function knownMemories(saved:{memories?:Memories; finished?:boolean; spreadId?:string; pathSpreadIds?:string[]}, endings:string[]) {
  const events = {...saved.memories};
  if (saved.finished && !Object.keys(events).some(key => key.startsWith('end:'))) {
    const ending = saved.spreadId;
    if (ending && endings.includes(ending)) remember(events,'end:' + ending,null);
    else remember(events,'finished',null);
  }
  return events;
}
