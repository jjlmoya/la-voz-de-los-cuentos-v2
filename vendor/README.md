# Paquetes de juegos

`gamebob-nora-violin-0.3.7.tgz` es un paquete generado con `npm pack` desde `D:/code/nora-violin/packages/game`, versión 0.3.7. Permite construir esta web sin acceso al repositorio privado vecino ni publicar todavía la librería en npm. Incluye runtime, tipos, estilos, imágenes WebP, grabaciones de violín y avisos de licencia.

Para actualizar: compila el repo del juego, incrementa su versión, ejecuta `npm pack --workspace @gamebob/nora-violin --pack-destination ../la-voz-de-los-cuentos-v2/vendor`, actualiza la dependencia de `apps/web/package.json` y la ficha editorial del juego, y ejecuta `npm install`. No edites el contenido del tarball; no reemplaces otra versión conservando el mismo número.
