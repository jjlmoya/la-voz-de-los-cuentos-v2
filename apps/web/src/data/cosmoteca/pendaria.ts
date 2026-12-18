import portrait from '../../theme/imagenes/cosmoteca-luna-pendaria.webp';
import pathJournal from '../../theme/imagenes/pendaria-cosmoteca/diario-camino.webp';
import riverJournal from '../../theme/imagenes/pendaria-cosmoteca/diario-tres-brazos.webp';
import colorJournal from '../../theme/imagenes/pendaria-cosmoteca/diario-color-norte.webp';
import dayJournal from '../../theme/imagenes/pendaria-cosmoteca/diario-ciclo-abierto.webp';
import lawMap from '../../theme/imagenes/pendaria-cosmoteca/ley-mapa.webp';
import lawFirst from '../../theme/imagenes/pendaria-cosmoteca/ley-fallo.webp';
import lawMethod from '../../theme/imagenes/pendaria-cosmoteca/ley-comparacion.webp';

export default {
  portrait,
  orbitScale: 1.12,
  investigation: 'color',
  aboutTitle: 'Mis primeras páginas de Pendaria',
  aboutByline: 'Diario de exploración · primeras páginas',
  aboutIntro: 'He llegado con lápices, una libreta y muchas preguntas. Aquí las cosas pueden quedarse a medias y seguir siendo parte del paisaje. Voy a mirar despacio: a veces la mejor pista aparece cuando me paro.',
  about: [
    {
      title: 'El camino se hizo dos',
      text: 'Salí a pasear siguiendo unas huellas de barro. El caminito avanzaba entre hierbas y, de pronto, se abrió en dos. Miré a un lado, miré al otro… y elegí el que tenía una flor amarilla. ¡Pisé una raíz blandita y casi me senté de golpe! Me reí, me sacudí las rodillas y dibujé las dos rutas para acordarme de que ninguna tenía que desaparecer.',
      photoNote: 'Dos caminos y una flor amarilla',
      illustration: pathJournal,
      alt: 'Un sendero se ramifica entre hierbas, flores y colinas verdes del sur de Pendaria.',
    },
    {
      title: 'Conté tres brazos… y me mojé',
      text: 'En la Vega de los Tres Hilos oí el agua antes de verla. El río se repartía en tres brazos anchos. Me agaché para contar dónde iba cada uno; al inclinarme demasiado, ¡plip!, una gota me cayó en la nariz. El agua seguía su viaje por varios caminos. Anoté los tres y dejé espacio por si mañana descubro otro recodo.',
      photoNote: 'La gota que interrumpió mi cuenta',
      illustration: riverJournal,
      alt: 'Un río azul se divide en tres brazos entre juncos y pequeñas islas de la Vega de los Tres Hilos.',
    },
    {
      title: 'Los colores se fueron despacito',
      text: 'Caminé hacia el norte siguiendo el cambio del paisaje. Los verdes y los ríos de color se hicieron cada vez menos intensos; más adelante, quedaron solo los contornos dibujados. Me detuve justo donde el camino cruzaba el ecuador y anoté lo que veía a cada lado. ¡Tuve que volver a contar mis lápices para asegurarme de que no había perdido ninguno!',
      photoNote: 'El sur coloreado y el norte de contornos',
      illustration: colorJournal,
      alt: 'Un paisaje de Pendaria pasa gradualmente de verdes y flores del sur a contornos del paisaje sin color hacia el norte.',
    },
    {
      title: 'La tarde dejó una puntita pendiente',
      text: 'En el pueblo, la luz bajó mientras una vecina guardaba sus cestas. Yo ya tenía sueño, pero el cielo parecía tardar un poquito en cerrar el día. Me tapé con la manta, saqué un pie, lo volví a meter y ¡por fin encontré una postura cómoda! Al despertar, pregunté si alguien había visto el final de la noche. En Pendaria, algunos ciclos pueden quedarse abiertos.',
      photoNote: 'Me dormí antes de resolver la última pregunta',
      illustration: dayJournal,
      alt: 'Una aldea de Pendaria descansa al anochecer bajo un cielo de ciclo abierto, con casas sencillas y colinas de colores suaves.',
    },
  ],
  laws: [
    {
      format: 'field',
      title: 'El color se apaga al norte',
      byline: 'Investigación de campo · Pendaria',
      observation: 'En el mapa, el sur conserva sus colores y, al avanzar hacia el norte, estos se van apagando poco a poco hasta que solo quedan los contornos. El cambio sigue el eje norte-sur. Para entender dónde empieza la transición, elegí el ecuador como punto de partida de mis observaciones; no sé aún dónde comienza exactamente ni qué la provoca.',
      observationImage: lawMap,
      observationAlt: 'Recorte del cuaderno con un transecto de Pendaria: sur coloreado, línea de estudio en el ecuador y norte representado solo con contornos.',
      observationCaption: 'Un recorrido de observación de sur a norte.',
      firstTitle: 'Una muestra sola no me daba la respuesta',
      firstAttempt: 'Probé pigmento en la mitad norte. Apareció al principio, pero después se apagó. Ese primer intento me confirmó que algo ocurría, aunque no me decía cómo cambiaba el color de un lugar a otro ni cuándo empezaba la transición.',
      firstImage: lawFirst,
      firstAlt: 'Recorte de una hoja de campo: una muestra de pigmento se desvanece sobre el paisaje norteño sin color, junto a una pregunta dibujada.',
      methodTitle: 'Comparar muestras en el mismo recorrido',
      method: 'Preparé un plan de prueba para estudiar la franja: usaría muestras iguales y las observaría en distintos puntos desde el ecuador hacia el norte. El dibujo muestra lo que quiero comprobar, no el resultado de una prueba ya realizada. Así podría comparar el cambio sin confundir el pigmento con el color propio del paisaje.',
      methodImage: lawMethod,
      methodAlt: 'Recorte de campo con muestras comparadas al sur y al norte, en una secuencia temporal de pigmento que se apaga en el norte.',
      steps: [
        'Anotar el aspecto de cada muestra al colocarla y marcar el punto del recorrido.',
        'Volver a observarlas tras el mismo intervalo y registrar cualquier cambio.',
        'Comparar los resultados con el paisaje y repetir la observación para comprobarla.',
      ],
      result: 'Lo que ya observé: el norte carece de color; la transición desde el sur es gradual y coincide con el eje norte-sur. En una prueba, el pigmento aplicado en la mitad norte apareció y luego se apagó. La comparación de varias muestras es el siguiente experimento, no un resultado confirmado.',
      openQuestion: '¿Qué hace que el color se desvanezca? ¿La distribución del color comparte causa con otras formas de incompletitud? Todavía no tengo pruebas para responderlo.',
    },
  ],
  notes: [
    {state:'certain', title:'Los estados intermedios pueden durar', text:'Una forma abierta, un recorrido ramificado o una fase material intermedia pueden mantenerse sin romperse.'},
    {state:'certain', title:'El norte pierde el color poco a poco', text:'La transición es gradual. El norte no tiene color, pero la causa del fenómeno aún se desconoce.'},
    {state:'certain', title:'El agua puede tomar varios caminos', text:'En la Vega de los Tres Hilos, el río se abre en tres brazos que siguen por rumbos distintos.'},
    {state:'certain', title:'Una hora dura 50 minutos', text:'El día tiene 23 horas. El cierre de algunos días puede quedar pendiente.'},
    {state:'doubt', title:'¿Una misma ley está detrás de todo?', text:'Las formas y los recorridos pueden quedar abiertos. Todavía no sé si comparten una causa profunda.'},
    {state:'question', title:'¿Qué hace desaparecer el color?', text:'El pigmento aparece y se apaga al norte. Quiero comparar lugares, momentos y materiales.'},
  ],
};
