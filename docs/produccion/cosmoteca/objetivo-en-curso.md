# Objetivo en curso: dejar la Cosmoteca finísima

## Propósito

Mejorar la página existente de la Cosmoteca en ciclos pequeños y verificables hasta que su diseño, comportamiento, rendimiento, accesibilidad y código estén a la altura del resto del proyecto. Cada ciclo debe entregar una mejora concreta, visible y mantenible; las decisiones aprobadas en ciclos anteriores se conservan.

El prompt operativo para iniciar cada ciclo está en [prompt-mejora-iterativa.md](./prompt-mejora-iterativa.md).

## Diseño y comportamiento aprobados

- La escena contiene nueve planetas que recorren órbitas elípticas inmóviles, con el Sol en un foco. Pendaria está en una órbita interior. Vastoria ocupa la órbita exterior y tiene el doble de diámetro orbital que Pendaria. Los otros siete cuerpos permanecen oscuros, sin etiquetas ni detalles visibles.
- Los planetas conocidos mantienen su movimiento orbital y rotación mientras están seleccionados. Siempre hay un mundo activo: al entrar sin un mundo válido en la URL se elige el primero disponible; clicar el mundo ya activo o pulsar Escape no borra la selección. Los enlaces con `?mundo=` válido conservan su selección.
- La selección se hace con clic. El primer plano muestra un cuarto continuo de la esfera en la esquina inferior izquierda: el borde del cielo oculta la mitad izquierda y la tarjeta inferior cubre la mitad de abajo. La etiqueta negra va detrás del globo, con espacio suficiente para leer el nombre. No se convierte la textura en una cuña.
- El primer plano de Vastoria puede tener escala y resolución propias sin alterar su diámetro en la escena orbital. Pendaria conserva su tamaño aprobado.
- Los cuatro controles son iconos para alejar, acercar, centrar y cambiar al siguiente mundo conocido. El zoom mantiene el Sol como ancla. El arrastre se limita para conservar la referencia visual; sin zoom, el gesto vertical de móvil desplaza la página.
- La rotación de las texturas se procesa en GPU, se limita a 20 fps y se pausa cuando el globo está oculto o fuera de pantalla. Se respeta `prefers-reduced-motion`.
- La página conserva el lenguaje gráfico nocturno e ilustrado de la Cosmoteca y su jerarquía actual de investigación. «Así es», las leyes físicas y las notas siguen siendo secciones independientes.

## Estructura mantenible

- `apps/web/src/pages/cosmoteca/index.astro` compone la página y conecta los datos.
- `apps/web/src/components/cosmoteca/SolarSystem.astro` presenta la escena y sus controles.
- `apps/web/src/components/cosmoteca/ResearchWorld.astro` presenta las secciones de investigación a partir de los datos del mundo.
- `apps/web/src/lib/cosmoteca-system-view.ts` prepara cuerpos orbitales y parámetros de previsualización para que la página solo componga módulos.
- Los módulos de `apps/web/src/scripts/cosmoteca-*.ts` separan cámara, selección, globos y pestañas de investigación.
- `apps/web/src/styles/cosmoteca-solar.css` y `cosmoteca-research.css` contienen estilos por área.
- Las dimensiones y órbitas viven en `apps/web/src/data/cosmoteca-system.ts`; los contenidos de cada mundo viven en archivos de datos propios. Los componentes no deben contener datos específicos de un planeta.

## Forma de trabajar

1. Revisa el estado actual del código y la página real antes de proponer una mejora. Comprueba los cambios locales, el objetivo y las capturas de QA recientes.
2. Elige un problema concreto por ciclo. Prioriza lo que afecte al encuadre, la comprensión, el uso táctil, el rendimiento o la facilidad de mantenimiento.
3. Implementa el cambio en el módulo adecuado, reutilizando datos y componentes. Conserva el canon y el diseño que ya están aprobados.
4. Comprueba la página existente `/cosmoteca/` en escritorio y móvil. Captura el mismo encuadre antes y después cuando exista una referencia fiable; nunca inventes una captura anterior.
5. Registra el resultado en AI QA Inbox con URL local exacta, una captura final, pasos claros y la captura anterior cuando corresponda.
6. Ejecuta lint, tests y build. Corrige los fallos causados por el cambio antes de cerrar el ciclo.
7. Haz un commit pequeño, completo y con mensaje convencional en inglés; pushea cada mejora terminada. Deja el árbol limpio antes de empezar otra.

## Fuera de alcance de cada ciclo

No crear páginas de preview. No cambiar el canon, las leyes, el aspecto aprobado de Pendaria o Vastoria, ni el contenido de los mundos para resolver un problema visual del sistema. No concentrar lógica, estilos o datos en un `index.astro` monolítico. No encadenar varias mejoras sin QA y commit entre ellas.

## Criterio de avance

La Cosmoteca se considera lista para una revisión cuando el ciclo no deja regresiones visuales o de interacción, la navegación mantiene el contexto del sistema, el rendimiento sigue siendo fluido en escritorio y móvil, la verificación pasa, la captura queda en QA Inbox y el cambio está pusheado. El objetivo puede continuar con una nueva mejora concreta tras esa revisión.

## Última inspección: 2026-12-18

