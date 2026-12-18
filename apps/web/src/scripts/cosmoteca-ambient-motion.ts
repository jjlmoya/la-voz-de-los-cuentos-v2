const ambientSections = document.querySelectorAll<HTMLElement>('[data-ambient-motion]');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('is-ambient-visible', entry.isIntersecting);
    }
  });

  ambientSections.forEach(section => observer.observe(section));
} else {
  ambientSections.forEach(section => section.classList.add('is-ambient-visible'));
}
