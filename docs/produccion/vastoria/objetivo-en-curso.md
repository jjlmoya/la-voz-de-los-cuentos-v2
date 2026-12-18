# Objetivo en curso: desarrollar Vastoria

## Prompt de continuidad

> Continúa el desarrollo de Vastoria para La Voz de los Cuentos 2.0. El primer objetivo es construir un lore planetario coherente, atractivo para lectores infantiles y con fantasía apoyada en consecuencias comprensibles. Guarda la biblia editorial completa en `metadata/mundos/vastoria/lore.md`, siguiendo la plantilla y el nivel de detalle de `metadata/mundos/pendaria/lore.md`. Distingue siempre hechos aprobados, hipótesis de trabajo, propuestas visuales y preguntas abiertas; no conviertas una idea exploratoria en canon sin aprobación de la autora.
>
> Vastoria es el mundo de Carlota Cucaracha. Su premisa de trabajo es un planeta muy grande —se ha propuesto aproximadamente el doble del diámetro terrestre—, con una gravedad más intensa y habitantes pequeños. La escala hace que estructuras de tamaño humano parezcan gigantescas a Carlota y a otras criaturas pequeñas. Esto no significa que los humanos vivan allí ahora ni que las criaturas grandes sean físicamente imposibles: se quiere dejar abierta la posibilidad de alguna excepción. La física y la ecología deben tener una explicación plausible dentro de una fantasía fuerte; no añadas reglas mágicas arbitrarias para tapar huecos. Carlota puede moverse y volar como sus equivalentes terrestres, pero explica qué rasgos, condiciones ambientales y límites lo hacen posible en este planeta. Las construcciones antiguas que siguen en pie necesitan una explicación propia: la gravedad no las conserva por sí sola. Propón materiales y condiciones de conservación como hipótesis hasta que se aprueben.
>
> Desarrolla primero el lore y sus consecuencias para geografía, ecosistemas, clima, gravedad, movimiento, escala, ruinas, vida cotidiana y posibilidades de cuento. Incluye anotaciones de Luna con observaciones, evidencia disponible, hipótesis, límites y preguntas investigables; escribe en su voz cuando prepares contenido para la Cosmoteca, sin hacerla afirmar como demostrado lo que aún es una hipótesis.
>
> Después prepara bocetos visuales revisables del mapa de Vastoria y de su luna. La luna debe ser un asset ilustrado que parezca pertenecer al mismo universo visual que Vastoria y Carlota, no un diagrama astronómico genérico. El mapa debe comunicar escala, regiones, relieve, agua, clima y lugares propuestos de manera clara y bonita para una página infantil. Usa un estilo gráfico infantil, expresivo y artesanal, con personalidad y acabado cuidado; armoniza con la referencia aprobada de Carlota Cucaracha. No copies el diseño de Carlota dentro del mapa ni uniformes los mundos del universo en un mismo estilo. Presenta bocetos para revisión antes de fijar mapa, nombres de regiones, paleta o luna como definitivos.
>
> Guarda los textos y los assets fuente en el repositorio. Usa Markdown para la biblia y para las anotaciones. Mantén todo en estado de borrador hasta que la autora apruebe los fundamentos y los bocetos. No publiques Vastoria en la web ni marques su lore como aprobado durante esta fase. Al final, resume qué quedó escrito, qué assets se crearon, sus rutas y las decisiones concretas que esperan revisión.
>
> **QA obligatorio en cada avance:** aplica `.agents/skills/ai-qa-inbox/SKILL.md`. Después de terminar y verificar cada cambio, registra una entrada en el inbox existente usando `npx --no-install ai-qa-inbox add` desde la raíz del proyecto. Cada entrada debe incluir un resumen corto, una URL HTTP/HTTPS local que abra exactamente la vista o archivo modificado y pasos concretos para revisarlo. Para cambios visuales, adjunta una captura PNG, JPEG o WebP de menos de 3 MB. Mantén activo cualquier servidor de vista previa que inicies. No marques las entradas como revisadas, no borres la cola y no esperes la revisión para continuar con otras tareas ya autorizadas. Si una modificación no tiene una vista previa comprobable, prepara una forma local y verificable de mostrarla antes de añadirla; nunca inventes una URL. En el resumen final, indica qué entradas de QA añadiste.

## Estado actual

