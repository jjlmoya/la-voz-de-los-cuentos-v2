const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const p=(x,y)=>[round(x),round(y)];
const M=(x,y)=>['M',p(x,y)], L=(x,y)=>['L',p(x,y)], Q=(x,y,a,b)=>['Q',p(x,y),p(a,b)], Z=['Z'];
const path=commands=>commands.map(([cmd,...points])=>cmd+points.map(p=>p.join(' ')).join(' ')).join(' ');
const map=(commands,fn)=>commands.map(([cmd,...points])=>[cmd,...points.map(([x,y])=>fn(x,y))]);
const shift=(commands,x,y)=>map(commands,(a,b)=>p(a+x,b+y));
const mirror=commands=>map(commands,(x,y)=>p(-x,y));

function circle(x,y,r) {
  return [M(x-r,y),Q(x-r,y-r,x,y-r),Q(x+r,y-r,x+r,y),Q(x+r,y+r,x,y+r),Q(x-r,y+r,x-r,y),Z];
}
function star(x,y,r) {
  const points=Array.from({length:10},(_,i)=>{
    const a=-Math.PI/2+i*Math.PI/5, d=i%2?r*.42:r;
    return p(x+Math.cos(a)*d,y+Math.sin(a)*d);
  });
  return [['M',points[0]],...points.slice(1).map(pt=>['L',pt]),Z];
}
function flower(x,y,r) {
  const out=circle(x,y,r*.2);
  for(let i=0;i<5;i++) {
    const a=i*2*Math.PI/5, cx=x+Math.cos(a)*r*.58, cy=y+Math.sin(a)*r*.58;
    out.push(...circle(cx,cy,r*.32));
  }
  return out;
}
function decoration(f,h,motif) {
  const r=Math.min(f*.22,h*.085), out=[], filled=[];
  const add=commands=>{out.push(...commands);filled.push(...commands);};
  for(const y of [.29,.43,.57]) {
    add(circle(0,h*y,r*.58));
    out.push(M(-r*.25,h*y-r*.2),L(r*.25,h*y+r*.2));
  }
  if(motif==='moon') {
    const y=h*.79, m=r*1.25;
    add([M(m*.4,y-m),Q(-m*.6,y-m*.45,m*.1,y+m*.1),Q(m*.6,y+m*.6,m,y),Q(m*.6,y+m*1.25,-m*.3,y+m),Q(-m*1.5,y+m*.35,-m*.8,y-m*.6),Q(-m*.3,y-m*1.2,m*.4,y-m),Z]);
    for(const side of [-1,1]) {
      add([...star(side*f*.65,h*.78,r*.8),...star(side*f*.86,h*.88,r*.48),...star(side*f*.43,h*.88,r*.4)]);
    }
  } else {
    add(flower(0,h*.81,r*1.15));
    for(const side of [-1,1]) {
      out.push(M(side*r*1.5,h*.89),Q(side*f*.57,h*.88,side*f*.88,h*.72));
      add(flower(side*f*.58,h*.77,r*.8));
      for(const [x,y] of [[.38,.85],[.75,.79],[.87,.72]]) {
        const xx=side*f*x, yy=h*y;
        add([M(xx,yy),Q(xx-side*r*.8,yy-r*.1,xx-side*r*.65,yy-r*.8),Q(xx+side*r*.2,yy-r*.5,xx,yy),Z]);
      }
    }
  }
  return {lines:out,filled};
}

// Integrated cap sleeves follow the same edge on the front and back.
// The split back overlaps at the centre for a removable closure.
export function dressParts(values) {
  const c=clamp(values.pieceWidth,20,700), h=clamp(values.garmentHeight,5,250);
  const ease=round(Math.min(3,c*.04)), overlap=round(Math.min(8,c*.12));
  const f=(c+ease)/4, flare=Math.min(f*.4,h*.3), s=Math.min(f*.43,h*.32);
  const d=Math.min(h*.29,f*.45), inset=Math.min(f*.13,h*.12), n=Math.min(f*.46,h*.28);
  const neck=Math.min(h*.2,f*.4), backNeck=neck*.36, curve=Math.min(h*.07,f*.13);
  const edge=f+Math.max(s,flare), hem=h-curve;
  const leftEdge=[M(-f-flare,hem),L(-f,d*1.04),L(-f-s*.43,d*1.35),L(-f-s,d*.55),
    Q(-f-s*.55,d*.05,-f+inset,0),L(-n,0)];
  // Reverse the mirrored edge so the outline continues from the neckline.
  const rightDown=[L(f-inset,0),Q(f+s*.55,d*.05,f+s,d*.55),L(f+s*.43,d*1.35),L(f,d*1.04),L(f+flare,hem)];
  const front=[...leftEdge,Q(0,2*neck,n,0),...rightDown,Q(0,h+curve,-f-flare,hem),Z];
  const half=[...leftEdge,Q(-n*.4,backNeck,0,backNeck),L(overlap/2,backNeck),L(overlap/2,h),
    L(0,h),Q((-f-flare)/2,h,-f-flare,hem),Z];
  const backOther=mirror(half);
  const frontPath=shift(front,edge,0), backPath=shift(half,edge,0);
  const otherPath=shift(backOther,edge,0);
  const border=[M(-f-flare+1,hem-1),Q(0,h+curve-2,f+flare-1,hem-1),
    M(-n,1),Q(0,2*neck+1,n,1),
    M(-f-s+1,d*.55+1),L(-f-s*.43+1,d*1.35-1),
    M(f+s-1,d*.55+1),L(f+s*.43-1,d*1.35-1)];
  const part=(key,letter,commands,guide,width)=>({key,letter,width:round(width),height:round(h),path:path(commands),guide:path(guide)});
  const embroidery=decoration(f,h,values.dressMotif);
  return [
    {...part('front','A',frontPath,shift([...embroidery.lines,...border],edge,0),2*edge),
      embroidery:path(shift(embroidery.filled,edge,0))},
    part('back-left','B',backPath,shift([M(0,backNeck+1),L(0,h-1)],edge,0),edge+overlap/2),
    // Keep the right half in its own positive coordinate system.
    part('back-right','C',shift(otherPath,-edge+overlap/2,0),[M(overlap/2,backNeck+1),L(overlap/2,h-1)],edge+overlap/2),
  ];
}

function translate(d,x,y) {
  return d.replace(/([MLQZ])([^MLQZ]*)/g,(_,cmd,args)=>{
    if(cmd==='Z') return 'Z ';
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function dressPattern(values) {
  const parts=dressParts(values), gap=8, pad=2;
  let x=pad;
  const paths=[], guides=[], labels=[];
  for(const part of parts) {
    paths.push(translate(part.path,x,pad));
    guides.push(translate(part.guide,x,pad));
    labels.push({x:round(x+part.width*.5),y:round(pad+part.height*.67),text:part.letter});
    x=round(x+part.width+gap);
  }
  return {kind:'dress',width:round(x-gap+pad),canvasHeight:round(parts[0].height+4),
    path:paths.join(' '),guide:guides.join(' '),labels};
}
export function dressFit(values) {
  return values.pieceWidth<40 || values.garmentHeight<20
    ? ['Para bordar y cerrar el vestido, usa al menos 40 mm de contorno y 20 mm de alto.'] : [];
}
