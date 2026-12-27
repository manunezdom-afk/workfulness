const $=id=>document.getElementById(id);
function swipe(node,go){
 let start=null;
 node.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
 node.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY;if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*1.6)go(x>0?-1:1);start=null},{passive:true});
}

const navLinks=Array.from(document.querySelectorAll('nav a[href^="#"]'));
function scrollState(){
 $('barra').classList.toggle('scrolled',scrollY>36);
 navLinks.forEach(a=>{const rect=$(a.hash.substring(1)).getBoundingClientRect();a.classList.toggle('active',rect.top<=150&&rect.bottom>=150)});
}
addEventListener('scroll',scrollState,{passive:true});scrollState();
function toggleNav(open){
 $('barra').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',open);
 $('menu').setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')
}
$('menu').onclick=()=>toggleNav(!$('barra').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggleNav(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('barra').classList.contains('open')){toggleNav(false);$('menu').focus()}});