- En el preview de Pendaria, el planeta permaneció seleccionado mientras orbitaba. El diario «Así es» conserva sus imágenes enmarcadas y el artículo de la ley del color muestra pruebas distintas en forma de recortes de campo. No encontré una regresión visual clara que justificara cambiar el diseño aprobado.
- En Chrome con viewport móvil de 390 × 844 px, el documento no presentó desbordamiento horizontal. A zoom normal, un gesto vertical desplazó la página 115 px sin borrar la selección. A zoom 1,25, el arrastre movió la cámara 30 px y Pendaria siguió seleccionada y visible; al límite del recorrido, los dos mundos conocidos seguían en el encuadre. A zoom 2, Vastoria ya quedaba fuera del cuadro antes de arrastrar por la ampliación centrada en el Sol.
- La captura móvil del ciclo anterior representa la misma interfaz sin cambios visuales; la nueva pasada aporta medidas de interacción, no una comparación de diseño.
- En tres segundos tras cargar la página, Chrome registró 70 ms de trabajo total de tarea y 2 ms de JavaScript. Esa muestra de emulación no mide el rendimiento de GPU ni representa un móvil de gama baja.
- El build pasó en la pasada anterior. Su aviso de chunk superior a 500 KB corresponde a `game.*` (698 KB); el módulo de la escena solar ronda 7,6 KB, así que ese aviso no identifica un cuello de botella de Cosmoteca.
- Siguiente foco concreto: medir esta composición transformada bajo CPU 4x y, si es posible, en un móvil físico. La emulación y el preview de escritorio no bastan para asegurar la cadencia en un dispositivo lento.

## Iteración: diferir las prendas inactivas del avatar global — 2026-12-18

- La carga fría en móvil mostró una causa ajena al sistema solar: el avatar de Cork vive en la cabecera compartida y su SVG enlazaba todas las prendas del armario, aunque permanecieran ocultas. La muestra anterior registró 2.856.276 bytes en total y 2.409.050 bytes de imágenes bajo emulación de red lenta.
- `Cork.astro` conserva la ruta de cada prenda en `data-src`; `dress()` asigna `href` solo al elemento activo y lo retira de las piezas ocultas. El vestidor y los retratos siguen usando la misma función para cargar una prenda al seleccionarla.
- El avatar incluye 29 rutas de imagen distintas. El conjunto que aparece seleccionado enlaza seis imágenes de ropa y la imagen base. Las otras 22 rutas inactivas suman 1.386.100 bytes en disco; esto estima el recurso que se evita solicitar y no se presenta como una medida de transferencia posterior.
- El DOM del preview confirmó que las prendas no activas carecen de `href` y que las seleccionadas mantienen su enlace. Capturas del mismo estado inicial en 1440 × 1000 y 412 × 915 px conservaron la composición aprobada de la escena solar y el avatar.
- Captura final adjunta en AI QA Inbox. La medición móvil de cadencia GPU y tareas largas continúa en la iteración siguiente.

## Iteración: medir WebGL y los bloqueos en móvil — 2026-12-18

- Medí la página real en primer plano, en `/cosmoteca/?mundo=pendaria`, a 390 × 844 px y DPR 1, con Pendaria activa y la vista en la parte superior. La prueba de 5 s con CPU 1x produjo 80 llamadas de dibujo por cada uno de los dos globos orbitales y la vista previa; la mediana entre dibujos fue 50,3 ms, el percentil 95 fue 121,9 ms y el mayor intervalo fue 150 ms. Diecisiete intervalos superaron 75 ms y seis superaron 100 ms.
- En una segunda prueba de 5 s con emulación de CPU 4x, la vista previa registró 83 dibujos, mediana 50,6 ms, percentil 95 94,5 ms y máximo 116,5 ms. Esta emulación de Chrome orienta el diagnóstico; no equivale a medir un teléfono físico.
- Las consultas `EXT_disjoint_timer_query` no marcaron resultados inválidos. El tiempo GPU mediano por dibujo fue 0,007 ms y el percentil 95 0,009 ms en los globos orbitales; la vista previa marcó 0,005 ms y 0,007 ms respectivamente. El `PerformanceObserver` no registró tareas largas durante las muestras.
- Hubo entradas `long-animation-frame`, pero con `blockingDuration` de cero y sin scripts atribuidos; el inicio de render aparecía tarde respecto al comienzo del frame. La evidencia no señala `drawArrays` ni tareas JavaScript como causa del vaivén, y no permite atribuirlo todavía a una regla CSS concreta.
- No hice cambios visuales ni ajustes especulativos de animación. Captura móvil final adjunta en AI QA Inbox. Próximo paso: registrar una traza de Chrome del mismo estado y viewport para distinguir animación CSS de órbitas, composición del fondo y presentación del navegador.

## Iteración: componer las órbitas con transformaciones — 2026-12-18

- La traza inicial completa del preview, con Pendaria activa a 390 × 844 px y DPR 1, duró 3,2 s: 131 `DrawFrame`, 61 frames descartados y 277 eventos `Paint` que sumaron 45,158 ms; también registró 283 tareas de rasterizado por 13,016 ms. La página animaba la posición de cada cuerpo con CSS `offset-distance`.
- `SolarSystem.astro` ahora conserva la geometría orbital existente y envía el movimiento al compositor mediante rotación de transformaciones. Una contra-rotación deshace la proyección elíptica en el globo para que su textura conserve forma redonda. Los nueve cuerpos siguen activos y los siete desconocidos mantienen su apariencia oscura.
- La traza final de 3,24 s con categorías enfocadas en frames registró 192 `DrawFrame`, 2 frames descartados y 18 tareas de rasterizado que sumaron 0,463 ms. Como las categorías capturadas difieren de la traza inicial, estos datos no son una comparación directa de pintura; sí confirman movimiento continuo con pocos frames perdidos en esa muestra.
- En móvil, los dos mundos conocidos conservan un objetivo táctil de 44 px mientras la esfera dibujada conserva su diámetro orbital. La prueba táctil seleccionó Pendaria y Vastoria; con `prefers-reduced-motion`, las animaciones de órbita y contra-rotación quedan apagadas. La interacción mantiene selección, URL y encuadre del preview.
- La captura final de 390 × 844 px y la referencia previa muestran la misma ruta, mundo seleccionado y posición de página. La captura de escritorio confirma el estado de Pendaria a 1440 × 1000 px. Ambas se adjuntan en AI QA Inbox.
- `npm run lint`, `npm test` (65 pruebas), `npm run build` y `git diff --check` pasaron. El build aún imprime el aviso previo de un chunk `game.*` superior a 500 KB, fuera de la escena solar.

