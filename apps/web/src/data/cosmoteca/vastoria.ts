import portrait from '../../theme/imagenes/vastoria/luna-recorte.webp';
import lawWeightSketch from '../../theme/imagenes/vastoria/ley-peso-luna-sin-borde.webp';
import weightForcesSketch from '../../theme/imagenes/vastoria/peso-fuerzas-boceto.webp';
import weightMeterSketch from '../../theme/imagenes/vastoria/peso-muelle-medidor.webp';
import brokenWeightSpringSketch from '../../theme/imagenes/vastoria/peso-muelle-roto.webp';
import massBalanceSketch from '../../theme/imagenes/vastoria/peso-balanza-masa.webp';

export default {
  portrait,
  orbitScale: 1.12,
  about: [
    { title: 'Un bosque a ras del suelo', text: 'Agáchate hasta que tus ojos queden a la altura de una semilla. Una grieta se convierte en un barranco y, encima de ti, una hoja hace las veces de tejado. Así de grande se ve Vastoria para muchos de sus habitantes.' },
    { title: 'El río que se abre en abanico', text: 'En el mapa en revisión, el agua baja de las montañas, pasa entre bosques húmedos y se divide en muchos brazos antes de llegar al mar. Desde arriba parecen los dedos de una mano.' },
    { title: 'Una sombra del tamaño de una plaza', text: 'En la llanura de sal del boceto quedan unos arcos de piedra. Desde abajo cuesta ver dónde termina cada arco. Cuando el sol cambia de sitio, su sombra atraviesa el suelo blanco.' },
  ],
  laws: [
    {
      title: 'El peso de una piedrita',
      byline: 'Cuaderno de campo de Luna · Vastoria',
      fieldTitle: '¡Uf, cuánto cuesta!',
      illustration: lawWeightSketch,
      alt: 'Apunte infantil a lápiz de Luna en Vastoria, agachada y sudando mientras intenta levantar una piedra pequeña.',
      observation: 'Al llegar a Vastoria vi una piedrita junto al camino. Me agaché, cerré los dedos alrededor de ella e intenté levantarla. ¡Uf! El brazo se me puso duro y se me escapó un soplido. La piedra apenas subió; yo acabé con la nariz arrugada y una pregunta dando vueltas en la cabeza.',
      scienceTitle: 'Vastoria atrae la piedra',
      forceIllustration: weightForcesSketch,
      forceAlt: 'Boceto sin palabras: la mano de Luna intenta levantar una piedra; una flecha señala hacia arriba y otra hacia el suelo.',
      forceCaption: 'Mi mano empuja hacia arriba; la gravedad de Vastoria atrae la piedra hacia abajo.',
      explanation: 'En Vastoria, la gravedad atrae la piedra hacia el suelo. La masa me dice cuánta piedra hay; el peso es la fuerza con que Vastoria la atrae. Para levantarla, tengo que hacer con la mano más fuerza hacia arriba. ¡Mi brazo lo notó antes que yo! Apunto la cuenta en mi libreta: P = m × g.',
      formulaLabel: 'Tres letras para entender el peso',
      formulaAria: 'Peso es igual a masa por gravedad',
      formula: 'P = m × g',
      terms: [
        { symbol: 'P', unit: 'N', meaning: 'P es el peso: la fuerza con que Vastoria atrae mi piedra. El medidor la marca en newtons (N), que son unidades para anotar fuerzas.' },
        { symbol: 'm', unit: 'kg', meaning: 'm es la masa: cuánta piedra hay. La averiguo con la balanza y la anoto en kilogramos (kg). ¡Cien gramos son 0,10 kg! Casi se me escapa el cero al apuntarlo.' },
        { symbol: 'g', unit: 'N/kg', meaning: 'g me dice cuánta fuerza de gravedad recibe cada kilogramo. Se mide en newtons por kilogramo (N/kg): los newtons de fuerza que corresponden a cada kg.' },
      ],
      variableStory: 'P, m y g parecían tres letras que no se conocían. Dibujé una piedrita junto a P y una balanza junto a m. Al juntarlas en la cuenta, por fin encajaron.',
      experimentTitle: 'Dos intentos y una medida',
      failureIllustration: brokenWeightSpringSketch,
      failureAlt: 'Boceto sin palabras de una piedra y un muelle roto en el suelo, junto a una mano sorprendida.',
      failureCaption: '¡Plic! El muelle no aguantó.',
      failureTitle: '¡Plic! El primer muelle se rompió',
      failureText: 'Enganché la piedra con cuidado, pero el muelle se estiró demasiado y se partió antes de que pudiera leer la escala, las rayitas con números. ¡Plic! Di un saltito del susto y la piedra cayó al suelo. Era un medidor para fuerzas pequeñas: la aguja no alcanzó a decirme el peso. Me aparté un pasito, recogí la piedra y anoté: «Este intento no cuenta; necesito un muelle más fuerte».',
      experimentIllustration: weightMeterSketch,
      experimentAlt: 'Boceto sin palabras de una mano que sujeta un medidor de muelle con una piedra colgada, sin tocar el suelo.',
      experimentCaption: 'La piedra cuelga libremente del gancho.',
      experimentIntro: 'Busqué un medidor preparado para fuerzas mayores. Después de aquel ¡plic!, me acerqué al muelle nuevo despacito y revisé dos veces que estuviera bien enganchado.',
      experimentSteps: [
        'Con el gancho vacío, puse la aguja en cero. ¡Uf, esta vez se quedó tan tranquila!',
        'Colgué la piedra con suavidad, sin que tocara el suelo. Empezó a balancearse y yo me quedé quieta, quietísima, para no marearme con ella.',
        'Esperé a que parara y leí las rayitas: P = 1,6 N. ¡El muelle había aguantado y ya tenía el peso!',
      ],
      experimentResult: 'El muelle sostiene la piedra hacia arriba mientras la gravedad la atrae hacia abajo. Cuando se queda quieta, las dos fuerzas se compensan y la lectura me da una buena medida de su peso. ¡Qué alivio ver un número después del primer susto!',
      balanceTitle: 'La balanza me cuenta la masa',
      balanceIllustration: massBalanceSketch,
      balanceAlt: 'Boceto sin palabras de una balanza nivelada: una piedra en un platillo y pesas conocidas en el otro.',
      balanceCaption: 'La piedra y las pesas mantienen la balanza nivelada.',
      balanceIntro: 'Con el peso medido, me faltaba saber cuánta piedra había. Saqué una balanza de dos platillos y unas pesas con sus gramos anotados. Vastoria atrae la piedra y las pesas a la vez; cuando los platillos quedan a la misma altura, sus masas son iguales.',
      balanceSteps: [
        'Con los platillos vacíos, ajusté la balanza hasta que quedaron a la misma altura.',
        'Puse la piedra en un platillo y añadí pesas al otro. Clin, clin. La barra se inclinaba mientras yo contenía el aliento.',
        'Cuando la barra quedó horizontal y los platillos a la misma altura, sumé las pesas: 100 gramos, o 0,10 kilogramos. Ese número es la masa de mi piedra.',
      ],
      calculationTitle: 'Las letras por fin encajan',
      calculationStory: 'Ya tenía las dos pistas: el peso que marcó el muelle y la masa que encontré con la balanza. Para saber cuánta fuerza de gravedad corresponde a cada kilogramo, dividí P entre m. ¡Esta vez no se me perdió ningún cero!',
      calculationFormula: 'g = P ÷ m = 1,6 N ÷ 0,10 kg = 16 N/kg',
      calculationResult: 'En el sitio de Vastoria donde hice la prueba, la gravedad ejerce unos 16 newtons por cada kilogramo de piedra. Eso es lo que significa 16 N/kg. ¡P, m y g por fin encajaron en mi libreta!',
    },
  ],
  investigation: null,
  notes: [
    { state: 'question', title: '¿Cuánto pesa una piedra aquí?', text: 'La piedrita me costó levantarla. Para saber su peso, quiero medir cuánto la atrae Vastoria.' },
    { state: 'doubt', title: 'Quizá el aire sea más denso', text: 'Eso podría ayudar a algunas alas a sostenerse. También podría costar más avanzar. Necesito medir el aire.' },
    { state: 'certain', title: 'Aquí también se puede volar', text: 'Hay animales que vuelan en Vastoria. Quiero fijarme en cómo se separan del suelo y en qué hacen con las alas al aterrizar.' },
    { state: 'doubt', title: 'Una cuesta que ayuda', text: 'Si el viento sube por una ladera, quizá un animal pueda ganar altura con menos aleteos. Quiero observar cómo despega con la brisa.' },
    { state: 'doubt', title: 'Piedras que aguantan juntas', text: 'Un arco podría seguir en pie si sus piedras se aprietan unas contra otras. Miraría sus juntas y buscaría por dónde entra el agua.' },
    { state: 'question', title: '¿Adónde va el agua de las salinas?', text: 'En el boceto aparecen charcos entre las costras de sal. ¿Se secan al sol o hay un cauce que los lleva al mar? Seguiría el borde después de llover.' },
  ],
};
