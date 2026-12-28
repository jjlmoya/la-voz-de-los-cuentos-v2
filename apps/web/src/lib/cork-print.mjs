import { patternTiles, printTile } from './cork-patterns.mjs';

export function corkPrintMarkup(pattern, name) {
  const { width, height, overlap } = printTile;
  const tiles = patternTiles(pattern);
  const stepX = width - overlap;
  const stepY = height - overlap;
  const crosses = [];
  for (let x = stepX; x < pattern.width; x += stepX) {
    for (let y = 10; y < pattern.canvasHeight; y += 25) {
      crosses.push(`M${x + overlap / 2 - 2} ${y}h4 M${x + overlap / 2} ${y - 2}v4`);
    }
  }
  for (let y = stepY; y < pattern.canvasHeight; y += stepY) {
    for (let x = 10; x < pattern.width; x += 25) {
      crosses.push(`M${x - 2} ${y + overlap / 2}h4 M${x} ${y + overlap / 2 - 2}v4`);
    }
  }
  const safeName = name.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  return tiles.map(tile => {
    const guides = [
      tile.column > 0 ? `M${tile.x + overlap / 2} ${tile.y}v${height}` : '',
      tile.row > 0 ? `M${tile.x} ${tile.y + overlap / 2}h${width}` : '',
    ].join(' ');
    return `<section class="pattern-sheet" data-sheet-row="${tile.row}" data-sheet-column="${tile.column}" data-sheet-index="${tile.index}">
      <header><strong>${safeName} · Hoja ${tile.index} de ${tiles.length}</strong>
      <span>Fila ${tile.row + 1}, columna ${tile.column + 1}</span></header>
      ${tiles.length > 1 ? `<p class="pattern-legend">${tile.column > 0 || tile.row > 0 ? 'Recorta el margen por la línea gris del borde y alinea las cruces con la hoja contigua.' : 'Conserva esta hoja como punto de partida.'}</p>` : ''}
      ${pattern.kind === 'straw-hat' ? '<p class="pattern-legend">A Gajos ×6 · B Ala ×2 en fieltro y ×1 en cartón · C Cinta · D Flores · E Centros · F Hojas. G, H e I forman el lazo cuando aparecen. Las rayas indican el bordado y el solape.</p>' : ''}
      ${pattern.kind === 'wizard-hat' ? '<p class="pattern-legend">A Copa ×2 en espejo · B Ala ×2 en fieltro y ×1 en cartón · C Cinta ×1 · D Estrellas en papel. Corta los bordes continuos.</p>' : ''}
      ${pattern.kind === 'scarf' ? '<p class="pattern-legend">A Banda · B y C Extremos · D Nudo. Corta cada pieza una vez. Las rayas indican el bordado y el solape.</p>' : ''}
      ${pattern.kind === 'shorts' ? '<p class="pattern-legend">A Cuerpo ×2 · B Banda ×1. Corta los bordes continuos. Los círculos discontinuos marcan dónde pintar los lunares.</p>' : ''}
      ${pattern.kind === 'vest' ? '<p class="pattern-legend">A y B Delanteros · C Espalda · D Bolsillos ×2 · E Presillas ×2 · F Cierre ×1. Corta los bordes continuos. Las rayas indican las uniones.</p>' : ''}
      ${pattern.kind === 'leaf-cape' ? '<p class="pattern-legend">A Capa ×1 · B Hoja grande ×4 · C Hoja pequeña ×8. Corta los bordes continuos. Las rayas indican la colocación y el cierre.</p>' : ''}
      ${pattern.kind === 'flower-guide' ? '<p class="pattern-legend">Guía de dibujo. La línea discontinua muestra el bolsillo. Alinea sus bordes y copia la flor y la hoja. No recortes la flor.</p>' : ''}
      ${pattern.kind === 'support-platform' ? '<p class="pattern-legend">Corta el óvalo por el borde continuo. Copia el círculo y las dos rayas en la capa superior. El círculo sitúa el aro. Las rayas van hacia atrás y señalan los refuerzos.</p>' : ''}
      ${pattern.kind === 'pinafore' ? '<p class="pattern-legend">A Falda curva ×1 · B Bolsillo ×1 · C Tira continua ×1. Las líneas discontinuas indican la colocación y las uniones.</p>' : ''}
      ${pattern.kind === 'arms' ? '<p class="pattern-legend">A Mano izquierda ×2 · B Mano derecha ×2 · C Banda ×1. Las dos rayas interiores sitúan los brazos. Alinea el extremo de la banda con la raya cercana al final para cerrar.</p>' : ''}
      ${pattern.kind === 'glasses-frame' ? '<p class="pattern-legend">Marco ×1. Recorta los dos huecos interiores y el borde exterior con ayuda adulta.</p>' : ''}
      ${pattern.kind === 'glasses-parts' ? '<p class="pattern-legend">Banda trasera ×1 · Patilla ×2. Reserva 3 mm en cada extremo para las uniones.</p>' : ''}
      ${pattern.kind === 'crown' ? '<p class="pattern-legend">Corta el borde continuo. Superpón los extremos hasta que coincidan las rayas verticales y cose por ellas. Pinta el rombo de rojo y borda la línea inferior con hilo dorado cuando aparezca.</p>' : ''}
      ${pattern.kind === 'jacket' ? '<p class="pattern-legend">A y B Delanteros · C Espalda · D Mangas ×2. Corta los bordes continuos. Las rayas señalan los hombros.</p>' : ''}
      ${pattern.kind === 'dress' ? '<p class="pattern-legend">A Delantero · B y C Espalda. Corta los bordes continuos. Las líneas discontinuas indican el bordado y el cierre.</p>' : ''}
      <svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="${tile.x} ${tile.y} ${width} ${height}">
        <path d="${pattern.path}" fill="none" stroke="#111" stroke-width="${pattern.kind === 'flower-guide' ? '.2' : '.5'}" stroke-linejoin="round"/>
        ${pattern.guide ? `<path d="${pattern.guide}" fill="none" stroke="#666" stroke-width=".35" stroke-dasharray="${pattern.kind === 'shorts' ? '0.6 0.6' : '1.5 1.5'}"/>` : ''}
        ${pattern.decoration ? `<path d="${pattern.decoration}" fill="none" stroke="#777" stroke-width=".35" stroke-dasharray=".7 .7"/>` : ''}
        ${(pattern.labels ?? []).map(label => `<text x="${label.x}" y="${label.y}" font-size="2.7" text-anchor="middle" fill="#777">${label.text}</text>`).join('')}
        <path data-registration d="${crosses.join(' ')}" fill="none" stroke="#555" stroke-width=".35"/>
        <path data-trim d="${guides}" fill="none" stroke="#888" stroke-width=".3" stroke-dasharray="2 2"/>
      </svg>
      <footer><svg xmlns="http://www.w3.org/2000/svg" width="26mm" height="6mm" viewBox="0 0 26 6"><path d="M2 1v4 M2 3h20 M22 1v4" stroke="#111" stroke-width=".4" fill="none"/></svg>
      <span>Esta línea mide 20 mm. Imprime al 100 %. ${pattern.kind === 'face' ? 'Guía de dibujo. Pinta directamente sobre el corcho.' : ''}</span></footer>
    </section>`;
  }).join('');
}
