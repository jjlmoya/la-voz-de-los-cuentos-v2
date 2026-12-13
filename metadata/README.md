# Catálogo compartido

`metadata/` es la fuente editorial común del repositorio. La web, las canciones, los audiocuentos y los vídeos consumen las mismas identidades y relaciones.

## Saga, cuento y personaje

**El Finalizador** es la saga. **La canción de Nora** es el cuento. Cada personaje tiene una carpeta, una ficha y un retrato individual; no se usan fichas ni retratos conjuntos.

Cada cuento tiene su propia carpeta `cuentos/<slug>/`, con `cuento.json`, `imagenes/*.webp` e `ilustraciones/*.json`. Las referencias comunes de un personaje viven en `personajes/<slug>/`. El tema y la ambientación de la web pertenecen a `apps/web/src/theme/`, no al mundo narrativo.

## Identidad y enlaces

Cada JSON describe una entidad con `id` estable, `kind`, `title`, `status`, `version`, `language` y `references`. Un enlace tiene la forma `{ "relation": "personaje", "id": "finalizador:personaje:gregorio" }`. Las entidades de una saga incluyen su referencia `saga`. Las fichas de especie se vinculan al mundo. Un mundo puede enlazar varias sagas y compartir con ellas su geografía y lugares.

El cargador deriva también los enlaces entrantes: permite consultar qué cuentos, imágenes o producciones utilizan un personaje sin duplicar listados manuales. Las relaciones gráficas se validan antes del build.

## Descubrimientos del bestiario

Cada especie registra los avistamientos en `sightings`. Un avistamiento interactivo enlaza un cuento y su bloque de texto e incluye `target` con `x`, `y`, `width` y `height`. Las coordenadas se miden sobre la ilustración original, de 0 a 1. `x` e `y` indican el centro del área que se puede pulsar. Para que la especie se pueda descubrir en más de un cuento, declara un avistamiento con sus propias coordenadas en cada viñeta.

El bestiario comienza con las fichas ocultas y guarda el hallazgo en el navegador cuando el lector toca la figura en el cuento. Usa el mismo identificador de especie para conservar el hallazgo aunque cambien el dibujo o sus coordenadas.

Los estados editoriales `propuesta`, `borrador`, `pendiente` y `aprobado` se conservan para el trabajo del autor; no se muestran como avisos de prueba al público. Una producción pendiente no se presenta en la web como un botón o reproductor disponible.

## Lore de mundos

Cada mundo tiene una definición planetaria editorial en `metadata/mundos/<slug>/lore.md`. La [plantilla de lore](mundos/README.md) y la [guía de integración](../docs/editorial/integracion-del-universo.md) explican cómo mantener esa fuente y preparar su contenido para las secciones públicas que correspondan.

La identidad global de La Voz de los Cuentos está documentada en [`identidad/guia-visual.md`](identidad/guia-visual.md). Su emblema ilustrado maestro, compartido por la web, el audio y el vídeo, está en [`identidad/imagenes/emblema-voz-principal.webp`](identidad/imagenes/emblema-voz-principal.webp).

## Texto y libro ilustrado

Consulta el [contrato técnico del cuento ilustrado](../docs/editorial/contrato-del-cuento-ilustrado.md) para sus datos, formatos de imagen, capas visuales, descubrimientos, objetos y recorridos.

El texto vive una sola vez en `scenes[].blocks[]`. Cada bloque tiene un `id` y puede ser narración, diálogo con `speaker`, o indicación de sonido para la grabación del autor.

`book.spreads[]` define las aperturas del libro mediante identificadores de bloques y una ilustración propia. El validador exige conservar todo el texto, en orden y sin repetirlo. La ilustración de cada apertura debe ser distinta. Las divisiones internas de producción no se muestran como títulos intermedios en la lectura.

Cada ficha de ilustración incluye el archivo WebP, el texto alternativo, los personajes, el lugar, el estilo, los bloques a los que acompaña y su encargo visual. Las imágenes finales están organizadas por cuento. Las primeras exploraciones se conservan aparte en `docs/referencias/`; no se mezclan con la producción activa.

`continuity` registra cambios y el desenlace. Cada cuento resuelve su conflicto y no requiere una continuación para entender el final. Los objetos que cambian entre dos dibujos deben conservar su diseño: el cartel no cambia de tamaño ni de formato cuando Gregorio añade dos letras.

## Audio, música y vídeo

Cada cuento es el grupo de sus canciones: en `cuento.json`, cada canción se enlaza con una referencia `cancion`. La ficha de música referencia de vuelta al cuento y declara sus relaciones de personaje o estilo cuando corresponda. Un cuento puede tener tantas canciones como necesite.

Cada videoclip vive como una entidad `video` independiente y enlaza tanto al cuento como a su canción mediante `musica`. La canción incluye la referencia de vuelta `videoclip`. El enlace de YouTube se incorpora en `youtube.url` cuando el vídeo esté publicado; mientras esté pendiente, la web muestra una tarjeta visual de próximamente sin simular que existe un reproductor. Las bandas sonoras usan la relación `banda-sonora` y no se mezclan con la lista de canciones del cuento.

En `La canción de Nora`, la página agrupa dos canciones: la canción que cuenta toda la historia y «Queda mucho por bailar», la canción que Nora canta dentro del cuento. Cada una tiene su propia entidad de videoclip de YouTube pendiente. El tema instrumental de Gregorio sigue registrado aparte como banda sonora.

El audiocuento lo narra el autor. La música de Nora pertenece al relato y la interpreta con su violín dentro de la ficción. Su producción con Suno y las futuras bandas sonoras conservan las mismas referencias.

No se crea voz automática ni se simula la existencia de archivos que todavía no se han producido. Las publicaciones anteriores y la hoja de cálculo no se modifican por preparar esta versión.

## Validación

`npm run validate` comprueba la estructura, identidades, enlaces, reparto, archivos y continuidad de la maquetación. `npm test` comprueba también casos de referencias rotas, duplicaciones y pérdida de texto. `npm run build` valida antes de generar la web.

El esquema está en `packages/content/schema.mjs`; el grafo y su consulta inversa, en `packages/content/index.mjs`.
