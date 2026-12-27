/* Momentum Motion: scroll reveal only, no mouse spotlight. */
(()=>{'use strict';
const css=document.createElement('style');
css.textContent=`@media(prefers-reduced-motion:no-preference){.momentum-scroll-reveal{opacity:0;transform:translateY(28px);transition:opacity .7s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.22,1,.36,1)}.momentum-scroll-reveal.momentum-scroll-visible{opacity:1;transform:translateY(0)}.study-kpis article,.study-entry{transition:transform .2s ease,border-color .2s ease}.study-kpis article:hover{transform:translateY(-3px);border-color:rgba(181,244,107,.35)}}`;
document.head.appendChild(css);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const selector='main .stat,main .panel,main .fin-box,main .goal-card,main .study-kpis article,main .study-entry';
const observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('momentum-scroll-visible');observer.unobserve(e.target)}},{threshold:.08,rootMargin:'0px 0px -24px 0px'}):null;
function scan(root=document){for(const el of [ ...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)]){if(el.dataset.scrollAnimated)return;el.dataset.scrollAnimated='1';if(observer){el.classList.add('momentum-scroll-reveal');observer.observe(el)}}}
function init(){scan();if('MutationObserver'in window)new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1)scan(node)}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();