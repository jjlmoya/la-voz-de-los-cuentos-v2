const round=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||lo));
const point=(x,y)=>[x,y];
const M=(x,y)=>['M',point(x,y)], L=(x,y)=>['L',point(x,y)], Q=(x,y,a,b)=>['Q',point(x,y),point(a,b)];
const Z=['Z'];
const map=(commands,fn)=>commands.map(([cmd,...ps])=>[cmd,...ps.map(([x,y])=>fn(x,y))]);
const shift=(commands,x,y)=>map(commands,(a,b)=>[a+x,b+y]);
const path=commands=>commands.map(([cmd,...ps])=>cmd+ps.map(p=>p.map(round).join(' ')).join(' ')).join(' ');

export function capeDimensions(contour) {
  const circumference=clamp(contour,20,400);
  const overlap=round(Math.min(8,circumference*.12));
  return {circumference,overlap,trimLength:round(circumference+overlap)};
}

function leaf(x,y,angle,length,width) {
  const dx=Math.cos(angle),dy=Math.sin(angle), nx=-dy,ny=dx;
  const mx=x+dx*length/2,my=y+dy*length/2;
  const tx=x+dx*length,ty=y+dy*length;
  return [M(x,y),Q(mx+nx*width,my+ny*width,tx,ty),Q(mx-nx*width,my-ny*width,x,y),Z];
}

// Cubic segments follow a polar curve. Their tangents keep the scallops smooth.
function polarCurve(from,to,count,radius,derivative,move=true) {
  const pos=t=>[radius(t)*Math.sin(t),radius(t)*Math.cos(t)];
  const tangent=t=>[derivative(t)*Math.sin(t)+radius(t)*Math.cos(t),
    derivative(t)*Math.cos(t)-radius(t)*Math.sin(t)];
  const first=pos(from), out=move?[M(...first)]:[];
  for(let i=0;i<count;i++) {
    const a=from+(to-from)*i/count,b=from+(to-from)*(i+1)/count,dt=(b-a)/3;
    const p0=pos(a),p1=pos(b),v0=tangent(a),v1=tangent(b);
    out.push(['C',[p0[0]+dt*v0[0],p0[1]+dt*v0[1]],[p1[0]-dt*v1[0],p1[1]-dt*v1[1]],p1]);
  }
  return out;
}

export function leafCapeParts(values) {
  const {trimLength,overlap}=capeDimensions(values.pieceWidth);
  const length=clamp(values.garmentHeight,5,250);
  const angle=Math.min(Math.PI*1.75,trimLength*.6/length), r=trimLength/angle, outer=r+length;
  const left=-angle/2,right=angle/2, scallops=6;
  const amplitude=Math.min(length*.08,outer*angle/scallops*.12);
  const rho=t=>outer-amplitude*(.5+.5*Math.cos(2*Math.PI*scallops*(t-left)/angle));
  const dr=t=>amplitude*Math.PI*scallops/angle*Math.sin(2*Math.PI*scallops*(t-left)/angle);
  const pos=(rad,t)=>[rad*Math.sin(t),rad*Math.cos(t)];
  const inner=polarCurve(left,right,Math.max(1,Math.ceil(angle/(Math.PI/4))),()=>r,()=>0);
  const end=pos(rho(right),right);
  const body=[...inner,L(...end),...polarCurve(right,left,scallops*2,rho,dr,false),Z];
  const trim=[
    ...polarCurve(left,right,Math.max(1,Math.ceil(angle/(Math.PI/4))),()=>r+Math.min(1.5,length*.08),()=>0),
    ...polarCurve(right,left,scallops*2,t=>rho(t)-Math.min(1.5,length*.08),dr),
  ];
  const leafLength=Math.min(length*.24,trimLength*.085), leafWidth=leafLength*.38;
  const detail=[], filled=[];
  for(const [u,v] of [[.17,.82],[.5,.82],[.83,.82],[.5,.40]]) {
    const t=left+u*angle, base=pos(r+length*v,t), inward=-Math.PI/2-t;
    const dx=Math.cos(inward),dy=Math.sin(inward);
    const start=[base[0]+dx*leafLength*.22,base[1]+dy*leafLength*.22];
    detail.push(M(...base),Q(base[0]+dx*leafLength*.16,base[1]+dy*leafLength*.16,...start));
    for(const [turn,scale] of [[0,1],[-.85,.72],[.85,.72]]) {
      const root=turn===0?start:[base[0]+dx*leafLength*.12,base[1]+dy*leafLength*.12];
      const shape=leaf(...root,inward+turn,leafLength*scale,leafWidth*scale);
      detail.push(...shape); filled.push(...shape);
    }
  }
  const seam1=pos(r+1,left+angle*(overlap/2)/trimLength);
  const seam2=pos(r+length-amplitude-1,left+angle*(overlap/2)/trimLength);
  const seam3=pos(r+1,right-angle*(overlap/2)/trimLength);
  const seam4=pos(r+length-amplitude-1,right-angle*(overlap/2)/trimLength);
  const seams=[M(...seam1),L(...seam2),M(...seam3),L(...seam4)];
  // Include control points in the bounds so the printed SVG cannot clip a curve.
  const points=body.flatMap(([, ...ps])=>ps);
  const minX=Math.min(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1]));
  const maxX=Math.max(...points.map(p=>p[0])),maxY=Math.max(...points.map(p=>p[1]));
  const dx=2-minX,dy=2-minY;
  const part=(key,letter,commands,w,h,guide=[],embroidery=[])=>({key,letter,width:round(w),height:round(h),
    path:path(commands),guide:path(guide),embroidery:path(embroidery)});
  const large=leaf(0,leafLength,Math.PI*1.5,leafLength,leafWidth);
  const small=leaf(0,leafLength*.72,Math.PI*1.5,leafLength*.72,leafWidth*.72);
  return [
    part('cape','A',shift(body,dx,dy),maxX-minX+4,maxY-minY+4,shift([...trim,...detail,...seams],dx,dy),shift(filled,dx,dy)),
    part('large','B',shift(large,leafWidth+2,2),leafWidth*2+4,leafLength+4),
    part('small','C',shift(small,leafWidth*.72+2,2),leafWidth*.72*2+4,leafLength*.72+4),
  ];
}

function translate(d,x,y) {
  return d.replace(/([MLQCZ])([^MLQCZ]*)/g,(_,cmd,args)=>{
    if(cmd==='Z') return 'Z ';
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?y:x))).join(' ')+' ';
  });
}
export function leafCapePattern(values) {
  const parts=leafCapeParts(values), [a,b,c]=parts, gap=8, pad=2, y=a.height+gap+pad;
  const placements=[[a,pad,pad],[b,pad,y],[c,pad+b.width+gap,y]];
  return {kind:'leaf-cape',width:round(Math.max(a.width,b.width+c.width+gap)+4),
    canvasHeight:round(a.height+gap+Math.max(b.height,c.height)+9),
    path:placements.map(([p,x,y])=>translate(p.path,x,y)).join(' '),
    guide:translate(a.guide,pad,pad),
    labels:placements.map(([p,x,y])=>({x:round(x+p.width/2),y:round(p.key==='cape'?y+p.height*.60:y+p.height+3),text:p.letter}))};
}
export function leafCapeFit(values) {
  return values.pieceWidth<40 || values.garmentHeight<20
    ? ['Para recortar las hojas, usa al menos 40 mm de contorno y 20 mm de largo.'] : [];
}
