export function selectedStoryRoute(adventure, state = {}) {
  if (!adventure) return undefined;
  if (Array.isArray(state.givenItems) && state.givenItems.includes(adventure.fork.item)) return adventure.fork.whenGiven;
  return state.route === adventure.fork.otherwise ? adventure.fork.otherwise : undefined;
}

export function storyPath(spreads, adventure, state = {}) {
  const route = selectedStoryRoute(adventure, state) ?? adventure?.fork.whenGiven;
  return spreads.filter(spread => !spread.route || spread.route === route);
}

export function nextStoryRoute(adventure, state = {}) {
  return selectedStoryRoute(adventure, state) ?? adventure.fork.otherwise;
}

export function initialStorySpread(spreads, adventure, state, requested, saved) {
  const requestedTarget = spreads.find(spread => spread.id === requested);
  const savedTarget = spreads.find(spread => spread.id === saved);
  const returningFromOldDecisionUrl = adventure
    && requestedTarget?.id === adventure.fork.spread
    && savedTarget?.route
    && savedTarget.route === selectedStoryRoute(adventure, state);
  const target = returningFromOldDecisionUrl ? savedTarget : requestedTarget ?? savedTarget;
  if (!target) return spreads[0].id;
  if (!adventure || !target.route) return target.id;
  return target.route === selectedStoryRoute(adventure, state) ? target.id : adventure.fork.spread;
}

export function validateStoryAdventure(story, requireKind) {
  const { adventure, spreads } = story.book;
  if (!adventure) {
    if (spreads.some(spread => spread.route)) throw new Error(`${story.id}: ruta sin aventura`);
    return;
  }
  const fail = message => { throw new Error(`${story.id}: ${message}`); };
  const routes = new Set(adventure.routes.map(route => route.id));
  const itemIds = new Set(adventure.items.map(item => item.id));
  if (routes.size !== adventure.routes.length || itemIds.size !== adventure.items.length) fail('rutas u objetos duplicados');
  if (!routes.has(adventure.fork.whenGiven) || !routes.has(adventure.fork.otherwise) || adventure.fork.whenGiven === adventure.fork.otherwise) fail('ramificación inválida');
  const gate = spreads.findIndex(spread => spread.id === adventure.fork.spread);
  if (gate < 0 || spreads[gate].route) fail('punto de decisión inexistente');
  if (!itemIds.has(adventure.fork.item)) fail('objeto de la decisión inexistente');
  for (const item of adventure.items) {
    const found = spreads.findIndex(spread => spread.id === item.foundOn);
    if (found < 0 || found >= gate || spreads[found].route) fail('el objeto debe encontrarse antes de la decisión');
    if (item.giveOn !== adventure.fork.spread || !story.cast.includes(item.recipient)) fail('entrega de objeto inválida');
    requireKind(item.recipient, 'personaje', story.id);
  }
  for (const spread of spreads) {
    if (spread.route && !routes.has(spread.route)) fail('ruta desconocida');
    if (spreads.indexOf(spread) > gate && !spread.route) fail('las páginas posteriores a la decisión necesitan una ruta');
    if (spreads.indexOf(spread) <= gate && spread.route) fail('una ruta no puede empezar antes de la decisión');
  }
  for (const route of adventure.routes) {
    const pages = spreads.filter(spread => spread.route === route.id);
    if (!pages.length || pages.at(-1).id !== route.ending) fail('cada ruta necesita su propio desenlace');
  }
}
