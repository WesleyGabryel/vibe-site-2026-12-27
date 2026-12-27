/* Momentum cloud sync. Never put service_role or database passwords here. */
(async()=>{
'use strict';
const el=id=>document.getElementById(id);
const cfg=window.MOMENTUM_SUPABASE||{};
const status=el('cloud-status');
const showApp=()=>document.body.classList.add('authenticated');
const showLogin=()=>document.body.classList.remove('authenticated');
let mode='signin';
function setMode(next){mode=next;const forgot=next==='forgot';el('auth-tabs').hidden=forgot;el('auth-tab-signin').classList.toggle('active',next==='signin');el('auth-tab-signup').classList.toggle('active',next==='signup');el('auth-password').hidden=forgot;el('auth-password-label').hidden=forgot;el('auth-password').required=!forgot;el('auth-name-fields').hidden=next!=='signup';el('auth-confirm-wrap').hidden=next!=='signup';for(const id of ['auth-first-name','auth-last-name','auth-confirm'])el(id).required=next==='signup';el('auth-password').autocomplete=next==='signup'?'new-password':'current-password';el('auth-forgot').hidden=next!=='signin';el('auth-back').hidden=!forgot;el('auth-title').textContent=forgot?'Recuperar senha':next==='signup'?'Crie sua conta.':'Bem-vindo de volta.';el('auth-subtitle').textContent=forgot?'Enviaremos um link para redefinir sua senha.':next==='signup'?'Uma conta para guardar seus investimentos, metas e tarefas.':'Entre para acessar seu painel e seus dados.';el('auth-submit').textContent=forgot?'Enviar link de recuperação':next==='signup'?'Criar minha conta →':'Entrar no Momentum →';setStatus('')}
const setStatus=s=>{status.textContent=s};
el('auth-tab-signin').onclick=()=>setMode('signin');el('auth-tab-signup').onclick=()=>setMode('signup');el('auth-forgot').onclick=()=>setMode('forgot');el('auth-back').onclick=()=>setMode('signin');
if(!cfg.url||!cfg.anonKey||cfg.url.includes('SEU_PROJETO')){
 setStatus('Nuvem ainda não configurada. Seus dados continuam salvos neste navegador.');
 return;
}
if(!window.supabase?.createClient){setStatus('Falha ao carregar o Supabase. Verifique a internet e recarregue a página.');return}
const client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let user=null,syncing=false,timeout=null,loading=false;
const keys=['momentum-v1','momentum-financas-v1'];
const getLocal=()=>{const out={};for(const key of keys){try{out[key]=JSON.parse(localStorage.getItem(key)||'{}')}catch{out[key]={}}}return out};
const hasLocal=()=>keys.some(k=>{const v=localStorage.getItem(k);return !!v&&v!=='{}'});
async function load(){
 if(!user)return;
 loading=true;
 const {data,error}=await client.from('momentum_data').select('payload').eq('user_id',user.id).maybeSingle();
 if(error){loading=false;setStatus('Erro ao recuperar dados: '+error.message);return}
 if(data?.payload&&Object.keys(data.payload).length){
  const cloud=data.payload;
  if(hasLocal()){
   // Never silently overwrite either cloud or local data.
   const local=getLocal();
   if(JSON.stringify(local)!==JSON.stringify(cloud)){
    const useCloud=confirm('Encontramos dados salvos na sua conta e neste navegador. OK: usar os dados da nuvem. Cancelar: manter os dados locais e enviar para sua conta.');
    if(!useCloud){loading=false;await save();return}
   }
  }
  const changed=keys.some(key=>Object.hasOwn(cloud,key)&&localStorage.getItem(key)!==JSON.stringify(cloud[key]));
  if(changed){for(const key of keys)if(Object.hasOwn(cloud,key))localStorage.setItem(key,JSON.stringify(cloud[key]));setStatus('Dados sincronizados. Atualizando painel…');location.reload();return}
  loading=false;setStatus('Dados sincronizados na nuvem ✓');
 }else if(hasLocal()){loading=false;await save()}else{loading=false;setStatus('Conta conectada. Seus dados serão salvos automaticamente.')}
}
async function save(){
 if(!user||syncing||loading)return;
 syncing=true;
 const {error}=await client.from('momentum_data').upsert({user_id:user.id,payload:getLocal(),updated_at:new Date().toISOString()},{onConflict:'user_id'});
 syncing=false;
 setStatus(error?'Falha ao sincronizar: '+error.message:'Salvo automaticamente na nuvem ✓');
}
function schedule(){if(!user||loading)return;clearTimeout(timeout);setStatus('Salvando…');timeout=setTimeout(save,900)}
// Existing app already writes to localStorage. Intercept its writes for the two owned keys.
const original=Storage.prototype.setItem;
Storage.prototype.setItem=function(key,value){original.call(this,key,value);if(this===localStorage&&keys.includes(key))schedule()};
el('auth-form').onsubmit=async e=>{
 e.preventDefault();const email=el('auth-email').value.trim(),password=el('auth-password').value;
 if(!email||(mode!=='forgot'&&password.length<6)){setStatus('Informe e-mail e senha com pelo menos 6 caracteres.');return}
 if(mode==='signup'&&password!==el('auth-confirm').value){setStatus('As duas senhas precisam ser iguais.');return}
 if(mode==='signup'&&(!el('auth-first-name').value.trim()||!el('auth-last-name').value.trim())){setStatus('Preencha seu nome e sobrenome.');return}
 setStatus(mode==='signup'?'Criando sua conta…':mode==='forgot'?'Enviando recuperação…':'Verificando seu login…');
 const {error}=mode==='forgot'?await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname}):mode==='signup'?await client.auth.signUp({email,password,options:{data:{first_name:el('auth-first-name').value.trim(),last_name:el('auth-last-name').value.trim(),full_name:[el('auth-first-name').value.trim(),el('auth-last-name').value.trim()].join(' ')},emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword({email,password});
 if(error){setStatus('Não foi possível continuar: '+error.message);return}
 if(mode==='signup')setStatus('Conta criada! Confira seu e-mail para confirmar, se solicitado.');if(mode==='forgot')setStatus('Se esse e-mail estiver cadastrado, você receberá um link de recuperação.');
};
el('auth-logout').onclick=async()=>{await client.auth.signOut();user=null;showLogin();setStatus('Você saiu da conta.');};
client.auth.onAuthStateChange((_event,session)=>{
 const newUser=session?.user||null;
 if(newUser?.id===user?.id)return;
 user=newUser;
 if(user){el('account-email').textContent=user.email;showApp();setStatus('Conectado como '+user.email);setTimeout(load,0)}
 else {showLogin();setStatus('Entre na sua conta para continuar.');}
});
const {data:{session}}=await client.auth.getSession();
if(session?.user){user=session.user;el('account-email').textContent=user.email;showApp();await load()}
else setStatus('Entre na sua conta para sincronizar automaticamente.');
})();