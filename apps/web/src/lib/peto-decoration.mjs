import {pinaforeParts} from './pinafore-pattern.mjs';

// A drawing reference at pocket size. The flower is painted directly on the felt.
export function petoDecoration(values) {
  const pocket = pinaforeParts(values)[1];
  const r = Math.min(pocket.width * .21, pocket.height * .23);
  const x = pocket.width / 2 + 2, y = 2 + pocket.height * .36;
  const round = n => Math.round(n * 100) / 100;
  const point = (a,b,angle) => {
    const c=Math.cos(angle), s=Math.sin(angle);
    return round(x+a*c-b*s)+' '+round(y+a*s+b*c);
  };
  const petals=[];
  for(let i=0;i<6;i++) {
    const angle=i*Math.PI/3;
    petals.push('M'+point(0,-r*.25,angle)+' Q'+point(-r*.53,-r*.62,angle)+' '+point(0,-r,angle)+
      ' Q'+point(r*.53,-r*.62,angle)+' '+point(0,-r*.25,angle)+'Z');
  }
  const cr=r*.27;
  const center='M'+round(x-cr)+' '+round(y)+'a'+round(cr)+' '+round(cr)+' 0 1 0 '+round(2*cr)+' 0a'+round(cr)+' '+round(cr)+' 0 1 0 '+round(-2*cr)+' 0Z';
  const ly=2+pocket.height*.82;
  const stem='M'+round(x)+' '+round(y+cr)+' Q'+round(x-r*.15)+' '+round(ly-r*.35)+' '+round(x)+' '+round(ly);
  const leaf='M'+round(x)+' '+round(ly)+' Q'+round(x+r*.25)+' '+round(ly-r*.9)+' '+round(x+r*1.15)+' '+round(ly-r*.65)+
    ' Q'+round(x+r*.85)+' '+round(ly+r*.1)+' '+round(x)+' '+round(ly)+'Z';
  // Match the pocket outline on the cutting pattern so the drawing can be aligned.
  const w=pocket.width, h=pocket.height;
  const outline='M2 2H'+round(2+w)+'V'+round(2+h*.65)+'Q'+round(2+w)+' '+round(2+h)+' '+round(2+w/2)+' '+round(2+h)+
    'Q2 '+round(2+h)+' 2 '+round(2+h*.65)+'Z';
  return {kind:'flower-guide',width:round(w+4),canvasHeight:round(h+4),
    path:[...petals,center,stem,leaf].join(' '),guide:outline};
}
