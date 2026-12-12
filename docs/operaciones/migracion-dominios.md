# Migración futura de los dominios

> **Plan documentado, no ejecutado.** No cambiar DNS, nameservers, asignaciones de Vercel ni dominios de Cloudflare hasta acordar y programar la migración.

## Objetivo

Cuando la nueva web esté aprobada para sustituir a la actual:

| Dirección | Destino deseado | Comportamiento |
| --- | --- | --- |
| `lavozdeloscuentos.es` | Nueva web en Cloudflare Pages | Dirección principal, sin prefijo `www` |
| `www.lavozdeloscuentos.es` | Nueva web en Cloudflare Pages | Redirección permanente a `https://lavozdeloscuentos.es`, conservando ruta y parámetros |
| `old.lavozdeloscuentos.es` | Web antigua en el proyecto actual de Vercel | Archivo accesible; no redirigirlo a la nueva web |
| `new.lavozdeloscuentos.es` | Nueva web durante la transición | Mantenerlo como dirección temporal y después redirigirlo a la raíz, conservando ruta y parámetros |

La web antigua debe seguir funcionando en Vercel bajo `old.`. El dominio raíz solo se mueve a Cloudflare después de que ese acceso alternativo esté verificado.

## Estado conocido al documentarlo

Comprobado el 9 de diciembre de 2026 en los paneles de DonDominio y Cloudflare:

- El dominio está registrado en DonDominio. La zona DNS utiliza `ns1.dondominio.com` y `ns2.dondominio.com`.
- En DonDominio, el raíz tenía un registro `A` a `216.198.79.1` y `www` un `CNAME` a `cname.vercel.com.`. La web que responde en la raíz es la antigua.
- La zona contiene además registros de correo y servicio. Entre los visibles estaban TXT de SPF y verificación de Google, y CNAME de `bbdd`, `ftp`, `imap`, `mail`, `pop`, `pop3`, `smtp` y `webmail`. La lista debe volver a exportarse completa antes de migrar; esta enumeración no sustituye al inventario.
- Cloudflare Pages sirve la nueva web desde `la-voz-cuentos-preview.pages.dev`.
- `new.lavozdeloscuentos.es` ya apunta a esa publicación y Cloudflare muestra el dominio **activo con SSL**.
- La publicación de Pages actual se creó mediante subida directa de archivos. No asumir que cada cambio del repositorio se publica automáticamente.

Estos datos son una fotografía, no valores que se deban copiar ciegamente en una futura migración. Los paneles de Vercel y Cloudflare pueden mostrar destinos DNS distintos o específicos para el proyecto.

## Condiciones previas

1. **Aprobar la nueva web en `new.`.** Revisar inicio, cuento completo, imágenes, enlaces internos, mapas, temas claro/sepia/oscuro, audio y el juego incrustado, en escritorio y móvil. Probar también rutas internas cargadas directamente.
2. **Definir publicación repetible.** La publicación actual fue una subida directa. Antes de que la raíz dependa de Pages, dejar decidido y probado cómo se publicarán las siguientes versiones desde este repositorio: integración Git o proceso de subida manual documentado.
3. **Añadir `old.lavozdeloscuentos.es` al proyecto antiguo de Vercel.** Hacerlo en el proyecto que actualmente sirve `lavozdeloscuentos.es`, no en un proyecto nuevo. Completar cualquier verificación de propiedad y copiar el registro exacto que Vercel recomiende para `old.`. No usar por suposición `cname.vercel.com` ni la IP actual del raíz.
4. **Revisar el dominio dentro del proyecto de Vercel.** Comprobar si la redirección actual del raíz a `www` se configura en Vercel, en DonDominio o en la propia web. Registrar sus reglas para no perder rutas ni crear bucles. La intención final es que `www` redirija al raíz y que `old.` permanezca como archivo.
5. **Hacer inventario exportable de toda la zona DNS.** Descargar/capturar los registros completos y sus TTL: `A`, `AAAA`, `CNAME`, `MX`, `TXT`, `CAA`, `SRV`, subdelegaciones `NS` y cualquier registro no estándar. Identificar propietario y uso de cada uno, especialmente correo, validaciones de servicios, analítica y herramientas externas.
6. **Preparar Cloudflare sin cambiar todavía la delegación.** Añadir `lavozdeloscuentos.es` como zona en la misma cuenta Cloudflare donde vive Pages. Comparar la importación automática con el inventario de DonDominio y corregirla manualmente. No dar por hecho que el escaneo detecta todos los registros.
7. **Preservar correo y servicios.** Copiar a Cloudflare todos los MX, SPF, DKIM, DMARC, autodiscover, SRV y verificaciones que realmente existan. Mantenerlos como registros DNS-only cuando corresponda; no activar proxy naranja para correo. Verificar envío y recepción después del cambio de nameservers.
8. **Revisar DNSSEC.** Comprobar si existe DNSSEC/DS en DonDominio. Si está activo, planificar su transición: evitar dejar en el registrador un DS antiguo que invalide respuestas después del cambio de nameservers; volver a activarlo con los datos de Cloudflare cuando la zona esté estable.
9. **Acordar indexación y analítica.** Antes del cambio, revisar `canonical`, sitemap, robots, analítica, cookies y posibles etiquetas `noindex` de la web de prueba. En producción, el canonical debe apuntar al raíz. La dirección `new.` debería redirigir al raíz después del periodo de prueba para evitar dos copias indexables.

