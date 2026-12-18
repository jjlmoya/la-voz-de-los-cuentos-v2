# Vestuario de Carlota

El lector ofrece tres hallazgos independientes de los finales.

| Pieza de Corcho | Categoría | Apertura | Posición en la imagen |
| --- | --- | --- | --- |
| Sombrero de Carlota | Gorro | c02 | 39 %, 44 % |
| Vestido de hojas de Carlota | Vestido | c04 | 20 %, 53 % |
| Pala de corteza | Accesorio | r_pala01 | 52 %, 84 % |

La pala se encuentra en la ruta de corteza. Las otras dos piezas se descubren en las aperturas comunes. Al pulsar cada hallazgo se completa su misión y queda disponible en el armario.

Las capas delanteras, traseras y miniaturas están en `apps/web/public/armario/`. El script `preparar-vestuario.mjs` prepara las capas desde los archivos de `originales-vestuario/`. La colocación se define en `Cork.astro` y los desbloqueos en `apps/web/src/lib/wardrobe.ts`.

## Montaje sobre el corcho

La capa 1 queda delante del corcho y contiene la superficie visible. La capa 2 contiene los pliegues y extremos que asoman por detrás. En la pamela, la parte posterior del ala aparece detrás de la cabeza. Ambas capas comparten tamaño, posición e inclinación. En la pala, la mano tapa el tramo del mango que pasa por detrás.

La pamela queda centrada en el eje del corcho, con la inclinación de su propio dibujo. El vestido cubre la ropa interior desde el escote ancho hasta el bajo. Las hojas de los hombros quedan delante y los pliegues laterales asoman detrás. El script prepara también las miniaturas con ambas capas superpuestas.

## Generación del vestido

Se utilizó la herramienta integrada de generación de imágenes con transparencia y las referencias `vestido-carlota-referencia.webp` y `apps/web/public/armario/corcho.webp`. El texto enviado fue

> Redesign the isolated green felt dress in reference 1 to fit the wide cylindrical cork doll in reference 2. Output ONLY the single front garment, transparent background. Preserve its green felt, ivory braided edging and leaf embroidery. Essential silhouette: a broad straight-sided sleeveless dress, top edge spans 85-90% of the hem width, with a VERY SHALLOW wide open boat neckline, like a shallow downward curved line across the entire width. The empty area above that single front edge is transparent. There is NO back neckline, NO visible collar interior, NO circular neck hole, NO raised collar, NO shoulder capelets, NO sleeves, NO armholes in the front. The top left and right ends of the neckline are widely spaced at the sides of the wide cork body. The front fabric is solid and opaque from the neckline to the hem, with gentle folds and a slight flare at the hem. Full length, near rectangular slightly flared silhouette, approximately 1.3 times as wide as tall. The hem has subtle scallops and beautiful ivory leaf embroidery. The top edging follows the shallow curve, with no neck opening or fabric visible behind it. Straight-on orthographic front view. No doll, no arms, no hanger, no background, no white fabric, no text. This is a front overlay cutout for compositing over the doll.
