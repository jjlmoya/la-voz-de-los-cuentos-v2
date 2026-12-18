import './color-investigation';

for (const world of document.querySelectorAll<HTMLElement>('[data-research-world]')) {
  const tabs = world.querySelectorAll<HTMLButtonElement>('[data-research-tab]');
  const stage = world.querySelector<HTMLElement>('[data-research-stage]');
  for (const tab of tabs) tab.addEventListener('click', () => {
    for (const item of tabs) item.setAttribute('aria-pressed', String(item === tab));
    for (const panel of world.querySelectorAll<HTMLElement>('[data-research-panel]')) {
      panel.hidden = panel.dataset.researchPanel !== tab.dataset.researchTab;
    }
    stage?.classList.toggle('is-showing-notes', tab.dataset.researchTab === 'notes');
  });
}
