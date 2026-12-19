# Imágenes pendientes de Tupi y su Sombrero

**Cola de producción · 30 imágenes definitivas pendientes.** La web usa maquetas. Este documento reúne los encargos para producirlas en una misma sesión cuando haya cuota. Cada casilla se marca tras revisar e integrar el archivo final.

## Preparación de la sesión

- Adjuntar directamente la [referencia visual](../../referencias/tupi-y-su-sombrero/tupi-referencia.webp) a cada encargo. Usar también los retratos aprobados como referencias de identidad en las siguientes imágenes.
- Generar una imagen por encargo. Revisar la primera de cada familia antes de continuar con el resto para evitar propagar errores.
- Las edades, cumpleaños y colores favoritos del álbum son propuestas editoriales. Confirmarlos antes de fijarlos como canon.
- No ejecutar los generadores de maquetas sobre archivos definitivos. Conservar los originales y preparar las exportaciones WebP según el contrato.

### Preparación del lote recibido

Guardar cada original con el número de su encargo y su extensión, por ejemplo `01.png`, `02.webp` y `09.png`. La lámina 09 necesita transparencia real. Después ejecutar

```sh
node scripts/preparar-lote-tupi.mjs carpeta-de-originales carpeta-nueva-de-revision
```

El preparador exige los 30 originales, comprueba el formato y la proporción cuadrada, convierte a WebP y genera un informe con las rutas de destino y las huellas de los originales. La carpeta de revisión debe ser nueva. Los archivos del catálogo permanecen intactos hasta la revisión visual. El [manifiesto del lote](lote-arte.json) contiene el orden y los destinos.

## Instrucción común para todos los encargos

Referencia directa: `docs/referencias/tupi-y-su-sombrero/tupi-referencia.webp`. Ceras y grafito grises sobre papel claro. Trazo discontinuo, blancos visibles y detalle selectivo. Roca abierta y bosque escaso. Evitar 3D, contorno vectorial uniforme, relleno integral y desenfoque.

Hechicero pequeño, espalda vencida, pelo oscuro en puntas, ojos caídos y boca de puntadas como motivo gráfico. Sin lesión ni explicación añadida.

Copa enorme torcida con espiral a la izquierda, ala caída a la izquierda y enrollada a la derecha, envés oscuro, ojos oblicuos y sonrisa de dientes triangulares. Ala de tres a cuatro anchos de cara. Mantener escala al apoyarlo o colgarlo.

Cabaña resguardada entre roca ramificada, puerta y perchero físicamente sostenidos. Mantener la orientación de estufa, banco, cama, puerta y percha. Grises del norte, sin color saturado ni flora o fauna añadidas.

Las escenas son cuadradas y ocupan toda la hoja. Evitar texto, marcas de agua y símbolos gráficos dentro de la anatomía. Los retratos se centran con margen suficiente para la tarjeta circular. La lámina de fauna usa fondo transparente real. Respetar el formato específico de cada encargo.

## Cola en orden

### 01. [ ] Retrato completo de Tupi

Destino: `metadata/tupi/personajes/tupi/imagenes/retrato.webp`.

Encargo: Retrato de cuerpo entero de Tupi sin llevar el sombrero. Está encorvado, con las manos descansando sobre las rodillas. Pelo oscuro en puntas, ojos caídos, boca de puntadas como motivo gráfico, ropa irregular y botas gastadas. Mostrar la silueta completa y el apoyo en el suelo. Tomar de la referencia el rostro y las proporciones, resolviendo la parte de la cabeza que allí tapa el ala.

### 02. [ ] Retrato completo de Sombrero

Destino: `metadata/tupi/personajes/sombrero/imagenes/retrato.webp`.

Encargo: Retrato del sombrero solo, apoyado sobre una superficie sencilla. Copa muy alta con espiral a la izquierda, ala caída a la izquierda y enrollada a la derecha, envés oscuro, ojos oblicuos y sonrisa triangular. Conservar su tamaño y silueta de la referencia. Sin cuerpo humano ni accesorios.

### 03. [ ] Cara actual de Tupi

Destino: `metadata/tupi/personajes/tupi/imagenes/cara.webp`.

