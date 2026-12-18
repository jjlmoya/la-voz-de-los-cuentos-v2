# Objetivo en curso: dejar la Cosmoteca finísima

## Propósito

Mejorar la página existente de la Cosmoteca en ciclos pequeños y verificables hasta que su diseño, comportamiento, rendimiento, accesibilidad y código estén a la altura del resto del proyecto. Cada ciclo debe entregar una mejora concreta, visible y mantenible; las decisiones aprobadas en ciclos anteriores se conservan.

El prompt operativo para iniciar cada ciclo está en [prompt-mejora-iterativa.md](./prompt-mejora-iterativa.md).

## Diseño y comportamiento aprobados

- La escena contiene nueve planetas que recorren órbitas elípticas inmóviles, con el Sol en un foco. Pendaria está en una órbita interior. Vastoria ocupa la órbita exterior y tiene el doble de diámetro orbital que Pendaria. Los otros siete cuerpos permanecen oscuros, sin etiquetas ni detalles visibles.
- Los planetas conocidos mantienen su movimiento orbital y rotación mientras están seleccionados. Siempre hay un mundo activo: al entrar sin un mundo válido en la URL se elige el primero disponible; clicar el mundo ya activo o pulsar Escape no borra la selección. Los enlaces con `?mundo=` válido conservan su selección.
- La selección se hace con clic. El primer plano muestra un cuarto continuo de la esfera en la esquina inferior izquierda: el borde del cielo oculta la mitad izquierda y la tarjeta inferior cubre la mitad de abajo. La etiqueta negra va detrás del globo, con espacio suficiente para leer el nombre. No se convierte la textura en una cuña.
- El primer plano de Vastoria puede tener escala y resolución propias sin alterar su diámetro en la escena orbital. Pendaria conserva su tamaño aprobado.
- Los cuatro controles son iconos para alejar, acercar, centrar y cambiar al siguiente mundo conocido. El zoom mantiene el Sol como ancla. El arrastre se limita para conservar la referencia visual; sin zoom, el gesto vertical de móvil desplaza la página.
- La rotación de las texturas se procesa en GPU, se limita a 20 fps y se pausa cuando el globo está oculto o fuera de pantalla. Se respeta `prefers-reduced-motion`.
- La página conserva el lenguaje gráfico nocturno e ilustrado de la Cosmoteca y su jerarquía actual de investigación. «Así es», las leyes físicas y las notas siguen siendo secciones independientes.

## Estructura mantenible

- `apps/web/src/pages/cosmoteca/index.astro` compone la página y conecta los datos.
- `apps/web/src/components/cosmoteca/SolarSystem.astro` presenta la escena y sus controles.
- Los módulos de `apps/web/src/scripts/cosmoteca-*.ts` separan cámara, selección, globos y pestañas de investigación.
- `apps/web/src/styles/cosmoteca-solar.css` y `cosmoteca-research.css` contienen estilos por área.
- Las dimensiones y órbitas viven en `apps/web/src/data/cosmoteca-system.ts`; los contenidos de cada mundo viven en archivos de datos propios. Los componentes no deben contener datos específicos de un planeta.

## Forma de trabajar

1. Revisa el estado actual del código y la página real antes de proponer una mejora. Comprueba los cambios locales, el objetivo y las capturas de QA recientes.
2. Elige un problema concreto por ciclo. Prioriza lo que afecte al encuadre, la comprensión, el uso táctil, el rendimiento o la facilidad de mantenimiento.
3. Implementa el cambio en el módulo adecuado, reutilizando datos y componentes. Conserva el canon y el diseño que ya están aprobados.
4. Comprueba la página existente `/cosmoteca/` en escritorio y móvil. Captura el mismo encuadre antes y después cuando exista una referencia fiable; nunca inventes una captura anterior.
5. Registra el resultado en AI QA Inbox con URL local exacta, una captura final, pasos claros y la captura anterior cuando corresponda.
6. Ejecuta lint, tests y build. Corrige los fallos causados por el cambio antes de cerrar el ciclo.
7. Haz un commit pequeño, completo y con mensaje convencional en inglés; pushea cada mejora terminada. Deja el árbol limpio antes de empezar otra.

## Fuera de alcance de cada ciclo

No crear páginas de preview. No cambiar el canon, las leyes, el aspecto aprobado de Pendaria o Vastoria, ni el contenido de los mundos para resolver un problema visual del sistema. No concentrar lógica, estilos o datos en un `index.astro` monolítico. No encadenar varias mejoras sin QA y commit entre ellas.

## Criterio de avance

La Cosmoteca se considera lista para una revisión cuando el ciclo no deja regresiones visuales o de interacción, la navegación mantiene el contexto del sistema, el rendimiento sigue siendo fluido en escritorio y móvil, la verificación pasa, la captura queda en QA Inbox y el cambio está pusheado. El objetivo puede continuar con una nueva mejora concreta tras esa revisión.

## Última inspección: 2026-12-18

- En el preview de Pendaria, el planeta permaneció seleccionado mientras orbitaba. El diario «Así es» conserva sus imágenes enmarcadas y el artículo de la ley del color muestra pruebas distintas en forma de recortes de campo. No encontré una regresión visual clara que justificara cambiar el diseño aprobado.
- En un viewport CSS de 390 px, el documento no presentó desbordamiento horizontal. La emulación del navegador no produjo una captura móvil fiable en esta pasada; la entrada de QA enlaza la última captura móvil real del mismo diseño y deja los pasos para comprobarlo de nuevo.
- `npm run build` pasó. El aviso de chunk superior a 500 KB corresponde a `game.*` (698 KB); el módulo de la escena solar ronda 7,6 KB, así que ese aviso no señala un problema de rendimiento de Cosmoteca.
- Siguiente foco concreto: repetir en un dispositivo móvil real o una emulación validada la prueba de arrastre y zoom; comprobar que el foco del sistema se conserva al arrastrar, que los planetas no se pierden y que el gesto vertical sigue desplazando la página cuando el zoom está a escala normal. Guardar esa captura como línea base antes de tocar la cámara.
