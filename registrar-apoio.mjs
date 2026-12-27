// No clone do repositório, execute node registrar-apoio.mjs e publique apenas apoios.json.
// Use uma única vez por Pix conferido. Nunca inclua extratos ou dados brutos no Git.
import {readFileSync,writeFileSync} from 'node:fs';
import {createInterface} from 'node:readline/promises';
import {stdin,stdout} from 'node:process';
const file=new URL('./apoios.json',import.meta.url);
const entries=JSON.parse(readFileSync(file,'utf8'));
const rl=createInterface({input:stdin,output:stdout});
const ask=async q=>(await rl.question(q+' ')).trim();
try{
 if(await ask('Conferiu o crédito da doação no extrato e verificou que ainda não foi registrado? (sim/não)')==='sim'){
   const date=await ask('Data do crédito (AAAA-MM-DD)');
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date).toISOString().slice(0,10)!==date)throw Error('Data inválida');
   const row={date};
   if(await ask('A pessoa autorizou publicar o valor no site e no GitHub público? (sim/não)')==='sim'){
     const raw=await ask('Valor em reais, sem separador de milhar (ex. 0,01 ou 12,50)');
     if(!/^\d{1,10}([.,]\d{1,2})?$/.test(raw))throw Error('Valor inválido');
     const [whole,part='']=raw.split(/[.,]/);
     row.cents=Number(whole)*100+Number(part.padEnd(2,'0'));
     if(row.cents<1)throw Error('Informe pelo menos um centavo');
   }
   if(await ask('A pessoa autorizou publicar primeiro e último nome no site e no GitHub público? (sim/não)')==='sim'){
     const parts=(await ask('Nome completo')).split(/\s+/);
     if(parts.length<2||!parts.every(x=>/^[\p{L}\p{M}'’-]+$/u.test(x)))throw Error('Nome inválido');
     row.name=parts[0]+' ••• '+parts.at(-1);
     if(await ask('Autorizou também mostrar o início do e-mail publicamente? (sim/não)')==='sim'){
       const prefix=await ask('Digite somente os primeiros quatro caracteres antes do @');
       if(!/^[\p{L}\d._+-]{1,4}$/u.test(prefix))throw Error('Prefixo inválido');
       row.email=prefix+'••••';
     }
   }
   console.log(row);
   if(await ask('Salvar este registro para publicação? (sim/não)')==='sim'){
     entries.unshift(row);
     entries.sort((a,b)=>b.date.localeCompare(a.date));
     writeFileSync(file,JSON.stringify(entries,null,2)+'\n');
     console.log('Registro salvo. Faça commit e push de apoios.json.');
   }
 }
}finally{rl.close()}
