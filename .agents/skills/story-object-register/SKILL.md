---
name: story-object-register
description: Consulta o actualiza el registro editorial de objetos de los cuentos, incluidas las piezas que se pueden encontrar o se han propuesto sin tener todavía un uso. Úsala antes de reutilizar un objeto en otro relato.
---

# Registro de objetos de cuento

El [registro editorial](../../../docs/editorial/objetos-de-cuentos.md) reúne objetos pendientes de uso y conserva las referencias cuando se incorpora su utilización. El [inventario del lector](../../../docs/inventario-del-lector.md) documenta la mochila que usa cada lector.

## Consultar

Lee el registro y contrasta el ID con las apariciones en `metadata/**/cuento.json`. Si te piden los pendientes, devuelve nombre, cuento de origen, rasgo distintivo y estado del hallazgo. Distingue una pieza prevista en un borrador de una que un niño ya puede recoger. Para valorar otro uso, comprueba qué ocurrió realmente con el objeto y si encaja en el nuevo relato aunque quien lee nunca lo haya encontrado.

## Registrar en un encargo editorial

- Añade una entrada cuando el encargo incorpore un objeto recogible con uso por decidir. Guarda ID, nombre, qué lo distingue, cuento y escena de origen, disponibilidad y enlace de respaldo. Identifica un hallazgo sin integración como `previsto`.
- Mantén el ID y el nombre del objeto cuando vuelva en otro cuento. Si se propone un uso, enlázalo al borrador y mantenlo como propuesta. Cuando el uso quede establecido, mueve la entrada a «Con uso registrado» y conserva la procedencia. Comprueba la custodia si el objeto ya está integrado.
- Los objetos que ya se usan pueden volver a aparecer. Consulta su definición en el catálogo y registra el segundo uso con su propia escena. Para decidir la rama participa el agente `bifurcaciones`. Para decidir qué se recoge, dónde y cuándo se usa participa `aventura_grafica`.

La recogida de un objeto sin un punto de entrega es una posibilidad editorial. El [contrato actual](../../../docs/editorial/contrato-del-cuento-ilustrado.md#objetos-mochila-y-uso-en-el-cuento) describe cuándo el hallazgo puede integrarse hoy. Esta skill mantiene el registro fuera de la interfaz del cuento.
