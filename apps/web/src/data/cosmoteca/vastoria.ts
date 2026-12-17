import portrait from '../../theme/imagenes/vastoria/luna-boceto-v1.webp';

export default {
  portrait,
  flatAtlas: true,
  investigationPrompt: "Compara desde dónde despegan distintos animales. ¿Qué cambia cuando hay viento de cara?",
  investigation: null,
  notes: [
  {state:'certain', title:'Aún no tengo mediciones', text:'La información disponible describe un planeta muy grande y con más gravedad que la Tierra. Todavía no he observado una caída ni medido cuánto pesa un objeto.'},
  {state:'doubt', title:'¿Cuánto tira Vastoria?', text:'El tamaño no basta para saberlo: también necesitamos estimar su masa y su densidad. ¿Qué mediciones podríamos comparar?'},
  {state:'doubt', title:'¿Cómo se vuela con más gravedad?', text:'Quizá influyan la forma de las alas, el peso del cuerpo y la densidad del aire. Aún no conozco las condiciones de la atmósfera.'},
  {state:'question', title:'¿Quién levantó esos arcos?', text:'Los veo en el boceto, pero no sabemos quién los construyó ni cómo han resistido el paso del tiempo.'},
],
};
