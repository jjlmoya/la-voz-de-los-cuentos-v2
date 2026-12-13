# Los pantalones del rey

Cuento de El Finalizador en la Vega de los Tres Hilos, al suroeste de Villa a Medias. El [texto y sus rutas](../../../metadata/finalizador/cuentos/los-pantalones-del-rey/cuento.json) constituyen la fuente del lector. Hay once aperturas comunes. La gira añade cinco y la función del río, siete. Cada página de texto tiene como máximo 80 palabras.

## Premisa de la saga

Lía lleva desde el verano anterior preparando el estreno de su teatro de corcho. Siempre se detiene justo antes de cerrar las costuras y rematar las asas. Damián tampoco consigue cerrar la última correa de las maletas. Gregorio acaba el último punto del bolsillo delante de Lía. Después, según lo que el lector entregue, termina la sujeción del teatro al carro o los tres escenarios flotantes y sus cordeles. En ambas rutas concluye el trabajo material que llevaba pendiente y permite completar la función. También abrocha la última maleta para la despedida.

Lía dirige y representa su obra. Gregorio aporta su don de terminar las cosas. Los personajes de Pendaria muestran la dificultad de acabar un proceso en las acciones concretas del cuento.

## Reparto e identidad visual

| Personaje | Función |
| --- | --- |
| Gregorio | Termina costuras, asas, amarres y el broche pendiente. Conserva su identidad visual del primer cuento: hombre de mediana edad, bajo y robusto, nariz redondeada, pelo castaño ondulado con canas en las sienes y bigote corto. |
| Lía | Niña de ocho años, directora del teatrillo, con bob negro sencillo, flequillo ladeado y diastema central entre los dos incisivos superiores. Viste peto ciruela, camisa marfil y botas marrones. |
| Damián | Carretero de la Vega, padre de los tres primos. Atiende su carro manual turquesa de dos ruedas. |
| Simón | Primo mayor que interpreta al rey. Rizos castaños, camisa rojo teja y pantalón azul. |
| Vera | Prima que representa al sastre. Trenza cobriza, rebeca verde azulada y falda de cuadros teja. |
| Nico | Primo pequeño que lleva al ladrón. Peto verde, camiseta amarillo pálido y calcetines desparejados. |

Cuando Lía muestre los dientes, debe verse su diastema central. Mantener las proporciones, el volumen y la edad aparente de Gregorio usando el retrato y las páginas de Nora como referencias. En los primos, conservar siluetas y vestuario propios con proporciones infantiles naturales.

Los títeres son piezas de corcho y tela. El rey tiene corona y bigote; el sastre lleva cinta de medir; el ladrón guarda el remate visual de los pantalones sobre la cabeza. Las fichas individuales viven en `metadata/finalizador/personajes/`.

## Lugar y arquitectura

El [atlas v2](../../../metadata/finalizador/mundo/mapa-mundo.json) sitúa la Vega en `x=0.285`, `y=0.665`, junto al río occidental que fluye hacia el sur. La [ficha del territorio](../../../metadata/finalizador/mundo/vega-de-los-tres-hilos.json) conserva el anclaje y los rasgos locales.

La Vega usa madera cálida sobre pilotes bajos, galerías abiertas y tejados de junco. Tres brazos anchos toman rumbos diferentes. El viejo embarcadero ha quedado junto a una rama seca. Los flotadores se usan en recodos cercanos a la ribera y Gregorio termina los cordeles que permiten recuperarlos desde la grava.

## Objeto y bifurcación

La Trenza del Rey son tres retales rojos con una corona amarilla bordada. Se recoge en la rendija del muelle de la apertura `03-muelle-seco`. En `05-el-ultimo-nudo` puede entregarse a Lía y recuperarse. Al avanzar, mantenerla entregada permite que Gregorio termine la sujeción del teatro al carro. Avanzar con la trenza en la mochila o sin encontrarla conduce a los tres escenarios de río.

La imagen base del muelle deja libre la rendija. El lector añade el recorte transparente del objeto y cambia su presencia según el estado de la mochila. La entrega usa una orientación horizontal propia, independiente del arco vertical del primer cuento.

## Bestiario

- **Tresdedos de ribera.** Planta de orilla con hojas anchas hendidas en tres lóbulos, uno más corto, y espiga cobriza. Lía recoge hojas caídas para seguir las corrientes. El hallazgo se enlaza al bloque `hojas-01` de la apertura común `04-las-tres-hojas`.
- **Rana de la ceja corta.** Rana de lomo oliva y vientre crema, con una raya clara sobre el ojo que se queda a mitad. Aparece entre los juncos junto a la tercera hoja. Su avistamiento apunta al bloque `hojas-06`, también en el tramo común.

Cada especie tiene su lámina y su ficha en `metadata/mundos/pendaria/bestiario/`. Las zonas táctiles se comprueban sobre las viñetas finales.

## Arte, movimiento y verificación

