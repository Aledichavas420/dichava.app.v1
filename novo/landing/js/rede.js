/* lista de e-mails e contagem de visitas: mesmas chamadas da landing atual */
var _NLSB=null;
try{ _NLSB=supabase.createClient('https://gnpwaywyexcevtzbwiyq.supabase.co','sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4',{auth:{persistSession:false}}); }catch(e){}
async function nlSub(ev){
  ev.preventDefault();
  var email=(document.getElementById('nl-email').value||'').trim();
  var consent=document.getElementById('nl-consent').checked;
  var msg=document.getElementById('nl-msg'), btn=document.getElementById('nl-btn');
  if(!email||!consent){msg.className='nao';msg.textContent='Preencha o e-mail e marque o aceite.';return false;}
  btn.disabled=true; var old=btn.textContent; btn.textContent='Enviando…';
  try{
    if(!_NLSB) throw new Error('sem conexão');
    var r=await _NLSB.rpc('newsletter_add',{p_email:email,p_consent:true,p_origem:window.NL_ORIGEM||'landing'});
    if(r.error) throw r.error;
    msg.className='sim'; msg.textContent='Pronto, você está na lista.';
    document.getElementById('nlform').reset();
  }catch(e){ msg.className='nao'; msg.textContent='Não consegui agora. Tente de novo em instantes.'; }
  btn.disabled=false; btn.textContent=old;
  return false;
}
(function(){ if(!_NLSB)return; var k='dv_'+location.pathname; try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}catch(e){} _NLSB.rpc('registrar_visita',{p_path:location.pathname}).then(function(){},function(){}); })();
