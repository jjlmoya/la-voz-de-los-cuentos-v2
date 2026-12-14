# Cuenta familiar opcional

La web estática funciona sin servidor. La función Pages en /api/family necesita una base D1 por entorno con el binding FAMILY_DB. Aplicar migrations/0001_families.sql a una base vacía y configurar el binding antes del despliegue. El flujo de Pages debe ejecutarse desde la raíz para incluir functions/. Sin binding devuelve 503.

Para probar localmente con Wrangler desde la raíz, tras compilar:

    npx wrangler d1 execute FAMILY_DB --local --config scripts/wrangler.local.json --persist-to .wrangler/state --file=migrations/0001_families.sql
    npx wrangler pages dev apps/web/dist --d1 FAMILY_DB=FAMILY_DB --persist-to .wrangler/state

En Mi perfil, el adulto crea una cuenta y guarda por separado los códigos de acceso y recuperación. El segundo reemplaza ambos y revoca las sesiones previas. Una sesión dura una hora. En dispositivos compartidos, ocultar los códigos y cerrar sesión al terminar. Una sesión abierta permite gestionar toda la familia. Los perfiles locales siguen visibles para cualquier persona que use ese navegador.

La cuenta guarda hashes de códigos aleatorios y sesiones, alias y las copias elegidas. Desvincular borra la copia remota. Eliminar la cuenta borra en cascada sesiones y aventuras. Las copias locales y archivos descargados permanecen. Si se pierden ambos códigos se puede crear otra cuenta desde las copias locales.

Antes de habilitar en público, configurar límites de solicitudes en el perímetro para altas y escrituras. La prueba scripts/family.test.mjs ejecuta la función con SQLite local. Se probó también con Pages y D1 locales, en dos contextos de navegador independientes. La configuración de producción sigue pendiente. La configuración de scripts/wrangler.local.json es exclusiva de las pruebas locales.

## Sincronización manual

Tras leer sin conexión, retomar sesión en Mi perfil y pulsar Sincronizar junto al lector. Cada vínculo conserva la revisión y una huella de la última copia compartida. Una revisión remota más reciente sustituye una copia local sin cambios. Si ambas cambiaron, se combinan las rutas y colecciones, prevalecen las entregas y se mantiene la página local. Para preferencias y partidas de juego simultáneas prevalece el dispositivo que sincroniza. Las escrituras concurrentes devuelven conflicto para reintentar desde la última revisión. No se requiere conexión durante la lectura de un libro ya abierto.
