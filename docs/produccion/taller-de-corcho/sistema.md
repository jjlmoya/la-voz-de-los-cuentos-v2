# Sistema del Taller de Corchos

## Catálogo

Las piezas básicas del armario se definen en `apps/web/src/lib/wardrobe-pieces.mjs`. Las fichas físicas se vinculan por categoría y valor digital en `workshop-wearables.mjs`. El valor de la pieza conserva su identidad al guardar el armario. Las miniaturas reutilizan los archivos de `public/armario`.

Para añadir una pieza, registra su categoría, valor, archivo, nombre, tipo de patrón y las indicaciones de preparación y montaje. Añade el tipo de patrón en `wearable-patterns.mjs` si la pieza necesita una silueta nueva. Registra la ilustración en `WorkshopPieceArt.astro` y revisa las piezas adicionales del patrón. Las fichas se publican desde el catálogo de rutas de Astro.

Los fondos del armario son escenarios digitales y quedan fuera de las prendas físicas. Los ojos enlazan a la guía de pintura sobre corcho. Las recompensas del armario conservan sus condiciones de desbloqueo.

La única portada es `/taller-de-corcho/`. Ropa, Caras, Extremidades y Bases tienen sus propias secciones en la portada. Los accesos ilustrados saltan a la sección correspondiente sin filtrar las tarjetas. Todas las tarjetas abren directamente su tutorial y reservan la misma proporción de imagen. El marcapáginas muestra el progreso del corcho activo y la estrella indica que el proyecto está completo. En las guías ilustradas el enlace lleva al montaje guardado. Si cambió el tamaño y hay ajustes pendientes, aparece una regla y el enlace lleva a la plantilla para revisarlos. Materiales y Mis corchos quedan junto al título. Las antiguas rutas de catálogo y categoría redirigen a la sección correspondiente de la portada.

`npm run qa:wardrobe` recorre las opciones del armario en móvil y escritorio. Comprueba los enlaces de prendas, calzado y combinaciones de ojos. También verifica la respuesta del preview para las rutas físicas de las piezas y recompensas.

La prueba compara las imágenes de referencia de cada guía con el modelo del armario y comprueba sus miniaturas. Los colores de calzado y de la chaqueta violeta conservan el filtro del armario.

## Medidas

`workshop-profiles.mjs` normaliza la colección de corchos y migra las medidas anteriores. Se guarda el corcho activo, la cara elegida y los ajustes de cada guía en el almacenamiento del perfil del lector. Cada guía propone medidas iniciales y permite corregirlas. Las dimensiones se expresan en milímetros. Los tirantes, las patillas, las bandas y las copas tienen medidas propias cuando la pieza las necesita.

Al cambiar el contorno o la altura, aumenta la revisión de medidas del corcho. Los proyectos fotográficos reinician los pasos y conservan la lista de materiales. Las guías ilustradas guardan el progreso por corcho y pieza. Si hay ajustes manuales, revisa las medidas en la propia plantilla. «Confirmar» guarda el ajuste y «Restablecer» recalcula la propuesta para el tamaño actual. Cambiar de perfil actualiza el permiso de impresión y cierra cualquier vista previa anterior.

`PatternField.astro` presenta el nombre, la unidad y los controles táctiles. `mountPatternDials` emite el mismo evento de entrada que el teclado. En los pasos de medición, el campo empieza vacío hasta que se introduce el valor real. La tira de color muestra la longitud de corte. El amarillo representa los márgenes de los dos extremos del tirante o el solape de la banda y del collar. Por ejemplo, 67 mm de papel dan un tirante de 73 mm, una banda de 75 mm o un collar de 75 mm.

Comprueba los cambios de perfil con `node scripts/verify-legacy-journey.mjs`. Para probar la longitud de corte, los ajustes, la recuperación del progreso y el bloqueo de impresión, usa `node scripts/verify-craft-journey.mjs`.

`cork-measure-visual.mjs` dibuja una vista proporcional en la colección de corchos. El diámetro se estima dividiendo el contorno por π, con una sección circular aproximada. La vista se actualiza al editar las medidas y al cambiar de corcho.

## Caras