## Secuencia de migración

### A. Preparar y comprobar Vercel

1. En el proyecto antiguo de Vercel, añadir `old.lavozdeloscuentos.es` como dominio del mismo despliegue que hoy responde en la raíz.
2. Resolver cualquier TXT de verificación que Vercel solicite.
3. Guardar los valores exactos que Vercel indique para el subdominio. Si indica un CNAME, será para el nombre `old`; el destino se copia literalmente del panel.
4. Mantener los dominios raíz y `www` en Vercel mientras se prepara la zona nueva. No eliminar ni sobrescribir esos registros todavía.

### B. Preparar Cloudflare DNS y Pages

1. Revisar la zona Cloudflare importada registro por registro frente a la exportación de DonDominio. Corregir todo lo que falte antes de cambiar nameservers.
2. Dejar preparado `old` con el destino exacto de Vercel y, al principio, DNS-only. No crear un `A`/`AAAA` web duplicado para ese mismo nombre.
3. En el proyecto `la-voz-cuentos-preview`, comprobar que el dominio `new.` sigue activo y asociado a la nueva web.
4. Añadir `lavozdeloscuentos.es` como dominio personalizado del mismo proyecto de Pages. Pages requiere que el dominio raíz sea una zona activa de Cloudflare; no sustituir el registro raíz actual por un CNAME en DonDominio.
5. Añadir también `www` al servicio que vaya a gestionar la redirección. Preparar una redirección permanente desde `www` hacia la raíz y otra desde `new` hacia la raíz para aplicarlas al terminar la transición. Mantener las rutas y los parámetros de consulta.
6. Confirmar que Cloudflare prepara el certificado TLS para el raíz y `www`. No hacer el corte mientras alguno de los dominios que recibirá tráfico siga sin certificado activo.

### C. Cambiar la autoridad DNS

1. Programar una ventana de cambio y guardar a mano los nameservers actuales de DonDominio y los nuevos que Cloudflare asignó a esta zona.
2. En DonDominio, cambiar **solo los nameservers del dominio** por los dos valores exactos asignados por Cloudflare. El dominio continúa registrado en DonDominio; este paso cambia quién responde por el DNS.
3. No borrar la zona antigua de DonDominio ni cerrar cuentas. Mantenerla disponible como copia de seguridad mientras se valida la nueva autoridad.
4. Esperar a que Cloudflare marque la zona como activa y verificar que las consultas NS públicas ya responden con los nameservers nuevos.
5. Confirmar desde más de un resolvedor que siguen respondiendo correctamente el correo y los TXT, además de `old`, `new`, raíz y `www`.

### D. Cambiar el tráfico web

