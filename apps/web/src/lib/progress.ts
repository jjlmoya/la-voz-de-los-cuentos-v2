export const identity = 'cuentos:perfil:v1';
export const activeKey = 'lvc:v1:active';
export const validId = (id: string) => /^[a-z0-9-]{1,64}$/.test(id);
export function keys(storage: Storage) {
  return Array.from({ length: storage.length }, (_, i) => storage.key(i)!).filter(Boolean);
}

export function profileStore(storage: Storage, id: string) {
  if (!validId(id)) throw new Error('Perfil desconocido');
  const prefix = 'lvc:v1:' + id + ':';
  const key = (name: string) => prefix + name;
  return {
    key,
    getItem: (name: string) => storage.getItem(key(name)),
    setItem: (name: string, value: string) => storage.setItem(key(name), value),
    removeItem: (name: string) => storage.removeItem(key(name)),
    entries: () => keys(storage).filter(k => k.startsWith(prefix))
      .map(k => [k.slice(prefix.length), storage.getItem(k)!] as const),
  };
}

// Keep the original bytes intact, including malformed records. Mark only complete copies.
export function migrate(storage: Storage) {
  const marker = 'lvc:v1:migrated';
  if (storage.getItem(marker)) return;
  const first = profileStore(storage, 'guest');
  for (const name of keys(storage)) {
    if (!name.startsWith('cuentos:') && name !== 'lvc-cosmoteca:pendaria:color') continue;
    const value = storage.getItem(name);
    if (value !== null && first.getItem(name) === null) first.setItem(name, value);
  }
  storage.setItem(marker, '1');
}

// Pin the reader for the document lifetime so stale tabs cannot write to another profile.
export const readerId = (() => {
  try {
    const id = localStorage.getItem(activeKey);
    if (id && validId(id) && profileStore(localStorage, id).getItem(identity)) return id;
  } catch {}
  return 'guest';
})();

function browserStore(area: 'localStorage' | 'sessionStorage') {
  let store: ReturnType<typeof profileStore> | undefined;
  function open() {
    if (!store) {
      const storage = window[area];
      migrate(storage);
      store = profileStore(storage, readerId);
    }
    return store;
  }
  return {
    key: (name: string) => open().key(name),
    getItem(name: string) {
      try { return open().getItem(name); }
      catch { return readerId === 'guest' ? window[area].getItem(name) : null; }
    },
    setItem: (name: string, value: string) => open().setItem(name, value),
    removeItem: (name: string) => open().removeItem(name),
  };
}
export const progress = browserStore('localStorage');
export const sessionProgress = browserStore('sessionStorage');
