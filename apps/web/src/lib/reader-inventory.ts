import { progress } from '../lib/progress.ts';
export type InventoryItem = {
  id: string;
  title: string;
  description: string;
  world: string;
  image?: string;
  sourceHref?: string;
  sourceTitle?: string;
  state?: 'held' | 'delivered';
  deliveryStory?: string;
};

export const inventoryKey = 'cuentos:inventario:v1';
type StoragePort = Pick<Storage, 'getItem' | 'setItem'>;

export function normalizeInventory(value: unknown): InventoryItem[] {
  if (!Array.isArray(value)) return [];
  const found = new Set<string>();
  return value.flatMap(item => {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id.trim() || typeof item.title !== 'string' || !item.title.trim() || found.has(item.id)) return [];
    found.add(item.id);
    const localPath = (path: unknown) => typeof path === 'string' && /^\/(?!\/)[^\s\\]*$/.test(path) ? path : undefined;
    return [{
      id: item.id,
      title: item.title,
      description: typeof item.description === 'string' ? item.description : '',
      world: typeof item.world === 'string' ? item.world : '',
      image: localPath(item.image),
      sourceHref: localPath(item.sourceHref),
      sourceTitle: typeof item.sourceTitle === 'string' ? item.sourceTitle : undefined,
      state: item.state === 'delivered' ? 'delivered' : 'held',
      ...(item.state === 'delivered' && typeof item.deliveryStory === 'string' && item.deliveryStory ? { deliveryStory: item.deliveryStory } : {}),
    }];
  });
}

export function createInventoryStore(storage?: StoragePort) {
  let memory: InventoryItem[] = [];
  let memoryOnly = false;
  function list() {
    if (memoryOnly || !storage) return [...memory];
    try { memory = normalizeInventory(JSON.parse(storage.getItem(inventoryKey) ?? '[]')); }
    catch { memory = []; }
    return [...memory];
  }
  function collect(item: InventoryItem) {
    const valid = normalizeInventory([item])[0];
    if (!valid) return false;
    const items = list();
    if (items.some(entry => entry.id === valid.id)) return false;
    memory = [...items, valid];
    try { storage?.setItem(inventoryKey, JSON.stringify(memory)); }
    catch { memoryOnly = true; }
    return true;
  }
  function remove(id: string) {
    const items = list();
    if (!items.some(item => item.id === id)) return false;
    memory = items.filter(item => item.id !== id);
    try { storage?.setItem(inventoryKey, JSON.stringify(memory)); }
    catch { memoryOnly = true; }
    return true;
  }
  function setState(id: string, state: InventoryItem['state'], deliveryStory?: string) {
    const items = list();
    if (!items.some(item => item.id === id)) return false;
    memory = items.map(item => item.id === id ? { ...item, state: state ?? 'held', deliveryStory: state === 'delivered' ? deliveryStory : undefined } : item);
    try { storage?.setItem(inventoryKey, JSON.stringify(memory)); }
    catch { memoryOnly = true; }
    return true;
  }
  return { list, collect, remove, setState };
}

let browserStore: ReturnType<typeof createInventoryStore> | undefined;
export function readerInventory() {
  if (!browserStore) {
    let storage: StoragePort | undefined;
    try { storage = progress; } catch {}
    browserStore = createInventoryStore(storage);
  }
  return browserStore;
}

export function collectInventoryItem(item: InventoryItem) {
  const collected = readerInventory().collect(item);
  if (collected) window.dispatchEvent(new CustomEvent('cuentos:inventory-changed'));
  return collected;
}

export function giveInventoryItem(id: string) {
  const given = readerInventory().remove(id);
  if (given) window.dispatchEvent(new CustomEvent('cuentos:inventory-changed'));
  return given;
}

export function markInventoryItem(id: string, state: InventoryItem['state'], deliveryStory?: string) {
  const updated = readerInventory().setState(id, state, deliveryStory);
  if (updated) window.dispatchEvent(new CustomEvent('cuentos:inventory-changed'));
  return updated;
}
