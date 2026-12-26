// Transport a low-resolution pigment field through a slowly changing current.
document.querySelectorAll('canvas').forEach((canvas,index)=>{
  const ctx=canvas.getContext('2d');
  let w,h,field,next,pixels,active=false,last=0,frame,tick=0,previous;
  const swirls=[];
  function drop(x,y,r,strength){
    for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(h-1,y+r);j++){
      for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(w-1,x+r);i++){
        const q=((x-i)**2+(y-j)**2)/(r*r);
        if(q<1)field[j*w+i]=Math.max(field[j*w+i],strength*(1-q)**2);
      }
    }
  }
  function seed(){
    w=canvas.width=Math.min(490,Math.round(canvas.clientWidth*.48));
    h=canvas.height=Math.min(480,Math.round(w*canvas.clientHeight/canvas.clientWidth));
    field=new Float32Array(w*h);
    next=field.slice();
    pixels=ctx.createImageData(w,h);
    const unit=Math.min(w,h);
    for(let i=0;i<500;i++){
      const t=i/500, a=t*Math.PI*2;
      drop(w*(.12+.42*t+.06*Math.sin(a)),h*(.12+.135*Math.sin(a)+.09*Math.cos(1.5*a)),unit*(.013+.07*Math.sin(1.6*a)**4),.08+1.38*Math.sin(1.5*a)**6);
      drop(w*(.24+.56*t),h*(.74-.12*Math.sin(a*.69)+.042*Math.sin(2*a)),unit*(.018+.045*Math.cos(1.6*a)**6),.13+.65*Math.sin(1.65*a)**4);
      drop(w*(.68+.19*t+.04*Math.sin(a)),h*(.13+.35*t),unit*(.012+.054*t),.04+1.5*t**5);
    }
    tick=index*180;
    for(let i=0;i<26;i++)step();
    paint();
  }
  function step(){
    tick++;
    const time=tick*.012;
    if(tick%115===0) drop(w*(.1+.8*Math.random()),h*(.12+.76*Math.random()),Math.min(w,h)*.072,1.8);
    const flow=new Float32Array(w);
    for(let x=0;x<w;x++)flow[x]=.42*Math.sin(x*.044-time)+.35*Math.cos(x*.075+time*.63);
    for(let y=1;y<h-1;y++){
      const drift=.57*Math.sin(y*.055+time)+.38*Math.cos(y*.113-time*.82);
      for(let x=1;x<w-1;x++){
        let u=x+drift,v=y+flow[x];
        for(let k=0;k<swirls.length;k++){
          const s=swirls[k],dx=x-s.x,dy=y-s.y;
          const f=s.force/(1+(dx*dx+dy*dy)*.003);
          u+=dy*f;v-=dx*f;
        }
        if(u<0||v<0||u>=w-1||v>=h-1){next[y*w+x]=0;continue}
        const a=u|0,b=v|0,fx=u-a,fy=v-b,p=b*w+a;
        next[y*w+x]=((field[p]*(1-fx)+field[p+1]*fx)*(1-fy)+(field[p+w]*(1-fx)+field[p+w+1]*fx)*fy)*.993;
      }
    }
    swirls.forEach(s=>s.force*=.925);
    if(swirls.length&&Math.abs(swirls[0].force)<.003)swirls.shift();
    [field,next]=[next,field];
  }
  function paint(){
    const data=pixels.data;
    for(let i=0;i<field.length;i++){
      const ink=field[i],p=i*4;
      data[p]=14;data[p+1]=15;data[p+2]=34+Math.max(0,50-ink*60);data[p+3]=ink*305;
    }
    ctx.putImageData(pixels,0,0);
  }
  function animate(now){
    if(!active||still())return;
    if(now-last>32){step();paint();last=now}
    frame=requestAnimationFrame(animate);
  }
  function run(){cancelAnimationFrame(frame);animate(performance.now())}
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;run()}).observe(canvas);
  new ResizeObserver(seed).observe(canvas);
  document.addEventListener('motionchange',run);
  function stir(e){
    if(still()||!field||e.target.closest('a,button'))return;
    const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height;
    const click=e.type==='pointerdown';
    if(!click&&previous&&Math.hypot(x-previous.x,y-previous.y)<5)return;
    swirls.push({x,y,force:click?.32:(previous&&x<previous.x?-.12:.12)});
    if(swirls.length>5)swirls.shift();
    drop(x,y,Math.min(w,h)*(click?.115:.033),click?2.5:.38);
    previous={x,y};
  }
  canvas.parentElement.addEventListener('pointermove',stir);
  canvas.parentElement.addEventListener('pointerdown',stir);
});
