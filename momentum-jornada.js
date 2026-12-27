(function(){
'use strict';
const DAY_XP=25;
function dayKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
function offsetDay(day,offset){const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+offset);return dayKey(d)}
function streak(h,now=dayKey()){let date=h.days[now]==='win'?now:offsetDay(now,-1);if(h.days[now]==='reset')return 0;let count=0;while(h.days[date]==='win'){count++;date=offsetDay(date,-1)}return count}
function totals(s){return Object.values(s.habits).reduce((a,h)=>{a.xp+=Object.keys(h.earned).length*DAY_XP;a.days+=Object.values(h.days).filter(x=>x==='win').length;return a},{xp:0,days:0})}
function record(h,date,kind){if(h.days[date]===kind)return 0;h.days[date]=kind;if(kind==='win'&&!h.earned[date]){h.earned[date]=true;return DAY_XP}return 0}
const ranks=[{xp:0,name:'Recruta',pose:0},{xp:100,name:'Em evolução',pose:3},{xp:300,name:'Determinado',pose:2},{xp:650,name:'Persistente',pose:4},{xp:1200,name:'Elite',pose:4},{xp:2000,name:'Lenda',pose:4}];
function rank(xp){let idx=ranks.findLastIndex(r=>xp>=r.xp);if(idx<0)idx=0;let cur=ranks[idx],next=ranks[idx+1];if(!next){const extra=Math.floor((xp-cur.xp)/500);idx+=extra;cur={...cur,xp:cur.xp+extra*500};next={xp:cur.xp+500}}return {level:idx+1,name:cur.name,pose:cur.pose,base:cur.xp,next:next.xp}}
let year=new Date().getFullYear();
const targetName='Pornografia';
const isTarget=h=>normalName(h.name)===normalName(targetName);
const currentHabit=()=>Object.values(state.habits).find(h=>isTarget(h)&&!h.archived);
function metrics(h,today){
 const dates=Object.keys(h.days).filter(d=>d>=h.start&&d<=today&&h.days[d]==='win').sort();
 let best=0,run=0,last;
 for(const d of dates){run=last&&offsetDay(last,1)===d?run+1:1;best=Math.max(best,run);last=d}
 return [dates.length,streak(h,today),best]
}
function calendarDates(y,month){
 return Array.from({length:new Date(y,month+1,0).getDate()},(_,i)=>dayKey(new Date(y,month,i+1,12)))
}
function guide(){
 const ua=navigator.userAgent;
 const ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
 const index=ios?2:/Android/i.test(ua)?0:/Chrome|Edg\//.test(ua)?3:1;
 const box=$('free-shield');
 const details=box.querySelectorAll('details');
 details[index].open=true;
 details[index].querySelector('summary').focus({preventScroll:true});
 details[index].scrollIntoView({block:'start'});
}
function checkDate(key,mark){
 const h=currentHabit();
 if(!account||!h||key<h.start||key>dayKey()||h.days[key]===mark)return;
 if(mark==='reset'&&!confirm('Registrar recomeço em '+key.split('-').reverse().join('/')+'? Seu XP será mantido.'))return;
 let xp=0;
 if(commitChange(()=>{xp=record(h,key,mark)})){
   const message=mark==='win'?'Dia confirmado!'+(xp?' +25 XP':''):'Recomeço registrado. Seu progresso continua com você.';
   $('free-msg').textContent=message;react(message,mark==='win'?3:2)
 }
}
function paintCalendar(){
 const h=currentHabit(),today=dayKey(),grid=$('free-grid');grid.replaceChildren();
 if(!h||!$('free-year').open)return;
 year=Math.max(year,Number(h.start.slice(0,4)));
 $('free-label').textContent=year;
 $('free-prev').disabled=year<=Number(h.start.slice(0,4));
 $('free-next').disabled=year>=9999;
 for(let m=0;m<12;m++){
   const month=el('div','free-month'),first=new Date(year,m,1,12);
   month.append(el('strong','',first.toLocaleDateString('pt-BR',{month:'long'})));
   for(const letter of 'DSTQQSS')month.append(el('small','',letter));
   for(let i=0;i<first.getDay();i++)month.append(el('i'));
   for(const key of calendarDates(year,m)){
     const mark=h.days[key],label=key.split('-').reverse().join('/');
     const cell=el('button','',String(Number(key.slice(-2))));
     cell.type='button';cell.disabled=key<h.start||key>today;cell.dataset.mark=mark||'';
     if(key===today)cell.setAttribute('aria-current','date');
     cell.title=label+' · '+(mark==='win'?'Dia confirmado':mark==='reset'?'Recomeço':cell.disabled?'Indisponível':'Sem registro');
     cell.setAttribute('aria-label',cell.title);
     cell.onclick=()=>{
       const dialog=el('dialog','free-dialog');
       dialog.append(el('h3','','Registro de '+label));
       const close=()=>dialog.close();
       const choose=kind=>{close();if(currentHabit()===h)checkDate(key,kind)};
       dialog.append(button('Fiquei sem pornografia','primary',()=>choose('win'),mark==='win'),button('Recomeço','secondary',()=>choose('reset'),mark==='reset'),button('Cancelar','secondary',close));
       dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal()
     };
     month.append(cell)
   }
   grid.append(month)
 }
}
function paintJourney(){
 const h=currentHabit(),today=dayKey();
 $('free-log').hidden=!h;
 $('free-start').textContent=h?'Configurar bloqueio neste aparelho':'Ativar jornada e configurar bloqueio';
 $('free-desc').textContent=(h?'Desde '+h.start.split('-').reverse().join('/')+'. ':'Comece hoje. ')+'Registros locais neste navegador. Configure o filtro em cada aparelho. A jornada não monitora sua navegação.';
 $('free-stats').replaceChildren();
 if(h){
   const values=metrics(h,today);
   ['Dias confirmados','Dias seguidos','Melhor sequência'].forEach((label,i)=>{
     const box=el('div');box.append(el('strong','',values[i]),el('small','',label));$('free-stats').append(box)
   });
   $('free-win').disabled=h.days[today]==='win';$('free-reset').disabled=h.days[today]==='reset';
 }
 paintCalendar()
}
function bindJourney(){
 $('free-start').onclick=()=>{
   if(!currentHabit()){
     $('jr-kind').value=targetName;$('jr-kind').onchange();$('jr-form').requestSubmit();
     if(!currentHabit())return
   }
   $('free-year').open=true;
   $('free-msg').textContent='Jornada ativa. Conclua a configuração do filtro no aparelho.';
   guide()
 };
 $('free-year').ontoggle=paintCalendar;
 $('free-prev').onclick=()=>{year--;paintCalendar()};
 $('free-next').onclick=()=>{year++;paintCalendar()};
 $('free-now').onclick=()=>{year=new Date().getFullYear();paintCalendar();$('free-grid').querySelector('[aria-current]')?.scrollIntoView({block:'center'})};
 $('free-win').onclick=()=>checkDate(dayKey(),'win');
 $('free-reset').onclick=()=>checkDate(dayKey(),'reset');
 $('free-archive').onclick=()=>{const h=currentHabit();if(h&&confirm('Arquivar mantendo histórico e XP?')&&commitChange(()=>h.archived=true))$('free-msg').textContent='Jornada arquivada.'};
}

if(typeof module!=='undefined'&&module.exports){module.exports={metrics,calendarDates,dayKey,offsetDay,streak,totals,record,rank};return}
const $=id=>document.getElementById(id), el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node};
let account=null,state={habits:{}},lastDay=dayKey(),poseTimer,bubbleTimer,supportTimer,lastBubble='',initialized=false;
const normalName=s=>s.trim().normalize('NFKC').toLocaleLowerCase('pt-BR');
const storageKey=()=>account?'momentum-jornada-v1:'+account:null;
function status(t){$('jr-status').textContent=t}
function validState(raw){if(!raw||typeof raw!=='object'||!raw.habits||typeof raw.habits!=='object')return {habits:{}};const habits=Object.create(null);for(const [id,h] of Object.entries(raw.habits)){if(h&&typeof h.name==='string'&&typeof h.start==='string'&&h.days&&h.earned){habits[id]={name:h.name,start:h.start,days:{...h.days},earned:{...h.earned},archived:!!h.archived}}}return {habits}}
function load(id){if(account!==id){year=new Date().getFullYear();$("free-year").open=false;document.querySelectorAll(".free-dialog").forEach(d=>d.close())}account=id||null;state={habits:Object.create(null)};if(account){try{state=validState(JSON.parse(localStorage.getItem(storageKey())||'null'))}catch{status('Não foi possível ler os dados privados neste aparelho.')}}lastDay=dayKey();render()}
function save(){if(!account){status('Entre na sua conta para começar.');return false}try{localStorage.setItem(storageKey(),JSON.stringify(state));return true}catch{status('O navegador não conseguiu salvar a jornada. Confira o armazenamento.');return false}}
function pose(n){const x=(n%3)*50,y=Math.floor(n/3)*50;return x+'% '+y+'%'}
function setPose(n){const button=$('mw-mascot'),sprite=button.querySelector('.mo-pose');sprite.style.backgroundPosition=pose(n);button.classList.remove('mo-react');void button.offsetWidth;button.classList.add('mo-react');clearTimeout(poseTimer);if(n!==0)poseTimer=setTimeout(()=>{sprite.style.backgroundPosition=pose(0);button.classList.remove('mo-react')},4200)}
function react(message,n){lastBubble=message;$('mw-bubble').textContent=message;showBubble(n)}
function showBubble(n){setPose(n);const bubble=$('mw-bubble');bubble.classList.remove('mo-hidden');clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>bubble.classList.add('mo-hidden'),10000)}
function hintPose(t){if(/água|hidrat/i.test(t))return 6;if(/missão cumprida|conclu|vitória|boa!/i.test(t))return 3;if(/estud|questão|leitura/i.test(t))return 5;if(/soneca|rolagem|procrastin/i.test(t))return 1;if(/desafio|missão/i.test(t))return 7;return 8}
function button(label,cls,handler,disabled=false){const b=el('button','jr-btn '+cls,label);b.type='button';b.disabled=disabled;b.onclick=handler;return b}
function commitChange(change){const before=JSON.stringify(state);change();if(!save()){state=validState(JSON.parse(before));render();return false}render();return true}
function render(){paintJourney();$('free-msg').textContent='';const today=dayKey(),summary=totals(state),r=rank(summary.xp);$('jr-xp').textContent=summary.xp+' XP';$('jr-total').textContent=summary.days;$('jr-level').textContent='Nível '+r.level+' · '+r.name;$('mo-rank').textContent='Mô · Nv. '+r.level;$('jr-next').textContent=summary.xp+' / '+r.next+' XP para o próximo nível';$('jr-xp-bar').style.width=Math.max(0,Math.min(100,(summary.xp-r.base)/(r.next-r.base)*100))+'%';$('jr-profile-pose').style.backgroundPosition=pose(r.pose);$('jr-profile-pose').style.filter='drop-shadow(0 0 '+Math.min(15,r.level*2)+'px #8ce94c66)';
const list=$('jr-habits');list.replaceChildren();if(!account){list.append(el('p','jr-muted','Entre para salvar sua jornada.'));return}
const entries=Object.entries(state.habits).filter(([,h])=>!h.archived&&!isTarget(h));
if(!entries.length)list.append(el('p','jr-muted','Escolha outro hábito para acompanhar aqui.'));
for(const [id,h] of entries){
  const card=el('article','jr-habit'),title=el('h3','',h.name),start=el('small','','Início: '+new Date(h.start+'T12:00:00').toLocaleDateString('pt-BR')+' · '+streak(h,today)+' dias seguidos confirmados · '+Object.keys(h.earned).length*DAY_XP+' XP');
  const row=el('div','jr-days');row.setAttribute('aria-label','Registros dos últimos sete dias');
  for(let i=-6;i<=0;i++){const date=offsetDay(today,i),mark=h.days[date],cell=el('span','',mark==='win'?'✓':mark==='reset'?'↺':'·');cell.dataset.state=mark||'none';cell.title=new Date(date+'T12:00:00').toLocaleDateString('pt-BR')+' — '+(mark==='win'?'Meta confirmada':mark==='reset'?'Recomeço':'Sem registro');cell.setAttribute('aria-label',cell.title);row.append(cell)}
  const actions=el('div','jr-actions');
  actions.append(button(h.days[today]==='win'?'✓ Confirmado hoje':'Concluir hoje · +25 XP','primary',()=>{const current=dayKey();let xp=0;if(h.days[current]==='reset'){status('Hoje está marcado como recomeço. Uma nova chance começa amanhã.');return}const beforeLevel=rank(totals(state).xp).level;if(!commitChange(()=>{xp=record(h,current,'win')}))return;const after=rank(totals(state).xp).level;status(xp?'Dia confirmado! +'+xp+' XP.':'Dia já confirmado.');react(after>beforeLevel?'SUBIU DE NÍVEL! O Mô tá orgulhoso de você! 💚':'Aí sim! Você ganhou mais um dia. +'+xp+' XP!',after>beforeLevel?4:3)},h.days[today]==='win'||h.days[today]==='reset'),
  button(h.days[today]==='reset'?'Recomeço registrado':'Registrar recomeço','secondary',()=>{if(!confirm('Registrar um recomeço hoje? Seu XP conquistado será preservado.'))return;if(commitChange(()=>record(h,dayKey(),'reset'))){status('Recomeço registrado. Seu XP continua com você.');react('Respira. Um dia difícil não apaga quem você já se tornou. Vamos de novo!',2)}},h.days[today]==='reset'),
  button('Arquivar','secondary',()=>{if(confirm('Arquivar esta jornada? O XP permanece e você pode retomá-la escolhendo o mesmo hábito.')){if(commitChange(()=>{h.archived=true}))status('Jornada arquivada.')}}));
  card.append(title,start,row,actions);list.append(card)
}
}
function stopSupport(){clearInterval(supportTimer);supportTimer=null;$('jr-support-box').hidden=true}
function init(){if(initialized||!$('jornada'))return;initialized=true;bindJourney();
$('jr-kind').onchange=()=>{const custom=$('jr-kind').value==='Outro hábito';$('jr-custom-wrap').hidden=!custom;$('jr-custom').required=custom};
$('jr-form').onsubmit=e=>{e.preventDefault();if(!account){status('Entre na sua conta primeiro.');return}const name=($('jr-kind').value==='Outro hábito'?$('jr-custom').value:$('jr-kind').value).trim();if(!name||name.length>70)return;const match=Object.entries(state.habits).find(([,h])=>normalName(h.name)===normalName(name));if(match&&!match[1].archived){status('Você já está acompanhando esse hábito.');return}if(commitChange(()=>{if(match)match[1].archived=false;else state.habits[crypto.randomUUID()]={name,start:dayKey(),days:{},earned:{},archived:false}})){if(normalName(name)===normalName(targetName))$('free-year').open=true;e.target.reset();$('jr-kind').onchange();status(match?'Jornada retomada.':'Jornada registrada a partir de hoje.');react('Fechado! Vamos vencer um dia de cada vez. Tamo junto!',8)}};
$('jr-clear').onclick=()=>{if(!account||!confirm('Apagar definitivamente os hábitos, os registros e o XP desta conta neste navegador?'))return;try{localStorage.removeItem(storageKey());state={habits:Object.create(null)};render();status('Dados privados apagados.')}catch{status('Não foi possível apagar os dados.')}};
$('jr-support').onclick=()=>{stopSupport();$('jr-support-box').hidden=false;let remaining=60;const start=Date.now(),draw=()=>{$('jr-support-text').textContent=remaining>0?'Fique um minuto longe do gatilho. Respire no seu ritmo. '+remaining+' s.':'Pausa concluída. Escolha uma pequena atividade agora ou converse com alguém de confiança.'};draw();supportTimer=setInterval(()=>{remaining=Math.max(0,60-Math.floor((Date.now()-start)/1000));draw();if(!remaining){clearInterval(supportTimer);supportTimer=null;react('Você fez uma pausa. Agora escolha um pequeno próximo passo.',3)}},250);react('Ei, eu tô aqui. Só um minuto de pausa, sem pressão.',2)};
$('jr-support-close').onclick=stopSupport;
document.querySelectorAll('.jr-copy').forEach(b=>b.onclick=async()=>{const value=b.dataset.copy;try{await navigator.clipboard.writeText(value);const old=b.textContent;b.textContent='Copiado ✓';setTimeout(()=>b.textContent=old,2000)}catch{status('Copie o endereço exibido manualmente.')}});
const bubble=$('mw-bubble');new MutationObserver(()=>{const t=bubble.textContent;if(t!==lastBubble){lastBubble=t;showBubble(hintPose(t))}}).observe(bubble,{childList:true,characterData:true,subtree:true});
const timer=$('timer-message');if(timer)new MutationObserver(()=>{if(account&&/Sessão concluída/i.test(timer.textContent))react('Sessão concluída! Mais um passo na direção certa.',4)}).observe(timer,{childList:true,characterData:true,subtree:true});
document.addEventListener('change',e=>{if(account&&e.target.matches('#task-list input[type=checkbox]')&&e.target.checked)react('Tarefa feita! Mandou bem demais.',3)});
document.addEventListener('submit',e=>{if(account&&e.target.id==='record-form')setTimeout(()=>{if(!$('record-dialog').open)react('Estudo registrado! Conhecimento é seu superpoder.',5)},100)});
window.addEventListener('momentum:account',e=>{stopSupport();status('');load(e.detail);if(e.detail)react('Salve! 👋 Bora evoluir um pouco hoje?',8)});
window.addEventListener('storage',e=>{if(account&&e.key===storageKey())load(account)});
setInterval(()=>{if(account&&lastDay!==dayKey()){lastDay=dayKey();render()}},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&account)render()});
load(window.momentumJourneyAccount);if(account)react('Salve! 👋 Bora evoluir um pouco hoje?',8);else bubble.classList.add('mo-hidden');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
