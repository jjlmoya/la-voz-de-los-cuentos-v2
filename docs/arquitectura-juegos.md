# Juegos asociados a cuentos

Los juegos se desarrollan en repositorios independientes. La web consume paquetes versionados, como hace `D:/code/games` con los juegos GameBob. No importa archivos desde repositorios vecinos para producción.

La skill versionada está en `.agents/skills/create-story-game/`. Su generador crea la librería `packages/game`, una demo `apps/demo`, traducciones castellano/inglés con claves tipadas, compilación ESM, declaraciones TypeScript y CSS exportado. La instalación personal de la skill permite usarla desde otros chats; esta copia del repositorio es la fuente mantenida.

```powershell
node .agents/skills/create-story-game/scripts/create-game.mjs --slug nora-violin --name "El violín de Nora" --directory ../nora-violin --preset violin
```

La generación no sobrescribe destinos existentes. Inicializa Git local con rama `feat/initial-game`, hace el commit inicial y crea y sube el repo GitHub privado mediante `gh`, en la cuenta autenticada. `--owner` permite indicar organización o usuario; `--visibility` admite `private` (por defecto) o `public`. Requiere Git configurado y `gh auth login` completado. No publica paquetes npm ni despliega aplicaciones.

Para completar un scaffold ya creado, utiliza `--publish-existing` con `--slug` y `--directory`. Conserva los archivos ante fallos y verifica la coincidencia entre el commit local y remoto. No fuerza pushes ni enlaza un repo GitHub existente sin un remoto local que coincida.

## Contrato inicial

`createGame({ root, locale, title, notes, bpm, progressKey, storage, onComplete })` devuelve `pause`, `resume`, `setMuted` y `destroy`. El runtime no depende de Astro; no toca el DOM durante su importación. Cada juego limita sus estilos a una raíz propia (`.nora-violin` en Nora). La demo y `apps/web/src/scripts/story-game.ts` actúan como anfitriones. El componente `StoryGame.astro` carga la librería y sus estilos solo al pulsar Jugar y la destruye al cerrar.

Los recursos y secuencias pertenecen al contenido del juego. La entidad editorial `juego`, ubicada en la carpeta del cuento, referencia cuento, saga, personajes, música y portada. El catálogo valida el tipo y la saga del cuento y el tipo de la ilustración, además de exigir castellano e inglés. El componente deriva los juegos asociados al cuento del catálogo. La versión empaquetada se conserva en `vendor/` hasta publicar en un registro; el build no depende de un directorio vecino.

El guardado se aísla por cuento, juego y versión, mediante servicios del anfitrión. Las versiones del paquete se fijan en la web. El runtime emite resultados; las recompensas narrativas y su persistencia pertenecen al anfitrión.

## Nora

Primer repositorio: `D:/code/nora-violin`. Menú ilustrado, ensayo rítmico y juego libre; gesto de frotado arriba/abajo, guía izquierda, zona de instrumento iluminada, primeros gestos asistidos y personaje por capas con brazo y arco articulados. Utiliza grabaciones de violín solo VSCO 2 CE bajo CC0, con origen, preparación y licencias en el repo y en el paquete. El progreso se guarda por cuento y juego. El juego se integra en la página de su cuento; no tiene página independiente.

La canción editorial está en `metadata/finalizador/musica/cancion-de-nora.json`. La secuencia de ejercicio no es su partitura. Para el modo de canción necesitamos grabación aprobada, acceso al archivo, autorización de uso correspondiente y mapa de notas sincronizado. Las tomas pendientes de escucha no se asumen aprobadas.
