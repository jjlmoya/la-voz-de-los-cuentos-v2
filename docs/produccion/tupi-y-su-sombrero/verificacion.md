# Verificación local · Tupi y su Sombrero

## Accesos de revisión

- [Cuento](http://127.0.0.1:4321/cuentos/tupi-y-el-agujero-de-repuesto/)
- [Perfil de Tupi](http://127.0.0.1:4321/personajes/tupi/)
- [Perfil de Sombrero](http://127.0.0.1:4321/personajes/sombrero/)
- [Apertura de la araña](http://127.0.0.1:4321/cuentos/tupi-y-el-agujero-de-repuesto/?hoja=03-la-aguja)
- [Saga](http://127.0.0.1:4321/sagas/tupi-y-su-sombrero/)
- [Mapa de Pendaria](http://127.0.0.1:4321/mundos/pendaria/)
- [Ficha de la araña](http://127.0.0.1:4321/bestiario/pendaria/arana-de-trama-abierta/)

## Integración

- Las 30 rutas del manifiesto existen y apuntan a WebP dentro de los límites de tamaño y resolución.
- Las 18 aperturas son verticales 3:4, a 1086 × 1448 px. Los retratos y las láminas de fauna usan transparencia real donde corresponde.
- Los dos retratos actuales de Sombrero conservan la silueta torcida y el grafito de la referencia canónica; su ceño está más pesado, la mirada más hostil y la mueca de dientes triangulares no se lee feliz. Tienen transparencia real. Las dos etapas antiguas siguen alegres y a color.
- El marcador del Bosque de los Susurros usa un recorte panorámico irregular con transparencia exterior, sin fondo cuadrado. Los álbumes se ven sin interacción de raspado: Tupi muestra sus tres edades y Sombrero muestra miles de años, cientos de años y actualidad.
- La ficha de la araña conserva su zona interactiva en el rincón superior derecho. Los efectos de 06, 11 y 16 se revisaron sobre sus ilustraciones.

## Revisión visual en la vista interna

- En escritorio, el cuento mantiene el formato de libro abierto de dos páginas; el tamaño máximo de letra no fuerza el modo apilado. Las ilustraciones ocupan página vertical completa.
- El perfil de Sombrero muestra la expresión arisca actual y mantiene alegres sus dos etapas anteriores. El perfil de Tupi se recargó para comprobar sus tres recortes de cara con transparencia.
- Se recorrieron las dos ramas del cuento y se comprobó la continuidad del agujero, la separación final de Tupi y Sombrero, y que el sombrero no aparezca puesto y separado a la vez. El cierre «La manta compartida» muestra el parche ovalado cosido en la copa; «El viento llama» mantiene el remiendo de la bota.
- Las fichas de personaje, el mapa y el bestiario enlazan con las entidades del catálogo.

## Comprobaciones automáticas

- `npm run lint` — correcto.
- `npm test` — 103 pruebas correctas.
- `npm run validate` — 237 entidades, 1063 referencias cruzadas y 4 cuentos válidos.
- `npm run test:maps` — 13 pruebas correctas.
- `node scripts/check-image-assets.mjs` — correcto.
- `npm run build` — correcto; Astro generó 57 páginas.
- Verificación directa del manifiesto — 30/30 destinos presentes, sin errores de formato, transparencia o proporción.

## AI QA Inbox

Registro de revisión visual del perfil actual y de las 30 ilustraciones añadido a AI QA Inbox desde la vista local; `doctor --previews` confirma que responde. La CLI avisa que la captura opcional de Playwright no está configurada y que la skill local difiere de la instalada. La revisión visual se hizo en el navegador interno.
