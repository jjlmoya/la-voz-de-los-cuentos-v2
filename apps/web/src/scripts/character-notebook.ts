import { progress } from '../lib/progress.ts';
document.querySelectorAll<HTMLElement>('[data-character-quest]').forEach(quest => {
  const cards = [...quest.querySelectorAll<HTMLButtonElement>('[data-discovery-id]')];
  const slots = [...quest.querySelectorAll<HTMLElement>('[data-quest-slot]')];
  const stars = [...quest.querySelectorAll<HTMLElement>('.quest-stars li')];
  const key = quest.dataset.storageKey!;
  const found = new Set<string>();
  let page = 0;
  const pageSize=Number(quest.dataset.pageSize) || cards.length;
  try {
    const saved: unknown = JSON.parse(progress.getItem(key) ?? '[]');
    if (Array.isArray(saved)) saved.forEach(id => {
      if (typeof id === 'string' && cards.some(card=>card.dataset.discoveryId===id)) found.add(id);
    });
  } catch {}
  function turn(card: HTMLButtonElement, flipped: boolean) {
    card.toggleAttribute('data-flipped',flipped);
    card.setAttribute('aria-pressed',String(flipped));
    card.querySelector('[data-card-front]')!.setAttribute('aria-hidden',String(flipped));
    card.querySelector('[data-card-back]')!.setAttribute('aria-hidden',String(!flipped));
    const title = card.dataset.cardTitle ?? '';
    const separator = /[.!?…]$/u.test(title) ? ' ' : '. ';
    const answer = card.querySelector('[data-card-answer]')!.textContent?.trim() ?? '';
    const answerSeparator = /[.!?…]$/u.test(answer) ? ' ' : '. ';
    card.setAttribute('aria-label',flipped ? `${answer}${answerSeparator}Toca para volver` : `${title}${separator}${found.has(card.dataset.discoveryId!) ? 'Descubierto' : 'Dar la vuelta'}`);
  }
  function render() {
    cards.forEach(card=>{
      const discovered=found.has(card.dataset.discoveryId!);
      card.classList.toggle('is-found',discovered);
      card.querySelector('[data-card-mark]')!.textContent=discovered ? '✦' : '?';
      card.querySelector('[data-card-hint]')!.textContent=discovered ? '¡Descubierto!' : 'Dar la vuelta';
      if(!card.hasAttribute('data-flipped')) turn(card,false);
    });
    stars.forEach((star,index)=>star.classList.toggle('is-earned',index<found.size));
    quest.querySelector('[data-quest-count]')!.textContent=`${found.size} de ${cards.length}`;
    quest.querySelector('[data-quest-progress]')!.textContent=`${found.size} de ${cards.length} tarjetas exploradas.`;
    quest.querySelector<HTMLElement>('[data-quest-complete]')!.hidden=found.size!==cards.length;
  }
  cards.forEach(card=>card.addEventListener('click',()=>{
    const flipped=!card.hasAttribute('data-flipped');
    const fresh=flipped && !found.has(card.dataset.discoveryId!);
    if(flipped) {
      found.add(card.dataset.discoveryId!);
      try {progress.setItem(key,JSON.stringify([...found]));} catch {}
    }
    card.dataset.fresh=String(fresh);
    turn(card,flipped);
    render();
  }));
  quest.querySelector<HTMLButtonElement>('[data-next-question]')?.addEventListener('click',()=>{
    page=(page+1)%Math.ceil(cards.length/pageSize);
    slots.forEach((slot,index)=>{
      turn(cards[index],false);
      const active=index>=page*pageSize && index<(page+1)*pageSize;
      slot.toggleAttribute('data-active',active);slot.inert=!active;
    });
    cards[page*pageSize].focus({preventScroll:true});
  });
  render();
});
