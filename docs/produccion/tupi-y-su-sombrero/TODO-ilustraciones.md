# TODO · Ilustraciones definitivas de Tupi y su Sombrero

**Estado pendiente.** El cuento y el lector funcionan con maquetas. Faltan 30 imágenes definitivas. La cola, el orden, los destinos y los encargos individuales están en [imagenes-pendientes.md](imagenes-pendientes.md) y [lote-arte.json](lote-arte.json).

## Prompt para el siguiente agente

```text
Completa las ilustraciones definitivas de Tupi y su Sombrero en este repositorio. Lee primero docs/produccion/tupi-y-su-sombrero/TODO-ilustraciones.md, imagenes-pendientes.md, encargos-arte.json y dossier.md, además de las skills create-story, imagegen, design-bestiary-species y ai-qa-inbox. Consulta el manuscrito y el lore de Pendaria.

Usa directamente docs/referencias/tupi-y-su-sombrero/tupi-referencia.webp como referencia visual en cada generación. Conserva el grafito y las ceras grises, el papel visible, el trazo irregular, Tupi pequeño y encorvado y el sombrero mucho mayor, con copa torcida en espiral, ala enrollada, ojos oblicuos y dientes triangulares. El norte es escaso en vida y pierde color gradualmente. Evita 3D, acabado plástico, relleno uniforme, desenfoque y colores saturados.

Genera los 30 encargos de lote-arte.json siguiendo la instrucción común y cada encargo de imagenes-pendientes.md. Empieza por los retratos actuales y las edades propuestas, continúa con la araña, las 18 aperturas, las dos portadas y el icono del bosque. Usa los retratos aprobados como referencias adicionales. Genera cada imagen por separado con la herramienta integrada si está disponible. Si falta cuota o la herramienta no está disponible, registra lo pendiente. La alternativa CLI de imagegen requiere autorización explícita y OPENAI_API_KEY. No inventes una autorización ni uses otra vía para eludirla.

Respeta el raccord de las dos ramas. Hay un único agujero. Termina en la copa en la ruta de tirar y en la suela en la ruta de soltar. El sombrero no puede aparecer puesto y separado a la vez. La araña gris de ocho patas aparece solo en el rincón de la apertura 03. No añadas personajes, especies ni textos decorativos.

Guarda los originales con los números 01 a 30. Ejecuta node scripts/preparar-lote-tupi.mjs carpeta-de-originales carpeta-nueva-de-revision. Revisa visualmente cada WebP preparado y su continuidad con la apertura anterior y siguiente. Integra los archivos revisados en los destinos del manifiesto. Actualiza títulos, alt y fichas de ilustración para describir el arte real. Mantén como propuestas las decisiones editoriales pendientes. No vuelvas a ejecutar los generadores de maquetas sobre las imágenes definitivas.

Recalcula el área interactiva de la araña a partir de la imagen 03 y revisa los anclajes y tiempos de los sonidos gráficos de 06, 11 y 16. Comprueba en móvil y escritorio ambos finales, perfiles, álbumes, mapa, bestiario, letra ampliada y movimiento reducido. Ejecuta lint, test, validate, test:maps, check-image-assets y build. Registra las comprobaciones en AI QA Inbox y en verificacion.md. Completa el objetivo solo cuando las 30 imágenes originales estén integradas y verificadas.
```

## Checklist de cierre

- [ ] Generar y revisar los cuatro retratos actuales y los cuatro estudios de edad.
- [ ] Generar la lámina transparente de la araña.
- [ ] Generar las 18 aperturas y revisar el raccord de ambas ramas.
- [ ] Generar las dos portadas y el icono del bosque.
- [ ] Preparar e integrar los 30 WebP, actualizar las descripciones y revisar las zonas interactivas.
- [ ] Verificar lector, perfiles, mapa y bestiario en móvil y escritorio.
- [ ] Ejecutar las comprobaciones, registrar QA y cerrar la lista de pendientes.
