type CuriosityQuestion = { question: string; answer: string; shortAnswer?: string };

document.querySelectorAll<HTMLElement>('[data-secret-game]').forEach(game => {
  const doors = [...game.querySelectorAll<HTMLButtonElement>('[data-secret-id]')];
  const stars = [...game.querySelectorAll<HTMLElement>('.secret-stars li')];
  const dialog = game.querySelector<HTMLDialogElement>('[data-secret-dialog]')!;
  const title = game.querySelector<HTMLElement>('[data-discovery-title]')!;
  const answer = game.querySelector<HTMLElement>('[data-discovery-answer]')!;
  const caption = game.querySelector<HTMLElement>('[data-secret-caption]')!;
  const reward = game.querySelector<HTMLElement>('[data-secret-reward]')!;
  const key = `cuentos:secretos:${game.dataset.character}:${game.dataset.version}`;
  const found = new Set<string>();
  let opener: HTMLElement | null = null;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (Array.isArray(saved)) saved.forEach(id => {
      if (typeof id === 'string' && doors.some(door => door.dataset.secretId === id)) found.add(id);
    });
  } catch {}

  function renderCollection() {
    doors.forEach(door => {
      const discovered = found.has(door.dataset.secretId!);
      door.classList.toggle('is-found', discovered);
      door.querySelector('[data-secret-state]')!.textContent = discovered ? '¡Encontrado!' : 'Descúbrelo';
      door.querySelector('.secret-door-mark')!.textContent = discovered ? '✦' : '?';
      door.setAttribute('aria-label', `${door.dataset.secretTitle}${discovered ? '. Encontrado' : ''}`);
    });
    stars.forEach((star,index) => star.classList.toggle('is-earned',index < found.size));
    game.querySelector<HTMLElement>('[data-secret-progress]')!.textContent = `${found.size} de ${doors.length} secretos descubiertos`;
    game.querySelector<HTMLElement>('[data-secret-complete]')!.hidden = found.size !== doors.length;
  }

  function reveal(openerElement: HTMLElement, heading: string, text: string, isNew: boolean, isQuestion = false) {
    opener = openerElement;
    title.textContent = heading;
    answer.textContent = text;
    caption.textContent = isQuestion ? 'Una pregunta curiosa' : isNew ? '¡Una estrella para tu colección!' : 'Este secreto ya es tuyo';
    reward.textContent = isQuestion ? '?' : '✦';
    dialog.dataset.fresh = String(isNew);
    dialog.showModal();
  }

  doors.forEach(door => door.addEventListener('click', () => {
    const id = door.dataset.secretId!;
    const isNew = !found.has(id);
    found.add(id);
    try { localStorage.setItem(key,JSON.stringify([...found])); } catch {}
    renderCollection();
    reveal(door,door.dataset.secretTitle!,door.dataset.secretAnswer!,isNew);
  }));
  game.querySelector<HTMLButtonElement>('[data-restart-secrets]')?.addEventListener('click',() => {
    found.clear();
    try { localStorage.removeItem(key); } catch {}
    renderCollection();
    doors[0]?.focus({preventScroll:true});
  });
  game.querySelectorAll<HTMLButtonElement>('[data-close-secret]').forEach(button => button.addEventListener('click',() => dialog.close()));
  dialog.addEventListener('close',() => opener?.focus({preventScroll:true}));
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  const questions: CuriosityQuestion[] = JSON.parse(game.querySelector('[data-secret-questions]')!.textContent!);
  let remaining = questions.map((_,index)=>index);
  game.querySelector<HTMLButtonElement>('[data-surprise-question]')?.addEventListener('click',event => {
    if (!questions.length) return;
    if (!remaining.length) remaining = questions.map((_,index)=>index);
    const [index] = remaining.splice(Math.floor(Math.random()*remaining.length),1);
    const question = questions[index];
    reveal(event.currentTarget as HTMLElement,question.question,question.shortAnswer ?? question.answer,false,true);
  });
  renderCollection();
});
