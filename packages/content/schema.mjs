import { z } from 'zod';
import { phenomenonSchema } from './cosmoteca.mjs';
import { worldConnectionSchema } from './connections.mjs';

const text = z.string().min(1);
const slug = z.string().regex(/^[a-z0-9-]+$/);
const unit = z.number().min(0).max(1);
const mapPoint = z.object({
  place: text, x: unit.optional(), y: unit.optional(),
  discoveredBy: z.array(z.object({ story: text, scene: text })).min(1),
}).refine(point => (point.x === undefined) === (point.y === undefined), 'Las coordenadas necesitan X e Y juntas');

const effectPosition = z.object({ left: unit, top: unit, width: z.number().min(.12).max(1) });
const onomatopoeiaPosition = z.object({ left: unit, top: unit, width: z.number().min(.04).max(1) });
const soundOrigin = z.object({ left: unit, top: unit });
const illustrationLayer = z.discriminatedUnion('type', [
  z.object({ type: z.literal('music'), style: z.enum(['incomplete', 'crooked', 'complete', 'quiet']), position: effectPosition, bpm: z.number().int().min(30).max(240).optional(), camera: z.object({ zoom: z.number().min(1).max(1.05), duration: z.number().min(6).max(60) }).optional() }),
  z.object({ type: z.literal('onomatopoeia'), text, artwork: text.optional(), position: onomatopoeiaPosition, sceneMotion: z.enum(['squeak', 'impact', 'wobble', 'vibration']).optional(), sceneMotionPattern: z.enum(['staccato']).optional(), sceneMotionZoom: z.number().min(1).max(1.05).optional(), sceneMotionDuration: z.number().min(.5).max(12).optional(), sceneFocus: soundOrigin.optional(), repeatDirection: z.enum(['path', 'same']).default('path'), motion: z.enum(['playful', 'distant', 'gentle', 'illustrated']).default('playful'), delay: z.number().min(0).max(10).optional(), repeats: z.number().int().min(1).max(8).default(1), rhythm: z.number().min(.2).max(2).default(.7), loop: z.number().min(1.2).max(12).default(3.2), spacing: z.number().min(0).max(.2).default(.04), rise: z.number().min(0).max(.1).default(.012), origin: soundOrigin.optional() }),
  z.object({ type: z.literal('atmosphere'), style: z.enum(['enchanted', 'gentle', 'graphite']), intensity: z.enum(['soft', 'lively']), duration: z.number().min(8).max(30).optional(), travel: z.number().min(0).max(.015).optional() }),
  z.object({ type: z.literal('dialogue'), speaker: text, text, position: effectPosition, delay: z.number().min(0).max(10).optional() }),
  z.object({ type: z.literal('laugh'), delay: z.number().min(0).max(10).optional(), character: text, position: effectPosition, repeats: z.number().int().min(1).max(12).default(3), deviation: z.number().min(-4).max(4).default(1.2) }),
]);

const reference = z.object({ relation: text, id: text }).strict();

const base = z.object({

  id: z.string().regex(/^[a-z0-9-]+(?::[a-z0-9-]+)+$/),

  kind: z.enum(['saga', 'personaje', 'lugar', 'estilo', 'cuento', 'ilustracion', 'musica', 'audio', 'video', 'mapa', 'mundo', 'juego', 'especie', 'fenomeno']),

  title: text,

  status: z.enum(['propuesta', 'borrador', 'pendiente', 'aprobado']),

  version: z.number().int().positive(),

  language: z.literal('es-ES'),

  references: z.array(reference).min(1),

}).passthrough();

const block = z.discriminatedUnion('kind', [

  z.object({ id: text, kind: z.literal('narration'), text, alternateText: z.object({ itemGiven: text, text }).optional() }),

  z.object({ id: text, kind: z.literal('dialogue'), text, speaker: text, alternateText: z.object({ itemGiven: text, text }).optional() }),

  z.object({ id: text, kind: z.literal('sound'), text, cue: text }),

]);