`face-designs.mjs` reúne formas, colores y expresiones. El enlace desde el armario transmite la forma y el color elegidos. La guía permite combinarlos y muestra cómo pintar los rasgos directamente en el corcho. La guía impresa sirve para practicar las proporciones. Las líneas discontinuas señalan los rasgos.

En la guía de la cara, «Cambiar cara» abre una vista previa con las opciones de pintura. La elección se guarda en el corcho activo y actualiza las imágenes, los materiales y la guía de dibujo. Al cambiar el diseño se reinician los pasos de la cara y se vuelve a pedir la pintura.

## Soportes

`support-geometry.mjs` calcula el largo del aro a partir del contorno inferior medido y añade el solape. El alto del collar incluye pestañas de 8 mm. Los refuerzos se ajustan a la pared del collar y necesitan espacio detrás sobre la plataforma.

La comprobación aproxima la huella del corcho a un círculo. Impide imprimir si el óvalo es demasiado pequeño para el aro y los refuerzos. Para corchos altos muestra una advertencia de proporciones. Comprueba el encaje con papel y la estabilidad del montaje real antes de usarlo.

La plantilla de plataforma incluye el círculo del aro y dos líneas traseras de colocación. Calca estas marcas en el óvalo superior. `supportPlacement` calcula las líneas a partir del contorno medido. La comprobación del fondo reserva espacio para los extremos de los refuerzos dentro del óvalo. El dibujo de colocación se actualiza al cambiar el tamaño de la plataforma.

En el paso de medición se pueden ajustar el ancho y el fondo de la plataforma. Los cambios se guardan por corcho y actualizan la plantilla y la cantidad de cartón. Al terminar, el lector comprueba el apoyo, la sujeción y la estabilidad. Revisar las medidas borra esas comprobaciones para repetirlas después del ajuste.

Las ilustraciones de soportes están en `SupportArt.astro`. `WorkshopPieceArt.astro` selecciona la ilustración de cada prenda. Cada componente muestra la vista final y los pasos de su montaje.

## Peto de jardín

`pinafore-pattern.mjs` define las piezas A cuerpo, B peto, C bolsillo y D tirantes en milímetros. El patrón imprime dos tirantes y marca los solapes de 3 mm. La muesca del cuerpo queda delante y sugiere la separación de las perneras. El cierre del cuerpo queda detrás del corcho.

`PinaforeArt.astro` utiliza las mismas formas para ilustrar el corte y las uniones. La guía recorre la costura del bolsillo, la unión del peto, el cierre y los tirantes. El ancho de los tirantes se comprueba respecto al peto. La prueba `npm run qa:print` incluye su salida A4.

## Plantillas

La vista previa permite ampliar las piezas o consultar una hoja completa. En montajes de varias hojas, elige cada hoja en la cuadrícula. Recorta los márgenes señalados en gris y alinea las cruces con la hoja contigua. La vista ampliada conserva intactos los datos enviados a imprimir.

`npm run qa:print:live` genera PDF desde el preview con el diálogo abierto. Recorre todas las guías, sus piezas adicionales disponibles y los soportes. Comprueba el número de hojas y mide la línea de control de 20 mm en la primera página. Requiere Chrome y las utilidades de Poppler. `npm run qa:print` comprueba los patrones de forma independiente.

Los patrones se calculan en `cork-patterns.mjs`, `cork-details.mjs` y `wearable-patterns.mjs`. La impresión usa hojas A4 con solape y una línea de control de 20 mm. La vista previa muestra el número de hojas y su posición. Selecciona A4 al 100 % en el diálogo de impresión y mide la línea de control. Las plantillas son puntos de partida y se comprueban con papel sobre el corcho antes de cortar el material definitivo.

## Referencia anterior de portada

La portada actual muestra las cuatro piezas. La ilustración anterior se retiró de los archivos públicos durante la optimización. Se generó tomando la portada anterior como referencia. El encargo usado fue el siguiente.

