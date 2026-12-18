import type { ImageMetadata } from 'astro';

type DetailedLaw = {
  format?: 'detailed';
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

type FieldLaw = {
  format: 'field';
  title: string;
  byline: string;
  observation: string;
  observationImage: ImageMetadata;
  observationAlt: string;
  observationCaption: string;
  firstTitle: string;
  firstAttempt: string;
  firstImage: ImageMetadata;
  firstAlt: string;
  methodTitle: string;
  method: string;
  methodImage: ImageMetadata;
  methodAlt: string;
  steps: string[];
  result: string;
  openQuestion: string;
};

export type CosmotecaResearch = {
  orbitScale?: number;
  aboutTitle?: string;
  aboutByline?: string;
  aboutIntro?: string;
  about?: { title: string; text: string; photoNote?: string; illustration?: ImageMetadata; alt?: string }[];
  laws?: (DetailedLaw | FieldLaw)[];
  portrait: ImageMetadata;
  investigation: string | null;
  notes: { state: string; title: string; text: string }[];
};

const files = import.meta.glob<CosmotecaResearch>(['./*.ts', '!./index.ts'], { eager: true, import: 'default' });
export const cosmotecaWorlds: Record<string, CosmotecaResearch> = Object.fromEntries(
  Object.entries(files).map(([path, world]) => [path.slice(2, -3), world]),
);
