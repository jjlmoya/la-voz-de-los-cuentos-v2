const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const M=(x,y)=>['M',x,y], L=(x,y)=>['L',x,y], Q=(a,b,x,y)=>['Q',a,b,x,y];
const C=(a,b,c,d,x,y)=>['C',a,b,c,d,x,y], Z=['Z'];
const move=(commands,x,y)=>commands.map(([cmd,...n])=>[cmd,...n.map((v,i)=>v+(i%2?y:x))]);
const path=commands=>commands.map(([cmd,...n])=>cmd+n.map(round).join(' ')).join(' ');
const rect=(w,h)=>[M(0,0),L(w,0),L(w,h),L(0,h),Z];
function circle(x,y,r,reverse=false) {
  const k=.55228475*r, s=reverse?-1:1;
  return [M(x+r,y),C(x+r,y+s*k,x+k,y+s*r,x,y+s*r),C(x-k,y+s*r,x-r,y+s*k,x-r,y),
    C(x-r,y-s*k,x-k,y-s*r,x,y-s*r),C(x+k,y-s*r,x+r,y-s*k,x+r,y),Z];
}
function star(x,y,r) {
  const points=Array.from({length:10},(_,i)=>{
    const a=-Math.PI/2+i*Math.PI/5, radius=i%2?r*.42:r;
    return [x+Math.cos(a)*radius,y+Math.sin(a)*radius];
  });
  return [M(...points[0]),...points.slice(1).map(p=>L(...p)),Z];
}
function part(key,letter,w,h,outline,guide=[]) {
  return {key,letter,width:round(w+4),height:round(h+4),path:path(move(outline,2,2)),guide:path(move(guide,2,2))};
}
export function wizardDimensions(contour,height,brimWidth) {
  const head=clamp(contour,40,400), rise=clamp(height,25,200), brim=clamp(brimWidth,5,60);
  const ease=round(Math.max(2,head*.03)), opening=round(head+ease), radius=opening/(2*Math.PI);
  const overlap=round(Math.min(8,Math.max(3,head*.08)));
  return {head,rise,brim,ease,opening,radius,overlap,panel:opening/2,
    bandLength:round(opening+overlap),bandHeight:round(Math.max(4,Math.min(15,rise*.14)))};
}
export function wizardParts(values) {
  const d=wizardDimensions(values.pieceWidth,values.garmentHeight,values.wizardBrimWidth);
  const {panel:w,rise:h,radius:r,brim,bandLength,bandHeight}=d;
  // Two matching side panels form the curved crown. The base is exactly half the opening.
  const crown=[M(0,h),Q(w*.14,h*.58,w*.32,h*.27),Q(w*.43,h*.01,w*.66,h*.02),
    Q(w*.96,h*.03,w*.98,h*.28),Q(w,h*.44,w*.84,h*.45),Q(w*.72,h*.45,w*.74,h*.35),
    Q(w*.80,h*.41,w*.84,h*.33),Q(w*.86,h*.24,w*.75,h*.23),
    Q(w*.62,h*.23,w*.60,h*.43),Q(w*.56,h*.67,w,h),L(0,h),Z];
  const sr=Math.min(w*.065,h*.065);
  const stars=[[.27,.82,1.15],[.48,.79,1.15],[.70,.84,.75],[.37,.60,.75],[.50,.42,1.15],[.64,.15,.75],[.82,.15,.75]];
  const starGuides=stars.flatMap(([x,y,s])=>star(x*w,y*h,sr*s));
  const outer=r+brim, center=outer;
  const ring=[...circle(center,center,outer),...circle(center,center,r,true)];
  const bandGuide=[M(1,.8),L(bandLength-1,.8),M(1,bandHeight-.8),L(bandLength-1,bandHeight-.8),
    M(d.overlap,0),L(d.overlap,bandHeight),M(bandLength-d.overlap,0),L(bandLength-d.overlap,bandHeight)];
  const big=sr*1.15, small=sr*.75, sw=big*2+small*2+4, sh=big*2;
  const starShapes=[...star(big,big,big),...star(big*2+4+small,small,small)];
  return [
    part('crown','A',w,h,crown,starGuides),
    part('brim','B',outer*2,outer*2,ring),
    part('band','C',bandLength,bandHeight,rect(bandLength,bandHeight),bandGuide),
    part('stars','D',sw,sh,starShapes),
  ];
}
function translate(d,x,y) {
  return d.replace(/([MLQCZ])([^MLQCZ]*)/g,(_,cmd,args)=>{
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function wizardPattern(values) {
  const [a,b,c,d]=wizardParts(values), gap=7, row=Math.max(a.height,b.height)+10;
  const placements=[[a,2,2],[b,2+a.width+gap,2],[c,2,row+2],[d,2+c.width+gap,row+2]];
  return {kind:'wizard-hat',width:round(Math.max(a.width+b.width+gap,c.width+d.width+gap)+4),
    canvasHeight:round(row+Math.max(c.height,d.height)+9),
    path:placements.map(([p,x,y])=>translate(p.path,x,y)).join(' '),
    guide:placements.map(([p,x,y])=>translate(p.guide,x,y)).join(' '),
    labels:placements.map(([p,x,y])=>({x:round(x+p.width/2),y:round(y+p.height+3),text:p.letter}))};
}
export function wizardFit(values) {
  return values.pieceWidth<40 || values.garmentHeight<25 || values.wizardBrimWidth<5
    ? ['Usa al menos 40 mm de contorno, 25 mm de alto y 5 mm de ala.'] : [];
}
