import type { ImageMetadata } from 'astro';

type Research = {
  orbitScale?: number;
  about?: { title: string; text: string }[];
  laws?: { title: string; text: string; cue: string }[];
  portrait: ImageMetadata;
  investigation: string | null;
  notes: { state: string; title: string; text: string }[];
};

const files = import.meta.glob<Research>(['./*.ts', '!./index.ts'], { eager: true, import: 'default' });
export const cosmotecaWorlds: Record<string, Research> = Object.fromEntries(
  Object.entries(files).map(([path, world]) => [path.slice(2, -3), world]),
);
