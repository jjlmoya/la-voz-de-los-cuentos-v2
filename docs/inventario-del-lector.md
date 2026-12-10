# Perfil y mochila del lector

El perfil vive en `/perfil/`. Reutiliza las lecturas `cuentos:libro:*` y los descubrimientos `cuentos:especie:*` existentes. El nombre opcional se guarda en `cuentos:perfil:v1`. Todo el progreso pertenece a este navegador; no se ha añadido autenticación ni sincronización.

El nombre guardado sustituye a «Mi perfil» en la cabecera, el título del perfil y el título de la pestaña. Guardarlo cierra el formulario. La sección Cuentos muestra el porcentaje de cuentos terminados por saga; Bestiarios muestra el porcentaje de especies aprobadas encontradas por mundo. Cada colección enlaza con su saga o bestiario. Las colecciones vacías se muestran sin porcentaje.

El perfil se presenta como un cuaderno ilustrado. Los temas usan materiales y luz diferentes: biblioteca diurna y páginas claras en Día, pergamino y tonos ámbar en Papel, biblioteca nocturna y páginas azul oscuro en Noche. El arte diurno está en `apps/web/src/theme/imagenes/biblioteca-diurna.png`; el nocturno reutiliza el recurso existente de la biblioteca. Las animaciones decorativas respetan la preferencia de movimiento reducido.

Hasta 1100 píxeles, la cabecera se reduce al logo, el acceso al perfil y un icono de navegación sin texto visible. Abre un bottom sheet con un diálogo modal nativo: el foco queda dentro, el contenido de fondo queda inerte y se bloquea su desplazamiento. Reúne la navegación, los temas y, durante la lectura, la opción de guardar el cuento. Se cierra al elegir una acción, pulsar Escape, tocar fuera o cambiar al tamaño de escritorio; al cerrar en móvil, el foco vuelve al icono. La animación respeta movimiento reducido.

La mochila está disponible en las páginas con navegación general y durante la lectura, incluido el modo de concentración. En las vistas inmersivas de mapas se conserva la interfaz propia del mapa. Se abre como un popover sin navegar, con búsqueda, filtros por mundo y detalle del objeto seleccionado. El mismo componente muestra el inventario dentro del perfil.

Los objetos se guardan en `cuentos:inventario:v1`. No hay objetos de demostración ni mecánica de uso. Cuando un contenido real permita recoger un objeto, puede llamar a `collectInventoryItem` de `apps/web/src/lib/reader-inventory.ts`:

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

La selección permite consultar descripción y procedencia. No consume objetos, modifica cuentos ni resuelve acertijos; esas reglas se definirán con el contenido que las necesite.
