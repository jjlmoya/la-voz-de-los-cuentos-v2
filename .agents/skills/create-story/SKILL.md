---
name: create-story
description: Crea, desarrolla o revisa un cuento ilustrado de La Voz de los Cuentos con agentes especialistas. Coordina mundo, saga, personajes, narrativa infantil, arte, bestiario, física e interacciones.
---

# Crear un cuento con el equipo editorial

Tú coordinas el cuento. Lee la [guía de creación](../../../docs/editorial/creacion-de-cuentos.md) y prepara un encargo común con premisa, público, saga, mundo, momento narrativo, ubicación y alcance. Usa el [contrato del cuento ilustrado](../../../docs/editorial/contrato-del-cuento-ilustrado.md) al preparar el libro o sus interacciones. Para incorporarlo al catálogo, consulta la [guía de integración](../../../docs/editorial/integracion-del-universo.md).

Para ilustrar la saga Carlota Cucaracha aplica también [illustrate-carlota](../illustrate-carlota/SKILL.md). La escala diminuta de sus habitantes respecto a plantas y terreno es una condición narrativa y visual esencial. Fija el lugar, su ubicación y las proporciones antes de generar escenas.

## Delega en los especialistas

Para crear o desarrollar un cuento completo, llama por nombre al especialista de su mundo, al de su saga y a los siete perfiles compartidos de [`.codex/agents/`](../../../.codex/agents/). Resuelve los especialistas a partir del slug del catálogo, con `mundo_<slug>` y `saga_<slug>` y los guiones convertidos en guiones bajos. Para Pendaria y El Finalizador son `mundo_pendaria` y `saga_finalizador`. Si el encargo crea un mundo o una saga, sigue [expand-world](../expand-world/SKILL.md) para crear también su agente.

Pasa a cada especialista la parte pertinente del encargo, el borrador y las fuentes. Encárgales propuestas o revisiones para que tú integres el resultado. Mantén la edición de los archivos compartidos en el agente principal. Ejecuta las tareas independientes en paralelo y, si se ocupa el cupo de agentes, recoge los resultados y sigue por tandas.

1. Llama al especialista del mundo para situar el relato y al de la saga para revisar su encaje y antecedentes. En la misma fase llama a `raccord_personajes` para comprobar al reparto y a `luna` para determinar si lo que ocurre es físicamente posible. Si el cuento cruza mundos, consulta a los especialistas de los mundos que intervienen y pide a Luna que compruebe la coherencia del cruce. Integra los hallazgos que cambien las escenas.
2. Encarga a `narrativa_infantil` la estructura o el borrador para la edad y el formato pedidos. Dale las decisiones del primer paso. La historia necesita acción, escenas y un desenlace que el niño pueda seguir.
3. Con las escenas disponibles, llama a `bifurcaciones` para encontrar los momentos en los que una acción del lector cambiaría el curso del cuento. Pídele que compare alternativas y describa sus consecuencias antes de recomendar una lectura lineal o definir los recorridos. Puede consultar [story-object-register](../story-object-register/SKILL.md) y proponer reutilizar un objeto de otro cuento cuando encaje de forma natural.
4. Llama a `aventura_grafica` para diseñar los objetos concretos, dónde encontrarlos y cómo o cuándo usarlos. Pásale los momentos que detectó `bifurcaciones` y cruza ambos informes. Consulta el [registro de objetos](../../../docs/editorial/objetos-de-cuentos.md) para las piezas que se puedan encontrar y queden pendientes de uso. Llama a `almendra` para flora, fauna y avistamientos. Si aparece una ley, excepción o fenómeno que cambie lo previsto, pide a Luna que lo revise.
5. Pasa el plan resultante a `direccion_arte`. Pídele que traduzca escenas a aperturas y fije qué cuenta cada imagen, referencias de estilo, raccord, hallazgos, zonas para objetos y capas expresivas. Si una interacción cambia una escena o un final, vuelve al especialista correspondiente y a narrativa infantil para resolver el cambio.

