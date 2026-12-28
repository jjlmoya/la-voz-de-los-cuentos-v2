// Reading a step never marks the preceding work as completed.
export function bindWorkshopSteps(root: Element, visit: (index:number)=>void) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('.workshop-steps [data-jump]')];
  buttons.forEach((button, position) => {
    button.addEventListener('click', () => visit(Number(button.dataset.jump)));
    button.addEventListener('keydown', event => {
      const target = {Home:0, End:buttons.length-1, ArrowLeft:position-1, ArrowRight:position+1}[event.key];
      if (target === undefined) return;
      event.preventDefault();
      const next = buttons[(target + buttons.length) % buttons.length];
      next.click();
      next.focus({preventScroll:true});
    });
  });
  function preview(button:HTMLButtonElement, index:number) {
    const target = buttons.find(item => Number(item.dataset.jump) === index+1);
    const art = target?.querySelector<HTMLImageElement | SVGSVGElement>('img, .step-thumbnail');
    if (!art) return;
    const copy = art.cloneNode(true) as HTMLImageElement | SVGSVGElement;
    if (copy instanceof HTMLImageElement && copy.dataset.thumbSrc) {
      copy.src = copy.dataset.thumbSrc;
      delete copy.dataset.thumbSrc;
    }
    copy.classList.remove("step-thumbnail");
    copy.setAttribute('data-preview-step','');
    button.prepend(copy);
    button.title = target!.getAttribute('aria-label')!;
    button.setAttribute('aria-label', button.title);
  }
  return (index:number) => {
    root.querySelectorAll("[data-preview-step]").forEach(copy => copy.remove());
    const action = root.querySelector<HTMLButtonElement>('.step-token:not([hidden]):not([hidden] *)');
    if (action) preview(action,index);
    buttons.forEach(button => {
      if (Number(button.dataset.jump) === index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
  };
}

export function updateStepToken(button: HTMLButtonElement, index:number, count:number) {
  const end = index === count - 1;
  button.querySelector('span')!.textContent = end ? '' : String(index + 2);
  button.title = end ? 'Terminar' : 'Paso ' + (index + 2);
  button.setAttribute('aria-label', button.title);
}
