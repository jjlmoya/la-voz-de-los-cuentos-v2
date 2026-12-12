const footer = document.querySelector<HTMLElement>('[data-footer-parallax]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (footer && !reduceMotion.matches) {
  const layers = [...footer.querySelectorAll<HTMLElement>('[data-parallax-speed]')];
  let frame = 0;

  const update = () => {
    frame = 0;
    const bounds = footer.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
    const travel = (progress - .5) * 92;

    for (const layer of layers) {
      layer.style.setProperty('--parallax-offset', `${travel * Number(layer.dataset.parallaxSpeed)}px`);
    }
  };

  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  reduceMotion.addEventListener('change', event => {
    if (event.matches) {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      for (const layer of layers) layer.style.removeProperty('--parallax-offset');
    } else {
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      scheduleUpdate();
    }
  });
  update();
}
