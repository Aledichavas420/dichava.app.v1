/* partida do app: roda por último, com a camada visual já pronta */
(async function init(){
  // ?demo=1 tem prioridade absoluta: entra na demonstracao na hora, mesmo logado
  try{ if(new URLSearchParams(location.search).get('demo')==='1'){ try{applyTheme();}catch(e){} entrarDemoApp(); return; } }catch(e){}
  let session=null;
  if(_SB){try{const gs=_SB.auth.getSession();const r=await Promise.race([gs,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),6000))]);session=r?.data?.session||null;}catch(e){session=null;}}
  if(session?.user){
    const sbU=session.user;const m=sbU.user_metadata||{};
    U={id:sbU.id,nome:m.nome||sbU.email.split('@')[0],email:sbU.email,tipo:m.tipo||'user',reg:m.reg||null};
    ls('dr_session',U);
    // restaura os dados da nuvem no init (crucial em aparelho/domínio novo,
    // senão o usuário parece "novo" e cai no onboarding sem seus dados)
    try{await syncFromCloud();}catch(e){}
    try{registrarIndicacao();}catch(e){}
    // 1º acesso após confirmar o e-mail: reconstrói o onboarding salvo no cadastro
    try{const md=sbU.user_metadata||{};if(!gO()&&md.ob&&md.ob.goal)aplicarOnboardMeta(md.ob);}catch(e){}
  } else {
    const sess=ls('dr_session');
    if(sess&&sess.id) U=sess;
  }
  try{consolidarDados();}catch(e){}
  if(U){
    const t=ls('dr_termo_'+U.id);
    if(!t){showV('vapp');document.getElementById('bnav').classList.remove('on');abrirTermoConsentimento();}
    else{if(U.tipo==='pro'){rotearPro();return;}const o=gO();if(!o)startOb();else entrar();}
    applyTheme();
    maybeLock();
  } else {
    let _demo=false; try{ _demo=new URLSearchParams(location.search).get('demo')==='1'; }catch(e){}
    if(_demo){ entrarDemoApp(); }
    else { showV('va'); try{mostrarWelcome();}catch(e){} }
  }
  setTimeout(()=>{buildIntRow('crise-int','cr');buildIntRow('fiss-int','fs');},200);
})();
