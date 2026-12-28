export function mountPatternDials(root: HTMLElement) {
  root.addEventListener('click', event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-adjust]');
    if (!button) return;
    const field = button.closest('.pattern-field')!.querySelector('input')!;
    if (field.disabled) return;
    if (!Number.isFinite(field.valueAsNumber)) {
      field.focus();
      return;
    }
    const value = field.valueAsNumber + Number(button.dataset.adjust);
    field.value = String(Math.max(Number(field.min), Math.min(Number(field.max), Math.round(value * 10) / 10)));
    field.dispatchEvent(new Event('input', {bubbles:true}));
  });
}
