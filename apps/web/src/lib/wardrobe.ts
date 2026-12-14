export const wardrobe = [
  {slot:'hat', value:'copa', title:'Chistera del teatro', source:'Los pantalones del rey', key:'cuentos:libro:finalizador:cuento:los-pantalones-del-rey:1', condition:'finished'},
  {slot:'hat', value:'pluma', title:'Pluma de explorador', source:'Bestiario de Pendaria', key:'cuentos:especie:pendaria:especie:platano-de-sombra', condition:'discovered'},
  {slot:'coat', value:'#7452ad', title:'Chaqueta de la luz violeta', source:'Entre colores', key:'lvc-cosmoteca:pendaria:color', condition:'complete'},
  {slot:'accessory', value:'nora-violin', title:'Violín de Nora', source:'La canción de Nora', missionId:'finalizador:cuento:la-cancion-de-nora:hallar-violin', condition:'mission'},
  {slot:'coat', value:'rey-calzones', title:'Calzoncillos del rey', source:'Los pantalones del rey', missionId:'finalizador:cuento:los-pantalones-del-rey:hallar-calzones', condition:'mission'},
] as const;

export function rewards(storage:Pick<Storage,'getItem'>) {
  return wardrobe.filter(item => {
    try {
      if (item.condition === 'mission') return JSON.parse(storage.getItem('cuentos:misiones:v2') ?? '[]').some((mission:{id:string;status:string})=>mission.id===item.missionId && mission.status==='completed');
      const value = storage.getItem(item.key);
      if (item.condition === 'complete') return value === 'complete';
      if (item.condition === 'discovered') return value === '1';
      return JSON.parse(value ?? '{}')?.finished === true;
    } catch { return false; }
  });
}