> Create a refined new version of this children's craft workshop illustration. Preserve its warm tactile watercolor and colored-pencil storybook style, charming art studio, felt swatches, scissors and sewing supplies, golden light, rich teal and berry colors. Main subject is a real cylindrical cork craft character wearing a stitched yellow felt crown and berry felt cape. Its simple eyes, smile and pink cheeks are PAINTED directly onto the bare cork, with no buttons on its face. The cork stands directly on a clearly visible broad oval double-layer corrugated cardboard platform with a snug short cardboard collar around its bottom and two small triangular rigid cardboard braces. The flat bottom of the cork rests on the platform. Absolutely no legs, no rope legs, no shoes, no feet. Short flat felt arms with felt mittens may extend from its sides. Show the whole craft and platform centered with enough breathing room for a landscape crop. Nearby paper pattern outlines and a fine paintbrush on the table. No text, lettering or labels. Landscape 3:2 composition.

## Brazos con manos

`arm-pattern.mjs` genera dos siluetas de mano en espejo y una banda de fieltro. Calca dos capas de cada silueta. Las marcas discontinuas señalan las uniones del cordón de algodón de 2 mm. Las marcas de la banda se sitúan a un cuarto y tres cuartos del contorno, con el cierre detrás. El largo de corte suma 6 mm al largo visible para las dos uniones.

`ArmsArt.astro` muestra el cordón entre las capas, las puntadas sobre la banda y el montaje en el corcho. Una persona adulta cose las uniones. La banda sujeta los brazos y el soporte rígido de la sección Bases mantiene el muñeco de pie. Comprueba el ajuste con papel antes de cortar el fieltro.

## Materiales y costuras

La sección `/taller-de-corcho/materiales/` reúne la guía ilustrada de costura, la prueba de adhesivo textil y los materiales para pintura y soportes. Las fichas con fieltro enlazan al tutorial de costura. `FeltJoinArt.astro` contiene las escenas reutilizables.

La corona usa cinco picos sobre el contorno efectivo. El patrón repite el perfil en el solape y marca dos líneas de costura separadas por el contorno del corcho. Al superponerlas, los picos coinciden. La plantilla incluye un rombo frontal para pintar y, cuando hay espacio suficiente, una línea inferior para bordar. `CrownArt.astro` muestra la decoración y la costura ampliada. `crownMaterialList` calcula el retal, las hojas y el hilo según las medidas. El progreso anterior conserva sus pasos y deja pendiente la nueva decoración.

## Chaqueta

`jacket-pattern.mjs` genera dos delanteros, espalda y dos mangas. Las curvas de la copa de manga son copias giradas de las sisas. Las piezas se unen por los bordes con puntadas de sobrehilado. El largo de manga se edita por separado. `JacketArt.astro` reutiliza las siluetas y muestra las uniones ampliadas.

## Vestidos bordados

`dress-pattern.mjs` genera un delantero y dos mitades de espalda con mangas cortas integradas. El contorno añade holgura y las mitades se solapan para retirar el vestido del corcho. Las líneas discontinuas del delantero sirven para bordar flores u objetos lunares y las de la espalda indican el cierre. `DressArt.astro` comparte las siluetas del patrón y muestra los detalles dorados. El valor `dressMotif` de la ficha selecciona la variante del armario.

El apartado de materiales incluye la puntada de sobrehilado. Los vestidos y la chaqueta enlazan a ella desde sus materiales.

## Capa de hojas de Carlota

La ficha enlaza la pieza del armario con una capa de fieltro verde y doce hojas de fieltro crema. `leaf-cape-pattern.mjs` genera el borde superior con solape, seis ondas y las plantillas B y C. Las rayas indican la colocación de las hojas, el borde decorativo y el cierre. El largo del cordón se calcula a partir del contorno superior y el solape.

`LeafCapeArt.astro` muestra cada uno de los siete pasos y `FeltSwatchesArt.astro` identifica los colores del material. Prueba primero el papel alrededor del corcho. Cose fuera del corcho con ayuda adulta y emplea el cordón únicamente como adorno.

## Chaleco de Tupi

`vest-pattern.mjs` genera dos delanteros en espejo, una espalda, un bolsillo, una presilla y un cierre enrollable. Las medidas del cuerpo determinan las sisas y el cuello. Los hombros y los laterales tienen bordes de igual longitud para unirlos con sobrehilado. Los bolsillos se colocan sobre las marcas y quedan abiertos por arriba.

`VestArt.astro` muestra ocho pasos, con ampliaciones de las puntadas y del cierre. Corta dos bolsillos y dos presillas. Una persona adulta cose las piezas y prepara el cierre de fieltro. Comprueba el encaje con papel antes de cortar.

