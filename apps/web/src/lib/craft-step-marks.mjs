// Coordinates follow the 480 px reference photographs.
export const craftStepMarks = {
  'peto-recorte-v2': {
    action:'Sigue el borde del papel',
    paths:['M148 162 L400 152','M149 231 L220 226 L230 221 L240 226 L400 219'],
  },
  'peto-bolsillo-v2': {
    action:'Cose aquí', open:'Deja abierto',
    paths:['M163 131 L163 183 Q165 242 225 245 Q286 242 291 185 L291 131'],
    openPaths:['M160 120 Q227 129 295 120'],
  },
  'peto-union-v2': {
    action:'Une el peto al cuerpo',
    paths:['M158 184 Q231 188 306 184'],
  },
  'peto-tirantes-plano': {
    action:'Cose los tirantes aquí',
    paths:['M178 157 L196 153','M285 153 L305 153'],
  },
  'peto-tirantes-espalda': {
    action:'Cose los extremos a la cintura',
    paths:['M73 221 L115 221','M304 219 L349 219'],
  },
  'peto-boton': {
    action:'Pasa el hilo por los agujeros',
    paths:['M211 149 L236 149'],
  },
  'brazos-marca-banda': {
    action:'Marca el encuentro del papel',
    paths:['M242 158 L242 208'],
  },
  'brazos-mide-banda': {
    action:'Mide entre las dos marcas',
    paths:['M75 199 L381 199'],
  },
  'brazos-banda-costura': {
    action:'Cose los cordones aquí',
    paths:['M116 112 L134 112 M116 125 L134 125','M314 111 L334 111 M314 125 L334 125'],
  },
  'base-detail-4': {
    action:'Sujeta con cinta aquí',
    paths:['M159 130 L166 216 L102 221','M302 130 L307 216 L373 219'],
  },
};
