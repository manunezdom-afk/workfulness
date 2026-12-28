const tree=document.querySelector('.tree');
const motionControl=tree.querySelector('.motionControl');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let paused=false;
function updateTree(){
 const active=tree.classList.contains('active')&&!reduceMotion.matches;
 motionControl.hidden=!active;
 tree.classList.toggle('still',paused||document.hidden);
 motionControl.setAttribute('aria-label',paused?'Reanudar animación del árbol':'Pausar animación del árbol');
}
motionControl.addEventListener('click',()=>{paused=!paused;updateTree()});
reduceMotion.addEventListener('change',updateTree);
document.addEventListener('visibilitychange',updateTree);
const treeObserver=new IntersectionObserver(([entry])=>{
 if(entry.intersectionRatio>=.28)tree.classList.add('active');
 if(!entry.isIntersecting&&!paused)tree.classList.remove('active');
 updateTree();
},{threshold:[0,.28]});
treeObserver.observe(tree);