Encargo: Cara frontal actual de Tupi, centrada y completa, sin sombrero. Ojos pesados y asimétricos, mechones oscuros y boca de puntadas. Completar la silueta superior del pelo sin inventar una herida. Encuadre cerrado con margen para tarjeta circular.

Referencias adicionales: retrato completo de Tupi.

### 04. [ ] Cara actual de Sombrero

Destino: `metadata/tupi/personajes/sombrero/imagenes/cara.webp`.

Encargo: Cara actual del sombrero en primer plano. Encuadrar juntos los ojos oblicuos y la sonrisa triangular, conservando el pliegue de la copa y suficiente ala para reconocerlo. Encuadre legible en una tarjeta circular.

Referencias adicionales: retrato completo de Sombrero.

### 05. [ ] Tupi a los 3 años

Destino: `metadata/tupi/personajes/tupi/imagenes/primera-infancia.webp`.

Encargo: Cara frontal de Tupi a los 3 años, propuesta. Mejillas redondas, ojos abiertos, pelo corto desigual y boca con el mismo motivo gráfico. Sin ropa adulta ni sombrero. Cambiar de verdad la proporción respecto a la cara actual.

Referencias adicionales: cara actual de Tupi.

Edad propuesta, pendiente de aprobación editorial.

### 06. [ ] Tupi a los 8 años

Destino: `metadata/tupi/personajes/tupi/imagenes/etapa-anterior.webp`.

Encargo: Cara frontal de Tupi a los 8 años, propuesta. Rostro más estrecho, mirada alerta y mechones que empiezan a caer. Mantener el motivo de la boca y los rasgos reconocibles. Sin sombrero ni ropa adulta.

Referencias adicionales: cara actual de Tupi.

Edad propuesta, pendiente de aprobación editorial.

### 07. [ ] Sombrero a los 4 años

Destino: `metadata/tupi/personajes/sombrero/imagenes/primera-infancia.webp`.

Encargo: Cara del sombrero a los 4 años desde su despertar, propuesta. Copa corta apenas curvada y ala sencilla, pocos dientes triangulares. Mantener el carácter de su mirada. Centrar la cara sin convertirlo en un rostro humano.

Referencias adicionales: cara actual de Sombrero.

Edad propuesta, pendiente de aprobación editorial.

### 08. [ ] Sombrero a los 14 años

Destino: `metadata/tupi/personajes/sombrero/imagenes/etapa-anterior.webp`.

Encargo: Cara del sombrero a los 14 años desde su despertar, propuesta. Copa más larga, una vuelta en el ala, ojos de lado y sonrisa triangular. Conservar el parentesco visual con el sombrero actual.

Referencias adicionales: cara actual de Sombrero.

Edad propuesta, pendiente de aprobación editorial.

### 09. [ ] Lámina de la araña de trama abierta

Destino: `metadata/mundos/pendaria/bestiario/arana-de-trama-abierta.webp`.

Encargo: Un ejemplar gris de ocho patas, sin rostro humano, junto a una pequeña tela abierta hacia un lado. Mostrar abdomen y patas distinguibles, con trazos de campo y poco sombreado. Fondo transparente real, sin marco ni texto. Conservar la anatomía visible en la apertura 03.

Referencias adicionales: apertura 03.

La especie y su avistamiento siguen en propuesta.

### 10. [ ] 01-el-norte · El norte

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/01-el-norte.webp`.

Encargo: Plano general exterior. Exterior lejano, vista desde la ladera. La roca se abre en dos brazos y deja libre el cielo. Tupi regresa sin el sombrero, pequeño a escala de la puerta, con un brazo lleno de leña. Sombrero dentro de la cabaña, fuera de campo.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 11. [ ] 02-el-dedo · El dedo frío

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/02-el-dedo.webp`.

Encargo: Plano detalle bajo. Detalle desde el suelo. La bota izquierda está apoyada y un dedo asoma por la suela rota. La leña queda junto a la entrada. Al fondo el ala del sombrero descansa en un gancho visible. Agujero en la suela izquierda.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 12. [ ] 03-la-aguja · La aguja

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/03-la-aguja.webp`.

Encargo: Plano medio lateral. Plano lateral de la mesa. Tupi, encorvado, sostiene aguja e hilo; el sombrero estira un ala desde el perchero hacia la bota. Taza a salvo junto al fuego. En el rincón superior derecho una araña gris de ocho patas descansa en una tela abierta. Agujero aún en la suela. Único avistamiento de araña.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 13. [ ] 04-el-traslado · El traslado

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/04-el-traslado.webp`.

