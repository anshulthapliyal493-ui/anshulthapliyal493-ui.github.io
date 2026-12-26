// Advect pigment through a moving current. Pointer impulses affect only nearby cells.
document.querySelectorAll('canvas').forEach((canvas,index)=>{
  const ctx=canvas.getContext('2d');
  const surface=canvas.parentElement;
  let w,h,unit,field,next,vx,vy,flow,pixels,active=false,frame,last=0;
  let time=index*3,untilDrop=2,previous,pending,resize=true;
  function impulse(x,y,r,ink,pushX=0,pushY=0,spin=0){
    const reach=pushX||pushY||spin?r*2.7:r;
    const xmin=Math.max(1,Math.floor(x-reach)), xmax=Math.min(w-2,x+reach);
    const ymin=Math.max(1,Math.floor(y-reach)), ymax=Math.min(h-2,y+reach);
    const inv=1/(r*r),outer=1/(reach*reach);
    for(let j=ymin;j<=ymax;j++){
      const dy=j-y;
      for(let i=xmin,p=j*w+i;i<=xmax;i++,p++){
        const dx=i-x,d=dx*dx+dy*dy,q=1-d*inv;
        if(q>0)field[p]=Math.max(field[p],ink*q*q);
        const f=1-d*outer;
        if(f>0){
          vx[p]+=(pushX-dy*spin)*f*f;
          vy[p]+=(pushY+dx*spin)*f*f;
        }
      }
    }
  }
  function size(){
    resize=false;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    // Bound the upload and simulation cost independently of display pixel density.
    const scale=Math.min(.36,Math.sqrt(42000/(width*height)));
    const cols=Math.round(width*scale),rows=Math.round(height*scale);
    if(cols===w&&rows===h)return;
    canvas.width=w=cols;
    canvas.height=h=rows;
    unit=Math.min(w,h);
    field=new Float32Array(w*h);
    next=new Float32Array(w*h);
    vx=new Float32Array(w*h);
    vy=new Float32Array(w*h);
    flow=new Float32Array(w);
    pixels=ctx.createImageData(w,h);
    previous=pending=null;
    for(let i=0;i<=160;i++){
      const t=i/160,a=t*Math.PI*2;
      impulse(w*(.12+.42*t+.06*Math.sin(a)),h*(.15+.13*Math.sin(a)+.06*Math.cos(1.5*a)),unit*(.018+.067*Math.sin(1.6*a)**4),.12+1.35*Math.sin(1.5*a)**6);
      impulse(w*(.27+.51*t),h*(.74-.12*Math.sin(a*.69)+.042*Math.sin(2*a)),unit*(.018+.043*Math.cos(1.6*a)**6),.18+.65*Math.sin(1.65*a)**4);
      impulse(w*(.68+.16*t+.04*Math.sin(a)),h*(.13+.35*t),unit*(.012+.054*t),.06+1.45*t**5);
    }
    // Keep constant color channels out of the animation loop.
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i]=14;
      pixels.data[i+1]=15;
    }
    step(0);
  }
  // Two counter-rotating eddies draw a drop out into a tapered plume.
  function plume(x,y,r,angle){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    impulse(x,y,r,2.1,.68*dx,.68*dy);
    for(const sign of [-1,1]){
      impulse(x-sign*r*dy*.7,y+sign*r*dx*.7,r*.86,0,0,0,sign*.17);
    }
  }
  function stir(e){
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height;
    if(e.type==='pointerdown'){
      plume(x,y,unit*.082,time*4);
    }else if(previous&&e.timeStamp-previous.t<110){
      const dx=x-previous.x,dy=y-previous.y;
      const distance=Math.hypot(dx,dy);
      const r=unit*.042,steps=Math.min(20,Math.ceil(distance/(r*.56)));
      const gain=.48/Math.max(distance,3);
      for(let j=1;j<=steps;j++){
        const t=j/steps;
        impulse(x-dx*(1-t),y-dy*(1-t),r,.54+.25*t,dx*gain,dy*gain,.012);
      }
    }else impulse(x,y,unit*.042,.54,0,0,.04);
    previous={x,y,t:e.timeStamp};
  }
  function step(dt){
    const speed=dt*28,fade=Math.exp(-dt*.23),drag=Math.exp(-dt*3.4);
    time+=dt*.55;
    transport(w,h,field,next,vx,vy,flow,pixels.data,speed,fade,drag,time);
    const swap=next;next=field;field=swap;
    ctx.putImageData(pixels,0,0);
  }
  function transport(w,h,field,next,vx,vy,flow,data,speed,fade,drag,time){
    for(let i=0;i<w;i++)flow[i]=.36*Math.sin(i*.064-time)+.27*Math.cos(i*.113+time*.63);
    // Interpolate, decay and write RGBA in one pass. Bound backward sampling at edges.
    for(let j=1;j<h-1;j++){
      const drift=.46*Math.sin(j*.083+time)+.29*Math.cos(j*.151-time*.82);
      for(let i=1,p=j*w+1;i<w-1;i++,p++){
        const u=Math.max(0,Math.min(w-1.001,i+(drift-vx[p])*speed));
        const v=Math.max(0,Math.min(h-1.001,j+(flow[i]-vy[p])*speed));
        vx[p]*=drag;
        vy[p]*=drag;
        const a=u|0,b=v|0,fx=u-a,fy=v-b,k=b*w+a;
        const top=field[k]+fx*(field[k+1]-field[k]);
        const bottom=field[k+w]+fx*(field[k+w+1]-field[k+w]);
        const ink=next[p]=(top+fy*(bottom-top))*fade;
        const offset=p*4;
        data[offset+2]=30+Math.max(0,44-ink*58);
        data[offset+3]=ink*325;
      }
    }
  }
  function animate(now){
    // Limit passive animation to about 60 Hz. Stirring follows the display.
    if(!pending && now-last<15 && (!previous||now-previous.t>420)){
      frame=requestAnimationFrame(animate);
      return;
    }
    const dt=Math.min(.04,Math.max(0,(now-last)/1000));
    last=now;
    if(pending){stir(pending);pending=null}
    untilDrop-=dt;
    if(untilDrop<=0){
      plume(w*(.12+.76*Math.random()),h*(.14+.72*Math.random()),unit*.068,time*3);
      untilDrop=2.25;
    }
    step(dt);
    frame=requestAnimationFrame(animate);
  }
  function run(){
    cancelAnimationFrame(frame);
    previous=pending=null;
    if(!active||document.hidden)return;
    if(resize)size();
    if(!field||still())return;
    last=performance.now();
    frame=requestAnimationFrame(animate);
  }
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;run()}).observe(canvas);
  new ResizeObserver(()=>{resize=true;run()}).observe(canvas);
  document.addEventListener('motionchange',run);
  document.addEventListener('visibilitychange',run);
  function queue(e){
    if(!active||still()||e.target.closest('a,button'))return;
    if(pending?.type!=='pointerdown')pending=e;
  }
  surface.addEventListener('pointermove',queue,{passive:true});
  surface.addEventListener('pointerdown',queue,{passive:true});
  surface.addEventListener('pointerleave',()=>previous=null);
});
