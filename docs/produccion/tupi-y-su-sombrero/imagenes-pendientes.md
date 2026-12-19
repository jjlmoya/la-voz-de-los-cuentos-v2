# Producción de imágenes de Tupi y su Sombrero

**Estado: completado · 30/30 imágenes integradas y verificadas.** Este documento conserva los encargos, destinos y continuidad aprobados. Las 18 aperturas ocupan página vertical 3:4; los retratos de perfil son recortes de cara con transparencia.

## Contrato de producción

- Adjuntar directamente la [referencia visual](../../referencias/tupi-y-su-sombrero/tupi-referencia.webp) a cada encargo. Usar también los retratos aprobados como referencias de identidad en las siguientes imágenes.
- Generar una imagen por encargo. Revisar la primera de cada familia antes de continuar con el resto para evitar propagar errores.
- Las edades, cumpleaños y colores favoritos del álbum son propuestas editoriales. Confirmarlos antes de fijarlos como canon.
- No ejecutar los generadores de maquetas sobre archivos definitivos. Conservar los originales y preparar las exportaciones WebP según el contrato.

### Preparación del lote recibido

Guardar cada original con el número de su encargo y su extensión, por ejemplo `01.png`, `02.webp` y `09.png`. La lámina 09 necesita transparencia real. Después ejecutar

```sh
node scripts/preparar-lote-tupi.mjs carpeta-de-originales carpeta-nueva-de-revision
```

El preparador exige los 30 originales, comprueba el formato y la proporción indicada por imagen en el manifiesto (cuadrada para perfiles, fauna, portadas e icono; vertical 3:4 para las 18 aperturas), convierte a WebP y genera un informe con las rutas de destino y las huellas de los originales. No recorta. La carpeta de revisión debe ser nueva. El [manifiesto del lote](lote-arte.json) contiene el orden, la proporción y los destinos.

## Instrucción común para todos los encargos

Referencia directa: `docs/referencias/tupi-y-su-sombrero/tupi-referencia.webp`. Ceras y grafito grises sobre papel claro. Trazo discontinuo, blancos visibles y detalle selectivo. Roca abierta y bosque escaso. Evitar 3D, contorno vectorial uniforme, relleno integral y desenfoque.

Hechicero pequeño, espalda vencida, pelo oscuro en puntas, ojos caídos y boca de puntadas como motivo gráfico. Sin lesión ni explicación añadida.

Copa enorme torcida con espiral a la izquierda, ala caída a la izquierda y enrollada a la derecha, envés oscuro, ojos oblicuos y sonrisa de dientes triangulares. Ala de tres a cuatro anchos de cara. Mantener escala al apoyarlo o colgarlo.

Cabaña resguardada entre roca ramificada, puerta y perchero físicamente sostenidos. Mantener la orientación de estufa, banco, cama, puerta y percha. Grises del norte, sin color saturado ni flora o fauna añadidas.

Las escenas ocupan toda una hoja vertical 3:4. Evitar texto, marcas de agua y símbolos gráficos dentro de la anatomía. Los retratos se centran con margen suficiente para la tarjeta circular y llevan transparencia real. La lámina de fauna usa fondo transparente real. Respetar el formato específico de cada encargo.

## Cola en orden

### 01. [x] Cara actual de Tupi

Destino: `metadata/tupi/personajes/tupi/imagenes/retrato.webp`.

Encargo: Recorte de la cara actual de Tupi, aislada y con transparencia real. Ojos pesados, pelo oscuro en puntas y pocas puntadas. Encuadre cerrado, sin cuerpo, ropa, sombrero ni fondo. Tomar directamente la referencia de identidad y completar el pelo que tapa el ala.

### 02. [x] Cara actual de Sombrero

Destino: `metadata/tupi/personajes/sombrero/imagenes/retrato.webp`.

Encargo: Recorte de la cara actual del sombrero, aislada y con transparencia real. Copa torcida, ojos oblicuos, sonrisa triangular y suficiente ala para reconocer su espiral. Sin escena, cuerpo humano ni objetos.

### 03. [x] Cara actual de Tupi · variante del álbum

Destino: `metadata/tupi/personajes/tupi/imagenes/cara.webp`.

