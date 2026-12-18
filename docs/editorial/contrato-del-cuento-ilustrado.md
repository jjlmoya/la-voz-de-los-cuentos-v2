# Contrato técnico del cuento ilustrado

Este documento describe los datos, los recursos y el comportamiento del lector actual. La [guía de creación](creacion-de-cuentos.md) trata las decisiones narrativas. La [guía de integración](integracion-del-universo.md) trata el catálogo compartido, el mapa y la adaptación del lore para la web.

## Archivos e identidades

| Recurso | Ubicación y vínculo |
| --- | --- |
| Cuento | `metadata/<saga>/cuentos/<cuento>/cuento.json`. ID del catálogo, `slug` de la URL pública, `order` para ordenar, `version` editorial y referencias. |
| Ilustraciones del libro | Fichas en `ilustraciones/` y archivos WebP en `imagenes/`, dentro del cuento. La ficha de ilustración enlaza su archivo con `file`. |
| Estilo y diseños | `metadata/<saga>/estilo.json`, fichas y retratos de personajes, fichas y arte de lugares. Las ilustraciones utilizan sus IDs en `references`. |
| Especies | Ficha y lámina WebP en `metadata/mundos/<mundo>/bestiario/`. Cada avistamiento se declara en la especie. |
| Objetos interactivos | Definición en `book.adventure.items[]`. Su arte usa una ruta pública local, habitualmente un WebP transparente en `apps/web/public/objetos/`. |

El cuento declara `world`, el escenario principal en `setting`, el reparto en `cast`, la portada en `hero` y la saga en `references`. `locations` recoge sus escenarios y `scenes[].places` indica los lugares recorridos por cada escena. Mantén estables los identificadores al editar: un bloque puede tener un avistamiento y una apertura puede recibir lectores desde el mapa, la mochila o un enlace guardado. La URL de una apertura usa `?hoja=<id-de-apertura>`. La clave de progreso usa el ID y la versión del cuento, de modo que cambiar la versión separa la lectura guardada anterior.

## Escena, bloque, apertura e ilustración

| Unidad | Qué representa | Campos |
| --- | --- | --- |
| Escena | Tramo narrativo con acción situada y una situación que avanza. Se delimita al cambiar la acción, el momento o el lugar según lo necesite el relato. | `scenes[]` con `id`, `title`, `places` y `blocks[]`. El título identifica la escena para producción y sus enlaces. |
| Bloque | Unidad de texto o indicación sonora dentro de una escena. | `id`, `kind` y `text`. `narration` es narración. `dialogue` añade `speaker`, que debe estar en `cast`. `sound` añade `cue` para producción y queda fuera de las aperturas. |
| Apertura u hoja | Unidad que se pasa en el lector. Agrupa bloques de lectura y una ilustración propia. | `book.spreads[]` con `id`, `illustration`, `blocks` y `route` si pertenece a una rama. `blocks` contiene IDs, en orden. |
| Ilustración de una apertura | La imagen del momento que se quiere hacer visible en esa hoja, con su encargo y sus posibles capas. | Entidad `ilustracion`. Registra `file`, `alt`, `usedByBlocks`, `promptBrief`, `references` y, cuando corresponda, `layers`. |

Una escena puede ocupar varias aperturas. El modelo permite que una apertura reúna bloques contiguos de dos escenas. Hazlo cuando la misma imagen permita leer la transición. Divide las aperturas por ritmo y por el momento que puede representar la ilustración. Reserva suficiente espacio para el texto al aumentar el tamaño de letra.

El texto vive en los bloques. En `book.spreads[]` y en `usedByBlocks` se guardan referencias al mismo texto. El validador exige que la concatenación de los bloques de todas las aperturas coincida con todos los bloques de lectura de las escenas, en el mismo orden y una sola vez. Esto también se aplica al orden de almacenamiento de las ramas. Cada apertura tiene una ilustración distinta, el cuento debe referenciarla y `usedByBlocks` debe coincidir exactamente con `spread.blocks`. Para los enlaces desde el mapa se identifica la escena. Para los objetos y las rutas se identifica la apertura. Para un avistamiento se identifica el bloque.

## Preparación de las imágenes

