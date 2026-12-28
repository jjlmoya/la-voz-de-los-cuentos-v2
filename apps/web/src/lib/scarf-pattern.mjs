const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const M=(x,y)=>['M',x,y], L=(x,y)=>['L',x,y], Q=(a,b,x,y)=>['Q',a,b,x,y], Z=['Z'];
const transform=(commands,fn)=>commands.map(([cmd,...n])=>{
  const out=[]; for(let i=0;i<n.length;i+=2) out.push(...fn(n[i],n[i+1]));
  return [cmd,...out];
});
const move=(commands,x,y)=>transform(commands,(a,b)=>[a+x,b+y]);
const mirror=(commands,w)=>transform(commands,(a,b)=>[w-a,b]);
const path=commands=>commands.map(([cmd,...n])=>cmd+n.map(round).join(' ')).join(' ');
const part=(key,letter,w,h,outline,guide)=>({key,letter,width:round(w+4),height:round(h+4),
  path:path(move(outline,2,2)),guide:path(move(guide,2,2))});

export function scarfDimensions(contour,width,tailLength) {
  const neck=clamp(contour,20,400), height=clamp(width,5,60), length=clamp(tailLength,8,150);
  const overlap=round(Math.min(8,Math.max(3,neck*.1)));
  const tailWidth=round(Math.min(height*1.35,length*.75));
  const knotWidth=round(height*.8), knotLength=round(height*3.2+4);
  return {neck,height,length,overlap,bandLength:round(neck+overlap),tailWidth,knotWidth,knotLength};
}
export function scarfParts(values) {
  const d=scarfDimensions(values.pieceWidth,values.garmentHeight,values.scarfTailLength);
  const {height:h,length:l,bandLength:b,overlap:o,tailWidth:w,knotWidth:kw,knotLength:kl}=d;
  const band=[M(0,0),L(b,0),L(b,h),L(0,h),Z];
  const bandGuide=[M(1.2,1.2),L(b-1.2,1.2),M(1.2,h-1.2),L(b-1.2,h-1.2),
    M(o,0),L(o,h),M(b-o,0),L(b-o,h)];
  const tail=[M(w*.25,0),L(w*.75,0),Q(w*.75,l*.45,w,l*.85),
    Q(w,l,w*.79,l),L(w*.12,l),Q(0,l*.98,0,l*.88),Q(w*.25,l*.4,w*.25,0),Z];
  const inset=Math.min(1.2,w*.13);
  const tailGuide=[M(w*.25+inset,1.5),Q(w*.25+inset,l*.45,inset,l*.88),
    Q(inset,l-inset,w*.12,l-inset),L(w*.79,l-inset),
    Q(w-inset,l-inset,w-inset,l*.85),Q(w*.75-inset,l*.45,w*.75-inset,1.5)];
  const knot=[M(0,0),L(kl,0),L(kl,kw),L(0,kw),Z];
  const knotGuide=[M(2,0),L(2,kw),M(kl-2,0),L(kl-2,kw)];
  return [
    part('band','A',b,h,band,bandGuide),
    part('left-tail','B',w,l,tail,tailGuide),
    part('right-tail','C',w,l,mirror(tail,w),mirror(tailGuide,w)),
    part('knot','D',kl,kw,knot,knotGuide),
  ];
}
function translate(d,x,y) {
  return d.replace(/([MLQCZ])([^MLQCZ]*)/g,(_,cmd,args)=>{
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function scarfPattern(values) {
  const [a,b,c,d]=scarfParts(values), gap=6, top=2, y=top+a.height+gap+4;
  const places=[[a,2,top],[b,2,y],[c,2+b.width+gap,y],[d,2+b.width+c.width+gap*2,y]];
  return {kind:'scarf',width:round(Math.max(a.width+4,b.width+c.width+d.width+gap*2+4)),
    canvasHeight:round(y+Math.max(b.height,c.height,d.height)+7),
    path:places.map(([p,x,y])=>translate(p.path,x,y)).join(' '),
    guide:places.map(([p,x,y])=>translate(p.guide,x,y)).join(' '),
    labels:places.map(([p,x,y])=>({x:round(x+p.width/2),y:round(y+p.height+3),text:p.letter}))};
}
export function scarfFit(values) {
  return values.pieceWidth<40 || values.garmentHeight<6 || values.scarfTailLength<10
    ? ['Usa al menos 40 mm de cuello, 6 mm de ancho y 10 mm de largo para los extremos.'] : [];
}
