# Infraestructura del universo

El objetivo es enriquecer el universo antes de publicar más cuentos: Cosmoteca, progreso de mundos y conexiones narrativas entre mundos. Las ilustraciones guían la experiencia; descubrir y experimentar siempre es voluntario.

## Progreso implementado

El mapa incluye un cuaderno plegable «Mi viaje». Abrir un punto del mapa registra la exploración de ese lugar, sin marcar su historia como leída ni sus misiones como terminadas. Los cuentos leídos conservan el criterio de finalización del lector existente. Las misiones y especies se consultan en sus registros actuales, sin duplicarlos. Se muestran porcentajes separados de exploración y finalización.

La finalización de localizaciones se deriva de sus requisitos actuales: cuentos ambientados allí o descubiertos en sus puntos de mapa, misiones de esos cuentos y especies con avistamientos en ellos. Los lugares padres incluyen el contenido de sus descendientes. Se exige además haber explorado la localización; un lugar sin contenido no se completa automáticamente. Añadir contenido deja de nuevo descubrimientos pendientes sin borrar los registros anteriores. El porcentaje general cuenta cada elemento, incluidas las localizaciones completadas, por igual.

Los juegos independientes del mundo se incluyen mediante su cuento. El juego del violín registra su finalización únicamente al recibir `onComplete` de su runtime; cargarlo, cerrarlo o cambiar de idioma no concede el avance. Este criterio indica terminar una sesión del juego, sin exigir una puntuación perfecta.

`packages/content/world-progress.mjs` calcula el avance sobre identificadores únicos del manifiesto del mundo. Ignora avances de elementos retirados y no presenta una colección vacía como completada. El porcentaje general pondera cada elemento disponible por igual. Las categorías sin contenido no aparecen.

`apps/web/src/lib/world-progress.ts` guarda lugares explorados y ofrece registros de leyes y juegos para sus futuras interacciones. Los identificadores son del catálogo; el almacenamiento es local a este navegador. Si el almacenamiento falla, las nuevas exploraciones se mantienen durante la página actual.

## Resultado de las ampliaciones

- La Cosmoteca es accesible desde la navegación y «Mi viaje». El mapa de mundos no enlaza a subpáginas de Cosmoteca.
- Las conexiones entre mundos tienen esquema, validación, consulta bidireccional y tarjetas ilustradas en el cuaderno. Se verificaron las cuatro variantes en un catálogo de ensayo completo de dos mundos, tanto en escritorio como en móvil y con navegación por teclado. El catálogo editorial actual solo contiene Pendaria; las conexiones reales se declararán al incorporar otros mundos, sin inventar destinos para rellenar la interfaz.
- Se revisaron escritorio, móvil, navegación por teclado, persistencia y los recorridos de descubrimiento, juego, entrega y recuperación.

## Conexiones entre mundos

Cada mundo puede declarar `connections` con identificador local único, título, descripción, `sourceStory` y `targetStory`. El cuento de origen debe pertenecer al mundo que declara la conexión; el de destino pertenece a otro mundo. Se conservan las referencias cruzadas a ambos cuentos en `references` del mundo. La consulta `connectionsForWorld` devuelve tanto conexiones entrantes como salientes; no es necesario duplicar la declaración en el destino.

- `personaje`: `subject` identifica una única ficha de personaje incluida en el reparto de ambos cuentos. Compartir un nombre no basta.
- `objeto`: `subject` es el identificador estable de un objeto interactivo definido en las aventuras de ambos cuentos con el mismo título. La mochila global conserva su identidad al cambiar de cuento. `deliveryStory` identifica el cuento que tiene prestado el objeto: otro cuento no puede entregarlo ni recuperarlo hasta que vuelva a estar disponible. Los préstamos antiguos sin custodio conservan su compatibilidad con el registro de entrega del lector. Reiniciar el cuento devuelve sus objetos prestados a la mochila sin recuperar objetos custodiados por otro cuento. Las etiquetas usan el título del objeto y el nombre del destinatario del catálogo.
- `fenomeno`: `sourcePhenomenon` y `targetPhenomenon` identifican fichas de Cosmoteca de los respectivos mundos, cada una con fuente en su cuento. La descripción explica la relación; no se presupone que tengan idénticas reglas.
- `relato`: relaciona los dos cuentos mediante la descripción editorial, sin imponer una continuación obligatoria.