Encargo: Cara frontal actual de Tupi, centrada y completa, sin sombrero. Ojos pesados y asimétricos, mechones oscuros y boca de puntadas. Completar la silueta superior del pelo sin inventar una herida. Encuadre cerrado con margen para tarjeta circular.

Referencia adicional: cara actual de Tupi con transparencia.

### 04. [x] Cara actual de Sombrero · variante del álbum

Destino: `metadata/tupi/personajes/sombrero/imagenes/cara.webp`.

Encargo: Cara actual del sombrero en primer plano. Encuadrar juntos los ojos oblicuos y la sonrisa triangular, conservando el pliegue de la copa y suficiente ala para reconocerlo. Encuadre legible en una tarjeta circular.

Referencia adicional: cara actual de Sombrero con transparencia.

### 05. [x] Tupi a los 10 años

Destino: `metadata/tupi/personajes/tupi/imagenes/primera-infancia.webp`.

Encargo: Cara frontal aislada de Tupi a los 10 años, con transparencia. Mejillas redondas, ojos más abiertos, pelo corto desigual y pocas puntadas. Conserva el color y un tratamiento cálido de cuento parecido al Finalizador. Sin ropa ni sombrero. La causa del cambio visual se explica más tarde en la historia.

Referencias adicionales: cara actual de Tupi.

Edad y continuidad visual fijadas por indicación editorial del autor.

### 06. [x] Tupi a los 18 años

Destino: `metadata/tupi/personajes/tupi/imagenes/etapa-anterior.webp`.

Encargo: Cara frontal aislada de Tupi a los 18 años, con transparencia. Ya casi sin color: sobre todo grafito y ceras grises, con un rastro mínimo de pigmento. El trazo empieza a deshacerse como el actual; conserva algo de color y juventud en ojos y pelo. Sin sombrero.

Referencias adicionales: cara actual de Tupi.

Edad y evolución visual fijadas por indicación editorial del autor.

### 07. [x] Sombrero de hace miles de años

Destino: `metadata/tupi/personajes/sombrero/imagenes/primera-infancia.webp`.

Encargo: Cara aislada del sombrero de hace miles de años, con transparencia. Feliz, vivaz y puntiagudo; copa alta y torcida, ala que se curva en espiral. Tiene color propio, sin copiar la paleta ni los rasgos de Llamarada. Solo tomar de ese universo la sensación alegre, mágica y aventurera. Acabado 2D mate, sin efecto 3D ni silueta de seta.

Referencias adicionales: cara actual de Sombrero.

Etapa y dirección visual fijadas por indicación editorial del autor.

### 08. [x] Sombrero de hace cientos de años

Destino: `metadata/tupi/personajes/sombrero/imagenes/etapa-anterior.webp`.

Encargo: Cara aislada del sombrero de hace cientos de años, con transparencia. Mantiene color y una silueta claramente alta y puntiaguda; sonrisa amable, ojos alegres y ala espiralada. Ilustración de cuento cálida inspirada en el estilo del Finalizador, plana y mate, sin modelado 3D. Su aspecto aún conserva más gracia que el sombrero actual.

Referencias adicionales: cara actual de Sombrero.

Etapa y dirección visual fijadas por indicación editorial del autor.

### 09. [x] Lámina de la araña de trama abierta

Destino: `metadata/mundos/pendaria/bestiario/arana-de-trama-abierta.webp`.

Encargo: Un ejemplar gris de ocho patas, sin rostro humano, junto a una pequeña tela abierta hacia un lado. Mostrar abdomen y patas distinguibles, con trazos de campo y poco sombreado. Fondo transparente real, sin marco ni texto. Conservar la anatomía visible en la apertura 03.

Referencias adicionales: apertura 03.

La especie y su avistamiento siguen en propuesta.

### 10. [x] 01-el-norte · El norte

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/01-el-norte.webp`.

Encargo: Plano general exterior. Exterior lejano, vista desde la ladera. La roca se abre en dos brazos y deja libre el cielo. Tupi regresa sin el sombrero, pequeño a escala de la puerta, con un brazo lleno de leña. Sombrero dentro de la cabaña, fuera de campo.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 11. [x] 02-el-dedo · El dedo frío

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/02-el-dedo.webp`.