Para una corrección acotada, encarga la comprobación a los especialistas de esa parte. Cada disciplina indica qué encaja y qué conviene dejar fuera. Un cuento puede ser lineal y puede ampliar el lore con distinta intensidad.

Usa el nombre del agente personalizado cuando la herramienta admita seleccionarlo. Si solo permite agentes genéricos, lee su TOML y proporciona sus instrucciones de rol con el encargo al delegado. Si la sesión carece de delegación, indícalo y distingue tu revisión de la que se habría delegado.

## Integra el resultado

### Libertad de recorridos

Diseña las decisiones, los objetos, las rutas y los desenlaces según las necesidades del cuento. No impongas un número fijo de finales, un único punto de decisión ni la misma estructura a todas las historias. Puede haber decisiones que vuelvan a encontrarse, consecuencias posteriores y usos de objetos que no abran una rama. Cada elección debe tener una consecuencia comprensible y cada recorrido debe sostener una historia completa.

El contrato del lector describe sus capacidades actuales. Si el diseño narrativo necesita ampliarlas, conserva la propuesta y documenta los cambios técnicos necesarios antes de integrarla. No reduzcas el cuento para ajustarlo automáticamente al esquema implementado.

Espera las aportaciones necesarias para la entrega. Contrasta cada discrepancia con su fuente y resuelve las que puedas con los datos del proyecto. Si una decisión de autor cambia el canon, un lugar fijado o el alcance del encargo, explica la disyuntiva y avanza con lo independiente. Usa [expand-world](../expand-world/SKILL.md) cuando haga falta cambiar o ampliar el canon del mundo.

Entrega un solo cuento o material de trabajo coherente con el alcance pedido. Registra el cierre, los cambios que otro cuento heredará y dónde encajan las novedades del mundo. Si preparas el plan de un libro ilustrado, reúne en su ficha el reparto, la fauna y flora que aparecen, los avistamientos y las aperturas con sus efectos o interacciones. Indica qué cambia entre rutas y qué diseños o especies siguen pendientes. Revisa texto, aperturas e imágenes como un conjunto. Si incluye hallazgos u objetos, verifica las apariciones, sus estados y todos los finales. El [equipo editorial](../../../docs/editorial/equipo-editorial.md) explica qué aporta cada agente.

## Alta obligatoria de cada personaje

También se aplica a secundarios, familiares y altas independientes. Antes de cerrar el alta, comprueba el perfil público completo en /personajes/<slug>/ y su enlace desde el directorio y los cuentos en los que aparece.

1. Encarga a raccord_personajes revisar identidad, edad, lugar, relaciones, aspecto, vestuario, voz, risa y continuidad con las fichas anteriores. Registra los vínculos conocidos en apps/web/src/lib/character-families.ts y muestra CharacterFamilyTree en cada perfil emparentado con retratos enlazados. Amplía el modelo cuando aparezca otro parentesco. Comprueba los vínculos desde ambos extremos y omite familiares desconocidos.
2. Encarga a narrativa_infantil la presentación breve, biografía, lema y cuaderno en la voz del personaje. Completa todos los datos de ficha.json, con cumpleaños, color favorito y su código, seis curiosidades y ocho preguntas con respuesta completa y breve. Usa detalles concretos y comprensibles para niños que sigan siendo válidos en otros cuentos. Identifica las propuestas editoriales pendientes de confirmar.
3. Encarga a direccion_arte generar y revisar el retrato de cuerpo entero, la cara frontal y dos caras de edades anteriores con sus fichas, textos alternativos y archivos WebP. Usa referencias propias y comprueba los rasgos distintivos. El álbum lleva tres etapas en orden de edad con la cara frontal actual al final.
4. Valida catálogo y compilación. Abre el perfil en móvil y escritorio, descubre ambos retratos, gira tarjetas, comprueba todas las respuestas, los enlaces familiares y las apariciones. Si falta contenido o se repiten imágenes como relleno, el alta sigue pendiente.

Compara las tres edades juntas. Cambia proporciones, expresión y peinado según la etapa. Reserva los accesorios para las edades en que ya los usaba. Comprueba con el álbum sin descubrir que el rasca cubre cada retrato por completo en móvil y escritorio.

