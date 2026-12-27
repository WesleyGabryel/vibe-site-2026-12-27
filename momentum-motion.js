/* Momentum Motion — visual polish only. No data, auth or storage changes. */
(()=>{'use strict';
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const style=document.createElement('style');
style.textContent=`
:root{--motion-ease:cubic-bezier(.22,1,.36,1)}
@media(prefers-reduced-motion:no-preference){
 .momentum-reveal{opacity:0;transform:translateY(24px);transition:opacity .65s var(--motion-ease),transform .65s var(--motion-ease)}
 .momentum-reveal.momentum-visible{opacity:1;transform:translateY(0)}
 button,.sidebar a,.card,.stat-card{transition:transform .22s var(--motion-ease),box-shadow .25s ease,border-color .25s ease,background-color .25s ease}
 button:not(:disabled):active{transform:scale(.97)}
 .momentum-glow{position:relative;isolation:isolate;overflow:hidden;transition:transform .3s var(--motion-ease),box-shadow .3s ease,border-color .3s ease!important}\n .momentum-glow:hover{transform:translateY(-4px);box-shadow:0 14px 40px rgba(0,0,0,.25),0 0 0 1px rgba(181,244,107,.13);border-color:rgba(181,244,107,.35)!important}\n .sidebar a:hover{transform:translateX(4px)}\n .intro h1 em{display:inline-block;animation:momentum-breathe 3.5s ease-in-out infinite}\n @keyframes momentum-breathe{0%,100%{filter:drop-shadow(0 0 0 rgba(181,244,107,0))}50%{filter:drop-shadow(0 0 13px rgba(181,244,107,.5))}}
 .momentum-glow:before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;opacity:0;transition:opacity .3s ease;background:radial-gradient(300px circle at var(--mx,50%) var(--my,50%),rgba(181,244,107,.085),transparent 75%)}
 .momentum-glow:hover:before{opacity:1}
 .momentum-ripple{position:absolute;pointer-events:none;border-radius:50%;background:rgba(181,244,107,.22);transform:translate(-50%,-50%) scale(0);animation:momentum-ripple .6s ease-out forwards}
 @keyframes momentum-ripple{to{opacity:0;transform:translate(-50%,-50%) scale(5)}}
}
`;
document.head.appendChild(style);
const targets='main .stat,main .panel,main .fin-box,main .goal-card,main .fin-summary,main .intro,main .top,main .today-pill';
let observer;
if('IntersectionObserver'in window){
 observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('momentum-visible');observer.unobserve(e.target)}}},{threshold:.06,rootMargin:'0px 0px -20px 0px'});
}
function enhance(root=document){
 if(reduce.matches)return;
 const nodes=[...(root.matches?.(targets)?[root]:[]),...root.querySelectorAll(targets)];
 for(const el of nodes){
  if(el.dataset.momentumMotion)return;
  el.dataset.momentumMotion='1';
  if(observer){el.classList.add('momentum-reveal');observer.observe(el)}
 }
 for(const el of root.querySelectorAll('main .stat,main .panel,main .fin-box,main .goal-card,main .today-pill')){
  if(!el.classList.contains('momentum-glow'))el.classList.add('momentum-glow');
 }
}
function init(){
 enhance();
 document.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType==='touch')return;
  const el=e.target.closest('.momentum-glow');
  if(!el)return;
  const r=el.getBoundingClientRect();
  el.style.setProperty('--mx',(e.clientX-r.left)+'px');
  el.style.setProperty('--my',(e.clientY-r.top)+'px');
 },{passive:true});
 document.addEventListener('click',e=>{
  if(reduce.matches)return;
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const rect=btn.getBoundingClientRect();
  const dot=document.createElement('span');
  dot.className='momentum-ripple';
  dot.style.left=(e.clientX?e.clientX-rect.left:rect.width/2)+'px';
  dot.style.top=(e.clientY?e.clientY-rect.top:rect.height/2)+'px';
  dot.style.width=dot.style.height='40px';
  const position=getComputedStyle(btn).position;
  if(position==='static')btn.style.position='relative';
  btn.style.overflow='hidden';
  btn.appendChild(dot);
  dot.addEventListener('animationend',()=>dot.remove(),{once:true});
 },{passive:true});
 if('MutationObserver'in window){
  const mo=new MutationObserver(records=>{
   for(const rec of records)for(const node of rec.addedNodes)if(node.nodeType===1)enhance(node);
  });
  mo.observe(document.body,{subtree:true,childList:true});
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();