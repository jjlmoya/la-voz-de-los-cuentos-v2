import { parseMapRegistry } from './model.mjs';

export async function compileMapRegistry(catalog, rootId, resolveArtwork, { preview = false } = {}) {
  const root = catalog.get(rootId);
  const candidates = catalog.entities.filter(entity => entity.kind === 'mapa' && entity.world === root.world);
  const selected = candidates.map(map => {
    const art = map.artwork ?? (preview && map.id === rootId ? catalog.related(map.id).find(link => link.entity.kind === 'ilustracion' && link.entity.purpose === 'mapa')?.entity.id : undefined);
    return { map, art };
  }).filter(item => item.art && (preview || item.map.publication === 'publicar'));
  if (!selected.some(item => item.map.id === rootId)) return [];
  const available = new Set(selected.map(item => item.map.id));
  const maps = await Promise.all(selected.map(async ({map,art}) => {
    const image = await resolveArtwork(art);
    const spots = await Promise.all(map.points.filter(point => point.x !== undefined && point.y !== undefined).map(async point => {
      const place = catalog.get(point.place);
      const childMap = place.map;
      let target;
      if (childMap && childMap !== map.id && available.has(childMap)) target = {kind:'map',id:childMap};
      else {
        const sources = new Map();
        for (const source of point.discoveredBy) {
          if (!sources.has(source.story)) sources.set(source.story, source.scene);
        }
        const stories = await Promise.all([...sources].map(async ([storyId, sceneId]) => {
          const story = catalog.get(storyId);
          const scene = story.scenes.find(scene => scene.id === sceneId);
          const block = scene.blocks.find(block => block.kind !== 'sound');
          const spread = story.book.spreads.find(spread => spread.blocks.includes(block.id));
          const cover = story.hero ? await resolveArtwork(story.hero) : undefined;
          return {
            ...(story.title ? {title:story.title} : {}),
            ...(cover ? {image:{src:cover.src,alt:cover.alt}} : {}),
            href:`/cuentos/${story.slug}/${spread ? `?hoja=${spread.id}` : ''}`,
          };
        }));
        target = stories.length === 1 ? {kind:'story', ...stories[0]} : {kind:'stories', stories};
      }
      const icon = place.mapIcon ? await resolveArtwork(place.mapIcon) : undefined;
      const cutNorth = place.geography?.builtHemisphere === 'sur' && point.y === (map.equator ?? .5);
      return {id:point.place,place:point.place,...(cutNorth ? {cutNorth:true} : {}),...(icon ? {icon:{src:icon.src,alt:icon.alt}} : {}),label:point.label ?? place.title,position:[point.x,point.y],...(point.polygon ? {polygon:point.polygon} : {}),target};
    }));
    const fog = map.fog ? {src:(await resolveArtwork(map.fog.artwork)).src,opacity:map.fog.opacity,revealRadius:map.fog.revealRadius,feather:map.fog.feather} : undefined;
    return {id:map.id,title:map.title,artworkVersion:map.artworkVersion ?? catalog.get(art).version,image,spots,...(fog ? {fog} : {}),...(map.scope === map.world ? {equator:map.equator ?? .5} : {})};
  }));
  parseMapRegistry(maps);
  return maps;
}