En el árbol familiar, separa generaciones y ramas. Si se conoce el vínculo pero falta la identidad, usa un nodo con interrogante y el parentesco conocido, sin enlace ni ficha ficticia. Sustitúyelo por la referencia al perfil cuando se conozca la identidad.

Las fichas describen al personaje a lo largo de la saga. La presentación, la biografía, las curiosidades y, especialmente, las preguntas y respuestas deben funcionar aunque el lector no conozca ningún cuento. Explora gustos, motivaciones, límites, hábitos y formas de relacionarse. Evita resumir escenas, mencionar decisiones u objetos propios de un argumento y explicar cómo se resolvió un conflicto. Comprueba cada respuesta y sustituye las que dependan de un suceso concreto. El apartado de apariciones enlaza automáticamente con los cuentos.

## Del encargo a la página

Interpreta las indicaciones del autor antes de redactar. Distingue los hechos del mundo, las decisiones de producción y lo que necesita descubrir un niño. Conserva los motivos y las instrucciones en la documentación interna. Traduce los hechos a escenas, imágenes, vínculos o palabras en la voz de la página. Antes de publicar, elimina el texto que repite lo que ya se entiende al mirar o jugar. Mantén las descripciones accesibles que permiten entenderlo sin ver la imagen.

## Paginación y encuadre del libro

**Máximo obligatorio de 80 palabras por página de texto.** Cuenta todos los bloques de cada apertura, incluidos diálogos y onomatopeyas, separando las palabras por espacios. Apunta a 45–70 palabras. En escenas con muchos turnos de voz puede hacer falta cortar antes. Una escena admite tantas aperturas como necesite. Cada apertura lleva una ilustración original que hace avanzar la acción o revela un detalle.

Con una hoja de 577 × 721 px, letra de 20 px e interlineado de 1,72, tras descontar márgenes quedan unas 18 líneas antes de separar párrafos. A 950 px de ventana quedan unas 14. Esas líneas incluyen la capitular, los saltos de diálogo y el Fin. Las 80 palabras son un techo, nunca una garantía de ajuste. Mide con las fuentes cargadas.

Mantén el tamaño del libro fijo durante la lectura en la misma ventana y con las mismas preferencias. Conserva la tipografía, el interlineado y el espacio entre párrafos. Si el texto fuerza la altura, divide en un cambio de acción y genera otra ilustración. Evita recortes de los laterales y franjas vacías. Comprueba en móvil, a 950 y 1280 px y con letra ampliada. Verifica los bloques en orden una sola vez, los hallazgos, las capas, la entrega de objetos y todos los finales.

### Revisión de cada ilustración en el lector

- Contrasta cada aparición con su ficha y su lámina. Comprueba los ojos, las marcas y la anatomía de las especies, y los rasgos distintivos de los personajes incluso cuando cambien de expresión.
- Registra una zona pulsable por cada aparición reconocible de una especie del bestiario, incluidas las repeticiones en ambas rutas. Verifica la posición tras cada cambio de imagen.
- Conserva el efecto de risa existente con sílabas separadas, junto a la boca de quien ríe y solo durante la acción. Para sonidos nuevos genera ilustraciones transparentes independientes y enlázalas mediante `artwork`. Evita letras HTML y deformaciones de otros efectos.
- Todas las ilustraciones deben tener un movimiento ambiente suave que invite a mirar la escena. Elige el ritmo y el foco según la acción, deja quietos los momentos tiernos y reserva los rebotes para hallazgos, sonidos y remates cómicos. Evita el zoom brusco y el movimiento constante que dificulta leer los detalles.
- Coloca cada efecto donde nace en la ilustración y hazlo aparecer en el momento narrativo correcto. Las onomatopeyas se ven una vez al entrar en la página, con un rebote breve y delicado. Las risas conservan sílabas separadas, junto a la boca y solo durante la acción.
- Recorre ambas rutas en móvil y escritorio, también con movimiento reducido. Comprueba el momento de máxima visibilidad de cada efecto y que el movimiento, las lupas y los sonidos dejen visibles caras, objetos y marcas distintivas.
