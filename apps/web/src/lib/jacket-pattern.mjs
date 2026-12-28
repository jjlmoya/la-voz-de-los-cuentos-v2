const round = n => Math.round(n * 100) / 100;
const clamp = (n, low, high) => Math.min(high, Math.max(low, Number(n) || low));
const point = (x,y) => [round(x),round(y)];
const pathFrom = commands => commands.map(([command,...points]) =>
  command + points.map(p=>p.join(' ')).join(' ')).join(' ');
const M=(x,y)=>['M',point(x,y)], L=(x,y)=>['L',point(x,y)];
const Q=(x,y,a,b)=>['Q',point(x,y),point(a,b)];
const Z=['Z'];

// All edges join edge-to-edge with a blanket stitch. The sleeve cap is a
// rotated copy of each armhole curve, so their seam lengths agree.
export function jacketParts(values) {
  const c=clamp(values.pieceWidth,20,700), h=clamp(values.garmentHeight,5,250);
  const q=c/4, inset=Math.min(q*.22,h*.15), depth=Math.min(h*.31,q*.75);
  const neck=Math.min(q*.38,h*.24), neckDepth=Math.min(h*.2,q*.35);
  const front=[M(0,neckDepth),Q(neck*.35,neckDepth,neck,0),L(q-inset,0),
    Q(q-inset,depth*.65,q,depth),L(q,h),L(0,h),Z];
  const flip=commands=>commands.map(([cmd,...ps])=>[cmd,...ps.map(([x,y])=>point(q-x,y))]);
  const back=[M(inset,0),L(q-neck,0),Q(q,neckDepth*.45,q+neck,0),L(2*q-inset,0),
    Q(2*q-inset,depth*.65,2*q,depth),L(2*q,h),L(0,h),L(0,depth),Q(inset,depth*.65,inset,0),Z];
  const length=clamp(values.sleeveLength,5,150);
  const chord=Math.hypot(inset,depth), rise=Math.min(depth*.52,chord*.7);
  const half=Math.sqrt(chord*chord-rise*rise);
  // Rotate (inset, depth) onto (half, rise).
  const cos=(inset*half+depth*rise)/(chord*chord);
  const sin=(inset*rise-depth*half)/(chord*chord);
  const ctrlX=-(depth*.65)*sin, ctrlY=depth*.65*cos;
  const sleeve=[M(0,rise),Q(half-ctrlX,ctrlY,half,0),Q(half+ctrlX,ctrlY,2*half,rise),
    L(half*1.82,rise+length),L(half*.18,rise+length),Z];
  const part=(key,letter,width,height,commands,guide='')=>({key,letter,width:round(width),height:round(height),path:pathFrom(commands),guide});
  const shoulder=(a,b)=>'M'+round(a)+' 1L'+round(b)+' 1';
  return [
    part('left','A',q,h,front,shoulder(neck,q-inset)),
    part('right','B',q,h,flip(front),shoulder(inset?inset:0,q-neck)),
    part('back','C',2*q,h,back,shoulder(inset,q-neck)+' M'+round(q+neck)+' 1L'+round(2*q-inset)+' 1'),
    part('sleeve','D',2*half,rise+length,sleeve),
  ];
}

function translate(path,dx,dy) {
  return path.replace(/([MLQZ])([^MLQZ]*)/g,(_,cmd,args)=>{
    if(cmd==='Z') return 'Z ';
    const nums=args.trim().split(/\s+/).filter(Boolean).map(Number);
    return cmd+nums.map((n,i)=>round(n+(i%2?dy:dx))).join(' ')+' ';
  });
}

export function jacketPattern(values) {
  const [a,b,c,d]=jacketParts(values), gap=8, pad=2;
  const row=Math.max(a.height,b.height,c.height)+gap;
  const places=[[a,pad,pad],[b,pad+a.width+gap,pad],[c,pad+a.width+b.width+2*gap,pad],
    [d,pad,pad+row],[d,pad+d.width+gap,pad+row]];
  const paths=[], guides=[], labels=[];
  for(const [part,x,y] of places) {
    paths.push(translate(part.path,x,y));
    if(part.guide) guides.push(translate(part.guide,x,y));
    labels.push({x:round(x+part.width/2),y:round(y+part.height*.67),text:part.letter});
  }
  return {kind:'jacket',width:round(Math.max(a.width+b.width+c.width+2*gap,2*d.width+gap)+4),
    canvasHeight:round(row+d.height+4),path:paths.join(' '),guide:guides.join(' '),labels};
}

export function jacketFit(values) {
  const errors=[];
  if(values.pieceWidth<28 || values.garmentHeight<16)
    errors.push('Para coser la chaqueta, usa un contorno de al menos 28 mm y un alto de 16 mm.');
  if(values.sleeveLength<5) errors.push('La manga necesita al menos 5 mm desde la sisa hasta el puño.');
  return errors;
}
