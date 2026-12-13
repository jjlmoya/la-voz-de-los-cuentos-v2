# Integrar cuentos y ampliar el universo

Esta guía documenta los mecanismos internos. La [guía de creación](creacion-de-cuentos.md) explica cuándo usar cada uno. La web es la fuente de consulta de los lectores. Las secciones de Cuentos, Sagas, Mundos, Personajes, Bestiario y Cosmoteca presentan la historia y el lore aprobado en el contexto que les corresponde. Los Markdown internos explican cómo tomar decisiones y cómo mantener el sistema. También pueden guardar el razonamiento o matiz de una decisión canónica que ayude a mantener la coherencia futura.

## Una identidad por elemento

| Elemento | Fuente de datos y enlace |
| --- | --- |
| Mundo | Una entidad `mundo`, su `slug`, mapa raíz y enlaces a todas las sagas que lo presentan. Su fuente editorial es `metadata/mundos/<mundo>/lore.md`. El namespace histórico del ID puede ser el de la primera saga. |
| Saga | `metadata/<saga>/saga.json` y su `estilo.json`. La presentación identifica su mundo y su portada. Cada saga incorpora al menos un cuento. |
| Lugar | Entidad `lugar` con `world`, ID estable y `parent` si forma parte de otro lugar. Declara sus referencias y conserva una sola identidad aunque aparezca en cuentos de varias sagas. |
| Cuento | `metadata/<saga>/cuentos/<cuento>/cuento.json`. La saga enlazada debe pertenecer al mundo. El cuento guarda reparto, escenarios, escenas, cierre y recursos. |
| Personaje | Ficha individual y retratos bajo `metadata/<saga>/personajes/<personaje>/`. El reparto usa IDs. Las apariciones se derivan de los cuentos. |
| Especie | `metadata/mundos/<mundo>/bestiario/`. Una ficha y una lámina por especie. Los avistamientos enlazan sus apariciones en cuentos del mismo mundo. |
| Fenómeno | Entidad `fenomeno` de un mundo con ilustración y fuentes `story` y `scene`. Consulta el contrato en [cosmoteca.mjs](../../packages/content/cosmoteca.mjs). |
| Mapa | Entidad `mapa` cuyo `scope` es un mundo o lugar. Sus puntos enlazan lugares y escenas que los recorren. El arte y la publicación se declaran por mapa. |

Busca primero por ID y luego por nombre o función. El catálogo deriva referencias entrantes con `catalog.related(id)`. Para una segunda saga en un mundo existente, añade la relación en el mundo y apunta a ese mismo ID desde la presentación de la saga. Para un mundo nuevo, prepara su fundamento aprobado, ficha, primer cuento, lugar y mapa. La geografía puede ganar precisión con cada historia. La [arquitectura web](../arquitectura-web.md) explica las rutas y cómo incorporar otra saga.

