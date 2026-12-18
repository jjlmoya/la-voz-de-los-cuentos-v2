# Objetivo en curso: dar órbitas al sistema de la Cosmoteca

## Objetivo

Rediseñar el cielo de la página existente de la Cosmoteca para que nueve planetas recorran elipses fijas con el Sol desplazado a uno de sus focos. Retirar el botón «Investigar» junto al título: la exploración se inicia al elegir un planeta y las pestañas de investigación ya aparecen en su ficha.

## Criterios de diseño

- El Sol queda desplazado a un lado, como foco de nueve pistas elípticas fijas con separación suficiente para futuras órbitas.
- Pendaria y Vastoria conservan sus ilustraciones e interacción. Pendaria ocupa una órbita interior; Vastoria ocupa la órbita exterior y se representa con el doble de diámetro que Pendaria, con suficiente presencia para distinguirlo en la vista general. Los otros siete planetas son siluetas oscuras lisas, de tamaños variados, sin nombres ni rasgos añadidos.
- Los planetas recorren sus elipses sin colisionar con el Sol ni entre sí. Las órbitas quedan quietas. Al elegir Pendaria o Vastoria, aparece en la esquina inferior izquierda un globo grande giratorio: el borde del cielo oculta su mitad izquierda y la tarjeta inferior oculta la parte de abajo, dejando asomar el cuarto superior derecho de la esfera. El rótulo negro queda detrás y separado para que el nombre se lea. La órbita y el giro del cuerpo pequeño siguen activos.
- Cuatro botones gráficos permiten acercar, alejar, centrar y pasar al siguiente mundo conocido; el sistema también se puede desplazar. No hay porcentajes ni rótulos visibles en los controles. Las órbitas mantienen su geometría al cambiar el tamaño de pantalla.
- El giro de la textura se calcula en un shader de GPU, con lienzos compactos y actualización limitada a 20 fotogramas por segundo; los globos fuera de pantalla o en tarjetas ocultas se pausan.
- La animación respeta `prefers-reduced-motion` y se adapta a pantallas estrechas sin recortar el Sol ni los mundos.
- Se conserva la identidad nocturna e ilustrada de la Cosmoteca y su navegación actual.

## Alcance

La composición y la interacción se integran en `apps/web/src/pages/cosmoteca/index.astro`; las medidas, órbitas y escala de los cuerpos viven en `apps/web/src/data/cosmoteca-system.ts`. No cambia las leyes, el lore ni el diseño propio de los mundos. Se integra en la página real `/cosmoteca/`; no se crea una página de previsualización independiente.

## Verificación

Revisar el encuadre y las órbitas en escritorio y móvil con la página real de Cosmoteca. Confirmar que «Investigar» ya no aparece junto al título, que pasar el puntero no cambia el globo pero elegir Pendaria y Vastoria sí, que «Siguiente planeta» cambia al otro mundo conocido, que seleccionar un planeta sigue mostrando su ficha, que los cuatro controles no muestran texto y que la animación se detiene cuando el sistema solicita movimiento reducido.
