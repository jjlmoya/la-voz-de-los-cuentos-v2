import { readerInventory, type InventoryItem } from '../lib/reader-inventory';

const roots = [...document.querySelectorAll<HTMLElement>('[data-inventory]')];
const selections = new WeakMap<HTMLElement, string>();
const toggle = document.querySelector<HTMLButtonElement>('[data-backpack-toggle]');
const panel = document.querySelector<HTMLElement>('#reader-backpack');
function render(root: HTMLElement, items: InventoryItem[]) {
  const backpack = root.closest<HTMLElement>('#reader-backpack');
  const loadImages = !backpack || backpack.matches(':popover-open');
  const search = root.querySelector<HTMLInputElement>('[data-inventory-search]')!;
  const world = root.querySelector<HTMLSelectElement>('[data-inventory-world]')!;
  const previous = world.value;
  const worlds = [...new Set(items.map(item => item.world).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  world.replaceChildren(new Option('Todos los mundos', ''), ...worlds.map(name => new Option(name, name)));
  world.value = worlds.includes(previous) ? previous : '';
  world.hidden = worlds.length < 2;
  root.querySelector<HTMLElement>('[data-inventory-filters]')!.hidden = !items.length;
  const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
  const visible = items.filter(item => (!world.value || item.world === world.value) && normalize(item.title).includes(normalize(search.value.trim())));
  root.querySelector<HTMLElement>('[data-inventory-empty]')!.hidden = items.length > 0;
  root.querySelector<HTMLElement>('[data-inventory-no-match]')!.hidden = items.length === 0 || visible.length > 0;
  const grid = root.querySelector<HTMLElement>('[data-inventory-grid]')!;
  grid.hidden = !visible.length;
  const activeItemId = document.activeElement instanceof HTMLButtonElement && grid.contains(document.activeElement)
    ? document.activeElement.dataset.inventoryItem
    : undefined;
  grid.replaceChildren();
  const selected = visible.find(item => item.id === selections.get(root));
  for (const item of visible) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inventory-item';
    button.dataset.inventoryItem = item.id;
    button.setAttribute('aria-pressed', String(item.id === selected?.id));
    if (item.image) {
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      if (loadImages) image.src = item.image;
      else image.dataset.src = item.image;
      button.append(image);
    } else {
      const mark = document.createElement('span');
      mark.className = 'inventory-item-mark';
      mark.textContent = item.title.slice(0, 1).toLocaleUpperCase('es');
      mark.setAttribute('aria-hidden', 'true');
      button.append(mark);
    }
    const label = document.createElement('span');
    label.textContent = item.title;
    button.append(label);
    if (item.state === 'delivered') {
      const state = document.createElement('span');
      state.className = 'inventory-item-state';
      state.textContent = 'Entregado';
      button.append(state);
    }
    button.addEventListener('click', () => {
      selections.set(root, item.id);
      render(root, items);
      const index = visible.findIndex(entry => entry.id === item.id);
      grid.querySelectorAll<HTMLButtonElement>('button')[index]?.focus({ preventScroll: true });
    });
    grid.append(button);
  }
  if (activeItemId) {
    const buttons = [...grid.querySelectorAll<HTMLButtonElement>('.inventory-item')];
    const focused = buttons.find(button => button.dataset.inventoryItem === activeItemId);
    const searchInput = root.querySelector<HTMLInputElement>('[data-inventory-search]');
    const fallback = buttons[0] ?? (searchInput?.getClientRects().length ? searchInput : root.querySelector<HTMLAnchorElement>('[data-inventory-empty] a'));
    (focused ?? fallback)?.focus({ preventScroll: true });
  }
  const detail = root.querySelector<HTMLElement>('[data-inventory-detail]')!;
  detail.hidden = !selected;
  if (selected) {
    const mark = root.querySelector<HTMLElement>('.inventory-detail-mark')!;
    if (selected.image) {
      const image = document.createElement('img');
      image.alt = '';
      image.decoding = 'async';
      if (loadImages) image.src = selected.image;
      else image.dataset.src = selected.image;
      mark.replaceChildren(image);
    } else mark.textContent = '✦';
    root.querySelector('[data-inventory-title]')!.textContent = selected.title;
    root.querySelector('[data-inventory-description]')!.textContent = selected.description;
    const worldLabel = root.querySelector<HTMLElement>('[data-inventory-world]')!;
    const separator = root.querySelector<HTMLElement>('[data-inventory-separator]')!;
    worldLabel.textContent = selected.world;
    worldLabel.hidden = !selected.world;
    const state = root.querySelector<HTMLElement>('[data-inventory-state]')!;
    state.hidden = selected.state !== 'delivered';
    state.textContent = selected.state === 'delivered' ? 'Entregado' : '';
    const source = root.querySelector<HTMLAnchorElement>('[data-inventory-source]')!;
    source.hidden = !selected.sourceHref || !selected.sourceTitle;
    source.textContent = selected.sourceTitle ?? '';
    if (selected.sourceHref) source.href = selected.sourceHref;
    else source.removeAttribute('href');
    separator.hidden = !selected.world || source.hidden;
  }
  root.querySelector('[data-inventory-status]')!.textContent = `${visible.length} de ${items.length} ${items.length === 1 ? 'objeto' : 'objetos'}`;
}
function refresh() {
  const items = readerInventory().list();
  document.querySelectorAll('[data-inventory-count]').forEach(counter => { counter.textContent = String(items.length); });
  document.querySelectorAll('[data-inventory-unit]').forEach(label => { label.textContent = items.length === 1 ? 'objeto' : 'objetos'; });
  const open = panel?.matches(':popover-open') ?? false;
  toggle?.setAttribute('aria-label', `${open ? 'Cerrar' : 'Abrir'} tu mochila, ${items.length} ${items.length === 1 ? 'objeto' : 'objetos'}`);
  for (const root of roots) render(root, items);
}
for (const root of roots) {
  root.querySelector('[data-inventory-search]')?.addEventListener('input', refresh);
  root.querySelector('[data-inventory-world]')?.addEventListener('change', refresh);
}
panel?.addEventListener('toggle', () => {
  const open = panel.matches(':popover-open');
  toggle?.setAttribute('aria-expanded', String(open));
  refresh();
  if (open) panel.focus({ preventScroll: true });
  else if (document.activeElement === document.body || panel.contains(document.activeElement)) toggle?.focus({ preventScroll: true });
});
if (toggle) toggle.hidden = false;
refresh();
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', refresh);
window.addEventListener('cuentos:inventory-changed', refresh);
