# Geografía del Rosal del Estanque

Este plano fija la continuidad espacial del primer cuento antes de producir sus escenas. La localidad, sus cuatro identidades de lugar y las relaciones de vecindad quedan definidas para la producción actual. El mapa local y sus descubrimientos están vinculados al cuento en el catálogo. Las cifras siguientes sirven para conservar proporciones entre ilustraciones. No son mediciones planetarias ni establecen el tamaño de toda la fauna de Vastoria.

## Anclaje mundial

El Rosal del Estanque se sitúa en la cuenca húmeda del continente occidental, al oeste del cauce principal. El marcador previsto está en `x=0.218, y=0.310` del mapa mundial v1. Se ha comprobado sobre el archivo real `metadata/mundos/vastoria/mapa.webp`, de 1774 × 887 píxeles. Corresponde aproximadamente al píxel 387,275, sobre bosque y tierra firme. El río principal queda al este del anclaje. No se sitúa la localidad dentro del río ni junto al salto de agua occidental.

El marcador identifica el entorno de una localidad diminuta. Su tamaño en el mapamundi no representa la extensión física del jardín. La forma de la cuenca en el dibujo no permite deducir distancias, latitud exacta, pendiente o caudal. No se asigna un nombre nuevo a toda la cuenca.

El mapa mundial incluye el punto de entrada y su referencia a la apertura c01.

## Plano local

Orientación fija con el norte arriba y el este a la derecha. Las coordenadas normalizadas se miden desde la esquina superior izquierda del plano. El rectángulo de trabajo tiene 60 U de ancho y 40 U de alto. Para comparar herramientas, hojas y pasos se toma provisionalmente 1 U como un cuerpo de Carlota sin antenas, sombrero ni botas, equivalente a 2 cm de referencia de producción. El ámbito de trabajo sería así de 1.20 × 0.80 m. El plano es una vista desde arriba. Las alturas de los tallos son dimensiones verticales y pueden superar su fondo de 40 U.

| Elemento | ID de lugar o hito | x | y | Función |
| --- | --- | --- | --- | --- |
| Localidad | `vastoria:lugar:rosal-del-estanque` | 0.218 mundial | 0.310 mundial | Ámbito padre de los tres escenarios. |
| Casas | `vastoria:lugar:casas-del-rosal` | 0.180 | 0.300 | Barrio protegido al oeste y por encima del estanque. |
| Camino y raíz | `vastoria:lugar:camino-de-la-raiz` | 0.400 | 0.400 | Primer ensayo sobre raíz y recorrido entre los escenarios. |
| Rincón del estanque | `vastoria:lugar:rincon-del-estanque` | 0.690 | 0.430 | Superficie firme y reunión para la función. |
| Casa de Carlota | Hito dentro de las casas | 0.180 | 0.310 | Puerta hacia el claro oriental. |
| Casa de Don Caracol | Hito dentro de las casas | 0.115 | 0.375 | Entrada a ras de suelo, sin escaleras. |
| Refugio de Doña Mariposa | Hito dentro de las casas | 0.240 | 0.245 | Refugio bajo una hoja, por encima de la plataforma. |
| Raíz del primer ensayo | Hito dentro del camino | 0.400 | 0.400 | Relieve que Carlota explora y Caracol rodea. |
| Lengua de barro | Hito en el límite camino–rincón | 0.550 | 0.570 | Bota retenida, huellas y alternativa de danza. |
| Piedra de baile | Hito dentro del rincón | 0.690 | 0.430 | Superficie de claqué con acceso occidental casi enrasado. |
| Centro del estanque | Hito dentro del rincón | 0.760 | 0.650 | Agua abierta, que los personajes no necesitan cruzar. |
| Público principal | Hito dentro del rincón | 0.600 | 0.370 | Zona firme al noroeste de la piedra. |

La raíz no es una localidad adicional. La piedra, el barro y el agua tampoco reciben identidades de lugar independientes en este cuento. Se conservan como hitos internos para evitar multiplicar escenarios sin necesidad narrativa.

## Formas que debe respetar el mapa local

El rosal nace en la plataforma occidental. Sus bases y raíces ocupan principalmente `x=0.08–0.43, y=0.16–0.43`. Una raíz se prolonga hasta el punto de ensayo y pequeñas ramificaciones llegan al borde firme del barro. Carlota puede sujetarse a una de esas ramificaciones al recuperar su bota. El mapa muestra el apoyo, sin convertirlo en una segunda raíz monumental que corte el sendero.

La piedra tiene un ancho aproximado de 5 U y un fondo de 3 U. Su extremo occidental está casi al nivel del camino. La cara oriental y el borde meridional pueden verse más altos porque el terreno baja hacia el estanque. La superficie permanece fuera del agua.

El estanque no es una elipse perfecta. Para preservar una franja firme entre la piedra y el agua, su borde norte retrocede hacia el este. El contorno de referencia pasa por estos puntos, en orden alrededor del agua.

| Borde | x | y |
| --- | --- | --- |
| Noroeste | 0.660 | 0.570 |
| Norte | 0.700 | 0.520 |
| Noreste alto | 0.780 | 0.490 |
| Noreste | 0.890 | 0.530 |
| Este | 0.940 | 0.670 |
| Sureste | 0.900 | 0.850 |
| Sur | 0.770 | 0.890 |
| Suroeste | 0.640 | 0.780 |
| Oeste | 0.620 | 0.650 |

La lengua de barro se extiende aproximadamente entre `x=0.50–0.64, y=0.53–0.65`, unida a la orilla occidental. Su centro es el punto previsto `0.55,0.57`. La zona de huellas ocupa su parte occidental, junto al suelo firme. Hay humedad y barro blando, sin un pozo oculto. La punta de la bota continúa visible. No representar a Carlota ni a Don Caracol hundiéndose de cuerpo entero.