- **Mundo:** Vastoria, nombre elegido por la autora.
- **Personaje asociado:** Carlota Cucaracha.
- **Fase:** objetivo en curso; empezar por lore y exploración visual.
- **Estado editorial:** borrador; no aprobado ni publicado.
- **Prioridad inmediata:** escribir el lore en Markdown y preparar bocetos del mapa y de la luna para que la autora los revise.

## Base aprobada y límites de interpretación

### Acordado por la autora

- Vastoria es un planeta de gran tamaño, con gravedad más intensa que la terrestre.
- Sus habitantes conocidos son de tamaño pequeño; la escala hace que estructuras humanas les resulten gigantescas.
- No se exige precisión científica estricta, pero sí una explicación plausible y consistente.
- Debe quedar abierta la posibilidad de que exista algo de mayor tamaño.
- La fauna puede volar como sus equivalentes terrestres.
- El mundo debe tener fantasía fuerte, trasfondo estructurado y tono adecuado para cuentos infantiles.
- El desarrollo debe incluir anotaciones de Luna.
- La autora quiere revisar bocetos del mapa y de los assets antes de fijarlos.

### Hipótesis, no canon todavía

- Interpretar «el doble de grande» como aproximadamente el doble del diámetro de la Tierra.
- Aproximar una gravedad superficial cercana a 2 g solo bajo un supuesto simplificado de densidad semejante a la terrestre. El tamaño por sí solo no determina la gravedad; revisar masa y densidad antes de enunciar una cifra como ley.
- Asociar la escala pequeña de la fauna a la gravedad, la estructura de los ecosistemas y la disponibilidad de energía sin afirmar que la gravedad prohíbe animales grandes.
- Explicar el vuelo mediante una combinación a definir de anatomía, tamaño, atmósfera y comportamiento, conservando el límite acordado de que las criaturas pueden volar.
- Explicar la conservación de ruinas con materiales resistentes y condiciones ambientales locales; no atribuirla a la gravedad.
- Proponer luna, regiones, continentes, climas, biomas, cultura, nombre de los lugares y origen de las estructuras. Son propuestas hasta revisión.

## Entregables

1. **Biblia de lore:** `metadata/mundos/vastoria/lore.md`, basada en `metadata/mundos/_plantilla/lore.md` y comparable en claridad y riqueza a la biblia de Pendaria.
2. **Registro de decisiones:** separar en la biblia lo aprobado, las hipótesis, las propuestas y las preguntas abiertas; mantener notas internas de por qué se eligió cada solución importante.
3. **Anotaciones de Luna:** observaciones, evidencias, hipótesis, límites y preguntas para investigar; preparar también borradores infantiles para las pestañas pertinentes de Cosmoteca.
4. **Boceto del mapa:** mapa de exploración del planeta con escala gráfica y leyenda legible; mostrar solo la precisión geográfica que el lore sostenga.
5. **Boceto de la luna:** ilustración propia en el lenguaje visual de Vastoria, con personalidad y coherencia con la referencia de Carlota. El arte debe poder revisarse antes de declararlo asset final.
6. **Presentación para revisión:** mostrar los bocetos inline y enlazar los archivos fuente, describiendo las decisiones visuales y lore que necesitan aprobación.

7. **Entradas de AI QA Inbox:** registrar cada cambio terminado y verificado, con su vista previa local y pasos de revisión; adjuntar captura en los cambios visuales.

## Dirección de mundo y arte

- Dar a Vastoria una identidad visual propia; no reutilizar automáticamente la paleta o el lenguaje gráfico de Pendaria, Llamarada o Tupi.
- Tomar a Carlota como referencia de pertenencia al mismo universo y de tono infantil artesanal. La referencia canónica es la imagen de Carlota bailando claqué aprobada por la autora, guardada en las referencias del proyecto: dos patas, cuerpo de cucaracha reconocible, antenas, alas/caparazón, sombrero de ala ancha decorado y botas rosadas; pose dinámica de claqué. No sustituirla por la variante anterior de manos en la cintura.
- No convertir el mapa en una lámina científica fría ni en un artwork genérico. Debe ser atractivo, legible, narrativo y útil para imaginar aventuras.
- Diseñar la luna como parte visible del cielo y de la identidad de Vastoria. Su apariencia, fases y efectos físicos todavía deben proponerse y revisarse; no inventar efectos extraordinarios sin causa dentro del lore.
- Mantener nombres, símbolos y texto del mapa en español y comprobar su legibilidad. Si la generación de imagen distorsiona rótulos, producir una base ilustrada limpia y añadir los rótulos de forma controlada después.

