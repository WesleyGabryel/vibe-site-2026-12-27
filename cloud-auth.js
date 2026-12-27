/* Momentum: Supabase authentication and automatic cloud sync. */
(async function(){
'use strict';
const $=id=>document.getElementById(id);
const status=$('cloud-status');
const msg=s=>{status.textContent=s};
const cfg=window.MOMENTUM_SUPABASE||{};
let client=null, user=null, mode='signin', loading=false, saving=false, timer=null, recoveryEmail='';
const keys=['momentum-v1','momentum-financas-v1'];
function showApp(yes){window.momentumJourneyAccount=yes?user?.id||null:null;document.body.classList.toggle('authenticated',!!yes);window.dispatchEvent(new CustomEvent('momentum:account',{detail:window.momentumJourneyAccount}))}
function setMode(next){
 mode=next;
 const signup=next==='signup',forgot=next==='forgot',code=next==='code';
 $('auth-tabs').hidden=forgot||code;
 $('auth-tab-signin').classList.toggle('active',next==='signin');
 $('auth-tab-signup').classList.toggle('active',signup);
 $('auth-name-fields').hidden=!signup;
 $('auth-confirm-wrap').hidden=!signup;
 $('auth-recovery-fields').hidden=!code;
 $('auth-password').hidden=forgot||code;
 $('auth-password-label').hidden=forgot||code;
 $('auth-password').required=!forgot&&!code;
 $('auth-forgot').hidden=next!=='signin';
 $('auth-back').hidden=!(forgot||code);
 for(const id of ['auth-first-name','auth-last-name','auth-confirm'])$(id).required=signup;
 for(const id of ['auth-recovery-code','auth-new-password','auth-new-confirm'])$(id).required=code;
 $('auth-password').autocomplete=signup?'new-password':'current-password';
 $('auth-title').textContent=signup?'Crie sua conta.':forgot?'Recuperar senha':code?'Digite seu código':'Bem-vindo de volta.';
 $('auth-subtitle').textContent=signup?'Nome, sobrenome, e-mail e uma senha segura.':forgot?'Vamos enviar um código de verificação ao seu e-mail cadastrado.':code?'Confira seu e-mail, informe o código e escolha sua nova senha.':'Entre para acessar seus investimentos e metas.';
 $('auth-submit').textContent=signup?'Criar minha conta →':forgot?'Enviar código por e-mail':code?'Verificar código e alterar senha':'Entrar no Momentum →';
 msg('');
}
$('auth-tab-signin').addEventListener('click',()=>setMode('signin'));
$('auth-tab-signup').addEventListener('click',()=>setMode('signup'));
$('auth-forgot').addEventListener('click',()=>setMode('forgot'));
$('auth-back').addEventListener('click',()=>setMode('signin'));
setMode('signin');
if(!cfg.url||!cfg.anonKey||cfg.url.includes('SEU_PROJETO')){msg('Conexão com Supabase ainda não configurada.');return}
if(!window.supabase?.createClient){msg('Não foi possível carregar o Supabase. Atualize a página e confira sua conexão.');return}
try{client=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})}
catch(e){msg('Erro na configuração do Supabase: '+e.message);return}
const snapshot=()=>{const obj={};for(const k of keys){try{obj[k]=JSON.parse(localStorage.getItem(k)||'{}')}catch{obj[k]={}}}return obj};
const hasLocal=()=>keys.some(k=>{const v=localStorage.getItem(k);return v&&v!=='{}'});
async function save(){
 if(!user||loading||saving)return;
 saving=true;
 const {error}=await client.from('momentum_data').upsert({user_id:user.id,payload:snapshot(),updated_at:new Date().toISOString()},{onConflict:'user_id'});
 saving=false;
 if(error)msg('Erro ao salvar na nuvem: '+error.message);else msg('Dados salvos automaticamente na nuvem ✓');
}
function schedule(){if(!user||loading)return;clearTimeout(timer);timer=setTimeout(save,900)}
const original=Storage.prototype.setItem;
Storage.prototype.setItem=function(key,value){original.call(this,key,value);if(this===localStorage&&keys.includes(key))schedule()};
async function load(){
 if(!user)return;
 loading=true;
 const {data,error}=await client.from('momentum_data').select('payload').eq('user_id',user.id).maybeSingle();
 if(error){loading=false;msg('Erro ao recuperar dados: '+error.message);return}
 const cloud=data?.payload;
 if(cloud&&Object.keys(cloud).length){
  const local=snapshot();
  if(hasLocal()&&JSON.stringify(local)!==JSON.stringify(cloud)){
   const useCloud=confirm('Há dados diferentes neste aparelho e na nuvem. OK: usar os da nuvem. Cancelar: enviar os deste aparelho para a nuvem.');
   if(!useCloud){loading=false;await save();return}
  }
  const changed=keys.some(k=>Object.hasOwn(cloud,k)&&localStorage.getItem(k)!==JSON.stringify(cloud[k]));
  if(changed){for(const k of keys)if(Object.hasOwn(cloud,k))original.call(localStorage,k,JSON.stringify(cloud[k]));location.reload();return}
  loading=false;msg('Dados sincronizados na nuvem ✓');
 }else{loading=false;if(hasLocal())await save();else msg('Conectado. Salvamento automático ativado ✓')}
}
async function handleUser(session){
 const next=session?.user||null;
 if(next?.id===user?.id)return;
 user=next;
 if(user){$('account-email').textContent=user.email||'Conta conectada';showApp(true);await load()}
 else{showApp(false);msg('Entre ou crie sua conta para continuar.')}
}
$('auth-form').addEventListener('submit',async event=>{
 event.preventDefault();
 const email=$('auth-email').value.trim(),password=$('auth-password').value;
 if(!email){msg('Informe seu e-mail.');return}
 const button=$('auth-submit');button.disabled=true;
 try{
  if(mode==='signup'){
   const first=$('auth-first-name').value.trim(),last=$('auth-last-name').value.trim();
   if(!first||!last)throw Error('Informe nome e sobrenome.');
   if(password.length<6)throw Error('A senha precisa ter pelo menos 6 caracteres.');
   if(password!==$('auth-confirm').value)throw Error('As duas senhas não são iguais.');
   msg('Criando conta…');
   const {data,error}=await client.auth.signUp({email,password,options:{data:{first_name:first,last_name:last,full_name:first+' '+last},emailRedirectTo:location.origin+location.pathname}});
   if(error)throw error;
   msg(data.session?'Conta criada! Entrando…':'Conta criada! Confirme o e-mail recebido antes de entrar.');
  }else if(mode==='signin'){
   msg('Verificando e-mail e senha…');
   const {error}=await client.auth.signInWithPassword({email,password});
   if(error)throw error;
  }else if(mode==='forgot'){
   msg('Enviando código…');
   const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
   if(error)throw error;
   recoveryEmail=email;setMode('code');
   msg('Confira o e-mail. Digite o código de recuperação recebido.');
  }else if(mode==='code'){
   const code=$('auth-recovery-code').value.trim(),newPass=$('auth-new-password').value;
   if(!code)throw Error('Digite o código enviado por e-mail.');
   if(newPass.length<6)throw Error('A nova senha precisa ter pelo menos 6 caracteres.');
   if(newPass!==$('auth-new-confirm').value)throw Error('As duas novas senhas precisam ser iguais.');
   msg('Verificando código…');
   const {error:verifyError}=await client.auth.verifyOtp({email:recoveryEmail||email,token:code,type:'recovery'});
   if(verifyError)throw verifyError;
   const {error:updateError}=await client.auth.updateUser({password:newPass});
   if(updateError)throw updateError;
   msg('Senha alterada! Você já pode entrar.');
   setMode('signin');msg('Senha alterada com sucesso. Entre com a nova senha.');
  }
 }catch(e){msg('Não foi possível continuar: '+(e.message||'Erro desconhecido'))}
 finally{button.disabled=false}
});
$('auth-logout').addEventListener('click',async()=>{const {error}=await client.auth.signOut();if(error)msg(error.message);else{user=null;showApp(false);setMode('signin')}});
client.auth.onAuthStateChange((event,session)=>{if(event==='PASSWORD_RECOVERY'){msg('Link de recuperação confirmado. Defina uma nova senha.');setMode('code');msg('Se você recebeu um link em vez de código, peça um novo código após configurar o modelo de e-mail.');return}setTimeout(()=>handleUser(session),0)});
try{const {data:{session},error}=await client.auth.getSession();if(error)throw error;await handleUser(session)}
catch(e){msg('Erro ao verificar sessão: '+e.message)}
})();