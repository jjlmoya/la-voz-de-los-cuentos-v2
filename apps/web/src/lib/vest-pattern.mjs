const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const M=(x,y)=>['M',x,y], L=(x,y)=>['L',x,y], Q=(a,b,x,y)=>['Q',a,b,x,y], Z=['Z'];
const transform=(commands,fn)=>commands.map(([cmd,...n])=>{
  const out=[];
  for(let i=0;i<n.length;i+=2) out.push(...fn(n[i],n[i+1]));
  return [cmd,...out];
});
const path=commands=>commands.map(([cmd,...n])=>cmd+n.map(round).join(' ')).join(' ');
const move=(commands,x,y)=>transform(commands,(a,b)=>[a+x,b+y]);
const mirror=(commands,w)=>transform(commands,(x,y)=>[w-x,y]);
const box=(x,y,w,h)=>[M(x,y),L(x+w,y),L(x+w,y+h),L(x,y+h),Z];
const rounded=(x,y,w,h,r)=>[M(x+r,y),L(x+w-r,y),Q(x+w,y,x+w,y+r),L(x+w,y+h-r),Q(x+w,y+h,x+w-r,y+h),L(x+r,y+h),Q(x,y+h,x,y+h-r),L(x,y+r),Q(x,y,x+r,y),Z];
const makePart=(key,letter,w,h,outline,guide=[])=>({key,letter,width:round(w+4),height:round(h+4),path:path(move(outline,2,2)),guide:path(move(guide,2,2))});

export function vestDimensions(contour,height) {
  const circumference=clamp(contour,20,400), h=clamp(height,5,250);
  const ease=round(Math.max(2,circumference*.035)), w=circumference+ease;
  return {circumference,ease,width:w,height:h,front:w/4,shoulder:w*.1,armDepth:h*.4,
    pocketWidth:w*.13,pocketHeight:h*.25,tabWidth:w*.085,tabHeight:Math.max(2,h*.075),
    toggleWidth:w*.12,toggleHeight:Math.max(2,h*.07)};
}

export function vestParts(values) {
  const d=vestDimensions(values.pieceWidth,values.garmentHeight);
  const {width:w,height:h,front:f,armDepth:arm,pocketWidth:pw,pocketHeight:ph,tabWidth:tw,tabHeight:th}=d;
  const outer=w*.075,inner=w*.175, neck=h*.32;
  // Front panels meet the back at the shoulder and side edges.
  const frontShape=[M(0,neck),Q(w*.06,h*.16,outer,0),L(inner,0),
    Q(inner,h*.26,f,arm),L(f,h),L(0,h),Z];
  const px=w*.055,py=h*.68,tx=1.5,ty=h*.46;
  const frontGuide=[M(outer,1),L(inner,1),M(f-1,arm+1),L(f-1,h-1),
    ...[M(px,py),L(px,py+ph),L(px+pw,py+ph),L(px+pw,py)],
    ...box(tx,ty,tw,th),
    M(1,h-1),L(f-1,h-1)];
  const backShape=[M(0,arm),Q(outer, h*.26,outer,0),L(inner,0),
    Q(w*.20,h*.13,w*.25,h*.13),Q(w*.30,h*.13,w*.325,0),L(w*.425,0),
    Q(w*.425,h*.26,w*.5,arm),L(w*.5,h),L(0,h),Z];
  const backGuide=[M(outer,1),L(inner,1),M(w*.325,1),L(w*.425,1),
    M(1,arm+1),L(1,h-1),M(w*.5-1,arm+1),L(w*.5-1,h-1),M(1,h-1),L(w*.5-1,h-1)];
  const pocket=rounded(0,0,pw,ph,Math.min(pw,ph)*.18);
  const pocketGuide=[M(.8,.8),L(.8,ph*.8),Q(.8,ph-.8,pw/2,ph-.8),Q(pw-.8,ph-.8,pw-.8,ph*.8),L(pw-.8,.8)];
  const tab=rounded(0,0,tw,th,Math.min(tw,th)*.3);
  const tabGuide=[M(.7,.7),L(tw*.45,.7),M(.7,th-.7),L(tw*.45,th-.7)];
  const toggle=rounded(0,0,d.toggleWidth,d.toggleHeight,Math.min(d.toggleHeight,d.toggleWidth)*.3);
  const toggleGuide=[M(d.toggleWidth*.38,0),L(d.toggleWidth*.38,d.toggleHeight),M(d.toggleWidth*.62,0),L(d.toggleWidth*.62,d.toggleHeight)];
  return [
    makePart('front-right','A',f,h,frontShape,frontGuide),
    makePart('front-left','B',f,h,mirror(frontShape,f),mirror(frontGuide,f)),
    makePart('back','C',w*.5,h,backShape,backGuide),
    makePart('pocket','D',pw,ph,pocket,pocketGuide),
    makePart('tab','E',tw,th,tab,tabGuide),
    makePart('toggle','F',d.toggleWidth,d.toggleHeight,toggle,toggleGuide),
  ];
}

function translatePath(d,x,y) {
  return d.replace(/([MLQCZ])([^MLQCZ]*)/g,(_,cmd,args)=>{
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function vestPattern(values) {
  const parts=vestParts(values), gap=5, pad=2;
  let x=pad;
  const first=parts.slice(0,3).map(p=>{const place=[p,x,pad];x+=p.width+gap;return place;});
  const firstWidth=x-gap+pad, rowY=pad+Math.max(...parts.slice(0,3).map(p=>p.height))+gap;
  x=pad;
  const second=parts.slice(3).map(p=>{const place=[p,x,rowY];x+=p.width+gap;return place;});
  const placements=[...first,...second];
  return {kind:'vest',width:round(Math.max(firstWidth,x-gap+pad)),
    canvasHeight:round(rowY+Math.max(...parts.slice(3).map(p=>p.height))+7),
    path:placements.map(([p,x,y])=>translatePath(p.path,x,y)).join(' '),
    guide:placements.map(([p,x,y])=>translatePath(p.guide,x,y)).join(' '),
    labels:placements.map(([p,x,y])=>({x:round(x+p.width/2),y:round(y+p.height+3),text:p.letter}))};
}
export function vestFit(values) {
  return values.pieceWidth<60 || values.garmentHeight<24
    ? ['Para coser los bolsillos y el cierre, usa al menos 60 mm de contorno y 24 mm de alto.'] : [];
}