## Orden de trabajo

1. Leer la biblia de Pendaria, la plantilla de lore, la guía de integración y las referencias aprobadas de Carlota.
2. Construir un modelo interno de tamaño, masa, gravedad, atmósfera y condiciones de habitabilidad. Explicar supuestos con lenguaje sencillo y señalar aproximaciones.
3. Derivar consecuencias en cuerpos y movimiento, vuelo, agua, relieve, clima, ecosistemas, alimentación, refugios, ruinas y vida cotidiana. Separar causas físicas de decisiones culturales.
4. Preparar el primer borrador completo de `lore.md`, con límites, evidencia disponible, consecuencias y preguntas abiertas. No bloquear el borrador por decisiones cartográficas todavía abiertas.
5. Preparar bocetos visuales del mapa y de la luna basados en el lore escrito. Guardarlos en el repositorio en rutas de desarrollo de Vastoria y mostrarlos a la autora para revisión.
6. Incorporar las correcciones de la autora al lore y al arte; registrar qué cambió y por qué.
7. Solo tras aprobación explícita, considerar el mapa como referencia canónica y preparar la entrada pública de Cosmoteca. La ficha pública y la publicación web son fases posteriores, no parte de esta aprobación inicial.

## Lista de control de lore

- [ ] Identidad y premisa de Vastoria.
- [ ] Tamaño, masa, gravedad, supuestos y límites de la explicación.
- [ ] Rotación, duración del día, órbita y relación con su luna (marcar lo no decidido).
- [ ] Geografía global y escala cartográfica.
- [ ] Atmósfera, clima, vientos y agua.
- [ ] Efectos de la gravedad sobre cuerpos, locomoción, vuelo, saltos, caída y construcción.
- [ ] Ecosistemas, alimentos, depredadores y diversidad de tamaños; no imponer una prohibición biológica universal a criaturas grandes.
- [ ] Arquitectura cotidiana de habitantes pequeños y lectura de estructuras gigantescas.
- [ ] Origen, materiales, uso pasado y conservación de las ruinas; causa todavía abierta.
- [ ] Cultura, tecnología y soluciones cotidianas derivadas del entorno, sin hacer que todo se explique por una sola ley.
- [ ] Misterios que puedan alimentar cuentos e investigaciones.
- [ ] Anotaciones de Luna con observación, hipótesis, límites y preguntas.
- [ ] Lugares y cuentos: distinguir ideas de futuros escenarios de localizaciones aprobadas.

## Criterio de cierre de esta fase

Esta fase se considera lista para revisión cuando exista una biblia completa en borrador, Luna tenga notas útiles y diferenciadas por nivel de evidencia, y la autora pueda ver bocetos del mapa y de la luna guardados en el repositorio. No se considera aprobada hasta recibir sus comentarios. No publicar ni incorporar al catálogo como mundo definitivo antes de esa aprobación.

Antes de cerrar cualquier sesión, comprobar que todos los cambios completados de esa sesión tienen su entrada correspondiente en AI QA Inbox y que las vistas previas indicadas son accesibles. Dejar las casillas de revisión para la autora.

## Correcciones recientes de la autora

- Aquí «Luna» es el personaje de la Cosmoteca, no el satélite de Vastoria. Su referencia base es `apps/web/src/theme/imagenes/cosmoteca-luna-v2.webp`, con el pelo azul completo. La imagen `cosmoteca-luna-pendaria.webp` es una variante de Pendaria y no debe usarse como referencia de identidad para este boceto.
- El mapa actual es una proyección plana de todo Vastoria, ocupa el ancho completo de la página y no tiene forma de globo. Como el planeta es esférico, la longitud debe envolver sin cortar continentes; se puede reservar océano para los bordes laterales. Los extremos norte y sur deben ser deliberados, no cortes arbitrarios.
- No crear páginas HTML de preview. Documentar los bocetos y las decisiones en Markdown e integrarlos en la página existente de Cosmoteca, manteniendo visible su estado de borrador.
- Esta instrucción más reciente reemplaza la indicación anterior de no añadir Vastoria a la página durante esta fase. La integración web no aprueba el lore ni fija nombres, mapa, paleta o diseño de Luna como canon.
