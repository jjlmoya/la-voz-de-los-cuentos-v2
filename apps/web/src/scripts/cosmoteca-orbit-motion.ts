const solarSystem = document.querySelector<HTMLElement>('.cosmoteca-solar');

if (solarSystem && 'IntersectionObserver' in window) {
  let intersectsViewport = false;
  const syncMotion = () => solarSystem.classList.toggle('is-orbit-paused', !intersectsViewport || document.hidden);
  const observer = new IntersectionObserver(entries => {
    const entry = entries.at(-1);
    if (!entry) return;
    intersectsViewport = entry.isIntersecting;
    syncMotion();
  });

  solarSystem.classList.add('is-orbit-paused');
  observer.observe(solarSystem);
  document.addEventListener('visibilitychange', syncMotion);
}
