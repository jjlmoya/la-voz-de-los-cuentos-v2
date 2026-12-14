export const wardrobe = [
  {slot:'hat', value:'copa', title:'Chistera del teatro', source:'Los pantalones del rey', key:'cuentos:libro:finalizador:cuento:los-pantalones-del-rey:1', condition:'finished'},
  {slot:'hat', value:'pluma', title:'Pluma de explorador', source:'Bestiario de Pendaria', key:'cuentos:especie:pendaria:especie:platano-de-sombra', condition:'discovered'},
  {slot:'coat', value:'#7452ad', title:'Chaqueta de la luz violeta', source:'Entre colores', key:'lvc-cosmoteca:pendaria:color', condition:'complete'},
] as const;

export function rewards(storage:Pick<Storage,'getItem'>) {
  return wardrobe.filter(item => {
    try {
      const value = storage.getItem(item.key);
      if (item.condition === 'complete') return value === 'complete';
      if (item.condition === 'discovered') return value === '1';
      return JSON.parse(value ?? '{}')?.finished === true;
    } catch { return false; }
  });
}