Encargo: Plano detalle bajo. Detalle desde el suelo. La bota izquierda está apoyada y un dedo asoma por la suela rota. La leña queda junto a la entrada. Al fondo el ala del sombrero descansa en un gancho visible. Agujero en la suela izquierda.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 12. [x] 03-la-aguja · La aguja

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/03-la-aguja.webp`.

Encargo: Plano medio lateral. Plano lateral de la mesa. Tupi, encorvado, sostiene aguja e hilo; el sombrero estira un ala desde el perchero hacia la bota. Taza a salvo junto al fuego. En el rincón superior derecho una araña gris de ocho patas descansa en una tela abierta. Agujero aún en la suela. Único avistamiento de araña.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 13. [x] 04-el-traslado · El traslado

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/04-el-traslado.webp`.

Encargo: Plano detalle de contacto. Detalle del contacto. El ala toca el borde de la suela y después el de la taza; mostrar el único agujero ya en la taza. La gota cae dentro del cazo. La mano de Tupi sostiene la taza. Suela sana, agujero en la taza.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 14. [x] 05-el-marco · El marco

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/05-el-marco.webp`.

Encargo: Contraplano desde fuera. Contraplano desde fuera. Tupi abre la puerta, el sombrero se estira desde el interior y toca con el ala el marco. Se ven las bisagras. El agujero se ensancha siguiendo el vano. Taza sana; agujero creciendo en el marco.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 15. [x] 06-la-silla · La silla

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/06-la-silla.webp`.

Encargo: Plano abierto interior. Interior abierto. La puerta golpea la pared sin desprenderse de sus bisagras. Estufa apagada, silla deslizándose hacia las rodillas de Tupi, paño levantado por el viento. Agujero ocupa el hueco de la puerta; pestillo sin apoyo.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 16. [x] 07-la-manta · La manta

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/07-la-manta.webp`.

Encargo: Plano bajo. Plano bajo desde el banco. Tupi recoge la silla y el paño; la tapa queda cerca de la cama. El sombrero se oculta bajo la manta, con solo la punta y dos dientes visibles. El hueco de la puerta permanece abierto.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 17. [x] 08-la-tarde · La tarde

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/08-la-tarde.webp`.

Encargo: Plano lateral de la estufa. Lateral de la estufa al caer la tarde. Tupi sopla las brasas y la ceniza se le posa en el pelo. Luz rasante sobre la mesa, manta a un lado. Estufa con brasas; puerta abierta al viento.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 18. [x] 09-la-tentacion · La tentación

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/09-la-tentacion.webp`.

Encargo: Plano sobre el hombro. Desde detrás del hombro de Tupi, mirar hacia la puerta y la bota sana junto a la cama. El ala del sombrero asoma bajo la manta. Tupi contempla trasladar el agujero a la copa.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 19. [x] 10-el-ala · El ala

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/10-el-ala.webp`.

Encargo: Primerísimo plano. Primerísimo plano de los dedos de Tupi sosteniendo la punta temblorosa del ala. En segundo término quedan el marco y la bota sana. El lector puede tirar o soltar el ala. Ningún traslado todavía.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Tramo común.

### 20. [x] 11-la-noche-del-silbido · La noche del silbido

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/11-la-noche-del-silbido.webp`.

Encargo: Plano medio en diagonal. Plano medio diagonal. Tupi tira del ala hacia el marco y la dobla hacia la copa. El sombrero intenta recogerla. La puerta cierra; el agujero queda alto en la copa. Rama de tirar. Un único agujero pasa del marco a la copa.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 21. [x] 12-el-silbido · El silbido

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/12-el-silbido.webp`.

Encargo: Plano detalle de la copa. Detalle de la copa perforada, con la sonrisa vuelta hacia la pared. El silbido nace del agujero alto. Al fondo Tupi recupera el calor junto a la estufa. Agujero en la copa, sin remiendo todavía.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 22. [x] 13-el-remiendo · El remiendo

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/13-el-remiendo.webp`.

Encargo: Plano de manos. Detalle de manos en la mesa. Tupi cose sobre la copa mientras el ala del sombrero sujeta el paño. Mostrar la última puntada y el borde de la costura. Paño en la copa; la bota sigue sana.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 23. [x] 14-la-manta-compartida · La manta tendida

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/14-la-manta-compartida.webp`.

