// Totals come from the available catalog, never from saved counters.
export const progressKinds = ['places', 'locations', 'stories', 'missions', 'species', 'laws', 'games'];

export function completedLocations(locations, completed = {}) {
  return locations.filter(location => {
    const visited = Array.isArray(completed.places) && completed.places.includes(location.id);
    const requirements = Object.entries(location.requirements);
    return visited && requirements.some(([, ids]) => ids.length > 0)
      && requirements.every(([kind, ids]) => ids.every(id => Array.isArray(completed[kind]) && completed[kind].includes(id)));
  }).map(location => location.id);
}

export function compileWorldProgress(catalog, worldId, maps) {
  const stories = catalog.entities.filter(entity => entity.kind === 'cuento' && entity.world === worldId);
  const storyIds = new Set(stories.map(story => story.id));
  const species = catalog.entities.filter(entity => entity.kind === 'especie' && entity.status === 'aprobado'
    && entity.references.some(ref => ref.relation === 'mundo' && ref.id === worldId));
  const phenomena = catalog.entities.filter(entity => entity.kind === 'fenomeno' && entity.world === worldId && entity.status === 'aprobado');
  const games = catalog.entities.filter(entity => entity.kind === 'juego' && (entity.world === worldId || storyIds.has(entity.story)));
  const places = [...new Set(maps.flatMap(map => map.spots.map(spot => spot.place)))];
  const missionIds = story => (story.book.missions ?? []).map(mission => `${story.id}:${mission.id}`);
  const within = (placeId, ancestor) => {
    const seen = new Set();
    while (placeId && !seen.has(placeId)) {
      if (placeId === ancestor) return true;
      seen.add(placeId);
      placeId = catalog.get(placeId).parent;
    }
    return false;
  };
  const locations = places.map(id => {
    const localStoryIds = new Set(stories.filter(story => within(story.setting, id)).map(story => story.id));
    for (const map of maps) {
      const source = catalog.get(map.id);
      for (const point of source.points) if (within(point.place, id)) {
        for (const discovery of point.discoveredBy) if (storyIds.has(discovery.story)) localStoryIds.add(discovery.story);
      }
    }
    const localStories = stories.filter(story => localStoryIds.has(story.id));
    const localGames = games.filter(game => localStoryIds.has(game.story));
    return { id, title: catalog.get(id).title, links: [
      ...localStories.map(story => ({title:story.title,href:`/cuentos/${story.slug}/`})),
      ...localGames.map(game => ({title:game.title,href:`/cuentos/${catalog.get(game.story).slug}/#juego-${game.slug}`})),
    ], requirements: {
      stories: [...localStoryIds],
      missions: stories.filter(story => localStoryIds.has(story.id)).flatMap(missionIds),
      species: species.filter(entry => entry.sightings.some(sighting => localStoryIds.has(sighting.story))).map(entry => entry.id),
      laws: [],
      games: games.filter(game => localStoryIds.has(game.story)).map(game => game.id),
    } };
  });
  const manifest = {
    places, locations: locations.filter(location => Object.values(location.requirements).some(ids => ids.length)).map(location => location.id),
    stories: [...storyIds], missions: stories.flatMap(missionIds), species: species.map(entry => entry.id),
    laws: phenomena.map(entry => entry.id), games: games.map(game => game.id),
  };
  return { manifest, locations, stories: stories.map(story => ({ id: story.id, version: story.version })) };
}

export function worldProgress(manifest, completed = {}) {
  const categories = Object.fromEntries(progressKinds.map(kind => {
    const ids = [...new Set(manifest[kind] ?? [])];
    const found = new Set(Array.isArray(completed[kind]) ? completed[kind] : []);
    const count = ids.filter(id => found.has(id)).length;
    return [kind, { completed: count, total: ids.length, percent: ids.length ? Math.floor(count * 100 / ids.length) : 0 }];
  }));
  const total = Object.values(categories).reduce((sum, item) => sum + item.total, 0);
  const count = Object.values(categories).reduce((sum, item) => sum + item.completed, 0);
  return { categories, completed: count, total, percent: total ? Math.floor(count * 100 / total) : 0 };
}
