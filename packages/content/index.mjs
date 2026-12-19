import { readFile, readdir, access } from 'node:fs/promises';

import { fileURLToPath } from 'node:url';

import { resolve, relative, isAbsolute, sep } from 'node:path';

import { entitySchema } from './schema.mjs';
import { validatePhenomenon } from './cosmoteca.mjs';
import { validateWorldConnections } from './connections.mjs';
import { validateStoryAdventure, storyPath } from './adventure.mjs';

export const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));

async function jsonFiles(directory) {

  const entries = await readdir(directory, { withFileTypes: true });

  const nested = await Promise.all(entries.map(entry => {

    const path = resolve(directory, entry.name);

    return entry.isDirectory() ? jsonFiles(path) : entry.name.endsWith('.json') ? [path] : [];

  }));

  return nested.flat();

}

export function createCatalog(input) {

  const entities = input.map(entity => entitySchema.parse(entity));

  const byId = new Map();

  const backlinks = new Map();

  for (const entity of entities) {

    if (byId.has(entity.id)) throw new Error(`Identificador duplicado: ${entity.id}`);

    byId.set(entity.id, entity);

    backlinks.set(entity.id, []);

  }

  const requireKind = (id, kind, source) => {

    const target = byId.get(id);

    if (!target || target.kind !== kind) throw new Error(`${source}: referencia ${id} debe ser ${kind}`);

  };

  const slugs = new Set();

  const portraitSlugs = new Set();
  const publicSlugs = new Set();
  const speciesSlugs = new Set();

  for (const entity of entities) {

    if (entity.slug && entity.kind !== 'especie') {
      const routeKey = `${entity.kind}:${entity.slug}`;
      if (publicSlugs.has(routeKey)) throw new Error(`Ruta duplicada: ${routeKey}`);
      publicSlugs.add(routeKey);
    }
    for (const reference of entity.references) {

      if (!byId.has(reference.id)) throw new Error(`${entity.id}: referencia inexistente ${reference.id}`);

      backlinks.get(reference.id).push({ entity, relation: reference.relation });

    }

    if (entity.kind === 'cuento') {
      for (const reference of entity.references.filter(item => item.relation === 'cancion')) {
        requireKind(reference.id, 'musica', entity.id);
        const song = byId.get(reference.id);
        if (!song.references.some(item => item.relation === 'cuento' && item.id === entity.id)) {
          throw new Error(`${entity.id}: la canción ${song.id} debe referenciar este cuento`);
        }
      }
    }

    if (entity.kind === 'musica' && entity.format !== 'banda-sonora') {
      const storyReferences = entity.references.filter(item => item.relation === 'cuento');
      if (storyReferences.length !== 1) throw new Error(`${entity.id}: una canción debe pertenecer a un cuento`);
      const story = byId.get(storyReferences[0].id);
      requireKind(story.id, 'cuento', entity.id);
      if (!story.references.some(item => item.relation === 'cancion' && item.id === entity.id)) {
        throw new Error(`${entity.id}: el cuento debe incluir la canción en su lista`);
      }

      const videoReferences = entity.references.filter(item => item.relation === 'videoclip');
      if (videoReferences.length !== 1) throw new Error(`${entity.id}: la canción necesita un videoclip asociado`);
      requireKind(videoReferences[0].id, 'video', entity.id);
      const video = byId.get(videoReferences[0].id);
      if (!video.references.some(item => item.relation === 'musica' && item.id === entity.id)
        || !video.references.some(item => item.relation === 'cuento' && item.id === story.id)) {
        throw new Error(`${video.id}: el videoclip debe enlazar su canción y su cuento`);
      }
    }

    if (entity.kind === 'video' && entity.format === 'videoclip-musical-youtube') {
      const song = entity.references.find(item => item.relation === 'musica');
      const story = entity.references.find(item => item.relation === 'cuento');
      if (!song || !story) throw new Error(`${entity.id}: el videoclip necesita canción y cuento`);
      requireKind(song.id, 'musica', entity.id);
      requireKind(story.id, 'cuento', entity.id);
    }

    if (entity.kind === 'juego') {
      requireKind(entity.poster, 'ilustracion', entity.id);
      if (entity.story) requireKind(entity.story, 'cuento', entity.id);
      if (entity.world) requireKind(entity.world, 'mundo', entity.id);
      for (const id of [entity.story, entity.world, entity.poster].filter(Boolean)) {
        if (!entity.references.some(reference => reference.id === id)) throw new Error(`${entity.id}: falta referencia cruzada a ${id}`);
      }
      const sagaId = entity.references.find(reference => reference.relation === 'saga')?.id;
      if (entity.story) {
        const story = byId.get(entity.story);
        if (!story.references.some(reference => reference.relation === 'saga' && reference.id === sagaId)) throw new Error(`${entity.id}: cuento de otra saga`);
      }
      if (entity.world) {
        const world = byId.get(entity.world);
        if (!world.references.some(reference => reference.relation === 'saga' && reference.id === sagaId)) throw new Error(`${entity.id}: mundo de otra saga`);
      }
    }

    if (entity.kind === 'ilustracion') {
      for (const layer of entity.layers ?? []) {
        if (layer.type !== 'onomatopoeia' || !layer.artwork) continue;
        requireKind(layer.artwork, 'ilustracion', entity.id);
        if (!entity.references.some(reference => reference.relation === 'efecto-visual' && reference.id === layer.artwork)) {
          throw new Error(`${entity.id}: falta referencia cruzada al efecto ${layer.artwork}`);
        }
      }
    }

    if (entity.kind === 'especie') {
      const worlds = entity.references.filter(reference => reference.relation === 'mundo');
      if (worlds.length !== 1) throw new Error(`${entity.id}: a species requires one world`);
      const worldId = worlds[0].id;
      requireKind(worldId, 'mundo', entity.id);

      const routeKey = `${worldId}:${entity.slug}`;
      if (speciesSlugs.has(routeKey)) throw new Error(`${entity.id}: duplicate species slug in world`);
      speciesSlugs.add(routeKey);

      for (const reference of entity.references) {
        if (reference.relation !== 'lugar' && reference.relation !== 'cuento') continue;
        requireKind(reference.id, reference.relation, entity.id);
        if (byId.get(reference.id).world !== worldId) {
          throw new Error(`${entity.id}: reference ${reference.id} belongs to another world`);
        }
      }

      for (const sighting of entity.sightings) {
        const linked = entity.references.some(ref => ref.relation === 'cuento' && ref.id === sighting.story);
        const story = byId.get(sighting.story);
        if (!linked || !story?.book?.spreads.some(spread => spread.blocks.includes(sighting.block))) {
          throw new Error(`${entity.id}: sighting must point to a block in a linked story`);
        }
        if (sighting.target) {
          const { x, y, width, height } = sighting.target;
          if (x < width / 2 || x > 1 - width / 2 || y < height / 2 || y > 1 - height / 2) {
            throw new Error(`${entity.id}: discovery target must fit within its illustration`);
          }
        }
      }
    }

    if (entity.kind !== 'saga' && entity.kind !== 'especie') {

      const parents = entity.references.filter(reference => reference.relation === 'saga');

      const sharedWorld = entity.kind === 'mundo';

      const worldPlace = entity.kind === 'lugar' && entity.id.startsWith(`${entity.world?.split(':')[0]}:`);
      const standalone = parents.length === 0 && (sharedWorld || worldPlace || entity.kind === 'mapa' || (entity.kind === 'ilustracion' && entity.purpose === 'mapa'));
      if (!standalone && !sharedWorld && parents.length !== 1) {
        throw new Error(`${entity.id}: ${sharedWorld ? 'debe estar vinculado a una saga' : 'debe pertenecer a una saga'}`);
      }

      const parentIds = new Set();
      for (const parent of parents) {
        requireKind(parent.id, 'saga', entity.id);
        if (parentIds.has(parent.id)) throw new Error(`${entity.id}: duplicate saga link ${parent.id}`);
        parentIds.add(parent.id);
      }

      const belongsToNamespace = parents.some(parent => entity.id.startsWith(`${parent.id.split(':')[0]}:`));

      if (!standalone && !sharedWorld && !belongsToNamespace) throw new Error(`${entity.id}: saga incorrecta`);

      if (sharedWorld) {
        for (const parent of parents) {
          if (byId.get(parent.id).presentation.world !== entity.id) {
            throw new Error(`${entity.id}: saga ${parent.id} does not present this world`);
          }
        }
      }

    }

    if (entity.kind === 'saga') {

      requireKind(entity.presentation.hero, 'ilustracion', entity.id);

      requireKind(entity.presentation.world, 'mundo', entity.id);

      const world = byId.get(entity.presentation.world);

      if (!world.references.some(ref => ref.relation === 'saga' && ref.id === entity.id)) throw new Error(`${entity.id}: mundo de otra saga`);
      if (!entity.references.some(ref => ref.id === world.id) || !entity.references.some(ref => ref.id === entity.presentation.hero)) throw new Error(`${entity.id}: faltan referencias de presentación`);
      if (!world.slug || !world.map) throw new Error(`${entity.id}: el mundo necesita slug y mapa`);

      requireKind(world.map, 'mapa', entity.id);

      if (byId.get(world.map).world !== world.id) throw new Error(`${entity.id}: mapa de otro mundo`);

      if (!entities.some(item => item.kind === 'cuento' && item.references.some(ref => ref.relation === 'saga' && ref.id === entity.id))) throw new Error(`${entity.id}: necesita un cuento para publicar`);

    }

    if (entity.kind === 'lugar') {
      requireKind(entity.world, 'mundo', entity.id);
      if (entity.parent) requireKind(entity.parent, 'lugar', entity.id);
      if (entity.map) {
        requireKind(entity.map, 'mapa', entity.id);
        const map = byId.get(entity.map);
        if (map.scope !== entity.id || map.world !== entity.world) throw new Error(`${entity.id}: mapa interior de otro lugar`);
        if (!entity.references.some(ref => ref.id === entity.map)) throw new Error(`${entity.id}: falta referencia al mapa interior`);
      }
      if (entity.mapIcon) {
        requireKind(entity.mapIcon, 'ilustracion', entity.id);
        const icon = byId.get(entity.mapIcon);
        if (!icon.references.some(ref => ref.relation === 'lugar' && ref.id === entity.id)) throw new Error(`${entity.id}: icono de otro lugar`);
        if (!entity.references.some(ref => ref.id === entity.mapIcon)) throw new Error(`${entity.id}: falta referencia al icono del mapa`);
      }
      const visited = new Set([entity.id]);
      let parent = entity.parent;
      while (parent) {
        if (visited.has(parent)) throw new Error(`${entity.id}: jerarquía circular de lugares`);
        visited.add(parent);
        const ancestor = byId.get(parent);
        if (!ancestor || ancestor.world !== entity.world) throw new Error(`${entity.id}: lugar padre de otro mundo`);
        parent = ancestor.parent;
      }
    }
    if (entity.kind === 'mapa') {

      requireKind(entity.world, 'mundo', entity.id);

      const scope = byId.get(entity.scope);
      if (!scope || !['mundo', 'lugar'].includes(scope.kind) || (scope.kind === 'lugar' && scope.world !== entity.world) || (scope.kind === 'mundo' && scope.id !== entity.world)) throw new Error(`${entity.id}: ámbito incorrecto`);
      if (entity.fog) {
        requireKind(entity.fog.artwork, 'ilustracion', entity.id);
        if (!entity.references.some(ref => ref.id === entity.fog.artwork)) throw new Error(`${entity.id}: falta referencia a la niebla`);
      }
      if (entity.artwork) {
        requireKind(entity.artwork, 'ilustracion', entity.id);
        const art = byId.get(entity.artwork);
        if (!art.references.some(ref => ref.relation === 'mapa' && ref.id === entity.id)) throw new Error(`${entity.id}: ilustración de otro mapa`);
        if (!entity.references.some(ref => ref.id === entity.artwork)) throw new Error(`${entity.id}: falta referencia al arte`);
      }
      if (entity.publication === 'publicar' && (!entity.artwork || !entity.artworkVersion || entity.points.some(point => point.x === undefined || point.y === undefined))) throw new Error(`${entity.id}: faltan arte, versión o coordenadas para publicar`);
      const pointIds = new Set();

      for (const point of entity.points) {

        requireKind(point.place, 'lugar', entity.id);

        const place = byId.get(point.place);
        if (!place.slug || !place.readerDescription) throw new Error(`${entity.id}: el lugar necesita slug y descripción pública`);
        if (!place.references.some(ref => ref.relation === 'mundo' && ref.id === entity.world)) throw new Error(`${entity.id}: lugar de otro mundo`);
        if (pointIds.has(point.place)) throw new Error(`${entity.id}: lugar repetido en el mapa`);

        pointIds.add(point.place);
        for (const discovery of point.discoveredBy) {
          requireKind(discovery.story, 'cuento', entity.id);
          const story = byId.get(discovery.story);
          const scene = story.scenes.find(scene => scene.id === discovery.scene);
          if (story.world !== entity.world || !scene) throw new Error(`${entity.id}: descubrimiento sin cuento y escena de este mundo`);
          const matches = scene.places?.some(id => {
            let location = byId.get(id);
            while (location) {
              if (location.id === point.place) return true;
              location = location.parent ? byId.get(location.parent) : null;
            }
            return false;
          });
          if (!matches) throw new Error(`${entity.id}: la escena no recorre este lugar`);
        }

        if (!entity.references.some(ref => ref.id === point.place)) throw new Error(`${entity.id}: lugar sin referencia cruzada`);

      }

    }

    if (entity.kind === 'personaje') {

      if (portraitSlugs.has(entity.slug)) throw new Error(`Ruta de personaje duplicada: ${entity.slug}`);

      portraitSlugs.add(entity.slug);

      for (const illustrationId of [entity.portrait, entity.facePortrait]) {
        requireKind(illustrationId, 'ilustracion', entity.id);
        const portrait = byId.get(illustrationId);
        const subjects = portrait.references.filter(reference => reference.relation === 'personaje');
        if (subjects.length !== 1 || subjects[0].id !== entity.id) throw new Error(`${entity.id}: el retrato debe ser individual`);
      }
      if (entity.lifeAlbum) {
        const ids = new Set();
        const images = new Set();
        let previousAge = -1;
        for (const stage of entity.lifeAlbum.stages) {
          if (ids.has(stage.id) || images.has(stage.illustration)) throw new Error(`${entity.id}: etapas o imágenes repetidas en el álbum`);
          if (stage.age !== undefined && stage.age <= previousAge) throw new Error(`${entity.id}: las etapas con edad numérica deben avanzar en edad`);
          ids.add(stage.id); images.add(stage.illustration);
          if (stage.age !== undefined) previousAge = stage.age;
          requireKind(stage.illustration, 'ilustracion', entity.id);
          const art = byId.get(stage.illustration);
          const subjects = art.references.filter(ref=>ref.relation==='personaje');
          if (subjects.length!==1 || subjects[0].id!==entity.id) throw new Error(`${entity.id}: etapa de otro personaje`);
          if (!entity.references.some(ref=>ref.id===stage.illustration)) throw new Error(`${entity.id}: etapa sin referencia cruzada`);
        }
      }

    }

    if (entity.kind !== 'cuento') continue;

    if (slugs.has(entity.slug)) throw new Error(`Ruta de cuento duplicada: ${entity.slug}`);

    slugs.add(entity.slug);

    requireKind(entity.setting, 'lugar', entity.id);
    requireKind(entity.world, 'mundo', entity.id);
    if (byId.get(entity.setting).world !== entity.world) throw new Error(`${entity.id}: el escenario pertenece a otro mundo`);

    const storySagaId = entity.references.find(reference => reference.relation === 'saga').id;
    if (!byId.get(entity.world).references.some(reference => reference.relation === 'saga' && reference.id === storySagaId)) {
      throw new Error(`${entity.id}: story saga is not linked to its world`);
    }

    requireKind(entity.hero, 'ilustracion', entity.id);

    const linkedIds = new Set(entity.references.map(reference => reference.id));

    for (const id of [...entity.cast, entity.setting, entity.hero]) {

      if (!linkedIds.has(id)) throw new Error(`${entity.id}: falta referencia cruzada a ${id}`);

    }

    for (const id of entity.cast) requireKind(id, 'personaje', entity.id);

    const scenes = new Set();

    const blocks = new Set();

    for (const scene of entity.scenes) {

      if (scenes.has(scene.id)) throw new Error(`${entity.id}: escena duplicada ${scene.id}`);

      scenes.add(scene.id);

      for (const block of scene.blocks) {

        if (blocks.has(block.id)) throw new Error(`${entity.id}: bloque duplicado ${block.id}`);

        blocks.add(block.id);

        if (block.alternateText && !entity.book.adventure?.items.some(item => item.id === block.alternateText.itemGiven)) {
          throw new Error(`${entity.id}: variante de texto con objeto inexistente ${block.alternateText.itemGiven}`);
        }

        if (block.kind === 'dialogue' && !entity.cast.includes(block.speaker)) {

          throw new Error(`${entity.id}: voz fuera del reparto ${block.speaker}`);

        }

      }

    }

    const spoken = entity.scenes.flatMap(scene => scene.blocks).filter(block => block.kind !== 'sound').map(block => block.id);

    const printed = entity.book.spreads.flatMap(spread => spread.blocks);

    if (JSON.stringify(spoken) !== JSON.stringify(printed)) throw new Error(`${entity.id}: las páginas deben conservar todo el texto una sola vez y en orden`);

    const spreadIds = new Set();
    validateStoryAdventure(entity, requireKind);

    const artworkIds = new Set();

    for (const spread of entity.book.spreads) {

      if (spreadIds.has(spread.id)) throw new Error(`${entity.id}: apertura duplicada`);

      if (artworkIds.has(spread.illustration)) throw new Error(`${entity.id}: cada apertura necesita una ilustración propia`);

      spreadIds.add(spread.id);

      artworkIds.add(spread.illustration);

      requireKind(spread.illustration, 'ilustracion', entity.id);

      if (!linkedIds.has(spread.illustration)) throw new Error(`${entity.id}: ilustración sin referencia cruzada`);

      const art = byId.get(spread.illustration);

      if (JSON.stringify(art.usedByBlocks) !== JSON.stringify(spread.blocks)) throw new Error(`${entity.id}: texto e ilustración desincronizados en ${spread.id}`);

    }

  }

  for (const entity of entities.filter(entity => entity.kind === 'fenomeno')) validatePhenomenon(entity, id => byId.get(id));
  for (const world of entities.filter(entity => entity.kind === 'mundo')) validateWorldConnections(world, id => byId.get(id));

  return {

    entities, byId, backlinks,

    stories: entities.filter(entity => entity.kind === 'cuento').sort((a, b) => a.order - b.order),

    get(id) {

      const entity = byId.get(id);

      if (!entity) throw new Error(`Entidad desconocida: ${id}`);

      return entity;

    },

    related(id) { return backlinks.get(id) ?? []; },

  };

}

