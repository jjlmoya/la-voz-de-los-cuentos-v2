// Optional map rewards never gate a story or the origin of another reward.
export function compileGates(rules, stories, maps) {
  const targets = new Set();
  return rules.map(rule => {
    const {map,place,requires} = rule;
    const target = maps.find(entry => entry.id === map)?.spots.find(spot => spot.place === place);
    if (!target || target.target?.kind === 'story' || target.target?.kind === 'stories' || targets.has(place) || !requires.length)
      throw new Error('Destino opcional inválido: ' + place);
    targets.add(place);
    const needs = requires.map(({story,item,route,consume = false}) => {
      const source = stories.find(entry => entry.id === story);
      const adventure = source?.book.adventure;
      if (!adventure || (!!item === !!route) || (consume && !item)) throw new Error('Origen inválido: ' + story);
      if (item && !adventure.items.some(entry => entry.id === item)) throw new Error('Objeto desconocido: ' + item);
      if (route && !adventure.routes.some(entry => entry.id === route)) throw new Error('Ruta desconocida: ' + route);
      if (source.setting === place || source.locations?.includes(place)) throw new Error('Pista inaccesible: ' + place);
      return {story,item,route,consume,key:'cuentos:libro:' + story + ':' + source.version};
    });
    if (new Set(needs.map(need => need.item ?? need.story + ':' + need.route)).size !== needs.length)
      throw new Error('Pieza repetida');
    return {map,place,needs};
  });
}

export function gateState(gate, inventory, read, opened = []) {
  if (opened.includes(gate.place)) return {available:true,consume:[]};
  const available = gate.needs.every(need => {
    if (need.item) return inventory.some(item => item.id === need.item && item.state !== 'delivered');
    const saved = read(need.key);
    return saved?.route === need.route || saved?.routesSeen?.includes(need.route);
  });
  return {available,consume:available ? gate.needs.filter(need => need.consume).map(need => need.item) : []};
}
