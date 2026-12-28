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
  return (index:number) => {
    buttons.forEach(button => {
      if (Number(button.dataset.jump) === index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
  };
}
