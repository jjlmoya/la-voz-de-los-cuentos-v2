import { collectInventoryItem, markInventoryItem, readerInventory } from '../lib/reader-inventory';
import { nextStoryRoute } from '@cuentos/content/adventure';

export type AdventureState = { route?: string; givenItems?: string[]; pathSpreadIds?: string[]; furthestSpread?: number };
export type StoryAdventure = {
  items: { id: string; title: string; description: string; image: string; foundOn: string; giveOn: string; recipient: string; request: { message: string; received: string } }[];
  fork: { spread: string; item: string; whenGiven: string; otherwise: string };
  routes: { id: string; ending: string; resolution: string }[];
};

export function bindStoryAdventure(book: HTMLElement, state: AdventureState, options: {
  current: () => string;
  persist: () => void;
  routeChanged: () => void;
  itemTransferred: (itemId: string, delivered: boolean) => void;
  message: (text: string) => void;
}) {
  const adventure: StoryAdventure | undefined = book.dataset.adventure ? JSON.parse(book.dataset.adventure) : undefined;
  if (!adventure) return undefined;
  const wasGiven = (id: string) => Array.isArray(state.givenItems) && state.givenItems.includes(id);
  const inventoryItem = (item: StoryAdventure['items'][number]) => ({ id: item.id, title: item.title, description: item.description, image: item.image, world: book.dataset.worldTitle ?? '', sourceTitle: book.dataset.storyTitle, sourceHref: location.pathname + '?hoja=' + encodeURIComponent(item.foundOn) });
  function transfer(item: StoryAdventure['items'][number]) {
    const takingBack = wasGiven(item.id);
    if (takingBack) {
      if (!markInventoryItem(item.id, 'held')) return;
      state.givenItems = state.givenItems!.filter(id => id !== item.id);
      state.route = adventure!.fork.otherwise;
    } else {
      if (!markInventoryItem(item.id, 'delivered')) return;
      state.givenItems = [...new Set([...(Array.isArray(state.givenItems) ? state.givenItems : []), item.id])];
      state.route = adventure!.fork.whenGiven;
    }
    options.itemTransferred(item.id, !takingBack);
    state.furthestSpread = undefined;
    options.routeChanged();
    options.persist();
    refresh();
    options.message(takingBack ? 'El arco vuelve a tu mochila.' : 'Le has dado el arco a Nora.');
  }
  function refresh() {
    const inventory = readerInventory().list();
    const owned = new Set(inventory.map(item => item.id));
    for (const item of adventure!.items) {
      book.querySelectorAll<HTMLElement>('[data-story-object]').forEach(target => {
        if (target.dataset.storyObject === item.id) target.hidden = wasGiven(item.id) || owned.has(item.id);
      });
      book.querySelectorAll<HTMLButtonElement>('[data-story-request]').forEach(button => {
        if (button.dataset.storyRequest !== item.id) return;
        button.hidden = false;
        button.dataset.objectState = wasGiven(item.id) ? 'given' : 'missing';
        button.setAttribute('aria-label', wasGiven(item.id) ? item.title + ', con Nora' : owned.has(item.id) ? 'Examinar ' + item.title : 'Examinar la silueta: ' + item.title);
      });
      const canAct = owned.has(item.id);
      book.querySelectorAll<HTMLButtonElement>('[data-object-transfer]').forEach(button => {
        if (button.dataset.objectTransfer !== item.id) return;
        button.hidden = !owned.has(item.id);
        button.textContent = wasGiven(item.id) ? 'Recuperar arco' : 'Dar a Nora';
      });
      const speech = [...book.querySelectorAll<HTMLElement>('[data-object-speech]')].find(element => element.dataset.objectSpeech === item.id);
      const message = speech?.querySelector<HTMLElement>('[data-object-message]');
      if (message) message.textContent = wasGiven(item.id) ? item.request.received : owned.has(item.id) ? '¡Lo has encontrado! ¿Me lo prestas para tocar mi canción?' : item.request.message;
    }
  }
  for (const item of adventure.items) {
    book.querySelectorAll<HTMLButtonElement>('[data-story-object]').forEach(button => {
      if (button.dataset.storyObject !== item.id) return;
      button.addEventListener('click', () => {
        if (options.current() !== item.foundOn || wasGiven(item.id)) return;
        const collected = collectInventoryItem(inventoryItem(item));
        refresh();
        if (collected) options.message(item.title + ' guardado en tu mochila.');
        book.focus({ preventScroll: true });
      });
    });
    book.querySelectorAll<HTMLButtonElement>('[data-story-request]').forEach(button => {
      if (button.dataset.storyRequest !== item.id) return;
      const speech = button.closest('[data-spread]')?.querySelector<HTMLElement>('[data-object-speech]');
      const message = speech?.querySelector<HTMLElement>('[data-object-message]');
      const close = speech?.querySelector<HTMLButtonElement>('[data-object-close]');
      if (!speech || !message || !close) return;
      const dismiss = () => { speech.hidden = true; button.setAttribute('aria-expanded', 'false'); };
      close.addEventListener('click', () => { dismiss(); button.focus({ preventScroll: true }); });
      speech.addEventListener('keydown', event => {
        if (event.key === 'Escape') { event.stopPropagation(); dismiss(); button.focus({ preventScroll: true }); }
      });
      book.addEventListener('cuentos:page-changed', dismiss);
      speech.querySelector<HTMLButtonElement>('[data-object-transfer]')?.addEventListener('click', () => {
        transfer(item);
        speech.querySelector<HTMLButtonElement>('[data-object-transfer]')?.focus({ preventScroll: true });
      });
      button.addEventListener('click', () => {
        if (options.current() !== item.giveOn) return;
        refresh();
        speech.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        close.focus({ preventScroll: true });
      });
    });
  }
  refresh();
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  window.addEventListener('cuentos:inventory-changed', refresh);
  book.addEventListener('cuentos:page-changed', refresh);
  return {
    definition: adventure,
    beforeNext() {
      if (options.current() !== adventure.fork.spread) return;
      const route = nextStoryRoute(adventure, state);
      if (state.route !== route) {
        state.route = route;
        state.furthestSpread = undefined;
        options.routeChanged();
        options.persist();
      }
    },
    restart() {
      state.route = undefined;
      state.givenItems = [];
      state.furthestSpread = undefined;
      state.pathSpreadIds = undefined;
      book.dispatchEvent(new CustomEvent('cuentos:page-changed'));
      refresh();
    },
  };
}