## Calzoncillos del rey

`shorts-pattern.mjs` genera dos paneles iguales y una banda de cintura. La parte superior de cada panel se reparte sobre media banda. Las marcas circulares indican dónde pintar los lunares con pintura textil. Comprueba la pintura en un retal y sigue las instrucciones de secado del envase.

`ShortsArt.astro` muestra los ocho pasos, desde medir la cintura hasta deslizar la prenda sobre el corcho. `TextilePaintArt.astro` ilustra la pintura y el pincel. Los calzoncillos se colocan antes de montar el soporte rígido.

## Pañuelo dorado

`scarf-pattern.mjs` genera la banda del cuello, dos extremos en espejo y la tira que envuelve el nudo. El ancho de banda y el largo de los extremos se editan por separado. La banda incorpora un solape y marcas para el bordado.

`ScarfArt.astro` muestra el bordado y el montaje. Cose los extremos a un lado de la banda y envuelve esa unión con la tira del nudo. Deja un túnel para pasar el extremo libre al colocar el pañuelo.

## Gorro de mago

`wizard-hat-pattern.mjs` genera dos paneles de copa curvada, un ala anular, una cinta y dos tamaños de estrella para calcar. El hueco del ala y la base de la copa comparten el mismo contorno. El ancho radial del ala se ajusta por separado.

`WizardHatArt.astro` muestra el bordado, la copa y las tres capas del ala. Recorta el cartón de refuerzo ligeramente dentro del contorno del fieltro. Una persona adulta cose las uniones y comprueba el ajuste sobre el corcho.

## Comprobaciones

Las fotos del taller se sirven en WebP a 160 px para miniaturas, 480 px para pantallas pequeñas y hasta 900 px para el detalle. El navegador elige mediante `srcset`. Las pruebas de `scripts/craft-images.test.mjs` verifican formato, dimensiones, integridad y límites de peso. Para preparar nuevas fotos, añádelas a la ficha y ejecuta `node scripts/optimize-cork-images.mjs --write`. El comando sin `--write` muestra una simulación. El manifiesto evita recomprimir los archivos que ya están optimizados.

El recorrido carga la foto del paso activo al mostrarlo. Las miniaturas se cargan al entrar en la zona visible de la lista. `npm run qa:images` mide la transferencia real de imágenes con la caché desactivada en móvil y escritorio. Requiere el preview y Chrome instalado. Se puede indicar otro origen con `CORK_PREVIEW_URL` y otro ejecutable con `CHROME_BIN`.

Las marcas sobre las fotos de costura y soporte se definen en `craft-step-marks.mjs` con coordenadas de la imagen de 480 px. La leyenda explica cada línea. Se pueden ocultar y se conservan al ampliar la foto. Las caras personalizadas usan su propia geometría.

Ejecuta `npm run build` para revisar lint, pruebas, validación y compilación. Ejecuta `npx --no-install ai-qa-inbox doctor --previews` para comprobar los enlaces locales. Las capturas de referencia están en `qa/`.

Para comprobar la salida PDF ejecuta `npm run qa:print`. La prueba usa Chrome o Chromium y las herramientas `pdfinfo` y `pdftoppm` de Poppler. Si Chrome está en otra ruta, define `CHROME_BIN`. La prueba verifica el tamaño A4, el número de hojas y la línea de 20 mm en un PDF renderizado. Usa `KEEP_CORK_PRINT_CHECK=1` para conservar los archivos temporales.

Para comprobar rutas, navegación y ancho de pantalla ejecuta `npm run qa:responsive` con el preview en marcha. Usa Chrome o Chromium mediante `CHROME_BIN` si hace falta. `CORK_PREVIEW_URL` permite cambiar el origen y `CORK_SCREENSHOT_DIR` guarda una captura móvil de la corona.

## Recorrido infantil destacado

La portada ofrece cuatro proyectos iniciales. Cada proyecto abre su propio recorrido con materiales, una acción ilustrada por pantalla, navegación por pasos y resultado final. Todas las guías ilustradas se abren también desde esa misma portada.

