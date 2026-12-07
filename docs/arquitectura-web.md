# Arquitectura de la web

El repositorio contiene el catálogo editorial y todas sus producciones. La web es un consumidor de ese catálogo, en `apps/web`.

## Plantillas y rutas

- `/`: entrada ilustrada, sagas e historias disponibles.
- `/cuentos/` y `/cuentos/<slug>/`: catálogo y lector ilustrado compartido.
- `/sagas/` y `/sagas/<slug>/`: catálogo de sagas, cuentos ordenados, personajes y acceso al mundo.
- `/mundos/` y `/mundos/<slug>/`: mundos, mapa navegable, fichas de lugares y cuentos ambientados allí.
- `/personajes/` y `/personajes/<slug>/`: habitantes y fichas individuales con sus cuentos.

Las rutas de detalle se generan desde el catálogo. Las plantillas no contienen identificadores de El Finalizador. La antigua URL del cuento se conserva como redirección.

## Datos de una saga

`metadata/<saga>/saga.json` declara `presentation`: ilustración de portada, mundo, invitación y descripción pública. Sus referencias cruzadas deben incluir mundo e ilustración. Para publicar una saga debe existir al menos un cuento.

El mundo tiene `slug`, `readerDescription`, párrafos `about` y `map`. El mapa es una entidad `mapa`, con referencias al mundo y a sus lugares. Cada punto declara un lugar, coordenadas normalizadas entre 0 y 1 y los cuentos que lo descubren. X e Y se declaran juntas o quedan ambas pendientes; nunca se inventa una posición. Los lugares conservan su propia descripción e identificador para otros cuentos y producciones.

El mapamundi y los mapas interiores son entidades distintas. El mundo conoce su mapa principal; cada localidad puede declarar un mapa interior. Los detalles de Pendaria, el ecuador y Villa a Medias pertenecen a su metadata y a su biblia de mundo, no a las plantillas.

Los cuentos mantienen la saga en referencias, el escenario en `setting`, el reparto en `cast` y el texto en una única fuente. Las ilustraciones permanecen dentro de la carpeta de su cuento. Música, audio y vídeo mantienen sus referencias, sin publicar intentos descartados ni generar reproductores vacíos.

## Diseño compartido

`SiteLayout`: cabecera, navegación, pie, temas globales y contenido accesible. `StoryPage`, `StoryCard`, `SagaCard`, `CharacterCard`, `DiscoveryHeading`, `StoryWorld`, `MapExplorer` y `BookReader` se reutilizan entre páginas. `lib/discovery.ts` resuelve pertenencia, colecciones y enlaces.

Los tres temas son globales y persistentes. Las superficies y controles comparten tokens; la pintura del mundo conserva sus colores originales. `StoryWorld` obtiene la proporción del archivo real, la posición de la localidad y su ilustración del catálogo. No muestra la invitación gráfica de un mapa todavía sin arte ni coloca marcadores sin coordenadas. El visor inmersivo usa Leaflet y el registro de `packages/maps`, con controles táctiles y destinos accesibles mediante teclado.

## Referencias visuales

Las referencias en `docs/referencias/2026-12-07/` orientan la composición: gran entrada ilustrada, tinta azul, luz cálida, papel, tipografía editorial y descubrimiento de mundos. No se incrusta una captura con sus textos como interfaz. La home usa ilustración real del catálogo y texto HTML accesible. Las sagas futuras aportan sus propias portadas.

## Incorporar otra saga

1. Crear su saga, estilo, mundo, mapa y lugares en metadata con identificadores estables.
2. Incorporar personajes con retratos individuales y el primer cuento con todas sus ilustraciones WebP. Cada personaje declara `portrait` para su ficha y `facePortrait` para las tarjetas compartidas. Este último es una ilustración propia: cara frontal completa, mirando al lector, sin cuello ni cuerpo y con fondo transparente; nunca un recorte del retrato de cuerpo entero. Ambos recursos viven en su carpeta de personaje y mantienen referencias individuales al mismo personaje.
3. Declarar portada, mundo y referencias de presentación en la saga.
4. Ejecutar `npm run validate` y `npm run build`. El catálogo, los índices y las rutas se generan desde esos datos.

## Validación

Se comprueban referencias, tipos de destino, pertenencia de mundo y lugares, slugs duplicados, puntos del mapa y límites de coordenadas. El lector conserva la validación del orden completo del texto, ilustraciones propias y archivos WebP reales.

La prueba de varias sagas crea una segunda saga solo en memoria: comprueba que sus rutas, mundos, escenarios, reparto y referencias inversas permanecen independientes. No añade cuentos ficticios al catálogo público. Otra prueba rechaza escenarios de un mundo distinto al del cuento.

## Alcance de la escalabilidad

El catálogo editorial compartido vive en la raíz y la web está en `apps/web`: audio, música y vídeo pueden consumir las mismas identidades sin depender del HTML. Las rutas Astro se generan al compilar; «dinámico» significa alimentado por datos, no que exista un servidor o base de datos en cada lectura.

La comprobación con dos sagas demuestra aislamiento del catálogo, no rendimiento con cientos de sagas ni cobertura visual de todos sus diseños. Antes de ampliar la publicación hay que unificar los estados editoriales y el filtrado de contenido público, explicitar la selección de destacados de portada y medir el coste de compilación y optimización de imágenes. Los campos narrativos extensibles no constituyen todavía un contrato cerrado para todas las producciones.
