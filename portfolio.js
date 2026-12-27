const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const projects = Array.from(document.querySelectorAll('.entries article'));
const still = () => root.classList.contains('still');
const words = $('#intro p').innerText.split(' ').map(word => {
  const span=document.createElement('span');
  span.textContent=word+' ';
  return span;
});
$('#intro p').replaceChildren(...words);
$('.ticker').append($('.ticker div').cloneNode(true));
$('.ticker div:last-child').ariaHidden='true';
const fold=$('#fold'), dock=$('#dock'), menu=$('#dock button');
fold.innerHTML=$('header nav').innerHTML;
function expand(open){
  dock.classList.toggle('open',open);
  fold.inert=!open;
  menu.setAttribute('aria-expanded',open);
  menu.innerHTML=(open?'Close':'Menu')+' <i></i>';
}
menu.onclick=()=>expand(fold.inert);
document.addEventListener('click',event=>{if(!menu.contains(event.target))expand(false)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!fold.inert){expand(false);menu.focus()}});
$('#theme').onclick=()=>$('#theme').setAttribute('aria-checked',root.classList.toggle('dark'));
const hint=$('#hint');
function motion(on){
  root.classList.toggle('still',!on);
  $('#motion').setAttribute('aria-checked',on);
  hint.textContent=on?(matchMedia('(pointer:coarse)').matches?'Tap to drop ink.':'Move to stir the ink. Click to drop more.'):'Motion paused';
  document.dispatchEvent(new Event('motionchange'));
  update();
}
$('#motion').onclick=()=>motion(still());
const headings=[['Project','Manager'],['AI & Digital','Transformation']];
const title=$('h1'), lines=[...title.querySelectorAll('[aria-hidden]')];
const contactTitle=$('footer .large');
const contactLines=[...contactTitle.querySelectorAll('span')];
contactTitle.setAttribute('aria-label',contactLines.map(line=>line.textContent).join(' '));
for(const line of contactLines){
  line.setAttribute('aria-hidden','true');
  line.replaceChildren(...Array.from(line.textContent,c=>{
    const letter=document.createElement('i');
    letter.textContent=c;
    return letter;
  }));
}
let role=0, centers, activeHeading, lifted=[], settle;
function focusLetters(event){
  const next=[];
  const hero=scrollY<innerHeight*.65;
  const heading=hero?title:contactTitle;
  if(event && !still() && (hero?!title.classList.contains('rolling'):event.target.closest('footer'))){
    const bounds=heading.getBoundingClientRect();
    if(activeHeading!==heading){centers=null;activeHeading=heading}
    // Cache resting coordinates so the lift itself never changes the hit test.
    centers??=(hero?lines:contactLines).flatMap(line=>[...line.children].map(letter=>{
      const box=letter.getBoundingClientRect();
      return {letter,x:box.left+box.width/2-bounds.left,y:box.top+box.height/2-bounds.top,h:box.height};
    }));
    for(const {letter,x,y,h} of centers){
      const dx=(event.clientX-bounds.left-x)/h, dy=(event.clientY-bounds.top-y)/h;
      const lift=(event.type==='pointerdown'?.23:.16)*h*Math.exp(-dx*dx*.85)*Math.min(1,Math.max(0,(.62-Math.abs(dy))*4));
      if(lift>.2){
        letter.style.translate='0 -'+lift.toFixed(2)+'px';
        next.push(letter);
      }
    }
  }
  for(const letter of lifted)if(!next.includes(letter))letter.style.translate='';
  lifted=next;
}
function heading(transition=false){
  focusLetters();
  centers=null;
  title.classList.add('rolling');
  lines.forEach((line,row)=>{
    const outgoing=transition?line.cloneNode(true):null;
    line.innerHTML=[...headings[role][row]].map((c,i)=>'<i style="--delay:'+(row*175+i*42)+'ms">'+c+'</i>').join('');
    line.classList.toggle('digital-line',role===1&&row===0);
    line.classList.toggle('transformation-line',role===1&&row===1);
    if(outgoing){
      outgoing.classList.add('outgoing');
      line.after(outgoing);
    }
  });
  settle=setTimeout(()=>{
    title.querySelectorAll('.outgoing').forEach(line=>line.remove());
    title.classList.remove('rolling');
    focusLetters(cursorEvent);
  },1720);
}
heading();
setInterval(()=>{if(!still()&&scrollY<innerHeight/2&&!document.hidden){role=1-role;heading(true)}},5800);