`craft-projects.mjs` contiene las fichas, sus imágenes y las instrucciones. Las fotografías ilustrativas están en `public/taller-corcho/projects`. Para incorporar un proyecto, prepara primero las imágenes de cada acción, comprueba los materiales y registra el identificador de su guía y su ruta. La ficha debe usar la misma medida y el mismo patrón que la impresión.

`craft-journey.ts` guarda los materiales marcados, el paso actual y los pasos completados en el perfil del lector y del corcho activo. Volver a una pantalla conserva el avance. Reiniciar requiere confirmación. Los proyectos mantienen estados independientes. Los pasos se desbloquean en orden.

Cada herramienta se marca por separado. Los índices de la lista de materiales se guardan en el dispositivo. Para desdoblar una casilla, conserva su índice para el primer útil, añade los demás al final y migra los índices antiguos en `upgradeCraftJourneys`. La revisión `materialRevision` evita que al volver se marquen otra vez los útiles que se hayan desmarcado.

Al revisar el peto se introduce la longitud del papel y se guarda el largo de corte, con 3 mm en cada extremo. `cut-length.ts` comparte el cálculo y la tira ilustrada entre la revisión y el tutorial. El largo de la banda de los brazos se deriva del contorno medido. Al borrar el contorno se descarta también esa longitud. La lista de materiales usa la medida local de la banda o la base aunque difiera del contorno general del corcho.

El peto azul enlaza al modelo digital. Su girasol se pinta con tres rotuladores textiles. La guía de dibujo en `peto-decoration.mjs` se ajusta al bolsillo. La plantilla principal se calcula con las medidas del corcho. Los materiales se recalculan para el tamaño elegido.

## Verificación del recorrido

Con el servidor de desarrollo abierto, ejecutar `node scripts/verify-craft-journey.mjs`. La prueba usa Chrome sin interfaz y comprueba cuatro recorridos en 320, 390 y 1280 píxeles, la impresión, la recarga, las casillas de materiales y el reinicio. `npm run build`, `npm run qa:print` y `npm run qa:responsive` cubren el resto de las comprobaciones automatizadas.

Las imágenes son referencias visuales generadas. Queda pendiente comprobar las muestras físicas con corchos de varios tamaños y observar a familias siguiendo las instrucciones. Las personas adultas deben manejar las agujas y los cortes difíciles.

### Medición de tirantes en el recorrido

Antes de imprimir el peto, pasa una tira de papel desde el pecho sobre la parte superior del corcho hasta la cintura trasera. Mide hasta la marca en milímetros. El recorrido añade 3 mm a cada extremo y guarda el largo en los ajustes del corcho activo. La medida se puede revisar desde el diálogo de impresión.

La estimación inicial de `suggestedStrapLength` supone un corcho cilíndrico de tapa plana. La medida física tiene prioridad. La migración del recorrido conserva las acciones completadas antes de incorporar la medición.

### Medición de la base

El soporte destacado pide medir el contorno inferior con papel. El valor se guarda como `baseCircumference` en el corcho activo y determina el collar y las dimensiones sugeridas de la plataforma. Las tres plantillas se habilitan después de introducir la medida. Se pueden revisar desde el diálogo. El cálculo aproxima la huella a un círculo, por lo que un corcho irregular requiere probar el collar con papel y comprobar la estabilidad antes de cortar el cartón.

### Cara del armario digital

El enlace de los ojos transmite forma y color a la ficha de cara. El recorrido conserva la selección en el corcho activo y adapta las instrucciones, las pinturas y la guía de dibujo. Las referencias visuales muestran los rasgos directamente sobre el corcho. El paso de dibujo indica la distancia entre los ojos y desde el borde superior. La guía impresa sirve para comparar proporciones y no se pega a la cara.

### Brazos del recorrido destacado

El patrón imprime dos capas de cada mano y una banda. Primero se mide con papel el contorno a la altura de los brazos. El patrón añade el solape y sitúa los brazos en los laterales del contorno medido. Corta dos cordones de la longitud indicada, que incluye 3 mm en cada unión. Una persona adulta cose los cordones entre las capas, los fija a la banda y cierra el solape fuera del corcho. Prueba la banda y comprueba las costuras con un tirón suave.