Encargo: Plano detalle de contacto. Detalle del contacto. El ala toca el borde de la suela y después el de la taza; mostrar el único agujero ya en la taza. La gota cae dentro del cazo. La mano de Tupi sostiene la taza. Suela sana, agujero en la taza.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 14. [ ] 05-el-marco · El marco

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/05-el-marco.webp`.

Encargo: Contraplano desde fuera. Contraplano desde fuera. Tupi abre la puerta, el sombrero se estira desde el interior y toca con el ala el marco. Se ven las bisagras. El agujero se ensancha siguiendo el vano. Taza sana; agujero creciendo en el marco.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 15. [ ] 06-la-silla · La silla

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/06-la-silla.webp`.

Encargo: Plano abierto interior. Interior abierto. La puerta golpea la pared sin desprenderse de sus bisagras. Estufa apagada, silla deslizándose hacia las rodillas de Tupi, paño levantado por el viento. Agujero ocupa el hueco de la puerta; pestillo sin apoyo.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 16. [ ] 07-la-manta · La manta

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/07-la-manta.webp`.

Encargo: Plano bajo. Plano bajo desde el banco. Tupi recoge la silla y el paño; la tapa queda cerca de la cama. El sombrero se oculta bajo la manta, con solo la punta y dos dientes visibles. El hueco de la puerta permanece abierto.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 17. [ ] 08-la-tarde · La tarde

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/08-la-tarde.webp`.

Encargo: Plano lateral de la estufa. Lateral de la estufa al caer la tarde. Tupi sopla las brasas y la ceniza se le posa en el pelo. Luz rasante sobre la mesa, manta a un lado. Estufa con brasas; puerta abierta al viento.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 18. [ ] 09-la-tentacion · La tentación

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/09-la-tentacion.webp`.

Encargo: Plano sobre el hombro. Desde detrás del hombro de Tupi, mirar hacia la puerta y la bota sana junto a la cama. El ala del sombrero asoma bajo la manta. Tupi contempla trasladar el agujero a la copa.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 19. [ ] 10-el-ala · El ala

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/10-el-ala.webp`.

Encargo: Primerísimo plano. Primerísimo plano de los dedos de Tupi sosteniendo la punta temblorosa del ala. En segundo término quedan el marco y la bota sana. El lector puede tirar o soltar el ala. Ningún traslado todavía.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 20. [ ] 11-la-noche-del-silbido · La noche del silbido

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/11-la-noche-del-silbido.webp`.

Encargo: Plano medio en diagonal. Plano medio diagonal. Tupi tira del ala hacia el marco y la dobla hacia la copa. El sombrero intenta recogerla. La puerta cierra; el agujero queda alto en la copa. Rama de tirar. Un único agujero pasa del marco a la copa.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 21. [ ] 12-el-silbido · El silbido

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/12-el-silbido.webp`.

Encargo: Plano detalle de la copa. Detalle de la copa perforada, con la sonrisa vuelta hacia la pared. El silbido nace del agujero alto. Al fondo Tupi recupera el calor junto a la estufa. Agujero en la copa, sin remiendo todavía.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 22. [ ] 13-el-remiendo · El remiendo

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/13-el-remiendo.webp`.

Encargo: Plano de manos. Detalle de manos en la mesa. Tupi cose sobre la copa mientras el ala del sombrero sujeta el paño. Mostrar la última puntada y el borde de la costura. Paño en la copa; la bota sigue sana.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 23. [ ] 14-la-manta-compartida · La manta tendida

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/14-la-manta-compartida.webp`.

Encargo: Plano general quieto. Plano general quieto. Tupi tiende un extremo de la manta desde el banco hacia el sombrero colgado del gancho. El ala tarda en agarrarlo. Estufa encendida. Final de tirar. Copa remendada y puerta cerrada.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 24. [ ] 15-el-trato · El trato

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/15-el-trato.webp`.

Encargo: Plano medio a ras de manta. Plano medio a ras de manta. Tupi suelta el ala y trae la bota desde la cama al marco. El sombrero espera junto al hueco; el cojín cuelga del perchero. Rama de soltar. Agujero todavía en la puerta.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 25. [ ] 16-el-regreso · El regreso

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/16-el-regreso.webp`.

