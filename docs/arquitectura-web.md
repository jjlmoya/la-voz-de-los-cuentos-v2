# Arquitectura de la web

El repositorio contiene el catálogo editorial y todas sus producciones. La web es un consumidor de ese catálogo, en `apps/web`.

## Plantillas y rutas

- `/`: entrada ilustrada, sagas e historias disponibles.
- `/cuentos/` y `/cuentos/<slug>/`: catálogo y lector ilustrado compartido.
- `/sagas/` y `/sagas/<slug>/`: catálogo de sagas, cuentos ordenados, personajes y acceso al mundo.
- `/mundos/` y `/mundos/<slug>/`: mundos, mapa navegable, fichas de lugares y cuentos ambientados allí.
- `/cosmoteca/`: selección de mundos e investigaciones y notas de Luna. La [guía editorial de integración](editorial/integracion-del-universo.md#preparar-el-lore-para-los-lectores) define cómo preparar el contenido de cada pestaña.
- `/personajes/` y `/personajes/<slug>/`: habitantes y fichas individuales con sus cuentos.

Las rutas de detalle se generan desde el catálogo. Las plantillas no contienen identificadores de El Finalizador. La antigua URL del cuento se conserva como redirección.

La página `/canciones/` agrupa primero por cuento y luego muestra todas las canciones enlazadas mediante `relation: cancion`. Las bandas sonoras son relaciones separadas. Cada canción puede tener su propia ficha `video` para YouTube; la tarjeta de vídeo solo se convierte en enlace cuando el vídeo tiene una URL publicada y está aprobado. La estructura permite una o muchas canciones por cuento sin duplicar la historia en la plantilla.

## Datos de una saga

`metadata/<saga>/saga.json` declara `presentation`: ilustración de portada, mundo, invitación y descripción pública. Sus referencias cruzadas deben incluir mundo e ilustración. Para publicar una saga debe existir al menos un cuento.

Un mundo puede estar vinculado a varias sagas. Cada saga conserva su propia identidad, cuentos y producciones, y apunta al mismo registro de mundo cuando comparte su geografía. El identificador y la carpeta existente del mundo se conservan; no se crea una copia por saga. Los cuentos pueden usar lugares de ese mundo. Las relaciones de personajes siguen el modelo existente y no se deducen automáticamente de compartir mundo.

El mundo tiene `slug`, `readerDescription`, párrafos `about` y `map`. El mapa es una entidad `mapa`, con referencias al mundo y a sus lugares. Cada punto declara un lugar, coordenadas normalizadas entre 0 y 1 y los cuentos que lo descubren. X e Y se declaran juntas o quedan ambas pendientes; nunca se inventa una posición. Los lugares conservan su propia descripción e identificador para otros cuentos y producciones.

El mapamundi y los mapas interiores son entidades distintas. El mundo conoce su mapa principal; cada localidad puede declarar un mapa interior. Los detalles de Pendaria, el ecuador y Villa a Medias pertenecen a su metadata y a su biblia de mundo, no a las plantillas.

Los cuentos mantienen la saga en referencias, el escenario en `setting`, el reparto en `cast` y el texto en una única fuente. Las ilustraciones permanecen dentro de la carpeta de su cuento. Música, audio y vídeo mantienen sus referencias, sin publicar intentos descartados ni generar reproductores vacíos.

## Diseño compartido

`SiteLayout`: cabecera, navegación, pie, temas globales y contenido accesible. `StoryPage`, `StoryCard`, `SagaCard`, `CharacterCard`, `DiscoveryHeading`, `StoryWorld`, `MapExplorer` y `BookReader` se reutilizan entre páginas. `lib/discovery.ts` resuelve pertenencia, colecciones y enlaces.

Los tres temas son globales y persistentes. Las superficies y controles comparten tokens; la pintura del mundo conserva sus colores originales. `StoryWorld` obtiene la proporción del archivo real, la posición de la localidad y su ilustración del catálogo. No muestra la invitación gráfica de un mapa todavía sin arte ni coloca marcadores sin coordenadas. El visor inmersivo usa Leaflet y el registro de `packages/maps`, con controles táctiles y destinos accesibles mediante teclado.

## Referencias visuales

Las referencias en `docs/referencias/2026-12-07/` orientan la composición: gran entrada ilustrada, tinta azul, luz cálida, papel, tipografía editorial y descubrimiento de mundos. No se incrusta una captura con sus textos como interfaz. La home usa ilustración real del catálogo y texto HTML accesible. Las sagas futuras aportan sus propias portadas.

## Incorporar otra saga

1. Crear su saga y estilo con identificadores estables. Enlazar el mundo existente cuando comparta sus reglas y geografía. Para un mundo nuevo, seguir la [guía de integración](editorial/integracion-del-universo.md).
2. Incorporar personajes con retratos individuales y el primer cuento con todas sus ilustraciones WebP. Cada personaje declara `portrait` para su ficha y `facePortrait` para las tarjetas compartidas. Este último es una ilustración propia: cara frontal completa, mirando al lector, sin cuello ni cuerpo y con fondo transparente; nunca un recorte del retrato de cuerpo entero. Ambos recursos viven en su carpeta de personaje y mantienen referencias individuales al mismo personaje.
3. Declarar portada, mundo y referencias de presentación en la saga.
4. Ejecutar `npm run validate` y `npm run build`. El catálogo, los índices y las rutas se generan desde esos datos.

## Validación

Se comprueban referencias, tipos de destino, pertenencia de mundo y lugares, slugs duplicados, puntos del mapa y límites de coordenadas. El lector conserva la validación del orden completo del texto, ilustraciones propias y archivos WebP reales.

La prueba de varias sagas crea una segunda saga solo en memoria: comprueba que sus rutas, mundos, escenarios, reparto y referencias inversas permanecen independientes. No añade cuentos ficticios al catálogo público. Otra prueba rechaza escenarios de un mundo distinto al del cuento.

## Fichas y álbumes de personajes

`CharacterLifeAlbum` muestra etapas de vida, cumpleaños sin año y color favorito; `CharacterNotebook` muestra curiosidades y preguntas con respuestas del propio personaje. Ambos consumen datos opcionales de la ficha, sin nombres ni edades incrustados en las plantillas. Las novedades creativas llevan `editorialStatus: propuesta` hasta su revisión editorial; ese estado no se presenta como una etiqueta de desarrollo al niño.

El cuaderno se explora como un juego finito: una tarjeta por curiosidad, un descubrimiento breve en diálogo y una estrella por tarjeta nueva. No se repiten recompensas por abrir la misma tarjeta. El progreso se conserva por personaje y versión; al completar la colección aparece una celebración y una opción explícita para volver a jugar. Las preguntas sorpresa utilizan respuestas breves, sin mostrar un listado largo. La colección no bloquea cuentos ni contenido, no tiene temporizadores y respeta movimiento reducido. No se crean imágenes para representar cada dato: el juego utiliza maquetación, color y animación, conservando las caras únicamente en el álbum.

Cada etapa usa una ilustración individual propia, con referencias a personaje, estilo y retrato de identidad. Deben cambiar edad, peinado y accesorios de forma verosímil: conservar identidad facial no significa conservar siempre las mismas gafas y el mismo pelo. Las etapas avanzan en edad y no pueden compartir ilustración. La cara actual se muestra una sola vez en el álbum, sin repetirla en cabeceras ni respuestas.

El texto visible de cada ficha se centra en su personaje. No incorpora menciones a otros personajes en biografía, curiosidades ni respuestas. `CharacterAppearances` muestra los cuentos en cuyo `cast` está el personaje, con portada y título, sin las descripciones que introducirían a otros personajes. Sustituye el botón «Volver al cuento»; no presupone que haya un único cuento de origen. No se inventan familiares: un árbol genealógico solo se añadirá si hay parentescos definidos y es útil para esa ficha.

## Alcance de la escalabilidad

El catálogo editorial compartido vive en la raíz y la web está en `apps/web`: audio, música y vídeo pueden consumir las mismas identidades sin depender del HTML. Las rutas Astro se generan al compilar; «dinámico» significa alimentado por datos, no que exista un servidor o base de datos en cada lectura.

La comprobación con dos sagas demuestra aislamiento del catálogo, no rendimiento con cientos de sagas ni cobertura visual de todos sus diseños. Antes de ampliar la publicación hay que unificar los estados editoriales y el filtrado de contenido público, explicitar la selección de destacados de portada y medir el coste de compilación y optimización de imágenes. Los campos narrativos extensibles no constituyen todavía un contrato cerrado para todas las producciones.
