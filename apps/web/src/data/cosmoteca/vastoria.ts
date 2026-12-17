import portrait from '../../theme/imagenes/vastoria/luna-recorte.webp';

export default {
  portrait,
  orbit: { x: 77, y: 49, mobileX: 56, mobileY: 32, scale: 2 },
  about: 'En Vastoria, una piedrita puede parecer una colina y una grieta, un barranco. Sus habitantes conocidos son diminutos. Desde el suelo hasta una hoja alta puede haber toda una excursión.',
  laws: [
    { title: 'La misma piedra pesa más', text: 'Si trajeras una piedra de la Tierra, en Vastoria te costaría más levantarla. El planeta tira de ella con más fuerza.' },
    { title: 'Los saltos llegan menos alto', text: 'Si saltaras con el mismo impulso que en la Tierra, aquí subirías menos y volverías antes al suelo.' },
    { title: 'Las alas empujan el aire', text: 'Al batir las alas, muchos animales empujan el aire hacia abajo. Cuanto más pesa un cuerpo, más fuerza necesita para mantenerse arriba.' },
  ],
  investigationPrompt: 'Elige una piedra e imagina que puedes llevarla de la Tierra a Vastoria. Si la cuelgas de un muelle en cada mundo, ¿dónde se estirará más? ¿Qué debes mantener igual para que la comparación sirva?',
  investigation: null,
  notes: [
    { state: 'certain', title: 'La gravedad es más fuerte', text: 'Sé que una misma piedra pesa más aquí que en la Tierra. Aún no he medido cuánto más.' },
    { state: 'doubt', title: 'Quizá el aire sea más denso', text: 'Eso podría ayudar a algunas alas a sostenerse. También podría costar más avanzar. Necesito medir el aire.' },
    { state: 'question', title: '¿Cuánto tira Vastoria de una piedra?', text: 'Compararía la misma piedra con el mismo medidor en ambos mundos. Todavía me faltan esas dos lecturas.' },
  ],
};
