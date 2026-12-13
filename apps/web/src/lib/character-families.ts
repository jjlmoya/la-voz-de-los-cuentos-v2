import { catalog } from './catalog';

type Relative = { id: string } | { mystery: string };
type Family = {
  grandparents: [Relative, Relative];
  couple: [Relative, Relative];
  sibling: Relative;
  children: Relative[];
  cousins: Relative[];
};

const families: Family[] = [{
  grandparents: [{ mystery: "Abuelo o abuela" }, { mystery: "Abuelo o abuela" }],
  couple: [{ mystery: 'Esposa de Damián' }, { id: 'finalizador:personaje:damian' }],
  sibling: { mystery: 'Papá o mamá de Lía' },
  children: ['simon','vera','nico'].map(name => ({ id: 'finalizador:personaje:' + name })),
  cousins: [{ id: 'finalizador:personaje:lia' }],
}];

export function familyForCharacter(characterId: string) {
  const family = families.find(f => [...f.grandparents, ...f.couple, f.sibling, ...f.children, ...f.cousins]
    .some(member => 'id' in member && member.id === characterId));
  if (!family) return;
  const resolve = (member: Relative) => 'id' in member
    ? { person: catalog.get(member.id), label: catalog.get(member.id).title }
    : { person: undefined, label: member.mystery };
  return {
    grandparents: family.grandparents.map(resolve),
    parents: [...family.couple, family.sibling].map(resolve),
    branches: [family.children.map(resolve), family.cousins.map(resolve)],
  };
}