export async function readCatalog(root = repositoryRoot) {

  const files = await jsonFiles(resolve(root, 'metadata'));

  const entities = await Promise.all(files.map(async file => {

    try { return JSON.parse(await readFile(file, 'utf8')); }

    catch (error) { throw new Error(`${relative(root, file)}: ${error.message}`); }

  }));

  const catalog = createCatalog(entities);

  const imageFiles = new Map();

  for (const entity of catalog.entities) {

    if (!entity.file) continue;

    const path = resolve(root, entity.file);

    const localPath = relative(root, path);

    if (isAbsolute(localPath) || localPath === '..' || localPath.startsWith(`..${sep}`)) {

      throw new Error(`${entity.id}: archivo fuera del repositorio`);

    }

    try { await access(path); }

    catch { throw new Error(`${entity.id}: falta el archivo ${entity.file}`); }

    if (entity.kind === 'ilustracion' || entity.kind === 'especie') {

      if (imageFiles.has(entity.file)) throw new Error(`${entity.id}: comparte el archivo con ${imageFiles.get(entity.file)}`);

      imageFiles.set(entity.file, entity.id);

      const bytes = await readFile(path);

      if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {

        throw new Error(`${entity.id}: la ilustración debe ser un WebP real (${entity.file})`);

      }

    }

  }

  return catalog;

}