1. Desde el proyecto Pages, terminar la asociación del raíz y esperar estado **activo** y SSL habilitado. Dejar que Cloudflare cree/gestione el registro de Pages correspondiente al raíz; no reutilizar la IP de Vercel `216.198.79.1`.
2. En Cloudflare DNS, dirigir `old` al CNAME exacto de Vercel y verificar que Vercel lo reconoce como válido y emite SSL.
3. Configurar `www` para que llegue al servicio de redirección y responda con una redirección permanente hacia la raíz. Asegurar que Cloudflare Pages y sus reglas reconocen ambos hostnames.
4. Cuando raíz, `www` y `old` estén activos, probar el nuevo sitio en la dirección principal. Durante la propagación puede haber visitantes que sigan llegando al Vercel antiguo desde cachés DNS; conservar ambos despliegues operativos.
5. Aplicar la redirección de `new` hacia la raíz solo después de comprobar el sitio raíz. Mantener el host `new` asociado a Pages mientras la redirección esté publicada.
6. Actualizar canonical, sitemap, Search Console, enlaces de campaña, enlaces sociales y cualquier origen permitido/CORS que dependa del host. Evitar redirecciones encadenadas; usar un único salto hacia el raíz.
7. En Vercel, retirar el raíz y `www` del proyecto antiguo únicamente cuando la nueva web esté funcionando en el raíz y `old.` ya sirva el archivo. No retirar `old.`.

## Validación de salida

- **DNS:** `NS` de la zona apunta a Cloudflare; `lavozdeloscuentos.es` y `www` resuelven al servicio nuevo; `old` al destino de Vercel; `new` conserva su redirección; MX/TXT y demás servicios permanecen presentes.
- **HTTPS:** certificado válido y sin avisos en raíz, `www`, `old` y `new`; HTTP redirige a HTTPS sin bucles.
- **Web nueva:** la portada, el cuento de Nora y sus ilustraciones cargan desde sus rutas directas; temas, navegación, mapa, canción y juego funcionan; comprobar móvil y escritorio.
- **Web antigua:** `old.lavozdeloscuentos.es` abre el sitio antiguo, sus recursos y rutas importantes. Revisar enlaces absolutos que todavía puedan llevar de vuelta al raíz.
- **Redirecciones:** los hosts `www` y `new` llevan a la raíz, conservan ruta y query, usan un solo salto y no se redirigen entre sí.
- **SEO y medición:** canonical y sitemap señalan el raíz; robots no bloquea la web pública; analítica y consentimiento funcionan en el host nuevo.
- **Correo:** envío, recepción y autenticación SPF/DKIM/DMARC no presentan errores.
- **Propagación:** revisar desde varias redes/resolvedores durante al menos 24–48 horas. No interpretar una caché DNS aislada como fallo o éxito global.

## Vuelta atrás

### Si falla la web, pero Cloudflare DNS está operativo

1. Restaurar en Cloudflare DNS los destinos web que el panel de Vercel solicite para `lavozdeloscuentos.es` y `www`.
2. Dejar `old` apuntando a Vercel, que debe seguir disponible.
3. Desactivar temporalmente las redirecciones de `www` y `new` hacia la raíz si provocan bucles o errores.
4. Esperar propagación y confirmar que el raíz vuelve a mostrar la web antigua. Mantener la zona Cloudflare y el correo funcionando mientras se corrige la nueva publicación.

### Si falla la propia zona o la delegación

1. No improvisar registros ni eliminar la zona Cloudflare.
2. Comparar la zona con la copia completa de DonDominio, incluidos correo, TXT y DNSSEC.
3. Solo si la causa es la delegación, restaurar en DonDominio los nameservers anteriores y verificar que la zona DonDominio aún contiene los registros correctos. Esta acción devuelve también la gestión DNS a DonDominio y no debe hacerse sin validar antes el inventario.
4. Mantener disponibles las dos publicaciones. Tras recuperar servicio, decidir una nueva ventana de migración.

Conservar Vercel, los nameservers anteriores y la exportación DNS durante un periodo acordado después del corte. No borrar la publicación antigua ni el host `old` como parte de una limpieza rutinaria.

## Referencias oficiales

- [Dominios personalizados de Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/custom-domains/): diferencia entre raíz y subdominio; un raíz requiere una zona activa en Cloudflare y un subdominio puede usar CNAME externo a `*.pages.dev`.
- [Añadir un dominio a Vercel](https://vercel.com/docs/domains/working-with-domains/add-a-domain): añadir el hostname al proyecto y copiar los registros que indique el panel.
- [Configurar un dominio personalizado en Vercel](https://vercel.com/docs/domains/set-up-custom-domain): comprobar valores exactos, DNS y emisión del certificado.

## Registro de cambios

- 2026-12-09: creado como plan futuro. No se cambiaron nameservers, registros DNS ni asignaciones de dominio en Vercel o Cloudflare.
