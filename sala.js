const player=$('player'),sound=$('audio'),seek=$('seek'),toggle=$('toggle');
const mediaBase='https://workfulness-meditaciones.manunezdom.workers.dev/meditaciones/';
let activeTrack=null,loadTimer;
const format=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const hasDuration=()=>Number.isFinite(sound.duration)&&sound.duration>0;
function canSeek(){
 return hasDuration()&&sound.seekable.length>0&&sound.seekable.start(0)<.5&&sound.seekable.end(0)>=sound.duration-.5;
}
function setTransport(){
 const available=canSeek();
 seek.disabled=!available;
 $('back').hidden=$('ahead').hidden=!available;
}
function renderTime(){
 const t=sound.currentTime;
 $('clock').textContent=format(t);
 if(hasDuration()){
  $('duration').textContent=format(Math.round(sound.duration));
  seek.max=sound.duration;setTransport();
 }
 seek.value=t;seek.style.setProperty('--at',100*t/Number(seek.max)+'%');
 seek.setAttribute('aria-valuetext',format(t)+' de '+$('duration').textContent);
}
function setPlaying(value){
 player.classList.toggle('playing',value);
 toggle.setAttribute('aria-label',value?'Pausar':'Reproducir');
}
function setStatus(message='',retry=false){
 clearTimeout(loadTimer);
 $('status').textContent=message;
 $('rescue').hidden=!retry;
}
function waitForAudio(){
 setStatus('Cargando audio…');
 loadTimer=setTimeout(()=>{
  if(player.open&&sound.readyState<3)setStatus('La grabación tarda en cargar. Puedes abrirla directamente.',true);
 },12500);
}
function failed(){
 setPlaying(false);setStatus('No se pudo cargar el audio. Pulsa reproducir para reintentar.',true);
 toggle.setAttribute('aria-label','Reintentar reproducción');
}
function play(){
 if(sound.error)sound.load();
 if(sound.readyState<3)waitForAudio();
 const current=activeTrack;
 sound.play().catch(error=>{
  if(!player.open||current!==activeTrack||error.name==='AbortError')return;
  if(error.name==='NotAllowedError'){setPlaying(false);setStatus('Pulsa reproducir para comenzar.');return}
  failed();
 });
}
function loadSession(card){
 activeTrack=card;
 const track=card.dataset.audio, title=card.querySelector('.name').textContent;
 const duration=card.querySelector('.length').textContent;
 $('scenePhoto').src=card.querySelector('img').src;
 $('tituloSesion').textContent=title;$('duration').textContent=duration;
 $('clock').textContent='0:00';
 $('deck').hidden=false;$('reflection').hidden=true;
 player.classList.remove('finished');setPlaying(false);
 seek.disabled=true;$('back').hidden=$('ahead').hidden=true;seek.value=0;seek.max=duration.split(':').reduce((v,d)=>v*60+Number(d),0);
 seek.style.setProperty('--at','0%');
 const url=mediaBase+track+'.mp4';
 $('original').href=url;
 sound.src=url;
 player.showModal();player.scrollTop=0;
 play();
}
document.querySelectorAll('.session').forEach(card=>card.addEventListener('click',()=>loadSession(card)));
sound.addEventListener('loadedmetadata',renderTime);
sound.addEventListener('timeupdate',renderTime);
sound.addEventListener('play',()=>setPlaying(true));
sound.addEventListener('playing',()=>{setPlaying(true);setStatus()});
sound.addEventListener('pause',()=>{setPlaying(false);if(!sound.error)setStatus()});
sound.addEventListener('waiting',()=>{if(!sound.paused)waitForAudio()});
sound.addEventListener('error',()=>{if(player.open&&activeTrack)failed()});
sound.addEventListener('ended',()=>{
 if(!player.open)return;
 setPlaying(false);setStatus();
 $('deck').hidden=true;$('reflection').hidden=false;
 player.classList.add('finished');
 $('question').focus({preventScroll:true});player.scrollTop=0;
});
function jump(value){if(canSeek())sound.currentTime=Math.max(0,Math.min(value,sound.duration));renderTime()}
seek.oninput=()=>jump(+seek.value);
seek.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(sound.currentTime+(e.key==='ArrowRight'?5:-5))}};
$('back').onclick=()=>jump(sound.currentTime-10);
$('ahead').onclick=()=>jump(sound.currentTime+10);
toggle.onclick=()=>sound.paused?play():sound.pause();
$('replay').onclick=()=>{
 player.classList.remove('finished');$('deck').hidden=false;$('reflection').hidden=true;
 sound.load();play();toggle.focus({preventScroll:true});
};
$('exit').onclick=$('return').onclick=()=>player.close();
player.addEventListener('close',()=>{
 sound.pause();activeTrack=null;sound.removeAttribute('src');sound.load();
 setPlaying(false);setStatus();player.classList.remove('finished');
});
window.addEventListener('pagehide',()=>sound.pause());
