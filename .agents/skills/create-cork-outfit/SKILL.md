---
name: create-cork-outfit
description: Crea, ajusta o revisa prendas del armario del corcho de La Voz de los Cuentos, con dos capas transparentes por pieza y miniaturas táctiles.
---

# Vestir al corcho

## Ajuste y catálogo

- Amplía el catálogo por adición. Conserva cada variante existente, sus archivos, identificador y selección guardada. Si cambia el estilo, añade otra opción. Retira variantes solo por petición expresa.
- En ojos separa forma y tono. Redondo natural deja a la vista los dos botones originales del corcho sin superposiciones. Para otros colores conserva su textura y sus luces. Usa la misma paleta en paintButton y el retrato. Mantén los acabados mate y esmaltados como alternativas. Comprueba el encaje con gafas. Los dados sortean forma y tono por separado entre las opciones disponibles.

- Mide sobre el cuerpo original. El corcho es cilíndrico, sin cuello humano. A la altura de los hombros ocupa aproximadamente x=180–445. En el peto abre los tirantes hacia ambos extremos y conserva la posición de los botones, puños y bajo. Comprueba el hueco hasta el pecho sin filo blanco. Si el patrón tiene perneras, evita que asome el bajo de la camiseta entre ellas.
- Cambia el patrón entre vestidos. Alterna siluetas, cierres, tejidos y bolsillos. Reserva las variantes de color para elecciones explícitas como ojos y zapatos.
- Mantén seis grupos independientes en Wardrobe.astro. Gorro, vestido y accesorio se quitan al repetir. Ojos, zapatos y fondo siempre tienen un valor. Al cambiar una categoría conserva las otras cinco. Usa miniaturas centradas, texto mínimo, controles táctiles y nombres accesibles.
- Los colores de botones y zapatos pertenecen al cuerpo. Conserva textura, brillos y agujeros. Los ojos quedan debajo de las gafas. Comprueba ambos pies y ambos ojos con el avatar pequeño. Para calzado con silueta nueva aplica las dos capas de prenda.
- Los fondos son escenarios independientes. Compón en 4:5 con centro despejado, suelo al 84%, detalle en el perímetro y contraste en miniatura. Revisa el recorte del perfil. Mantén el teatro como base.
- Identifica cada recompensa por categoría y valor estable. Separa el aspecto equipado de la condición de desbloqueo. No atribuyas premios a cuentos o juegos sin una regla definida. Conserva los perfiles antiguos y el esquema de copia de seguridad.

## Control obligatorio antes de integrar

Para un ala ancha, separa el dibujo por la línea interior del ala y registra ambas mitades en el mismo rectángulo. Debe verse la parte trasera a ambos lados de la cabeza y desaparecer en el centro detrás del corcho. Comprueba que descansa justo sobre las cejas. Usa la silueta completa como miniatura si el frontal aislado queda incompleto. En petos revisa el hueco entre tirantes sin accesorios, sin doble escote ni camiseta base asomando.

Examina cada frontal aislado sobre transparencia y luego superpuesto al corcho. Rechaza y regenera cualquier pieza que incluya superficies posteriores, aunque al reducirla parezca aceptable. En sombreros descarta la boca elíptica, el forro, la cara inferior hueca y el pliegue trasero del ala. Pide una vista ligeramente elevada, con la superficie superior continua y el borde delantero más bajo en el centro. Solo la trasera puede cerrar el ala detrás de la cabeza.

En gafas usa la misma vista frontal para ambas capas. Centra las lentes transparentes en los botones (aprox. x=247 y 383, y=180). Prohíbe patillas largas de perfil, paralelas al plano de pantalla o desconectadas. Proyecta dos retornos cortos en espejo desde las bisagras hacia atrás y hacia dentro. Verifica que cada bisagra alcance el contorno lateral del corcho y que este oculte el extremo interior de la patilla. Si las varillas flotan, sobresalen como antenas o desaparecen por completo, corrige el ángulo o regenera.