Encargo: Plano general quieto. Plano general quieto. Tupi tiende un extremo de la manta desde el banco hacia el sombrero colgado del gancho. El ala tarda en agarrarlo. Estufa encendida. Final de tirar. Copa remendada y puerta cerrada.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de tirar.

### 24. [x] 15-el-trato · El trato

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/15-el-trato.webp`.

Encargo: Plano medio a ras de manta. Plano medio a ras de manta. Tupi suelta el ala y trae la bota desde la cama al marco. El sombrero espera junto al hueco; el cojín cuelga del perchero. Rama de soltar. Agujero todavía en la puerta.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 25. [x] 16-el-regreso · El regreso

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/16-el-regreso.webp`.

Encargo: Plano detalle del traslado. Detalle del traslado de vuelta. El ala lleva el agujero del marco a la suela. El viento hincha la copa y Tupi la sujeta. Mostrar marco recuperado y bota perforada. Un agujero vuelve a la bota. Pestillo recuperado.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 26. [x] 17-la-costura · La costura

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/17-la-costura.webp`.

Encargo: Plano lateral de la mesa. Lateral de la mesa a la luz de la estufa. Tupi cose el paño a la suela de la bota; el sombrero sostiene el paño con el ala. Su boca queda libre para hablar. Paño en la suela, copa sin agujero.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 27. [x] 18-el-viento-llama · El viento llama

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/18-el-viento-llama.webp`.

Encargo: Plano general desde la puerta. Plano general desde la puerta cerrada. Tupi y el sombrero comparten el banco junto a la estufa. El sombrero dobla un ala para hacer sitio. El viento queda fuera. Final de soltar. Bota remendada y puerta cerrada.

Referencias adicionales: referencia directa de la saga, apertura anterior de esta ruta, cuando exista.

Rama de soltar.

### 28. [x] Portada de saga

Destino: `metadata/tupi/imagenes/portada-saga.webp`.

Encargo: Composición propia del norte de Pendaria. Cabaña protegida por roca bifurcada, bosque escaso y cielo abierto. Tupi y su sombrero aparecen junto a la entrada, con su diferencia de escala clara. Reservar espacio de papel para la interfaz, sin letras.

Referencias adicionales: caras actuales de Tupi y Sombrero con transparencia.

### 29. [x] Portada del cuento

Destino: `metadata/tupi/cuentos/tupi-y-el-agujero-de-repuesto/imagenes/portada.webp`.

Encargo: Tupi junto a la puerta abierta sostiene la punta del ala. El sombrero se estira desde dentro hacia el marco. Un solo agujero ocupa el hueco de la puerta. Composición tensa, encuadre distinto al de saga, sin letras.

Referencias adicionales: apertura 10 y caras actuales de Tupi y Sombrero con transparencia.

### 30. [x] Icono del Bosque de los Susurros

Destino: `metadata/tupi/imagenes/mapa-bosque.webp`.

Encargo: Cabaña pequeña entre dos brazos de roca abiertos. Bosque gris escaso en un recorte panorámico de borde irregular, con fondo exterior transparente y sin tesela cuadrada. Legible al tamaño del icono del atlas. Sin personajes ni letras.

Referencias adicionales: mapa vigente de Pendaria, apertura 01.

## Integración y revisión realizadas

- Exportados 30 WebP, cada uno dentro del límite de 2200 píxeles por lado y 1536 KiB; check-image-assets pasa.
- Integradas las 30 imágenes en los destinos del manifiesto y actualizadas sus descripciones, textos alternativos y referencias.
- Revisada la secuencia completa y ambas ramas: un único agujero, estados finales coherentes y Sombrero nunca aparece puesto y separado a la vez.
- Ajustada la zona de la araña de la apertura 03 y comprobados los sonidos gráficos de 06, 11 y 16.
- Revisados ambos perfiles y álbumes; el mapa y la lámina del bestiario conservan sus transparencias.
- Pasan `npm run lint`, `npm test` (103 pruebas), `npm run validate`, `npm run test:maps`, `node scripts/check-image-assets.mjs` y `npm run build`. La revisión visual y el enlace de QA constan en [verificacion.md](verificacion.md).

## Recursos ya preparados

Los tres sonidos gráficos transparentes (Fuuu, Chas y Fiiiiii) están en `metadata/tupi/imagenes/efectos/`. Sus posiciones y tiempos se revisaron sobre las aperturas finales.
