# Mapas ilustrados reutilizables

## Experiencia

El producto es un mundo ilustrado a pantalla completa, para explorar con dedos, ratón o teclado. Rótulos y pequeñas ilustraciones de localidades invitan a descubrir cuentos. La página no contiene formularios, herramientas de autoría ni paneles técnicos. Toda la configuración se hace en código y metadata. El panel creado durante la exploración se ha eliminado por indicación del autor.

## Motor elegido

Leaflet 1.9.4 estable con CRS.Simple. Trabaja sobre nuestra pintura, sin servicios de mapas terrestres. El motor resuelve cámara, gestos y capas; nuestro componente construye la experiencia visual. OpenSeadragon se consideró por su zoom de grandes imágenes, pero las zonas, mapas interiores y capas encajan con Leaflet.

Fuentes oficiales:
- https://leafletjs.com/examples-v1/crs-simple/crs-simple.html
- https://leafletjs.com/reference-1.9.4.html
- https://leafletjs.com/examples/map-panes/
- https://openseadragon.github.io/

## Estructura

`packages/maps/model.mjs`: contrato, coordenadas y validación del registro.
`packages/maps/catalog.mjs`: compila datos editoriales en vistas para el visor.
`apps/web/src/components/MapExplorer.astro`: interfaz infantil compartida.
`apps/web/src/scripts/map-explorer.ts`: adaptador Leaflet, selección y navegación.
`apps/web/src/styles/maps.css`: presentación inmersiva, movimientos y estados accesibles.

## Capas

1. Pintura raster WebP: geografía completa, sin nombres ni marcadores incrustados.
2. Cartografía opcional: ecuador y geometrías técnicas, configurados como datos.
3. Localidades: pequeñas ilustraciones transparentes y rótulos legibles.
4. Interacción: áreas de clic y destinos que existen en el catálogo.
5. Interfaz: regresar a biblioteca, cámara y tarjeta del cuento seleccionado.

Las áreas técnicas pueden usar Canvas o geometrías invisibles; la ilustración nunca se sustituye por iconos SVG.

## Coordenadas

X e Y se guardan normalizadas de 0 a 1. El origen es la esquina superior izquierda: X crece a la derecha y Y hacia abajo. El ecuador de una proyección rectangular está en Y=0.5. El adaptador convierte a CRS.Simple en un solo lugar. La resolución puede cambiar sin mover las zonas si se conservan encuadre y proporción; cambiar costas o composición exige migrar coordenadas.

Un marcador puede tener una ilustración cuyo anclaje es el centro superior. Así Villa a Medias se ancla al ecuador y todo su dibujo se extiende hacia el sur, sin ocupar el hemisferio norte. El rótulo y su superficie de interacción mantienen tamaño táctil suficiente al cambiar el zoom.

## Preparar el mapa de una saga

1. Definir saga, mundo y jerarquía de localidades/escenarios. Un lugar se descubre mediante referencias reales a cuento y escena.
2. Guardar la pintura del mundo en `metadata/<saga>/mundo/imagenes/mapamundi/`, con versión de geografía. Mantener el original de máxima calidad y el WebP servido por la web.
3. Declarar una entidad `ilustracion` con `purpose: mapa` y referencias a saga, mundo y mapa. El archivo, el alt y los vínculos son la fuente compartida para otras producciones.
4. En la entidad `mapa`, fijar `artwork`, `artworkVersion`, `world`, `scope`, y puntos. Cada punto declara lugar, X/Y y las referencias `discoveredBy` a cuento y escena.
5. Para una localidad con dibujo propio, declarar `mapIcon` en su ficha y referenciar su ilustración. El compilador lo resuelve como otra capa.
6. Un mapa interior es otra entidad y otra pintura. La ficha de la localidad indica su `map`; el visor entra en él conservando la URL y guarda la cámara para volver. Si ese interior aún no existe visualmente, el lugar muestra su cuento disponible.
7. Los destinos de cuento se resuelven desde el catálogo y enlazan a la hoja que recorre el lugar. La tarjeta usa portada y título reales, sin mensajes técnicos.
8. Reutilizar la plantilla del mundo y `<MapExplorer maps={registroResuelto} root={mapaRaiz}/>`; no duplicar el visor para cada saga.
9. Validar, compilar y revisar móvil/teclado antes de publicar.