Antes de producir arte, fija por apertura el instante visible, el escenario, los personajes que aparecen, el encuadre, el estado de cada objeto relevante y la posición prevista de los elementos que se podrán tocar. Añade estos datos a `promptBrief` o al encargo de producción. Describe la acción visible en `alt`. Si una especie o un objeto es un hallazgo, la imagen y la interacción aportan sus propias pistas y el control interactivo proporciona su etiqueta accesible.

- **Estilo artístico.** Lee el `estilo.json` de la saga. Aplica su técnica, paleta, textura, lenguaje de formas, luz y reglas visuales junto a los retratos y las referencias de escenario. El tema general de la web pertenece a otra capa de diseño. Un encargo nuevo debe indicar cómo se integra con los cuentos existentes.
- **Consistencia.** Compara las aperturas consecutivas y cada rama por separado. Conserva rostro, edad, proporciones, vestuario, mano que sujeta la utilería cuando importe, escala, orientación del escenario y estado de los objetos. Registra qué debe permanecer y qué cambia entre imágenes. Para una transformación encadenada, parte de referencias comunes de composición y controla el cambio previsto.
- **Composición.** El lector coloca el arte a un lado del texto en escritorio y encima en móvil. En escritorio el dibujo se encuadra con `object-fit: cover` centrado. En móvil la viñeta sigue la proporción real del archivo. Deja margen para caras, manos, detalles narrativos y zonas interactivas. Comprueba el recorte real con la cantidad de texto de la hoja y con letra ampliada. Usa una proporción coherente con el libro. El código obtiene la proporción del archivo.
- **Arte separado.** Guarda el texto, las capas animadas y las zonas interactivas por separado. Cuando el lector deba poder recoger, entregar o recuperar un objeto, prepara su recorte transparente y una base que permita cambiar su estado visual. La especie que se descubre sí debe verse en el dibujo de la hoja.
- **Exportación.** Las ilustraciones, las láminas y los recursos visuales del repositorio usan WebP real. El control de recursos aplica un máximo de 2200 píxeles por lado y 1536 KiB por archivo. El preparador preserva el original, corrige la orientación y reduce a esos límites de resolución sin ampliar. Revisa el peso y la transparencia del archivo final. Astro prepara variantes de 480, 720 y 1024 píxeles para las ilustraciones del lector.

```sh
node scripts/prepare-illustration.mjs <origen> <destino.webp>
node scripts/check-image-assets.mjs
```

## Enriquecimiento de la ilustración

Una ficha de imagen admite `layers[]`. Las capas presentan visualmente acciones de la viñeta. Conserva en la narración o el diálogo lo que el lector necesita para seguir la historia. Estas capas son decorativas para lectores de pantalla y se revisan con reducción de movimiento.

| Capa | Configuración y comportamiento |
| --- | --- |
| `music` | Estela de notas con `style` (`incomplete`, `crooked`, `complete` o `quiet`) y `position`. Puede declarar `camera.zoom` y `camera.duration` para el pulso del encuadre. `bpm` puede guardarse como dato musical. El pulso del encuadre del lector se configura mediante `camera`. |
| `onomatopoeia` | `text`, `position` y, opcionalmente, un `artwork` reutilizable enlazado con `efecto-visual`. Admite `repeats`, `rhythm`, `loop` y parámetros de colocación. `origin` dibuja ondas y refracción. `sceneMotion` puede sacudir o hacer vibrar la viñeta. |
| `atmosphere` | Luz y partículas. El esquema admite `style` (`enchanted` o `gentle`) e `intensity` (`soft` o `lively`). El componente de capas actual dibuja la luz y las partículas en ambos casos. |
| `laugh` | `character` apunta al ID de quien se ríe. Se apoya en `laughter` de su ficha para formar las sílabas. `position` sitúa la risa y `repeats` y `deviation` permiten ajustarla. |

En las capas visuales, `position.left` y `position.top` sitúan la capa o el foco y `width` expresa su ancho relativo. El origen está arriba a la izquierda y los valores son fracciones entre 0 y 1 dentro del contrato de cada tipo. En los objetos y especies, `x` e `y` indican el **centro** del área. Conserva por separado los anclajes de sonido, los descubrimientos y los objetos. Si cambia un recorte o la composición, revisa todos los anclajes afectados en el lector. Las capas expresivas se prueban como conjunto: el lector toma la primera capa de cada tipo aplicable para configurar el movimiento global del dibujo.

