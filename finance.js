(()=>{
'use strict';
const $=id=>document.getElementById(id), storageKey='momentum-financas-v1';
const banks=["BTG Investimentos","BTG Pactual","Santander Investimentos","Santander","Nubank","Nu Invest","Mercado Pago","Mercado Livre","Banco Inter","Inter Invest","Itaú Investimentos","Itaú","íon Itaú","Bradesco Investimentos","Bradesco","Ágora Investimentos","Banco do Brasil","BB Investimentos","Caixa Econômica Federal","Caixa Investimentos","C6 Bank","C6 Invest","PicPay","PagBank","PagSeguro","Sofisa Direto","Banco Daycoval","Banco Neon","Neon","XP Investimentos","Rico","Clear Corretora","Genial Investimentos","Banco Safra","Safra Invest","Banco Pan","Banco BMG","Banco Original","Sicoob","Sicredi","Unicred","Banrisul","BRB Banco de Brasília","Banco da Amazônia","Banco do Nordeste","Banco BV","Banco ABC Brasil","Banco Pine","Banco Master","Banco Modal","Modalmais","Banco BS2","Banco Bari","Banco Mercantil","Banco Rendimento","Banco Paulista","Banco Cetelem","Banco Digio","Banco Next","Will Bank","Banco Agibank","Banco Crefisa","Banco Mercantil do Brasil","Banco BOCOM BBM","Banco B3","Banco de Investimentos Credit Suisse","Guide Investimentos","Órama Investimentos","Toro Investimentos","Warren Investimentos","Avenue","Nomad","Wise","Revolut","Interactive Brokers","Charles Schwab","Fidelity Investments","Vanguard","JPMorgan Chase","J.P. Morgan Wealth Management","Bank of America","Merrill","Citibank","Citi Wealth","HSBC","Barclays","Deutsche Bank","UBS","Goldman Sachs","Morgan Stanley","Wells Fargo","Capital One","Ally Bank","SoFi","Robinhood","Webull","E*TRADE","TD Bank","RBC Royal Bank","Scotiabank","BMO","CIBC","Tangerine","Wealthsimple","Banco Santander Espanha","BBVA","CaixaBank","Banco Sabadell","ING","ABN AMRO","BNP Paribas","Société Générale","Crédit Agricole","Revolut Bank","N26","Monzo","Starling Bank","Lloyds Bank","NatWest","Standard Chartered","DBS Bank","OCBC","UOB","Mizuho","MUFG","SMBC","ICBC","Bank of China","China Construction Bank","HDFC Bank","ICICI Bank","State Bank of India","Kotak Mahindra Bank","Banco do Chile","BancoEstado","Banco de Crédito del Perú","BCP","Bancolombia","Davivienda","Banco Galicia","Banco Macro","Banco Nación Argentina","Outro / Personalizado"];
let data;try{data=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{data={}}
if(!Array.isArray(data.items))data.items=[];
if(!Array.isArray(data.snapshots))data.snapshots=[];
data.goalMonth=Number(data.goalMonth)||0;data.goalYear=Number(data.goalYear)||0;data.goalLife=Number(data.goalLife)||0;
const brl=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n||0);
const pct=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(n||0)+'%';
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(data))}catch(e){alert('Não foi possível salvar no navegador. Faça backup dos dados.')}};
const dateStr=()=>new Date().toLocaleDateString('en-CA');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>Number(String(v).replace(',','.'));
const select=$('fin-bank');select.replaceChildren();banks.forEach(b=>{const o=document.createElement('option');o.value=b;o.textContent=b;select.append(o)});
select.onchange=()=>{$('fin-custom').hidden=select.value!=='Outro / Personalizado'};
$('fin-type').onchange=()=>{const cdi=$('fin-type').value==='CDI';$('fin-cdi-wrap').hidden=!cdi;$('fin-rate-wrap').hidden=cdi;$('fin-cdi-rate').required=cdi;$('fin-cdi-percent').required=cdi;$('fin-rate').required=!cdi};
function estimate(item){
 const base=item.type==='CDI'?item.cdiRate*item.cdiPercent/100:item.rate;
 // Projeção simplificada, taxa anual constante, capitalização diária em 365 dias.
 const daily=Math.pow(1+Math.max(-99,base)/100,1/365)-1;
 return {daily:item.amount*daily,month:item.amount*(Math.pow(1+daily,30)-1),year:item.amount*(Math.pow(1+daily,365)-1)};
}
function render(){
 const total=data.items.reduce((s,x)=>s+x.amount,0),d=data.items.reduce((s,x)=>s+estimate(x).daily,0),m=data.items.reduce((s,x)=>s+estimate(x).month,0),y=data.items.reduce((s,x)=>s+estimate(x).year,0);
 $('fin-total').textContent=brl(total);$('fin-daily').textContent=brl(d);$('fin-month').textContent=brl(m);$('fin-year').textContent=brl(y);
 $('fin-life-target').value=data.goalLife||'';$('fin-life-label').textContent=data.goalLife?'Objetivo: '+brl(data.goalLife):'Defina sua grande meta';$('fin-life-progress').textContent=data.goalLife?brl(total)+' acumulados • '+brl(Math.max(0,data.goalLife-total))+' restantes • '+pct(total/data.goalLife*100)+' concluídos':'Escolha um valor para começar';$('fin-progress-life').style.width=(data.goalLife?Math.min(100,total/data.goalLife*100):0)+'%';$('fin-goal-month').value=data.goalMonth||'';$('fin-goal-year').value=data.goalYear||'';
 $('fin-goal-month-label').textContent=data.goalMonth?brl(total)+' / '+brl(data.goalMonth):'Defina sua meta mensal';
 $('fin-goal-year-label').textContent=data.goalYear?brl(total)+' / '+brl(data.goalYear):'Defina sua meta anual';
 $('fin-progress-month').style.width=(data.goalMonth?Math.min(100,total/data.goalMonth*100):0)+'%';
 $('fin-progress-year').style.width=(data.goalYear?Math.min(100,total/data.goalYear*100):0)+'%';
 const list=$('fin-list');list.replaceChildren();
 if(!data.items.length){const p=document.createElement('p');p.className='fin-empty';p.textContent='Nenhum investimento cadastrado. Adicione o primeiro para começar.';list.append(p)}
 for(const item of data.items){
  const card=document.createElement('article');card.className='fin-investment';
  const info=document.createElement('div');info.className='fin-investment-info';
  const title=document.createElement('strong');title.textContent=(item.name?item.name+' · ':'')+item.bank;
  const detail=document.createElement('span');detail.textContent=item.type+' • '+(item.type==='CDI'?pct(item.cdiPercent)+' do CDI (CDI informado: '+pct(item.cdiRate)+' a.a.)':pct(item.rate)+' a.a.')+' • '+brl(item.amount);
  const projection=document.createElement('small');projection.textContent='Projeção de 30 dias: '+brl(estimate(item).month);
  const balance=document.createElement('small');balance.textContent='Saldo bruto: '+brl(item.amount)+(item.net!==null&&item.net!==undefined?' • Saldo líquido: '+brl(item.net):'')+(item.maturity?' • Vencimento: '+new Date(item.maturity+'T12:00:00').toLocaleDateString('pt-BR'):'');info.append(title,detail,balance,projection);
  const del=document.createElement('button');del.className='fin-remove';del.type='button';del.textContent='Excluir';del.setAttribute('aria-label','Excluir investimento em '+item.bank);del.onclick=()=>{if(!confirm('Excluir este investimento?'))return;data.items=data.items.filter(x=>x.id!==item.id);save();render()};
  card.append(info,del);list.append(card);
 }
 const history=[...data.snapshots].sort((a,b)=>a.date.localeCompare(b.date));
 const latest=history.at(-1);
 $('fin-actual').textContent=latest?'Último saldo real registrado: '+brl(latest.amount)+' em '+new Date(latest.date+'T12:00:00').toLocaleDateString('pt-BR'):'Nenhum saldo real registrado ainda.';
 drawChart(history,total);
}
function drawChart(history,total){
 const svg=$('fin-chart');svg.replaceChildren();
 const NS='http://www.w3.org/2000/svg',W=720,H=240,pad=32;
 const el=(tag,attrs)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);svg.append(e);return e};
 const points=history.length?history.map((x,i)=>({x:pad+(history.length===1?0:i/(history.length-1))*(W-pad*2),value:x.amount})): [{x:pad,value:total}];
 const vals=points.map(p=>p.value),max=Math.max(...vals,1)*1.15,min=Math.min(0,...vals);
 for(let i=0;i<=4;i++){const yy=pad+(H-pad*2)*i/4;el('line',{x1:pad,y1:yy,x2:W-pad,y2:yy,stroke:'#303948','stroke-width':'1'});const t=el('text',{x:pad,y:yy-5,fill:'#aab5c6','font-size':'11'});t.textContent=brl(max-(max-min)*i/4)}
 const xy=points.map(p=>[p.x,H-pad-(p.value-min)/(max-min||1)*(H-pad*2)]);
 if(xy.length>1){el('polyline',{points:xy.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#b5f46b','stroke-width':'3','stroke-linejoin':'round','stroke-linecap':'round'})}
 for(const [x,y] of xy){el('circle',{cx:x,cy:y,r:4,fill:'#b5f46b'})}
 const label=el('text',{x:pad,y:H-7,fill:'#aab5c6','font-size':'12'});label.textContent=history.length?'Histórico dos saldos reais informados':'Registre saldos reais para construir seu gráfico';
}
$('fin-form').onsubmit=e=>{
 e.preventDefault();const bank=select.value==='Outro / Personalizado'?$('fin-custom').value.trim():select.value,type=$('fin-type').value,amount=n($('fin-amount').value),rate=n($('fin-rate').value),cdiRate=n($('fin-cdi-rate').value),cdiPercent=n($('fin-cdi-percent').value);
 if(!bank||!Number.isFinite(amount)||amount<=0||amount>1e12||[rate,cdiRate,cdiPercent].some(v=>!Number.isFinite(v))){alert('Confira banco, valores e taxas.');return}
 if((type==='CDI'&&(cdiRate<0||cdiPercent<0||cdiPercent>1000))||(type!=='CDI'&&(rate<=-100||rate>1000))){alert('Taxa fora dos limites aceitos.');return}
 const netRaw=$('fin-net').value.trim(),net=netRaw===''?null:n(netRaw),maturity=$('fin-maturity').value,name=$('fin-name').value.trim();if(net!==null&&(!Number.isFinite(net)||net<0)){alert('Saldo líquido inválido');return}data.items.push({id:crypto.randomUUID(),bank,type,amount,net,maturity,name,rate,cdiRate,cdiPercent});save();$('fin-form').reset();$('fin-custom').hidden=true;$('fin-cdi-wrap').hidden=false;$('fin-rate-wrap').hidden=true;$('fin-type').onchange();render();
};
$('fin-life-form').onsubmit=e=>{e.preventDefault();const target=n($('fin-life-target').value);if(!Number.isFinite(target)||target<=0){alert('Informe uma meta maior que zero');return}data.goalLife=target;save();render()};
$('fin-goals-form').onsubmit=e=>{e.preventDefault();const m=n($('fin-goal-month').value||0),y=n($('fin-goal-year').value||0);if(m<0||y<0||!Number.isFinite(m)||!Number.isFinite(y))return;data.goalMonth=m;data.goalYear=y;save();render()};
$('fin-snapshot-form').onsubmit=e=>{e.preventDefault();const amount=n($('fin-snapshot').value);if(!Number.isFinite(amount)||amount<0)return;const date=dateStr();data.snapshots=data.snapshots.filter(x=>x.date!==date);data.snapshots.push({date,amount});save();$('fin-snapshot').value='';render()};
$('fin-export').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='momentum-investimentos-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('fin-import').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed.items)||!Array.isArray(parsed.snapshots))throw Error('Formato inválido');if(!confirm('Substituir dados financeiros atuais pelo backup?'))return;data=parsed;save();render()}catch(err){alert('Não foi possível importar: '+err.message)}e.target.value=''};
render();
})();