## Iteración: conservar los mundos visibles al arrastrar — 2026-12-18

- En el preview interno, a 390 × 844 px y zoom 2, un arrastre horizontal podía sacar completamente del cuadro un planeta que ya estaba visible. El límite fijo de cámara no tenía en cuenta el tamaño ni la posición de las esferas.
- `cosmoteca-camera.ts` calcula una sola vez al inicio del gesto los límites posibles a partir de las esferas visibles y el Sol. El movimiento deja al menos media esfera dentro del área solar cuando el encuadre lo permite. Los planetas que ya estaban fuera de cuadro quedan libres para que se pueda desplazar la cámara hacia ellos. El cálculo no añade lecturas de layout por frame.
- En el navegador interno, la prueba de puntero a 390 × 844 px mantuvo Pendaria a la vista durante el arrastre al límite; cuando Vastoria entró parcialmente en el encuadre, un nuevo tirón no la expulsó del todo. La página no se desplazó y la selección se conservó. A 1440 × 1000 px, el arrastre también mantuvo los dos mundos visibles en el encuadre. Se comprobó además la selección de Vastoria, el control «Siguiente planeta», la URL y la continuidad de las nueve órbitas.
- En el preview interno a 390 × 844 px, las trazas de 3,2 s bajo CPU 1x y 4x dieron respectivamente 193 y 194 frames medidos: mediana 16,7 ms, percentil 95 de 16,9 y 16,8 ms, y máximos de 17,1 y 16,9 ms. No hubo intervalos superiores a 20 ms ni tareas largas. La prueba es emulación de CPU en escritorio, no una medición de teléfono físico. El navegador interno no permitió inyectar eventos táctiles, así que el arrastre se verificó con eventos de puntero a viewport móvil, no con un dispositivo táctil.
- El cambio afecta solo al control de cámara; no altera el aspecto estático aprobado. La captura móvil final de la misma ruta y estado se adjunta en AI QA Inbox, sin captura anterior porque esta iteración no cambia la composición visual.
- Siguiente paso concreto: verificar arrastre y gesto vertical en un teléfono físico con entrada táctil real.

## Iteración: permitir arrastrar desde el blanco táctil — 2026-12-18

- Al ampliar a 2x, el arrastre iniciado en el margen invisible de 44 px de un planeta no movía el sistema: `cosmoteca-camera.ts` descartaba todo `pointerdown` cuya ruta incluyera `.planet-world`. Eso hacía que el blanco grande facilitara tocar el planeta, pero bloqueara el gesto de cámara si el dedo empezaba ahí.
- El controlador ahora conserva el gesto como candidato y solo lo convierte en paneo al superar 6 px. Captura el puntero al empezar a moverse; un toque corto sigue llegando al botón y selecciona el mundo. Los botones de control quedan fuera del paneo. El cálculo de límites sigue haciéndose al inicio del gesto y no añade lecturas de layout durante el movimiento.
- En el preview interno, viewport CSS 390 × 844 y zoom 2, el repro inicial desde el margen de Vastoria no movía la cámara. Con el cambio final, el arrastre desde el margen de Pendaria movió la cámara 20 px, conservó la selección y dejó `scrollY` en cero. En esta vista, «Siguiente planeta» seleccionó Vastoria y actualizó la URL; los nueve cuerpos siguieron orbitando. En escritorio (viewport CSS observado 1309 × 909), un arrastre desde el margen de Pendaria movió la escena 40 px y conservó la selección. Los controles de zoom, centrado y siguiente mundo siguieron respondiendo.
- La interfaz estática no cambió. AI QA Inbox recibe una captura final de la misma ruta, con Pendaria seleccionada y zoom 1; no adjunto captura anterior porque no hay diferencia visual que comparar.
- El navegador interno no admite `Input.dispatchTouchEvent`; la prueba de movimiento usa puntero emulado en viewport móvil y no sustituye un teléfono físico. Siguiente paso concreto: probar en un móvil real los arrastres que empiezan sobre cada mundo y la selección por toque mientras orbitan.
- `npm run lint`, `npm test` (65 pruebas), la validación de contenido (135 entidades, 654 referencias cruzadas) y `npm run build` pasaron. El build conserva el aviso conocido del chunk `game.*` superior a 500 KB, fuera de la Cosmoteca.

## Iteración: medir cadencia tras el ajuste de cámara — 2026-12-18

- Revisé el preview interno en `/cosmoteca/?mundo=pendaria`, viewport CSS 390 × 844, Pendaria activa y zoom 1. Los nueve cuerpos orbitales seguían animándose, sin desbordamiento horizontal.
- Una muestra de `requestAnimationFrame` de 2,5 s dio 150 intervalos tanto con CPU 1× como 4×. En 1×: mediana 16,7 ms, percentil 95 16,8 ms y máximo 17,4 ms. En 4×: mediana 16,7 ms, percentil 95 16,8 ms y máximo 16,9 ms. Ninguna muestra superó 20 ms y `PerformanceObserver` no registró tareas largas durante esas mediciones.
- Esta emulación mide llamadas de animación en el navegador interno de escritorio; no mide presentación en pantalla ni GPU de un teléfono. No encontré una regresión de rendimiento que justifique tocar la animación.
- Dejé el resultado y los pasos de QA en AI QA Inbox, con captura del estado estático actual y sin captura anterior porque no hubo cambio visual.
- Siguiente paso concreto: repetir en un teléfono físico la selección por toque y el arrastre iniciado sobre los blancos táctiles, midiendo la presentación real de los nueve cuerpos.

