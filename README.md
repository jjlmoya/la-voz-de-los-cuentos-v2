# La Voz de los Cuentos

El repositorio contiene el universo editorial y sus producciones. La web es una aplicación dentro de él; consume el catálogo compartido y no mantiene copias independientes de los cuentos.

La primera saga es **El Finalizador**. Su primer cuento es **La canción de Nora**. Los cuentos son autónomos y conclusivos; la saga comparte personajes, lugares y estilo.

## Estructura

```text
metadata/finalizador/
  saga.json
  estilo.json
  personajes/<personaje>/
    ficha.json
    retrato.json
    imagenes/retrato.webp
  mundo/
  cuentos/la-cancion-de-nora/
    cuento.json
    imagenes/
    ilustraciones/
apps/web/                 Web Astro y tema común del sitio
packages/content/         Catálogo, referencias cruzadas y validación
scripts/                  Preparación de imágenes WebP
```

## Desarrollo

Node 22.23.4 o superior y npm 10. Se incluye un Node compatible local al proyecto para ejecutar los scripts sin modificar la instalación del sistema.

```sh
npm ci
npm run dev
```

Abrir [La canción de Nora](http://127.0.0.1:4321/cuentos/la-cancion-de-nora/).

```sh
npm run validate
npm test
npm run build
npm run preview
```

La web se genera en `apps/web/dist/`. Las imágenes son WebP, las fuentes se sirven localmente y el lector funciona con ratón, teclado y gestos táctiles. La narración la realiza el autor; no hay voz automática.

Consulta [el catálogo compartido](metadata/README.md), [el tema de la web](docs/tema-web.md) y [la dirección editorial](docs/vision.md).

## Juegos de los cuentos

Los juegos tienen repositorios independientes, una librería integrable y demo web bilingüe. La [arquitectura de juegos](docs/arquitectura-juegos.md) y la [skill create-story-game](.agents/skills/create-story-game/SKILL.md) documentan el proceso. Para generar otro repositorio:

```sh
npm run game:create -- --slug mi-juego --name "Mi juego" --directory ../mi-juego
```

Primer juego: `../nora-violin`, ensayo de violín de Nora. Ejecuta `npm run dev` dentro de ese repo para abrir su demo independiente.

## Mapas ilustrados

[Arquitectura y guía para otras sagas](docs/arquitectura-mapas.md). El [mapa de Pendaria](http://127.0.0.1:4321/mundos/pendaria/) usa un visor ilustrado inmersivo con Leaflet 1.9.4. Las imágenes, los rótulos y las interacciones son capas independientes. Toda la configuración se realiza en código y metadata; no hay panel de administración.
