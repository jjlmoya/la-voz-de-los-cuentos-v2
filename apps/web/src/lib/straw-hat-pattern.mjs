const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const M=(x,y)=>['M',x,y], L=(x,y)=>['L',x,y], Q=(a,b,x,y)=>['Q',a,b,x,y];
const C=(a,b,c,d,x,y)=>['C',a,b,c,d,x,y], Z=['Z'];
const move=(commands,x,y)=>commands.map(([cmd,...n])=>[cmd,...n.map((v,i)=>v+(i%2?y:x))]);
const path=commands=>commands.map(([cmd,...n])=>cmd+n.map(round).join(' ')).join(' ');
function circle(x,y,r,reverse=false) {
  const k=.55228475*r,s=reverse?-1:1;
  return [M(x+r,y),C(x+r,y+s*k,x+k,y+s*r,x,y+s*r),C(x-k,y+s*r,x-r,y+s*k,x-r,y),
    C(x-r,y-s*k,x-k,y-s*r,x,y-s*r),C(x+k,y-s*r,x+r,y-s*k,x+r,y),Z];
}
function flower(x,y,r,count) {
  const pos=(a,rad)=>[x+Math.cos(a)*rad,y+Math.sin(a)*rad];
  const out=[M(...pos(-Math.PI/2-Math.PI/count,r*.51))];
  for(let i=0;i<count;i++) {
    const a=-Math.PI/2+i*2*Math.PI/count;
    const c1=pos(a-Math.PI/count*.8,r*1.14),tip=pos(a,r);
    const c2=pos(a+Math.PI/count*.8,r*1.14),end=pos(a+Math.PI/count,r*.51);
    out.push(Q(...c1,...tip),Q(...c2,...end));
  }
  return [...out,Z];
}
const part=(key,letter,w,h,outline,guide=[])=>({key,letter,width:round(w+4),height:round(h+4),
  path:path(move(outline,2,2)),guide:path(move(guide,2,2))});

export function strawDimensions(contour,brimWidth,crownHeight) {
  const head=clamp(contour,40,400), brim=clamp(brimWidth,5,60), height=clamp(crownHeight,8,100);
  const ease=round(Math.max(2,head*.03)), opening=round(head+ease), radius=opening/(2*Math.PI);
  const overlap=round(Math.min(8,Math.max(3,head*.08))), bandHeight=round(Math.max(3,Math.min(12,height*.25)));
  const bloom=round(Math.max(3,Math.min(12,brim*.52,height*.52)));
  return {head,brim,height,ease,opening,radius,overlap,bandHeight,bloom,gores:6};
}