## Iteración: comprobar movimiento reducido en móvil — 2026-12-18

- Verifiqué la ruta `/cosmoteca/?mundo=pendaria` a viewport CSS 390 × 844, con Pendaria activa y zoom 1. Al emular `prefers-reduced-motion: reduce`, las animaciones de órbita y contra-rotación quedaron en `none`, no hubo animaciones CSS activas y las posiciones de ambos mundos no cambiaron durante 700 ms. La URL y la selección se conservaron; `scrollY` quedó en cero y no hubo desbordamiento horizontal.
- Al restaurar `no-preference`, las animaciones `planet-revolution` y `planet-counterrotation` volvieron y las posiciones cambiaron durante los siguientes 700 ms. El código de los globos WebGL también escucha el cambio de la preferencia y cancela o reanuda su ciclo de dibujo.
- La prueba usa emulación de preferencia del navegador interno, no ajustes de sistema de un teléfono. No encontré una regresión que requiera tocar estilos o animación.
- Dejé los pasos de verificación en AI QA Inbox y mantuve las casillas pendientes para revisión humana.
- Siguiente paso concreto: probar en un teléfono físico la preferencia de movimiento reducido, la selección por toque y el arrastre desde el margen de los mundos.

## Iteración: arrastrar desde cualquier zona del cielo — 2026-12-18

- Al ampliar la escena, una parte vacía de `.cosmoteca-solar` quedaba fuera del rectángulo transformado de `.solar-system`. El controlador de cámara escuchaba solo en el escenario; por eso un arrastre que empezaba en ese cielo no llegaba al sistema.
- `cosmoteca-camera.ts` ahora escucha la rueda y el inicio del arrastre en todo el viewport solar, captura el puntero allí y mantiene el estado de paneo sincronizado en viewport y escenario. El encabezado y los controles quedan excluidos del arrastre. En `cosmoteca-solar.css`, el gesto vertical sigue disponible para desplazar la página con zoom normal; con zoom, el cielo se dedica al paneo.
- En el navegador interno, a viewport CSS 390 × 844 y zoom 2, arrastrar desde (200, 654), una zona vacía fuera del rectángulo del escenario, cambió `--view-left` de −121,8 px a −101,8 px. Pendaria siguió seleccionada, `scrollY` quedó en cero y el estado de paneo se limpió al soltar. Es una prueba de puntero en viewport móvil emulado, no entrada táctil física.
- En escritorio, viewport CSS 1440 × 1000, el arrastre de cielo desplazó la escena 32 px y el estado se limpió al soltar. El documento no desbordó horizontalmente; «Siguiente planeta» recorrió Pendaria, Vastoria y de vuelta a Pendaria; «Centrar» restauró zoom 1.
- El cambio no altera la composición estática aprobada. La captura final de Pendaria, zoom 1, se adjunta en AI QA Inbox; no hay captura anterior porque no cambió la apariencia.
- Siguiente paso concreto: confirmar arrastre y gesto vertical con entrada táctil real en un teléfono físico.

## Iteración: alinear el cursor con el zoom — 2026-12-18

- En el preview interno, el cursor calculado sobre la escena era `grab` tanto a zoom 1 como a zoom 2, aunque la cámara solo acepta paneo cuando el zoom supera 1,02. El gesto normal vertical sigue reservado al desplazamiento de página.
- El escenario ahora presenta cursor normal en el estado inicial y cambia a `grab` al activar el zoom; durante el paneo conserva `grabbing`. La vista previa del planeta, los controles y la composición no cambian.
- Antes del ajuste confirmé el comportamiento en la página real: zoom 1 mostraba `grab` y `is-zoomed=false`; a zoom 2 el cursor de viewport y escenario era `grab`; «Centrar» restauró zoom 1. La verificación posterior confirma cursor normal en zoom 1 y `grab` en zoom 2. La captura del navegador interno no incluye el puntero del sistema, así que la entrada de QA valida este detalle mediante hover en el cielo.
- Siguiente paso concreto: confirmar gestos táctiles y cursor/arrastre con interacción física en un dispositivo móvil; no había dispositivos conectados durante esta pasada.

## Iteración: mantener visible el planeta con foco de teclado — 2026-12-18

- En el preview interno a 390 × 844 px y zoom 2, Tab desde Pendaria daba foco a Vastoria mientras su objetivo quedaba totalmente fuera de pantalla (`x = −50,1` a `−6,1 px`). La esfera no recibía el foco visible y la cámara no se movía.
- `cosmoteca-camera.ts` escucha el foco de los botones de mundo y, si el planeta enfocado queda fuera del viewport, ajusta la cámara dentro de los mismos límites seguros usados para el paneo. El foco no selecciona el mundo ni cambia la URL; el ajuste ocurre una vez al recibir foco y no añade trabajo a cada frame orbital.
- En el mismo estado, Tab dejó Vastoria visible (`x = 6,0` a `50,0 px`), con Pendaria aún seleccionada, `scrollY = 0` y `scrollTop` solar en cero. Enter seleccionó Vastoria y actualizó `?mundo=vastoria`; su posición pasó de `x = 225,2` a `240,9 px` en 900 ms, señal de que continuó orbitando. No hubo errores de consola.
- El cambio no altera la composición estática. La captura estándar de Pendaria, zoom 1, queda en AI QA Inbox; las instrucciones piden verificar el foco con teclado porque la captura no muestra el anillo del puntero/foco.
- Siguiente paso concreto: comprobar arrastre táctil, selección y foco en un teléfono físico; no había un dispositivo conectado a esta sesión.

