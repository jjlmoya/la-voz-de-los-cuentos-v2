import { collectInventoryItem, markInventoryItem, readerInventory } from '../lib/reader-inventory';
import { nextStoryRoute } from '@cuentos/content/adventure';
import { canTransferItem } from '../lib/item-custody';

export type AdventureState = { route?: string; givenItems?: string[]; choices?: Record<string, string>; pathSpreadIds?: string[]; furthestSpread?: number };
export type StoryAdventure = {
  items: { id: string; title: string; description: string; image: string; foundOn: string; giveOn: string; recipient: string; recipientName: string; request: { message: string; received: string } }[];
  graph?: { start: string; nodes: { spread: string; next?: string; defaultChoice?: string; choices?: { id: string; label: string; next: string; item?: string }[] }[] };
  fork?: { spread: string; item: string; whenGiven: string; otherwise: string };
  routes: { id: string; ending: string; resolution: string }[];
};

export function bindStoryAdventure(book: HTMLElement, state: AdventureState, options: {
  current: () => string;
  persist: () => void;
  routeChanged: () => void;
  advance: () => void;
  itemTransferred: (itemId: string, delivered: boolean) => void;
  message: (text: string) => void;
}) {
  const adventure: StoryAdventure | undefined = book.dataset.adventure ? JSON.parse(book.dataset.adventure) : undefined;
  if (!adventure) return undefined;
  const storyId = book.dataset.storyId!;
  const wasGiven = (id: string) => Array.isArray(state.givenItems) && state.givenItems.includes(id);
  const inventoryItem = (item: StoryAdventure['items'][number]) => ({ id: item.id, title: item.title, description: item.description, image: item.image, world: book.dataset.worldTitle ?? '', sourceTitle: book.dataset.storyTitle, sourceHref: location.pathname + '?hoja=' + encodeURIComponent(item.foundOn) });
  const freeNodes = adventure.graph?.nodes.filter(node => node.choices?.every(choice => !choice.item)) ?? [];
  function choose(spread: string, id: string) {
    const node = freeNodes.find(node => node.spread === spread);
    if (options.current() !== spread || !node?.choices?.some(choice => choice.id === id)) return;
    if (state.choices?.[spread] !== id) {
      const descendants = new Set<string>();
      const nodes = new Map(adventure!.graph!.nodes.map(node => [node.spread, node]));
      function visit(target: string) {
        if (descendants.has(target)) return;
        descendants.add(target);
        const next = nodes.get(target);
        for (const child of next?.choices?.map(choice => choice.next) ?? (next?.next ? [next.next] : [])) visit(child);
      }
      for (const choice of node.choices) visit(choice.next);
      state.choices = Object.fromEntries(Object.entries(state.choices ?? {}).filter(([key]) => !descendants.has(key)));
      state.choices[spread] = id;
      state.furthestSpread = undefined;
      options.routeChanged();
      options.persist();
      refresh();
    }
  }
  for (const button of book.querySelectorAll<HTMLButtonElement>('[data-story-choice]')) {
    button.addEventListener('click', () => {
      choose(button.dataset.choiceSpread!, button.dataset.storyChoice!);
      options.advance();
    });
  }
  function transfer(item: StoryAdventure['items'][number]) {
    if (options.current() !== item.giveOn) return;
    const takingBack = wasGiven(item.id);
    if (!canTransferItem(readerInventory().list().find(entry => entry.id === item.id), storyId, takingBack)) return;
    if (takingBack) {
      if (!markInventoryItem(item.id, 'held')) return;
      state.givenItems = state.givenItems!.filter(id => id !== item.id);
      if (adventure!.fork) state.route = adventure!.fork.otherwise;
    } else {
      if (!markInventoryItem(item.id, 'delivered', storyId)) return;
      state.givenItems = [...new Set([...(Array.isArray(state.givenItems) ? state.givenItems : []), item.id])];
      if (adventure!.fork) state.route = adventure!.fork.whenGiven;
    }
    options.itemTransferred(item.id, !takingBack);
    state.furthestSpread = undefined;
    options.routeChanged();
    options.persist();
    refresh();
    options.message(takingBack ? `${item.title} vuelve a tu mochila.` : `Has entregado ${item.title} a ${item.recipientName}.`);
  }
  function refresh() {
    for (const button of book.querySelectorAll<HTMLButtonElement>('[data-story-choice]')) {
      button.setAttribute('aria-pressed', String(state.choices?.[button.dataset.choiceSpread!] === button.dataset.storyChoice));
    }
    for (const alternative of book.querySelectorAll<HTMLElement>('[data-block-alternative]')) {
      const active = wasGiven(alternative.dataset.blockAlternative!);
      alternative.hidden = !active;
      const base = alternative.parentElement?.querySelector<HTMLElement>('[data-block-base]');
      if (base) base.hidden = active;
    }
    const inventory = readerInventory().list();
    const owned = new Set(inventory.map(item => item.id));
    for (const item of adventure!.items) {
      book.querySelectorAll<HTMLElement>('[data-story-object]').forEach(target => {
        if (target.dataset.storyObject === item.id) target.hidden = wasGiven(item.id) || owned.has(item.id);
      });
      book.querySelectorAll<HTMLButtonElement>('[data-story-request]').forEach(button => {
        if (button.dataset.storyRequest !== item.id) return;
        button.hidden = false;
        button.dataset.objectState = wasGiven(item.id) ? 'given' : item.highlight && owned.has(item.id) ? 'held' : 'missing';
        button.setAttribute('aria-label', wasGiven(item.id) ? `${item.title}, con ${item.recipientName}` : owned.has(item.id) ? 'Examinar ' + item.title : 'Examinar la silueta: ' + item.title);
      });
      const currentItem = inventory.find(entry => entry.id === item.id);
      const canAct = canTransferItem(currentItem, storyId, wasGiven(item.id));
      book.querySelectorAll<HTMLButtonElement>('[data-object-transfer]').forEach(button => {
        if (button.dataset.objectTransfer !== item.id) return;
        button.hidden = !canAct;
        button.textContent = wasGiven(item.id) ? `Recuperar ${item.title}` : `Dar a ${item.recipientName}`;
      });
      const speech = [...book.querySelectorAll<HTMLElement>('[data-object-speech]')].find(element => element.dataset.objectSpeech === item.id);
      const message = speech?.querySelector<HTMLElement>('[data-object-message]');
      if (message) message.textContent = wasGiven(item.id) ? item.request.received : currentItem?.state === 'delivered' ? 'Este objeto está prestado en otro cuento. Puedes recuperarlo allí.' : owned.has(item.id) ? 'Lo llevas en tu mochila. ¿Quieres entregarlo?' : item.request.message;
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
      const speech = [...book.querySelectorAll<HTMLElement>('[data-object-speech]')].find(element => element.dataset.objectSpeech === item.id);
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
        button.focus({ preventScroll: true });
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
      if (adventure.graph) {
        const node = freeNodes.find(node => node.spread === options.current());
        if (node?.defaultChoice && !state.choices?.[node.spread]) choose(node.spread, node.defaultChoice);
        return;
      }
      if (options.current() !== adventure.fork!.spread) return;
      const route = nextStoryRoute(adventure, state);
      if (state.route !== route) {
        state.route = route;
        state.furthestSpread = undefined;
        options.routeChanged();
        options.persist();
      }
    },
    restart() {
      for (const item of adventure.items) {
        const currentItem = readerInventory().list().find(entry => entry.id === item.id);
        if (wasGiven(item.id) && canTransferItem(currentItem, storyId, true)) markInventoryItem(item.id, 'held');
      }
      state.route = undefined;
      state.choices = undefined;
      state.givenItems = [];
      state.furthestSpread = undefined;
      state.pathSpreadIds = undefined;
      book.dispatchEvent(new CustomEvent('cuentos:page-changed'));
      refresh();
    },
  };
}