Los campos exactos y sus límites están en [schema.mjs](../../packages/content/schema.mjs), y su aplicación en [BookReader.astro](../../apps/web/src/components/BookReader.astro) e [IllustrationEffects.astro](../../apps/web/src/components/IllustrationEffects.astro).

## Bestiario y descubrimientos

1. Reutiliza la identidad de la especie si ya existe. Para una nueva, crea una entidad `especie` y guarda su WebP en la carpeta del bestiario de su mundo. Registra `slug`, `category` (`flora` o `fauna`), `description`, `observation`, `alt`, archivo y referencias. La ficha enlaza el mundo, los cuentos en que aparece y los lugares pertinentes. El catálogo valida que las referencias correspondan a ese mundo.
2. En `sightings[]`, `story` es el ID del cuento y `block` el ID de un bloque de lectura que pertenece a una apertura. Ese bloque enlaza el hallazgo con el dibujo que lo contiene. Cada aparición interactiva declara su propio `target` con `x`, `y`, `width` y `height`. La especie requiere al menos un avistamiento con `target`.
3. Calcula el área sobre la imagen final. Si el rectángulo en píxeles tiene origen `(L, T)` y tamaño `(w, h)` en una imagen `W × H`, usa `x = (L + w/2)/W`, `y = (T + h/2)/H`, `width = w/W`, `height = h/H`. El área completa debe quedar dentro de la ilustración.
4. El lector resuelve los avistamientos de especies aprobadas por las referencias entrantes del cuento, los sitúa en la apertura del bloque y guarda el hallazgo bajo el ID de la especie. La misma especie puede descubrirse en más de un cuento o ruta. El acceso a su ficha se ofrece al encontrarla. Si tiene que poder encontrarse en ambas ramas, añade los avistamientos necesarios o sitúala en el tramo común.

Revisa el área al sustituir la imagen, mover el bloque de apertura o cambiar la ruta. Comprueba que se puede tocar con el dedo y activar con teclado, que coincide con la silueta y que queda accesible cuando hay otros controles en la viñeta. Para producir la lámina sigue [design-bestiary-species](../../.agents/skills/design-bestiary-species/SKILL.md). La resolución de avistamientos está en [bestiary.ts](../../apps/web/src/lib/bestiary.ts).

## Objetos, mochila y uso en el cuento

El [registro editorial de objetos](objetos-de-cuentos.md) recoge también piezas que se encuentren antes de tener un uso. La recogida independiente de una entrega futura es una ampliación del lector. Aventura gráfica diseña el objeto y sus usos, y Bifurcaciones comprueba dónde una decisión abre otro recorrido y si encaja un objeto de otro cuento.

El uso que ofrece hoy el lector es **recoger un objeto, entregarlo a un personaje en una apertura concreta y poder recuperarlo allí**. El contrato de datos reúne estas acciones con una decisión de ruta. Técnicamente, la recogida y la entrega son acciones distintas.

| Campo en `book.adventure.items[]` | Función |
| --- | --- |
| `id`, `title`, `description` | Identidad, nombre y descripción en la mochila. La mochila deduplica por ID, que puede representar el mismo objeto cuando circula entre cuentos. |
| `image` | URL local, con una sola barra inicial. El asset se sirve desde `public/` y se usa en la viñeta y en la mochila. Prueba su tamaño y orientación en la recogida y la entrega. |
| `foundOn`, `position` | ID de la apertura común donde se recoge, anterior a la decisión, y rectángulo centrado en el arte de esa apertura. |
| `giveOn`, `recipient` | ID de la apertura de decisión e ID del personaje receptor, que debe estar en el reparto. |
| `request.message`, `request.received`, `request.position` | Petición inicial, respuesta al entregar y rectángulo centrado en la imagen de entrega. Es una posición independiente de la recogida. |

Al recogerlo, el objeto se guarda en la mochila y desaparece como objeto pendiente de recoger. Examinar la silueta abre el diálogo. La acción «Dar a» se ofrece si el objeto está disponible en la mochila y el lector está en la hoja de entrega. Recuperarlo en esa hoja lo devuelve a la mochila. La versión actual exige que todos los objetos de una aventura se entreguen en su único punto de decisión. `fork.item` identifica el que decide la ruta.