## Iteración: conservar el anillo de foco al escalar — 2026-12-18

- En el navegador interno, a viewport CSS 390 × 844 y zoom 2, el botón de Vastoria mide unos 46 px en pantalla frente a 549 px en su caja sin transformar. Un anillo fijo de 2 px se reducía a menos de un cuarto de píxel.
- `cosmoteca-solar.css` compensa grosor y separación del anillo con `--ui-scale`, así mantiene unos 2 px de borde y 7 px de aire en pantalla. `cosmoteca-camera.ts` incluye ese anillo al calcular el margen para el foco, de modo que quede dentro del encuadre cuando la cámara pueda ajustar su posición.
- En el preview interno con movimiento reducido y zoom 2, Tab dejó el anillo claramente visible sobre Vastoria; Pendaria siguió seleccionada y la URL conservó `?mundo=pendaria`. La captura de pantalla muestra el anillo con unos 2 px de grosor. La emulación móvil y de movimiento reducido no reemplaza una prueba en teléfono físico.
- No adjunto captura anterior: no existía una imagen fiable del mismo estado con el foco de teclado antes del ajuste. La captura final de la escena está en AI QA Inbox y los pasos piden repetir Tab con zoom 2.
- `npm run lint`, `npm test` (65 pruebas), validación de contenido y `npm run build` pasaron. El build mantiene el aviso conocido del chunk superior a 500 KB, fuera de la Cosmoteca.
- Siguiente paso concreto: comprobar selección, foco y paneo por teclado en un móvil físico con teclado externo.

## Iteración: ampliar los controles táctiles del HUD — 2026-12-18

- En la vista móvil de 390 × 844 px, los cuatro botones del HUD medían 42 × 42 px, mientras que los blancos de los planetas ya eran de 44 px. Ajusté solo el tamaño interactivo de los controles a 44 × 44 px; los iconos y el tamaño de escritorio se conservan.
- En el navegador interno, tras recargar `/cosmoteca/?mundo=pendaria` a 390 × 844 px, los cuatro botones computan 44 × 44 px y el documento mide 390 px de ancho sin desbordamiento; la barra queda a 12 px del borde derecho. La pestaña abierta antes de la recarga conservaba la hoja de estilos antigua de 42 px.
- `npm run build` pasó (incluye lint, tests y validación); `git diff --check` pasó. La ruta local responde HTTP 200.
- La captura `cosmoteca-hud-after.jpg` de la primera entrada QA está vacía y no sirve como evidencia visual. En el navegador interno, la activación del manejador de «Acercar» llevó el zoom a 1,25; «Siguiente planeta» seleccionó Vastoria y escribió `?mundo=vastoria`. Restauré Pendaria y zoom 1 al terminar. La emulación de puntero del navegador interno cayó fuera del botón aunque su centro estaba bien medido, así que la entrada de QA documenta el flujo y deja pendiente la prueba de toque en un teléfono físico; no afirmo que esa captura defectuosa muestre el HUD.

## Verificación posterior en el navegador interno — 2026-12-18

- Al recargar el preview y calibrar la emulación de viewport, los clics del navegador funcionaron. En el panel estrecho, el ancho CSS efectivo era 341 px; los cuatro botones computaron 43,99 × 43,99 px y no hubo desbordamiento horizontal. «Acercar» cambió el zoom a 1,25; «Siguiente planeta» seleccionó Vastoria y actualizó `?mundo=vastoria`. «Centrar» y otro avance devolvieron la vista a Pendaria y zoom 1.
- En escritorio, viewport CSS 724 px, los botones midieron 45,99 × 45,99 px. «Acercar» y «Siguiente planeta» también funcionaron; el ancho de documento siguió en 724 px. Dejé el preview en `/cosmoteca/?mundo=pendaria`, Pendaria seleccionada y zoom 1.
- La emulación del navegador no sustituye entrada táctil en un teléfono físico. La primera imagen `cosmoteca-hud-after.jpg` sigue vacía y no se usa como prueba.

## Hallazgo de QA: comparación del HUD inválida — 2026-12-18

- Comparé `cosmoteca-hud-before.jpg`, `cosmoteca-hud-after.jpg` y la imagen servida por la entrada de QA. Los tres archivos tienen el mismo SHA-256; el antes y el después no documentan el cambio de tamaño aunque el código y el navegador muestren 44 px tras recargar.
- Las nuevas capturas completas del viewport tampoco encuadraron el HUD y no se adjuntan como comparación. No se modificó el código de la interfaz por este hallazgo.
- Próximo paso concreto: recapturar solo la barra de controles desde el preview interno en el mismo viewport, verificando los límites del recorte en cada archivo; antes debe mostrar 42 px y después 44 px. Mantener la entrada anterior pendiente y no marcarla revisada.

## Corrección de evidencia del HUD — 2026-12-18