Las veintitrés ilustraciones usan las páginas de *La canción de Nora* como referencia de trazo, técnica y color. La identidad de las personas procede de sus fichas y retratos propios; la composición se prepara para la escena nueva. Cada apertura representa el estado material que tiene el teatro en ese momento. Las tres ramas de agua conservan escala ancha y el movimiento de los flotadores queda cerca de la ribera. La decisión mantiene libre el área de entrega. Los efectos de agua, rueda y risa acompañan a la acción visible y respetan movimiento reducido.

El lector ofrece ambos finales completos. La versión sin JavaScript sigue la ruta con trenza con un texto de enlace del propio cuento. Las pruebas de coexistencia revisan que entregar el arco de Nora no desbloquee la ruta de Lía, ni a la inversa, y que cada enlace de final respete la decisión local del cuento.


## Referencias y control visual por escena

Antes de generar cada imagen, reúne las referencias individuales de los personajes presentes. Comprueba rostro, edad, volumen corporal, peinado y vestuario contra esas referencias. Lía lleva peto ciruela y camisa marfil, bob negro sencillo y diastema central visible si enseña los dientes. Gregorio conserva el cuerpo bajo y robusto y la mediana edad de su retrato, con canas en las sienes. Vera lleva una única trenza cobriza atada con hilo marrón.

Revisa cada viñeta junto a la anterior y a la ficha individual. La misma revisión se aplica al tramo común seguido de cada ruta. En las sonrisas comprueba los dientes de Lía; en Gregorio comprueba la anchura del torso, su talla relativa y su edad aparente. Conserva el vestuario de cada persona y la orientación del escenario. Las páginas de Nora aportan el estilo de pintura; cada escena nueva tiene su propio encuadre y reparto.

Tras sustituir una imagen, vuelve a verificar el recorte real del lector y todos sus puntos interactivos. Registra la revisión de identidad, el estado del teatro y la presencia de la trenza por apertura. Una imagen aprobada para el cuento debe superar la revisión de personajes además de la revisión de escena y de interacción.

## Revisión editorial realizada

Esta relación recoge intervenciones efectuadas durante la producción. La coordinación reúne sus resultados y conserva las propuestas que se adoptaron en el cuento.

| Intervención | Revisión y decisión incorporada |
| --- | --- |
| Coordinación del cuento | Reescribió el conflicto alrededor del teatro que Lía lleva un verano intentando acabar. Gregorio concluye el primer bolsillo en el tramo común y termina una solución material distinta en cada ruta. La función recompensa ese trabajo terminado. |
| Revisión delegada de saga y física | El delegado consultó los perfiles de El Finalizador y Luna. Exigió mostrar dónde se detiene Lía, que Gregorio ejecute el cierre y que los ríos mantengan agua abundante. Indicó que los primos permanezcan en bancos de tierra conectados y que las tablillas se recuperen mediante cordeles rematados por Gregorio. |
| Segunda lectura literaria y de continuidad | Confirmó el cierre de ambas rutas y detectó una repetición: Gregorio terminaba un bolsillo en el tramo común y volvía a cerrar los tres después. Las dos ramas se corrigieron para terminar los otros dos. También se mantuvo al rey como el títere que corresponde a Simón. |
| Revisión de identidad | Actualizó las fichas y los encargos visuales para conservar el diastema central de Lía, su bob negro sencillo y su peto ciruela. Fijó el cuerpo bajo y robusto y la mediana edad de Gregorio, y la única trenza cobriza de Vera sujeta con hilo marrón. Eliminó descripciones anteriores incompatibles de los briefs. |
| Dirección artística bajo coordinación principal | Usó las páginas de Nora para el lenguaje de pintura y los retratos propios para la identidad del reparto. Revisó y corrigió las imágenes que alteraban la edad o complexión de Gregorio o perdían los dientes separados de Lía. Cada escena conserva su encuadre y la arquitectura de la Vega. |
| Integración y comprobación | La coordinación de integración comunicó 47 pruebas de contenido y lector y 12 de mapas. La comprobación de navegador cubrió escritorio de 1280 píxeles y móvil de 390, ambos finales, mochila, Bestiario, destino del atlas y lectura sin JavaScript. |

La revisión de saga y física se realizó como un encargo delegado conjunto. La segunda lectura aplicó además criterios de narrativa infantil al texto resultante. Esta sección atribuye esos criterios al trabajo realizado y al responsable que lo ejecutó.

### Detalles de lectura de la Vega

En la página 15 la rana conserva el iris rojo anaranjado sin esclerótica blanca visible y la ceja corta clara del bestiario. Lía muestra el hueco entre los incisivos. El CROAC sale sobre el agua y deja libre la mirada de la rana. El CLAC corresponde al cierre de la maleta en la ruta con trenza. Las risas usan sílabas independientes junto a la boca de Lía y de Gregorio en sus respectivas escenas.

El tresdedos de ribera se puede explorar en las páginas 15 y 17. El plátano de sombra también se puede descubrir en las páginas 1, 15 y 17 y en las páginas 25, 27, 33 y 35 de la ruta sin entrega.
