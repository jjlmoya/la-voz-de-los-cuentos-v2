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

El mundo tiene `slug`, `readerDescription`, párrafos `about` y `map`. El mapa es una entidad `mapa`, con referencias al mundo y a sus lugares. Cada punto declara un lugar, coordenadas porcentuales y símbolo. El componente dibuja los caminos desde la plaza o el primer punto. Los lugares conservan su propia descripción e identificador para otros cuentos y producciones.

El mapa de Villa a Medias es una distribución editorial imaginada, sin escala; el texto no fija todavía distancias ni orientaciones. Esa decisión queda explícita en metadata. No se convierte en una afirmación geográfica sobre ilustraciones anteriores.

Los cuentos mantienen la saga en referencias, el escenario en `setting`, el reparto en `cast` y el texto en una única fuente. Las ilustraciones permanecen dentro de la carpeta de su cuento. Música, audio y vídeo mantienen sus referencias, sin publicar intentos descartados ni generar reproductores vacíos.

## Diseño compartido

`SiteLayout`: cabecera, navegación, pie, temas globales y contenido accesible. `StoryCard`, `SagaCard`, `CharacterCard`, `DiscoveryHeading`, `WorldMap` y `BookReader` se reutilizan entre páginas. `lib/discovery.ts` resuelve pertenencia, colecciones y enlaces.

Los tres temas son globales y persistentes. Los colores de los mapas, tarjetas y entradas siguen los mismos tokens. El mapa conserva acceso a los lugares mediante enlaces grandes bajo la imagen para móviles y teclado. No necesita JavaScript.

## Referencias visuales

Las referencias en `docs/referencias/2026-12-07/` orientan la composición: gran entrada ilustrada, tinta azul, luz cálida, papel, tipografía editorial y descubrimiento de mundos. No se incrusta una captura con sus textos como interfaz. La home usa ilustración real del catálogo y texto HTML accesible. Las sagas futuras aportan sus propias portadas.

## Incorporar otra saga

1. Crear su saga, estilo, mundo, mapa y lugares en metadata con identificadores estables.
2. Incorporar personajes con retratos individuales y el primer cuento con todas sus ilustraciones WebP. Cada personaje declara `portrait` para su ficha y `facePortrait` para las tarjetas compartidas. Este último es una ilustración propia: cara frontal completa, mirando al lector, sin cuello ni cuerpo y con fondo transparente; nunca un recorte del retrato de cuerpo entero. Ambos recursos viven en su carpeta de personaje y mantienen referencias individuales al mismo personaje.
3. Declarar portada, mundo y referencias de presentación en la saga.
4. Ejecutar `npm run validate` y `npm run build`. El catálogo, los índices y las rutas se generan desde esos datos.

## Validación

Se comprueban referencias, tipos de destino, pertenencia de mundo y lugares, slugs duplicados, puntos del mapa y límites de coordenadas. El lector conserva la validación del orden completo del texto, ilustraciones propias y archivos WebP reales.
