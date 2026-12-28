import { workshopGuides, guideFields } from '../lib/cork-guides.mjs';
import { wearableFields } from '../lib/wearable-patterns.mjs';
import { needsCorkFitReview, reviewCorkFit } from '../lib/workshop-profiles.mjs';

export function mountFitReview(root: HTMLElement | null, profile: any, guideId: string, save: () => boolean) {
  if (!root || !needsCorkFitReview(profile,guideId)) return false;
  const guide=workshopGuides.find(item => item.id === guideId);
  const fields=guide?.template === 'wearable' ? wearableFields(guide.patternKind) : guideFields[guide?.fieldSet];
  const definitions = new Map((fields ?? []).map(([key,label,min,max]) => [key,{label,min,max}]));
  const container=root.querySelector<HTMLElement>('[data-fit-review-fields]')!;
  const form=root.querySelector<HTMLFormElement>('[data-fit-review-form]')!;
  const overrides=profile.overrides[guideId];
  for (const [key,value] of Object.entries(overrides)) {
    const field=definitions.get(key);
    const label=document.createElement('label');
    const text=document.createElement('span');
    text.textContent=(field?.label ?? 'Ajuste guardado') + ' · mm';
    const input=document.createElement('input');
    input.type='number'; input.name=key; input.required=true; input.step='0.1';
    input.min=String(field?.min ?? 2); input.max=String(field?.max ?? 700); input.value=String(value);
    label.append(text,input); container.append(label);
  }
  root.hidden=false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const previous = {...overrides};
    const pending = [...profile.pendingFits];
    for (const input of form.querySelectorAll<HTMLInputElement>('input')) overrides[input.name]=input.valueAsNumber;
    reviewCorkFit(profile,guideId);
    if (!save()) {
      for (const key of Object.keys(overrides)) delete overrides[key];
      Object.assign(overrides, previous);
      profile.pendingFits = pending;
      root.querySelector<HTMLElement>('[data-fit-review-error]')!.hidden = false;
      return;
    }
    location.reload();
  });
  return true;
}
