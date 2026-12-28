const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const M=(x,y)=>['M',x,y], L=(x,y)=>['L',x,y], Q=(a,b,x,y)=>['Q',a,b,x,y], Z=['Z'];
const move=(commands,x,y)=>commands.map(([cmd,...n])=>[cmd,...n.map((v,i)=>v+(i%2?y:x))]);
const path=commands=>commands.map(([cmd,...n])=>cmd+n.map(round).join(' ')).join(' ');
const circle=(x,y,r)=>[M(x-r,y),Q(x-r,y-r,x,y-r),Q(x+r,y-r,x+r,y),Q(x+r,y+r,x,y+r),Q(x-r,y+r,x-r,y),Z];
const part=(key,letter,w,h,outline,marks=[],dots=[])=>({key,letter,width:round(w+4),height:round(h+4),
  path:path(move(outline,2,2)),guide:path(move(marks,2,2)),
  dots:dots.map(({x,y,r})=>({x:round(x+2),y:round(y+2),r:round(r)}))});

export function shortsDimensions(contour,height) {
  const waist=clamp(contour,20,400), h=clamp(height,5,250), ease=round(Math.max(2,waist*.035));
  const band=waist+ease, panel=band/2*1.25, bandHeight=Math.max(4,h*.19);
  const dotRadius=Math.min(2,Math.max(.8,Math.min(panel*.035,h*.055)));
  return {waist,height:h,ease,band,panel,bandHeight,dotRadius};
}

export function shortsParts(values) {
  const {height:h,band,panel:w,bandHeight:bh,dotRadius:r}=shortsDimensions(values.pieceWidth,values.garmentHeight);
  // Matching front and back panels have a continuous crotch seam and two open hems.
  const body=[M(w*.06,0),L(w*.94,0),Q(w,h*.34,w*.97,h*.75),Q(w*.95,h,w*.82,h),
    L(w*.67,h),Q(w*.64,h*.78,w*.57,h*.58),Q(w*.5,h*.46,w*.43,h*.58),
    Q(w*.36,h*.78,w*.33,h),L(w*.18,h),Q(w*.05,h,w*.03,h*.75),Q(0,h*.34,w*.06,0),Z];
  const positions=[
    [.19,.18],[.40,.18],[.61,.18],[.82,.18],
    [.10,.38],[.30,.38],[.50,.34],[.70,.38],[.90,.38],
    [.16,.58],[.32,.58],[.68,.58],[.84,.58],
    [.17,.79],[.30,.85],[.70,.85],[.83,.79]
  ];
  const bodyDots=positions.map(([x,y])=>({x:x*w,y:y*h,r}));
  const bandOutline=[M(0,0),L(band,0),L(band,bh),L(0,bh),Z];
  const bandMarks=[M(band/2,.7),L(band/2,bh-.7)];
  const count=Math.max(3,Math.floor(band/(r*3.4)));
  const bandDots=Array.from({length:count},(_,i)=>({x:band*(i+.5)/count,y:bh/2,r:Math.min(r,bh*.32)}));
  const dotMarks=dots=>dots.flatMap(({x,y,r})=>circle(x,y,r));
  return [
    part('panel','A',w,h,body,dotMarks(bodyDots),bodyDots),
    part('band','B',band,bh,bandOutline,[...bandMarks,...dotMarks(bandDots)],bandDots),
  ];
}

function translatePath(d,x,y) {
  return d.replace(/([MLQCZ])([^MLQCZ]*)/g,(_,cmd,args)=>{
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function shortsPattern(values) {
  const [a,b]=shortsParts(values), gap=7, y=a.height+gap+2;
  return {kind:'shorts',width:round(Math.max(a.width,b.width)+4),canvasHeight:round(y+b.height+7),
    path:translatePath(a.path,2,2)+translatePath(b.path,2,y),
    guide:translatePath(a.guide,2,2)+translatePath(b.guide,2,y),
    labels:[{x:round(2+a.width/2),y:round(2+a.height+3),text:'A'},{x:round(2+b.width/2),y:round(y+b.height+3),text:'B'}]};
}
export function shortsFit(values) {
  return values.pieceWidth<60 || values.garmentHeight<18
    ? ['Para pintar los lunares y coser las perneras, usa al menos 60 mm de cintura y 18 mm de alto.'] : [];
}