Los recorridos anteriores conservan sus pasos para recuperarlos al confirmar el mismo contorno y largo de banda. Si cambian las dimensiones, el corte y el montaje quedan pendientes. Las fotografías de la medición se documentan en `imagenes-medida-brazos.md`.

### Seguimiento del catálogo

Las guías anteriores también guardan el paso actual y los pasos marcados como hechos por lector, corcho y guía. Se permite saltar entre pasos o ver la secuencia completa. El catálogo muestra el avance y el enlace para continuar. Al cambiar de corcho se recupera su propio recorrido. Los cuatro proyectos destacados usan el mismo estado que muestran sus tarjetas del catálogo.

La prueba `node scripts/verify-legacy-journey.mjs` comprueba la recuperación, el cambio de corcho y el estado de la tarjeta en móvil y escritorio.

En los cuatro proyectos destacados, la tira de miniaturas señala el paso actual y marca con una tilde los terminados. «Ver todos los pasos» abre la lista ilustrada. Solo se puede volver a los pasos realizados o abrir el siguiente. Al avanzar, la lista se repliega y el paso actual queda visible. La prueba `node scripts/verify-craft-journey.mjs` comprueba estos controles, el avance guardado y la recuperación en móvil y escritorio.

En las demás guías, la tira reutiliza los dibujos SVG del montaje y refleja los ajustes de la plantilla. «Hecho y seguir» registra el paso. La barra y las marcas muestran el avance guardado. `node scripts/verify-legacy-journey.mjs` comprueba las miniaturas y la recuperación del recorrido.

«Ampliar» abre la foto del paso en un diálogo. El detalle se carga al abrirlo y conserva la cara personalizada cuando corresponde. Al cerrar se recupera el foco del botón y se mantiene el paso actual.

Los pasos de corte enlazan a las plantillas. El paso de pintura del peto abre la guía del girasol a tamaño real. Su contorno discontinuo coincide con el bolsillo y permite alinear el dibujo. La prueba del recorrido comprueba que la flor queda dentro del contorno.

### Foto del recorte del peto

La herramienta integrada de generación de imágenes produjo la referencia, guardada en `apps/web/public/taller-corcho/projects/peto-recorte-v2.webp`. Se convirtió a WebP a 900 × 600. El encargo completo fue el siguiente.

> Create one photorealistic instructional craft photograph, landscape 3:2, macro overhead three-quarter view on warm beige woven linen, soft natural daylight, tactile dark denim-blue FELT. A single adult hand holds a flat WHITE PAPER sewing pattern against a blue felt sheet while small scissors cut the straight side. The paper pattern being cut is a long horizontal rectangular waist band, about 5 times wider than tall, with ONLY a tiny shallow V notch in the middle of its BOTTOM edge. Its TOP edge is straight horizontal. Absolutely no neck opening, no bib silhouette, no integrated garment, no clothes on a cork. On the linen behind it, separate small white paper templates are clearly visible: one small trapezoid bib, one tiny rounded pocket, two long narrow straight strips. Keep the cutting area and all pieces cleanly readable, realistic miniature craft scale, no text, no letters, no arrows, no graphics. Match an elegant children's step-by-step craft photography book. Frame the cutting action and the waist band prominently.

En el primer paso del peto, `pinaforePlacement` propone las alturas del borde delantero y de la cintura trasera desde la base del corcho. Reserva hasta 3 mm para el bajo cuando hay espacio. Si el patrón supera la altura disponible, se indica que hace falta otro corcho y se bloquean el avance inicial y la impresión. La medida del papel entre marcas determina el largo real de los tirantes.

## Navegación compartida

`WorkshopNavigation.astro` muestra el acceso al taller y las herramientas. `WorkshopHomeTile.astro` presenta todas las prendas y los proyectos con enlaces directos y una proporción de imagen de 3:2. Las tarjetas recuperan el progreso del corcho activo al volver desde el historial.

Las marcas sobre las fotografías se definen en `craft-step-marks.mjs` en coordenadas de 480 × 320. Revisa cada trazado sobre la fotografía y en la ampliación. En el bolsillo del peto, la línea verde sigue los lados y la base. La amarilla señala el borde que queda abierto. En los tirantes se marcan los puntos de unión.

