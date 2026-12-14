import { progress } from '../lib/progress.ts';
document.querySelectorAll<HTMLElement>('[data-life-album]').forEach(album => {
  const stages = [...album.querySelectorAll<HTMLElement>('[data-scratch-stage]')];
  const key = `cuentos:album:${album.dataset.character}:${album.dataset.version}`;
  const discovered = new Set<string>();
  try {
    const saved: unknown = JSON.parse(progress.getItem(key) ?? '[]');
    if (Array.isArray(saved)) saved.forEach(id=>{
      if (typeof id==='string' && stages.some(stage=>stage.dataset.scratchStage===id)) discovered.add(id);
    });
  } catch {}
  function updateReplay() {resetButton.hidden=!discovered.size;}
  stages.forEach(stage => {
    const canvas=stage.querySelector<HTMLCanvasElement>('canvas')!;
    const context=canvas.getContext('2d',{willReadFrequently:true});
    const revealButton=stage.querySelector<HTMLButtonElement>('[data-reveal-stage]')!;
    const id=stage.dataset.scratchStage!;
    let revealed=false;
    let drawing=false;
    let last: {x:number;y:number} | undefined;
    let frame=0;
    let coatingSamples=0;
    function reveal(celebrate=true) {
      if(revealed) return;
      revealed=true; drawing=false;
      stage.classList.add('is-revealed');
      stage.classList.remove('is-scratching');
      revealButton.hidden=true;
      discovered.add(id);
      try {progress.setItem(key,JSON.stringify([...discovered]));} catch {}
      if(celebrate) {
        stage.classList.add('is-celebrating');
        stage.querySelector('[data-scratch-announcement]')!.textContent='¡Etapa descubierta!';
      }
    }
    function paint() {
      if(!context || revealed) return;
      const bounds=canvas.getBoundingClientRect();
      if(!bounds.width || !bounds.height) return;
      const ratio=Math.min(devicePixelRatio || 1,2);
      const width=Math.round(bounds.width*ratio),height=Math.round(bounds.height*ratio);
      if(width===canvas.width && height===canvas.height && stage.hasAttribute('data-scratch-ready')) return;
      const previous=document.createElement('canvas');
      const restore=stage.hasAttribute('data-scratch-ready');
      if(restore) {previous.width=canvas.width;previous.height=canvas.height;previous.getContext('2d')!.drawImage(canvas,0,0);}
      canvas.width=width;canvas.height=height;
      context.globalCompositeOperation='source-over';
      context.save();context.beginPath();context.roundRect(0,0,width,height,Math.min(width,height)*.16);context.clip();
      const gradient=context.createLinearGradient(0,0,width,height);
      gradient.addColorStop(0,'#a9afb8');gradient.addColorStop(.28,'#e4e6e9');gradient.addColorStop(.52,'#b8bdc5');gradient.addColorStop(.75,'#eef0f2');gradient.addColorStop(1,'#a4abb4');
      context.fillStyle=gradient;context.fillRect(0,0,width,height);
      const grain=document.createElement('canvas');grain.width=width;grain.height=height;
      const grainContext=grain.getContext('2d')!;
      const noise=grainContext.createImageData(width,height);
      for(let index=0;index<noise.data.length;index+=4) {
        const tone=Math.floor(Math.random()*255);
        noise.data[index]=tone;noise.data[index+1]=tone;noise.data[index+2]=tone;noise.data[index+3]=32;
      }
      grainContext.putImageData(noise,0,0);context.drawImage(grain,0,0);
      context.textAlign='center';context.textBaseline='middle';context.fillStyle='#50565f';
      context.font=`700 ${Math.round(width*.17)}px Nunito, sans-serif`;
      context.fillText('Rasca',width/2,height*.44);
      context.font=`600 ${Math.round(width*.12)}px Nunito, sans-serif`;
      context.fillText('aquí',width/2,height*.62);
      context.restore();
      const baseline=context.getImageData(0,0,width,height).data;
      coatingSamples=0;for(let index=3;index<baseline.length;index+=64) if(baseline[index]>=50) coatingSamples++;
      if(restore) {context.clearRect(0,0,width,height);context.drawImage(previous,0,0,width,height);}
      stage.dataset.scratchReady='';
    }
    function checkCoverage() {
      frame=0;
      if(!context || revealed) return;
      const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
      let remaining=0;
      for(let index=3;index<pixels.length;index+=64) if(pixels[index]>=50) remaining++;
      if(coatingSamples && 1-remaining/coatingSamples>=.62) reveal();
    }
    function scratch(event: PointerEvent) {
      if(!drawing || revealed || !context) return;
      const bounds=canvas.getBoundingClientRect();
      const point={x:(event.clientX-bounds.left)/bounds.width*canvas.width,y:(event.clientY-bounds.top)/bounds.height*canvas.height};
      context.globalCompositeOperation='destination-out';
      context.lineWidth=Math.max(canvas.width*.065,6*canvas.width/bounds.width);
      context.lineCap='round';context.lineJoin='round';
      context.beginPath();context.moveTo(last?.x ?? point.x,last?.y ?? point.y);context.lineTo(point.x+.01,point.y+.01);context.stroke();
      last=point;
      if(!frame) frame=requestAnimationFrame(checkCoverage);
    }
    canvas.addEventListener('pointerdown',event=>{
      if(revealed || !context) return;
      event.preventDefault();drawing=true;last=undefined;
      stage.classList.add('is-scratching');canvas.setPointerCapture(event.pointerId);scratch(event);
    });
    canvas.addEventListener('pointermove',scratch);
    const stop=()=>{drawing=false;last=undefined;if(!revealed) {checkCoverage();stage.classList.remove('is-scratching');}};
    canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
    revealButton.addEventListener('click',()=>{
      reveal();
      const image=stage.querySelector('img')!;image.tabIndex=-1;image.focus({preventScroll:true});
    });
    if(discovered.has(id) || !context) reveal(false);
    else {paint();new ResizeObserver(paint).observe(canvas);}
  });
});
