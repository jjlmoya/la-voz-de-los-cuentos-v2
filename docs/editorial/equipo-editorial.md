# Equipo editorial de La Voz de los Cuentos

Al usar [create-story](../../.agents/skills/create-story/SKILL.md) para crear un cuento completo, Codex pone al trabajo a este equipo y reúne sus aportaciones. El objetivo es que la historia, las imágenes y lo que el niño puede descubrir o hacer se desarrollen juntos.

| Especialista | Qué aporta |
| --- | --- |
| [Especialista de Pendaria](../../.codex/agents/mundo_pendaria.toml) | Conoce Pendaria, sus regiones, lugares y formas de vida. Sitúa el relato y propone qué se puede descubrir allí. |
| [Especialista de El Finalizador](../../.codex/agents/saga_finalizador.toml) | Conoce la premisa de la saga, su tono y sus cuentos anteriores. Valora el encaje del nuevo relato y lo que deja para los siguientes. |
| [Narrativa infantil](../../.codex/agents/narrativa_infantil.toml) | Escribe o revisa una historia para la edad prevista, con escenas claras y un cierre que se entiende al leerla. |
| [Raccord de personajes](../../.codex/agents/raccord_personajes.toml) | Sigue la voz, el aspecto, las relaciones y lo que sabe o lleva cada personaje en cada escena y ruta. |
| [Aventura gráfica](../../.codex/agents/aventura_grafica.toml) | Diseña objetos propios de la aventura. Decide dónde ponerlos, cómo se encuentran, cuándo y cómo pueden usarse y cuáles quedan en la mochila para más adelante. |
| [Bifurcaciones](../../.codex/agents/bifurcaciones.toml) | Busca el momento en que una decisión cambia la historia. Diseña sus rutas y desenlaces. Puede recuperar un objeto de otro cuento cuando el nuevo uso resulte natural. |
| [Almendra](../../.codex/agents/almendra.toml) | Como bióloga, comprueba si una especie ya existe en el planeta. Si es nueva, propone su aspecto, hábitat, comportamiento y qué rasgo se descubriría en el cuento. |
| [Luna](../../.codex/agents/luna.toml) | Como física, comprueba si lo que sucede puede darse bajo las leyes del planeta y cómo encaja con la física del universo al conectar mundos. |
| [Dirección de arte](../../.codex/agents/direccion_arte.toml) | Convierte las escenas en aperturas ilustradas. Fija el estilo, la continuidad visual y cómo se muestran los hallazgos y las acciones. |

El coordinador reúne primero el contexto de mundo, saga, personajes y física. Con ese contexto se desarrolla el cuento. Bifurcaciones identifica los momentos donde la historia puede cambiar. Aventura gráfica concreta los objetos que permiten esas acciones y qué piezas quedan pendientes en el [registro editorial de objetos](objetos-de-cuentos.md), que también se puede consultar con [story-object-register](../../.agents/skills/story-object-register/SKILL.md). Almendra trabaja los avistamientos y dirección de arte prepara el libro con esas decisiones. Si una propuesta cambia el relato, el coordinador vuelve al especialista afectado.

Cada especialista puede concluir que una idea, un objeto, una rama o un descubrimiento sobran para esa historia. El coordinador resuelve las discrepancias con las fuentes editoriales y conserva para el autor las decisiones que cambiarían algo ya fijado. El alcance del encargo marca qué se entrega, desde un borrador hasta un cuento ilustrado integrado.

Para iniciar el flujo en Codex, escribe `$create-story` y da la idea, la saga o el mundo si ya lo tienes decidido, y hasta dónde quieres llevarla. Los especialistas son agentes de proyecto y conservan sus propias instrucciones. [Subagentes personalizados de Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents#custom-agents).

## Al crear un mundo o una saga

- **Mundo nuevo.** Crea su propio agente `mundo_<slug>` en `.codex/agents/`. Dale las fuentes de ese mundo, sus lugares, su modo de vivir y las decisiones que lo hacen distinto. Si lo comparten varias sagas, todas consultan a ese mismo agente.
- **Saga nueva.** Crea su propio agente `saga_<slug>`. Dale su premisa, público, tono, continuidad y fuentes de producción. Una saga nueva tiene su especialista aunque suceda en un mundo que ya existe.
- **Identidad.** Usa el slug de la ficha del catálogo y convierte sus guiones en guiones bajos. El archivo y el campo `name` coinciden. El perfil tiene `name`, `description` y `developer_instructions`. La skill [expand-world](../../.agents/skills/expand-world/SKILL.md) incluye este paso al incorporar el mundo o la saga.

Luna y Almendra trabajan con todos los mundos. Si una ley o especie está por definir, sus aportaciones quedan identificadas como propuestas para que se puedan revisar junto al cuento.