La prueba `node scripts/verify-craft-journey.mjs` comprueba la sección activa, el proyecto destacado y la recuperación del progreso. La mochila del sitio queda fuera de las tarjetas y los controles del recorrido.

En la medición del peto se puede abrir «Ajustar el ancho de los tirantes». El dibujo indica qué dimensión se modifica. El máximo depende del ancho del peto y se redondea hacia abajo a décimas de milímetro. Si el ancho supera el máximo, se bloquean la impresión y el avance desde la medición. Cambiar el ancho o el largo obliga a repetir el corte y los pasos siguientes.

Al borrar una medida del papel o del contorno de la base se elimina su valor guardado. El recorrido vuelve a dejar pendientes el corte y el montaje. La impresión y el avance quedan bloqueados hasta introducir una medida válida. Los cambios de tamaño de la plataforma también requieren repetir el corte y comprobar la estabilidad.

## Materiales de las prendas del catálogo

Los accesorios de mano de tipo violín y pala usan `HandAccessoryArt.astro`. Las escenas muestran el papel de medida, la silueta, las capas y la unión a la mano de fieltro. El dibujo reutiliza el contorno de `makeWearablePattern`. Las medidas iniciales dependen de la altura del corcho y se pueden editar en la plantilla. Para añadir otra escena, incorpora su nombre a los pasos de la receta y al componente de ilustración. Comprueba el patrón y los materiales con `node --test scripts/hand-accessory.test.mjs`.

Los zapatos y las botas usan `FootwearArt.astro`. El par se calca en espejo. Las pestañas cosidas fijan las piezas a la plataforma rígida. El corcho descansa sobre la plataforma. Los contornos y las marcas de bordado se actualizan con las medidas. Comprueba las recetas con `node --test scripts/footwear-pattern.test.mjs`.

Los sombreros de paja y de Carlota usan `StrawHatArt.astro`. Cada escena tiene su dibujo de bordado, copa, ala, cinta o adornos. Las piezas planas proceden de `strawParts` y se actualizan al editar las medidas. La prueba de navegador recorre ambas guías y comprueba que cada escena contiene una ilustración.

La chistera y el sombrero de explorador usan `StructuredHatArt.astro` y `structuredHatParts`. El patrón de la chistera se imprime en dos partes. La cinta naranja se corta con las medidas indicadas. El sombrero de explorador incluye las marcas del solape y del borde doblado.

El lazo usa `BowArt.astro` y `bowParts`. Las piezas adicionales incluyen la banda y la estrella. Los pasos muestran el fruncido, la costura y el cierre. `node --test scripts/bow-pattern.test.mjs` comprueba la estrella y las medidas.

`wearable-materials.mjs` calcula el tamaño del fieltro y el número de hojas a partir del patrón. Las cantidades de colores y herramientas dependen del tipo de prenda. Al editar una medida, la ficha actualiza la lista. La búsqueda del catálogo incluye los materiales calculados.

`node --test scripts/wearable-materials.test.mjs` comprueba la lista para dos tamaños de corcho. `node scripts/verify-legacy-journey.mjs` comprueba la actualización y el restablecimiento desde la interfaz.

## Imágenes y medidas

La ficha de medidas reutiliza las fotografías del soporte. La ayuda muestra cómo marcar el contorno, medir el papel y medir la altura. La regla de la tercera imagen es una referencia gráfica.

Las miniaturas del armario y del catálogo usan versiones WebP de 160 y 320 px cuando existen. Para regenerarlas, ejecuta `node scripts/optimize-wardrobe-thumbnails.mjs --write`. El manifiesto y las pruebas verifican las variantes y sus límites de tamaño. Los originales grandes registrados se pueden comprimir con `node scripts/optimize-large-webps.mjs --write`. El manifiesto evita recomprimir archivos que no han cambiado.

## Colección de corchos

La página `/taller-de-corcho/medidas/` muestra los perfiles como tarjetas seleccionables. La ficha activa ofrece edición del nombre, controles de altura y contorno y vistas lateral y superior. Los cambios válidos se guardan en el dispositivo. Las vistas son aproximaciones circulares y las medidas se toman con papel sobre el corcho real. La misma interfaz se usa en las fichas de las guías. Eliminar un perfil requiere confirmación.