- Capturé dos PNG del mismo viewport del navegador interno (737 × 1136 CSS px), con Pendaria activa y zoom 1; recorté después la barra en el mismo rectángulo de 250 × 120 px. El estado anterior usa 42 px por botón y el posterior 44 px. Los hashes SHA-256 de los recortes son distintos y la diferencia se ve en la fila de iconos.
- Archivos para la entrada de seguimiento: `C:/Users/34677/AppData/Local/Temp/cosmoteca-qa-recapture/before-hud.png` y `C:/Users/34677/AppData/Local/Temp/cosmoteca-qa-recapture/after-hud.png`. El editor de AI QA no permite sustituir capturas; la entrada original permanece pendiente con sus archivos, y la nueva entrada adjunta la comparación corregida.
- La comparación ilustra el cambio de tamaño en la misma ubicación. La prueba interactiva responsive y la entrada táctil física se documentan aparte; esta captura no las sustituye.

## Iteración: pausar destellos fuera de pantalla — 2026-12-18

- La tarjeta «¿Adónde va el color?» tiene 16 destellos CSS que siguen animándose aunque la tarjeta está fuera del viewport inicial. En `ColorInvestigation.astro`, el estado inicial de esos destellos pasa a pausado; el módulo `cosmoteca-ambient-motion.ts` los activa con `IntersectionObserver` al entrar en pantalla y los pausa al salir. El contenido y su aspecto cuando está visible se conservan; con movimiento reducido, la regla existente sigue anulando la animación.
- En el preview interno, viewport móvil 390 × 844, CPU 4× y la misma categoría de traza de DevTools, la vista superior registró 17 eventos `UpdateLayoutTree` en 5 s con la tarjeta fuera de pantalla. Con la tarjeta visible y la animación activa registró 43; al pausar los mismos destellos sin mover la página visible, registró 2. La emulación no mide presentación en un teléfono físico ni tiempo GPU. El resultado acota recálculo de estilos al momento en que la tarjeta se muestra; no lo presento como una medida de FPS del dispositivo.
- Comprobé los estados fuera y dentro de pantalla en viewport móvil y normal, la vuelta a pausa al regresar arriba, `prefers-reduced-motion` (`animation-name: none`), la selección inicial de Pendaria, el control «Siguiente planeta» y la ausencia de desbordamiento horizontal en móvil. Dejé el preview en su estado inicial de Pendaria, zoom 1.
- Captura final de la tarjeta con destellos activos adjunta a la entrada de AI QA Inbox para `/cosmoteca/?mundo=pendaria`. No adjunto un antes: no se modificó la apariencia del componente y no había una captura visual previa comparable de ese estado.
- La prueba de movimiento y la emulación de CPU no reemplazan la entrada táctil y la cadencia en un móvil físico, que sigue como siguiente verificación cuando haya un dispositivo disponible.

## Iteración: solicitar los dibujos de los globos a 20 fps — 2026-12-18

- `cosmoteca-globes.ts` limitaba cada dibujo a 20 fps, pero volvía a pedir `requestAnimationFrame` en cada refresco del navegador mientras esperaba el siguiente intervalo de 50 ms. En la escena móvil observé tres globos en pantalla.
- En el preview interno, viewport 390 × 844 y CPU 4×, medí durante 5,025 s un total de 897 solicitudes de `requestAnimationFrame` (894 callbacks ejecutados) y 279 dibujos WebGL. El nuevo scheduler combina un temporizador corto con un único `requestAnimationFrame` cerca del siguiente intervalo de dibujo: en 5,023 s registró 312 solicitudes, 312 callbacks y los mismos 279 dibujos. Es un 65 % menos de solicitudes en esa muestra sin reducir el número de dibujos.
- En viewport normal 737 × 1136 y CPU 1×, tres globos visibles registraron 324 solicitudes y 288 dibujos en 5,013 s. La emulación no sustituye un teléfono físico ni mide la presentación de GPU.
- Con `prefers-reduced-motion`, la prueba no registró solicitudes ni dibujos durante un segundo y el CSS orbital quedó en `animation-name: none`; al restaurar la preferencia normal se reanudó el movimiento. «Siguiente planeta» seleccionó Vastoria y actualizó la URL; el siguiente avance restauró Pendaria.
- Captura final de la escena con Pendaria activa adjunta a la entrada de AI QA Inbox para `/cosmoteca/?mundo=pendaria`. No adjunto un antes: es un ajuste del scheduler y la posición animada no permite una comparación de fotograma fiable.
- La verificación en un móvil físico sigue pendiente; la captura y los resultados actuales proceden del navegador interno con emulación.

## Iteración: extraer la investigación por mundo y ajustar la etiqueta móvil — 2026-12-18

- `index.astro` reunía 121 líneas de composición con el render del diario, las leyes, las notas y el juego. La página ahora se limita a 27 líneas: `ResearchWorld.astro` renderiza las secciones a partir de datos tipados, y `cosmoteca-system-view.ts` prepara cuerpos orbitales y tamaños de previsualización. El catálogo del mundo sigue siendo el origen de la narración y la ciencia.
- En la inspección visual móvil de Vastoria, el rótulo negro se partía en dos líneas: el espacio visible después del planeta no alcanzaba para «Vastoria». El diámetro móvil ahora se limita al espacio disponible y el desplazamiento del rótulo se calcula desde ese diámetro, conservando el texto despejado de la esfera.
- En el navegador interno, las etiquetas de Vastoria quedaron en una línea, fuera del borde de la esfera y sin desbordamiento horizontal en las emulaciones solicitadas de 320, 360 y 390 px. El navegador reportó anchos CSS efectivos de 291, 327 y 355 px, respectivamente. En escritorio, el rótulo y el encuadre aprobado se conservaron; «Siguiente planeta» recorrió Vastoria y Pendaria con las URL correctas.
- Las pestañas de Pendaria mantuvieron el diario con ocho polaroids, las dos leyes y las notas. La selección inicial siguió en Pendaria. La prueba de puntero/zoom se ejecutó en escritorio; los controles de 44 px y ausencia de desbordamiento se midieron en la emulación responsive. No hubo teléfono conectado para entrada táctil física.
- `npm run build` pasó: lint, 65 tests, validación de contenido (135 entidades y 654 referencias cruzadas) y build Astro. Persiste el aviso conocido del chunk `game.*`, que no se solicita al abrir la Cosmoteca.
- Siguiente paso: probar toque y arrastre en un teléfono físico cuando haya uno conectado, especialmente con Vastoria seleccionada y su etiqueta móvil visible.