## Agua y desnivel

El terreno desciende en términos generales del oeste hacia la depresión del este y sureste. Las viviendas quedan sobre una plataforma de tierra que no recibe el desagüe del estanque. El agua entra por un pequeño surco del noreste que puede representarse desde `0.91,0.08`, pasando por `0.90,0.30` y llegando a `0.88,0.51`. Sale por el sureste desde `0.90,0.84` hacia `1.00,0.92`.

Estos surcos son una solución local para el dibujo y no afirman una conexión fluvial continua con el cauce planetario. El mapa puede mostrarlos solo en los bordes. No hace falta inventar una cascada ni una gran corriente. El agua queda en el lado bajo de la piedra. La franja destinada al público y el sendero principal permanecen por encima de la orilla húmeda.

Las rosas y sus hojas no amortiguan mágicamente el sonido. Doña Mariposa comprueba qué se escucha desde las casas. El horario compartido y el lugar probado resuelven la convivencia. La distancia del plano no garantiza por sí sola inaudibilidad.

## Itinerario de los personajes

El sendero principal conecta la puerta de Carlota con el rincón por una franja de tierra firme. Su eje de referencia recorre los siguientes puntos.

`(0.18,0.31), (0.25,0.36), (0.32,0.45), (0.40,0.49), (0.48,0.47), (0.55,0.43), (0.63,0.43), (0.69,0.43)`

El orden de esta línea describe el recorrido para producción. No se dibujan señales dentro de la ilustración.

Don Caracol rodea el sur de la raíz y continúa al norte de la lengua de barro. No trepa al primer escenario, no cruza la zona blanda y no atraviesa el estanque. El sendero tiene al menos 2 U de anchura útil en sus estrechamientos y llega a la piedra por una transición baja y continua. El público deja libre este acceso. No se deduce un tiempo exacto de viaje ni se convierte su paso pausado en un impedimento que deban resolver transportándolo.

Carlota puede apartarse del eje para subir a la raíz del primer ensayo. Después toma el acceso lateral desde `0.48,0.47` hacia `0.51,0.53` y `0.55,0.57`. Don Caracol se queda en el borde firme. Doña Mariposa puede ir y volver por el aire sobre ese mismo recorrido.

El barro de c07–c08 y la orilla donde se dibujan huellas pertenecen a la misma lengua húmeda. Al llegar al rincón en c09 los personajes avanzan hacia la piedra por el borde firme del norte. No aparecen de pronto en un segundo estanque ni en un nuevo barrizal idéntico. Para la función de huellas vuelven al extremo occidental de esa lengua, con el público situado en suelo firme.

## Tabla de escala

| Elemento | Referencia editorial | Consecuencia en las imágenes |
| --- | --- | --- |
| Cuerpo de Carlota | 1 U, sin accesorios | Unidad estable entre aperturas. |
| Carlota completa | Aproximadamente 1.5–1.8 U según pose y sombrero | Mantener siempre las proporciones de la referencia aprobada. |
| Doña Mariposa en el mismo plano que Carlota | Cabeza de tamaño comparable y alas abiertas aproximadamente tan anchas como Carlota es alta con sombrero | Mantener esta relación cuando hablan, vuelan juntas o comparten el borde del barro. |
| Don Caracol en el mismo plano que Carlota | Su concha es mayor que la cabeza de Carlota sin sombrero y su cuerpo extendido se aproxima a la altura de Carlota de la cabeza a las botas | Mantener esta relación junto al camino y al estanque. |
| Rosa entera cercana | Diámetro 5–8 U, unos 10–16 cm de referencia | Mayor que Carlota completa. Un pétalo forma un dosel. |
| Tallos del rosal | Altura 30–60 U | Se prolongan por encima del campo visual de los planos bajos. |
| Hoja completa cercana | Longitud 4–8 U | Puede cubrir a Carlota y ocupar una porción grande del suelo. No encogerla hasta el tamaño de su cara. |
| Raíz de ensayo | Relieve máximo próximo de 1–2 U sobre el suelo | Carlota busca un acceso. Don Caracol rodea la raíz. |
| Piedra de baile | Superficie de unos 5 × 3 U | Admite pasos y un giro. El público permanece alrededor. |
| Fragmento de corteza | Longitud aproximada 0.7 U y ancho 0.25 U | Herramienta transportable, distinta de las grandes raíces. |

Las dimensiones son objetivos de composición. Para Don Caracol y Doña Mariposa, conservar las relaciones visuales de las referencias aprobadas y registrar cualquier ajuste en el dossier. No aumentar el cuerpo de los personajes para que resulten más fáciles de ver dentro de un plano general. Acercar la cámara cuando la acción lo requiera.

## Relación con el cuento y la cartografía pública

Las aperturas c01–c04 y los cierres domésticos usan las casas. c05–c08 y las dos primeras ramas usan el camino, incluyendo su acceso al barro. c09–c11 y las funciones usan el rincón. La vuelta a casa sigue el recorrido inverso.

El mapa local está integrado en `metadata/mundos/vastoria/mapas/rosal-del-estanque.json`. Su arte en perspectiva utiliza posiciones medidas sobre la imagen. Los marcadores de las casas, el camino y el rincón se sitúan en 0.18, 0.36, 0.40, 0.44 y 0.70, 0.40 respectivamente. El barro aparece en 0.43, 0.58 y el agua en 0.76, 0.67. Estas posiciones de imagen son distintas de las coordenadas del esquema de trabajo anterior.

Los cuatro lugares se enlazan mediante sus fichas en `metadata/mundos/vastoria/lugares/`. El mapa mundial descubre la localidad en c01 y el mapa local señala las casas, el camino y el rincón en c01, c05 y c09.
