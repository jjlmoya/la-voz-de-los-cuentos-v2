# Paquetes de juegos

`gamebob-nora-violin-0.3.93.tgz` es un paquete generado con `npm pack` desde `D:/code/nora-violin/packages/game`, versión 0.3.93. Permite construir esta web sin acceso al repositorio privado vecino ni publicar todavía la librería en npm. Incluye runtime, tipos, estilos, imágenes WebP, grabaciones de violín y avisos de licencia. La portada tiene ilustración panorámica para escritorio y una composición vertical para el marco móvil, con Nora completa en una pose alegre dentro de un valle de fantasía. No hay farolillos decorativos en portada. El título se compone como texto real, en castellano o en inglés, sobre el cielo de la ilustración para mantenerlo legible y localizado. En móvil, la ilustración vertical reserva el espacio inferior para los controles y conserva visibles las botas de Nora. Una estela de pequeños destellos se mueve alrededor del violín en la portada, sin distraer de Nora y respetando movimiento reducido. Cada nota acertada muestra junto al punto de impacto una valoración inmediata (JUSTO/BIEN/PERFECTO o BAD/GOOD/PERFECT), sin perder la recompensa por acertar. La composición móvil se activa según el ancho real del marco del juego, no solo el ancho del navegador; el botón de idioma se aparta de la cruz de cierre para seguir accesible. En móvil, el paisaje panorámico extendido y suavizado rellena el espacio bajo la ilustración vertical. Las flechas de la guía rítmica mantienen una separación mínima dinámica y se ocultan por arriba cuando el carril no da espacio para mostrarlas sin solaparse. Las estrellas del final y de la lista de canciones comparten criterio, y cero aciertos no conceden una estrella. La primera canción jugable ahora es la adaptación instrumental para violín de «Queda mucho por bailar», con su motivo ascendente y descendente y métrica 6/8; tiene un identificador de progreso propio para no heredar estrellas de la canción anterior. En pantallas estrechas, el título largo de esa canción usa una letra compacta dentro de su tarjeta. El carril rítmico se estrecha en móviles pequeños para despejar la silueta de Nora sin reducirla. En ensayo se usa una variante de la plaza con farolillos apagados, y los farolillos individuales pasan de papel mate a luz dorada solo al ganar una recompensa. Si se recupera el sonido mientras se mantiene una nota larga, el violín vuelve a entrar sin perder el progreso de esa pasada. Su figura completa tiene mayor presencia en los paneles interiores. Las ilustraciones de Nora están optimizadas para móvil con transparencia preservada. La guía rítmica se oculta durante la pausa y Nora deja libre el carril de ritmo en móviles estrechos. La pantalla de canciones muestra a Nora con el violín en las manos, sin el violín duplicado sobre un soporte.

Para actualizar: compila el repo del juego, incrementa su versión, ejecuta `npm pack --workspace @gamebob/nora-violin --pack-destination ../la-voz-de-los-cuentos-v2/vendor`, actualiza la dependencia de `apps/web/package.json` y la ficha editorial del juego, y ejecuta `npm install`. No edites el contenido del tarball; no reemplaces otra versión conservando el mismo número.














## Entre colores

La web consume `@gamebob/entre-colores@0.3.0` directamente desde npm. El repositorio independiente `jjlmoya/laboratorio-del-color` publica mediante GitHub Actions con etiquetas `entre-colores-vVERSION` o ejecución manual. La Cosmoteca carga el paquete al abrir el experimento del color de Pendaria, con portada propia, cinco niveles, guardado local y selector de idioma en ajustes. El cambio de idioma mantiene el nivel pausado y el estado de la partida. Para actualizarlo, publica la nueva versión, espera a que se pueda descargar del registro y actualiza la dependencia y el lockfile con `npm install`.