export function readingMinutes(story, wordsPerMinute = 160) {

  if (story.book.adventure) {
    const spreads = paginateStory(story);
    const adventure = story.book.adventure;
    if (adventure.graph) {
      const nodes = new Map(adventure.graph.nodes.map(node => [node.spread, node]));
      const counts = new Map(spreads.map(spread => [spread.id, spread.blocks.reduce((total, block) => total + Math.max(block.text.split(/\s+/).length, block.alternateText?.text.split(/\s+/).length ?? 0), 0)]));
      const memo = new Map();
      function longest(id) {
        if (memo.has(id)) return memo.get(id);
        const node = nodes.get(id);
        const targets = node.choices?.map(choice => choice.next) ?? (node.next ? [node.next] : []);
        const count = counts.get(id) + Math.max(0, ...targets.map(longest));
        memo.set(id, count);
        return count;
      }
      return Math.max(1, Math.ceil(longest(adventure.graph.start) / wordsPerMinute));
    }
    const words = adventure.routes.map(route => {
      const state = route.id === adventure.fork.whenGiven ? { givenItems: [adventure.fork.item] } : { route: route.id };
      return storyPath(spreads, adventure, state).flatMap(spread => spread.blocks).map(block => block.text).join(' ').split(/\s+/).length;
    });
    return Math.max(1, Math.ceil(Math.max(...words) / wordsPerMinute));
  }

  const words = story.scenes.flatMap(scene => scene.blocks)

    .filter(block => block.kind !== 'sound').map(block => block.text).join(' ').split(/\s+/).length;

  return Math.max(1, Math.ceil(words / wordsPerMinute));

}

export function paginateStory(story) {

  const blocks = new Map(story.scenes.flatMap(scene => scene.blocks).map(block => [block.id, block]));

  return story.book.spreads.map(spread => ({ ...spread, blocks: spread.blocks.map(id => blocks.get(id)) }));

}