## Iteración: separar el título de los controles móviles — 2026-12-18

- La captura anterior de Vastoria a 390 × 844 mostraba que «Cosmoteca» quedaba parcialmente bajo el grupo de controles. En la emulación, el viewport CSS efectivo era 355 px: el título terminaba en x=129 y los controles empezaban en x=124.
- En `cosmoteca-solar.css`, el título reduce su tamaño en el breakpoint móvil. Hasta 340 px, los controles pasan debajo del título; conservan sus objetivos de 44 × 44 px.
- En el navegador interno, las emulaciones nominales de 390, 360 y 320 px dieron anchos CSS efectivos de 355, 327 y 291 px. No hubo colisión ni desbordamiento horizontal en ninguno; los controles midieron 44 × 44 px. En la vista normal de escritorio (737 × 1136 CSS px), tampoco hubo desbordamiento y el título permaneció separado de los controles.
- Comparación del mismo estado de Vastoria, ruta y viewport: `C:/Users/34677/AppData/Local/Temp/cosmoteca-vastoria-mobile.png` y `C:/Users/34677/AppData/Local/Temp/cosmoteca-mobile-heading-after.png`. La captura final conserva el nombre despejado y los cuatro controles visibles.
- La verificación usa emulación en el navegador interno, no un teléfono físico. El toque y el arrastre reales siguen pendientes cuando haya un dispositivo disponible.

## Auditoría: comprobar carga diferida y cuadros bajo CPU 4× — 2026-12-18

- En la página de Pendaria, el `PerformanceObserver` durante 3,5 s de emulación CPU 4× registró 210 callbacks de animación: mediana 16,7 ms, percentil 95 y máximo 16,8 ms; no hubo intervalos superiores a 25 ms ni tareas largas. La muestra sirve para detectar bloqueos del hilo principal durante esa pasada; no mide cuadros presentados por la GPU ni sustituye una traza visual en un teléfono.
- Las siete imágenes del diario y de las leyes de Pendaria tenían `loading="lazy"`, `naturalWidth` igual a cero y no aparecían en los recursos descargados mientras esos paneles seguían cerrados. No encontré una carga anticipada que justifique cambiar el comportamiento actual.
- No hice cambios de código: la auditoría no encontró evidencia para optimizar ni alterar el contenido. La captura del estado de Pendaria está adjunta en AI QA Inbox.
- Próxima prueba concreta: conectar un teléfono y medir en él la cadencia de la escena, el toque sobre ambos mundos, el arrastre iniciado desde el área táctil y el gesto vertical de página.

## Iteración: diferir las imágenes de la mochila cerrada — 2026-12-18

- En una carga fría de `/cosmoteca/?mundo=pendaria`, la mochila estaba cerrada y el navegador la presentaba con `display: none`, pero `inventory.ts` le asignaba `src` a todas las miniaturas durante el render inicial. Se descargaban `arco-de-nora.webp` (5.596 bytes) y `trenza-del-rey.webp` (162.354 bytes) antes de que alguien abriera el panel.
- El render del panel `#reader-backpack` ahora deja las URL en `data-src` mientras está cerrado y asigna `src` al abrirlo. Las raíces de inventario fuera de la mochila, como la del perfil, mantienen su carga inmediata; la mochila conserva las dos miniaturas y su detalle al estar abierta.
- En el preview interno de Pendaria, con caché desactivada, ninguna de las dos imágenes apareció en la red durante la carga fría. Al abrir la mochila, ambas se solicitaron, cargaron completas (640 × 110 px y 2.172 × 724 px) y la interfaz siguió mostrando los dos objetos. Cerré el panel y confirmé que su control seguía indicando «2 objetos».
- Captura comparable del estado inicial Pendaria seleccionado, mochila cerrada, en viewport 737 × 1.136: `cosmoteca-perf-audit.png` antes y `cosmoteca-backpack-lazy-after.png` después. La composición visual no cambia; el cambio reduce 167.950 bytes solicitados al inicio para los dos objetos actuales.
- Próxima prueba concreta: confirmar selección, gesto vertical y arrastre desde la pantalla táctil de un teléfono físico; la emulación del navegador no sustituye esa comprobación.

## Auditoría: medir la escena móvil bajo CPU 4× — 2026-12-18