// Draw each work area as a series of contours in a different projection.
function drawing(id){
  const palette=[['#071437','#3658bb','#c6eaff'],['#300f12','#cb5733','#fff2b6'],['#062825','#118879','#cdfce5'],['#201337','#8158ad','#ffe3ff'],['#061329','#2058bf','#c5faff']][id];
  let markup='<defs><radialGradient id="light" cx=".68" cy=".3" r=".85"><stop stop-color="'+palette[1]+'"/><stop offset="1" stop-color="'+palette[0]+'"/></radialGradient></defs><rect width="720" height="460" fill="url(#light)"/><g stroke="'+palette[2]+'" fill="none" stroke-width="1.15">';
  for(let n=0;n<65;n++){
    const t=n/64, a=t*180;
    if(id===4) {
      const angle=2*Math.PI*t;
      const r=84+42*Math.cos(angle*3);
      markup+='<ellipse cx="'+(360+r*Math.cos(angle))+'" cy="'+(230+r*Math.sin(angle))+'" rx="107" ry="42" transform="rotate('+(2*a)+' '+(360+r*Math.cos(angle))+' '+(230+r*Math.sin(angle))+')"/>';
    }
    if(id===0) markup+='<rect x="-144" y="-144" width="288" height="288" rx="24" transform="translate(360 '+(145+t*170)+') scale(1 .58) rotate('+(23+a*.45)+')"/>';
    if(id===1) markup+='<ellipse cx="360" cy="230" rx="185" ry="70" transform="rotate('+a+' 360 230)"/>';
    if(id===2) markup+='<ellipse rx="175" ry="'+(t*174+1)+'" transform="translate(360 230) rotate(-28)"/>';
    if(id===3) markup+='<path d="M95 '+(290+t*115)+' C260 '+(160+t*300)+' 315 '+(535-t*460)+' 430 '+(195+t*160)+' S570 '+(90+t*150)+' 630 '+(45+t*225)+'"/>';
  }
  // Registration marks and a fine grid frame the abstract illustrations.
  markup += '<defs><pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36"/></pattern></defs><rect width="720" height="460" fill="url(#grid)" stroke="none" opacity=".17"/>';
  markup += '<path d="M25 48V25H48 M672 25H695V48 M25 412V435H48 M672 435H695V412"/>';
  if(id===3){
    markup += '<rect width="720" height="460" fill="#130b2b" opacity=".52" stroke="none"/>';
    markup += '<g fill="white" stroke="none" letter-spacing="0"><text x="58" y="92" font-size="20" font-family="monospace">TEAM MANAGER / IGT SOLUTIONS</text>';
    for(const [x,value,label] of [[58,"+15%","Satisfaction metrics"],[388,"+11%","Retention outcomes"]]){
      markup += '<text x="'+x+'" y="263" font-size="98" font-weight="400">'+value+'</text><text x="'+x+'" y="312" font-size="22" font-family="monospace">'+label+'</text>';
    }
    markup += '</g>';
  }
  return markup+'</g>';
}
let current=-1, pendingProject=-1, projectTimer;
const work=$('#work'), art=$('.art'), modal=$('dialog'), about=$('#about .large');
const travel=()=>work.offsetHeight-$('#work .pin').offsetHeight;
const tabs=projects.map((entry,i)=>{
  const name=entry.dataset.tab;
  const button=document.createElement('button');
  button.innerHTML='<span>0'+(i+1)+'</span>　'+name;
  button.setAttribute('aria-label',name);
  button.onclick=()=>{
    if(travel()>0) window.scrollTo({top:work.offsetTop+travel()*(i+.4)/projects.length,behavior:'instant'});
    show(i);
  };
  $('#index').append(button);
  return button;
});
// Paint one reusable soft-edged stamp. Only its size changes during a reveal.
function prepareWash(){
  const stamp=document.createElement('canvas');
  stamp.width=320;
  stamp.height=208;
  const ctx=stamp.getContext('2d'), pixels=ctx.createImageData(320,208);
  const {sin,cos,hypot}=Math;
  for(let j=0;j<208;j++)for(let i=0;i<320;i++){
    const x=i/160-1,y=j/104-1;
    const u=x+.08*sin(9*y+sin(11*x)),v=y+.09*cos(10*x+sin(13*y));
    const r=hypot(u,v)+.045*cos(28*u+3*sin(19*v))+.022*sin(62*v+3*cos(35*u));
    pixels.data[(j*320+i)*4+3]=255*(.78-r)/.27;
  }
  ctx.putImageData(pixels,0,0);
  art.style.setProperty('--wash','url('+stamp.toDataURL()+')');
}
for(const entry of projects){
  const heading=entry.querySelector('h3');
  heading.replaceChildren(...heading.textContent.split(' ').flatMap((word,i)=>{
    const span=document.createElement('span');
    span.textContent=word;
    return i?[' ',span]:[span];
  }));
}
let effects=[],previous,entered=false;
function clearSwitch(){
  effects.forEach(effect=>effect.cancel());
  effects=[];
  previous?.remove();
  previous=null;
  art.querySelectorAll('.plume').forEach(el=>el.remove());
  $('.departing')?.remove();
  art.classList.remove('bloom');
}
function reveal(i,old,direction=1){
  if(!art.style.getPropertyValue('--wash'))prepareWash();
  const animate=(el,frames,duration,delay=0,easing='cubic-bezier(.22,.65,.25,1)')=>{
    const effect=el.animate(frames,{duration,delay,fill:'backwards',easing});
    effects.push(effect);
    return effect;
  };
  if(old){
    previous=old;
    art.prepend(old);
    animate(old,[{opacity:1,scale:1},{opacity:.86,scale:.99,offset:.45},{opacity:0,scale:.955}],620,0,'ease-in-out').onfinish=()=>old.remove();
  }
  // Two currents run ahead of the picture, then drift past its edges independently.
  for(const side of [1,-1]){
    const ink=document.createElement('span');
    ink.className='plume';
    ink.ariaHidden='true';
    art.prepend(ink);
    const spin=side*direction;
    animate(ink,[
      {transform:'scale(.12)',opacity:0},
      {transform:'rotate('+spin*9+'deg) scale(.96)',opacity:.85,offset:.32},
      {transform:'translate('+spin*6+'%,3%) rotate('+spin*15+'deg) scale(1.17)',opacity:.44,offset:.55},
      {transform:'translate('+spin*9+'%,5%) rotate('+spin*21+'deg) scale(1.32)',opacity:0}
    ],1080,side===1?0:85,'linear').onfinish=()=>ink.remove();
  }
  art.classList.add('bloom');
  const picture=animate(card,[
    {maskSize:'2% 2%',scale:'.91',rotate:'y '+(-direction*11)+'deg'},
    {maskSize:'122% 124%',scale:'.96',rotate:'y '+(-direction*6)+'deg',offset:.31},
    {maskSize:'230% 240%',scale:'.994',rotate:'y '+(-direction*1.5)+'deg',offset:.63},
    {maskSize:'420% 420%',scale:'1',rotate:'y 0deg'}
  ],940,35,'cubic-bezier(.25,.42,.35,1)');
  picture.onfinish=()=>{if(effects.includes(picture))art.classList.remove('bloom')};
  const entry=projects[i];
  const parts=[...entry.querySelectorAll('h3 span, small, p:first-of-type'),$('.more')];
  parts.forEach((el,n)=>{
    animate(el,[{opacity:0,filter:'blur(9px)',transform:'translateY('+direction*14+'px)'},
      {opacity:1,filter:'blur(0)',transform:'none'}],540,170+n*58);
  });
}
function show(i){
  clearTimeout(projectTimer);
  pendingProject=-1;
  if(i===current)return;
  clearSwitch();
  const switching=entered&&!still();
  const direction=i>current?1:-1;
  let old;
  if(switching){
    old=card.cloneNode(true);
    old.classList.add('previous');
    old.innerHTML=old.innerHTML.replace(/(id="|url\(#)(light|grid)/g,'$1old-$2');
    const text=projects[current].cloneNode(true);
    text.classList.add('departing');
    text.inert=true;
    text.setAttribute('aria-hidden','true');
    $('.entries').append(text);
    const fade=text.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(8px)',transform:'translateY('+(-direction*10)+'px)'}],240);
    fade.onfinish=fade.oncancel=()=>text.remove();
    effects.push(fade);
  }
  current=i;
  projects.forEach((entry,j)=>entry.hidden=i!==j);
  $('#count').textContent='0'+(i+1)+' / 0'+projects.length;
  art.setAttribute('aria-label',i===4?'Team Manager at IGT Solutions. Satisfaction metrics improved by 15% and retention outcomes increased by 11%. View details':'View work details');
  card.innerHTML=drawing([4,2,1,0,3][i]);
  tabs.forEach((b,j)=>b.setAttribute('aria-current',i===j));
  if(switching)reveal(i,old,direction);
}
// Skip passing frames during a fast fling. Keep direct tab clicks immediate.
function scrollProject(i){
  if(current<0||!entered||still())return show(i);
  if(i===pendingProject)return;
  clearTimeout(projectTimer);
  pendingProject=i;
  if(i!==current)projectTimer=setTimeout(()=>show(i),85);
}
art.onclick=$('.more').onclick=()=>{
  const entry=projects[current];
  $('#title').textContent=entry.querySelector('h3').textContent;
  $('dialog small').textContent=entry.querySelector('small').textContent;
  $('dialog div').replaceChildren(...Array.from(entry.querySelectorAll('p'),p=>p.cloneNode(true)));
  modal.showModal();
};
modal.onclick=e=>{if(e.target===modal)modal.close()};
// Ease from the current orientation instead of restarting a CSS transition on each event.
const card=$('.art svg'),pointer=$('#pointer'),intro=$('#intro');
let tiltFrame,tiltTime=0,aim,x=0,y=0;
function tilt(now){
  const dt=tiltTime?Math.min(50,now-tiltTime):16;
  tiltTime=now;
  let pitch=0,yaw=0;
  if(aim){
    const r=art.getBoundingClientRect();
    pitch=(.5-(aim.y-r.top)/r.height)*9;
    yaw=((aim.x-r.left)/r.width-.5)*12;
  }
  const mix=1-Math.exp(-dt/(aim?62:115));
  x+=(pitch-x)*mix;
  y+=(yaw-y)*mix;
  const moving=Math.abs(pitch-x)+Math.abs(yaw-y)>.015;
  if(!moving){x=pitch;y=yaw;tiltTime=0}
  card.style.transform=x||y?'rotateX('+x+'deg) rotateY('+y+'deg)':'';
  tiltFrame=moving?requestAnimationFrame(tilt):0;
}
function pointAt(target){
  aim=target;
  if(!tiltFrame&&!still())tiltFrame=requestAnimationFrame(tilt);
}
art.onpointermove=e=>{
  if(!still()&&e.pointerType!=='touch')pointAt({x:e.clientX,y:e.clientY});
};
art.onpointerleave=()=>pointAt(null);
document.addEventListener('motionchange',()=>{
  if(!still())return;
  document.querySelectorAll('.outgoing').forEach(line=>line.remove());
  cancelAnimationFrame(tiltFrame);
  tiltFrame=tiltTime=x=y=0;
  aim=null;
  card.style.transform='';
  pointer.hidden=true;
  clearTimeout(settle);
  title.classList.remove('rolling');
  focusLetters();
  clearSwitch();
});

// Measure before writing styles and leave the introduction alone outside its range.
let progress=-1;
function update(){
  const offset=scrollY;
  const away=offset>innerHeight*.62 && $('#contact').getBoundingClientRect().top>90;
  const length=intro.offsetHeight-$('.pin').offsetHeight;
  const p=length?Math.min(1,Math.max(0,(offset-intro.offsetTop)/length)):1;
  const distance=travel(),start=work.offsetTop;
  const rect=about.getBoundingClientRect();
  const approach=still()?0:Math.max(0,Math.min(1,(rect.top+Math.min(rect.height*.5,innerHeight*.29)-innerHeight*.56)/(innerHeight*.55)));
  about.parentElement.style.setProperty('--approach',approach*approach);
  if(lifted.length)focusLetters();
  root.classList.toggle('away',away);
  if(progress!==p){
    progress=p;
    intro.style.setProperty('--progress',p*100+'%');
    words.forEach((w,i)=>w.style.opacity=Math.min(1,Math.max(.15,p*2.1-i/words.length)));
  }
  const position=distance>0?(offset-start)*projects.length/distance:0;
  const target=distance>0?Math.max(0,Math.min(projects.length-1,Math.floor(position))):Math.max(0,current);
  scrollProject(target);
  if(!entered && offset>start-innerHeight*.55){
    entered=true;
    if(!still() && position<1)reveal(current);
  }
  if(distance>0 && !still()){
    tabs[target].style.setProperty('--fill',Math.max(.04,Math.min(1,position-target)));
  }else tabs[current].style.removeProperty('--fill');
}
addEventListener('scroll',update,{passive:true});
addEventListener('resize',()=>{centers=null;update()});
root.classList.add('interactive');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
motion(!reduced.matches);
reduced.addEventListener('change',e=>motion(!e.matches));

let cursorFrame,cursorEvent,release;
document.addEventListener('pointerdown',e=>{
  clearTimeout(release);
  if(!modal.open && e.target.closest('.paper'))focusLetters(e);
},{passive:true});
for(const type of ['pointerup','pointercancel']){
  document.addEventListener(type,e=>{
    release=setTimeout(()=>focusLetters(e.pointerType==='mouse'?e:null),140);
  },{passive:true});
}
document.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')clearTimeout(release);
  if(still()||modal.open||e.pointerType!=='mouse'){pointer.hidden=true;return}
  cursorEvent=e;
  if(cursorFrame)return;
  cursorFrame=requestAnimationFrame(()=>{
    cursorFrame=0;
    if(!cursorEvent||still()||modal.open)return;
    focusLetters(cursorEvent);
    pointer.style.transform='translate3d('+cursorEvent.clientX+'px,'+cursorEvent.clientY+'px,0)';
    pointer.classList.toggle('over',!!cursorEvent.target.closest('a,button'));
    if(pointer.hidden)pointer.hidden=false;
  });
},{passive:true});
document.documentElement.onpointerleave=()=>{cursorEvent=null;pointer.hidden=true;focusLetters()};
const mark=document.createElementNS('http://www.w3.org/2000/svg','svg');
mark.setAttribute('viewBox','-200 -200 400 400');
mark.setAttribute('aria-hidden','true');
for(let n=0;n<124;n++){
  const ring=document.createElementNS(mark.namespaceURI,'ellipse');
  ring.setAttribute('rx',112+48*Math.sin(n*.15));
  ring.setAttribute('ry',70);
  ring.setAttribute('cx',38);
  ring.setAttribute('transform','rotate('+n*2.9+')');
  ring.setAttribute('fill','none');
  ring.setAttribute('stroke','currentColor');
  mark.append(ring);
}
const stage=$('.portrait-stage'),photo=$('.portrait'),revealPhoto=$('.reveal-photo');
stage.prepend(mark);
function displayPhoto(show){
  stage.classList.toggle('revealed',show);
  photo.setAttribute('aria-hidden',!show);
  revealPhoto.textContent=show?'Replay portrait ↻':'Reveal portrait +';
  if(show&&!still()){
    photo.getAnimations().forEach(effect=>effect.cancel());
    photo.animate([{clipPath:'circle(0% at 50% 44%)',opacity:0,filter:'grayscale(1) blur(7px)'},
      {clipPath:'circle(70% at 50% 44%)',opacity:1,filter:'grayscale(1) blur(0)'}],
      {duration:1050,easing:'cubic-bezier(.2,.65,.3,1)'});
  }
}
displayPhoto(false);
revealPhoto.onclick=()=>displayPhoto(true);
document.addEventListener('motionchange',()=>{
  if(still())photo.getAnimations().forEach(effect=>effect.cancel());
});
const photoObserver=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){
    displayPhoto(true);
    photoObserver.disconnect();
  }
},{threshold:.65});
photoObserver.observe(stage);
document.querySelectorAll('.hire').forEach(link=>{
  link.addEventListener('click',()=>{
    photoObserver.disconnect();
    displayPhoto(false);
    photoObserver.observe(stage);
  });
});

