export function storyBlockText(block, state = {}) {
  return block.alternateText && state.givenItems?.includes(block.alternateText.itemGiven) ? block.alternateText.text : block.text;
}

export function graphStoryPath(spreads, adventure, state = {}, stopAtUnchosen = false) {
  const nodes = new Map(adventure.graph.nodes.map(node => [node.spread, node]));
  const pages = new Map(spreads.map(spread => [spread.id, spread]));
  const result = [];
  const seen = new Set();
  let id = adventure.graph.start;
  while (id && !seen.has(id)) {
    seen.add(id);
    const node = nodes.get(id);
    if (!node || !pages.has(id)) break;
    result.push(pages.get(id));
    if (node.choices) {
      const available = choice => !choice.item || state.givenItems?.includes(choice.item);
      const objectChoices = node.choices.every(choice => choice.id === node.defaultChoice || choice.item);
      const delivered = node.choices.find(choice => choice.item && available(choice));
      const selected = delivered ?? (!objectChoices ? node.choices.find(choice => choice.id === state.choices?.[id] && available(choice)) : undefined);
      if (!selected && stopAtUnchosen && !objectChoices) break;
      id = (selected ?? node.choices.find(choice => choice.id === node.defaultChoice && available(choice)))?.next;
    } else id = node.next;
  }
  return result;
}

export function validateGraphAdventure(story, requireKind) {
  const { adventure, spreads } = story.book;
  const fail = message => { throw new Error(`${story.id}: ${message}`); };
  const nodes = new Map(adventure.graph.nodes.map(node => [node.spread, node]));
  const pages = new Set(spreads.map(spread => spread.id));
  const items = new Map(adventure.items.map(item => [item.id, item]));
  if (nodes.size !== adventure.graph.nodes.length || nodes.size !== pages.size || [...nodes.keys()].some(id => !pages.has(id)) || spreads.some(page => page.route)) fail('nodos del grafo inválidos');
  if (!nodes.has(adventure.graph.start) || items.size !== adventure.items.length) fail('inicio u objetos inválidos');
  const endings = new Set(adventure.routes.map(route => route.ending));
  if (endings.size !== adventure.routes.length || new Set(adventure.routes.map(route => route.id)).size !== adventure.routes.length) fail('desenlaces duplicados');
  for (const node of nodes.values()) {
    if (node.choices) {
      if (node.next || new Set(node.choices.map(choice => choice.id)).size !== node.choices.length) fail('opciones duplicadas o transición ambigua');
      const fallback = node.choices.find(choice => choice.id === node.defaultChoice);
      if (!fallback || fallback.item) fail('cada decisión necesita una opción libre por defecto');
      for (const choice of node.choices) if (choice.item && (!items.has(choice.item) || items.get(choice.item).giveOn !== node.spread)) fail('objeto de decisión inválido');
    } else if (node.defaultChoice) fail('opción por defecto sin decisión');
    const targets = node.choices?.map(choice => choice.next) ?? (node.next ? [node.next] : []);
    if (targets.some(target => !nodes.has(target))) fail('destino inexistente');
    if (!targets.length !== endings.has(node.spread)) fail('cada terminal necesita un desenlace y cada desenlace debe ser terminal');
  }
  const visited = new Set();
  const visiting = new Set();
  function visit(id) {
    if (visiting.has(id)) fail('el grafo contiene un ciclo');
    if (visited.has(id)) return;
    visiting.add(id);
    const node = nodes.get(id);
    for (const next of node.choices?.map(choice => choice.next) ?? (node.next ? [node.next] : [])) visit(next);
    visiting.delete(id); visited.add(id);
  }
  visit(adventure.graph.start);
  if (visited.size !== nodes.size) fail('apertura inalcanzable');
  for (const item of adventure.items) {
    if (!nodes.has(item.foundOn) || !nodes.has(item.giveOn) || item.foundOn === item.giveOn || !story.cast.includes(item.recipient)) fail('hallazgo o entrega inválidos');
    requireKind(item.recipient, 'personaje', story.id);
    // Every path to the delivery must pass the finding first.
    const reached = new Set();
    function beforeFinding(id) {
      if (id === item.foundOn || reached.has(id)) return;
      if (id === item.giveOn) fail('la entrega puede preceder al hallazgo');
      reached.add(id);
      const node = nodes.get(id);
      for (const next of node.choices?.map(choice => choice.next) ?? (node.next ? [node.next] : [])) beforeFinding(next);
    }
    beforeFinding(adventure.graph.start);
  }
}

export function selectedStoryRoute(adventure, state = {}) {
  if (!adventure) return undefined;
  if (adventure.graph) return undefined;
  if (Array.isArray(state.givenItems) && state.givenItems.includes(adventure.fork.item)) return adventure.fork.whenGiven;
  return state.route === adventure.fork.otherwise ? adventure.fork.otherwise : undefined;
}

export function storyPath(spreads, adventure, state = {}) {
  if (adventure?.graph) return graphStoryPath(spreads, adventure, state);
  const route = selectedStoryRoute(adventure, state) ?? adventure?.fork.whenGiven;
  return spreads.filter(spread => !spread.route || spread.route === route);
}

export function nextStoryRoute(adventure, state = {}) {
  return selectedStoryRoute(adventure, state) ?? adventure.fork.otherwise;
}

export function initialStorySpread(spreads, adventure, state, requested, saved) {
  if (adventure?.graph) {
    const path = graphStoryPath(spreads, adventure, state, true);
    const target = requested ?? saved;
    if (!target) return adventure.graph.start;
    return path.some(page => page.id === target) ? target : path.at(-1)?.id ?? adventure.graph.start;
  }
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
  if (adventure.graph) return validateGraphAdventure(story, requireKind);
  const fail = message => { throw new Error(`${story.id}: ${message}`); };
  if (adventure.routes.length !== 2) fail('la aventura original necesita dos rutas');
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
