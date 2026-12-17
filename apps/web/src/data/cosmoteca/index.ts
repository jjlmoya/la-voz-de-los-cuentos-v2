import type { ImageMetadata } from 'astro';

type Research = {
  portrait: ImageMetadata;
  investigation: string | null;
  notes: { state: string; title: string; text: string }[];
};

type Atlas = Research & { map: ImageMetadata; slug: string; title: string };

const files = import.meta.glob<Research | Atlas>(['./*.ts', '!./index.ts'], { eager: true, import: 'default' });
export const cosmotecaWorlds: Record<string, Research> = Object.fromEntries(
  Object.entries(files).map(([path, world]) => [path.slice(2, -3), world]),
);
export const atlases = Object.values(files).filter((world): world is Atlas => 'map' in world);