export const entitySchema = base.superRefine((entity, context) => {

  const schemas = {
    fenomeno: phenomenonSchema,

    cuento: z.object({

      slug: z.string().regex(/^[a-z0-9-]+$/), order: z.number().int().positive(),

      subtitle: text, description: text, cast: z.array(text).min(1), setting: text, world: text, hero: text,

      closure: z.object({ type: z.literal('conclusivo'), resolution: text, sequelRequired: z.literal(false) }),

      book: z.object({

        format: z.literal('libro-ilustrado'),
        missions: z.array(z.object({
          id: slug, title: text, description: text,
          completion: z.object({ type: z.enum(['story-ending', 'item-delivered']), itemId: text.optional() }),
        })).optional(),

        spreads: z.array(z.object({ id: text, illustration: text, blocks: z.array(text).min(1), route: slug.optional() })).min(1),
        adventure: z.object({
          fallbackText: text.optional(),
          items: z.array(z.object({ id: text, title: text, description: text, image: text.regex(/^\/(?!\/)[^\s\\]+$/), foundOn: text, giveOn: text, recipient: text, pickupSceneImage: text.regex(/^\/(?!\/)[^\s\\]+$/).optional(), highlight: z.boolean().optional(), position: z.object({ x: unit, y: unit, width: unit, height: unit }), request: z.object({ message: text, received: text, rotation: z.number().min(-360).max(360).optional(), position: z.object({ x: unit, y: unit, width: unit, height: unit }) }) })),
          fork: z.object({ spread: text, item: text, whenGiven: slug, otherwise: slug }).optional(),
          graph: z.object({ start: text, nodes: z.array(z.object({ spread: text, next: text.optional(), defaultChoice: slug.optional(), choices: z.array(z.object({ id: slug, label: text, next: text, item: text.optional() })).min(2).optional() })).min(1) }).optional(),
          routes: z.array(z.object({ id: slug, ending: text, resolution: text })).min(1),
        }).refine(value => Boolean(value.fork) !== Boolean(value.graph) && (!value.fork || value.items.length > 0), 'La aventura necesita fork con objeto o graph').optional(),

      }),

      scenes: z.array(z.object({ id: text, title: text, blocks: z.array(block).min(1) })).min(1),

    }),

    ilustracion: z.object({ file: text, alt: text, layers: z.array(illustrationLayer).default([]) }),

    personaje: z.object({

      slug: z.string().regex(/^[a-z0-9-]+$/), laughter: z.object({ start: text.optional(), repeat: text, defaultRepeats: z.number().int().min(1).max(12) }), portrait: text, facePortrait: text, tagline: text,

      description: text, readerDescription: text, appearance: z.object({}).passthrough(), voice: z.object({ direction: text }),
      about: z.array(text).min(1).optional(),
      notebook: z.object({
        editorialStatus: z.enum(['propuesta', 'aprobado']),
        facts: z.array(z.object({ id: slug, label: text, value: text })).min(1),
        questions: z.array(z.object({ id: slug, question: text, answer: text, shortAnswer: z.string().min(1).max(180).optional() })).min(1),
      }).refine(notebook => new Set(notebook.facts.map(fact=>fact.id)).size === notebook.facts.length && new Set(notebook.questions.map(question=>question.id)).size === notebook.questions.length,'Secretos o preguntas con identificadores repetidos').optional(),
      lifeAlbum: z.object({
        editorialStatus: z.enum(['propuesta','aprobado']),
        birthday: z.object({day:z.number().int().min(1).max(31),month:z.number().int().min(1).max(12)}).refine(date=>new Date(Date.UTC(2000,date.month-1,date.day)).getUTCMonth()===date.month-1,'Cumpleaños imposible'),
        favoriteColor: z.object({name:text,hex:z.string().regex(/^#[0-9a-f]{6}$/i)}),
        stages: z.array(z.object({id:slug,label:text,age:z.number().int().nonnegative().optional(),ageLabel:text.optional(),illustration:text}).refine(stage => stage.age !== undefined || stage.ageLabel !== undefined,'Cada etapa necesita edad o etiqueta de edad')).min(1),
      }).optional(),

    }),

    mundo: z.object({ name: text, slug, description: text, readerDescription: text, map: text, rules: z.array(text).min(1), connections: z.array(worldConnectionSchema).optional() }),
    especie: z.object({
      slug, category: z.enum(['flora', 'fauna']), description: text, observation: text,
      preview: z.boolean().optional(),
      file: text.regex(/\.webp$/), alt: text,
      featureLabel: text.optional(),
      sightings: z.array(z.object({
        story: text, block: text,
        target: z.object({ x: unit, y: unit, width: z.number().positive().max(1), height: z.number().positive().max(1) }).optional(),
      })).min(1).refine(sightings => sightings.some(sighting => sighting.target), 'A species needs at least one discovery target'),
    }),
    mapa: z.object({ fog: z.object({artwork:text,opacity:unit,revealRadius:z.number().min(.02).max(.4),feather:z.number().min(.01).max(.3)}).optional(), artwork: text.optional(), artworkVersion: z.number().int().positive().optional(), equator: unit.optional(), world: text, scope: text, description: text, publication: z.enum(['no-publicar', 'publicar']), points: z.array(mapPoint) }),

    saga: z.object({ presentation: z.object({ hero: text, world: text, invitation: text, description: text }), slug: text, logline: text, audience: z.object({ ageMin: z.number(), ageMax: z.number(), description: text }) }),

    lugar: z.object({ slug, world: text, parent: text.nullable().optional(), map: text.optional(), mapIcon: text.optional(), description: text, readerDescription: text, rules: z.array(text).min(1) }),

    estilo: z.object({ medium: text, palette: z.record(z.string(), text), visualRules: z.array(text).min(1) }),

    musica: z.object({ format: text, brief: text }),

    audio: z.object({ format: text, brief: text }),

    video: z.object({ format: text, brief: text }),
    juego: z.object({ slug, runtime: slug, package: text, packageVersion: text, story: text.optional(), world: text.optional(), poster: text, description: text, cardArt: z.object({ instrument: text, bow: text, character: text, world: text }).optional(), languages: z.tuple([z.literal('es'), z.literal('en')]) }).refine(game => game.story || game.world, 'El juego necesita un cuento o un mundo'),

  };

  const result = schemas[entity.kind].safeParse(entity);

  if (!result.success) {

    for (const issue of result.error.issues) context.addIssue({ code: 'custom', path: issue.path, message: issue.message });

  }

});
