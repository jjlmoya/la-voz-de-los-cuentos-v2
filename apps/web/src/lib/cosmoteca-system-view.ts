import type { ImageMetadata } from 'astro';
import type { solarSystem as solarSystemConfig } from '../data/cosmoteca-system';
import type { CosmotecaResearch } from '../data/cosmoteca';

type AvailableWorld = {
  world: { slug: string; title: string };
  art: { image: ImageMetadata };
  research?: Pick<CosmotecaResearch, 'orbitScale'>;
};

export function createCosmotecaSystemView<T extends AvailableWorld>(
  solarSystem: typeof solarSystemConfig,
  available: T[],
) {
  const worldsBySlug = new Map(available.map(entry => [entry.world.slug, entry]));
  const planetBodies = solarSystem.planets.map(planet => ({
    planet,
    world: planet.worldSlug ? worldsBySlug.get(planet.worldSlug) : undefined,
  }));
  const previewWorlds = available.flatMap(entry => {
    const planet = solarSystem.planets.find(body => body.worldSlug === entry.world.slug);
    if (!planet) return [];
    const previewDiameter = planet.diameter * (planet.previewScale ?? solarSystem.previewScale);
    const mobileDiameter = planet.diameter * (planet.previewMobileScale ?? solarSystem.previewMobileScale);
    const previewResolution = planet.previewResolution ?? Math.max(
      solarSystem.previewResolutionMin,
      Math.min(solarSystem.previewResolutionMax, Math.round(planet.diameter * solarSystem.previewResolutionScale)),
    );
    return [{
      ...entry,
      previewResolution,
      previewStyle: `--preview-diameter:${previewDiameter}px;--preview-left:${-previewDiameter / 2}px;--preview-offset:${previewDiameter / 4}px;--preview-label-padding:${previewDiameter / 4 + 32}px;--preview-mobile-diameter:min(${mobileDiameter}px,calc(200vw - 288px))`,
    }];
  });

  return { planetBodies, previewWorlds };
}
