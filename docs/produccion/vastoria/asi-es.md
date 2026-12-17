# Así es Vastoria · diario de llegada

## Enfoque

La sección se cuenta en primera persona: Luna acaba de llegar y guarda en su diario lo que le sorprende, lo que toca y los pequeños tropiezos del paseo. La lectura avanza por cuatro escenas: una hoja que la cubre del sol, el río que se divide, la sombra de los arcos sobre la sal y las criaturas pequeñas que levantan el vuelo.

El texto no nombra regiones ni fija ubicaciones en el mapa. Estas escenas sirven para explorar la escala y los paisajes de Vastoria; la cartografía sigue pendiente de revisión.

## Texto publicado en la Cosmoteca

### Acabo de llegar a Vastoria

**Diario de exploradora · primeras páginas**

Abrí mi cuaderno nada más llegar. Vastoria es inmensa y todavía no conozco sus caminos; voy despacio, con los ojos bien abiertos y las botas atentas. En estas primeras páginas guardé cuatro momentos que no quiero olvidar.

### 01 · La hoja me hizo techo

Me agaché para dejar la mochila y una hoja enorme me cubrió del sol. Debajo olía a suelo mojado; una gota temblaba en la punta. ¡Ploc! Cayó justo en mi nariz. Me reí, me sequé con la manga y anoté que aquí hasta una hoja sabe dar sorpresas. Cerca de una raíz vi huellas pequeñísimas. No descubrí quién pasó por ahí; lo apunté para seguir buscando.

Nota de polaroid: «La gota que me encontró primero».

### 02 · El río se abre los brazos

Oí el agua antes de verla. Seguí su murmullo hasta una orilla y descubrí que el río se separaba en muchos brazos antes de llegar al mar. Conté tres, luego cinco, y después ya no sabía cuál estaba siguiendo. Me incliné para tocar uno; la mano se me resbaló y la manga quedó empapada. ¡Qué fría estaba el agua!

Nota de polaroid: «Conté las ramas del río y empecé otra vez».

### 03 · La sombra cruzó la sal

La llanura brillaba tanto que tuve que entrecerrar los ojos. Entre la sal se alzaban varios arcos de piedra. Me senté a su sombra y traté de dibujar su borde en mi libreta. Cuando levanté la cabeza, la sombra ya había avanzado. ¡Mi dibujo se quedó atrás!

Nota de polaroid: «La sombra no esperó a que terminara».

### 04 · El viento llevaba alas

Oí un aleteo y levanté la vista. Una criatura pequeña se impulsó desde un tallo y planeó unos instantes con la brisa. No sé su nombre. Intenté contar sus aleteos, pero uno me sorprendió justo cuando iba por cuatro. Se me escapó un «¡oh!» y acabé riéndome sola. Me quedé quieta un rato más, esperando otro vuelo.

Nota de polaroid: «Perdí la cuenta justo cuando empezó lo mejor».

## Dirección de arte

- Cuatro paisajes en acuarela infantil con detalles de lápiz de color y textura suave de papel. Sin personas, personajes, palabras, etiquetas ni marcos dibujados dentro de los archivos.
- En la página, cada ilustración se presenta en una sola polaroid de passepartout marfil, con leve giro alterno y una nota tipográfica debajo. Las entradas no llevan tarjetas de fondo ni bordes adicionales.
- La composición alterna texto e imagen en escritorio y se apila en móvil. En modo oscuro, el marco de papel conserva su tono cálido.
- Las imágenes son propuestas para estas escenas narrativas. No nombran ni sitúan regiones del mapa.

## Assets

Todos los archivos se generaron con la herramienta integrada de imagegen y se guardan en `apps/web/src/theme/imagenes/vastoria/`.

| Archivo | Escena | Prompt de generación |
| --- | --- | --- |
| `diario-hoja-y-camino.png` | Un sendero agrietado a ras del suelo, una semilla y una hoja enorme que da sombra. | «Ilustración panorámica de Vastoria vista desde el suelo por primera vez; semilla diminuta junto a una grieta profunda, hoja grande sobre el camino, colinas lejanas y paisaje inmenso; acuarela infantil con lápiz de color, mañana curiosa; sin mapa, personas, texto ni marco.» |
| `diario-rio-en-brazos.png` | El río se divide entre raíces, juncos e islas antes del mar. | «Río de Vastoria abriéndose en muchos cauces sinuosos por una cuenca verde hasta un mar azul; vista desde una loma baja, agua brillante en primer plano, acuarela infantil y lápiz de color; sin mapa, personas, texto ni marco.» |
| `diario-salinas-arcos.png` | Una llanura de sal, arcos de piedra y una sombra larga. | «Llanura de sal clara con pequeños charcos, arcos de piedra al fondo y una sombra larga que cruza el suelo; luz cálida de tarde, reflejos rosados y lilas, acuarela infantil con lápiz de color; sin mapa, personas, texto ni marco.» |
| `diario-vuelo-unico.png` | Una criatura alada planea sobre hierbas altas. | «Una criatura pequeña y sin nombre levanta el vuelo sobre hierbas altas; brisa suave, paisaje abierto, alas visibles; acuarela infantil y lápiz de color, mañana alegre; no imitar especies concretas, sin personas, texto ni marco.» |

## Implementación

Los datos narrativos y las referencias a las imágenes están en `apps/web/src/data/cosmoteca/vastoria.ts`. La estructura visual reutilizable vive en `apps/web/src/pages/cosmoteca/index.astro`; solo define campos opcionales genéricos para título, introducción, imagen, texto alternativo y nota de polaroid. No contiene nombres ni escenas propios de Vastoria.
