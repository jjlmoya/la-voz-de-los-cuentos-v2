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
    if (import.meta.env?.DEV && sessionStorage.getItem('author-session')) return 'simulation';
    const id = localStorage.getItem(activeKey);
    if (id && validId(id) && profileStore(localStorage, id).getItem(identity)) return id;
  } catch {}
  return 'guest';
})();

function browserStore(area: 'localStorage' | 'sessionStorage') {
  let store: ReturnType<typeof profileStore> | undefined;
  function open() {
    if (!store) {
      if (import.meta.env?.DEV && readerId === 'simulation') return profileStore(sessionStorage,readerId);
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

export function profiles(storage: Storage) {
  migrate(storage);
  const ids = new Set(['guest']);
  for (const key of keys(storage)) {
    const match = /^lvc:v1:([a-z0-9-]{1,64}):cuentos:perfil:v1$/.exec(key);
    if (match) ids.add(match[1]);
  }
  return [...ids].map(id => {
    try {
      const name = JSON.parse(profileStore(storage, id).getItem(identity) ?? '{}').name;
      if (typeof name === 'string') return { id, name: name.trim().slice(0, 32) };
    } catch {}
    return { id, name: '' };
  });
}

export function createReader(storage: Storage, name: string) {
  const id = crypto.randomUUID();
  profileStore(storage, id).setItem(identity, JSON.stringify({ name: name.trim().slice(0, 32) }));
  return id;
}

export function activate(storage: Storage, id: string) {
  if (!profiles(storage).some(reader => reader.id === id)) throw new Error('Perfil desconocido');
  storage.setItem(activeKey, id);
}