La mochila guarda disponibilidad y custodia. Cuando el objeto ya está entregado en un cuento, otro cuento puede reconocer el mismo ID, pero su entrega o recuperación depende de dónde está prestado. La mecánica y el almacenamiento están descritos en [inventario del lector](../inventario-del-lector.md) y [story-adventure.ts](../../apps/web/src/scripts/story-adventure.ts).

`book.missions[]` es opcional. Cada misión declara `id`, `title`, `description` y `completion`. `story-ending` se completa al llegar a la última apertura del recorrido. `item-delivered` usa el `itemId` correspondiente y puede volver a estar activa si se recupera el objeto. La misión registra progreso y la lectura conserva su acceso directo.

## Rutas y finales

Las capacidades descritas en esta sección corresponden a la implementación actual. El diseño editorial puede proponer más decisiones, rutas, finales y usos de objetos. Cuando lo haga, documenta y amplía el modelo y el lector al integrar el cuento. La implementación actual no fija la estructura narrativa de las nuevas historias.

Para un cuento lineal, omite `book.adventure` y `route` en sus aperturas. El libro termina en la última apertura. Para una aventura, el esquema actual admite **un punto de decisión, un objeto decisivo y exactamente dos rutas**. Las aperturas anteriores y la de decisión pertenecen al tramo común. Todas las posteriores llevan el ID de una de las dos rutas.

- `book.adventure.fork.spread` señala la apertura de decisión. `fork.item` identifica el objeto. `whenGiven` y `otherwise` son los IDs de las rutas.
- `book.adventure.routes[]` declara, por ruta, `id`, `ending` y `resolution`. `ending` señala la última apertura de esa rama. `closure.resolution` resume el cierre del cuento y `continuity` distingue consecuencias comunes y dependientes de una rama.
- Al avanzar desde la decisión, el lector elige según si el objeto decisivo **se ha entregado**. Llevarlo en la mochila permite entregarlo. Avanzar con el objeto aún en la mochila lleva a `otherwise`.
- El lector conserva la elección, las entregas y la apertura en el progreso local. Una URL de una rama incompatible con el estado del lector lleva a la decisión. «Leer otra vez» reinicia la elección y devuelve los objetos entregados recuperables en ese cuento a la mochila. Cada ruta debe sostenerse como lectura completa y el lector coloca «Fin» en su apertura final.

Un uso de objetos fuera de este flujo, varios puntos de decisión o una tercera rama implican un cambio del contrato y del lector. Si el cuento es interactivo, prueba también la lectura con JavaScript desactivado. La implementación actual muestra la rama `whenGiven` e inserta texto de enlace fijo del cuento original en la hoja de entrega. Un cuento distinto que dependa de ese enlace necesitará una adaptación del recurso de lectura sin JavaScript. El modelo y las comprobaciones están en [adventure.mjs](../../packages/content/adventure.mjs) y [reader.ts](../../apps/web/src/scripts/reader.ts).

## Antes de integrar un cuento

1. Verifica los IDs de escena, apertura y bloque que usan el mapa, las fichas y el inventario.
2. Comprueba que cada hoja muestra todo su texto y que la imagen ilustra la acción y el estado del momento. Recorre las imágenes en orden, incluyendo el tramo común con cada rama.
3. Revisa los recortes, las capas, los avistamientos y los objetos con teclado, ratón, táctil y movimiento reducido. Prueba una letra ampliada y que dos áreas cercanas sigan siendo accionables.
4. En una lectura nueva, prueba saltarte la recogida, recoger y seguir sin entregar, entregar, recuperar y volver a entregar. Verifica ambos finales, la persistencia tras recargar, el enlace directo a una hoja y el reinicio del recorrido. Comprueba la misión si existe.
5. Ejecuta `npm run validate` para catálogo e imágenes, `npm test` para pruebas de maquetación, aventuras e inventario, y `npm run build` para comprobar la integración del lector. Si se añaden ubicaciones de mapa, ejecuta también `npm run test:maps`. La validación no inspecciona el contenido de un dibujo ni comprueba que un mando se pueda tocar en el recorte final.

## Extensión de las nuevas aperturas

El máximo es de 80 palabras por página de texto, incluidos diálogos y sonidos escritos. La [skill de creación](../../.agents/skills/create-story/SKILL.md) explica cómo verificar el espacio disponible. Si los saltos de línea, la capitular o el cierre consumen antes ese espacio, abre otra página con su propia ilustración. La letra y la caja del libro se mantienen al pasar de hoja.