- En `/cosmoteca/?mundo=pendaria`, con viewport CSS emulado de 390 × 844 px y CPU 4×, una muestra de cinco segundos registró 302 callbacks de `requestAnimationFrame` (301 intervalos), mediana de 16,7 ms, percentil 95 de 16,8 ms y máximo de 16,8 ms. `PerformanceObserver` no registró `longtask` ni `long-animation-frame` en esa muestra. Son intervalos de callbacks, no cuadros confirmados por la GPU.
- En la misma ventana temporal, las métricas de Chrome acumularon 2,123 s de tareas, 0,951 s de recálculo de estilos y 0,085 s de JavaScript. No permiten atribuir el recálculo a una animación concreta ni miden composición o presentación de GPU; la interfaz interna no devolvió eventos de traza de DevTools para ese periodo.
- Una carga fría con caché desactivada pidió 1.345.007 bytes en 24 recursos de imagen. Las dos imágenes de la mochila cerrada no aparecieron entre las solicitudes. La muestra no incluye limitación de red y sus bytes no representan una descarga móvil real.
- No cambié código: la medición no demuestra un bloqueo de hilo ni identifica un coste de GPU que justifique alterar órbitas o movimiento. AI QA Inbox guarda los pasos y una captura de referencia del estado inicial de Pendaria; no adjunto un antes porque no hubo cambio visual.
- Siguiente comprobación: aislar el recálculo de estilos con una comparación controlada entre movimiento normal y reducido, y obtener una traza de composición válida antes de proponer otra optimización.

## Iteración: pausar las órbitas cuando el sistema no se ve — 2026-12-18

- La comparación normal/reducido confirmó que el movimiento orbital coincidía con el recálculo de estilos medido: a 390 × 844 px y CPU 4×, cinco segundos con movimiento normal registraron 0,741 s de `RecalcStyleDuration`; con `prefers-reduced-motion`, las animaciones de órbita desaparecieron y la métrica quedó en cero. Los callbacks de animación se mantuvieron en ambos estados, así que no los interpreto como cuadros presentados.
- En una comparación consecutiva con la página desplazada hasta dejar `.cosmoteca-solar` fuera del viewport y las 16 estrellas de campo visibles, las 18 animaciones orbitales activas acumularon 1,196 s de recálculo de estilos y 2,434 s de tareas en cinco segundos. Al pausar solo esas 18 animaciones, el recálculo bajó a 0,495 s y las tareas a 1,416 s; las estrellas de campo siguieron activas. La muestra corresponde a un único par en Chrome con CPU 4×, sin traza GPU ni medición en teléfono.
- `cosmoteca-orbit-motion.ts` usa `IntersectionObserver` y `visibilitychange` para pausar las órbitas cuando el escenario queda fuera de pantalla o la pestaña se oculta. La regla de pausa vive en `cosmoteca-solar.css`; no modifica los datos orbitales, la selección ni el diseño.
- En el preview, al volver a la parte superior se reanudaron las 18 animaciones, Pendaria siguió seleccionada, la URL conservó `?mundo=pendaria` y la posición del planeta cambió durante los siguientes 700 ms. Con movimiento reducido, la animación orbital siguió desactivada. A 390 px de ancho no hubo desbordamiento horizontal.
- La captura final de Pendaria, visible y en el viewport normal, está adjunta en AI QA Inbox. No adjunto un antes: la pausa solo ocurre fuera de pantalla y no cambia la apariencia del estado capturado.
- Próxima comprobación: repetir la cadencia y los gestos en un teléfono físico y medir la presentación de GPU; el navegador interno no sustituye ese dispositivo.

## Auditoría: disponibilidad de dispositivo Android — 2026-12-18

- `adb devices -l` no encontró ningún dispositivo conectado. Hay AVDs `Pixel_7` y `Medium_Phone_API_36.1`, pero el Pixel 7 no arrancó con la configuración normal porque falta el controlador Android Emulator Hypervisor.
- Probé el mismo AVD con renderizado por software. El emulador informó 2.280,23 MB disponibles y exigió 7.372,80 MB para su partición de datos; terminó sin registrar dispositivo en ADB. No cambié la configuración del AVD ni el espacio del sistema.
- Por tanto, no hay una nueva medición de toque ni de cadencia en hardware Android. Las verificaciones móviles anteriores siguen siendo emulación de navegador en escritorio.
- Próxima comprobación: repetir la selección, el arrastre desde el área táctil y el gesto vertical con un teléfono Android conectado por USB; si se usa este preview local, reenviar el puerto 4321 con `adb reverse tcp:4321 tcp:4321`. Después medir la cadencia con movimiento normal y reducido.

## Auditoría: anunciar la selección de los mundos — 2026-12-18

- El árbol de accesibilidad del navegador interno presentó los controles de Pendaria y Vastoria como casillas. Revisé la fuente: `SolarSystem.astro` crea botones nativos con `aria-pressed` y `aria-controls`; `cosmoteca-selection.ts` mantiene el estado `aria-pressed` al cambiar de mundo. El árbol del navegador por sí solo no demuestra que un lector de pantalla los anuncie como casillas, así que no cambié el marcado.
- Para un único mundo activo, el patrón de botón con estado presionado coincide con el control implementado. La verificación que falta es oír el nombre, el rol de botón y su estado al recorrer Pendaria y Vastoria con un lector de pantalla.
- También intenté iniciar una copia aislada del AVD mediano en D, con partición reducida a 1,5 GB y renderizado por software. El emulador llegó a la fase de arranque, pero no registró un dispositivo ADB ni produjo una sesión táctil verificable.
- Próxima comprobación: verificar el anuncio de los botones con NVDA o un lector de pantalla equivalente y repetir la interacción táctil cuando haya un dispositivo Android disponible.

## Auditoría: disponibilidad de lector de pantalla — 2026-12-18

- La ruta de Windows Narrator existe, pero el lector no estaba ejecutándose. No encontré un ejecutable de NVDA u Orca ni un proceso activo de lector de pantalla. No medí el anuncio hablado, por lo que la entrada de QA permanece pendiente y el árbol del navegador interno sigue siendo una señal indirecta.
- Próxima comprobación: recorrer los botones de los planetas con Narrator o NVDA activo y confirmar el nombre, el rol y el estado presionado de Pendaria y Vastoria.
