/* Momentum cloud sync. Never put service_role or database passwords here. */
(async()=>{
'use strict';
const el=id=>document.getElementById(id);
const cfg=window.MOMENTUM_SUPABASE||{};
const status=el('cloud-status');
const setStatus=s=>{status.textContent=s};
if(!cfg.url||!cfg.anonKey||cfg.url.includes('SEU_PROJETO')){
 setStatus('Nuvem ainda não configurada. Seus dados continuam salvos neste navegador.');
 return;
}
if(!window.supabase?.createClient){setStatus('Não foi possível carregar o serviço de login. Dados locais preservados.');return}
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
 if(!email||password.length<6){setStatus('Informe e-mail e senha com pelo menos 6 caracteres.');return}
 setStatus('Conectando…');
 const {error}=el('auth-mode').value==='signup'?await client.auth.signUp({email,password}):await client.auth.signInWithPassword({email,password});
 if(error){setStatus(error.message);return}
 if(el('auth-mode').value==='signup')setStatus('Conta criada. Verifique seu e-mail se a confirmação estiver habilitada.');
};
el('auth-logout').onclick=async()=>{await client.auth.signOut();user=null;el('auth-logout').hidden=true;setStatus('Você saiu da conta. Dados locais preservados.');};
client.auth.onAuthStateChange((_event,session)=>{
 const newUser=session?.user||null;
 if(newUser?.id===user?.id)return;
 user=newUser;
 el('auth-logout').hidden=!user;
 el('auth-form').hidden=!!user;
 if(user){setStatus('Conectado como '+user.email);setTimeout(load,0)}
 else setStatus('Entre na sua conta para sincronizar automaticamente.');
});
const {data:{session}}=await client.auth.getSession();
if(session?.user){user=session.user;el('auth-form').hidden=true;el('auth-logout').hidden=false;await load()}
else setStatus('Entre na sua conta para sincronizar automaticamente.');
})();