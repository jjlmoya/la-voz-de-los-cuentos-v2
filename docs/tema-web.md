# Tema de La Voz de los Cuentos

La identidad de la web pertenece al sitio, no a una saga. La saga define sus personajes, su mundo y el estilo de sus ilustraciones; el sitio proporciona el rincón de lectura que los recibe.

## El rincón de los cuentos

El mismo selector ajusta el aspecto completo del sitio, el libro y las fichas: superficies, cabecera, navegación, sidebar, fondos, controles y texto. El usuario elige entre tres versiones que se mantienen al pasar de la historia a una ficha.

- **Blanco**: rincón claro, papel luminoso y tonos azulados suaves.
- **Sepia**: papel crema, madera cálida y tinta tostada.
- **Oscuro**: biblioteca nocturna ilustrada, azul profundo y luz de farol.

La ambientación rodea el libro sin competir con sus dibujos ni con el texto. Los componentes evitan bordes gruesos, contadores visibles y mensajes que interrumpan la historia.

Los tokens comunes y las tres paletas están en `apps/web/src/theme/tokens.css`. La ambientación nocturna compartida está en `apps/web/src/theme/imagenes/` y se aplica en el tema Oscuro. Los colores propios de cada saga siguen en su metadata editorial.

## Tipografía

- **Bree Serif**: títulos, marca y pequeños acentos de cuento. Formas redondeadas, cercanas y cálidas.
- **Lora**: texto de la historia. Serif suave, pensada para leer, con interlineado amplio.
- **Nunito**: navegación y controles. Formas redondeadas y claras.

Las fuentes se sirven localmente; no dependen de llamadas a proveedores externos. El lector permite ajustar letra y luz sin modificar el entorno de la biblioteca.

## Componentes comunes

La cabecera, el sidebar de saga, el libro ilustrado, las fichas individuales y los ajustes comparten tokens. Los títulos, los enlaces a personajes y las ilustraciones se resuelven desde el catálogo.

Cada apertura del libro tiene una ilustración propia y una selección editorial explícita de párrafos. No se repiten dibujos para rellenar páginas. El texto se conserva en una sola fuente y los pliegos se vinculan a sus identificadores.

La esquina del papel permite pasar las hojas. También funcionan teclado y gestos táctiles. La animación conserva el anverso y el reverso sin reflejar las letras. Se respeta la preferencia del dispositivo de reducir el movimiento.

Las fichas de personaje son individuales. El tema elegido se conserva entre la lectura y esas fichas. No se presenta una hoja compartida ni un listado técnico de parámetros visuales como contenido infantil.

## Contenido real

No se anuncian piezas de audio o música que aún no estén disponibles. La narración pertenece al autor. Los materiales futuros se conservan en metadata para producción, sin convertirse en botones ni reproductores vacíos.