No se añaden porcentajes ni obligaciones por visitar conexiones. Las tarjetas llevan ilustración del cuento de destino y enlazan a él. El catálogo real no muestra esta sección mientras no existan conexiones documentadas. Las pruebas cubren los cuatro tipos, los dos sentidos, referencias ausentes, identidades repetidas y falta de evidencia.

Las pruebas de custodia usan dos almacenes independientes sobre el mismo almacenamiento: entrega en el primer cuento, rechazo de duplicación y de transferencia en el segundo, recuperación en el primero y nueva entrega en el segundo.

`packages/content/testing/connected-universe.mjs` construye un catálogo completo de ensayo, pasa por `createCatalog` y conserva los cuatro tipos de conexión. En desarrollo, `/ensayo-universo/la-cancion-de-nora/` muestra las mismas tarjetas que el cuaderno; permite viajar a su contraparte y regresar. Se verificaron visualmente los dos sentidos en escritorio y móvil usando Enter. La compilación de producción devuelve cero rutas de ensayo y se comprobó la ausencia de `dist/ensayo-universo`. No se añade metadata editorial ni se publican mundos de prueba.

Las leyes del mundo se contarán en el manifiesto cuando se incorporen como contenido aprobado.

## Acceso desde los lugares

Los mapas enlazan a localizaciones y cuentos descubiertos; no generan subrutas de Cosmoteca.

En el lector se entregó el arco a Nora con Enter, se verificó la opción de recuperación y se recuperó el objeto con Enter. Una nueva entrega completó su misión. Al regresar al mapa se mostraron 9/9 huellas, exploración 100%, finalización 100%, misión 1/1 y localización 1/1. Esto verifica el recorrido real hasta completar una localización, además del cálculo aislado.

## Auditoría del objetivo · 11 de diciembre de 2026

| Requisito | Evidencia actual |
| --- | --- |
| Registro científico narrativo | La Cosmoteca de Pendaria se desarrollará dentro de la página principal, cuando se apruebe el worldbuilding. |
| Descubrimientos personales desde mapas | No hay enlaces a subpáginas de Cosmoteca desde los mapas. |
| Exploración y finalización de mundos | Porcentajes separados, siete categorías, requisitos derivados de cada localización y actualización al cambiar los registros existentes. Se verificaron estados parciales y 100% en navegador. |
| Localizaciones, cuentos, misiones, especies, leyes y minijuegos | Manifiesto del catálogo y almacenamiento existente; deduplicación, aislamiento entre mundos, contenido retirado y nuevos requisitos cubiertos por pruebas. |
| Personajes transversales | Misma identidad en ambos repartos; catálogo de ensayo completo y tarjetas verificadas en los dos sentidos. |
| Objetos reutilizables | Identidad compartida, una única entrada de mochila y custodia por cuento; pruebas de entrega en dos almacenes, rechazo de préstamos simultáneos y recuperación. Interacción real de entrega y recuperación verificada en el lector. |
| Fenómenos compartidos y relaciones narrativas | Tipos de conexión diferenciados con fuentes propias; validación y tarjetas comprobadas con dos mundos de ensayo. |
| Ilustraciones, texto mínimo y exploración voluntaria | Portadas y dibujo como primera entrada; notas extensas plegadas; cuaderno opcional; sin exámenes, puntuación mínima ni bloqueo de lectura por porcentaje. Revisado en escritorio y móvil. |
| Sistemas transversales y coherencia | Identificadores estables, manifiestos derivados, pruebas con dos mundos; se conserva la excepción de Gregorio y la autonomía de Nora. |
| Verificación técnica y publicación | 60 pruebas pasan; lint y 69 entidades con 364 referencias válidas; compilación de 22 páginas correcta; rutas de ensayo ausentes de `dist`. |

Las ampliaciones de infraestructura están implementadas y verificadas. No se han publicado otros cuentos ni añadido un segundo mundo editorial. Los datos y avances personales se guardan en este navegador; no se ha incorporado sincronización entre dispositivos, que no forma parte del objetivo.