Compara el montaje sin trasera y con ella a tamaño ampliado y real. Descarta duplicaciones y comprueba la continuidad de cada unión. Una trasera sutil es válida si respeta la oclusión. No reutilices una pieza rechazada en la miniatura.

Varía la posición de los accesorios. Alterna cara (gafas con patillas traseras y cristales transparentes), manos (objeto que pasa por detrás del puño con un detalle delante) y cuello. Mide los puntos de contacto sobre el corcho. Mantén visibles los rasgos y el agarre. Todos comparten la categoría accessory y se sustituyen entre sí.

1. Inspecciona apps/web/public/armario/corcho.webp y las prendas bordadas aprobadas. Usa imagegen con esas referencias. Conserva la textura artesanal de fieltro, la luz suave y la vista frontal. Genera solo la ropa en transparencia. Para un conjunto pide tres filas (vestido, gorro, accesorio), dos columnas (frente, detrás), márgenes transparentes y nada de texto, muñeco ni rejilla.
2. Cada prenda son dos capas que se montan a lados opuestos del corcho. La capa de detrás se dibuja y coloca detrás del cuerpo. El corcho queda entre ambas. La capa delantera se dibuja delante del cuerpo. No interpretes las dos capas como dos caras de una ilustración frontal ni como una parte delantera y una trasera de catálogo.
3. La capa trasera contiene solo las partes que deben desaparecer detrás del corcho y reaparecer por sus bordes: cintas, tirantes, contorno o extremos laterales. El centro oculto debe ser transparente. La capa delantera contiene la superficie visible que viste al corcho y cubre la prenda base donde corresponda. Ajusta cada silueta a la forma cilíndrica, anatomía, escala y punto de contacto del corcho. No dibujes un muñeco, una prenda flotante ni una prenda desplegada. En ropa de piernas, conserva visibles las piernas y los pies según la prenda. En un accesorio cruzado, pasa la correa por detrás y el objeto decorativo delante. No dupliques adornos.
4. Genera dos PNG transparentes por pieza, una imagen separada para cada capa, usando el mismo lienzo y coordenadas de montaje. Inspecciona ambas por separado y superpón la trasera, el corcho y la delantera en ese orden antes de integrarlas. Comprueba los bordes, la escala y las uniones. Rechaza y regenera si la pieza parece una pegatina, si la trasera no pasa por detrás del corcho o si se ve una placa posterior completa.
5. Mide los límites alfa sin cambiar el lienzo compartido. Exporta cada capa como nombre-bordado-detras.webp y nombre-bordado.webp. Usa la capa visible como miniatura recortada al contenido alfa y reutilízala para arrastrar.
6. En apps/web/src/components/Cork.astro respeta el orden traseras, cuerpo único, delanteras. Cada pieza comparte el mismo rectángulo de montaje [x,y,ancho,alto] para sus dos capas. Eje del corcho x=312. Ajusta al cuerpo real y revisa el resultado a tamaño de perfil y miniatura.
7. Registra identificadores y condiciones de desbloqueo en lib/wardrobe.ts. Cada cuento puede ofrecer una misión para encontrar un drop oculto; colócalo únicamente en una ilustración donde el objeto o prenda sea visible y pon el objetivo sobre ese elemento. Recogerlo completa esa misión y desbloquea la prenda asignada. Mantén el hallazgo en el progreso del lector y el aspecto equipado separado. No entregues la pieza solo por terminar el cuento.
8. Registra en Wardrobe.astro, scripts/cork.ts y lib/backup.ts. Una selección por categoría, con opción sin y soporte de perfiles previos. Conserva todas las prendas existentes.
9. Compara cada capa por separado y después el montaje trasera-corcho-delantera en /perfil/#armario. Revisa el punto donde asoma alrededor del corcho, la miniatura, el cambio exclusivo, deshacer y avatar pequeño. Verifica el desbloqueo y guardado con datos de prueba. Nunca sobrescribas el perfil del usuario al revisar.
