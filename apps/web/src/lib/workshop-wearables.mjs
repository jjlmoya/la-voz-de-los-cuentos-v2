import { wardrobeThumbnail } from './wardrobe-pieces.mjs';

const recipes = [
  ['coat','#33847e','vestido','Vestido bordado','dress','Borda pequeñas líneas en el bajo de ambos paneles antes de coser.','Coloca delantero y espalda alrededor del corcho. Une los hombros con las dos tiras y cose los laterales dejando libres las sisas. Une las mangas a las sisas. Cose fuera del corcho para no atravesarlo.'],
  ['accessory','panuelo','panuelo','Pañuelo','scarf','Marca un triángulo en fieltro fino y borda el borde.','Rodea el cuerpo con la base del triángulo y cose los extremos detrás.'],
  ['hat','mago','mago','Gorro de mago','cone','Decora el sector con estrellas antes de enrollarlo.','Enrolla el sector hasta formar un cono y cose el solape lateral.'],
  ['coat','luna','luna','Vestido de luna','dress','Borda lunas pequeñas cerca del bajo de ambos paneles.','Presenta delantero y espalda sobre el corcho. Une los hombros con las tiras, cose los laterales y añade las mangas. Deja holgura y evita pinchar el corcho.'],
  ['accessory','estrella','estrella','Lazo de estrella','bow','Pliega los dos extremos hacia el centro y cose una estrella pequeña encima.','Fija el centro con hilo a una banda de fieltro ajustada.'],
  ['hat','paja','paja','Sombrero de margarita','brim','Borda una margarita sobre el ala. Prepara una copa corta de fieltro y un círculo de cartón para taparla.','Fija la copa sobre el hueco del ala con puntadas. Prueba que se apoye sin apretar.'],
  ['coat','jardin','peto','Peto de jardín','pinafore','Corta el peto, el cuerpo y el bolsillo. Borda una flor en el bolsillo. Mide dos tirantes con papel desde el peto hasta la espalda.','Cose el bolsillo al peto y el peto al cuerpo. Rodea el corcho con el cuerpo, cose el cierre detrás y añade los dos tirantes. Comprueba el largo sobre el corcho antes de coser.'],
  ['accessory','gafas','gafas','Gafas redondas','glasses','Recorta los dos huecos interiores de las lentes con ayuda adulta.','Cose dos patillas cortas de fieltro a los lados y sujeta las gafas con una banda ajustada.'],
  ['accessory','nora-violin','violin-delante','Violín de Nora','violin','Recorta dos siluetas de fieltro y borda las cuerdas sobre la delantera.','Une las dos capas con hilo. Sujeta el violín a la mano con unas puntadas.'],
  ['coat','rey-calzones','calzones-delante','Calzoncillos del rey','shorts','Recorta dos siluetas iguales. Marca las dos aberturas de las piernas.','Cose los bordes laterales y deja abiertas la cintura y las perneras. Ajusta la cintura al corcho.'],
  ['hat','sombrero-carlota','sombrero-carlota-miniatura','Sombrero de Carlota','brim','Borda flores sobre el ala. Prepara una copa corta y un círculo para taparla.','Cose la copa al ala y comprueba que descansa sobre el corcho.'],
  ['coat','capa-carlota','capa-carlota-miniatura','Vestido de hojas de Carlota','cape','Recorta hojas pequeñas y cóselas sobre el borde ancho.','Coloca el borde corto arriba y fija la abertura con una puntada desmontable.'],
  ['accessory','pala-corteza','pala-corteza-miniatura','Pala de corteza','shovel','Recorta dos siluetas de cartón fino y fórralas con fieltro marrón.','Une las capas con cinta de papel y sujeta el mango a la mano. Es un accesorio de adorno.'],
  ['coat','chaleco-tupi','chaleco-tupi-miniatura','Chaleco de Tupi','vest','Recorta una abertura central delante y borda el borde con hilo gris.','Rodea el cuerpo con el chaleco y cose los extremos detrás.'],
  ['hat','copa','copa','Chistera del teatro','top-hat','Recorta el ala, la tira de la copa y la tapa. Borda una cinta de color alrededor de la copa.','Cose los extremos de la copa. Une la tapa y cose la copa al ala. Prueba la chistera sobre el corcho.'],
  ['hat','pluma','pluma','Sombrero de explorador','feather-hat','Enrolla el sombrero y cose el solape. Dobla un poco el borde hacia arriba y sujétalo con puntadas.','Recorta la pluma de la hoja adicional. Cósela al borde doblado y desliza el sombrero sobre el corcho.'],
  ['coat','#7452ad','vestido','Chaqueta de la luz violeta','jacket','Recorta los dos delanteros, la espalda y las mangas. Borda el borde de los delanteros con hilo claro.','Cose los hombros y los laterales dejando libres las sisas. Une las mangas a las sisas. Coloca la chaqueta con la abertura delante.'],
  ...['natural','azul','verde','rojo','boots'].map(color => ['shoes',color,color === 'boots' ? 'botas' : 'zapatos',color === 'boots' ? 'Botas de explorador' : 'Zapatos · ' + ({natural:'marrón',azul:'azul',verde:'verde',rojo:'rojo'}[color]),color === 'boots' ? 'boots' : 'shoe',color === 'boots' ? 'Calca dos botas en fieltro. Gira la plantilla para obtener el par y borda una línea en la suela.' : 'Calca dos zapatos en fieltro y gira la plantilla para obtener el par.','Sujeta el calzado como adorno a los lados de una base rígida. El peso descansa en la base.']),
];
const fitting = {
  dress:'Mide el contorno a la altura de los hombros y la distancia hasta el bajo. Prueba los paneles de papel alrededor del corcho.',
  cone:'Rodea la parte alta del corcho con papel. Mide el contorno y el alto que tendrá el cono.',
  brim:'Mide el contorno de la parte alta. Decide cuánto sobresaldrá el ala y comprueba el hueco con papel.',
  skirt:'Mide el contorno donde apoyará la prenda y el largo hasta el bajo.',
  cape:'Mide el contorno superior y el largo de la capa. Deja una abertura delante.',
  pinafore:'Mide la cintura y el largo del peto. Pasa una tira de papel sobre el corcho para comprobar los tirantes. El cuerpo tiene dos perneras decorativas.',
  vest:'Mide el contorno del cuerpo y el alto del chaleco. Presenta el patrón de papel antes de cortar.',
  shorts:'Mide la cintura y el largo de las perneras. Comprueba el encaje del papel alrededor del corcho.',
  scarf:'Mide el contorno del cuello del corcho. Deja un pequeño solape para cerrar el pañuelo.',
  bow:'Mide el ancho del lazo que quieres llevar. Comprueba que deja libres los detalles de la cara.',
  glasses:'Mide la distancia entre los ojos y el ancho frontal. Ajusta el patrón para que las lentes coincidan con los ojos.',
  violin:'Mide el espacio disponible junto a la mano. Ajusta el alto y ancho del violín de papel.',
  shovel:'Mide el espacio disponible junto a la mano. Ajusta el largo del mango y el ancho de la pala.',
  shoe:'Mide el espacio para un zapato junto al corcho. Los zapatos son adornos y necesitan un soporte rígido para sostener el muñeco.',
  boots:'Mide el espacio para una bota junto al corcho. Las botas son adornos y necesitan un soporte rígido para sostener el muñeco.',
  'top-hat':'Mide el contorno de la cabeza, el ancho del ala y el alto de la copa. Comprueba el hueco con papel.',
  'feather-hat':'Mide el contorno de la cabeza y el alto del sombrero. Ajusta también el largo de la pluma.',
  jacket:'Mide el contorno de los hombros y el largo de la chaqueta. Prueba los delanteros y la espalda con papel.',
};
const materials = [['felt','Fieltro fino'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo y aguja']];
const specialMaterials = {
  shovel:[['felt','Fieltro fino'],['card','Cartón fino'],['tape','Cinta de papel'],['paper','Papel y regla'],['scissors','Tijeras']],
  brim:[['felt','Fieltro color paja y cinta de color'],['card','Cartón fino para el ala'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo y aguja'],['felt-flower','Fieltro para flores y hojas']],
  cone:[['felt','Fieltro violeta y dorado'],['card','Cartón fino para el ala'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo dorado y aguja']],
  scarf:[['felt','Fieltro fino amarillo dorado'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo crema y aguja']],
  shorts:[['felt','Fieltro fino color crema'],['paint','Pintura textil granate'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo y aguja']],
  vest:[['felt','Fieltro gris oscuro, gris claro y crema'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo gris y aguja']],
  cape:[['felt','Fieltro verde y crema'],['paper','Papel y regla'],['scissors','Tijeras'],['thread','Hilo y aguja'],['cord','Cordón de algodón para decorar']],
};
const shoeColors = {natural:'#876042',azul:'#416d9a',verde:'#528458',rojo:'#aa5145',boots:'#79513c'};
const rewardColors = {copa:'#343955',pluma:'#53744b','#7452ad':'#7452ad'};
export const wearableRecipes = recipes.map(([slot,value,file,title,kind,detail,finish], index) => {
  const slug = 'pieza-' + (slot === 'shoes' ? 'calzado-' : '') + value.replace('#','').replace(/[^a-z0-9-]/g,'-');
  return {
    id: 'ropa-' + slot + '-' + value.replace('#',''), categoryId:'ropa', slug,
    template:'wearable', patternKind:kind, art:'wearable', fieldSet:'wearable', measureSet:kind === 'glasses' ? 'glasses' : value === 'sombrero-carlota' ? 'brim-carlota' : ['pinafore','jacket','dress','cape','vest','shorts','scarf','cone','brim'].includes(kind) ? kind : 'wearable',
    number:String(index + 1).padStart(2,'0'), category:slot === 'shoes' ? 'Calzado' : 'Ropa',
    hatStyle:kind === 'brim' ? (value === 'sombrero-carlota' ? 'carlota' : 'daisy') : undefined,
    dressMotif:kind === 'dress' ? (value === 'luna' ? 'moon' : 'flower') : undefined,
    title, color: kind === 'dress' ? (value === 'luna' ? '#633985' : '#276d74') : (slot === 'shoes' ? shoeColors[value] : undefined) ?? rewardColors[value] ?? ({luna:'#8766a5',mago:'#7555a4',panuelo:'#d69a37',paja:'#d0a04c',jardin:'#b96538',estrella:'#c95f4c',gafas:'#615344','capa-carlota':'#647e2e','chaleco-tupi':'#505253'}[value] ?? '#438c7b'), description:kind === 'jacket' ? 'Una chaqueta violeta de fieltro con dos delanteros abiertos, espalda y mangas cosidas.' : 'Versión de manualidades de «' + title + '» del armario digital.',
    digital:wardrobeThumbnail(slot,file), slot, value, materials:specialMaterials[kind] ?? materials,
    steps:kind === 'brim' ? [
      ['measure','Mide la cabeza y el ala','Rodea la parte alta del corcho con papel. Mide cuánto sobresale el ala y el alto de la copa. Prueba el hueco de papel sobre el corcho.'],
      ['prepare','Prepara las piezas','Imprime al 100 % y comprueba la línea de 20 mm. Calca A seis veces, B dos veces en fieltro y una en cartón, y C una vez. D contiene flores grandes y pequeñas, E centros y F hojas.'],
      ['cut','Recorta la copa y el ala','Corta los bordes continuos. Una persona adulta recorta el hueco de B y el cartón. Copia las rayas de bordado y cierre. Recorta D, E y F en los colores del sombrero.'],
      ['texture','Borda la textura de paja','Con hilo color miel, borda puntadas cortas en las líneas de A y los círculos de B. Alterna dos tonos de hilo para imitar las vueltas de paja. Una persona adulta maneja la aguja.'],
      ['crown','Cose los seis gajos','Une los lados curvos de dos A con sobrehilado. Añade los demás gajos uno a uno hasta cerrar la copa. Deja abierto el borde inferior.'],
      ['brim','Refuerza el ala','Recorta el cartón de B un milímetro hacia dentro del borde exterior y hacia fuera del hueco. Ponlo entre los dos B de fieltro y cose el borde exterior.'],
      ['band','Une la copa y la cinta','Cose la base de la copa al hueco de B con sobrehilado. Rodea la base con C, solapa las marcas y cose la cinta.'],
      ['flowers','Prepara las flores',value === 'sombrero-carlota' ? 'Recorta una flor grande y dos pequeñas de D. Cose un centro E a cada flor y prepara tres hojas F. Usa tonos coral y rosa.' : 'Recorta la flor grande de D en fieltro crema. Cose el centro E en amarillo y prepara dos hojas F verdes.'],
      ...(value === 'sombrero-carlota' ? [
        ['bow','Forma el lazo rosa','Recorta G, dos H en espejo e I. Lleva los extremos de G al centro y cose. Coloca las dos colas H debajo y rodea la unión con I. Cose el lazo a la cinta.'],
      ] : []),
      ['assemble','Coloca los adornos','Cose las flores y las hojas sobre la cinta, hacia un lado. Prueba el sombrero sobre el corcho y comprueba que descansa sin apretar.'],
    ] : kind === 'cone' ? [
      ['measure','Mide la cabeza y el ala','Rodea la parte alta del corcho con papel. Mide el alto del gorro y cuánto sobresale el ala. Prueba el hueco de papel sobre el corcho.'],
      ['prepare','Prepara las piezas','Imprime al 100 % y comprueba la línea de 20 mm. A forma la copa, B el ala, C la cinta y D las estrellas. Calca A dos veces en espejo, B dos veces en fieltro y una en cartón, y C una vez.'],
      ['cut','Recorta la copa y el ala','Corta los bordes continuos. Una persona adulta recorta el hueco de B y el cartón. Recorta D en papel para marcar las estrellas de A.'],
      ['stars','Borda las estrellas','Marca las estrellas en el delantero con D y las guías de A. Borda con hilo dorado siguiendo los cinco brazos de cada estrella. Una persona adulta maneja la aguja.'],
      ['crown','Cierra la copa curvada','Une los dos A por el contorno curvo con sobrehilado. Deja abierto el borde inferior. Pon unos retales suaves de fieltro en la punta para mantener su curva.'],
      ['brim','Refuerza el ala','Recorta el cartón de B un milímetro hacia dentro del borde exterior y un poco hacia fuera del hueco. Ponlo entre los dos B de fieltro. Cose el borde exterior.'],
      ['band','Une el ala y la cinta','Cose el borde inferior de la copa al hueco del ala con sobrehilado. Rodea la base con C, solapa las marcas y cose la cinta. Borda el borde del ala con puntadas cortas.'],
      ['assemble','Prueba el gorro','Coloca el gorro sobre el corcho. Comprueba que el ala queda apoyada y que la copa no aprieta. Ajusta el hueco de papel antes de repetir el montaje si hace falta.'],
    ] : kind === 'scarf' ? [
      ['measure','Mide el cuello','Rodea el cuello del corcho con papel. Elige el ancho de la banda y el largo de los extremos. Prueba la banda con el solape sin apretar.'],
      ['prepare','Prepara la banda y los extremos','Imprime al 100 % y comprueba la línea de 20 mm. A rodea el cuello, B y C son los extremos en espejo y D envuelve el nudo. Calca cada pieza una vez.'],
      ['cut','Recorta el fieltro','Corta los bordes continuos. Copia las rayas del solape en A y las líneas de bordado de A, B y C. Conserva los extremos redondeados.'],
      ['stitch','Borda los bordes','Una persona adulta borda puntadas cortas de hilo crema a lo largo de los bordes marcados de la banda y los dos extremos. Deja libre D.'],
      ['tails','Coloca los extremos','Pon B y C bajo un extremo de A, inclinados hacia lados opuestos. Cose sus puntas superiores a la banda con unas puntadas.'],
      ['knot','Forma el nudo','Frunce un poco la banda junto a los extremos y rodea la unión con D. Prueba primero con papel y recorta el sobrante. Una persona adulta cose D sobre sí misma dejando un túnel para el otro extremo de A.'],
      ['wrap','Ajusta el pañuelo','Rodea el cuello con A y lleva el nudo al frente. Pasa el extremo libre por el túnel de D. Marca el solape y sujeta con una puntada desmontable fuera del corcho.'],
      ['assemble','Comprueba el encaje','Vuelve a colocar el pañuelo. Los extremos cuelgan hacia abajo y la banda queda holgada. Retíralo y ajusta las puntadas si hace falta.'],
    ] : kind === 'shorts' ? [
      ['measure','Mide la cintura','Rodea el corcho con papel a la altura de la cintura. Mide hasta el borde de las perneras. Comprueba el patrón de papel antes de cortar.'],
      ['prepare','Prepara el patrón','Imprime al 100 % y comprueba la línea de 20 mm. A es el cuerpo delantero y trasero. Calca dos A y una banda B en fieltro fino.'],
      ['cut','Recorta el fieltro','Corta los bordes continuos. Copia las marcas de los lunares con lápiz suave. Conserva la curva central que separa las perneras.'],
      ['paint','Pinta los lunares','Prueba la pintura textil en un retal. Usa las marcas circulares para colocar puntos granates con un pincel de punta redonda. Una persona adulta puede recortar una plantilla de papel. Deja secar según el envase.'],
      ['crotch','Une la entrepierna','Pon A delantero y trasero juntos. Una persona adulta cose con sobrehilado la curva interior desde un bajo hasta el otro. Une también uno de los dos laterales.'],
      ['band','Coloca la cintura','Reparte la parte superior de cada panel sobre la mitad de B. Haz pequeños pliegues iguales si sobra fieltro. Cose los bordes superior e inferior de la banda al fieltro, dejando sus extremos libres.'],
      ['close','Cierra el segundo lateral','Une el lateral que queda y los extremos de la banda con sobrehilado. Dobla el borde de cada pernera 2 mm y sujétalo con puntadas pequeñas. Deja abiertas las dos perneras.'],
      ['assemble','Prueba los calzoncillos','Deslízalos desde la base del corcho antes de colocar el soporte. Comprueba que la cintura queda holgada y que las perneras cuelgan libres. El soporte sostiene el muñeco.'],
    ] : kind === 'vest' ? [
      ['measure','Mide el cuerpo','Rodea el cuerpo con papel a la altura de los hombros y mide hasta el bajo. La plantilla añade un poco de holgura. Comprueba el papel sobre el corcho.'],
      ['prepare','Prepara los seis tipos de pieza','Imprime al 100 % y comprueba la línea de 20 mm. A y B son los delanteros, C la espalda, D los bolsillos, E las presillas y F el cierre. Calca A, B y C una vez, D y E dos veces y F una vez.'],
      ['cut','Recorta las piezas','Corta los bordes continuos. Copia las rayas de unión y las marcas de los bolsillos en el revés. Corta D en gris claro, F en crema y el resto en gris oscuro.'],
      ['pockets','Cose los dos bolsillos','Pon un bolsillo D en cada delantero sobre las marcas. Una persona adulta cose los lados y la base con puntadas cortas. Deja abierta la parte superior.'],
      ['shoulders','Une los hombros','Coloca A y B junto a C por los bordes superiores de los hombros. Una persona adulta une los bordes con sobrehilado. Deja libre el cuello.'],
      ['sides','Cierra los laterales','Dobla el chaleco por los hombros. Une cada lateral desde la axila hasta el bajo con sobrehilado. Deja abiertas las sisas y el bajo.'],
      ['toggle','Prepara el cierre frontal','Cose una presilla E junto a cada borde delantero. Enrolla F desde uno de sus bordes largos y sujétala con hilo a una presilla. En la otra forma un pequeño lazo de hilo donde entre el cierre. Una persona adulta maneja la aguja.'],
      ['assemble','Prueba el chaleco','Coloca el chaleco sobre el corcho con la abertura delante. Pasa el cierre por el lazo y comprueba que los brazos quedan libres. Si aprieta, retíralo y ajusta las costuras.'],
    ] : kind === 'cape' ? [
      ['measure','Mide el borde superior','Rodea el corcho con papel a la altura donde apoyará la capa. Mide el largo desde ese borde hasta el bajo. La plantilla añade un solape para el cierre.'],
      ['prepare','Prepara la capa y las hojas','Imprime al 100 % y comprueba la línea de 20 mm. A es la capa, B una hoja grande y C una pequeña. Calca A una vez, B cuatro veces y C ocho veces.'],
      ['cut','Recorta los bordes','Corta los contornos continuos del fieltro verde y de las hojas crema. Conserva las seis ondas del bajo. Copia las rayas de colocación y cierre sobre el revés.'],
      ['applique','Cose las hojas crema','Coloca una hoja grande y dos pequeñas en cada grupo marcado. Una persona adulta cose cada hoja con puntadas cortas alrededor del borde.'],
      ['trim','Añade el cordón decorativo','Mide el cordón indicado y remata sus extremos con hilo. Una persona adulta lo cose sobre la línea del borde superior. Borda el bajo con puntadas cortas de hilo crema siguiendo la línea curva. El cordón es decorativo.'],
      ['wrap','Prueba la capa sobre el corcho','Rodea el corcho con el borde corto arriba. Lleva los extremos a la espalda y superpón las marcas de cierre. Comprueba que queda holgada.'],
      ['assemble','Cierra con una puntada desmontable','Marca el solape, retira la capa y une los extremos con unas puntadas desmontables. Vuelve a colocarla sin pinchar el corcho.'],
    ] : kind === 'dress' ? [
      ['measure','Mide el vestido','Rodea el cuerpo con papel a la altura de los hombros. Mide desde el hombro hasta el bajo. La plantilla añade un poco de holgura y un solape detrás.'],
      ['prepare','Prepara el patrón','Imprime al 100 % y comprueba la línea de 20 mm. A es el delantero. B y C forman la espalda abierta. Calca cada pieza una vez en fieltro. Las mangas forman parte del patrón.'],
      ['cut','Recorta las tres piezas','Corta los bordes continuos. Copia las rayas del cierre y los dibujos de bordado con lápiz suave. Conserva las mangas cortas y el bajo curvo.'],
      ['decorate','Borda el delantero',value === 'luna' ? 'Borda tres círculos dorados y la luna con estrellas siguiendo las marcas. Usa hilo de coser y puntadas cortas. Una persona adulta maneja la aguja.' : 'Borda tres círculos dorados y las flores del bajo siguiendo las marcas. Añade puntadas cortas alrededor del escote y el borde. Una persona adulta maneja la aguja.'],
      ['shoulders','Une los hombros','Coloca B y C junto a A por los bordes de los hombros. Una persona adulta une los bordes con puntadas de sobrehilado. Deja libre el escote.'],
      ['sides','Cose los laterales','Dobla por los hombros. Une cada borde de manga y el lateral correspondiente con puntadas pequeñas. Deja abiertos los puños, el bajo y el centro de la espalda.'],
      ['assemble','Ajusta el cierre detrás','Rodea el corcho con el vestido y superpón B y C por las rayas. Marca el ajuste, retira el vestido y cose el solape con unas puntadas desmontables. Vuelve a colocarlo sin pinchar el corcho.'],
    ] : kind === 'jacket' ? [
      ['measure','Mide el cuerpo y las mangas','Rodea el cuerpo con papel a la altura de los hombros. Mide el alto hasta el bajo y el largo de manga desde la sisa hasta el puño. Prueba las medidas sobre el corcho.'],
      ['prepare','Prepara las cinco piezas','Imprime al 100 % y comprueba la línea de 20 mm. A y B son los delanteros, C la espalda y D las mangas. Calca A, B y C una vez y D dos veces.'],
      ['cut','Recorta el fieltro','Corta los bordes continuos. Las rayas cortas señalan los hombros. Conserva las curvas de las sisas y la abertura de los dos delanteros.'],
      ['shoulders','Une los hombros','Pon A y B junto a C por sus bordes de hombro. Una persona adulta une los bordes con puntadas que abracen ambas capas. Deja abiertas las sisas.'],
      ['sleeves','Cose las mangas abiertas','Alinea el centro de la curva de D con la costura del hombro. Cose la mitad de la curva al delantero y la otra a la espalda con puntadas que abracen los bordes. Repite al otro lado.'],
      ['sides','Cierra los laterales','Dobla la chaqueta por los hombros. Junta los bordes de cada manga por debajo y continúa la costura por el lateral hasta el bajo. Deja libres los puños y la abertura delantera.'],
      ['assemble','Prueba la chaqueta','Abre los delanteros y rodea el corcho con la espalda. Comprueba que las mangas quedan a los lados y que el borde delantero deja ver la cara. Si se abre demasiado, retírala y añade una puntada desmontable entre los delanteros.'],
    ] : kind === 'pinafore' ? [
      ['measure','Mide la cintura y los tirantes','Rodea la cintura con papel. Mide desde la parte alta del peto, sobre el corcho, hasta la cintura de atrás. Añade 3 mm en cada extremo del tirante para coserlo.'],
      ['prepare','Prepara cinco piezas','Imprime el patrón al 100 %. Comprueba la línea de 20 mm. A es el cuerpo, B el peto, C el bolsillo y D los dos tirantes. Presenta el papel sobre el corcho antes de cortar.'],
      ['cut','Calca y recorta el fieltro','Calca una pieza A, una B, una C y dos D. Corta por el borde continuo. La muesca de A queda delante y separa visualmente las perneras. Las líneas discontinuas marcan las uniones.'],
      ['pocket','Cose el bolsillo al peto','Coloca C centrado sobre B, dejando libre la parte superior. Una persona adulta cose los dos lados y la base con puntadas pequeñas.'],
      ['bib','Une el peto al cuerpo','Coloca los 3 mm inferiores de B sobre el centro delantero de A, entre las dos marcas. Cose esa unión con el fieltro fuera del corcho.'],
      ['wrap','Cierra la cintura','Rodea el corcho con A y lleva los extremos a la espalda. Marca el solape, retira la prenda y cose los extremos. Vuelve a colocarla.'],
      ['assemble','Añade los dos tirantes','Presenta cada D desde la parte alta del peto hasta la cintura trasera. Solapa 3 mm en cada extremo. Una persona adulta cose los cuatro extremos y comprueba que no aprietan.'],
    ] : kind === 'glasses' ? [
      ['measure','Mide el frente y los lados','Presenta un marco de papel sobre los ojos del corcho. Marca el ancho y alto que dejan libres los ojos. Mide dos patillas hasta los lados y una banda de papel que una sus extremos por detrás. Añade 3 mm en cada extremo de cada unión. Ajusta las cuatro medidas.'],
      ['prepare','Prepara el marco y las tiras','Imprime las gafas y las piezas adicionales al 100 %. Comprueba la línea de 20 mm. Calca el marco una vez, la banda una vez y las patillas dos veces en fieltro marrón.'],
      ['cut','Recorta los huecos','Una persona adulta recorta los dos huecos interiores del marco. Recorta después el borde exterior, las dos patillas y la banda. Conserva los extremos completos.'],
      ['temples','Cose las patillas','Pon una patilla detrás de cada extremo del marco. Superpón 3 mm. Una persona adulta cose cada unión con varias puntadas de hilo marrón.'],
      ['band','Añade la banda trasera','Rodea el corcho con las patillas y la banda de papel. Comprueba el largo. Retira las gafas. Solapa 3 mm de cada extremo de la banda sobre una patilla y cose ambas uniones.'],
      ['assemble','Prueba las gafas','Desliza la banda por la parte alta del corcho y baja el marco hasta los ojos. Comprueba que los huecos quedan libres y que la banda no aprieta. Ajusta las uniones fuera del corcho si hace falta.'],
    ] : [
      ['measure','Mide y ajusta',fitting[kind]],
      ['prepare','Prepara el patrón',kind === 'pinafore' ? 'Imprime el cuerpo, el peto y el bolsillo. Imprime también las piezas adicionales para los dos tirantes. Prueba su largo con papel.' : ['brim','top-hat'].includes(kind) ? 'Imprime el ala. En piezas adicionales encontrarás la tira de la copa y su tapa.' : kind === 'feather-hat' ? 'Imprime el sombrero y la pluma de las piezas adicionales. Comprueba la línea de 20 mm y calca ambas piezas.' : kind === 'jacket' ? 'Imprime al 100 % y comprueba la línea de 20 mm. Calca los dos delanteros, la espalda y dos mangas. Gira una manga para obtener el par.' : kind === 'glasses' ? 'Imprime las gafas y las piezas adicionales. Estas incluyen una banda y dos patillas. Comprueba la línea de 20 mm y calca cada pieza.' : kind === 'bow' ? 'Imprime el patrón y las piezas adicionales para la banda. Calca ambas piezas en el fieltro.' : kind === 'dress' ? 'Imprime al 100 % y comprueba la línea de 20 mm. Calca delantero y espalda una vez cada uno. Calca dos mangas y dos tiras de hombro. Comprueba el largo de las tiras sobre el corcho antes de cortar.' : 'Imprime al 100 % y comprueba la línea de 20 mm. Calca el contorno sobre el fieltro con lápiz suave. Las líneas discontinuas orientan la colocación.'],
      ['cut','Recorta y decora','Recorta el contorno marcado. ' + detail],
      ['assemble','Monta la pieza',finish],
    ],
    print:kind === 'brim' ? 'Imprimir sombrero' : kind === 'cone' ? 'Imprimir gorro de mago' : kind === 'scarf' ? 'Imprimir pañuelo' : kind === 'shorts' ? 'Imprimir calzoncillos' : kind === 'vest' ? 'Imprimir chaleco' : kind === 'cape' ? 'Imprimir capa de hojas' : kind === 'jacket' ? 'Imprimir chaqueta' : kind === 'dress' ? 'Imprimir vestido' : 'Imprimir patrón de la pieza',
  };
});
export function wearableHref(slot,value) {
  if (slot === 'hat' && value === 'corona') return '/taller-de-corcho/ropa/corona/';
  const item = wearableRecipes.find(piece => piece.slot === slot && piece.value === value);
  return item ? '/taller-de-corcho/ropa/' + item.slug + '/' : undefined;
}