## Publicación y referencias

La ruta del mundo genera una vista con `noindex` cuando el mapa raíz declara `publication: no-publicar`. Esa vista puede usar una referencia vinculada. El modo normal del compilador usa mapas marcados `publicar` con arte, versión y posiciones. La aprobación del arte para publicación y la fijación de una ubicación se registran de forma independiente.

La geografía permanece visible. La disponibilidad de cuentos limita las localidades interactivas, no la extensión del planeta. Añadir un cuento normalmente añade un punto y sus vínculos; no obliga a regenerar el mapamundi. Las reparaciones y cambios de los cuentos se conservan en la continuidad.

## Rendimiento y ampliaciones

El visor se carga solo en las vistas de mapa. Actualmente usa una imagen optimizada y limita el zoom útil. Para arte de mucha mayor resolución se podrá preparar una pirámide de teselas, conservando el contrato editorial. Un mapa interior requiere arte propio: ampliar el planeta no inventa un plano local.

No se necesitan cuentas infantiles ni un servidor de edición. La configuración vive en el repositorio y sigue el mismo control de versiones que los cuentos.

## Comprobaciones

`npm run test:maps` comprueba coordenadas, resolución, destinos permitidos, registros únicos, mapas interiores, hoja de cuento y exclusión de puntos sin colocar y mapas sin publicar. `npm run validate` comprueba las referencias editoriales. `npm run build` genera la web.

## Cámara sin márgenes exteriores

La vista inmersiva usa un zoom mínimo de cobertura, no un encaje que deje bandas alrededor de la pintura. Los límites de desplazamiento son los de la ilustración, sin padding exterior. Se recalculan al cambiar el tamaño de pantalla. En móvil y en orientación vertical se abre sobre el primer lugar conocido y el usuario recorre el resto desplazándose; el control de regreso a la vista inicial respeta esa cobertura. No se promete mostrar simultáneamente toda una imagen panorámica dentro de una pantalla vertical sin recortarla.

Durante la carga se mantiene la misma pintura como fondo de cobertura. No existe un lienzo azul plano alrededor. Las capas de interfaz tienen su propio contexto por encima del mapa, para que ventanas o áreas técnicas no oculten los controles.

## Niebla de descubrimiento

La niebla es otra ilustración WebP con transparencia, enlazada desde el campo `fog` de cada mapa. No está pintada en la geografía. Se proyecta con los mismos límites que el terreno y queda debajo de los rótulos, la villa y la interfaz.

Cada punto disponible abre un claro de bordes difuminados. Los parámetros `opacity`, `revealRadius` y `feather` se configuran en código. La máscara combina los claros para descubrir todos los lugares con historias, no solo el último; el tamaño sigue las coordenadas del mundo y no la pantalla. Las nubes conservan pequeñas transparencias que permiten intuir la extensión del planeta. Se respeta movimiento reducido.

El aspecto de mundo inacabado pertenece a una versión del arte base. No se simula simplemente quitando color a la imagen ya acabada; la ilustración muestra dibujo de construcción y pintura sin terminar. Esto es independiente de qué lugares se han descubierto.

## Vega de los Tres Hilos

El cuento *Los pantalones del rey* incorpora el destino `finalizador:lugar:vega-de-los-tres-hilos` al atlas v2, en `x=0.285`, `y=0.665`. El punto cae en la ribera verde del río occidental, al suroeste de Villa a Medias. La entrada remite a la primera escena del nuevo cuento y comparte las capas del atlas existente. La ramificación de los tres brazos se detalla a escala local en las viñetas y en la ficha del lugar.

La localidad mantiene una arquitectura propia de madera sobre pilotes bajos, galerías abiertas y tejados de junco. La pintura planetaria conserva su escala y el destino usa un icono independiente con el embarcadero y su entorno. Las escenas del muelle recorren el escenario hijo `finalizador:lugar:muelle-de-los-tres-hilos`, que también da evidencia narrativa del territorio padre.
