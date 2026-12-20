export const wardrobe = [
  {slot:'hat', value:'copa', title:'Chistera del teatro', source:'Los pantalones del rey', key:'cuentos:libro:finalizador:cuento:los-pantalones-del-rey:1', condition:'finished'},
  {slot:'hat', value:'pluma', title:'Pluma de explorador', source:'Bestiario de Pendaria', key:'cuentos:especie:pendaria:especie:platano-de-sombra', condition:'discovered'},
  {slot:'coat', value:'#7452ad', title:'Chaqueta de la luz violeta', source:'Entre colores', key:'lvc-cosmoteca:pendaria:color', condition:'complete'},
  {slot:'accessory', value:'nora-violin', thumbnail:'violin-delante', title:'Violín de Nora', source:'La canción de Nora', storyId:'finalizador:cuento:la-cancion-de-nora', missionId:'finalizador:cuento:la-cancion-de-nora:hallar-violin', missionTitle:'Encuentra el violín de Nora', missionDescription:'Busca el violín escondido entre las páginas.', dropId:'nora-violin', condition:'mission'},
  {slot:'coat', value:'rey-calzones', thumbnail:'calzones-delante', title:'Calzoncillos del rey', source:'Los pantalones del rey', storyId:'finalizador:cuento:los-pantalones-del-rey', missionId:'finalizador:cuento:los-pantalones-del-rey:hallar-calzones', missionTitle:'Encuentra los calzoncillos del rey', missionDescription:'Busca los calzoncillos del rey en la escena donde aparecen.', dropId:'rey-calzones', condition:'mission'},
  {slot:'hat', value:'sombrero-carlota', thumbnail:'sombrero-carlota-miniatura', title:'Sombrero de Carlota', source:'Carlota y el tremendo tac', storyId:'carlota-cucaracha:cuento:carlota-y-el-tremendo-tac', missionId:'carlota-cucaracha:cuento:carlota-y-el-tremendo-tac:hallar-sombrero', missionTitle:'Encuentra el sombrero de Carlota', missionDescription:'Toca el sombrero de flores durante la primera reverencia.', dropId:'carlota-sombrero', foundOn:'c02', position:{x:39,y:44}, condition:'mission'},
  {slot:'coat', value:'capa-carlota', thumbnail:'capa-carlota-miniatura', title:'Vestido de hojas de Carlota', source:'Carlota y el tremendo tac', storyId:'carlota-cucaracha:cuento:carlota-y-el-tremendo-tac', missionId:'carlota-cucaracha:cuento:carlota-y-el-tremendo-tac:hallar-capa', missionTitle:'Encuentra el vestido de hojas', missionDescription:'Toca las hojas verdes del cuello de Carlota cuando escucha a sus vecinos.', dropId:'carlota-capa', foundOn:'c04', position:{x:20,y:53}, condition:'mission'},
  {slot:'accessory', value:'pala-corteza', thumbnail:'pala-corteza-miniatura', title:'Pala de corteza', source:'Carlota y el tremendo tac', storyId:'carlota-cucaracha:cuento:carlota-y-el-tremendo-tac', missionId:'carlota-cucaracha:cuento:carlota-y-el-tremendo-tac:hallar-pala', missionTitle:'Encuentra la pala de corteza', missionDescription:'Toca la corteza mientras Carlota aparta el barro de su bota.', dropId:'carlota-pala', foundOn:'r_pala01', position:{x:52,y:84}, condition:'mission'},
  {
    slot: 'coat',
    value: 'chaleco-tupi',
    thumbnail: 'chaleco-tupi-miniatura',
    title: 'Chaleco de Tupi',
    source: 'Tupi y la bufanda de hielo',
    storyId: 'tupi:cuento:tupi-y-la-bufanda-de-hielo',
    missionId: 'tupi:cuento:tupi-y-la-bufanda-de-hielo:hallar-chaleco',
    missionTitle: 'Encuentra el chaleco de Tupi',
    missionDescription: 'Busca el chaleco gris colgado junto a la puerta de la cabaña.',
    dropId: 'tupi-chaleco',
    foundOn: '02-la-bufanda',
    position: { x: 8.9, y: 42.5 },
    condition: 'mission',
  },
] as const;

/** Optional illustration placement for discoveries declared in the wardrobe catalog. */
export type WardrobePlacement = {
  foundOn?: string | readonly string[];
  position?: { x: number; y: number };
};

export function storyWardrobeDrops(storyId:string, spreadId:string) {
  return wardrobe.filter(item => item.condition === 'mission' && item.storyId === storyId)
    .flatMap(item => {
      const placed = item as typeof item & WardrobePlacement;
      const pages = typeof placed.foundOn === 'string' ? [placed.foundOn] : placed.foundOn;
      if (!pages?.includes(spreadId) || !placed.position) return [];
      return [{ ...placed, position: placed.position }];
    });
}

export function storyWardrobeMissions(storyId:string) {
  return wardrobe.filter(item=>item.condition==='mission' && item.storyId===storyId).map(item=>({
    id:item.missionId,
    storyId:item.storyId,
    title:item.missionTitle,
    description:item.missionDescription,
    completion:{type:'wardrobe-drop' as const,dropId:item.dropId},
  }));
}

export function rewards(storage:Pick<Storage,'getItem'>) {
  return wardrobe.filter(item => {
    try {
      if (item.condition === 'mission') return storage.getItem('cuentos:armario:drop:'+item.dropId)==='1' || JSON.parse(storage.getItem('cuentos:misiones:v2') ?? '[]').some((mission:{id:string;status:string})=>mission.id===item.missionId && mission.status==='completed');
      const value = storage.getItem(item.key);
      if (item.condition === 'complete') return value === 'complete';
      if (item.condition === 'discovered') return value === '1';
      return JSON.parse(value ?? '{}')?.finished === true;
    } catch { return false; }
  });
}
