# Perfil y mochila del lector

El perfil vive en `/perfil/`. Reutiliza las lecturas `cuentos:libro:*` y los descubrimientos `cuentos:especie:*` existentes. El nombre opcional se guarda en `cuentos:perfil:v1`. Cada lector tiene un [almacén local](progreso-local.md) y puede vincularse a una [cuenta familiar](cuenta-familiar.md).

El nombre guardado sustituye a «Mi perfil» en la cabecera, el título del perfil y el título de la pestaña. Guardarlo cierra el formulario. La sección Cuentos muestra el porcentaje de cuentos terminados por saga; Bestiarios muestra el porcentaje de especies aprobadas encontradas por mundo. Cada colección enlaza con su saga o bestiario. Las colecciones vacías se muestran sin porcentaje.

El perfil se presenta como un cuaderno ilustrado. Los temas usan materiales y luz diferentes: biblioteca diurna y páginas claras en Día, pergamino y tonos ámbar en Papel, biblioteca nocturna y páginas azul oscuro en Noche. El arte diurno está en `apps/web/src/theme/imagenes/biblioteca-diurna.webp`; el nocturno reutiliza el recurso existente de la biblioteca. Las animaciones decorativas respetan la preferencia de movimiento reducido.

Hasta 1100 píxeles, la cabecera se reduce al logo, el acceso al perfil y un icono de navegación sin texto visible. Abre un bottom sheet con un diálogo modal nativo: el foco queda dentro, el contenido de fondo queda inerte y se bloquea su desplazamiento. Reúne la navegación, los temas y, durante la lectura, la opción de guardar el cuento. Se cierra al elegir una acción, pulsar Escape, tocar fuera o cambiar al tamaño de escritorio; al cerrar en móvil, el foco vuelve al icono. La animación respeta movimiento reducido.

La mochila está disponible en las páginas con navegación general y durante la lectura, incluido el modo de concentración. En las vistas inmersivas de mapas se conserva la interfaz propia del mapa. Se abre como un popover sin navegar, con búsqueda, filtros por mundo y detalle del objeto seleccionado. El mismo componente muestra el inventario dentro del perfil.

Los objetos se guardan en `cuentos:inventario:v1`. El primer objeto real es el arco de Nora, recogible sobre el banco de la panadería dentro de su cuento. Un contenido puede llamar a `collectInventoryItem` de `apps/web/src/lib/reader-inventory.ts`:

```ts
collectInventoryItem({
  id: object.id,
  title: object.title,
  description: object.description,
  world: world.title,
  image: object.publicImagePath,
  sourceHref: `/cuentos/${story.slug}/`,
  sourceTitle: story.title,
});
```

La imagen y el enlace de procedencia deben usar rutas locales que empiecen por `/`. El identificador evita duplicados. La función notifica el cambio para actualizar el contador y ambas vistas del inventario. Si el almacenamiento está bloqueado, los objetos se conservan en memoria durante la página actual.

La selección en la mochila permite consultar descripción y procedencia. Junto a Nora, el detalle del arco ofrece la acción explícita «Dar a Nora». Tocar la silueta de la ilustración únicamente abre el bocadillo, donde también se puede elegir «Dar a Nora» o «Recuperar arco». Recuperarlo lo devuelve a la mochila y selecciona el camino sin arco; puede entregarse de nuevo para visitar el otro camino. El contador y la lectura conservan cada cambio. La silueta permanece negra mientras Nora no tenga el arco, incluso si el lector lo lleva en la mochila. No hay controles dentro del texto narrativo.

La aventura de Nora se declara en `book.adventure` y cada hoja posterior a la decisión indica su `route`. Entregar el arco conduce a `con-arco`; continuar sin entregarlo conduce a `sin-arco`, incluso si el lector lo ha recogido. Ambas rutas tienen su propio final completo. La elección, las entregas y las hojas del recorrido se guardan con el progreso del cuento; las tarjetas calculan el avance sobre ese recorrido. «Leer otra vez» reinicia la elección y permite volver a encontrar el arco entregado. Los demás objetos de la mochila se conservan.

La versión interactiva del cuento es la 4; las lecturas de la versión 3 siguen en su clave anterior. La nueva narración se revisó con dos agentes dedicados a edición literaria y cuentos infantiles, manteniendo el humor del original y una extensión por hoja semejante. Las seis nuevas ilustraciones están en `metadata/finalizador/cuentos/la-cancion-de-nora/imagenes/`; los prompts y las rutas de los originales generados se registraron en `output/implementation/nora-art-manifest.json`.

## Zonas opcionales del mapa

La propiedad gates de MapExplorer asocia un mapa y un lugar a requisitos de cuento de origen y objeto o ruta. Se comprueban todos, en cualquier orden, sin impedir el acceso a un cuento. Un objeto prestado queda indisponible. Con consume se entrega al mapa, queda registrado en la mochila y la visita conserva la apertura. Sin consume basta con mostrarlo. Las partidas antiguas sin pruebas mantienen la zona oculta.

La llave de tres piedras vive solo en scripts/gates.test.mjs. El catálogo publicado no otorga esas piedras.
