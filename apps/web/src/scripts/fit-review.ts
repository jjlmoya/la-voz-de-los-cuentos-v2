import { needsCorkFitReview, reviewCorkFit } from '../lib/workshop-profiles.mjs';
import { armBandLength } from '../lib/arm-pattern.mjs';
import { showCutLength, strapCutLength, strapPaperLength } from './cut-length';

export function mountFitReview(root: HTMLElement | null, profile: any, project: {id:string; guideId:string}, save: () => boolean) {
  const {guideId} = project;
  if (!root || !needsCorkFitReview(profile,guideId)) return false;
  const container = root.querySelector<HTMLElement>('[data-fit-review-fields]')!;
  const form = root.querySelector<HTMLFormElement>('[data-fit-review-form]')!;
  const overrides = profile.overrides[guideId];
  const output = form.querySelector<HTMLElement>('[data-review-length]')!;
  let paper: HTMLInputElement | null = null;
  for (const template of form.querySelectorAll<HTMLTemplateElement>('[data-fit-field]')) {
    const key = template.dataset.fitField!;
    if (!Object.hasOwn(overrides,key)) continue;
    // The full band is calculated from the measured circumference, including the overlap.
    if (key === 'bandWidth' && overrides.armBandCircumference != null) continue;
    const field = template.content.cloneNode(true) as DocumentFragment;
    const input = field.querySelector('input')!;
    input.value = String(key === 'strapLength' ? strapPaperLength(overrides[key]) : overrides[key]);
    if (['strapLength','armBandCircumference','baseCircumference'].includes(key)) paper = input;
    container.append(field);
  }
  const update = () => showCutLength(output, project.id, paper);
  form.addEventListener('input', update);
  update();
  root.hidden = false;
  function commit(reset: boolean) {
    const pending = profile.pendingFits;
    const next = {...overrides};
    for (const input of container.querySelectorAll('input')) {
      next[input.name] = input.name === 'strapLength' ? strapCutLength(input.valueAsNumber) : input.valueAsNumber;
    }
    if (project.id === 'brazos' && next.armBandCircumference != null) next.bandWidth = armBandLength(next.armBandCircumference);
    if (reset) delete profile.overrides[guideId];
    else profile.overrides[guideId] = next;
    reviewCorkFit(profile,guideId);
    if (!save()) {
      profile.overrides[guideId] = overrides;
      profile.pendingFits = pending;
      form.querySelector<HTMLElement>('[data-fit-review-error]')!.hidden = false;
      return;
    }
    location.reload();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (form.reportValidity()) commit(false);
  });
  form.querySelector('[data-fit-reset]')!.addEventListener('click', () => commit(true));
  return true;
}
