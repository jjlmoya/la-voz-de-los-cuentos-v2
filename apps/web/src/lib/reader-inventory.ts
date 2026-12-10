export type InventoryItem = {
  id: string;
  title: string;
  description: string;
  world: string;
  image?: string;
  sourceHref?: string;
  sourceTitle?: string;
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
  return { list, collect };
}

let browserStore: ReturnType<typeof createInventoryStore> | undefined;
export function readerInventory() {
  if (!browserStore) {
    let storage: StoragePort | undefined;
    try { storage = window.localStorage; } catch {}
    browserStore = createInventoryStore(storage);
  }
  return browserStore;
}

export function collectInventoryItem(item: InventoryItem) {
  const collected = readerInventory().collect(item);
  if (collected) window.dispatchEvent(new CustomEvent('cuentos:inventory-changed'));
  return collected;
}
