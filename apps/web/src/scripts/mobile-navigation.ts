const panel = document.querySelector<HTMLDialogElement>('#mobile-site-menu');
const toggle = document.querySelector<HTMLButtonElement>('[data-mobile-menu-toggle]');
if (panel && toggle) {
  toggle.addEventListener('click', () => {
    if (panel.open) panel.close();
    else {
      panel.showModal();
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Cerrar navegación');
      document.documentElement.classList.add('mobile-navigation-open');
    }
  });
  panel.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir navegación');
    document.documentElement.classList.remove('mobile-navigation-open');
    if (!matchMedia('(min-width: 1101px)').matches) toggle.focus({ preventScroll: true });
  });
  panel.querySelector('[data-mobile-menu-close]')?.addEventListener('click', () => panel.close());
  panel.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(control => control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  panel.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a, [data-theme-choice], [data-save]')) panel.close();
    if (event.target === panel) {
      const bounds = panel.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
    }
  });
  const desktop = matchMedia('(min-width: 1101px)');
  desktop.addEventListener('change', () => { if (desktop.matches && panel.open) panel.close(); });
}