El contrato actual asigna un `world` por cuento y valida que `setting` pertenezca a él. El catálogo admite conexiones entre cuentos de mundos distintos por personaje, objeto, fenómeno o relato. Decláralas desde un lado y usa su consulta bidireccional. Un cuento con escenas que deban navegarse en varios mundos planteará una extensión explícita del modelo. El montaje conserva la historia completa y evita representar un segundo mundo como un escenario hijo del primero. Consulta [las conexiones entre mundos](../infraestructura-universo.md#conexiones-entre-mundos).

## Incorporar un cuento ilustrado

El [contrato técnico del cuento ilustrado](contrato-del-cuento-ilustrado.md) define los archivos, formatos, la relación entre escena y apertura, las imágenes y sus capas, los avistamientos, la mochila y la ramificación del lector.

1. Crea un ID y una ruta estables y establece su orden. Usa `world`, `setting`, `locations` y `scenes[].places` para reflejar respectivamente el mundo, el ámbito principal, los escenarios y lo que se recorre en cada escena. Declara las referencias de saga, estilo, mundo, reparto, lugares e ilustraciones que correspondan.
2. Guarda el texto en `scenes[].blocks[]`. Cada escena y bloque tiene un ID único en el cuento. Cada diálogo identifica a un miembro de `cast` en `speaker`. Los cues de sonido se guardan en bloques `sound`.
3. Define `book.spreads[]` a partir de los IDs de los bloques de lectura. El texto se conserva completo, una vez y en el mismo orden. Cada apertura tiene una ilustración propia en WebP. Su ficha guarda el mismo orden de bloques en `usedByBlocks` y el encargo de estilo, escena y personajes. Usa portadas y retratos reales según el contrato.
4. Registra las novedades, cambios y preguntas en `continuity` y el desenlace en `closure`. Si hay bifurcación, comprueba los finales de todas las rutas. En el lector de hoy las aventuras tienen una bifurcación con dos rutas y un desenlace por ruta.
5. Prepara los vínculos a lugar, personaje o descubrimiento que el cuento haya establecido. Las piezas adicionales de música, narración, vídeo y juego tienen sus propias fichas cuando existen. Sigue el [catálogo compartido](../../metadata/README.md).

Los cuentos presentes en `metadata/` generan rutas en la compilación, incluidos los que tienen `status: borrador`. Mantén las ideas y manuscritos internos en Markdown de trabajo hasta que el cuento deba figurar en la web. El estado editorial de una ficha JSON por sí solo tiene semánticas distintas según la entidad. La fuente técnica es [el catálogo](../../packages/content/index.mjs) y [su esquema](../../packages/content/schema.mjs).

## Colocar un lugar y enlazar su historia

1. Busca su mundo, lugar padre y los mapas pertinentes. Si ya hay un punto válido, añade una fuente a su mismo registro. Para un escenario dentro de una localidad, una escena situada en ese descendiente sirve de fuente del marcador de la localidad.
2. Para un punto nuevo usa el arte vigente y sus coordenadas normalizadas `x` e `y`. Registra una posición relativa en la nota editorial cuando falte una colocación exacta. Los puntos sin coordenadas quedan fuera del visor y el mapa con `publication: publicar` requiere arte, versión y posición en todos sus puntos.
3. En `discoveredBy` enlaza el ID de cuento y escena. La escena incluye el lugar recorrido o uno de sus descendientes en `places`. El compilador guía a un mapa interior disponible o usa la primera fuente de `discoveredBy` para enlazar una hoja real. Conserva el orden de entrada deliberadamente cuando haya más fuentes. El catálogo de Cuentos mantiene el acceso directo a la lectura completa.
4. Verifica los puntos y destinos con [la arquitectura de mapas](../arquitectura-mapas.md). Si cambia la proyección o el encuadre, adapta las coordenadas al nuevo arte y verifica que el lugar conserve su anclaje geográfico.
5. Publicar una ley, fijar un lugar y aprobar su arte son decisiones de alcance distinto. Villa a Medias está fijada en el sur junto al ecuador. En el arte v2 su anclaje está en `x=0.334, y=0.5`. El mapamundi tiene `publication: no-publicar`, que en la ruta actual produce una vista con `noindex`. Un plano de la villa será otra representación del mismo lugar.

## Preparar el lore para los lectores

- **Lore planetario.** `metadata/mundos/<mundo>/lore.md` guarda la referencia editorial con su estado y versión. Antes de producir una ficha pública, identifica el hecho que interesa al niño, qué imagen o acción lo hace comprensible y en qué sección existente encaja. Redacta el texto infantil por separado. Cada idea visible puede explicarse con una escena, una ilustración, una pregunta o una frase breve.
- **Decisiones y razones.** Guarda en `docs/` las alternativas, derivaciones que ayudan a entender una decisión, cambios de canon, estado cartográfico o dependencias de producción. Una nota útil registra el hecho, su alcance, el motivo, las fuentes y dónde se refleja en la web. En el cuento o ficha correspondiente se conserva el hecho visible. La biblia interna puede enlazar al lore canonizado y ampliar su contexto editorial.
- **Personajes.** Reutiliza el ID en `cast` y las referencias. Un personaje nuevo que entra en el catálogo lleva ficha, retrato individual y cara frontal para las tarjetas. Comprueba que sus cuentos se vean en su ficha y que el lector siga entrando directamente en la historia.
- **Bestiario.** Registra el avistamiento en un bloque real y, para el descubrimiento, un área que encierre a la especie en la ilustración. La categoría, aspecto, comportamiento y ficha son comunes a sus cuentos. Cada avistamiento tiene su propio `target`. Consulta [design-bestiary-species](../../.agents/skills/design-bestiary-species/SKILL.md) cuando se produzca una lámina. El descubrimiento durante la lectura sigue el mecanismo del Bestiario.
- **Historia.** Conserva el lector y su acceso directo desde Cuentos. Desde otras secciones, enlaza al relato cuando aporte contexto concreto, como un avistamiento o una escena en el mapa. Asegúrate de que se pueda abrir sin cuenta, recoger objetos ni completar un porcentaje.

### Cosmoteca

| Pestaña existente | Qué se prepara para los lectores | Ejemplo de Pendaria |
| --- | --- | --- |
| Así es | Una imagen y una frase sobre cómo se ve, dónde vive la gente o qué hace en su día a día. | Una vista de Villa a Medias y la explicación de que se construyó justo al sur del ecuador. |
| Leyes físicas | Una ley por idea visual, con un efecto que se pueda ver o imaginar. Los detalles van después, cuando el lector pide saber más. | Una campana cuyo sonido queda a medias. Un reloj que compara una hora de 50 minutos con un día de 23 horas. |
| Investigar | Una pregunta concreta y una acción para probarla, con instrucciones breves. | Pintar el norte y observar qué ocurre con el pigmento. |
| Notas de Luna | Lo que Luna ha observado y las preguntas que todavía se hace, en su voz. | «¿Por qué se apaga el color?» |

El cuerpo de un Markdown editorial se queda como referencia de trabajo. Adapta cada hecho en su pestaña y evita repetir el título del planeta o añadir grupos de enlaces sin una función en ese lugar. Las pestañas conservan la selección del planeta y muestran su propio contenido en el área de investigación. Para una ficha de fenómeno en el catálogo, registra el efecto, las condiciones, lo que queda abierto y las escenas que lo muestran.

La documentación define el criterio y el destino del contenido. Una petición de documentación se completa en Markdown y en las skills. La incorporación a la interfaz se hace cuando ese trabajo forme parte del encargo.

## Verificación

- `npm run validate` para esquema, IDs, archivos, referencias y correspondencia de las aperturas.
- `npm test` y `npm run test:maps` para contratos y regresiones de catálogo, lector, progresión y mapa.
- `npm run build` para generar las rutas cuando el encargo incluye integración. Comprueba la lectura directa del cuento desde una sesión sin progreso, en móvil y por teclado si cambia alguna interacción.
- Relee lo que el público ve y compáralo con la fuente editorial. Las pruebas detectan integridad de datos. La revisión humana comprueba que las acciones, la geografía, la voz, los límites del mundo y el desenlace sean coherentes.

Al crecer el catálogo, observa cuántos mundos se pueden localizar en cada vista, el coste del arte y la compilación, y las consultas que repiten la misma información. Conserva fuentes y relaciones estables para que una vista pueda evolucionar sin reescribir los cuentos. La órbita ilustrada de Cosmoteca dispone hoy de diez posiciones. Cuando esa vista resulte insuficiente, habrá que ampliar el acceso a los mundos desde la navegación existente.
