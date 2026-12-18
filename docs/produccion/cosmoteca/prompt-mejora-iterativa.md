# Prompt de mejora iterativa de la Cosmoteca

Copia este prompt para continuar el objetivo en un nuevo ciclo:

```text
Continúa el objetivo en curso de dejar la página de la Cosmoteca finísima. Lee primero `docs/produccion/cosmoteca/objetivo-en-curso.md` y revisa el estado del repositorio, el último commit y la Cosmoteca real en el preview.

Trabaja en un ciclo pequeño y completo:

1. Detecta el problema más claro a partir de mis últimos comentarios, la inspección visual y el QA pendiente. No reabras decisiones de diseño que ya aprobé si no hay una regresión concreta.
2. Explica brevemente qué problema vas a corregir y dónde está. Luego corrígelo en los componentes, scripts, estilos o datos que correspondan. Mantén `index.astro` como composición; no acumules ahí lógica, CSS ni datos de planetas.
3. Conserva el diseño aprobado de la Cosmoteca y las diferencias propias de cada mundo. Los datos orbitales van en `cosmoteca-system.ts`; los contenidos narrativos y científicos van en los archivos de datos del mundo. No mezcles el diario «Así es», las leyes físicas ni las notas de campo.
4. Comprueba el comportamiento real en escritorio y móvil. Cuida el encuadre, el estado seleccionado, la navegación orbital, el zoom, el arrastre táctil, la legibilidad y el rendimiento. Usa capturas comparables del mismo estado y viewport; no inventes una referencia anterior.
5. Añade el resultado al AI QA Inbox con la URL local exacta, una captura final, pasos que otra persona pueda seguir y la captura anterior si existe.
6. Ejecuta lint, tests y build. Atiende cualquier fallo o regresión antes de cerrar.
7. Haz un commit pequeño y completo con un mensaje convencional en inglés, pushea a la rama activa y comprueba que el árbol queda limpio. Después deja el preview abierto y resume el cambio, la verificación y el SHA.

Si una mejora toca ciencia, mundo o contenido infantil, apóyala en worldbuilding y física; consulta dirección de arte para cambios visuales de mundo y deja la revisión narrativa infantil para el final de esos cambios editoriales. Mantén cada planeta independiente de los demás y evita comparaciones gratuitas, emojis y referencias a la Tierra.

No crees páginas de preview. Si no encuentras una mejora con evidencia suficiente, documenta el hallazgo en QA y propón el siguiente problema concreto en vez de añadir cambios cosméticos arbitrarios.
```
