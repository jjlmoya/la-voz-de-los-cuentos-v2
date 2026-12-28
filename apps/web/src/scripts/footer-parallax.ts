const footer = document.querySelector<HTMLElement>('[data-footer-parallax]');
const template = footer?.querySelector<HTMLTemplateElement>('[data-footer-image]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function startParallax(element: HTMLElement) {
  const layers = [...element.querySelectorAll<HTMLElement>('[data-parallax-speed]')];
  let frame = 0;
  const update = () => {
    frame = 0;
    const bounds = element.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
    const travel = (progress - .5) * 92;
    for (const layer of layers) {
      layer.style.setProperty('--parallax-offset', `${travel * Number(layer.dataset.parallaxSpeed)}px`);
    }
  };
  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const setMotion = () => {
    if (reduceMotion.matches) {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      for (const layer of layers) layer.style.removeProperty('--parallax-offset');
    } else {
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      scheduleUpdate();
    }
  };
  reduceMotion.addEventListener('change', setMotion);
  setMotion();
}

if (footer && template) {
  const mount = () => {
    template.replaceWith(template.content.cloneNode(true));
    startParallax(footer);
  };
  const scene = footer.querySelector<HTMLElement>('.footer-scene');
  if (scene && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        mount();
      }
    });
    observer.observe(scene);
  } else mount();
}
