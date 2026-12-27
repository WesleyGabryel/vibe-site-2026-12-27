/* Momentum Estudos — study sessions and daily challenges. */
(()=>{'use strict';
const KEY='momentum-v1', $=id=>document.getElementById(id);
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
const put=s=>localStorage.setItem(KEY,JSON.stringify(s));
const date=()=>new Date().toLocaleDateString('en-CA');
const safe=(s)=>String(s||'').trim().slice(0,120);
const br=(n)=>new Intl.NumberFormat('pt-BR').format(n);
const challenges=[['agua','Beber água'],['leitura','Ler por 20 minutos'],['estudo','Estudar uma matéria'],['revisao','Revisar os erros']];
function render(){
 const state=get(),sessions=Array.isArray(state.studySessions)?state.studySessions:[],day=date(),daily=sessions.filter(x=>x.date===day);
 const total=daily.reduce((a,x)=>a+x.minutes,0),correct=daily.reduce((a,x)=>a+x.correct,0),wrong=daily.reduce((a,x)=>a+x.wrong,0);
 $('study-time').textContent=br(total)+' min';$('study-score').textContent=(correct+wrong?Math.round(correct/(correct+wrong)*100)+'%':'—');$('study-questions').textContent=br(correct)+' acertos · '+br(wrong)+' erros';
 const list=$('study-history');list.replaceChildren();
 if(!sessions.length){const p=document.createElement('p');p.className='empty';p.textContent='Registre sua primeira sessão de estudos.';list.append(p)}
 for(const item of sessions.slice().reverse().slice(0,25)){
  const row=document.createElement('article');row.className='study-entry';
  const title=document.createElement('strong');title.textContent=item.subject+' — '+item.topic;
  const meta=document.createElement('span');meta.textContent=item.date+' · '+item.exam+' · '+item.board+' · '+item.minutes+' min · '+item.correct+' acertos / '+item.wrong+' erros';
  const del=document.createElement('button');del.type='button';del.className='small-btn';del.textContent='Excluir';del.onclick=()=>{const s=get();s.studySessions=(s.studySessions||[]).filter(x=>x.id!==item.id);put(s);render()};
  row.append(title,meta,del);list.append(row);
 }
 const done=(state.dailyChallenges&&state.dailyChallenges[day])||{};
 const box=$('daily-challenges');box.replaceChildren();
 for(const [id,label] of challenges){
  const line=document.createElement('label');line.className='challenge-line';
  const check=document.createElement('input');check.type='checkbox';check.checked=!!done[id];check.onchange=()=>{const s=get();s.dailyChallenges=s.dailyChallenges||{};s.dailyChallenges[day]=s.dailyChallenges[day]||{};s.dailyChallenges[day][id]=check.checked;put(s);render()};
  const text=document.createElement('span');text.textContent=label;line.append(check,text);box.append(line);
 }
 $('challenge-count').textContent=challenges.filter(([id])=>done[id]).length+' de '+challenges.length+' concluídos hoje';
}
function init(){
 const form=$('study-form');if(!form)return;
 form.addEventListener('submit',e=>{
  e.preventDefault();const subject=safe($('study-subject').value),topic=safe($('study-topic').value),exam=safe($('study-exam').value)||'Geral',board=safe($('study-board').value)||'Não informada';
  const minutes=Number($('study-minutes').value),correct=Number($('study-correct').value),wrong=Number($('study-wrong').value);
  if(!subject||!topic||![minutes,correct,wrong].every(Number.isInteger)||minutes<1||minutes>1440||correct<0||wrong<0||correct>10000||wrong>10000)return;
  const s=get();s.studySessions=Array.isArray(s.studySessions)?s.studySessions:[];s.studySessions.push({id:crypto.randomUUID(),date:date(),subject,topic,exam,board,minutes,correct,wrong});put(s);
  $('study-topic').value='';$('study-minutes').value='';$('study-correct').value='0';$('study-wrong').value='0';render();
 });
 window.addEventListener('storage',e=>{if(e.key===KEY)render()});
 render();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();