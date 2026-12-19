# Verificación local

## Accesos

- [Cuento](http://localhost:4321/cuentos/tupi-y-el-agujero-de-repuesto/)
- [Apertura de la araña](http://localhost:4321/cuentos/tupi-y-el-agujero-de-repuesto/?hoja=03-la-aguja)
- [Saga](http://localhost:4321/sagas/tupi-y-su-sombrero/)
- [Mapa de Pendaria](http://localhost:4321/mundos/pendaria/)
- [Ficha de la araña](http://localhost:4321/bestiario/pendaria/arana-de-trama-abierta/)

## Comprobaciones

Se ejecutaron `npm run lint`, `npm test`, `npm run validate`, `npm run test:maps`, `node scripts/check-image-assets.mjs` y `npm run build`.

Se recorrieron los dos finales en Chrome con anchos de 1280, 950 y 390 píxeles. Se comprobó la persistencia tras recargar, el cambio de ruta al volver al ala y la lectura sin JavaScript. Con letra normal y extra grande se comprobó que el texto no se solapara con el número de página. Se descubrió la araña en escritorio y móvil sin abandonar el cuento. También se comprobó su ficha y la presencia del bosque en el atlas.

Las capturas de escritorio y móvil se añadieron a AI QA Inbox. La versión instalada de su CLI no ofrece el comando `doctor --previews`. Se comprobó directamente que la URL de previsualización responde con HTTP 200.

## Pendiente

Las imágenes son maquetas de composición con recortes de la referencia y esquemas de escenario. El arte original definitivo sigue pendiente para las 18 aperturas, las portadas, los retratos, el icono del lugar y la lámina de la araña. Al sustituirlas hay que revisar continuidad, encuadres y posición de la araña. La ficha de la especie sigue en estado de propuesta.

La herramienta integrada de generación de imágenes no está disponible en esta sesión. La alternativa de la guía de generación usa la CLI y requiere OPENAI_API_KEY y autorización explícita para ese modo. No se ha ejecutado.

La última revisión del relato aclaró el traslado del agujero, la recuperación de la bota y la función del pestillo. Se revisaron las preguntas de los personajes para evitar repeticiones.

## Revisión de perfiles y capas

Se añadieron álbumes de tres etapas en propuesta, con estudios de edad identificados como maquetas. En Chrome a 1280 y 390 píxeles se abrieron ambos retratos, se descubrieron las etapas por teclado y se comprobó su persistencia al recargar. Se comprobaron los sonidos gráficos de 06, 11 y 16 y el movimiento reducido. Las 18 aperturas tienen movimiento suave de grafito. Pasaron 102 pruebas, lint, validación, mapas, control de imágenes y compilación.

La [lista de imágenes pendientes](imagenes-pendientes.md) contiene los 30 encargos de arte definitivo.

## Preparación del lote

El [preparador](../../../scripts/preparar-lote-tupi.mjs) convierte originales recibidos a una carpeta nueva de revisión. Se verificó con 30 entradas sintéticas y pruebas de transparencia, formato, rutas y conservación de originales. Los archivos sintéticos se eliminaron al terminar. El catálogo conserva las maquetas.
