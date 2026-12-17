import type { ImageMetadata } from 'astro';

type Law = {
  title: string;
  byline: string;
  fieldTitle: string;
  illustration: ImageMetadata;
  alt: string;
  observation: string;
  scienceTitle: string;
  forceIllustration: ImageMetadata;
  forceAlt: string;
  forceCaption: string;
  explanation: string;
  formulaLabel: string;
  formulaAria: string;
  formula: string;
  terms: { symbol: string; unit: string; meaning: string }[];
  variableStory: string;
  experimentTitle: string;
  failureIllustration: ImageMetadata;
  failureAlt: string;
  failureCaption: string;
  failureTitle: string;
  failureText: string;
  experimentIllustration: ImageMetadata;
  experimentAlt: string;
  experimentCaption: string;
  experimentIntro: string;
  experimentSteps: string[];
  experimentResult: string;
  balanceTitle: string;
  balanceIllustration: ImageMetadata;
  balanceAlt: string;
  balanceCaption: string;
  balanceIntro: string;
  balanceSteps: string[];
  calculationTitle: string;
  calculationStory: string;
  calculationFormula: string;
  calculationResult: string;
};

type Research = {
  orbitScale?: number;
  aboutTitle?: string;
  aboutByline?: string;
  aboutIntro?: string;
  about?: { title: string; text: string; photoNote?: string; illustration?: ImageMetadata; alt?: string }[];
  laws?: Law[];
  portrait: ImageMetadata;
  investigation: string | null;
  notes: { state: string; title: string; text: string }[];
};

const files = import.meta.glob<Research>(['./*.ts', '!./index.ts'], { eager: true, import: 'default' });
export const cosmotecaWorlds: Record<string, Research> = Object.fromEntries(
  Object.entries(files).map(([path, world]) => [path.slice(2, -3), world]),
);
