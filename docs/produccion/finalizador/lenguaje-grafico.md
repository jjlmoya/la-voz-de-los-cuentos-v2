# Lenguaje gráfico de sonido y movimiento

Este lenguaje añade vida a las ilustraciones sin llenarlas de texto ni tapar la acción. Los motivos se reutilizan entre cuentos y conservan la identidad de cada escena.

## Música

La música se dibuja como una estela ligera que nace cerca del instrumento y recorre el espacio libre. Las notas nacen junto a las cuerdas y viajan hacia arriba por una curva, creciendo y desvaneciéndose entre partículas luminosas. Una estela cálida une el recorrido. La posición indica el origen del sonido en el encuadre, no una caja de notas flotando en cualquier hueco.

El motivo de Nora conserva la forma de su canción: tres notas ascienden y dos descienden. Su dibujo cambia con lo que ocurre:

- **Incompleta:** la estela se interrumpe al final; las notas parecen buscar dónde continuar.
- **Torcida:** una nota se desvía y tiembla un poco; el resto de la escena permanece tranquilo.
- **Completa:** la línea fluye hasta el final y remata con un pequeño destello.
- **Suave:** la misma melodía aparece más pequeña y tenue, como cuando Nora toca por gusto.

La estela ocupa cielo, pared o espacio vacío alrededor de quien toca. Nunca cruza una cara, las manos, el arco, las cuerdas ni la partitura. No se dibujan notas solo porque aparezca un violín: la escena tiene que estar sonando.

## Onomatopeyas

La palabra se toma literalmente del cuento, con la misma escritura y puntuación. Cuando hay una ilustración tipográfica dibujada, se registra como una entidad visual con su propio archivo WebP y se coloca en la viñeta mediante una capa. El arte lleva su propio fondo de contraste y mantiene transparente el exterior, para seguir leyéndose sobre cualquier ilustración. No se dibuja un bocadillo de diálogo ni un objeto de la escena dentro del efecto.

En el taburete, «¡GRIIIIIC!» aparece tallado en letras de madera dorada sobre una placa oscura, sin representar el taburete. La pieza entra con un rebote a la vez que la ilustración se sacude lateralmente y recupera su posición. La posición de la capa se ajusta al hueco de la viñeta y no tapa las caras ni la acción. Si la escena ya usa una palabra sonora en el texto, el adorno no inventa otra.

## Reutilización y continuidad

Las ilustraciones declaran un motivo visual y una posición relativa a su propio encuadre. Así se puede usar el mismo dibujo musical en otro cuento y recolocarlo según el espacio disponible, sin editar una copia distinta del componente. El efecto es una capa de la ilustración, no modifica el original WebP.

Las capas son decorativas para lectores de pantalla: el cuento sigue explicando la música y los sonidos con palabras. El movimiento del sonido ocurre en una ráfaga breve seguida de reposo; la música fluye mientras está visible la hoja. con «reducir movimiento» activado queda quieta.

## Aplicación en «La canción de Nora»

| Escena | Motivo | Por qué |
| --- | --- | --- |
| 03 · Una música pequeñita | Sin efecto | La ilustración muestra una conversación y la partitura; Nora no toca. |
| 04 · La canción a medias | Estela completa y ligera | En su cuarto, Nora consigue tocar la canción entera. |
| 08 · El taburete | «¡GRIIIIIC!» y sacudida de la viñeta | Gregorio arrastra el taburete y este chirría. |
| 09 · La nota torcida | Nota desviada | Nora se atreve con una nota que sale algo rara. |
| 10 · La canción entera | Sin efecto | La ilustración muestra el aplauso, con el violín bajado. |
| 13 · La última nota | Estela suave | Nora toca la melodía otra vez, ahora por gusto. |

Las otras ilustraciones no llevan adornos sonoros si la acción no está sonando. La plaza, sus personajes y la composición de las imágenes quedan intactos.

## Contrato reutilizable

`IllustrationEffects` recibe una lista de capas de la ilustración. `type: music` usa `position.left` y `position.top` como origen normalizado del instrumento en el dibujo original. El lector convierte ese punto al encuadre visible tras `object-fit: cover` y recalcula el foco al cambiar el tamaño de la página. `type: onomatopoeia` puede referenciar una pieza gráfica, repetirla con `repeats` y escalonar cada aparición con `rhythm`, `spacing` y `rise`. `motion` separa los movimientos juguetones de los ecos distantes. `origin` fija la fuente del sonido, dibuja ondas concéntricas y crea una copia refractada de la ilustración en una máscara circular expansiva. `sceneMotion` elige la respuesta del encuadre: `squeak`, `impact`, `wobble` o `vibration`. Las capas de una misma fuente deben compartir duración y retardo para que la palabra, las ondas y la refracción suenen como un único efecto.

En «Las campanas de Villa a Medias», un único «dong» en nube blanca y letras amarillas aparece sobre la torre y vuelve a sonar a un ritmo pausado. Las ondas y la refracción nacen del campanario; el encuadre acompaña cada toque con un pulso casi imperceptible. La nube no incluye campana ni ondas: así se puede reutilizar la pieza y ajustar el origen y el ritmo desde los datos de cada ilustración.

El criterio de activación es la acción visible de la ilustración: mencionar música en el párrafo no basta. Si el personaje sostiene el instrumento sin tocar, habla, señala una partitura o recibe aplausos, no hay notas. Las capas no se graban en los originales. Las animaciones solo se activan en la hoja visible y respetan reducir movimiento.

## Atmósfera de la viñeta

La atmósfera combina acercamiento, balanceo, una oleada de luz cada cuatro segundos y estrellas que ascienden y se desvanecen. Es independiente del sonido: cualquier ilustración puede declarar `atmosphere: { style: "enchanted", intensity: "soft" }`. `gentle` reduce las partículas; `lively` aumenta ligeramente el recorrido del encuadre. El componente `IllustrationAtmosphere` aporta luz cálida móvil y motas flotantes. La capa `illustration-scene` mueve juntos imagen y efectos para mantener el origen musical unido al instrumento. El encuadre realiza un acercamiento y regreso visibles en un ciclo de cinco segundos, con un giro inferior a medio grado, sin cambiar las dimensiones del libro. Solo se anima la hoja visible; reducir movimiento deja el encuadre quieto y elimina partículas.

Nora: cuarto con atmósfera suave, nota torcida con energía algo mayor y cierre bajo farolillos con luz y movimiento suaves. No animar todas las escenas por defecto: elegir según su intención narrativa.

## Risa de personaje

Cada ficha de personaje define `laughter`: `start` opcional, `repeat` obligatorio y `defaultRepeats`. La capa `laugh` referencia al personaje por su identificador, marca su posición y puede ajustar repeticiones. Ejemplos: Gregorio «¡Jo-jo-jo!», Nora «ji-ji-ji!» e Inés «¡Je-je-je!». La composición reutilizable genera el texto y aplica un rebote alegre; los datos de voz permanecen en la ficha del personaje.

La capa de risa admite `deviation` para inclinar gradualmente la subida de las sílabas (valor positivo hacia la derecha y negativo hacia la izquierda), manteniendo el origen junto a la boca.

Las capas musicales pueden declarar `bpm` (30–240). A partir de 60 BPM el encuadre pulsa en ciclos de dos tiempos (120/BPM segundos), centrado en `position.left/top`, que representa el origen de la música. La amplitud crece gradualmente con el tempo, con un máximo moderado; por debajo de 60 BPM no hay zoom. Si falta BPM, la imagen conserva su escala.
