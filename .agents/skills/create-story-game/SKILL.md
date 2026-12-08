---
name: create-story-game
description: Crea un repositorio independiente para un juego de La Voz de los Cuentos, con librería integrable, demo web y castellano e inglés. Úsala al iniciar o adaptar un juego asociado a un cuento.
---

# Crear un juego de cuento

La web consume juegos; sus mecánicas viven en repositorios independientes. Referencia la saga, cuento, personajes y música mediante sus identificadores editoriales de `metadata/` del repositorio de cuentos. No dupliques el canon ni conviertas una melodía de ejercicio en canción oficial.

## Generar el repositorio

Ejecuta el generador incluido desde cualquier directorio:

```powershell
node <skill>/scripts/create-game.mjs --slug mi-juego --name "Mi juego" --directory D:/code/mi-juego
```

Para un ensayo de violín añade `--preset violin`. El preset contiene una mecánica inicial de ritmo con notas de ejercicio reemplazables; no constituye un juego final ilustrado ni una reproducción de la canción del cuento.

El generador exige un destino inexistente y Git y GitHub CLI autenticados. Crea el repo local con rama `feat/initial-game`, el commit `feat: initialize story game`, un repo GitHub privado en la cuenta autenticada, el remoto `origin` y hace push. Verifica que el commit remoto coincida. Usa `--owner Game-Bob` para otra cuenta u organización y `--visibility public` únicamente cuando esa visibilidad esté autorizada. Crear el juego mediante esta skill incluye crear su repo privado en GitHub; no incluye publicar paquetes npm ni desplegar la web.

Para completar la publicación de un repo generado anteriormente: `node <skill>/scripts/create-game.mjs --slug mi-juego --directory D:/code/mi-juego --publish-existing`. Usa los mismos propietario y visibilidad de la creación. No sobrescribe archivos, no fuerza pushes y rechaza remotos ajenos o repos GitHub ya existentes sin un `origin` correspondiente. Si hay fallos de red conserva el trabajo; corrige la causa y reintenta, sin crear nombres alternativos ni eliminar repos. Si la creación remota llegó a completarse pero no se configuró `origin`, inspecciona el repo antes de enlazarlo manualmente. El modo de reanudación no cambia la visibilidad de un repo existente.

Instala dependencias con `npm install`; ejecuta `npm run check`, `npm run build` y `npm run pack:check`. `npm run dev` abre la demo. Revisa la interacción real con teclado y táctil cuando desarrolles la mecánica.

## Arquitectura que conservar

- `packages/game`: paquete ESM `@gamebob/<slug>`, tipos y CSS exportados. Ningún acceso al DOM al importar. La entrada `createGame` recibe contenedor, idioma, contenido y servicios del anfitrión; devuelve pausa, reanudación, sonido y destrucción. Libera audio, eventos y ciclos de animación al destruir.
- `apps/demo`: aplicación independiente que consume el paquete compilado. El anfitrión implementa persistencia; la librería no conoce Astro, cuentas, analytics ni rutas de la web. El paquete se carga al jugar, no al leer el cuento.
- Castellano e inglés obligatorios: mismas claves tipadas, textos visibles, feedback, accesibilidad e instrucciones traducidos. No incrustes textos en la lógica. El selector de idioma de la demo no decide el idioma de la web.
- El contenido es configuración: secuencias, dificultad, identidad visual y referencias del cuento. Separa mecánica y recursos narrativos. Usa CSS bajo la raíz del juego y evita modificar `body`, títulos o idioma del documento anfitrión.
- El guardado se aísla por cuento, juego y versión del formato. El anfitrión valida y migra los datos cargados; nunca confíes en que el guardado esté disponible. No bloquees el cuento tras una victoria ni impongas premios, cuentas o tracking sin un diseño solicitado.
- El juego debe ser comprensible visualmente para niños, con instrucciones breves, controles táctiles grandes, teclado, contraste y movimiento reducido. El audio empieza tras un gesto y se suspende al pausar u ocultar el juego.

Registra el encargo concreto en `docs/brief.md` del juego. Comprueba los recursos musicales disponibles antes de prometer sincronización con una grabación. Para integrar un juego existente usa un adaptador; no conviertas todos los repos ni extraigas un motor general sin una necesidad real.