Encargo: Plano detalle del traslado. Detalle del traslado de vuelta. El ala lleva el agujero del marco a la suela. El viento hincha la copa y Tupi la sujeta. Mostrar marco recuperado y bota perforada. Un agujero vuelve a la bota. Pestillo recuperado.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 26. [ ] 17-la-costura · La costura

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/17-la-costura.webp`.

Encargo: Plano lateral de la mesa. Lateral de la mesa a la luz de la estufa. Tupi cose el paño a la suela de la bota; el sombrero sostiene el paño con el ala. Su boca queda libre para hablar. Paño en la suela, copa sin agujero.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 27. [ ] 18-el-viento-llama · El viento llama

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/18-el-viento-llama.webp`.

Encargo: Plano general desde la puerta. Plano general desde la puerta cerrada. Tupi y el sombrero comparten el banco junto a la estufa. El sombrero dobla un ala para hacer sitio. El viento queda fuera. Final de soltar. Bota remendada y puerta cerrada.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 28. [ ] Portada de saga

Destino: `metadata/tupi/imagenes/portada-saga.webp`.

Encargo: Composición propia del norte de Pendaria. Cabaña protegida por roca bifurcada, bosque escaso y cielo abierto. Tupi y su sombrero aparecen junto a la entrada, con su diferencia de escala clara. Reservar espacio de papel para la interfaz, sin letras.

Referencias adicionales: retrato completo de Tupi, retrato completo de Sombrero.

### 29. [ ] Portada del cuento

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/portada.webp`.

Encargo: Tupi junto a la puerta abierta sostiene la punta del ala. El sombrero se estira desde dentro hacia el marco. Un solo agujero ocupa el hueco de la puerta. Composición tensa, encuadre distinto al de saga, sin letras.

Referencias adicionales: apertura 10, retrato completo de Tupi, retrato completo de Sombrero.

### 30. [ ] Icono del Bosque de los Susurros

Destino: `metadata/tupi/imagenes/mapa-bosque.webp`.

Encargo: Cabaña pequeña entre dos brazos de roca abiertos. Bosque gris escaso, silueta reconocible al tamaño del icono del atlas. Composición centrada y legible sobre fondo transparente si lo admite el atlas. Sin personajes ni letras.

Referencias adicionales: mapa vigente de Pendaria, apertura 01.

## Integración y revisión al terminar

- Exportar WebP real con un máximo de 2200 píxeles por lado y 1536 KiB por archivo. Preparar con `node scripts/prepare-illustration.mjs <origen> <destino.webp>` y revisar con `node scripts/check-image-assets.mjs`.
- Sustituir las maquetas en sus destinos. Actualizar títulos, textos alternativos y encargos de las fichas para describir el arte real. Mantener las identidades de catálogo y las referencias cruzadas.
- Revisar la secuencia completa y ambas ramas. El sombrero nunca aparece puesto y separado a la vez. Comprobar el único agujero, sus traslados y el remiendo en la copa o en la bota según la ruta.
- Recalcular la zona de la araña sobre el arte de la apertura 03. Revisar las posiciones y tiempos de los sonidos gráficos de 06, 11 y 16. Comprobar las capas en movimiento reducido y con movimiento normal.
- Abrir los perfiles en móvil y escritorio. Revisar retrato, cara, tres edades, rasca, biografía y tarjetas. Comprobar el icono del mapa y la lámina del bestiario.
- Ejecutar `npm run lint`, `npm test`, `npm run validate`, `npm run test:maps` y `npm run build`. Recorrer ambos finales y registrar capturas y puntos pendientes en AI QA Inbox.

## Recursos ya preparados

Los tres sonidos gráficos transparentes (Fuuu, Chas y Fiiiiii) están en `metadata/tupi/imagenes/efectos/`. Revisar su contraste y posición sobre las láminas definitivas. Las maquetas de los estudios de edad sirven como guía de encuadre y no sustituyen los retratos originales.
