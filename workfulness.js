document.querySelectorAll('dialog').forEach(dialog=>{
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()})
});
let photo=0;
const photos=[['monje','Práctica contemplativa en Plum Village, Francia'],['sangha','Práctica en comunidad en Plum Village'],['certificado','Certificado de los Cinco Entrenamientos de Mindfulness de Christian Núñez']];
function gallery(step){
 photo=(photo+step+photos.length)%photos.length;
 $('foto').src=photos[photo][0]+'.jpg';$('foto').alt=photos[photo][1];$('pie').textContent=photos[photo][1];
}
$('galeria').onclick=()=>{photo=0;gallery(0);$('fotos').showModal()};
$('fotoAnt').onclick=()=>gallery(-1);$('fotoSig').onclick=()=>gallery(1);
$('fotos').onkeydown=e=>{if(e.key==='ArrowRight')gallery(1);if(e.key==='ArrowLeft')gallery(-1)};
swipe($('fotos'),gallery);

// La pista vuelve al mismo punto visual al completar una vuelta.
(()=>{
 const section=$('opiniones'),track=$('voices'),windowEl=track.parentElement;
 const cards=[...track.children],count=cards.length;
 if(count<2)return;
 const mobile=matchMedia('(max-width:820px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const hold=$('voicePause'),picks=$('voiceSelect');
 let paused=reduced.matches,visible=false,over=false,focus=false,touch=false;
 let pos=0,width=0,active=-1,frame=0,last=0,elapsed=0,tween=null;
 const mod=n=>((n%count)+count)%count;
 const buttons=cards.map((card,index)=>{
  const b=document.createElement('button');b.type='button';
  b.setAttribute('aria-label','Ver testimonio de '+card.querySelector('strong').textContent);
  b.onclick=()=>visit(index);
  picks.append(b);
  return b;
 });
 // Una copia a cada lado permite avanzar en ambas direcciones sin saltos.
 for(const side of ['before','after']){
  const copy=document.createDocumentFragment();
  cards.forEach(card=>{
   const c=card.cloneNode(true);
   c.setAttribute('aria-hidden','true');copy.append(c)
  });
  if(side==='before')track.prepend(copy);else track.append(copy);
 }
 function paint(){
  track.style.transform='translate3d('+(-(count+mod(pos))*width)+'px,0,0)';
  const index=mod(Math.round(pos));
  if(active!==index){
   active=index;
   buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===active)))
  }
 }
 function measure(){
  width=cards[0].getBoundingClientRect().width;
  if(mobile.matches){pos=Math.round(pos);tween=null;elapsed=0}
  paint();
 }
 function auto(){return !paused&&!over&&!focus&&!touch}
 function run(){
  if(visible&&!document.hidden&&(tween||auto())){
   if(!frame)frame=requestAnimationFrame(tick)
  }else{
   cancelAnimationFrame(frame);frame=0;last=0
  }
 }
 function tick(now){
  frame=0;
  const dt=last?Math.min(65,now-last):0;last=now;
  if(tween){
   tween.time+=dt;
   const t=Math.min(1,tween.time/tween.ms);
   pos=tween.from+(tween.to-tween.from)*(1-Math.pow(1-t,3));
   if(t===1){pos=mod(tween.to);tween=null;elapsed=0}
   paint()
  }else if(auto()&&width){
   if(mobile.matches){
    elapsed+=dt;
    if(elapsed>=9500)move(pos+1,950);
   }else{
    pos=mod(pos+dt/23500);paint()
   }
  }
  run()
 }
 function move(to,ms){
  if(reduced.matches){tween=null;pos=mod(to);elapsed=0;paint()}
  else tween={from:pos,to,time:0,ms};
  run()
 }
 function pause(value){
  paused=value;
  const label=value?'Reanudar testimonios':'Pausar testimonios';
  hold.setAttribute('aria-label',label);hold.title=label;
  hold.classList.toggle('stopped',value);run()
 }
 function visit(index){
  pause(true);
  let delta=mod(index-pos);if(delta>count/2)delta-=count;
  move(pos+delta,620)
 }
 hold.onclick=()=>{
  if(paused){focus=false;elapsed=0}
  pause(!paused)
 };
 section.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();
   const next=mod(active+(e.key==='ArrowRight'?1:-1));
   visit(next);buttons[next].focus({preventScroll:true})
  }
 });
 section.addEventListener('focusin',e=>{focus=e.target.matches(':focus-visible');run()});
 section.addEventListener('focusout',()=>{focus=false;run()});
 windowEl.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!over){over=true;run()}});
 windowEl.addEventListener('pointerleave',()=>{over=false;run()});
 windowEl.addEventListener('touchstart',()=>{touch=true;run()},{passive:true});
 for(const name of ['touchend','touchcancel'])windowEl.addEventListener(name,()=>{touch=false;run()},{passive:true});
 swipe(windowEl,step=>visit(active+step));
 reduced.addEventListener('change',()=>{tween=null;pos=Math.round(pos);paint();pause(reduced.matches)});
 document.addEventListener('visibilitychange',run);
 $('voiceControls').hidden=false;section.classList.add('ready');measure();pause(paused);
 new ResizeObserver(measure).observe(track);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(windowEl);
})();

// Mantén el acceso desde enlaces publicados con el nombre anterior de la sección.
function abrirModeloAnterior(){if(["#ail","#wf-principio-ail"].includes(location.hash))document.getElementById("modelo").scrollIntoView()}
addEventListener("hashchange",abrirModeloAnterior);abrirModeloAnterior();