// Integrate the meridian of a half ellipsoid. Each gore has one sixth of the
// latitude circumference at the corresponding distance from the top.
function gore(radius,height,count) {
  const n=48, rows=[{x:0,y:0}]; let length=0;
  for(let i=1;i<=n;i++) {
    const t0=(i-1)*Math.PI/(2*n),t1=i*Math.PI/(2*n),mid=(t0+t1)/2;
    length+=Math.hypot(radius*Math.cos(mid),height*Math.sin(mid))*(t1-t0);
    rows.push({x:Math.PI*radius*Math.sin(t1)/count,y:length});
  }
  const half=rows[n].x, width=2*half;
  const outline=[M(half,0),...rows.slice(1).map(p=>L(half+p.x,p.y)),
    ...rows.slice().reverse().map(p=>L(half-p.x,p.y)),Z];
  const guide=[];
  for(const fraction of [.24,.40,.56,.72,.88]) {
    const p=rows[Math.round(n*fraction)];
    guide.push(M(half-p.x+.4,p.y),L(half+p.x-.4,p.y));
  }
  return {width,height:length,outline,guide};
}
export function strawParts(values) {
  const d=strawDimensions(values.pieceWidth,values.garmentHeight,values.capHeight);
  const {radius:r,brim,height,opening,overlap,bandHeight,bloom,gores}=d;
  const g=gore(r,height,gores), outer=r+brim, center=outer;
  const ring=[...circle(center,center,outer),...circle(center,center,r,true)];
  const ringGuide=[.22,.48,.74].flatMap(f=>circle(center,center,r+brim*f));
  const bandLength=opening+overlap;
  const band=[M(0,0),L(bandLength,0),L(bandLength,bandHeight),L(0,bandHeight),Z];
  const bandGuide=[M(overlap,0),L(overlap,bandHeight),M(bandLength-overlap,0),L(bandLength-overlap,bandHeight)];
  const carlota=values.hatStyle==='carlota', petals=carlota?5:7;
  const small=bloom*.64, flowerWidth=2*bloom+2*small+3;
  const flowers=[...flower(bloom,bloom,bloom,petals),...flower(2*bloom+3+small,small,small,petals)];
  const centerR=bloom*.28;
  const leafW=bloom*.8,leafH=bloom*1.7;
  const leaf=[M(leafW/2,0),Q(leafW,leafH*.42,leafW/2,leafH),Q(0,leafH*.42,leafW/2,0),Z];
  const leafGuide=[M(leafW/2,leafH*.13),L(leafW/2,leafH*.88)];
  const parts=[
    part('gore','A',g.width,g.height,g.outline,g.guide),
    part('brim','B',outer*2,outer*2,ring,ringGuide),
    part('band','C',bandLength,bandHeight,band,bandGuide),
    part('flowers','D',flowerWidth,2*bloom,flowers),
    part('center','E',2*centerR,2*centerR,circle(centerR,centerR,centerR)),
    part('leaf','F',leafW,leafH,leaf,leafGuide),
  ];
  if(carlota) {
    const bw=bloom*3.6,bh=bloom*.9,tw=bloom*.85,th=bloom*1.7,kw=bloom*.65,kl=bloom*2.7;
    const bow=[M(0,0),Q(bw*.25,0,bw*.5,bh*.26),Q(bw*.75,0,bw,0),L(bw,bh),
      Q(bw*.75,bh,bw*.5,bh*.74),Q(bw*.25,bh,0,bh),Z];
    const tail=[M(0,0),L(tw,0),L(tw,th),L(tw*.5,th*.8),L(0,th),Z];
    const knot=[M(0,0),L(kl,0),L(kl,kw),L(0,kw),Z];
    parts.push(part('bow','G',bw,bh,bow,[M(bw*.5,0),L(bw*.5,bh)]),
      part('tails','H',tw,th,tail),part('knot','I',kl,kw,knot));
  }
  return parts;
}
function translate(d,x,y) {
  return d.replace(/([MLQCZ])([^MLQCZ]*)/g,(_,cmd,args)=>{
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function strawPattern(values) {
  const parts=strawParts(values), gap=7, limit=Math.max(170,...parts.map(p=>p.width+4));
  let x=2,y=2,rowHeight=0,maxX=0; const placed=[];
  for(const p of parts) {
    if(x>2 && x+p.width+2>limit) {x=2;y+=rowHeight+gap;rowHeight=0;}
    placed.push([p,x,y]);maxX=Math.max(maxX,x+p.width+2);
    rowHeight=Math.max(rowHeight,p.height+4);x+=p.width+gap;
  }
  return {kind:'straw-hat',width:round(maxX),canvasHeight:round(y+rowHeight+4),
    path:placed.map(([p,x,y])=>translate(p.path,x,y)).join(' '),
    guide:placed.filter(([p])=>p.guide).map(([p,x,y])=>translate(p.guide,x,y)).join(' '),
    labels:placed.map(([p,x,y])=>({x:round(x+p.width/2),y:round(y+p.height+3),text:p.letter}))};
}
export function strawFit(values) {
  return values.pieceWidth<40 || values.garmentHeight<5 || values.capHeight<8
    ? ['Usa al menos 40 mm de contorno, 5 mm de ala y 8 mm de copa.'] : [];
}
