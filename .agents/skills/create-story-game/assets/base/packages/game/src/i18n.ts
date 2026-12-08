export const es = {
  ready: '¡Vamos a jugar!', practice: 'Ensayo de violín',
  hint: 'Cuando la nota llegue al círculo dorado, toca el arco o pulsa espacio.',
  start: 'Ensayar', bow: 'Tocar el arco', pause: 'Pausar', resume: 'Seguir',
  sound: 'Sonido', on: 'Sí', off: 'No', lovely: '¡Esa nota!', again: '¡Vamos con la siguiente!',
  finished: '¡Ensayo completo!', saved: 'Tu mejor ensayo', notes: 'notas',
  count: 'Prepárate…', exercise: 'Ejercicio de práctica', keyboard: 'Espacio para tocar · Esc para pausar',
  blank: 'El juego está listo para desarrollar su mecánica.', reduced: 'Movimiento reducido',
};
export type Messages = { [K in keyof typeof es]: string };
export type Locale = 'es' | 'en';
export const en: Messages = {
  ready: 'Let’s play!', practice: 'Violin rehearsal',
  hint: 'When the note reaches the golden circle, tap the bow or press space.',
  start: 'Rehearse', bow: 'Play the bow', pause: 'Pause', resume: 'Continue',
  sound: 'Sound', on: 'On', off: 'Off', lovely: 'That’s the note!', again: 'Let’s try the next one!',
  finished: 'Rehearsal complete!', saved: 'Your best rehearsal', notes: 'notes',
  count: 'Get ready…', exercise: 'Practice exercise', keyboard: 'Space to play · Esc to pause',
  blank: 'The game is ready for its mechanics to be developed.', reduced: 'Reduced motion',
};
