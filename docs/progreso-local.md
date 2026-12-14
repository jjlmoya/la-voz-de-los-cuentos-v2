# Progreso local v1

Cada documento conserva el lector activo al abrirse. Las claves viven bajo `lvc:v1:<lector>:`. El primer lector es `guest`. El selector global es `lvc:v1:active`. La primera apertura de cada almacén copia las claves originales sin borrarlas y termina con `lvc:v1:migrated`. Para recuperar un registro original, copiar su valor sin prefijo a la clave equivalente del lector y recargar.

| Clave original bajo `cuentos:` | Contenido |
| --- | --- |
| libro:<cuento>:<versión> | Página, favoritos, decisiones, rutas y final |
| historias-iniciadas:v1, misiones:v2 | Historias y objetivos |
| inventario:v1 | Mochila y custodia |
| especie:<id> | Descubrimiento, con respaldo temporal en sessionStorage |
| album:<personaje>:<versión>, <tipo>:<personaje>:<versión> | Álbum y cuaderno |
| universo:v1 | Lugares, leyes y juegos |
| <cuento>:<juego>:v1 y sufijos :save, :completed | Partidas y resultados |
| pendaria:entre-colores:v1 | Investigación de color, con marca adicional `lvc-cosmoteca:pendaria:color` fuera de cuentos |
| perfil:v1, preferencias, juegos:idioma | Alias, tema, tamaño e idioma |
