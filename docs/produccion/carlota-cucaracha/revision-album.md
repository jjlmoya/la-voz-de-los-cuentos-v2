# Revisión del reparto de Carlota

Las fichas de Carlota Cucaracha, Don Caracol y Doña Mariposa están integradas en el catálogo. Cada una tiene una historia personal, voz propia, seis curiosidades y ocho preguntas sobre sus gustos, hábitos y motivaciones, independientes de los argumentos.

## Caras y paso del tiempo

Las tarjetas y el álbum muestran cabezas frontales. Los archivos WebP de las caras tienen transparencia real. En el álbum, la capa gris de las primeras etapas es el rasca de la interfaz y desaparece al descubrirlas. Los retratos de cuerpo entero se conservan como archivos independientes.

Carlota aparece a los 1, 4 y 8 años. Para Don Caracol se propusieron 5, 18 y 40 años, y para Doña Mariposa, 5, 18 y 35. Las edades de los secundarios son propuestas editoriales para el álbum de esta adaptación. En las caras de Don Caracol cambian las proporciones de la cabeza y los tentáculos. Doña Mariposa pasa de oruga a mariposa.

## Fuentes de producción

- [Fichas y metadatos de ilustración](perfiles-revisados.json) es la fuente de `generar-fichas.py`.
- [Encargos vigentes](prompts-retratos.json) reúne las indicaciones de los retratos.
- [Registro de generaciones](retratos-generados.jsonl) conserva los encargos históricos.
- [Originales de la revisión](originales-revision-album.zip) contiene los PNG de las seis caras nuevas y las cuatro escenas corregidas.
- [Pruebas del álbum](../../../scripts/carlota-characters.test.mjs) comprueba las caras, su transparencia y la coincidencia entre las fichas y la fuente editorial.

La continuidad de las botas, las huellas y las posiciones junto al estanque se revisó en las aperturas corregidas. Las comprobaciones visuales de las fichas quedaron registradas en la bandeja de QA.
