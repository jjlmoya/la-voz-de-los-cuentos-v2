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
      observation: 'Al llegar a Vastoria vi una piedrita junto al camino. Cerré los dedos alrededor de ella e intenté levantarla. ¡Uf! Se me puso duro el brazo y se me escapó un soplido. La piedra apenas se movió; yo sí acabé haciendo una mueca.',
      scienceTitle: 'Vastoria atrae la piedra',
      forceIllustration: weightForcesSketch,
      forceAlt: 'Boceto sin palabras: la mano de Luna intenta levantar una piedra; una flecha señala hacia arriba y otra hacia el suelo.',
      forceCaption: 'Mi mano hace fuerza hacia arriba; Vastoria atrae la piedra hacia abajo.',
      explanation: 'En Vastoria, la gravedad atrae la piedra hacia el suelo. La masa cuenta cuánta materia tiene; el peso es la fuerza con que Vastoria la atrae. Si quiero que suba, tengo que hacer con la mano una fuerza mayor hacia arriba. En mi cuaderno anoto la cuenta: P = m × g.',
      formulaLabel: 'Tres letras para entender el peso',
      formulaAria: 'Peso es igual a masa por gravedad',
      formula: 'P = m × g',
      terms: [
        { symbol: 'P', unit: 'N', meaning: 'P es el peso: la fuerza con que Vastoria atrae mi piedra. El muelle me lo marca en newtons.' },
        { symbol: 'm', unit: 'kg', meaning: 'm es la masa: cuánta materia tiene la piedra. La averiguo con la balanza y la escribo en kilogramos.' },
        { symbol: 'g', unit: 'N/kg', meaning: 'g me dice cuánta fuerza recibe cada kilogramo por la gravedad. Para encontrarla, divido el peso entre la masa.' },
      ],
      variableStory: 'En mi libreta, cada letra tiene su tarea. Las tres se quedan dando vueltas en mi cabeza hasta que consigo juntarlas en la cuenta.',
      experimentTitle: 'Dos intentos y una medida',
      failureIllustration: brokenWeightSpringSketch,
      failureAlt: 'Boceto sin palabras de una piedra y un muelle roto en el suelo, junto a una mano sorprendida.',
      failureCaption: '¡Plic! El muelle no aguantó.',
      failureTitle: '¡Plic! El primer muelle se rompió',
      failureText: 'Enganché la piedra con cuidado, pero el muelle se estiró demasiado y se partió antes de que pudiera leer la escala. ¡Plic! Di un saltito del susto y la piedra cayó al suelo. Ese medidor servía para fuerzas pequeñas: la aguja no llegó a darme el peso.',
      experimentIllustration: weightMeterSketch,
      experimentAlt: 'Boceto sin palabras de una mano que sujeta un medidor de muelle con una piedra colgada, sin tocar el suelo.',
      experimentCaption: 'La piedra cuelga libremente del gancho.',
      experimentIntro: 'Busqué un medidor preparado para fuerzas mayores. Después de aquel ¡plic!, me acerqué al muelle nuevo despacito.',
      experimentSteps: [
        'Con el gancho vacío, puse la aguja en cero. ¡Uf, esta vez el muelle ni se inmutó!',
        'Colgué la piedra muy despacito, sin que tocara el suelo. Empezó a balancearse y me quedé quieta con ella.',
        'Esperé a que parara y leí la escala: P = 1,6 N. ¡Ya tenía mi número!',
      ],
      experimentResult: 'El muelle sostiene la piedra hacia arriba y equilibra la gravedad, que la atrae hacia abajo. Cuando queda quieta, la lectura me da una buena medida de su peso. ¡Qué alivio ver un número después del primer susto!',
      balanceTitle: 'La balanza me cuenta la masa',
      balanceIllustration: massBalanceSketch,
      balanceAlt: 'Boceto sin palabras de una balanza nivelada: una piedra en un platillo y pesas conocidas en el otro.',
      balanceCaption: 'La piedra y las pesas mantienen la balanza nivelada.',
      balanceIntro: 'Con el peso medido, me faltaba descubrir la masa de la piedra. Saqué una balanza de dos platos y unas pesas conocidas.',
      balanceSteps: [
        'Con los platos vacíos, dejé la balanza nivelada.',
        'Puse la piedra en un plato y fui añadiendo pesas al otro. Clin, clin. La barra se movía mientras yo contenía el aliento.',
        'Cuando los platos quedaron a la misma altura, sumé las pesas: 100 gramos, o 0,10 kilogramos. Esa es la masa de mi piedra.',
      ],
      calculationTitle: 'Las letras por fin encajan',
      calculationStory: 'Ahora sí tenía las dos medidas. Para saber cuánta fuerza recibe cada kilogramo, dividí el peso P entre la masa m.',
      calculationFormula: 'g = P ÷ m = 1,6 N ÷ 0,10 kg = 16 N/kg',
      calculationResult: 'En el lugar de mi prueba, cada kilogramo de materia recibe unos 16 newtons de fuerza gravitatoria. ¡Cuenta completa!',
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
