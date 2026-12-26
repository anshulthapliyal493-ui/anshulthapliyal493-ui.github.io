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
const headings=[['Project','Manager'],['AI &','Localization']];
let role=0;
function heading(){
  document.querySelectorAll('h1 span[aria-hidden]').forEach((line,row)=>{
    line.innerHTML=[...headings[role][row]].map((c,i)=>'<i style="--delay:'+i*35+'ms">'+c+'</i>').join('');
    line.style.fontSize=role&&row?'0.68em':'';
  });
}
heading();
setInterval(()=>{if(!still()&&scrollY<innerHeight/2&&!document.hidden){role=1-role;heading()}},5800);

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
let current=-1;
const work=$('#work'), stage=$('.stage'), art=$('.art'), modal=$('dialog');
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
function show(i){
  if(i===current)return;
  current=i;
  projects.forEach((entry,j)=>entry.hidden=i!==j);
  $('#count').textContent='0'+(i+1)+' / 0'+projects.length;
  art.setAttribute('aria-label',i===4?'Team Manager at IGT Solutions. Satisfaction metrics improved by 15% and retention outcomes increased by 11%. View details':'View work details');
  $('.art svg').innerHTML=drawing([4,2,1,0,3][i]);
  tabs.forEach((b,j)=>b.setAttribute('aria-current',i===j));
  if(!still())stage.animate([{opacity:.25,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:490,easing:'ease-out'});
}
art.onclick=$('.more').onclick=()=>{
  const entry=projects[current];
  $('#title').textContent=entry.querySelector('h3').textContent;
  $('dialog small').textContent=entry.querySelector('small').textContent;
  $('dialog div').replaceChildren(...Array.from(entry.querySelectorAll('p'),p=>p.cloneNode(true)));
  modal.showModal();
};
modal.onclick=e=>{if(e.target===modal)modal.close()};
art.onpointermove=e=>{
  if(still())return;
  const rect=art.getBoundingClientRect();
  art.style.setProperty('--x',(0.5-(e.clientY-rect.top)/rect.height)*12+'deg');
  art.style.setProperty('--y',((e.clientX-rect.left)/rect.width-.5)*16+'deg');
};
art.onpointerleave=()=>art.removeAttribute('style');
function update(){
  const away=scrollY>innerHeight*.62 && $('#contact').getBoundingClientRect().top>90;
  root.classList.toggle('away',away);
  const intro=$('#intro'), length=intro.offsetHeight-$('.pin').offsetHeight;
  const p=length?Math.min(1,Math.max(0,(scrollY-intro.offsetTop)/length)):1;
  intro.style.setProperty('--progress',p*100+'%');
  words.forEach((w,i)=>w.style.opacity=Math.min(1,Math.max(.15,p*2.1-i/words.length)));
  if(travel()>0)show(Math.max(0,Math.min(projects.length-1,Math.floor((scrollY-work.offsetTop)*projects.length/travel()))));
  else if(current<0)show(0);
}
addEventListener('scroll',update,{passive:true});
addEventListener('resize',update);
root.classList.add('interactive');
motion(!matchMedia('(prefers-reduced-motion: reduce)').matches);
const pointer=$('#pointer');
pointer.hidden=true;
document.addEventListener('pointermove',e=>{
  pointer.hidden=modal.open||e.pointerType!=='mouse';
  pointer.style.left=e.clientX+'px';
  pointer.style.top=e.clientY+'px';
  pointer.classList.toggle('over',!!e.target.closest('a,button'));
});
document.documentElement.onpointerleave=()=>pointer.hidden=true;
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
$('#about .large').prepend(mark);

