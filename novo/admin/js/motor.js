/* dichava.app, admin: dados, conta e regras. Mesmas chamadas ao banco do admin atual.
   O desenho das telas fica em telas.js, que roda depois e substitui as funções de desenho. */
const $=s=>document.querySelector(s);
const SB = (typeof supabase!=='undefined') ? supabase.createClient('https://gnpwaywyexcevtzbwiyq.supabase.co','sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4') : null;
// Quem é admin é decidido no servidor (função eh_admin, olha o e-mail do login).
// Assim o e-mail admin não fica escrito no código do navegador.
async function ehAdminSrv(){ if(!SB) return false; try{ const {data}=await SB.rpc('eh_admin'); return data===true; }catch(_){ return false; } }
// Planos — valores da landing de profissionais (mantenha igual ao painel da clínica)
const PLANOS=[
  {k:'essencial',   nome:'Essencial',   preco:'R$ 79,90/mês',  anual:'R$ 799/ano'},
  {k:'profissional',nome:'Profissional',preco:'R$ 179,90/mês', anual:'R$ 1.799/ano'},
  {k:'clinica',     nome:'Clínica',     preco:'R$ 299,90/mês', anual:'R$ 2.999/ano'},
];
function planoNome(k){ const p=PLANOS.find(x=>x.k===k); return p?p.nome:(k||''); }
function planoPreco(k){ const p=PLANOS.find(x=>x.k===k); return p?p.preco:''; }
const PLANO_MENSAL={essencial:79.90,profissional:179.90,clinica:299.90};
const brl=v=>'R$ '+(Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function diasAte(iso){ if(!iso)return null; const d=new Date(iso), h=new Date(); return Math.ceil((d-h)/864e5); }
let PROFS=[], _filtro='todos';
let _tT; function toast(m,err){const t=$('#toast');t.textContent=m;t.classList.toggle('err',!!err);t.classList.add('on');clearTimeout(_tT);_tT=setTimeout(()=>t.classList.remove('on'),2600);}
function esc(s){return (s==null?'':''+s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function initials(n){return (n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();}
function gerr(m){$('#gerr').textContent=m||'';}
function fmtData(d){ if(!d)return '—'; const x=new Date(d); return x.toLocaleDateString('pt-BR'); }

async function boot(){
  if(!SB){ gerr('Sem conexão com o servidor.'); return; }
  const {data}=await SB.auth.getSession();
  const u=data&&data.session&&data.session.user;
  if(u && await ehAdminSrv()) await rotearMfa();
}
async function entrar(){
  gerr('');
  const email=$('#g-email').value.trim(), pw=$('#g-pw').value;
  if(!email||!pw){ gerr('Preencha e-mail e senha.'); return; }
  const b=$('#g-btn'); b.disabled=true; b.textContent='Entrando…';
  try{
    const {data,error}=await SB.auth.signInWithPassword({email,password:pw});
    if(error){ gerr(/Invalid/.test(error.message)?'E-mail ou senha incorretos.':error.message); return; }
    if(!(await ehAdminSrv())){ gerr('Sem acesso admin.'); await SB.auth.signOut(); return; }
    await rotearMfa();
  }catch(e){ gerr('Não consegui entrar agora.'); }
  finally{ b.disabled=false; b.textContent='Entrar'; }
}
async function sair(){ try{await SB.auth.signOut();}catch(e){} location.reload(); }
function abrirApp(){ $('#gate').classList.add('hide'); $('#mfa').classList.add('hide'); $('#app').classList.remove('hide'); carregar(); }

/* ===== 2FA (TOTP) ===== */
let _mfaFactorId=null, _mfaChallengeId=null;
function mfaErr(m){ $('#mfa-err').textContent=m||''; }
async function rotearMfa(){
  try{
    const {data:aal,error}=await SB.auth.mfa.getAuthenticatorAssuranceLevel();
    if(error) throw error;
    if(aal.currentLevel==='aal2'){ abrirApp(); return; }
    if(aal.nextLevel==='aal2'){ await mostrarChallenge(); return; }   // já tem 2FA, precisa do código
    await mostrarEnroll();                                            // ainda sem 2FA → configurar agora
  }catch(e){
    // Se o projeto não tiver MFA habilitado, o método pode falhar → entra direto (não trava)
    if(/mfa|not enabled|unsupported/i.test(e.message||'')) abrirApp(); else { gerr('Erro no 2FA: '+(e.message||'')); }
  }
}
function mostrarGateMfa(){ $('#gate').classList.add('hide'); $('#mfa').classList.remove('hide'); setTimeout(()=>$('#mfa-code').focus(),100); }
async function mostrarChallenge(){
  mfaErr('');
  $('#mfa-enroll-box').classList.add('hide');
  $('#mfa-title').textContent='Verificação em 2 etapas';
  $('#mfa-sub').textContent='Digite o código do seu app autenticador.';
  const {data:fs}=await SB.auth.mfa.listFactors();
  const totp=(fs&&fs.totp&&fs.totp[0])||null;
  if(!totp){ await mostrarEnroll(); return; }
  _mfaFactorId=totp.id;
  const {data:ch,error}=await SB.auth.mfa.challenge({factorId:_mfaFactorId});
  if(error){ mfaErr(error.message); return; }
  _mfaChallengeId=ch.id;
  mostrarGateMfa();
}
async function mostrarEnroll(){
  mfaErr('');
  $('#mfa-title').textContent='Ative a verificação em 2 etapas';
  $('#mfa-sub').textContent='Pra proteger o painel, configure um app autenticador.';
  $('#mfa-enroll-box').classList.remove('hide');
  const {data,error}=await SB.auth.mfa.enroll({factorType:'totp',friendlyName:'admin-'+Date.now()});
  if(error){ mfaErr(error.message); mostrarGateMfa(); return; }
  _mfaFactorId=data.id;
  $('#mfa-qr').src=data.totp.qr_code;
  $('#mfa-secret').textContent=data.totp.secret;
  const {data:ch}=await SB.auth.mfa.challenge({factorId:_mfaFactorId});
  _mfaChallengeId=ch&&ch.id;
  mostrarGateMfa();
}
async function verificarMfa(){
  mfaErr('');
  const code=($('#mfa-code').value||'').trim();
  if(code.length<6){ mfaErr('Digite os 6 dígitos.'); return; }
  const b=$('#mfa-btn'); b.disabled=true; b.textContent='Verificando…';
  try{
    if(!_mfaChallengeId){ const {data:ch}=await SB.auth.mfa.challenge({factorId:_mfaFactorId}); _mfaChallengeId=ch.id; }
    const {error}=await SB.auth.mfa.verify({factorId:_mfaFactorId,challengeId:_mfaChallengeId,code});
    if(error){ mfaErr('Código incorreto. Tente de novo.'); _mfaChallengeId=null; return; }
    abrirApp();
  }catch(e){ mfaErr('Não consegui verificar agora.'); }
  finally{ b.disabled=false; b.textContent='Verificar'; }
}

async function carregar(){
  renderFiltros();
  // stats
  try{
    const {data,error}=await SB.rpc('admin_stats');
    if(error) throw error;
    renderKpis(data); renderGrowth(data.usuarios_por_mes||[]);
  }catch(e){ $('#kpis').innerHTML='<div class="empty">Não consegui carregar as estatísticas.<br><small style="color:var(--txs)">'+esc(e.message||'')+'</small><br><small style="color:var(--txs)">Rodou o admin-setup.sql?</small></div>'; $('#growth').innerHTML=''; }
  try{ carregarVisitas(); }catch(e){}
  try{ carregarUso(); }catch(e){}
  try{ carregarAvaliacoesApp(); }catch(e){}
  // profissionais
  try{
    const {data,error}=await SB.rpc('admin_profissionais');
    if(error) throw error;
    PROFS=data||[]; renderProfs(); renderReaprovar(); renderFinanceiro(); renderComprovantes(); renderVencer();
  }catch(e){ $('#plist').innerHTML='<div class="empty">Não consegui carregar os profissionais.<br><small style="color:var(--txs)">'+esc(e.message||'')+'</small></div>'; }
  carregarVencidos();
  carregarExclusoes();
  carregarWaitlist();
  carregarSuporte();
  carregarNewsletterCount();
  carregarAvaliacoesAdmin();
  carregarNoticias();
  carregarBioSite();
}
// ===== NEWSLETTER (contador) =====
async function carregarNewsletterCount(){
  const el=$('#nl-count'); if(!el)return;
  try{ const {data,error}=await SB.rpc('admin_newsletter_count'); if(error)throw error; el.textContent=(data??0)+' inscrito(s)'; }
  catch(e){ el.textContent='— (rode o admin-extras-setup.sql)'; }
  const ol=$('#nl-origem'); if(!ol)return;
  try{
    const {data,error}=await SB.rpc('admin_newsletter_por_origem'); if(error)throw error;
    const nomes={landing:'site (landing)',breve:'tela de contagem (/breve)'};
    ol.innerHTML=(data&&data.length)?('Por origem: '+data.map(o=>(nomes[o.origem]||o.origem)+': <b>'+o.n+'</b>').join(' · ')):'';
  }catch(e){ ol.textContent=''; }
}
// Preenche o comunicado com o e-mail pronto de lançamento (pra revisar e enviar).
function modeloLancamento(){
  const P=t=>'<p style="margin:0 0 14px">'+t+'</p>';
  const d=(typeof diasPraLancamento==='function')?diasPraLancamento():2;
  const quando=d>1?('em '+d+' dias'):(d===1?'amanhã':'hoje');
  const btn='<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px auto"><tr><td style="border-radius:12px;background:#2f7a4d"><a href="https://dichava.app" style="display:inline-block;padding:14px 32px;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px">Ver o que vem por aí</a></td></tr></table>';
  const chip='<div style="text-align:center;margin:2px 0 18px"><span style="display:inline-block;background:#eaf5ee;color:#2f7a4d;font-weight:800;font-size:13px;letter-spacing:.3px;padding:8px 16px;border-radius:999px">🗓️ Lançamento: 5 de agosto</span></div>';
  const html=emailShell('Contagem regressiva',
    '<div style="font-size:22px;font-weight:800;color:#1f3d2b;margin-bottom:6px">Falta pouco 🌱</div>'
    +'<div style="font-size:15px;color:#5a6b58;margin-bottom:16px">O <b>dichava.app</b> chega <b>'+quando+'</b>.</div>'
    +chip
    +P('Depois de <b>8 anos</b> construindo a comunidade Dichavando, está quase no ar o presente que sonhamos pra você: o <b>dichava.app</b>.')
    +P('Mais do que um app, é a <b>Rede dichava</b> — uma rede de cuidado alinhada à redução de danos que <b>conecta você a profissionais</b> que acolhem sem julgamento, e te dá ferramentas pra cuidar de si no seu tempo: diário do dia a dia, modo de apoio pra momentos difíceis e conteúdo com base científica.')
    +P('Guarda a data: <b>5 de agosto</b>. Quando abrir, você será um dos primeiros a entrar. 💚')
    +btn
    +P('Obrigado por caminhar com a gente até aqui. Isso é nosso.')
    +'<div style="font-size:13px;color:#8a9a86;margin-top:6px">— Alexandre e a equipe dichava</div>');
  const s=$('#cm-subject'); if(s)s.value=(typeof wlLancAssunto==='function'?wlLancAssunto():'Falta pouco pro lançamento do dichava 🌱');
  const t=$('#cm-html'); if(t)t.value=html;
  const st=$('#cm-status'); if(st){ st.style.color='var(--txm)'; st.textContent='Modelo de contagem regressiva carregado. Revise e clique em "Enviar teste" antes de enviar pra todos.'; }
}
// ===== ENVIAR COMUNICADO (via Edge Function newsletter-enviar) =====
async function enviarComunicado(teste){
  const subject=($('#cm-subject').value||'').trim();
  const html=($('#cm-html').value||'').trim();
  const st=$('#cm-status');
  if(!subject||!html){ st.textContent='Preencha assunto e mensagem.'; st.style.color='#E5484D'; return; }
  if(!teste && !confirm('Enviar este comunicado para TODOS os inscritos da newsletter?')) return;
  st.style.color='var(--txm)'; st.textContent='Enviando…';
  try{
    const {data,error}=await SB.functions.invoke('newsletter-enviar',{body:{subject,html,teste:!!teste}});
    if(error){ let det=''; try{const b=await error.context.json(); det=b&&((b.erro||b.error||'')+(b.motivo?(' — '+b.motivo):''));}catch(_){}; throw new Error(det||error.message||'erro'); }
    if(data&&data.erro){ throw new Error(data.erro); }
    st.style.color='#2FA35F';
    st.textContent=teste?'✓ Teste enviado pro seu e-mail.':('✓ Enviado! '+((data&&data.enviados)??'?')+' entregues'+(data&&data.falhas?(' · '+data.falhas+' falhas'):'')+'.');
  }catch(e){
    st.style.color='#E5484D';
    st.textContent='Falhou: '+((e&&e.message)||'')+' — confira: função deployada, Verify JWT OFF, e secrets RESEND_API_KEY / EMAIL_FROM / ADMIN_EMAIL configurados.';
  }
}
// ===== BUSCAR / DELETAR USUÁRIO =====
async function buscarUsuario(){
  const q=($('#us-q').value||'').trim(); const box=$('#us-list');
  if(!q){ box.innerHTML=''; return; }
  box.innerHTML='<div class="spin"></div>';
  try{
    const {data,error}=await SB.rpc('admin_buscar_usuario',{p_email:q});
    if(error) throw error;
    const rows=data||[];
    if(!rows.length){ box.innerHTML='<div class="empty" style="padding:12px">Nenhum usuário encontrado.</div>'; return; }
    box.innerHTML=rows.map(u=>`<div class="pcard"><div class="phead"><div style="flex:1;min-width:0">
      <div class="pn">${esc(u.email||'')}</div>
      <div class="pmeta">${esc(u.tipo||'user')} · ${u.confirmado?'✓ confirmado':'⚠ não confirmado'} · ${fmtData(u.criado)}</div>
      </div></div>
      <div class="pacts"><button class="btn dg sm" onclick="delUsuario('${u.id}','${esc(u.email||'')}')">🗑️ Deletar conta</button></div></div>`).join('');
  }catch(e){ box.innerHTML='<div class="empty" style="padding:12px">'+esc(e.message||'')+' — rodou o admin-extras-setup.sql?</div>'; }
}
async function delUsuario(id,email){
  if(!confirm('DELETAR permanentemente a conta '+email+' e todos os dados dela? Não dá pra desfazer.')) return;
  try{
    const {error}=await SB.rpc('admin_deletar_usuario',{p_id:id});
    if(error) throw error;
    toast('Conta removida'); buscarUsuario();
  }catch(e){ toast('Não consegui deletar. Tenta de novo.',1); }
}
// ===== MODERAR AVALIAÇÕES =====
async function carregarAvaliacoesAdmin(){
  const box=$('#av-list'); if(!box)return;
  try{
    const {data,error}=await SB.rpc('admin_avaliacoes');
    if(error) throw error;
    const rows=data||[];
    if(!rows.length){ box.innerHTML='<div class="empty" style="padding:16px">Nenhuma avaliação ainda.</div>'; return; }
    box.innerHTML=rows.map(a=>`<div class="pcard"><div class="phead"><div style="flex:1;min-width:0">
      <div class="pn">${'★'.repeat(Math.max(0,Math.min(5,a.nota||0)))||'—'} <span style="color:var(--txs);font-size:12px">${fmtData(a.criado_em)}</span></div>
      ${a.comentario?`<div class="pmeta" style="white-space:normal">“${esc(a.comentario)}”</div>`:''}
      </div></div>
      <div class="pacts"><button class="btn dg sm" onclick="removerAvaliacao('${a.id}')">Remover</button></div></div>`).join('');
  }catch(e){ box.innerHTML='<div class="empty" style="padding:16px">'+esc(e.message||'')+' — rodou o admin-extras-setup.sql?</div>'; }
}
async function removerAvaliacao(id){
  if(!confirm('Remover esta avaliação?')) return;
  try{ const {error}=await SB.rpc('admin_avaliacao_remover',{p_id:id}); if(error)throw error; toast('Avaliação removida'); carregarAvaliacoesAdmin(); }
  catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
/* ===== NOTÍCIAS / BANNER DO APP ===== */
async function carregarNoticias(){
  const box=document.getElementById('nt-list'); if(!box||!SB)return;
  let rows=[];
  try{ const {data,error}=await SB.from('noticias').select('*').order('ordem',{ascending:true}).order('criado_em',{ascending:false}); if(error)throw error; rows=data||[]; }
  catch(e){ box.innerHTML='<div style="font-size:12.5px;color:var(--txm)">Não consegui carregar. Rodou o <b>noticias-setup.sql</b>? ('+esc(e.message||'')+')</div>'; return; }
  if(!rows.length){ box.innerHTML='<div style="font-size:12.5px;color:var(--txm)">Nenhuma notícia ainda. Adicione a primeira acima.</div>'; return; }
  box.innerHTML=rows.map(n=>`<div style="border-top:1px solid var(--line);padding:9px 0;display:flex;gap:10px;align-items:flex-start">
    <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:13.5px${n.ativo?'':';opacity:.5'}">${esc(n.manchete)}</div>
    <div style="font-size:11.5px;color:var(--txm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(n.fonte||'')}${n.fonte?' · ':''}<a href="${esc(n.link)}" target="_blank" rel="noopener" style="color:var(--v)">${esc(n.link)}</a></div></div>
    <button class="btn ghost sm" onclick="toggleNoticia('${n.id}',${n.ativo?'false':'true'})">${n.ativo?'Ocultar':'Mostrar'}</button>
    <button class="btn dg sm" onclick="removerNoticia('${n.id}')">Excluir</button></div>`).join('');
}
async function addNoticia(){
  const man=(document.getElementById('nt-manchete').value||'').trim();
  const link=(document.getElementById('nt-link').value||'').trim();
  const fonte=(document.getElementById('nt-fonte').value||'').trim();
  const img=(document.getElementById('nt-img').value||'').trim();
  const st=document.getElementById('nt-status');
  if(!man){ st.textContent='Escreva a manchete.'; return; }
  if(!/^https?:\/\//i.test(link)){ st.textContent='O link precisa começar com http:// ou https://'; return; }
  st.textContent='Salvando…';
  try{ const {error}=await SB.from('noticias').insert({manchete:man,link:link,fonte:fonte||null,imagem:img||null,ativo:true}); if(error)throw error;
    document.getElementById('nt-manchete').value=''; document.getElementById('nt-link').value=''; document.getElementById('nt-img').value='';
    var pv=document.getElementById('nt-img-prev'); if(pv)pv.innerHTML='';
    st.textContent='✓ Adicionada ao banner.'; carregarNoticias();
  }catch(e){ st.textContent='Não consegui concluir. Tenta de novo.'+(/(policy|denied|permission)/i.test(e.message||'')?' — você está logado como admin?':''); }
}
/* ===== Recorte/ajuste da imagem da notícia (upload + zoom + posição) ===== */
var _ntc={img:null,natW:0,natH:0,scale:1,base:1,x:0,y:0,W:340,H:147,drag:null};
function ntCropOpen(input){
  var f=input.files&&input.files[0]; if(!f){ return; }
  var url=URL.createObjectURL(f);
  var im=new Image();
  im.onload=function(){
    var frame=document.getElementById('nt-crop');
    _ntc.img=im; _ntc.natW=im.naturalWidth; _ntc.natH=im.naturalHeight;
    _ntc.W=frame.clientWidth||340; _ntc.H=Math.round(_ntc.W/(1200/520)); frame.style.height=_ntc.H+'px';
    _ntc.base=Math.max(_ntc.W/_ntc.natW,_ntc.H/_ntc.natH); _ntc.scale=_ntc.base;
    _ntc.x=(_ntc.W-_ntc.natW*_ntc.scale)/2; _ntc.y=(_ntc.H-_ntc.natH*_ntc.scale)/2;
    var el=document.getElementById('nt-crop-img'); el.src=url;
    document.getElementById('nt-zoom').value=1;
    document.getElementById('nt-crop-wrap').style.display='block';
    ntCropApply(); ntCropBind();
  };
  im.src=url; input.value='';
}
function ntCropApply(){
  var minX=_ntc.W-_ntc.natW*_ntc.scale, minY=_ntc.H-_ntc.natH*_ntc.scale;
  if(_ntc.x>0)_ntc.x=0; if(_ntc.x<minX)_ntc.x=minX;
  if(_ntc.y>0)_ntc.y=0; if(_ntc.y<minY)_ntc.y=minY;
  var el=document.getElementById('nt-crop-img');
  el.style.width=(_ntc.natW*_ntc.scale)+'px'; el.style.height=(_ntc.natH*_ntc.scale)+'px';
  el.style.left=_ntc.x+'px'; el.style.top=_ntc.y+'px';
}
function ntCropZoom(v){
  var nv=parseFloat(v)||1, ns=_ntc.base*nv;
  var cx=(_ntc.W/2-_ntc.x)/_ntc.scale, cy=(_ntc.H/2-_ntc.y)/_ntc.scale;
  _ntc.scale=ns; _ntc.x=_ntc.W/2-cx*ns; _ntc.y=_ntc.H/2-cy*ns; ntCropApply();
}
function ntCropBind(){
  var frame=document.getElementById('nt-crop'); if(frame._bound)return; frame._bound=1;
  frame.addEventListener('pointerdown',function(e){ _ntc.drag={x:e.clientX,y:e.clientY,ox:_ntc.x,oy:_ntc.y}; try{frame.setPointerCapture(e.pointerId);}catch(_){}; frame.style.cursor='grabbing'; });
  frame.addEventListener('pointermove',function(e){ if(!_ntc.drag)return; _ntc.x=_ntc.drag.ox+(e.clientX-_ntc.drag.x); _ntc.y=_ntc.drag.oy+(e.clientY-_ntc.drag.y); ntCropApply(); });
  frame.addEventListener('pointerup',function(){ _ntc.drag=null; frame.style.cursor='grab'; });
  frame.addEventListener('pointercancel',function(){ _ntc.drag=null; });
}
function ntCropCancel(){ document.getElementById('nt-crop-wrap').style.display='none'; _ntc.img=null; }
async function ntCropUse(){
  if(!_ntc.img){ return; }
  var st=document.getElementById('nt-status');
  var k=1200/_ntc.W, cw=1200, ch=Math.round(_ntc.H*k);
  var cv=document.createElement('canvas'); cv.width=cw; cv.height=ch;
  var ctx=cv.getContext('2d'); ctx.fillStyle='#0d130f'; ctx.fillRect(0,0,cw,ch);
  ctx.drawImage(_ntc.img, _ntc.x*k, _ntc.y*k, _ntc.natW*_ntc.scale*k, _ntc.natH*_ntc.scale*k);
  try{
    st.textContent='Enviando imagem…';
    var blob=await new Promise(function(res){ cv.toBlob(res,'image/jpeg',0.85); });
    var file=new File([blob],'noticia-'+Date.now()+'.jpg',{type:'image/jpeg'});
    var url=await _uploadBlog(file);
    document.getElementById('nt-img').value=url;
    document.getElementById('nt-img-prev').innerHTML='<img src="'+esc(url)+'" style="width:100%;max-width:340px;border-radius:10px;display:block">';
    document.getElementById('nt-crop-wrap').style.display='none';
    st.textContent='✓ Imagem pronta. Agora clique em "Adicionar ao banner".';
  }catch(e){ st.textContent='Erro no upload: '+((e&&e.message)||e); }
}
async function toggleNoticia(id,ativo){
  try{ const {error}=await SB.from('noticias').update({ativo:ativo}).eq('id',id); if(error)throw error; carregarNoticias(); }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
async function removerNoticia(id){
  if(!confirm('Excluir esta notícia do banner?')) return;
  try{ const {error}=await SB.from('noticias').delete().eq('id',id); if(error)throw error; toast('Notícia excluída'); carregarNoticias(); }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
/* ===== LINK NA BIO (DICHAVANDO) ===== */
let _bio={nome:'',subtitulo:'',tema:'verde',cor:'',links:[],faq:[]}, _bioReady=false;
function bioVal(id){const el=document.getElementById(id);return el?el.value.trim():'';}
function bioColeta(){ _bio.nome=bioVal('bio-nome'); _bio.subtitulo=bioVal('bio-subt'); const c=document.getElementById('bio-cor'); _bio.cor=c?c.value:''; }
function bioPush(){ bioColeta(); const f=document.getElementById('bio-frame'); if(f&&f.contentWindow&&_bioReady){ try{ f.contentWindow.postMessage({type:'bio-site-preview',config:_bio},'*'); }catch(e){} } }
function bioTemasRender(){ const box=document.getElementById('bio-temas'); if(!box)return;
  const temas=[['verde','#123A24'],['floresta','#0F5132'],['roxo','#2d1f52'],['noite','#101820'],['claro','#DFF3E4']];
  box.innerHTML=temas.map(t=>`<button aria-label="Escolher tema" type="button" title="${t[0]}" onclick="bioSetTema('${t[0]}')" class="bio-sw${_bio.tema===t[0]?' on':''}" style="background:${t[1]}"></button>`).join(''); }
function bioSetTema(t){ _bio.tema=t; bioTemasRender(); bioPush(); }
function bioLinksRender(){ const box=document.getElementById('bio-links'); if(!box)return;
  box.innerHTML=(_bio.links||[]).map((l,i)=>`<div class="bio-lk">
    <input class="bio-emoji" value="${esc(l.icone||'')}" onchange="bioUpd(${i},'icone',this.value)" placeholder="🔗">
    <input class="bio-i2" value="${esc(l.titulo||'')}" oninput="bioUpd(${i},'titulo',this.value)" placeholder="Título">
    <input class="bio-i2" value="${esc(l.url||'')}" oninput="bioUpd(${i},'url',this.value)" placeholder="link ou @perfil">
    <button aria-label="Excluir" title="Excluir" class="btn dg sm" onclick="bioDel(${i})">✕</button></div>`).join(''); }
function bioUpd(i,k,v){ if(_bio.links[i]){ _bio.links[i][k]=v; bioPush(); } }
function bioAddLink(){ _bio.links.push({icone:'🔗',titulo:'',url:''}); bioLinksRender(); bioPush(); }
function bioDel(i){ _bio.links.splice(i,1); bioLinksRender(); bioPush(); }
function bioFaqRender(){ const box=document.getElementById('bio-faq'); if(!box)return;
  box.innerHTML=(_bio.faq||[]).map((f,i)=>`<div style="border:1px solid var(--line);border-radius:10px;padding:9px;margin-bottom:8px;background:var(--card2)">
    <div style="display:flex;gap:6px;align-items:center"><input class="bio-i2" value="${esc(f.q||'')}" oninput="bioFaqUpd(${i},'q',this.value)" placeholder="Pergunta"><button aria-label="Excluir" title="Excluir" class="btn dg sm" onclick="bioFaqDel(${i})">✕</button></div>
    <textarea class="bio-i2" style="margin-top:6px;min-height:56px;font-family:inherit" oninput="bioFaqUpd(${i},'a',this.value)" placeholder="Resposta">${esc(f.a||'')}</textarea></div>`).join(''); }
function bioFaqUpd(i,k,v){ if(_bio.faq[i]){ _bio.faq[i][k]=v; bioPush(); } }
function bioAddFaq(){ if(!Array.isArray(_bio.faq))_bio.faq=[]; _bio.faq.push({q:'',a:''}); bioFaqRender(); bioPush(); }
function bioFaqDel(i){ _bio.faq.splice(i,1); bioFaqRender(); bioPush(); }
function bioFill(){ const s=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v||'';}; s('bio-nome',_bio.nome); s('bio-subt',_bio.subtitulo); const c=document.getElementById('bio-cor'); if(c)c.value=_bio.cor||'#8FE06B'; }
async function carregarBioSite(){
  if(!SB)return;
  try{ const {data}=await SB.from('bio_site').select('dados').eq('id',1).maybeSingle(); if(data&&data.dados&&Object.keys(data.dados).length)_bio=Object.assign({nome:'',subtitulo:'',tema:'verde',cor:'',links:[],faq:[]},data.dados); }catch(e){}
  if(!_bio.nome)_bio.nome='Dichavando';
  if(!_bio.subtitulo)_bio.subtitulo='Redução de danos, sem julgamento 🌱';
  if(!Array.isArray(_bio.links)||!_bio.links.length)_bio.links=[{icone:'📸',titulo:'Instagram',url:'@dichavandoard',destaque:true},{icone:'🌱',titulo:'Conhecer o dichava.app',url:'https://dichava.app/landing/'}];
  if(!Array.isArray(_bio.faq)||!_bio.faq.length)_bio.faq=[{q:'O que é redução de danos?',a:'É uma abordagem de cuidado que encontra a pessoa onde ela está, sem exigir a abstinência como porta de entrada — com informação, acolhimento e autonomia.'},{q:'O dichava.app é gratuito?',a:'Sim, o app para quem usa é 100% gratuito.'}];
  bioFill(); bioTemasRender(); bioLinksRender(); bioFaqRender(); bioPush();
}
async function salvarBioSite(){
  bioColeta(); const st=document.getElementById('bio-status'); st.textContent='Salvando…';
  try{ const {error}=await SB.from('bio_site').upsert({id:1,dados:_bio,atualizado_em:new Date().toISOString()}); if(error)throw error; st.textContent='✓ Publicado em dichava.app/dichavando'; }
  catch(e){ st.textContent='Não consegui concluir. Tenta de novo.'+(/(policy|denied|permission)/i.test(e.message||'')?' — você está logado como admin?':''); }
}
function bioCopiar(){ try{ navigator.clipboard.writeText('https://dichava.app/dichavando'); toast('Link copiado'); }catch(e){ toast('https://dichava.app/dichavando'); } }
window.addEventListener('message',function(e){ if(e.data&&e.data.type==='bio-site-ready'){ _bioReady=true; bioPush(); } });
let WL=[], _wlFiltro='pendente';
async function carregarWaitlist(){
  try{
    const {data,error}=await SB.rpc('admin_waitlist');
    if(error) throw error;
    WL=data||[]; renderWlFiltros(); renderWaitlist(); renderWlFunnel();
  }catch(e){
    $('#wl-list').innerHTML='<div class="empty">Não consegui carregar a lista de espera.<br><small style="color:var(--txs)">'+esc(e.message||'')+' — rodou o admin-waitlist-setup.sql?</small></div>';
    $('#wl-filters').innerHTML=''; $('#wl-count').textContent='';
  }
}
const WL_ST={pendente:{l:'Pendente',c:'a'},contato:{l:'Em contato',c:'b'},liberado:{l:'Liberado',c:'v'},recusado:{l:'Recusado',c:'e'}};
// ===== FUNIL DA LISTA DE ESPERA =====
function renderWlFunnel(){
  const box=$('#wl-funnel'); if(!box)return;
  const total=WL.length; if(!total){ box.innerHTML=''; return; }
  const cont=k=>WL.filter(w=>(w.status||'pendente')===k).length;
  const pend=cont('pendente'),ct=cont('contato'),lib=cont('liberado'),rec=cont('recusado');
  const conv=total?Math.round((lib/total)*100):0;
  const cards=[
    {l:'Na lista (total)',v:total,d:'profissionais interessados',dot:'#4C8DF6',hl:true},
    {l:'Pendentes',v:pend,d:'ainda não contatados',dot:'#F5A623'},
    {l:'Em contato',v:ct,d:'conversa iniciada',dot:'#8B6FE0'},
    {l:'Liberados',v:lib,d:conv+'% de conversão',dot:'#2FA35F',hl:true},
    {l:'Recusados',v:rec,d:'não seguiram',dot:'#E5484D'},
  ];
  box.innerHTML=cards.map(c=>`<div class="kpi ${c.hl?'hl':''}"><div class="kl"><span class="dot" style="background:${c.dot}"></span>${c.l}</div><div class="kv">${c.v}</div><div class="kd">${c.d}</div></div>`).join('');
}
function renderWlFiltros(){
  const cont=k=>WL.filter(w=>(w.status||'pendente')===k).length;
  const fs=[['pendente','Pendentes ('+cont('pendente')+')'],['contato','Em contato ('+cont('contato')+')'],['liberado','Liberados ('+cont('liberado')+')'],['recusado','Recusados ('+cont('recusado')+')'],['todos','Todos ('+WL.length+')']];
  $('#wl-filters').innerHTML=fs.map(([k,l])=>`<button class="ft ${_wlFiltro===k?'on':''}" onclick="setWlFiltro('${k}')">${l}</button>`).join('');
  $('#wl-count').textContent=WL.length?('· '+WL.length+' cadastro(s)'):'';
}
function setWlFiltro(f){ _wlFiltro=f; renderWlFiltros(); renderWaitlist(); }
// Primeiro nome (pra deixar a mensagem pessoal)
function wlFirst(nome){ return String(nome||'').trim().split(/\s+/)[0]||''; }
// Mensagem direta pronta pra quem já escolheu iniciar a plataforma
function wlMsg(w){
  const oi = wlFirst(w.nome) ? ('Oi, '+wlFirst(w.nome)+'!') : 'Oi!';
  return oi+' Tudo bem? Aqui é o Alexandre, fundador da Rede Dichava.\n\n'
    +'A partir de agora você já está quase dentro do projeto. Antes de qualquer coisa, queria te convidar para conhecer a plataforma com calma. A ideia é que você teste tudo antes de cadastrar seu perfil na Rede.\n\n'
    +'Você pode acessar as duas versões em modo demonstração, sem precisar criar uma conta:\n\n'
    +'🧑‍⚕️ Painel do profissional:\nhttps://dichava.app/clinica/?demo=1\n\n'
    +'📱 App do paciente:\nhttps://dichava.app/?demo=1\n\n'
    +'Explora, clica em tudo e vê se a proposta conversa com a sua forma de cuidar. Se gostar, é só criar sua conta pelo próprio painel que a gente conversa sobre os próximos passos.\n\n'
    +'O *lançamento oficial será no dia 5 de agosto*, uma data muito especial para nós: a *Dichavando completa 8 anos*. Depois de todos esses anos produzindo conteúdo e construindo uma comunidade, esse aplicativo é o presente que queremos entregar para quem acompanha nosso trabalho — uma ferramenta pensada para fortalecer uma clínica mais ética, humana e alinhada à redução de danos.\n\n'
    +'Vai ser *muito bom ter você com a gente* nessa nova jornada. 💚';
}
// Reengajar quem entrou na lista de espera e não respondeu (status pendente)
function wlMsgReengajar(w){
  const oi = wlFirst(w.nome) ? ('Oi, '+wlFirst(w.nome)+'!') : 'Oi!';
  return oi+' Aqui é o Alexandre, do dichava 🌱\n\n'
    +'Você entrou na nossa lista de espera da rede de profissionais há um tempo e eu não quis deixar passar sem te dar um retorno de verdade.\n\n'
    +'A gente está abrindo acesso aos poucos, com curadoria, pra montar uma rede realmente alinhada à redução de danos — e o seu perfil faz sentido aqui.\n\n'
    +'Ainda tem interesse em participar? Se sim, te explico rapidinho como funciona e já te libero pra testar, sem compromisso. Se não for o momento, tudo bem também — é só me avisar 💚';
}
// Check-in com profissional que já está usando o painel (testando ou ativo)
function profMsgCheckin(p){
  const nm=wlFirst(p.nome); const oi = nm ? ('Oi, '+nm+'!') : 'Oi!';
  return oi+' Tudo em paz? 🙌\n\n'
    +'Faz um tempinho que você está com acesso ao painel e eu queria muito saber como está sendo pra você. Conseguiu dar uma explorada? Teve alguma dificuldade, algo que travou ou que você sentiu falta?\n\n'
    +'Seu retorno agora vale ouro — é com base nele que a gente ajusta as coisas antes do lançamento oficial (dia *5 de agosto*). Pode ser bem sincero, viu? Crítica me ajuda mais que elogio 😄\n\n'
    +'E se quiser uma mãozinha com qualquer parte (agenda, prontuário, perfil), é só me chamar por aqui. Abraço 💚';
}
// ===== E-MAIL (enviado direto pelo Resend via edge function admin-email) =====
function emailShell(label,inner){
  return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>'
    +'<body style="margin:0;padding:0;background-color:#eef2ea">'
    +'<div style="margin:0;padding:26px 12px;background-color:#eef2ea;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Helvetica,Arial,sans-serif">'
    +'<div style="max-width:460px;margin:0 auto;background-color:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e6ece7">'
    +'<div style="background-color:#1f3d2b;padding:28px 24px;text-align:center">'
    +'<div style="font-size:27px;font-weight:800;color:#ffffff;letter-spacing:.3px">dichava<span style="color:#f0a742">.app</span></div>'
    +'<div style="color:#a9c6b6;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;margin-top:7px">'+label+'</div></div>'
    +'<div style="background-color:#ffffff;padding:30px 28px 20px;color:#243024;font-size:15px;line-height:1.7;text-align:left">'+inner+'</div>'
    +'<div style="background-color:#ffffff;padding:16px 24px 24px;text-align:center;color:#8a9a86;font-size:12px;border-top:1px solid #eef1ea">Feito com cuidado pela <b style="color:#2f5740">Rede Dichava</b><br><span style="color:#aab6a6">dichava.app</span></div>'
    +'</div></div></body></html>';
}
function checkinHtml(nome){
  const nm=wlFirst(nome); const oi=nm?('Oi, '+nm+'!'):'Oi!';
  const P=t=>'<p style="margin:0 0 14px">'+t+'</p>';
  return emailShell('Painel dos profissionais',
    '<div style="font-size:20px;font-weight:800;color:#1f3d2b;margin-bottom:14px">'+oi+'</div>'
    +P('Tudo em paz? Faz um tempinho que você está com acesso ao painel e eu queria muito saber como está sendo pra você.')
    +P('Conseguiu dar uma explorada? Teve alguma dificuldade, algo que travou ou que você sentiu falta?')
    +P('Seu retorno agora vale ouro — é com base nele que a gente ajusta as coisas antes do lançamento oficial (5 de agosto). Pode ser bem sincero: crítica ajuda mais que elogio 😄')
    +P('E se quiser uma mãozinha com qualquer parte (agenda, prontuário, perfil), é só responder este e-mail.')
    +P('Um abraço,<br><b>Alexandre</b> — dichava.app 💚'));
}
function _fxErr(error){ let det=''; try{ return error.context.json().then(b=>(b&&(b.erro||b.motivo))||error.message||'erro'); }catch(_){ } return Promise.resolve(error.message||'erro'); }
// ===== LEMBRETE DE LANÇAMENTO (lista de espera "em contato" sem conta) =====
const _LANC=new Date('2026-08-05T00:00:00-03:00');
function diasPraLancamento(){ return Math.ceil((_LANC-new Date())/864e5); }
// True se já existe conta de profissional com o mesmo e-mail (ou telefone) da pessoa da lista.
function wlTemConta(w){
  const em=(w.email||'').trim().toLowerCase();
  const tel=(w.whatsapp||'').replace(/\D/g,'');
  return (PROFS||[]).some(p=>{
    const pe=(p.email||'').trim().toLowerCase();
    const pt=(p.telefone||'').replace(/\D/g,'');
    if(em&&pe&&pe===em) return true;
    if(tel.length>=10&&pt.length>=10&&pt.slice(-11)===tel.slice(-11)) return true;
    return false;
  });
}
function wlLancAssunto(){ const d=diasPraLancamento(); return d>1?('Faltam '+d+' dias pro lançamento do dichava 🌱'):(d===1?'É amanhã o lançamento do dichava 🌱':(d===0?'É hoje: dichava.app no ar 🌱':'O dichava.app já está no ar 🌱')); }
function wlMsgLancamento(w){
  const oi=wlFirst(w.nome)?('Oi, '+wlFirst(w.nome)+'!'):'Oi!';
  const d=diasPraLancamento();
  const quando=d>1?('Faltam *'+d+' dias* pro lançamento'):(d===1?'É *amanhã* o lançamento':(d===0?'É *hoje* o lançamento':'O lançamento já começou'));
  return oi+' Aqui é o Alexandre, do dichava 🌱\n\n'
    +quando+' oficial do dichava.app — dia *5 de agosto*, quando a Dichavando completa *8 anos*.\n\n'
    +'A gente já se falou por aqui e seu perfil combina demais com a rede. Falta só um passo: *criar sua conta no painel* pra você já entrar com a gente na largada.\n\n'
    +'👉 https://dichava.app/clinica/?criar\n\n'
    +'São *7 dias grátis* pra testar tudo, sem cadastrar cartão. Qualquer dúvida, é só me chamar por aqui. Bora? 💚';
}
function lembreteLancamentoHtml(nome){
  const nm=wlFirst(nome); const oi=nm?('Oi, '+nm+'!'):'Oi!';
  const d=diasPraLancamento();
  const quando=d>1?('Faltam <b>'+d+' dias</b> pro lançamento'):(d===1?'É <b>amanhã</b> o lançamento':(d===0?'É <b>hoje</b> o lançamento':'O lançamento já começou'));
  const P=t=>'<p style="margin:0 0 14px">'+t+'</p>';
  const btn='<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px auto"><tr><td style="border-radius:12px;background:#2f7a4d"><a href="https://dichava.app/clinica/?criar" style="display:inline-block;padding:14px 30px;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px">Criar minha conta</a></td></tr></table>';
  return emailShell('Rede de profissionais',
    '<div style="font-size:20px;font-weight:800;color:#1f3d2b;margin-bottom:14px">'+oi+'</div>'
    +P(quando+' oficial do <b>dichava.app</b> — dia <b>5 de agosto</b>, quando a Dichavando completa 8 anos.')
    +P('A gente já se falou e seu perfil combina demais com a rede. Falta só um passo: criar sua conta no painel pra você já entrar com a gente na largada.')
    +P('São <b>7 dias grátis</b> pra testar tudo, sem cadastrar cartão.')
    +btn
    +P('Qualquer dúvida, é só responder este e-mail. Um abraço,<br><b>Alexandre</b> — dichava.app 💚'));
}
async function enviarLembreteLancamento(){
  // só quem está em contato, sem conta e que AINDA NÃO recebeu o lembrete
  const list=WL.filter(w=>(w.status||'pendente')==='contato' && w.email && !wlTemConta(w) && !w.lembrete_em);
  if(!list.length){toast('Ninguém pendente de lembrete 👍 (todos já receberam ou já criaram conta).',0);return;}
  if(!confirm('Enviar o lembrete de lançamento por e-mail para '+list.length+' pessoa(s) que ainda NÃO receberam?\n\nAs respostas caem no seu e-mail.'))return;
  toast('Enviando '+list.length+' e-mails…');
  try{
    const assunto=wlLancAssunto();
    const messages=list.map(w=>({to:w.email,subject:assunto,html:lembreteLancamentoHtml(w.nome)}));
    const{data,error}=await SB.functions.invoke('admin-email',{body:{messages}});
    if(error){ throw new Error(await _fxErr(error)); }
    if(data&&data.erro)throw new Error(typeof data.erro==='string'?data.erro:JSON.stringify(data.erro));
    const falhou=(data&&data.falhas_emails)||[];
    if(falhou.length)console.warn('Falharam:',falhou);
    // marca como "lembrete enviado" só quem NÃO falhou (assim reenviar pega só quem faltou)
    const okList=list.filter(w=>!falhou.includes(w.email));
    if(okList.length){ try{ await SB.rpc('admin_waitlist_lembrete',{p_ids:okList.map(w=>w.id),p_marcar:true}); const agora=new Date().toISOString(); okList.forEach(w=>w.lembrete_em=agora); }catch(e){ console.warn('Não marquei o lembrete (rodou o waitlist-lembrete-setup.sql?):',e.message||e); } }
    renderWlFiltros(); renderWaitlist(); renderWlFunnel();
    toast('✓ '+((data&&data.enviados)??okList.length)+' enviado(s)'+(data&&data.falhas?(' · '+data.falhas+' falha(s) (ver console)'):''));
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
async function moverQuemCriouConta(){
  const alvo=WL.filter(w=>['contato','pendente'].includes(w.status||'pendente') && wlTemConta(w));
  if(!alvo.length){toast('Ninguém em contato/pendente já com conta criada 👍',0);return;}
  if(!confirm(alvo.length+' pessoa(s) da lista já criaram conta. Mover para "Liberados"?'))return;
  let ok=0;
  for(const w of alvo){ try{ const{error}=await SB.rpc('admin_waitlist_status',{p_id:w.id,p_status:'liberado'}); if(!error){w.status='liberado';ok++;} }catch(e){} }
  renderWlFiltros(); renderWaitlist(); renderWlFunnel();
  toast('✓ '+ok+' movido(s) para Liberados');
}
async function enviarCheckinEmail(id){
  const p=PROFS.find(x=>x.id===id); if(!p||!p.email){toast('Este profissional não tem e-mail.',1);return;}
  if(!confirm('Enviar o e-mail de check-in para '+(p.nome||'este profissional')+'?\n\n'+p.email+'\n\nAs respostas caem no seu e-mail.'))return;
  toast('Enviando…');
  try{
    const{data,error}=await SB.functions.invoke('admin-email',{body:{to:p.email,subject:'Como está sendo o painel pra você? 💚',html:checkinHtml(p.nome)}});
    if(error){ throw new Error(await _fxErr(error)); }
    if(data&&data.erro)throw new Error(typeof data.erro==='string'?data.erro:JSON.stringify(data.erro));
    toast('✓ Check-in enviado por e-mail');
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
async function enviarLembreteRenov(id){
  const p=PROFS.find(x=>x.id===id); if(!p){toast('Profissional não encontrado.',1);return;}
  if(!p.acesso_ate){ toast('Este profissional não tem data de vencimento (acesso_ate).',4000); return; }
  const tipo = ehRecorrente(p)?'recorrente':'pix';
  const rot = tipo==='recorrente'?'renovação automática (recorrente)':'Pix / manual';
  const d=diasAte(p.acesso_ate);
  const quando = d>1?('vence em '+d+' dias'):(d===1?'vence amanhã':(d===0?'vence hoje':'venceu há '+(-d)+' dia(s)'));
  if(!confirm('Enviar lembrete de renovação para '+(p.nome||'este profissional')+'?\n\nTipo: '+rot+'\nSituação: '+quando+'\nVai por e-mail e push (se tiver aparelho).'))return;
  toast('Enviando…');
  try{
    const{data,error}=await SB.functions.invoke('lembrete-renovacao',{body:{modo:'individual',prof_id:id,tipo}});
    if(error){ throw new Error(await _fxErr(error)); }
    if(data&&data.ok===false)throw new Error(typeof data.erro==='string'?data.erro:JSON.stringify(data.erro));
    toast('✓ Lembrete enviado ('+((data&&data.email)||'ok')+')');
  }catch(e){ toast('Não consegui enviar. Confira se a função lembrete-renovacao está publicada.',5000); }
}
async function enviarCheckinTodosTeste(){
  const list=PROFS.filter(p=>ehTrial(p)&&p.email);
  if(!list.length){toast('Ninguém em teste com e-mail.',1);return;}
  if(!confirm('Enviar o e-mail de check-in para '+list.length+' profissional(is) em teste?\n\nCada um recebe com o próprio nome. As respostas caem no seu e-mail.'))return;
  toast('Enviando '+list.length+' e-mails…');
  try{
    const messages=list.map(p=>({to:p.email,subject:'Como está sendo o painel pra você? 💚',html:checkinHtml(p.nome)}));
    const{data,error}=await SB.functions.invoke('admin-email',{body:{messages}});
    if(error){ throw new Error(await _fxErr(error)); }
    if(data&&data.erro)throw new Error(typeof data.erro==='string'?data.erro:JSON.stringify(data.erro));
    if(data&&data.falhas_emails&&data.falhas_emails.length)console.warn('Falharam:',data.falhas_emails);
    toast('✓ '+((data&&data.enviados)??list.length)+' enviado(s)'+(data&&data.falhas?(' · '+data.falhas+' falha(s) (ver console)'):''));
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
function renderWaitlist(){
  // barra de ações em massa
  const semConta=WL.filter(w=>(w.status||'pendente')==='contato'&&w.email&&!wlTemConta(w)&&!w.lembrete_em).length;
  const comConta=WL.filter(w=>['contato','pendente'].includes(w.status||'pendente')&&wlTemConta(w)).length;
  const wb=$('#wl-bulk'); if(wb){ let b=''; if(comConta)b+='<button class="btn ghost sm" onclick="moverQuemCriouConta()">🔎 Já criaram conta → Liberados ('+comConta+')</button>'; if(semConta)b+='<button class="btn ghost sm" onclick="enviarLembreteLancamento()">📧 Lembrete de lançamento (em contato, sem conta) ('+semConta+')</button>'; wb.innerHTML=b; }
  let list=WL.filter(w=>_wlFiltro==='todos'?true:(w.status||'pendente')===_wlFiltro);
  if(!list.length){ $('#wl-list').innerHTML='<div class="empty">Nenhum cadastro '+(_wlFiltro==='todos'?'':'“'+(WL_ST[_wlFiltro]?WL_ST[_wlFiltro].l.toLowerCase():_wlFiltro)+'”')+' por aqui.</div>'; return; }
  $('#wl-list').innerHTML=list.map(w=>{
    const st=WL_ST[w.status||'pendente']||WL_ST.pendente;
    const stw=w.status||'pendente';
    const temConta=wlTemConta(w);
    // Mensagem certa por situação:
    //  • pendente (não respondeu) → reengajamento
    //  • em contato e ainda SEM conta → lembrete de lançamento (criar conta)
    //  • demais → convite completo com links de demonstração
    let txt, assunto;
    if(stw==='pendente'){ txt=wlMsgReengajar(w); assunto='Seu lugar na rede dichava ainda está guardado 🌱'; }
    else if(stw==='contato' && !temConta){ txt=wlMsgLancamento(w); assunto=wlLancAssunto(); }
    else { txt=wlMsg(w); assunto='Seu acesso à Rede Dichava 💚'; }
    const msgWa=encodeURIComponent(txt);                    // com *negrito* do WhatsApp
    const msgMail=encodeURIComponent(txt.replace(/\*/g,'')); // sem asteriscos no e-mail
    const wa=w.whatsapp?('<a class="btn wa sm" href="https://wa.me/55'+String(w.whatsapp).replace(/\D/g,'')+'?text='+msgWa+'" target="_blank" rel="noopener" onclick="wlTocado(\''+w.id+'\')">💬 WhatsApp</a>'):'';
    const mail=w.email?('<a class="btn ghost sm" href="mailto:'+esc(w.email)+'?subject='+encodeURIComponent(assunto)+'&body='+msgMail+'" onclick="wlTocado(\''+w.id+'\')">✉️ E-mail</a>'):'';
    const chips=[`<span class="chip ${st.c}">${st.l}</span>`];
    if(temConta)chips.push('<span class="chip v">✅ já criou conta</span>');
    if(w.lembrete_em)chips.push('<span class="chip b">📧 lembrete '+fmtData(w.lembrete_em)+'</span>');
    if(w.plano)chips.push('<span class="chip b">'+esc(w.plano)+'</span>');
    if(w.cidade)chips.push('<span class="chip">'+esc(w.cidade)+'</span>');
    if(w.atendimento)chips.push('<span class="chip">'+esc(w.atendimento)+'</span>');
    const meta=[w.registro,w.especialidade].filter(Boolean).map(esc).join(' · ');
    const acts=[];
    if((w.status||'pendente')!=='contato')acts.push(`<button class="btn ghost sm" onclick="wlStatus('${w.id}','contato')">Marcar em contato</button>`);
    if((w.status||'pendente')!=='liberado')acts.push(`<button class="btn wv sm" onclick="wlStatus('${w.id}','liberado')">✓ Liberado</button>`);
    if((w.status||'pendente')!=='pendente')acts.push(`<button class="btn ghost sm" onclick="wlStatus('${w.id}','pendente')">← Pendente</button>`);
    if((w.status||'pendente')!=='recusado')acts.push(`<button class="btn dg sm" onclick="wlStatus('${w.id}','recusado')">Recusar</button>`);
    return `<div class="pcard">
      <div class="phead">
        <div class="pav">${initials(w.nome)}</div>
        <div style="flex:1;min-width:0">
          <div class="pn">${esc(w.nome||'Sem nome')}</div>
          <div class="pmeta">${meta||'—'}</div>
          <div class="pmeta"><a href="mailto:${esc(w.email||'')}" style="color:var(--v)">${esc(w.email||'')}</a> · ${esc(w.whatsapp||'')} · ${fmtData(w.criado_em)}</div>
        </div>
      </div>
      ${w.mensagem?`<div style="font-size:13.5px;color:var(--txs);background:#0f1a14;border-radius:10px;padding:9px 12px;margin:8px 0">“${esc(w.mensagem)}”</div>`:''}
      <div class="chips" style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0">${chips.join('')}</div>
      <div class="acts" style="display:flex;flex-wrap:wrap;gap:8px">${wa}${mail}${acts.join('')}</div>
    </div>`;
  }).join('');
}
async function wlStatus(id,status){
  try{
    const {error}=await SB.rpc('admin_waitlist_status',{p_id:id,p_status:status});
    if(error) throw error;
    const w=WL.find(x=>x.id===id); if(w)w.status=status;
    renderWlFiltros(); renderWaitlist(); renderWlFunnel(); toast('Atualizado');
  }catch(e){ toast('Não consegui atualizar. Tenta de novo.',1); }
}
// Ao clicar em WhatsApp/E-mail, marca "em contato" (só se ainda estava pendente),
// pra você acompanhar quem já foi abordado dos 41 — sem re-renderizar na cara.
function wlTocado(id){
  const w=WL.find(x=>x.id===id);
  if(!w || (w.status && w.status!=='pendente')) return;
  w.status='contato';
  SB.rpc('admin_waitlist_status',{p_id:id,p_status:'contato'}).catch(()=>{});
}

/* ===== SUPORTE (admin) ===== */
function setTb(id,n){var el=document.getElementById(id);if(!el)return;if(n>0){el.textContent=n;el.style.display='';}else{el.style.display='none';}}
/* ===== Banners do blog ===== */
let _banners=[], _bnImg=null;
const _BN_DOT={app:'#12894e',cuidado:'#0e7490',pro:'#6d28d9'};
function bnImgRender(){ const pv=document.getElementById('bn-img-prev'); if(pv) pv.innerHTML=_bnImg?`<img src="${esc(_bnImg)}" style="width:100%;max-width:360px;border-radius:10px;display:block;margin-bottom:6px;aspect-ratio:1600/320;object-fit:cover">`:''; }
async function bnImgSel(input){ const f=input.files&&input.files[0]; if(!f)return; const st=document.getElementById('bn-status'); try{ if(st)st.textContent='Enviando imagem…'; _bnImg=await _uploadBlog(f); const u=document.getElementById('bn-imgurl'); if(u)u.value=_bnImg; bnImgRender(); if(st)st.textContent=''; }catch(e){ if(st)st.textContent='Erro no upload: '+((e&&e.message)||e); } input.value=''; }
function bnImgRm(){ _bnImg=null; const u=document.getElementById('bn-imgurl'); if(u)u.value=''; bnImgRender(); }
async function carregarBanners(){
  const box=document.getElementById('bn-list'); if(!box||!SB)return;
  try{ const{data,error}=await SB.from('blog_banners').select('*').order('ordem',{ascending:true}); if(error)throw error; _banners=data||[]; renderBannerList(); }
  catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">'+esc(e.message||'erro')+' — rodou o blog-banners-setup.sql?</div>'; }
}
function renderBannerList(){
  const box=document.getElementById('bn-list'); if(!box)return;
  if(!_banners.length){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Nenhum banner cadastrado. O blog está usando os banners padrão.</div>'; return; }
  box.innerHTML=_banners.map(b=>`<div style="display:flex;align-items:center;gap:10px;padding:10px 6px;border-bottom:1px solid var(--line)">
    ${b.imagem?`<img src="${esc(b.imagem)}" style="width:64px;height:32px;object-fit:cover;border-radius:6px;flex:none">`:`<span style="width:12px;height:12px;border-radius:50%;flex:none;background:${_BN_DOT[b.cor]||'#12894e'}"></span>`}
    <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:13.5px">${esc(b.titulo)}${b.imagem?' <span style="font-weight:600;color:var(--txm);font-size:11px">(imagem)</span>':''}</div><div style="font-size:11.5px;color:var(--txm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.url||'')} · ${b.ativo?'ativo':'inativo'}</div></div>
    <button class="btn ghost sm" onclick="editarBanner('${b.id}')">Editar</button>
    <button class="btn ghost sm" onclick="toggleBanner('${b.id}')">${b.ativo?'Desativar':'Ativar'}</button>
    <button class="btn ghost sm" style="color:#C0616B" onclick="excluirBanner('${b.id}')">Excluir</button>
  </div>`).join('');
}
function _bnG(id){ const e=document.getElementById(id); return e?e.value.trim():''; }
function limparBanner(){ ['bn-id','bn-titulo','bn-texto','bn-cta','bn-url','bn-imgurl'].forEach(i=>{const e=document.getElementById(i);if(e)e.value='';}); document.getElementById('bn-cor').value='app'; document.getElementById('bn-ordem').value='0'; document.getElementById('bn-ativo').checked=true; document.getElementById('bn-status').textContent=''; _bnImg=null; bnImgRender(); }
function editarBanner(id){ const b=_banners.find(x=>x.id===id); if(!b)return;
  document.getElementById('bn-id').value=b.id; document.getElementById('bn-titulo').value=b.titulo||''; document.getElementById('bn-texto').value=b.texto||'';
  document.getElementById('bn-cta').value=b.cta||''; document.getElementById('bn-url').value=b.url||''; document.getElementById('bn-cor').value=b.cor||'app';
  document.getElementById('bn-ordem').value=b.ordem||0; document.getElementById('bn-ativo').checked=!!b.ativo;
  _bnImg=b.imagem||null; const u=document.getElementById('bn-imgurl'); if(u)u.value=b.imagem||''; bnImgRender(); try{window.scrollTo(0,0);}catch(e){} }
async function salvarBanner(){
  const st=document.getElementById('bn-status');
  const row={ titulo:_bnG('bn-titulo'), texto:_bnG('bn-texto')||null, cta:_bnG('bn-cta')||null, url:_bnG('bn-url'), cor:_bnG('bn-cor')||'app', ordem:parseInt(_bnG('bn-ordem')||'0',10)||0, ativo:document.getElementById('bn-ativo').checked, imagem:(_bnImg||_bnG('bn-imgurl')||null) };
  if(!row.titulo||!row.url){ st.textContent='Preencha ao menos o título e o link.'; return; }
  const id=_bnG('bn-id');
  try{ st.textContent='Salvando…';
    if(id){ const{error}=await SB.from('blog_banners').update(row).eq('id',id); if(error)throw error; }
    else{ const{error}=await SB.from('blog_banners').insert(row); if(error)throw error; }
    st.textContent='✓ Salvo'; limparBanner(); carregarBanners();
  }catch(e){ st.textContent='Erro ao salvar: '+(e.message||'')+' — rodou o blog-banners-setup.sql?'; }
}
async function toggleBanner(id){ const b=_banners.find(x=>x.id===id); if(!b)return; try{ await SB.from('blog_banners').update({ativo:!b.ativo}).eq('id',id); carregarBanners(); }catch(e){} }
async function excluirBanner(id){ if(!confirm('Excluir este banner? Não dá pra desfazer.'))return; try{ await SB.from('blog_banners').delete().eq('id',id); carregarBanners(); }catch(e){} }
function adminTab(t){document.querySelectorAll('.atab').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('.apane').forEach(p=>p.classList.toggle('on',p.id==='ap-'+t));try{window.scrollTo(0,0);}catch(e){}}

/* ══ CERTIFICADOS ══ */
let _CERTS_EV=[], _CERTS_PR={};
async function carregarCerts(){
  const c=document.getElementById('certs-lista'); if(!c)return;
  if(!SB){ c.innerHTML='<div style="padding:8px;color:var(--txm)">Sem conexão.</div>'; return; }
  c.innerHTML='<div style="padding:8px;color:var(--txm)">Carregando…</div>';
  try{
    const {data:evs,error}=await SB.from('cert_eventos').select('*').order('data_evento',{ascending:false});
    if(error) throw error;
    _CERTS_EV=evs||[]; _CERTS_PR={};
    const ids=_CERTS_EV.map(e=>e.id);
    if(ids.length){ const {data:prs}=await SB.from('cert_presencas').select('*').in('evento_id',ids).order('criado_em',{ascending:true}); (prs||[]).forEach(p=>{(_CERTS_PR[p.evento_id]=_CERTS_PR[p.evento_id]||[]).push(p);}); }
    renderCerts();
  }catch(e){ c.innerHTML='<div style="padding:8px;color:#E7484D">Erro ao carregar. Você rodou o <b>certificados-setup.sql</b> no Supabase? ('+esc(e.message||e)+')</div>'; }
}
function fmtCPFadm(c){var d=(c||'').replace(/\D/g,'');return d.length===11?d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/,'$1.$2.$3-$4'):(c||'');}
function renderCerts(){
  const c=document.getElementById('certs-lista');
  if(!_CERTS_EV.length){ c.innerHTML='<div style="padding:8px;color:var(--txm)">Nenhuma roda ainda. Crie a primeira acima.</div>'; return; }
  c.innerHTML=_CERTS_EV.map(e=>{
    const link=location.origin+'/presenca/?e='+e.id;
    const prs=_CERTS_PR[e.id]||[];
    const emitidos=prs.filter(p=>p.emitido_em).length, pend=prs.length-emitidos;
    const rows=prs.length?prs.map(p=>certPrRow(p)).join(''):'<div style="color:var(--txm);font-size:12.5px;padding:6px 0">Ninguém confirmou presença ainda.</div>';
    return '<div class="pcard" style="margin-bottom:14px">'
      +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">'
        +'<div style="min-width:0"><b>'+esc(e.titulo)+'</b><div style="font-size:12.5px;color:var(--txm)">'+fmtData(e.data_evento)+(e.carga_horaria?' · '+esc(e.carga_horaria):'')+' · modelo '+String(e.modelo||'b').toUpperCase()+'</div></div>'
        +'<button class="btn ghost sm" onclick="toggleEventoAtivo(\''+e.id+'\','+(e.ativo?'true':'false')+')">'+(e.ativo?'Encerrar':'Reabrir')+'</button>'
      +'</div>'
      +'<div style="display:flex;gap:7px;align-items:center;margin:10px 0;flex-wrap:wrap">'
        +'<input readonly value="'+esc(link)+'" onclick="this.select()" style="flex:1;min-width:170px;padding:8px 10px;border-radius:9px;border:1px solid var(--line);background:var(--card2);color:var(--tx);font-size:12.5px">'
        +'<button class="btn sm" onclick="copiarTxt(\''+esc(link)+'\')">Copiar link</button>'
        +'<button class="btn ghost sm" onclick="certQR(\''+esc(link)+'\',\''+esc(e.titulo).replace(/'/g,"\\'")+'\')">QR</button>'
      +'</div>'
      +'<div style="font-size:12.5px;color:var(--txm);margin-bottom:4px">'+prs.length+' presença(s) · '+emitidos+' emitido(s)'+(pend?' · <button class="btn sm" onclick="emitirTodos(\''+e.id+'\')">Emitir '+pend+' pendente(s)</button>':'')+'</div>'
      +rows
    +'</div>';
  }).join('');
}
function certPrRow(p){
  const st = p.enviado_em ? '<span style="color:#2FA35F">✓ enviado</span>' : (p.emitido_em?'<span style="color:#F2B705">emitido</span>':'<span style="color:var(--txm)">pendente</span>');
  const acts = p.emitido_em
    ? '<a class="btn ghost sm" href="'+location.origin+'/validar/?c='+encodeURIComponent(p.codigo)+'" target="_blank" rel="noopener">Ver</a><button class="btn ghost sm" onclick="emitirCert(\''+p.id+'\',true)">Reenviar</button>'
    : '<button class="btn sm" onclick="emitirCert(\''+p.id+'\')">Emitir e enviar</button>';
  return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line)">'
    +'<div style="min-width:0;flex:1"><div style="font-weight:600;font-size:13.5px">'+esc(p.nome)+(p.cpf?' <span style="font-weight:500;color:var(--txm)">· CPF '+esc(fmtCPFadm(p.cpf))+'</span>':'')+'</div>'
    +'<div style="font-size:12px;color:var(--txm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(p.email)+(p.codigo?' · '+esc(p.codigo):'')+' · '+st+'</div></div>'
    +'<div style="display:flex;gap:6px;flex:none">'+acts+'</div></div>';
}
async function criarEvento(){
  const t=document.getElementById('ce-titulo').value.trim(), d=document.getElementById('ce-data').value, st=document.getElementById('ce-status');
  if(!t||!d){ st.textContent='Preencha título e data.'; return; }
  st.textContent='Criando…';
  try{
    const row={titulo:t,data_evento:d,carga_horaria:document.getElementById('ce-carga').value.trim()||null,modalidade:document.getElementById('ce-mod').value.trim()||'Online',local_emissao:document.getElementById('ce-local').value.trim()||null,modelo:document.getElementById('ce-modelo').value};
    const {error}=await SB.from('cert_eventos').insert(row);
    if(error) throw error;
    document.getElementById('ce-titulo').value=''; document.getElementById('ce-carga').value='';
    st.textContent='✓ Roda criada.'; carregarCerts();
  }catch(e){ st.textContent='Erro: '+(e.message||e); }
}
async function toggleEventoAtivo(id,ativo){ try{ await SB.from('cert_eventos').update({ativo:!ativo}).eq('id',id); carregarCerts(); }catch(e){ toast('Erro: '+(e.message||e)); } }
function copiarTxt(t){ try{ navigator.clipboard.writeText(t); toast('Copiado'); }catch(e){ toast(t); } }
async function emitirCert(id,re){
  try{
    toast('Emitindo…');
    const {data,error}=await SB.rpc('cert_emitir',{p_presenca:id});
    if(error||(data&&data.erro)) throw new Error((data&&data.erro)||(error&&error.message)||'erro');
    await enviarCertEmail(data,id);
    carregarCerts();
  }catch(e){ toast('Erro: '+(e.message||e),4000); }
}
async function enviarCertEmail(data,presencaId){
  const link=location.origin+'/validar/?c='+encodeURIComponent(data.codigo);
  try{
    const {error}=await SB.functions.invoke('cert-email',{body:{to:data.email,nome:data.nome,evento:data.evento,data:data.data_evento,link:link}});
    if(error){ let det=''; try{const b=await error.context.json();det=b&&(b.erro||b.motivo||'');}catch(_){ } throw new Error(det||error.message||'falha no e-mail'); }
    await SB.from('cert_presencas').update({enviado_em:new Date().toISOString()}).eq('id',presencaId);
    toast('✉️ Certificado enviado para '+data.email);
  }catch(e){ toast('Emitido, mas o e-mail falhou ('+(e.message||'')+'). Código: '+data.codigo,6000); }
}
async function emitirTodos(evId){
  const prs=(_CERTS_PR[evId]||[]).filter(p=>!p.emitido_em);
  if(!prs.length) return;
  if(!confirm('Emitir e enviar '+prs.length+' certificado(s) por e-mail?')) return;
  toast('Emitindo '+prs.length+'…');
  for(const p of prs){ try{ const {data,error}=await SB.rpc('cert_emitir',{p_presenca:p.id}); if(!error&&data&&!data.erro){ await enviarCertEmail(data,p.id); } }catch(e){} }
  carregarCerts();
}
function certQR(link,titulo){
  $('#modalRoot').innerHTML='<div class="mbg" onclick="if(event.target===this)fecharModal()"><div class="modal" style="text-align:center;max-width:300px">'
    +'<h3 style="margin-bottom:4px">'+esc(titulo)+'</h3>'
    +'<div style="font-size:12.5px;color:var(--txm);margin-bottom:12px">Mostre este QR pra galera confirmar presença.</div>'
    +'<div id="cert-qrbox" style="display:inline-block;background:#fff;padding:10px;border-radius:12px"></div>'
    +'<div style="font-size:11px;color:var(--txm);margin-top:10px;word-break:break-all">'+esc(link)+'</div>'
    +'<button class="btn" style="width:100%;margin-top:12px" onclick="fecharModal()">Fechar</button>'
  +'</div></div>';
  try{ new QRCode(document.getElementById('cert-qrbox'),{text:link,width:220,height:220,colorDark:'#143E27',colorLight:'#ffffff'}); }catch(e){ var b=document.getElementById('cert-qrbox'); if(b)b.textContent='QR indisponível'; }
}

/* ══ INSCRIÇÕES (pré-cadastro + grupo + e-mail) ══ */
const GRUPO_WA='https://chat.whatsapp.com/Et1ZuG0NjRdCKEoFmP22Tm';
let _INSCR=[], _INSCR_PARSED=[];
function inscParse(txt){
  const out=[];
  String(txt||'').split(/\r?\n/).forEach(function(ln){
    ln=ln.trim(); if(!ln) return;
    const parts=ln.split(/\t|;|,|\s{2,}/).map(function(s){return s.trim();}).filter(Boolean);
    let email='', tel='', rest=[];
    parts.forEach(function(p){
      if(/^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}/.test(p) || /^\d{1,2}:\d{2}/.test(p)) return; // ignora data/hora
      if(!email && /@/.test(p) && /\./.test(p)){ email=p.toLowerCase(); return; }
      const dg=p.replace(/\D/g,'');
      if(!tel && dg.length>=10 && dg.length<=13 && !/[A-Za-zÀ-ÿ]{3,}/.test(p)){ tel=dg; return; }
      rest.push(p);
    });
    const nome=rest.join(' ').replace(/\s{2,}/g,' ').trim();
    if(!email && !tel && /mail|whats|telefone|carimbo|timestamp|nome/i.test(ln) && !/@/.test(ln)) return; // cabeçalho
    if(!nome && !email && !tel) return;
    out.push({nome:nome||(email?email.split('@')[0]:''), email:email, telefone:tel});
  });
  return out;
}
function inscPreview(){
  _INSCR_PARSED=inscParse(document.getElementById('insc-paste').value);
  const el=document.getElementById('insc-prev');
  if(!_INSCR_PARSED.length){ el.innerHTML='<div style="font-size:12.5px;color:var(--txm);margin-top:8px">Nada reconhecido. Cole com nome, e-mail e WhatsApp por linha.</div>'; return; }
  el.innerHTML='<div style="font-size:12.5px;color:var(--txm);margin:10px 0 6px">'+_INSCR_PARSED.length+' linha(s) reconhecida(s). Confira:</div>'
    +_INSCR_PARSED.map(function(r){return '<div style="font-size:12.5px;padding:3px 0;border-bottom:1px solid var(--line)">'+esc(r.nome||'(sem nome)')+' · '+esc(r.email||'—')+' · '+esc(r.telefone||'—')+'</div>';}).join('')
    +'<div class="pacts" style="margin-top:10px"><button class="btn sm" onclick="inscImportar()">Importar '+_INSCR_PARSED.length+'</button></div>';
}
async function inscImportar(){
  if(!_INSCR_PARSED.length) return;
  const existentes=new Set(_INSCR.map(function(x){return (x.email||'').toLowerCase();}).filter(Boolean));
  const novos=_INSCR_PARSED.filter(function(r){ return !(r.email && existentes.has(r.email.toLowerCase())); });
  if(!novos.length){ toast('Todos já estavam cadastrados.'); return; }
  try{
    const _rd=(document.getElementById('insc-roda').value||'').trim()||null, _qd=(document.getElementById('insc-quando').value||'').trim()||null;
    const {error}=await SB.from('inscricoes').insert(novos.map(function(r){return {nome:r.nome||'(sem nome)', email:r.email||null, telefone:r.telefone||null, evento:_rd, quando:_qd};}));
    if(error) throw error;
    document.getElementById('insc-paste').value=''; document.getElementById('insc-prev').innerHTML='';
    toast('✓ '+novos.length+' importada(s)'); carregarInscricoes();
  }catch(e){ toast('Erro: '+(e.message||e),4000); }
}
async function carregarInscricoes(){
  const c=document.getElementById('insc-lista'); if(!c) return;
  if(!SB){ c.innerHTML='<div style="padding:8px;color:var(--txm)">Sem conexão.</div>'; return; }
  c.innerHTML='<div style="padding:8px;color:var(--txm)">Carregando…</div>';
  try{
    const {data,error}=await SB.from('inscricoes').select('*').order('criado_em',{ascending:false});
    if(error) throw error;
    _INSCR=data||[]; renderInscricoes();
  }catch(e){ c.innerHTML='<div style="padding:8px;color:#E7484D">Erro ao carregar. Você rodou o <b>inscricoes-setup.sql</b>? ('+esc(e.message||e)+')</div>'; }
}
function renderInscricoes(){
  const c=document.getElementById('insc-lista');
  if(!_INSCR.length){ c.innerHTML='<div style="padding:8px;color:var(--txm)">Nenhuma inscrição ainda. Cole as respostas do Forms acima.</div>'; return; }
  c.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 0 8px;flex-wrap:wrap"><label style="font-size:12.5px;color:var(--txs);display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" onclick="inscSelAll(this.checked)"> Selecionar todos ('+_INSCR.length+')</label><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" onclick="inscEmailSel()">✉️ E-mail aos selecionados</button><button class="btn dg sm" onclick="inscApagarSel()">🗑 Apagar selecionados</button></span></div>'
    +_INSCR.map(function(p){
    const tel=(p.telefone||'').replace(/\D/g,''); const num=tel?(tel.length<=11?('55'+tel):tel):'';
    const pn=p.nome?String(p.nome).trim().split(/\s+/)[0]:'';
    const ev=(p.evento||'').trim(), q=(p.quando||'').trim();
    const alvo=ev?('na roda de conversa "'+ev+'"'):'na Rede dichava';
    const msg='Oi'+(pn?', '+pn:'')+'! Sua inscrição '+alvo+' está confirmada. 💚'+(q?('\n\nEla acontece '+q+'.'):'')+'\n\nO link da sala a gente envia aqui no nosso grupo do WhatsApp, então entra pra não perder: '+GRUPO_WA;
    const wa=num?('<a class="btn wa sm" href="https://wa.me/'+num+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener" onclick="inscMarcar(\''+p.id+'\',\'grupo\')">💬 Grupo</a>'):'';
    const mail=p.email?('<button class="btn ghost sm" onclick="inscEmail(\''+p.id+'\')">✉️ Confirmar por e-mail</button>'):'';
    const st=[]; if(p.grupo_em)st.push('grupo ✓'); if(p.email_em)st.push('e-mail ✓');
    return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:8px 0;border-top:1px solid var(--line)">'
      +'<input type="checkbox" class="insc-chk" value="'+p.id+'" style="flex:none;width:16px;height:16px;margin-right:2px">'
      +'<div style="min-width:0;flex:1"><div style="font-weight:600;font-size:13.5px">'+esc(p.nome||'(sem nome)')+'</div>'
      +'<div style="font-size:12px;color:var(--txm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(p.email||'—')+(p.telefone?' · '+esc(p.telefone):'')+(p.evento?' · '+esc(p.evento):'')+(st.length?' · '+st.join(' · '):'')+'</div></div>'
      +'<div style="display:flex;gap:6px;flex:none;flex-wrap:wrap">'+wa+mail+'</div></div>';
  }).join('');
}
async function inscMarcar(id,tipo){
  const campo=(tipo==='grupo')?'grupo_em':'email_em';
  try{ const f={}; f[campo]=new Date().toISOString(); await SB.from('inscricoes').update(f).eq('id',id);
    const r=_INSCR.find(function(x){return x.id===id;}); if(r)r[campo]=f[campo]; renderInscricoes();
  }catch(e){}
}
async function inscEmail(id){
  const p=_INSCR.find(function(x){return x.id===id;}); if(!p||!p.email) return;
  toast('Enviando…');
  try{
    const {error}=await SB.functions.invoke('inscricao-email',{body:{to:p.email,nome:p.nome,roda:p.evento||'',quando:p.quando||'',grupo:GRUPO_WA}});
    if(error){ let det=''; try{const b=await error.context.json();det=b&&(b.erro||b.motivo||'');}catch(_){ } throw new Error(det||error.message||'falha'); }
    await SB.from('inscricoes').update({email_em:new Date().toISOString()}).eq('id',id);
    const r=_INSCR.find(function(x){return x.id===id;}); if(r)r.email_em=new Date().toISOString(); renderInscricoes();
    toast('✉️ Confirmação enviada para '+p.email);
  }catch(e){ toast('Falhou: '+(e.message||''),5000); }
}
function inscSelAll(on){ document.querySelectorAll('#insc-lista .insc-chk').forEach(function(c){ c.checked=on; }); }
async function inscEmailSel(){
  const ids=[].slice.call(document.querySelectorAll('#insc-lista .insc-chk:checked')).map(function(c){ return c.value; });
  const alvos=_INSCR.filter(function(p){ return ids.indexOf(p.id)>=0 && p.email; });
  if(!alvos.length){ toast('Selecione inscrições que tenham e-mail.'); return; }
  if(!confirm('Enviar e-mail de confirmação para '+alvos.length+' inscrito(s)?')) return;
  let ok=0, fail=0; toast('Enviando '+alvos.length+'…');
  for(const p of alvos){
    try{
      const {error}=await SB.functions.invoke('inscricao-email',{body:{to:p.email,nome:p.nome,roda:p.evento||'',quando:p.quando||'',grupo:GRUPO_WA}});
      if(error) throw error;
      await SB.from('inscricoes').update({email_em:new Date().toISOString()}).eq('id',p.id);
      const r=_INSCR.find(function(x){ return x.id===p.id; }); if(r)r.email_em=new Date().toISOString();
      ok++;
    }catch(e){ fail++; }
  }
  renderInscricoes();
  toast('✉️ '+ok+' enviado(s)'+(fail?(' · '+fail+' falhou'):''), fail?4000:2600);
}
async function inscApagarSel(){
  const ids=[].slice.call(document.querySelectorAll('#insc-lista .insc-chk:checked')).map(function(c){ return c.value; });
  if(!ids.length){ toast('Selecione ao menos uma inscrição.'); return; }
  if(!confirm('Apagar '+ids.length+' inscrição(ões)? Não dá pra desfazer.')) return;
  try{
    const {error}=await SB.from('inscricoes').delete().in('id',ids);
    if(error) throw error;
    toast('✓ '+ids.length+' apagada(s)'); carregarInscricoes();
  }catch(e){ toast('Erro ao apagar: '+(e.message||e),4000); }
}
async function carregarSuporte(){
  try{
    const {data,error}=await SB.rpc('admin_suporte_conversas');
    if(error) throw error;
    const cs=data||[];
    try{ setTb('tb-sup', cs.reduce((s,c)=>s+(+c.nao_lidas||0),0)); }catch(e){}
    if(!cs.length){ $('#suplist').innerHTML='<div class="empty" style="padding:20px">Nenhuma conversa de suporte ainda.</div>'; return; }
    $('#suplist').innerHTML=cs.map(c=>{const prio=c.plano==='clinica'||c.plano==='profissional';return `<div class="pcard" style="cursor:pointer${prio?';border-color:#4a3d1e':''}" onclick="abrirSuporte('${c.prof_id}','${esc((c.nome||'Profissional').replace(/'/g,''))}')">
      <div class="phead"><div class="pav">${initials(c.nome)}</div>
      <div style="flex:1;min-width:0"><div class="pn">${esc(c.nome||'Profissional')} ${prio?`<span class="chip a">⭐ ${esc(planoNome(c.plano))}</span>`:''} ${c.nao_lidas?`<span class="chip a">${c.nao_lidas} nova(s)</span>`:''}</div>
      <div class="pmeta" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.ultima_msg||'')}</div></div></div>
    </div>`;}).join('');
  }catch(e){ $('#suplist').innerHTML='<div class="empty" style="padding:20px">Suporte indisponível.<br><small style="color:var(--txs)">'+esc(e.message||'')+' — rodou o suporte-setup.sql?</small></div>'; }
}
let _supProf=null, _supPoll=null;
async function abrirSuporte(profId,nome){
  _supProf=profId;
  $('#modalRoot').innerHTML=`<div class="mbg" onclick="if(event.target===this)fecharSuporte()"><div class="modal" style="max-width:440px">
    <h3>Suporte — ${esc(nome)}</h3>
    <div id="sup-scroll" style="height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;background:#0b1310;border-radius:12px;padding:12px;margin-bottom:10px"></div>
    <div style="display:flex;gap:8px"><textarea id="sup-input" rows="1" placeholder="Responder…" style="flex:1;resize:none;max-height:90px;border:1.5px solid var(--line);border-radius:11px;padding:10px;background:#0b1310;color:var(--tx);font-family:inherit" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();enviarSuporte();}"></textarea><button class="btn" onclick="enviarSuporte()">Enviar</button></div>
    <button class="btn ghost sm" style="width:100%;margin-top:8px" onclick="fecharSuporte()">Fechar</button>
  </div></div>`;
  await carregarSupMsgs(true); await marcarSupLidas();
  clearInterval(_supPoll); _supPoll=setInterval(()=>carregarSupMsgs(false),4000);
}
function fecharSuporte(){ clearInterval(_supPoll); _supProf=null; fecharModal(); carregarSuporte(); }
async function carregarSupMsgs(scroll){
  if(!_supProf)return;
  try{
    const {data}=await SB.from('suporte_mensagens').select('*').eq('prof_id',_supProf).order('criado_em',{ascending:true});
    const sc=$('#sup-scroll'); if(!sc)return;
    sc.innerHTML=(data||[]).map(m=>{const mine=m.remetente==='suporte';const h=new Date(m.criado_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});return `<div style="max-width:80%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;${mine?'align-self:flex-end;background:var(--v);color:#fff;border-bottom-right-radius:4px':'align-self:flex-start;background:#1b2822;border-bottom-left-radius:4px'}">${esc(m.texto)}<div style="font-size:10px;opacity:.6;text-align:right;margin-top:3px">${h}</div></div>`;}).join('')||'<div style="margin:auto;color:var(--txm);font-size:13px">Sem mensagens.</div>';
    if(scroll) sc.scrollTop=sc.scrollHeight;
  }catch(e){}
}
async function enviarSuporte(){
  const inp=$('#sup-input'); const t=(inp.value||'').trim(); if(!t||!_supProf)return;
  inp.value='';
  try{ await SB.from('suporte_mensagens').insert({prof_id:_supProf,remetente:'suporte',texto:t,lida_admin:true}); await carregarSupMsgs(true); }
  catch(e){ toast('Não consegui enviar. Tenta de novo.',1); inp.value=t; }
}
async function marcarSupLidas(){ try{ await SB.from('suporte_mensagens').update({lida_admin:true}).eq('prof_id',_supProf).eq('remetente','prof'); }catch(e){} }

async function carregarVisitas(){
  const box=$('#visitas-box'); if(!box) return;
  const iso=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
  const d30=iso(29), d7=iso(6), hj=iso(0);
  try{
    const {data,error}=await SB.from('visitas').select('path,dia,total').gte('dia',d30);
    if(error) throw error;
    const rows=data||[];
    let t30=0,t7=0,thoje=0; const porPath={};
    rows.forEach(r=>{ const n=+r.total||0; t30+=n; if(r.dia>=d7)t7+=n; if(r.dia===hj)thoje+=n; porPath[r.path]=(porPath[r.path]||0)+n; });
    const nomes={'/':'App (início)','/index.html':'App (início)','/blog/':'Blog','/landing/':'Landing','/bio/':'Bio','/agendar/':'Agendamento'};
    const top=Object.entries(porPath).sort((a,b)=>b[1]-a[1]).slice(0,12);
    const kpi=(v,l,hl)=>`<div class="kpi ${hl?'hl':''}"><div class="kl">${l}</div><div class="kv">${v}</div><div class="kd"></div></div>`;
    box.innerHTML=
      '<div class="kpis" style="margin-bottom:12px">'
      + kpi(t30,'Visitas (30 dias)',true) + kpi(t7,'Últimos 7 dias') + kpi(thoje,'Hoje')
      + '</div>'
      + '<div style="font-size:12px;color:var(--txm);margin:4px 0 6px">Por página (30 dias)</div>'
      + (top.length ? top.map(([p,n])=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 2px;border-bottom:1px solid var(--line);font-size:13px"><span style="min-width:0">${esc(nomes[p]||'Página')} <span style="color:var(--txm);word-break:break-all">${esc(p)}</span></span><b>${n}</b></div>`).join('')
                    : '<div style="color:var(--txm);font-size:13px;padding:6px">Sem visitas ainda.</div>');
  }catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Não consegui carregar as visitas. Rodou o visitas-setup.sql?</div>'; }
}
// ===== AVALIAÇÕES DO APP (usuários) =====
async function carregarAvaliacoesApp(){
  const box=$('#aval-box'); if(!box) return;
  try{
    const {data,error}=await SB.from('app_avaliacoes').select('nota,comentario,atualizado_em').order('atualizado_em',{ascending:false});
    if(error) throw error;
    const rows=data||[];
    const comNota=rows.filter(r=>r.nota>0);
    if(!comNota.length){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:6px">Nenhuma avaliação ainda.</div>'; return; }
    const soma=comNota.reduce((a,r)=>a+(+r.nota||0),0);
    const media=(soma/comNota.length);
    const dist=[0,0,0,0,0]; comNota.forEach(r=>{ const n=Math.min(5,Math.max(1,+r.nota||0)); dist[n-1]++; });
    const maxD=Math.max(1,...dist);
    const estrelas=n=>'★★★★★☆☆☆☆☆'.slice(5-n,10-n);
    const kpi=(v,l,hl)=>`<div class="kpi ${hl?'hl':''}"><div class="kl">${l}</div><div class="kv">${v}</div><div class="kd"></div></div>`;
    const barras=[5,4,3,2,1].map(n=>{
      const q=dist[n-1]; const pct=Math.round(q/maxD*100);
      return `<div style="display:flex;align-items:center;gap:8px;font-size:12px;padding:2px 0">
        <span style="width:44px;color:var(--txs)">${n} ★</span>
        <div style="flex:1;height:8px;background:var(--line);border-radius:5px;overflow:hidden"><div style="height:100%;width:${pct}%;background:#F4B400;border-radius:5px"></div></div>
        <span style="width:28px;text-align:right;color:var(--txm)">${q}</span>
      </div>`;
    }).join('');
    const comentarios=comNota.filter(r=>r.comentario&&r.comentario.trim());
    const listaCom = comentarios.length
      ? comentarios.map(r=>`<div style="padding:9px 2px;border-bottom:1px solid var(--line)">
          <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">
            <span style="color:#F4B400;font-size:13px;letter-spacing:1px">${estrelas(Math.min(5,Math.max(1,+r.nota||0)))}</span>
            <span style="font-size:11px;color:var(--txs)">${r.atualizado_em?fmtData(r.atualizado_em):''}</span>
          </div>
          <div style="font-size:13px;margin-top:3px;white-space:pre-wrap;word-break:break-word">${esc(r.comentario.trim())}</div>
        </div>`).join('')
      : '<div style="color:var(--txm);font-size:13px;padding:6px">Ainda sem comentários escritos.</div>';
    box.innerHTML=
      '<div class="kpis" style="margin-bottom:12px">'
      + kpi(media.toFixed(1).replace('.',',')+' ★','Média',true) + kpi(comNota.length,'Avaliações') + kpi(comentarios.length,'Com comentário')
      + '</div>'
      + '<div style="margin:4px 0 12px">'+barras+'</div>'
      + '<div style="font-size:12px;color:var(--txm);margin:4px 0 6px">Comentários</div>'
      + listaCom;
  }catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Não consegui carregar as avaliações. Rodou o app-avaliacoes-setup.sql?</div>'; }
}
// ===== VENCIDOS QUE CONTINUAM ATIVOS =====
async function carregarVencidos(){
  const box=$('#vencidos-box'); if(!box) return;
  try{
    const {data,error}=await SB.rpc('admin_vencidos_ativos');
    if(error) throw error;
    const rows=data||[];
    if(!rows.length){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:6px">Ninguém vencido com a conta ainda ativa. 🎉</div>'; return; }
    const usando=rows.filter(r=>r.logou_apos_vencer).length;
    const tipoLbl={recorrente:'Recorrente',teste:'Teste','pix/avulso':'Pix/avulso'};
    box.innerHTML=
      `<div style="font-size:12px;color:var(--txm);margin-bottom:8px">${rows.length} vencido(s) com conta ativa · <b style="color:#C62828">${usando} logaram depois de vencer</b></div>`
      + rows.map(r=>{
        const on=r.logou_apos_vencer;
        const ult=r.ultimo_login?fmtData(r.ultimo_login):'nunca logou';
        return `<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:9px 2px;border-bottom:1px solid var(--line)">
          <div style="min-width:0">
            <div style="font-weight:700;font-size:13.5px">${esc(r.nome||'—')} ${on?'<span style="color:#C62828">●</span>':''}</div>
            <div style="font-size:11.5px;color:var(--txm);word-break:break-all">${esc(r.email||'')}</div>
            <div style="font-size:11.5px;color:var(--txs);margin-top:2px">${tipoLbl[r.tipo]||r.tipo} · venceu há ${r.dias_vencido} dia(s) · último acesso: ${ult}</div>
          </div>
          <button class="btn sm ghost" onclick="abrirDetalheProf('${r.id}')" style="flex-shrink:0">Abrir</button>
        </div>`;
      }).join('');
  }catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Não consegui carregar. Rodou o admin-consultas-setup.sql?</div>'; }
}
// ===== PERFIS EXCLUÍDOS PELO PROFISSIONAL =====
async function carregarExclusoes(){
  const box=$('#exclusoes-box'); if(!box) return;
  try{
    const {data,error}=await SB.rpc('admin_conta_exclusoes');
    if(error) throw error;
    const rows=data||[];
    if(!rows.length){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:6px">Nenhuma exclusão registrada.</div>'; return; }
    box.innerHTML=
      `<div style="font-size:12px;color:var(--txm);margin-bottom:8px">${rows.length} exclusão(ões) no total</div>`
      + rows.map(r=>`<div style="padding:9px 2px;border-bottom:1px solid var(--line)">
          <div style="display:flex;justify-content:space-between;gap:10px">
            <b style="font-size:13.5px;word-break:break-all">${esc(r.email||'—')}</b>
            <span style="font-size:11.5px;color:var(--txs);white-space:nowrap">${fmtData(r.criado_em)}</span>
          </div>
          ${r.motivo?`<div style="font-size:12.5px;color:var(--txs);margin-top:3px;white-space:pre-wrap">"${esc(r.motivo)}"</div>`:'<div style="font-size:12px;color:var(--txm);margin-top:3px">sem motivo informado</div>'}
        </div>`).join('');
  }catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Não consegui carregar. Rodou o admin-consultas-setup.sql?</div>'; }
}
function renderKpis(s){
  s=s||{};
  const cards=[
    {l:'Usuários no app',v:s.usuarios_total??'—',d:(s.usuarios_novos_30d??0)+' novos em 30d',dot:'#4C8DF6',hl:true},
    {l:'Ativos (7 dias)',v:s.usuarios_7d??'—',d:'entraram esta semana',dot:'#41c47a'},
    {l:'Profissionais ativos',v:s.prof_ativos??'—',d:(s.prof_total??0)+' no total',dot:'#2FA35F',hl:true},
    {l:'Aguardando liberação',v:s.prof_pendentes??'—',d:'na sua fila',dot:'#F5A623'},
    {l:'Assinaturas expiradas',v:s.prof_expirados??'—',d:'precisam renovar',dot:'#E5484D'},
    {l:'Agendamentos solicitados',v:s.agend_total??'—',d:(s.agend_30d??0)+' em 30d · '+(s.agend_novas??0)+' novos',dot:'#41c47a',hl:true},
    {l:'Avaliações',v:s.avaliacoes_total??'—',d:'média '+(s.avaliacoes_media??'—')+' ★',dot:'#8B6FE0'},
  ];
  $('#kpis').innerHTML=cards.map(c=>`<div class="kpi ${c.hl?'hl':''}">
    <div class="kl"><span class="dot" style="background:${c.dot}"></span>${c.l}</div>
    <div class="kv">${c.v}</div><div class="kd">${c.d}</div></div>`).join('');
}

function renderGrowth(rows){
  const box=$('#growth'); if(!box)return;
  if(!rows||!rows.length){ box.innerHTML='<div class="empty" style="padding:20px">Sem dados de crescimento ainda.</div>'; return; }
  const meses=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const max=Math.max(1,...rows.map(r=>r.n||0));
  box.innerHTML='<div class="bars">'+rows.map(r=>{
    const mi=parseInt((r.mes||'').split('-')[1],10)-1;
    const h=Math.round(((r.n||0)/max)*100);
    return `<div class="bar"><div class="bn">${r.n||0}</div><div class="col" style="height:${h}%"></div><div class="bl">${meses[mi]||''}</div></div>`;
  }).join('')+'</div>';
}
function ehReaprovar(p){ return p && p.status==='reaprovar'; }
// Casa o plano do profissional (essencial/profissional/clinica), tolerando variações.
function ehPlano(p,plano){ const pl=(p&&p.plano||'').toLowerCase();
  if(plano==='essencial') return pl.indexOf('essencial')>=0;
  if(plano==='profissional') return pl.indexOf('profiss')>=0||pl==='pro';
  if(plano==='clinica') return pl.indexOf('clinic')>=0||pl.indexOf('clínic')>=0;
  return false; }
function renderFiltros(){
  const nPag=PROFS.filter(p=>statusInfo(p).ativo && !ehTrial(p)).length;
  const nTeste=PROFS.filter(p=>ehTrial(p)).length;
  const nReap=PROFS.filter(ehReaprovar).length;
  const _pgPlano=x=>PROFS.filter(p=>statusInfo(p).ativo && !ehTrial(p) && ehPlano(p,x)).length;
  const nEss=_pgPlano('essencial'), nPro=_pgPlano('profissional'), nCli=_pgPlano('clinica');
  const fs=[['todos','Todos'],['reaprovar','🔄 Pendência diretório'+(nReap?' ('+nReap+')':'')],['pagantes','💳 Pagantes'+(nPag?' ('+nPag+')':'')],['plano-essencial','Essencial'+(nEss?' ('+nEss+')':'')],['plano-profissional','Profissional'+(nPro?' ('+nPro+')':'')],['plano-clinica','Clínica'+(nCli?' ('+nCli+')':'')],['teste','🎁 Em teste'+(nTeste?' ('+nTeste+')':'')],['pendente','Pendentes'],['expirado','Expirados'],['rejeitado','Rejeitados']];
  $('#filters').innerHTML=fs.map(([k,l])=>`<button class="ft ${_filtro===k?'on':''}" onclick="setFiltro('${k}')">${l}</button>`).join('');
}
function setFiltro(f){ _filtro=f; renderFiltros(); renderProfs(); }

function statusInfo(p){
  const now=Date.now();
  // Recorrente: 5 dias corridos de carência após o vencimento antes de cortar.
  const grace = ehRecorrente(p) ? 5*864e5 : 0;
  const fim = p.acesso_ate ? new Date(p.acesso_ate).getTime()+grace : null;
  const expirado = p.ativo && fim && fim<=now;
  const ativo = p.ativo && !expirado;
  return {ativo,expirado};
}
// ===== FINANCEIRO (estimado a partir dos planos ativos) =====
function renderFinanceiro(){
  const box=$('#fin-resumo'); if(!box)return;
  const ativos=PROFS.filter(p=>statusInfo(p).ativo);
  let mrr=0; const porPlano={essencial:0,profissional:0,clinica:0};
  ativos.forEach(p=>{ const v=PLANO_MENSAL[p.plano]||0; mrr+=v; if(p.plano in porPlano)porPlano[p.plano]++; });
  const arr=mrr*12;
  const cards=[
    {l:'Receita mensal (MRR)',v:brl(mrr),d:ativos.length+' assinatura(s) ativa(s)',dot:'#2FA35F',hl:true},
    {l:'Projeção anual (ARR)',v:brl(arr),d:'se todos mantiverem',dot:'#41c47a'},
    {l:'Por plano',v:porPlano.essencial+' · '+porPlano.profissional+' · '+porPlano.clinica,d:'Essencial · Profissional · Clínica',dot:'#8B6FE0'},
  ];
  box.innerHTML=cards.map(c=>`<div class="kpi ${c.hl?'hl':''}"><div class="kl"><span class="dot" style="background:${c.dot}"></span>${c.l}</div><div class="kv">${c.v}</div><div class="kd">${c.d}</div></div>`).join('');
}
// ===== COMPROVANTES A CONFERIR (pagou/enviou, ainda não liberado) =====
function renderComprovantes(){
  const box=$('#comp-list'); if(!box)return;
  const list=PROFS.filter(p=>p.tem_comprovante && !statusInfo(p).ativo);
  const c=$('#comp-count'); if(c)c.textContent=list.length?('· '+list.length+' aguardando'):'';
  const nReap=PROFS.filter(ehReaprovar).length;
  const nPend=PROFS.filter(p=>{const{ativo}=statusInfo(p);return (p.status||'pendente')==='pendente' && !ativo;}).length;
  try{ setTb('tb-profs', list.length+nReap+nPend); }catch(e){}
  if(!list.length){ box.innerHTML='<div class="empty" style="padding:16px">Nenhum comprovante aguardando conferência 👍</div>'; return; }
  box.innerHTML=list.map(p=>{
    const wa=p.telefone?('<a class="btn wa sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+'" target="_blank" rel="noopener">WhatsApp</a>'):'';
    return `<div class="pcard pend"><div class="phead" onclick="abrirDetalheProf('${p.id}')" style="cursor:pointer" title="Ver ficha completa"><div class="pav">${initials(p.nome)}</div>
      <div style="flex:1;min-width:0"><div class="pn">${esc(p.nome||'Sem nome')} <span style="color:var(--txs);font-weight:600;font-size:12px">· ver ficha ›</span></div>
      <div class="pmeta">${esc(p.email||'')}${p.plano?' · '+esc(planoNome(p.plano)):''}</div></div></div>
      <div class="pacts">
        <button class="btn ghost sm" onclick="verComprovante('${p.id}')">📎 Ver comprovante</button>
        <button class="btn wv sm" onclick="abrirLiberar('${p.id}')">✓ Conferir e liberar</button>${wa}
      </div></div>`;
  }).join('');
}
// ===== PENDÊNCIA DO DIRETÓRIO (perfil aprovado que foi editado) =====
function renderReaprovar(){
  const wrap=$('#reap-wrap'), box=$('#reap-list'); if(!box)return;
  const list=PROFS.filter(ehReaprovar);
  const c=$('#reap-count'); if(c)c.textContent=list.length?('· '+list.length+' aguardando'):'';
  if(!list.length){ if(wrap)wrap.style.display='none'; box.innerHTML=''; return; }
  if(wrap)wrap.style.display='block';
  box.innerHTML=list.map(p=>{
    const wa=p.telefone?('<a class="btn wa sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+'" target="_blank" rel="noopener">WhatsApp</a>'):'';
    return `<div class="pcard pend"><div class="phead" onclick="abrirDetalheProf('${p.id}')" style="cursor:pointer" title="Ver ficha completa"><div class="pav">${initials(p.nome)}</div>
      <div style="flex:1;min-width:0"><div class="pn">${esc(p.nome||'Sem nome')} <span style="color:var(--txs);font-weight:600;font-size:12px">· ver ficha ›</span></div>
      <div class="pmeta">${esc(p.tipo_prof||'')}${p.cidade?' · '+esc(p.cidade):''}</div>
      <div class="chips"><span class="chip a">🔄 Editou o perfil — reaprovar</span></div></div></div>
      <div class="pacts">
        <button class="btn wv sm" onclick="acao('${p.id}','aprovar')">✓ Aprovar edição</button>
        <button class="btn dg sm" onclick="acao('${p.id}','rejeitar')">Rejeitar</button>${wa}
      </div></div>`;
  }).join('');
}
// ===== ASSINATURAS A VENCER (próximos 7 dias) =====
function renderVencer(){
  const box=$('#vencer-list'); if(!box)return;
  const list=PROFS.filter(p=>{const {ativo}=statusInfo(p); const d=diasAte(p.acesso_ate); const min=ehRecorrente(p)?-5:0; return ativo && d!==null && d>=min && d<=7;})
    .sort((a,b)=>diasAte(a.acesso_ate)-diasAte(b.acesso_ate));
  if(!list.length){ box.innerHTML='<div class="empty" style="padding:16px">Nenhuma assinatura vencendo nos próximos 7 dias 👍</div>'; return; }
  box.innerHTML=list.map(p=>{
    const d=diasAte(p.acesso_ate);
    const quando=d===0?'vence hoje':(d===1?'vence amanhã':'vence em '+d+' dias');
    const rec=ehRecorrente(p);
    if(rec){
      // Recorrente: você confere no PagBank se a mensalidade caiu e confirma (renova +1 mês)
      let sit, cls;
      if(d>=0){ sit=quando; cls=(d<=1?'e':'a'); }
      else { const rest=5+d; sit='venceu há '+(-d)+' dia(s) · '+rest+' de carência'; cls='e'; }
      return `<div class="pcard"><div class="phead"><div class="pav">${initials(p.nome)}</div>
        <div style="flex:1;min-width:0"><div class="pn">${esc(p.nome||'Sem nome')} <span class="chip b">♻️ Recorrente</span></div>
        <div class="pmeta">${esc(p.email||'')}${p.plano?' · '+esc(planoNome(p.plano)):''}</div>
        <div class="pmeta" style="color:#8a6b00">Confira no PagBank se a mensalidade caiu, depois confirme. ${d<0?'<b>Sem confirmar, o acesso é cortado ao fim da carência.</b>':''}</div>
        <div class="chips"><span class="chip ${cls}">${sit}</span></div></div></div>
        <div class="pacts"><button class="btn wv sm" onclick="confirmarMensalidade('${p.id}')">✓ Confirmar mensalidade (+1 mês)</button>${p.email?`<button class="btn ghost sm" onclick="enviarLembreteRenov('${p.id}')">🔔 Enviar lembrete</button>`:''}<button class="btn ghost sm" onclick="abrirLiberar('${p.id}')">Editar</button></div></div>`;
    }
    const msg=encodeURIComponent('Oi'+(p.nome?(', '+String(p.nome).trim().split(/\s+/)[0]):'')+'! Passando pra avisar que sua assinatura do painel dichava ('+planoNome(p.plano)+') '+quando+'. Quer renovar? Te mando o link 💚');
    const wa=p.telefone?('<a class="btn wa sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+'?text='+msg+'" target="_blank" rel="noopener">💬 Cobrar renovação</a>'):'';
    return `<div class="pcard"><div class="phead"><div class="pav">${initials(p.nome)}</div>
      <div style="flex:1;min-width:0"><div class="pn">${esc(p.nome||'Sem nome')}</div>
      <div class="pmeta">${esc(p.email||'')}${p.plano?' · '+esc(planoNome(p.plano)):''}</div>
      <div class="chips"><span class="chip ${d<=1?'e':'a'}">${quando}</span></div></div></div>
      <div class="pacts"><button class="btn ghost sm" onclick="abrirLiberar('${p.id}')">Renovar</button>${wa}${p.email?`<button class="btn ghost sm" onclick="enviarLembreteRenov('${p.id}')">🔔 Enviar lembrete</button>`:''}</div></div>`;
  }).join('');
}
async function gerarMiniaturasAll(){
  const btn=document.getElementById('btn-minis');
  try{
    const {data:profs,error}=await SB.from('profissionais').select('id,foto,foto_mini');
    if(error) throw error;
    const alvo=(profs||[]).filter(p=>p.foto && !p.foto_mini);
    if(!alvo.length){ toast('Todas as fotos com miniatura já estão prontas.'); return; }
    if(!confirm('Gerar miniatura para '+alvo.length+' foto(s)? Pode levar alguns segundos.')) return;
    if(btn){ btn.disabled=true; }
    const mini=(src)=>new Promise(res=>{ const img=new Image(); img.onload=()=>{ try{ const M=96; let w=img.width,h=img.height; if(w>h){if(w>M){h=Math.round(h*M/w);w=M;}}else{if(h>M){w=Math.round(w*M/h);h=M;}} const cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.getContext('2d').drawImage(img,0,0,w,h); res(cv.toDataURL('image/jpeg',0.5)); }catch(e){res(null);} }; img.onerror=()=>res(null); img.src=src; });
    let ok=0;
    for(let i=0;i<alvo.length;i++){
      if(btn) btn.textContent='Gerando '+(i+1)+'/'+alvo.length+'...';
      const m=await mini(alvo[i].foto);
      if(m){ const{error:ue}=await SB.from('profissionais').update({foto_mini:m}).eq('id',alvo[i].id); if(!ue)ok++; }
    }
    if(btn){ btn.disabled=false; btn.textContent='Gerar miniaturas das fotos'; }
    toast('Miniaturas geradas: '+ok+' de '+alvo.length);
  }catch(e){ if(btn){btn.disabled=false;btn.textContent='Gerar miniaturas das fotos';} toast('Não consegui concluir. Tenta de novo.'); }
}
let _blogPosts=[], _blogBlocos=[], _blogCapa=null, _blogEditPubEm=null;
const _TEMAS_ADM={rd:'Redução de danos',clinica:'Clínica e cuidado',politica:'Política de drogas',saude:'Saúde mental',familia:'Família e vínculos',ciencia:'Ciência e evidências',historias:'Histórias e vivências'};
const _INP_B="width:100%;padding:11px 13px;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--tx);font-size:14px;margin-bottom:8px;font-family:inherit";
function slugify(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,80); }
function blSlugAuto(){ const s=$('#bl-slug'); if(s && !s.dataset.touched) s.value=slugify($('#bl-titulo').value); }
// Pré-visualização de como o post aparece no Google + contador da descrição
function blSeoPreview(){
  const box=$('#bl-seo'); if(!box) return;
  const tit=(($('#bl-titulo')||{}).value||'').trim();
  const slug=((($('#bl-slug')||{}).value||'').trim())||slugify(tit)||'seu-post';
  const desc=(($('#bl-resumo')||{}).value||'').trim();
  const n=desc.length;
  const cor = (n>=120&&n<=160)?'#2E9E5B' : (n===0?'var(--txm)' : (n<120?'#B8860B':'#C0616B'));
  const aviso = n===0?'escreva o resumo' : (n<120?'curta demais, tente chegar perto de 150':(n>160?'o Google corta acima de ~160':'bom tamanho'));
  box.innerHTML =
    `<div style="font-size:12px;color:${cor};margin-bottom:8px">Descrição: ${n} caractere${n===1?'':'s'} · ${aviso}</div>`+
    `<div style="border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:var(--card2);max-width:600px">`+
      `<div style="font-size:12px;color:#3C7A4E">dichava.app › blog › p › ${esc(slug)}</div>`+
      `<div style="color:#1a56db;font-size:17px;line-height:1.3;margin:2px 0 3px">${esc(tit||'Título do post')} · Blog dichava</div>`+
      `<div style="font-size:13px;color:var(--txs);line-height:1.45">${esc(desc||'A descrição aparece aqui. É o que o Google mostra embaixo do título.')}</div>`+
    `</div>`;
}
// ===== AUTORES DO BLOG (profissionais da rede) =====
var _blAutores=[]; var _blAutor=null;
async function carregarAutoresBlog(){
  try{
    const {data,error}=await SB.from('profissionais').select('id,nome,foto,foto_mini,reg,tipo_prof,cidade,bio,plano,status');
    if(error)throw error;
    _blAutores=(data||[]).filter(p=>p.nome && (ehPlano(p,'profissional')||ehPlano(p,'clinica')))
      .sort((a,b)=>(a.nome||'').localeCompare(b.nome||''));
    const sel=$('#bl-autor-sel'); if(!sel)return;
    const cur=sel.value;
    sel.innerHTML='<option value="">Autor: escolher profissional da rede…</option>'
      + _blAutores.map(p=>`<option value="${esc(p.id)}">${esc(p.nome)}${p.tipo_prof?' — '+esc(p.tipo_prof):''}</option>`).join('');
    if(cur)sel.value=cur;
  }catch(e){ /* silencioso: se a tabela não abrir, cai no nome manual */ }
}
function blAutorSel(){
  const sel=$('#bl-autor-sel'); const id=sel?sel.value:'';
  if(!id){ _blAutor=null; blAutorPrev(); return; }
  const a=(_blAutores||[]).find(x=>x.id===id); if(!a){ _blAutor=null; blAutorPrev(); return; }
  _blAutor={prof_id:a.id, nome:a.nome, foto:a.foto_mini||a.foto||null, crp:a.reg||null, tipo:a.tipo_prof||null, cidade:a.cidade||null, bio:(a.bio||'').trim()||null};
  const man=$('#bl-autor'); if(man)man.value=a.nome||'';
  blAutorPrev();
}
function blAutorManual(){
  // digitar nome manual desliga o vínculo com profissional (sem mini bio)
  const man=$('#bl-autor'); const sel=$('#bl-autor-sel');
  if(_blAutor && man && sel){ if((man.value||'').trim()!==(_blAutor.nome||'')){ _blAutor=null; sel.value=''; blAutorPrev(); } }
}
function blAutorPrev(){
  const box=$('#bl-autor-prev'); if(!box)return;
  const a=_blAutor;
  if(!a){ box.style.display='none'; box.innerHTML=''; return; }
  box.style.display='flex';
  const meta=[a.tipo,a.crp,a.cidade].filter(Boolean).join(' · ');
  const av=a.foto?`<img src="${esc(a.foto)}" alt="" style="width:44px;height:44px;border-radius:50%;object-fit:cover;flex-shrink:0">`
                 :`<div style="width:44px;height:44px;border-radius:50%;background:var(--line);display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0">${esc(initials(a.nome))}</div>`;
  box.innerHTML=av+`<div style="min-width:0"><div style="font-weight:700">${esc(a.nome||'')}</div>`
    +(meta?`<div style="font-size:12px;color:var(--txm)">${esc(meta)}</div>`:'')
    +`<div style="font-size:11px;color:var(--v,#4CAF5A);margin-top:2px">A mini bio com foto entra automática no fim do texto.</div></div>`;
}
async function carregarBlog(){
  try{blSeoPreview();}catch(_){}
  carregarAutoresBlog();
  const box=$('#bl-list'); if(!box)return;
  try{ const{data,error}=await SB.from('blog_posts').select('*').order('atualizado_em',{ascending:false}); if(error)throw error; _blogPosts=data||[]; renderBlogList(); }
  catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">'+esc(e.message||'erro')+' — rodou o blog-setup.sql?</div>'; }
}
function renderBlogList(){
  const box=$('#bl-list'); if(!box)return;
  if(!_blogPosts.length){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Nenhum texto ainda.</div>'; return; }
  box.innerHTML=_blogPosts.map(p=>`<div style="display:flex;align-items:center;gap:10px;padding:10px 6px;border-bottom:1px solid var(--line);flex-wrap:wrap">
    <div style="flex:1;min-width:0"><div style="font-size:12px;color:var(--txm)">${p.status==='publicado'?'<span style=\"color:var(--v);font-weight:700\">publicado</span>':'rascunho'}${p.tema?' · '+esc(_TEMAS_ADM[p.tema]||p.tema):''}${p.autor_nome?' · '+esc(p.autor_nome):''}${p.destaque_bio?' · <span style=\"color:#C6960E;font-weight:700\">★ na bio</span>':''}</div>
    <div style="font-weight:700;font-size:14px">${esc(p.titulo)}</div></div>
    ${p.status==='publicado'?`<button class="btn ghost sm" onclick="toggleDestaqueBio('${p.id}')" title="Mostrar na bio (dichavando)">${p.destaque_bio?'★ Na bio':'☆ Bio'}</button>`:''}
    <button class="btn ghost sm" onclick="editarBlogPost('${p.id}')">Editar</button>
    ${p.status==='publicado'?`<button class="btn ghost sm" onclick="despublicarBlog('${p.id}')">Despublicar</button>`:''}
    <button class="btn ghost sm" style="color:#C0616B" onclick="excluirBlog('${p.id}')">Excluir</button></div>`).join('');
  const nb=_blogPosts.filter(p=>p.destaque_bio && p.status==='publicado').length;
  const hint=document.getElementById('bl-bio-hint'); if(hint) hint.textContent = nb? (nb+' texto(s) marcado(s) pra bio (aparecem os 6 mais recentes)') : 'Marque textos com "☆ Bio" pra aparecerem em "Últimas publicações" na bio.';
}
async function toggleDestaqueBio(id){ const p=_blogPosts.find(x=>x.id===id); if(!p)return;
  try{ const r=await SB.from('blog_posts').update({destaque_bio:!p.destaque_bio}).eq('id',id); if(r.error)throw r.error; carregarBlog(); }
  catch(e){ toast('Não consegui concluir. Rodou o blog-destaque-bio-setup.sql?',4000); } }
// ── Editor de texto (contenteditable) ──
function blFmt(cmd){ document.execCommand(cmd,false,null); const e=$('#bl-editor'); if(e)e.focus(); }
function blBlock(tag){ document.execCommand('formatBlock',false,tag); const e=$('#bl-editor'); if(e)e.focus(); }
function blLink(){ const u=prompt('Cole o link (URL):',''); if(u){ document.execCommand('createLink',false,u); } const e=$('#bl-editor'); if(e)e.focus(); }
async function blInsertImg(input){ const f=input.files&&input.files[0]; if(!f)return; const st=$('#bl-status'); const e=$('#bl-editor'); if(e)e.focus();
  try{ if(st)st.textContent='Enviando imagem…'; const url=await _uploadBlog(f); document.execCommand('insertHTML',false,'<figure><img src="'+url+'" alt=""></figure><p><br></p>'); if(st)st.textContent=''; }
  catch(err){ if(st)st.textContent='Erro no upload: '+((err&&err.message)||err); } input.value=''; }
// converte posts antigos (blocos) pro editor de texto
function blBlocosToHtml(blocos){ return (blocos||[]).map(function(b){
  if(b.t==='h') return '<h2>'+esc(b.x||'')+'</h2>';
  if(b.t==='img') return '<figure><img src="'+esc(b.url||'')+'" alt="'+esc(b.cap||'')+'">'+(b.cap?'<figcaption>'+esc(b.cap)+'</figcaption>':'')+'</figure>';
  if(b.t==='quote') return '<blockquote>'+esc(b.x||'')+(b.by?'<br><small>'+esc(b.by)+'</small>':'')+'</blockquote>';
  return '<p>'+esc(b.x||'').replace(/\n/g,'<br>')+'</p>';
}).join(''); }
// limpa o HTML pra um conjunto seguro de tags antes de salvar
const _BL_ALLOWED={P:[],H2:[],H3:[],BR:[],STRONG:[],B:[],EM:[],I:[],U:[],BLOCKQUOTE:[],UL:[],OL:[],LI:[],SMALL:[],A:['href','target','rel'],FIGURE:[],FIGCAPTION:[],IMG:['src','alt']};
function blSanitize(html){
  const doc=new DOMParser().parseFromString('<div id="__r">'+(html||'')+'</div>','text/html');
  const root=doc.getElementById('__r');
  (function clean(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(ch){
      if(ch.nodeType===8){ ch.parentNode.removeChild(ch); return; }      // comentário
      if(ch.nodeType!==1) return;                                          // texto ok
      const tag=ch.tagName;
      if(tag==='SCRIPT'||tag==='STYLE'){ ch.parentNode.removeChild(ch); return; }
      if(tag==='DIV'){ const p=doc.createElement('p'); while(ch.firstChild)p.appendChild(ch.firstChild); ch.parentNode.replaceChild(p,ch); clean(p); return; }
      if(!_BL_ALLOWED[tag]){ const parent=ch.parentNode; clean(ch); while(ch.firstChild)parent.insertBefore(ch.firstChild,ch); parent.removeChild(ch); return; }
      Array.prototype.slice.call(ch.attributes).forEach(function(a){ if(_BL_ALLOWED[tag].indexOf(a.name.toLowerCase())<0) ch.removeAttribute(a.name); });
      if(tag==='A'){ const h=ch.getAttribute('href')||''; if(/^\s*javascript:/i.test(h)){ ch.removeAttribute('href'); } else { ch.setAttribute('target','_blank'); ch.setAttribute('rel','noopener'); } }
      clean(ch);
    });
  })(root);
  return root.innerHTML.replace(/<p>(\s|<br>)*<\/p>/gi,'').trim();
}
async function _uploadBlog(file){
  const ext=(file.name.split('.').pop()||'jpg').toLowerCase();
  const path='posts/'+Date.now()+'-'+Math.random().toString(36).slice(2,7)+'.'+ext;
  const{error}=await SB.storage.from('blog').upload(path,file,{contentType:file.type,upsert:false});
  if(error)throw error;
  return SB.storage.from('blog').getPublicUrl(path).data.publicUrl;
}
function blCapaRender(){ const pv=$('#bl-capa-prev'); if(pv) pv.innerHTML=_blogCapa?`<img src="${esc(_blogCapa)}" style="max-width:260px;border-radius:10px;display:block;margin-bottom:6px">`:''; }
async function blCapaSel(input){ const f=input.files&&input.files[0]; if(!f)return; const st=$('#bl-status'); try{ if(st)st.textContent='Enviando capa…'; _blogCapa=await _uploadBlog(f); blCapaRender(); if(st)st.textContent=''; }catch(e){ if(st)st.textContent='Erro no upload: '+((e&&e.message)||e); } input.value=''; }
function blCapaRm(){ _blogCapa=null; blCapaRender(); }
function limparBlog(){ ['bl-id','bl-titulo','bl-slug','bl-subtitulo','bl-autor','bl-tags','bl-resumo','bl-data'].forEach(id=>{const el=$('#'+id);if(el){el.value='';el.removeAttribute&&el.removeAttribute('data-touched');}}); const tm=$('#bl-tema'); if(tm)tm.value=''; const asel=$('#bl-autor-sel'); if(asel)asel.value=''; _blAutor=null; blAutorPrev(); _blogBlocos=[]; const ed=$('#bl-editor'); if(ed)ed.innerHTML=''; _blogCapa=null; _blogEditPubEm=null; blCapaRender(); const st=$('#bl-status'); if(st)st.textContent=''; try{blSeoPreview();}catch(_){} try{window.scrollTo(0,0);}catch(_){}}
function editarBlogPost(id){
  const p=_blogPosts.find(x=>x.id===id); if(!p)return;
  const s=(k,v)=>{const el=$('#'+k);if(el)el.value=v==null?'':v;};
  s('bl-id',p.id); s('bl-titulo',p.titulo); s('bl-slug',p.slug); s('bl-subtitulo',p.subtitulo); s('bl-autor',p.autor_nome); s('bl-tags',(p.tags||[]).join(', ')); s('bl-resumo',p.resumo);
  const tm=$('#bl-tema'); if(tm)tm.value=p.tema||''; const sl=$('#bl-slug'); if(sl)sl.dataset.touched='1'; try{blSeoPreview();}catch(_){}
  if(p.autor_prof_id){ _blAutor={prof_id:p.autor_prof_id,nome:p.autor_nome,foto:p.autor_foto,crp:p.autor_crp,tipo:p.autor_tipo,cidade:p.autor_cidade,bio:p.autor_bio}; const asel=$('#bl-autor-sel'); if(asel)asel.value=p.autor_prof_id; }
  else { _blAutor=null; const asel=$('#bl-autor-sel'); if(asel)asel.value=''; }
  blAutorPrev();
  const ed=$('#bl-editor'); if(ed) ed.innerHTML = p.corpo_html ? p.corpo_html : blBlocosToHtml(p.blocos);
  const dt=$('#bl-data'); if(dt) dt.value = (p.publicado_em||'').slice(0,10);
  _blogBlocos=[]; _blogCapa=p.capa||null; _blogEditPubEm=p.publicado_em||null;
  blCapaRender(); try{window.scrollTo(0,0);}catch(_){}
}
async function salvarBlog(publicar){
  const g=id=>{const e=$('#'+id);return e?e.value.trim():'';};
  const titulo=g('bl-titulo'); if(!titulo){toast('Informe o título',1);return;}
  let slug=slugify(g('bl-slug')||titulo); if(!slug)slug='post-'+Date.now();
  const tags=g('bl-tags').split(',').map(s=>s.trim()).filter(Boolean);
  const ed=$('#bl-editor'); const corpo_html=ed?blSanitize(ed.innerHTML):'';
  const dataPub=g('bl-data'); const dataISO=dataPub?new Date(dataPub+'T12:00:00').toISOString():null;
  const row={ titulo, slug, subtitulo:g('bl-subtitulo')||null, tema:g('bl-tema')||null,
    autor_nome:(_blAutor?_blAutor.nome:g('bl-autor'))||null,
    autor_prof_id:_blAutor?_blAutor.prof_id:null,
    autor_foto:_blAutor?_blAutor.foto:null,
    autor_crp:_blAutor?_blAutor.crp:null,
    autor_tipo:_blAutor?_blAutor.tipo:null,
    autor_cidade:_blAutor?_blAutor.cidade:null,
    autor_bio:_blAutor?_blAutor.bio:null,
    tags, capa:_blogCapa||null, resumo:g('bl-resumo')||null, corpo_html:corpo_html||null, blocos:[], atualizado_em:new Date().toISOString() };
  if(publicar){ row.status='publicado'; row.publicado_em=dataISO||_blogEditPubEm||new Date().toISOString(); } else { row.status='rascunho'; if(dataISO)row.publicado_em=dataISO; }
  const id=g('bl-id');
  try{
    let r; if(id){ r=await SB.from('blog_posts').update(row).eq('id',id); } else { r=await SB.from('blog_posts').insert(row); }
    if(r.error)throw r.error;
    toast(publicar?'Publicado':'Rascunho salvo'); await carregarBlog(); if(!id) limparBlog();
  }catch(e){ const m=(e&&e.message)||e; toast(/duplicate|unique/i.test(m)?'Já existe um post com esse slug. Mude o slug.':'Erro: '+m,1); }
}
async function despublicarBlog(id){ try{ const r=await SB.from('blog_posts').update({status:'rascunho'}).eq('id',id); if(r.error)throw r.error; carregarBlog(); }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); } }
async function excluirBlog(id){ if(!confirm('Excluir este texto?'))return; try{ const r=await SB.from('blog_posts').delete().eq('id',id); if(r.error)throw r.error; toast('Excluído'); if($('#bl-id').value===id)limparBlog(); carregarBlog(); }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); } }
let _redeEv=[], _redeInts=[], _redeIntsErr='';
const _AREA_NOME={interv:'Grupos de intervisão',rodas:'Rodas de conversa',eventos:'Eventos internos'};
function _fmtRD(d){ try{ const[y,m,dd]=d.split('-'); return dd+'/'+m+'/'+y; }catch(_){ return d; } }
async function carregarRedeAdmin(){
  const box=$('#re-list'); if(!box)return;
  try{
    const{data,error}=await SB.from('rede_eventos').select('*').order('area').order('data',{ascending:true});
    if(error)throw error;
    _redeEv=data||[];
    try{ const r2=await SB.from('rede_interesses').select('area,item,area_nome,nome,criado_em'); _redeInts=r2.data||[]; _redeIntsErr=r2.error?(r2.error.message||'erro'):''; }catch(e){ _redeInts=[]; _redeIntsErr=(e&&e.message)||'erro'; }
    renderRedeAdmin();
  }catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">'+esc(e.message||'erro')+' — rodou o rede-eventos-setup.sql?</div>'; }
}
function renderRedeAdmin(){
  const box=$('#re-list'); if(!box)return;
  if(!_redeEv.length){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Nenhum encontro cadastrado ainda.</div>'; return; }
  box.innerHTML=_redeEv.map(e=>{
    const ints=(_redeInts||[]).filter(x=>x.area===e.area && (x.item||'')===(e.titulo||''));
    const nomes=ints.map(x=>esc(x.nome||'sem nome')).join(', ');
    return `<div style="padding:12px 6px;border-bottom:1px solid var(--line)">
      <div style="font-size:12px;color:var(--txm)">${esc(_AREA_NOME[e.area]||e.area)}${e.data?' · '+esc(_fmtRD(e.data)):''}${e.hora?' · '+esc(e.hora):''}${e.ativo?'':' · <span style=\"color:#C0616B\">oculto</span>'}</div>
      <div style="font-weight:700;font-size:14.5px">${esc(e.titulo)}</div>
      ${e.sub?`<div style="font-size:12.5px;color:var(--txs)">${esc(e.sub)}</div>`:''}
      <div style="margin-top:6px;font-size:12.5px">${ints.length?`<span style="color:var(--v);font-weight:800">${ints.length} interessado${ints.length>1?'s':''}</span> <span style="color:var(--txs)">· ${nomes}</span>`:'<span style="color:var(--txm)">Sem interessados ainda</span>'}</div>
      <div class="pacts" style="margin-top:9px">
        <button class="btn ghost sm" onclick="editarEventoRede('${e.id}')">Editar</button>
        <button class="btn ghost sm" onclick="toggleEventoRede('${e.id}')">${e.ativo?'Ocultar':'Mostrar'}</button>
        <button class="btn ghost sm" style="color:#C0616B" onclick="removerEventoRede('${e.id}')">Excluir</button>
      </div>
    </div>`;
  }).join('');
  // Interesses que não casam com nenhum encontro atual (ex.: título editado depois).
  const casados=new Set(_redeEv.map(e=>e.area+'||'+(e.titulo||'')));
  const orfaos=(_redeInts||[]).filter(x=>!casados.has(x.area+'||'+(x.item||'')));
  if(orfaos.length){
    const porItem={};
    orfaos.forEach(x=>{ const k=x.area+'||'+(x.item||''); (porItem[k]=porItem[k]||{area:x.area,item:x.item,area_nome:x.area_nome,nomes:[]}).nomes.push(x.nome||'sem nome'); });
    box.innerHTML+='<div style="margin-top:14px;padding-top:10px;border-top:2px solid var(--line)"><div style="font-size:12px;color:var(--txm);font-weight:700;letter-spacing:.04em;text-transform:uppercase">Outros interesses</div>'+
      Object.values(porItem).map(g=>`<div style="padding:10px 6px;border-bottom:1px solid var(--line)">
        <div style="font-size:12px;color:var(--txm)">${esc(g.area_nome||_AREA_NOME[g.area]||g.area)}</div>
        <div style="font-weight:700;font-size:14px">${esc(g.item||'(sem encontro)')}</div>
        <div style="margin-top:5px;font-size:12.5px"><span style="color:var(--v);font-weight:800">${g.nomes.length} interessado${g.nomes.length>1?'s':''}</span> <span style="color:var(--txs)">· ${esc(g.nomes.join(', '))}</span></div>
      </div>`).join('')+'</div>';
  }
  if(_redeIntsErr){ box.innerHTML+='<div style="margin-top:10px;font-size:12px;color:#C0616B">Não consegui ler os interesses ('+esc(_redeIntsErr)+'). Rode o rede-interesses-setup.sql (política "admin le interesses").</div>'; }
  else if(!_redeInts.length){ box.innerHTML+='<div style="margin-top:10px;font-size:12px;color:var(--txm)">Nenhum interesse registrado ainda. Se um profissional já clicou em "Tenho interesse" e nada aparece, confira se a política "admin le interesses" do rede-interesses-setup.sql foi aplicada.</div>'; }
}
function limparEventoRede(){ ['re-id','re-titulo','re-sub','re-data','re-hora','re-link','re-tag','re-video'].forEach(id=>{const el=$('#'+id);if(el)el.value='';}); const st=$('#re-status'); if(st)st.textContent=''; }
async function salvarEventoRede(){
  const g=id=>{const e=$('#'+id);return e?e.value.trim():'';};
  const titulo=g('re-titulo'); if(!titulo){toast('Informe o título',1);return;}
  const row={area:g('re-area')||'eventos',titulo,sub:g('re-sub')||null,data:g('re-data')||null,hora:g('re-hora')||null,link:g('re-link')||null,tag:g('re-tag')||null,video:g('re-video')||null};
  const id=g('re-id');
  try{
    let r; if(id){ r=await SB.from('rede_eventos').update(row).eq('id',id); } else { r=await SB.from('rede_eventos').insert(row); }
    if(r.error)throw r.error;
    toast('Encontro salvo'); limparEventoRede(); carregarRedeAdmin();
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
function editarEventoRede(id){
  const e=_redeEv.find(x=>x.id===id); if(!e)return;
  const s=(k,v)=>{const el=$('#'+k);if(el)el.value=v||'';};
  s('re-id',e.id); s('re-area',e.area); s('re-titulo',e.titulo); s('re-sub',e.sub); s('re-data',e.data); s('re-hora',e.hora); s('re-link',e.link); s('re-tag',e.tag); s('re-video',e.video);
  try{window.scrollTo(0,0);}catch(_){}
}
async function toggleEventoRede(id){
  const e=_redeEv.find(x=>x.id===id); if(!e)return;
  try{ const r=await SB.from('rede_eventos').update({ativo:!e.ativo}).eq('id',id); if(r.error)throw r.error; carregarRedeAdmin(); }catch(err){ toast('Não consegui concluir. Tenta de novo.',1); }
}
async function removerEventoRede(id){
  if(!confirm('Excluir este encontro?'))return;
  try{ const r=await SB.from('rede_eventos').delete().eq('id',id); if(r.error)throw r.error; toast('Excluído'); carregarRedeAdmin(); }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
function renderProfs(){
  const emTeste=PROFS.filter(p=>ehTrial(p)&&p.email);
  const pb=$('#prof-bulk'); if(pb) pb.innerHTML = '<button class="btn ghost sm" id="btn-minis" onclick="gerarMiniaturasAll()">Gerar miniaturas das fotos</button> ' + (emTeste.length?('<button class="btn ghost sm" onclick="enviarCheckinTodosTeste()">📧 Check-in por e-mail p/ todos em teste ('+emTeste.length+')</button>'):'');
  let list=PROFS.slice();
  list=list.filter(p=>{
    const {ativo,expirado}=statusInfo(p);
    if(_filtro==='todos')return true;
    if(_filtro==='pagantes')return ativo && !ehTrial(p);
    if(_filtro==='plano-essencial')return ativo && !ehTrial(p) && ehPlano(p,'essencial');
    if(_filtro==='plano-profissional')return ativo && !ehTrial(p) && ehPlano(p,'profissional');
    if(_filtro==='plano-clinica')return ativo && !ehTrial(p) && ehPlano(p,'clinica');
    if(_filtro==='teste')return ehTrial(p);
    if(_filtro==='reaprovar')return p.status==='reaprovar';
    if(_filtro==='pendente')return (p.status||'pendente')==='pendente' && !ativo;
    if(_filtro==='ativo')return ativo;
    if(_filtro==='expirado')return expirado;
    if(_filtro==='rejeitado')return p.status==='rejeitado';
    return true;
  });
  if(!list.length){ $('#plist').innerHTML='<div class="empty">Nenhum profissional aqui.</div>'; return; }
  $('#plist').innerHTML=list.map(p=>{
    const {ativo,expirado}=statusInfo(p);
    const chips=[];
    if(ativo)chips.push('<span class="chip v">● Ativo</span>');
    else if(expirado)chips.push('<span class="chip e">Expirado</span>');
    else chips.push('<span class="chip a">Aguardando liberação</span>');
    if(p.status==='aprovado')chips.push('<span class="chip v">Perfil aprovado</span>');
    else if(p.status==='rejeitado')chips.push('<span class="chip e">Rejeitado</span>');
    else if(p.status==='reaprovar')chips.push('<span class="chip a">🔄 Editou o perfil — reaprovar</span>');
    else chips.push('<span class="chip a">Perfil pendente</span>');
    if(p.plano)chips.push('<span class="chip b">'+esc(planoNome(p.plano))+(planoPreco(p.plano)?' · '+esc(planoPreco(p.plano)):'')+'</span>');
    if(ehRecorrente(p))chips.push('<span class="chip b">♻️ Recorrente</span>');
    if(ehTrial(p))chips.push('<span class="chip a">🎁 Teste grátis</span>');
    if(p.oculto_diretorio)chips.push('<span class="chip e">🙈 Oculto no diretório</span>');
    if(p.acesso_ate)chips.push('<span class="chip b">até '+fmtData(p.acesso_ate)+'</span>');
    if(p.tem_comprovante)chips.push('<span class="chip v">📎 comprovante</span>');
    if(p.n_aval)chips.push('<span class="chip">'+(p.media_aval||'—')+' ★ ('+p.n_aval+')</span>');
    const acts=[];
    if(!ativo)acts.push(`<button class="btn wv sm" onclick="abrirLiberar('${p.id}')">✓ Liberar acesso</button>`);
    else acts.push(`<button class="btn ghost sm" onclick="abrirLiberar('${p.id}')">Renovar / editar</button>`);
    if(!ativo)acts.push(`<button class="btn ghost sm" onclick="liberarTrial('${p.id}')">🎁 Teste 7 dias</button>`);
    if(ehTrial(p))acts.push(`<button class="btn ghost sm" onclick="estenderTeste('${p.id}')">⏳ Estender teste</button>`);
    if(p.status==='reaprovar')acts.push(`<button class="btn wv sm" onclick="acao('${p.id}','aprovar')">✓ Aprovar edição</button>`);
    else if((p.status||'pendente')!=='aprovado')acts.push(`<button class="btn ghost sm" onclick="acao('${p.id}','aprovar')">Aprovar perfil</button>`);
    acts.push(`<button class="btn ghost sm" onclick="toggleOculto('${p.id}',${p.oculto_diretorio?'true':'false'})">${p.oculto_diretorio?'👁 Mostrar no diretório':'🙈 Ocultar do diretório'}</button>`);
    if(ativo)acts.push(`<button class="btn dg sm" onclick="acao('${p.id}','bloquear')">Bloquear</button>`);
    if(p.status!=='rejeitado')acts.push(`<button class="btn dg sm" onclick="acao('${p.id}','rejeitar')">Rejeitar</button>`);
    if(p.tem_comprovante)acts.push(`<button class="btn ghost sm" onclick="verComprovante('${p.id}')">📎 Ver comprovante</button>`);
    // Quem já tem acesso (testando ou ativo) → contato abre com o check-in de feedback.
    const temAcesso=ativo||ehTrial(p);
    const checkTxt=temAcesso?profMsgCheckin(p):'';
    const waTxt=checkTxt?('?text='+encodeURIComponent(checkTxt)):'';
    const wa = p.telefone?('<a class="btn wa sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+waTxt+'" target="_blank" rel="noopener">💬 WhatsApp</a>'):'';
    // Todo profissional tem e-mail (é o login) → botão de e-mail sempre disponível,
    // útil pra contatar quem não cadastrou telefone. Já vem com o check-in escrito.
    const mailAssunto=temAcesso?'Como está sendo o painel pra você? 💚':'Rede Dichava 💚';
    const mailBody=checkTxt?('&body='+encodeURIComponent(checkTxt.replace(/\*/g,''))):'';
    const mail = p.email?('<a class="btn ghost sm" href="mailto:'+esc(p.email)+'?subject='+encodeURIComponent(mailAssunto)+mailBody+'">✉️ E-mail</a>'):'';
    // Envio direto pelo Resend (não abre o app de e-mail) — só pra quem já usa o painel.
    const checkinBtn = (temAcesso&&p.email)?('<button class="btn ghost sm" onclick="enviarCheckinEmail(\''+p.id+'\')">📧 Check-in</button>'):'';
    // Convite pro grupo de WhatsApp da Rede — só pra quem já está no app (ativo/teste).
    const _pn=wlFirst(p.nome); const grupoMsg='Oi'+(_pn?(', '+_pn):'')+'! Criei um grupo no WhatsApp só pros profissionais da Rede dichava, pra ser um espaço aberto de troca: ideias, propostas e pedidos, como divulgação. Você já faz parte da rede, então esse grupo é seu também. Bora? 💚\n\nhttps://chat.whatsapp.com/JDvGNyCW0Vu5Zj7WuNYznt';
    const grupoBtn = (temAcesso&&p.telefone)?('<a class="btn wv sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+'?text='+encodeURIComponent(grupoMsg)+'" target="_blank" rel="noopener">👥 Convidar pro grupo</a>'):'';
    // Convite pra fechar a assinatura — quem está no teste ou já expirou. Tom "falta pouco".
    const convMsg = (ehTrial(p)
      ? 'Oi'+(_pn?(', '+_pn):'')+'! Passando pra saber como está sendo o dichava pra você nesses dias de teste. 💚\n\nGostei de ter você por aqui e queria muito te ver de vez na Rede Dichava. Falta pouco: é só ativar o plano e você segue com o painel completo, aparecendo no diretório pros pacientes e com tudo que já está usando.\n\nQualquer dúvida sobre plano ou valor me chama por aqui que eu te ajudo. Bora fazer parte?'
      : 'Oi'+(_pn?(', '+_pn):'')+'! Aqui é do dichava. 💚\n\nSeu acesso ao painel pausou, mas seu perfil e seus dados continuam guardadinhos esperando você. Falta pouco pra voltar: é só reativar o plano que tudo volta como estava, e você aparece de novo no diretório pros pacientes.\n\nSe quiser, me chama por aqui que eu reativo pra você. Queria muito te ver de volta na Rede.');
    const convBtn = ((ehTrial(p)||expirado)&&p.telefone)?('<a class="btn wa sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+'?text='+encodeURIComponent(convMsg)+'" target="_blank" rel="noopener">💚 Convidar pra Rede</a>'):'';
    return `<div class="pcard ${!ativo&&!expirado?'pend':''}">
      <div class="phead" onclick="abrirDetalheProf('${p.id}')" style="cursor:pointer" title="Ver ficha completa">
        <div class="pav">${initials(p.nome)}</div>
        <div style="flex:1;min-width:0">
          <div class="pn">${esc(p.nome||'Sem nome')} <span style="color:var(--txs);font-weight:600;font-size:12px">· ver ficha ›</span></div>
          <div class="pmeta">${esc(p.tipo_prof||'Profissional')}${p.reg?' · '+esc(p.reg):''}${p.cidade?' · '+esc(p.cidade):''}</div>
          <div class="pmeta">${esc(p.email||'')}${p.telefone?' · '+esc(p.telefone):''}</div>
          <div class="chips">${chips.join('')}</div>
        </div>
      </div>
      ${p.obs_admin?`<div class="obs">📝 ${esc(p.obs_admin)}</div>`:''}
      <div class="pacts">${acts.join('')}${wa}${convBtn}${grupoBtn}${mail}${checkinBtn}</div>
    </div>`;
  }).join('');
}

function abrirLiberar(id){
  const p=PROFS.find(x=>x.id===id); if(!p)return;
  $('#modalRoot').innerHTML=`<div class="mbg" onclick="if(event.target===this)fecharModal()"><div class="modal">
    <h3>Liberar acesso — ${esc(p.nome||'')}</h3>
    <div class="field"><label>Plano assinado</label><select id="m-plano">
      ${PLANOS.map(pl=>`<option value="${pl.k}" ${p.plano===pl.k?'selected':''}>${esc(pl.nome)} — ${esc(pl.preco)}</option>`).join('')}
    </select></div>
    <div class="field"><label>Tipo de cobrança</label><select id="m-tipo" onchange="libTipoChange()">
      <option value="manual" ${!ehRecorrente(p)?'selected':''}>Manual — link avulso (você renova a cada período)</option>
      <option value="recorrente" ${ehRecorrente(p)?'selected':''}>♻️ Recorrente — cobrança automática (você confirma todo mês)</option>
    </select></div>
    <div class="field"><label>Período / validade</label><select id="m-meses">
      <option value="1">Mensal (1 mês)</option>
      <option value="3">Trimestral (3 meses)</option>
      <option value="6">Semestral (6 meses)</option>
      <option value="12">Anual (12 meses)</option>
      <option value="0">Sem validade (vitalício)</option>
    </select></div>
    <div id="m-rec-note" style="display:none;font-size:12.5px;color:#8a6b00;background:#fff6e8;border-radius:9px;padding:9px 11px;margin:-4px 0 12px">♻️ Recorrente: libere <b>1 mês</b>. Todo mês, confira no PagBank se a mensalidade caiu e clique em <b>"Confirmar mensalidade"</b> pra renovar +1 mês. O acesso só é cortado se você não confirmar.</div>
    <div class="field"><label>Anotação (opcional)</label><input id="m-obs" placeholder="ex: pagou Pix 24/07" value="${esc((p.obs_admin||'').replace(/♻️ Recorrente[^·]*·?\s*/,'').replace(/🎁\s*Teste gr[aá]tis.*/is,'').trim())}"></div>
    <div style="display:flex;gap:8px;margin-top:6px">
      <button class="btn ghost" style="flex:1" onclick="fecharModal()">Cancelar</button>
      <button class="btn" style="flex:1" onclick="confirmarLiberar('${id}')">Liberar</button>
    </div>
    <div style="border-top:1px solid var(--line,#2a2a2a);margin:14px 0 10px"></div>
    <button class="btn ghost" style="width:100%" onclick="liberarTrial('${id}')">🎁 Liberar teste grátis de 7 dias</button>
    <div style="font-size:12px;color:var(--txm,#999);margin-top:7px;line-height:1.4">Dá acesso completo por 7 dias sem cobrar nada. No 7º dia o acesso é cortado até o pagamento. Usa o plano selecionado acima.</div>
  </div></div>`;
  try{libTipoChange();}catch(e){}
}
function ehTrial(p){ return /🎁|teste gr[aá]tis|trial/i.test((p&&p.obs_admin)||''); }
async function liberarTrial(id){
  const p=PROFS.find(x=>x.id===id); if(!p)return;
  const sel=$('#m-plano'); const plano=(sel&&sel.value)||p.plano||'essencial';
  if(!confirm('Liberar 7 dias de teste grátis do plano '+planoNome(plano)+' para '+(p.nome||'este profissional')+'?\n\nAcesso completo por 7 dias, sem cobrança. Depois disso o acesso é cortado até o pagamento.')) return;
  _libPlano=plano;
  const ate=new Date(Date.now()+7*864e5).toLocaleDateString('pt-BR');
  const obs='🎁 Teste grátis 7 dias ('+planoNome(plano)+') · até '+ate;
  await acao(id,'trial',7,obs);
  _libPlano=null;
}
// Estende o teste grátis por +N dias (a partir de hoje). Não reenvia boas-vindas.
async function estenderTeste(id){
  const p=PROFS.find(x=>x.id===id); if(!p)return;
  const raw=prompt('Estender o teste de '+(p.nome||'este profissional')+' por quantos dias (a partir de hoje)?','7');
  if(raw===null)return;
  const dias=parseInt(raw,10)||0;
  if(dias<=0){ toast('Informe um número de dias válido.',1); return; }
  const plano=p.plano||'essencial';
  const ate=new Date(Date.now()+dias*864e5).toLocaleDateString('pt-BR');
  const obs='🎁 Teste grátis ('+planoNome(plano)+') · até '+ate;
  _libPlano=plano; _skipBoasVindas=true; // extensão não reenvia boas-vindas
  await acao(id,'trial',dias,obs);
  _libPlano=null;
}
function fecharModal(){ $('#modalRoot').innerHTML=''; }
let _libPlano=null,_skipBoasVindas=false;
function ehRecorrente(p){ return /♻️|recorrente/i.test((p&&p.obs_admin)||''); }
function libTipoChange(){
  const rec=$('#m-tipo').value==='recorrente';
  const note=$('#m-rec-note'); if(note)note.style.display=rec?'block':'none';
  const ms=$('#m-meses'); if(rec&&ms)ms.value='1';
}
async function confirmarLiberar(id){
  const p=PROFS.find(x=>x.id===id);
  let meses=parseInt($('#m-meses').value,10)||0;
  let obs=$('#m-obs').value.trim();
  obs=obs.replace(/🎁\s*Teste gr[aá]tis.*/is,'').trim(); // liberação paga nunca mantém o status de teste
  _libPlano=$('#m-plano').value||null;
  const rec=$('#m-tipo').value==='recorrente';
  if(rec){
    const marker='♻️ Recorrente ('+planoNome(_libPlano)+')';
    obs=obs?(marker+' · '+obs):marker;
  }
  // Boas-vindas só na PRIMEIRA liberação. Se a pessoa já teve acesso antes
  // (renovação manual do Pix, ou conversão de teste em pago), não reenvia.
  _skipBoasVindas = !!(p && (p.liberado_em || p.acesso_ate || p.ativo));
  fecharModal();
  await acao(id,'liberar',meses,obs||null);
  _libPlano=null;
}
// Confirma que a mensalidade recorrente caiu e renova +1 mês, mantendo o marcador.
async function confirmarMensalidade(id){
  const p=PROFS.find(x=>x.id===id); if(!p)return;
  if(!confirm('Confirmar que a mensalidade recorrente do plano '+planoNome(p.plano)+' caiu no PagBank e renovar +1 mês de acesso?')) return;
  _libPlano=p.plano||null;
  const obs='♻️ Recorrente ('+planoNome(p.plano)+') · última confirmação '+new Date().toLocaleDateString('pt-BR');
  _skipBoasVindas=true; // renovação mensal não reenvia boas-vindas
  await acao(id,'liberar',1,obs);
  _libPlano=null;
}
async function verComprovante(id){
  try{
    const {data,error}=await SB.rpc('admin_comprovante',{p_id:id});
    if(error) throw error;
    if(!data){ toast('Sem comprovante enviado.',1); return; }
    const w=window.open('','_blank');
    if(w) w.document.write('<title>Comprovante</title><body style="margin:0;background:#111;display:flex;align-items:center;justify-content:center;min-height:100vh"><img src="'+data+'" style="max-width:100%;max-height:100vh"></body>');
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}
// Dispara o e-mail de boas-vindas (Edge Function email-boasvindas).
// Silencioso: se falhar, não trava a liberação — só avisa discreto.
async function enviarBoasVindas(p,trial){
  if(!p||!p.email) return;
  try{
    const {data,error}=await SB.functions.invoke('email-boasvindas',{body:{to:p.email,nome:p.nome||'',trial:!!trial}});
    if(error){ let det=''; try{const b=await error.context.json(); det=b&&(b.erro||b.motivo||'');}catch(_){}; throw new Error(det||error.message||'erro'); }
    if(data&&data.erro){ throw new Error(typeof data.erro==='string'?data.erro:JSON.stringify(data.erro)); }
    toast('✉️ E-mail de boas-vindas enviado');
  }catch(e){ toast('Liberado, mas o e-mail falhou: '+(e.message||''),1); }
}
// Aviso ao profissional quando o perfil (ou uma edição) é aprovado e entra no diretório.
function perfilAprovadoHtml(nome){
  var primeiro = nome ? esc(String(nome).trim().split(/\s+/)[0]) : '';
  return '<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#18241B">'
   +'<div style="background:#1E6B3A;color:#fff;padding:22px 24px;border-radius:14px 14px 0 0">'
     +'<div style="font-size:20px;font-weight:800">dichava</div>'
     +'<div style="font-size:13px;color:#CFE4D4;margin-top:2px">Rede dichava</div></div>'
   +'<div style="border:1px solid #e6ece7;border-top:none;border-radius:0 0 14px 14px;padding:24px">'
     +'<p style="font-size:16px;font-weight:700;margin:0 0 12px">Seu perfil foi aprovado'+(primeiro?(' e está no ar, '+primeiro):' e está no ar')+'!</p>'
     +'<p style="font-size:14px;line-height:1.6;margin:0 0 14px;color:#3a463c">Revisamos o seu perfil e ele já aparece no diretório da Rede dichava. Quem procura cuidado com redução de danos pode te encontrar por lá.</p>'
     +'<p style="margin:0 0 20px"><a href="https://dichava.app/landing/rede.html" style="background:#2FA35F;color:#fff;text-decoration:none;font-weight:800;font-size:14px;padding:11px 18px;border-radius:10px;display:inline-block">Ver o diretório</a></p>'
     +'<p style="font-size:13.5px;line-height:1.6;margin:0 0 4px;color:#3a463c">Qualquer ajuste, é só editar no painel: <a href="https://dichava.app/clinica/" style="color:#1E6B3A">dichava.app/clinica</a>. Toda edição passa por uma revisão rápida antes de ir ao ar.</p>'
     +'<p style="font-size:13.5px;line-height:1.6;margin:14px 0 0;color:#3a463c">Um abraço,<br>Alexandre, Rede dichava</p>'
   +'</div></div>';
}
async function enviarPerfilAprovado(p){
  if(!p||!p.email) return;
  try{
    var r=await SB.functions.invoke('admin-email',{body:{to:p.email,subject:'Seu perfil foi aprovado no diretório da Rede dichava',html:perfilAprovadoHtml(p.nome)}});
    if(r.error) throw r.error; if(r.data&&r.data.erro) throw new Error('erro');
    toast('✉️ Aviso de aprovação enviado');
  }catch(e){ toast('Aprovado, mas o e-mail de aviso falhou.',3500); }
}
// Ficha completa do profissional (curadoria). Busca a linha inteira (admin tem RLS).
// Nunca mostra senha — senhas ficam no auth do Supabase, nem chegam ao cliente.
function baixarFotoAtual(){
  const f=window._detFoto; if(!f){ toast('Este profissional não tem foto.'); return; }
  let ext='jpg'; const m=/^data:image\/([a-z0-9]+)/i.exec(f); if(m) ext=(m[1]==='jpeg'?'jpg':m[1]);
  const nome=(window._detNome||'profissional').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/(^-|-$)/g,'').toLowerCase()||'profissional';
  const a=document.createElement('a'); a.href=f; a.download='dichava-'+nome+'.'+ext;
  document.body.appendChild(a); a.click(); a.remove();
}
async function abrirDetalheProf(id){
  $('#modalRoot').innerHTML='<div class="mbg" onclick="if(event.target===this)fecharModal()"><div class="modal" style="max-width:560px;max-height:88vh;overflow:auto"><div style="text-align:center;padding:26px"><span class="spin"></span></div></div></div>';
  const base=PROFS.find(x=>x.id===id)||{};
  let p=base;
  try{ const{data,error}=await SB.from('profissionais').select('*').eq('id',id).maybeSingle(); if(!error&&data)p=Object.assign({},base,data); }catch(e){}
  window._detFoto=p.foto||null; window._detNome=p.nome||'';
  const {ativo,expirado}=statusInfo(p);
  const S=v=>esc(String(v));
  const row=(l,v)=>(v!==undefined&&v!==null&&String(v).trim()!=='')?('<div style="display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line)"><div style="min-width:118px;color:var(--txs);font-size:12.5px">'+l+'</div><div style="flex:1;font-size:13.5px">'+S(v)+'</div></div>'):'';
  const sec=t=>'<div style="font-weight:800;font-size:12px;color:var(--v);margin:16px 0 2px;text-transform:uppercase;letter-spacing:.6px">'+t+'</div>';
  const lnk=v=>v?('<a href="'+(/^https?:/.test(v)?esc(v):'https://'+esc(v))+'" target="_blank" rel="noopener" style="color:var(--v);word-break:break-all">'+S(v)+'</a>'):'';
  const lrow=(l,v)=>v?('<div style="display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--line)"><div style="min-width:118px;color:var(--txs);font-size:12.5px">'+l+'</div><div style="flex:1;font-size:13.5px">'+lnk(v)+'</div></div>'):'';
  const chips=[];
  if(ativo)chips.push('<span class="chip v">● Ativo</span>'); else if(expirado)chips.push('<span class="chip e">Expirado</span>'); else chips.push('<span class="chip a">Aguardando liberação</span>');
  if(p.status==='aprovado')chips.push('<span class="chip v">Perfil aprovado</span>'); else if(p.status==='rejeitado')chips.push('<span class="chip e">Rejeitado</span>'); else if(p.status==='reaprovar')chips.push('<span class="chip a">🔄 Reaprovar</span>'); else chips.push('<span class="chip a">Perfil pendente</span>');
  if(ehTrial(p))chips.push('<span class="chip a">🎁 Teste</span>');
  if(p.oculto_diretorio)chips.push('<span class="chip e">🙈 Oculto</span>');
  const foto=p.foto?('<img src="'+esc(p.foto)+'" style="width:60px;height:60px;border-radius:50%;object-fit:cover;flex-shrink:0">'):('<div class="pav" style="width:60px;height:60px;flex-shrink:0">'+initials(p.nome)+'</div>');
  const acts=[];
  if(p.status==='reaprovar')acts.push('<button class="btn wv sm" onclick="acao(\''+p.id+'\',\'aprovar\')">✓ Aprovar edição</button>');
  else if((p.status||'pendente')!=='aprovado')acts.push('<button class="btn wv sm" onclick="acao(\''+p.id+'\',\'aprovar\')">✓ Aprovar perfil</button>');
  if(!ativo)acts.push('<button class="btn sm" onclick="abrirLiberar(\''+p.id+'\')">Liberar acesso</button>');
  if(!ativo)acts.push('<button class="btn ghost sm" onclick="liberarTrial(\''+p.id+'\')">🎁 Teste 7 dias</button>');
  acts.push('<button class="btn ghost sm" onclick="toggleOculto(\''+p.id+'\','+(p.oculto_diretorio?'true':'false')+')">'+(p.oculto_diretorio?'👁 Mostrar':'🙈 Ocultar')+'</button>');
  if(ativo)acts.push('<button class="btn dg sm" onclick="acao(\''+p.id+'\',\'bloquear\')">Bloquear</button>');
  if(p.status!=='rejeitado')acts.push('<button class="btn dg sm" onclick="acao(\''+p.id+'\',\'rejeitar\')">Rejeitar</button>');
  if(p.foto)acts.push('<button class="btn ghost sm" onclick="baixarFotoAtual()">⬇️ Baixar foto</button>');
  const wa=p.telefone?('<a class="btn wa sm" href="https://wa.me/55'+String(p.telefone).replace(/\D/g,'')+'" target="_blank" rel="noopener">💬 WhatsApp</a>'):'';
  const temLink=p.instagram||p.site||p.linkedin||p.link;
  const html='<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px"><h3 style="margin:0">Ficha do profissional</h3><button aria-label="Fechar" title="Fechar" class="btn ghost sm" onclick="fecharModal()">✕</button></div>'
    +'<div style="display:flex;gap:12px;align-items:center;margin:8px 0 4px">'+foto+'<div style="flex:1;min-width:0"><div style="font-weight:800;font-size:17px">'+S(p.nome||'Sem nome')+'</div><div style="color:var(--txs);font-size:13px">'+S(p.tipo_prof||'Profissional')+'</div><div class="chips" style="margin-top:5px;display:flex;flex-wrap:wrap;gap:5px">'+chips.join('')+'</div></div></div>'
    +sec('Registro & contato')+row('Registro', [p.reg,p.estado].filter(Boolean).join(' · '))+row('E-mail', p.email)+row('WhatsApp/telefone', p.telefone)+row('Cidade', p.cidade)
    +sec('Formação')+row('Instituição', p.instituicao)+row('Ano de formação', p.ano_formacao)+row('Especialização', p.especializacao)
    +sec('Atuação')+row('Especialidades', p.especialidades)+row('Modalidade', p.modalidade)+row('Públicos', p.publicos)+row('Idiomas', p.idiomas)+row('Valor', p.valor)+row('Duração', p.duracao)+row('Disponibilidade', p.disponibilidade)
    +(p.bio?(sec('Bio')+'<div style="font-size:13.5px;line-height:1.6;padding:8px 0;white-space:pre-wrap">'+S(p.bio)+'</div>'):'')
    +(temLink?(sec('Links')+lrow('Instagram',p.instagram)+lrow('Site',p.site)+lrow('LinkedIn',p.linkedin)+((!p.instagram&&!p.site&&!p.linkedin)?lrow('Link',p.link):'')):'')
    +sec('Plano & acesso')+row('Plano', p.plano?planoNome(p.plano):'')+row('Liberado em', p.liberado_em?fmtData(p.liberado_em):'')+row('Perfil aprovado em', p.aprovado_em?fmtData(p.aprovado_em):'')+row('Acesso até', p.acesso_ate?fmtData(p.acesso_ate):'')+row('Avaliações', base.n_aval?((base.media_aval||'—')+' ★ ('+base.n_aval+')'):'')
    +(base.obs_admin?(sec('Suas anotações')+'<div style="font-size:13px;padding:8px 0;white-space:pre-wrap;color:var(--txs)">'+S(base.obs_admin)+'</div>'):'')
    +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;border-top:1px solid var(--line);padding-top:14px">'+acts.join('')+wa+'</div>';
  $('#modalRoot').innerHTML='<div class="mbg" onclick="if(event.target===this)fecharModal()"><div class="modal" style="max-width:560px;max-height:88vh;overflow:auto">'+html+'</div></div>';
}
// Oculta/mostra o profissional no diretório público (não mexe no acesso ao painel).
async function toggleOculto(id,atual){
  const novo=!atual;
  const p=PROFS.find(x=>x.id===id);
  if(novo && !confirm('Ocultar '+((p&&p.nome)||'este profissional')+' do diretório?\n\nDeixa de aparecer para os pacientes. O acesso ao painel continua igual.')) return;
  try{
    const{error}=await SB.from('profissionais').update({oculto_diretorio:novo}).eq('id',id);
    if(error)throw error;
    toast(novo?'🙈 Ocultado do diretório':'👁 Visível no diretório');
    carregar();
  }catch(e){
    const m=(e&&e.message)||'';
    if(/oculto_diretorio/.test(m)) toast('Rode o SQL "ocultar-diretorio-setup.sql" primeiro.',5000);
    else toast('Erro: '+m,1);
  }
}
async function acao(id,tipo,meses,obs){
  const labels={aprovar:'Aprovar perfil deste profissional?',rejeitar:'Rejeitar este profissional? Ele perde o acesso.',bloquear:'Bloquear o acesso deste profissional?'};
  if(labels[tipo] && !confirm(labels[tipo])) return;
  const p=PROFS.find(x=>x.id===id);
  try{
    const {error}=await SB.rpc('admin_prof_acao',{p_id:id,p_acao:tipo,p_meses:meses??null,p_obs:obs??null,p_plano:_libPlano??null});
    if(error) throw error;
    const msgs={aprovar:'Perfil aprovado',rejeitar:'Profissional rejeitado',liberar:'Acesso liberado!',trial:'Teste de 7 dias liberado! 🎁',bloquear:'Acesso bloqueado'};
    toast(msgs[tipo]||'Feito');
    if((tipo==='liberar'||tipo==='trial') && !_skipBoasVindas) enviarBoasVindas(p,tipo==='trial');
    if(tipo==='aprovar') enviarPerfilAprovado(p);
    _skipBoasVindas=false;
    carregar();
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); }
}

$('#g-pw').addEventListener('keydown',e=>{ if(e.key==='Enter') entrar(); });
$('#mfa-code').addEventListener('keydown',e=>{ if(e.key==='Enter') verificarMfa(); });
/* boot() é chamado no fim do telas.js */

/* ===== Convites da roda (roda_leads) ===== */
let RODA=[];
let rodaF={resp:'todas', incluirNaoProf:false, soPend:false, q:''};
const RODA_NP=['Estudante','Pessoa interessada no tema'];
function rodaMsg(nome){
  nome=(nome||'').trim()||'tudo bem';
  return 'Oi, '+nome+'! Aqui é o Alexandre, da Rede Dichava. Você se inscreveu recentemente para uma das nossas rodas de conversa, realizada pela rede dichava, e demonstrou interesse em conhecer melhor o nosso coletivo, e esse é o motivo do meu contato.'
    +'\n\nPreparei uma apresentação pra você conhecer a gente com calma: https://dichava.app/landing/convite-rede.html'
    +'\n\nSe quiser tirar qualquer dúvida, é só me chamar por aqui. Vai ser muito bom ter você somando com a gente nesse movimento coletivo.'
    +'\n\nVenha fazer parte da nossa comunidade!';
}
async function carregarRoda(){
  const box=document.getElementById('roda-lista'); if(!box) return;
  box.innerHTML='<div class="spin"></div>';
  try{
    const {data,error}=await SB.from('roda_leads').select('*');
    if(error) throw error;
    RODA=(data||[]).sort((a,b)=> (b.interesse||'').localeCompare(a.interesse||'') || (a.nome||'').localeCompare(b.nome||''));
  }catch(e){
    box.innerHTML='<div class="empty">Não consegui carregar. Rodou o <b>roda-leads-setup.sql</b> e o arquivo de importação no Supabase?</div>';
    return;
  }
  renderRoda();
}
function rodaVis(){
  return RODA.filter(r=>{
    if(!rodaF.incluirNaoProf && RODA_NP.includes((r.categoria||'').trim())) return false;
    if(rodaF.resp==='sim' && r.interesse!=='Sim, quero saber mais') return false;
    if(rodaF.resp==='talvez' && r.interesse!=='Talvez') return false;
    if(rodaF.soPend && r.enviado_em) return false;
    if(rodaF.q){ const q=rodaF.q.toLowerCase(); const alvo=((r.nome||'')+' '+(r.cidade||'')+' '+(r.categoria||'')).toLowerCase(); if(alvo.indexOf(q)<0) return false; }
    return true;
  });
}
function renderRoda(){
  const box=document.getElementById('roda-lista'); if(!box) return;
  const vis=rodaVis();
  const enviados=vis.filter(r=>r.enviado_em).length;
  const prog=document.getElementById('roda-prog'); if(prog) prog.textContent=vis.length? (enviados+' enviados de '+vis.length) : '';
  const pend=RODA.filter(r=>!r.enviado_em && !RODA_NP.includes((r.categoria||'').trim())).length;
  if(typeof setTb==='function') setTb('tb-roda',pend);
  if(!vis.length){ box.innerHTML='<div class="empty">Nenhum contato com esse filtro.</div>'; return; }
  box.innerHTML=vis.map(r=>{
    const ph=(r.whatsapp||'').replace(/\D/g,'');
    const okph=ph.length>=12;
    const env=!!r.enviado_em;
    const ic=r.interesse==='Sim, quero saber mais'?'chip b':'chip';
    const envChip=env?'<span class="chip" style="background:#143a24;color:#7fe0a0">enviado</span>':'';
    const btn=okph
      ? '<button class="btn sm" onclick="rodaEnviar(\''+r.id+'\')">'+(env?'Enviar de novo':'Enviar WhatsApp')+'</button>'
      : '<span class="chip" style="background:#3a2320;color:#eaa">número incompleto</span>';
    const mark=env
      ? '<button class="ft" onclick="rodaMarcar(\''+r.id+'\',false)">desfazer</button>'
      : '<button class="ft" onclick="rodaMarcar(\''+r.id+'\',true)">marcar</button>';
    return '<div class="pcard" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">'
      +'<div style="min-width:0"><div style="font-weight:800">'+esc(r.nome||r.primeiro_nome||'')+' '+envChip+'</div>'
      +'<div class="pmeta">'+esc(r.cidade||'')+(r.categoria?(' · '+esc(r.categoria)):'')+'</div>'
      +'<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><span class="'+ic+'">'+esc(r.interesse||'')+'</span><span class="chip">'+esc(r.whatsapp||'sem número')+'</span></div></div>'
      +'<div class="pacts" style="display:flex;gap:6px;align-items:center">'+btn+mark+'</div>'
      +'</div></div>';
  }).join('');
}
function rodaSetResp(v){ rodaF.resp=v; document.querySelectorAll('#roda-resp .ft').forEach(b=>b.classList.toggle('on',b.dataset.v===v)); renderRoda(); }
async function rodaEnviar(id){
  const r=RODA.find(x=>x.id===id); if(!r) return;
  const ph=(r.whatsapp||'').replace(/\D/g,'');
  if(ph.length<12){ toast('Número incompleto, ajuste antes',true); return; }
  const nome=r.primeiro_nome||((r.nome||'').trim().split(/\s+/)[0]||'');
  window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(rodaMsg(nome)),'_blank');
  rodaMarcar(id,true,true);
}
async function rodaMarcar(id,val,silent){
  try{
    const {error}=await SB.from('roda_leads').update({enviado_em: val?new Date().toISOString():null}).eq('id',id);
    if(error) throw error;
    const r=RODA.find(x=>x.id===id); if(r) r.enviado_em = val?new Date().toISOString():null;
    renderRoda();
    if(!silent && typeof toast==='function') toast(val?'Marcado como enviado':'Desmarcado');
  }catch(e){ if(typeof toast==='function') toast('Não consegui atualizar',true); }
}

/* ===== Uso do app (analítica anônima) ===== */
async function carregarUso(){
  const box=document.getElementById('uso-box'); if(!box) return;
  box.innerHTML='<div class="spin"></div>';
  try{
    const {data,error}=await SB.rpc('admin_uso_stats'); if(error) throw error;
    const d=data||{};
    const kpi=(v,l,hl)=>'<div class="kpi '+(hl?'hl':'')+'"><div class="kl">'+l+'</div><div class="kv">'+v+'</div><div class="kd"></div></div>';
    const mm=s=>{ s=Math.round(+s||0); const m=Math.floor(s/60), ss=s%60; return s<60?(s+'s'):(m+'min'+(ss?(' '+ss+'s'):'')); };
    const serie=Array.isArray(d.serie)?d.serie:[];
    const max=Math.max(1,...serie.map(x=>x.dau||0));
    const bars=serie.map(x=>{
      const h=Math.round((x.dau||0)/max*100);
      const dd=(''+(x.dia||'')).slice(8,10);
      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">'
        +'<div style="width:100%;height:58px;display:flex;align-items:flex-end"><div title="'+(x.dau||0)+' em '+esc(x.dia||'')+'" style="width:100%;background:var(--v);border-radius:4px 4px 0 0;height:'+Math.max(2,h)+'%"></div></div>'
        +'<div style="font-size:9px;color:var(--txs)">'+dd+'</div></div>';
    }).join('');
    box.innerHTML=
      '<div class="kpis">'
      + kpi(d.dau_hoje!=null?d.dau_hoje:'—','Usuários hoje (DAU)',true)
      + kpi(mm(d.seg_medio_hoje),'Tempo médio hoje')
      + kpi(d.wau!=null?d.wau:'—','Usuários na semana')
      + kpi((d.recorrentes_hoje||0)+' / '+(d.novos_hoje||0),'Recorrentes / novos hoje')
      + kpi(d.ret_d1==null?'—':(d.ret_d1+'%'),'Voltam no dia seguinte')
      + '</div>'
      + '<div class="chartcard" style="margin-top:12px"><div style="font-size:12px;color:var(--txs);margin-bottom:8px">Usuários únicos por dia (14 dias) · tempo médio na semana: '+mm(d.seg_medio_7d)+'</div>'
      + '<div style="display:flex;gap:4px;align-items:flex-end">'+(bars||'<div style="color:var(--txm);font-size:12px">Sem dados ainda.</div>')+'</div></div>'
      + '<div style="font-size:11px;color:var(--txs);margin-top:8px">Medição anônima: um ID aleatório por aparelho, sem nome, e-mail ou IP.</div>';
  }catch(e){ box.innerHTML='<div style="color:var(--txm);font-size:13px;padding:8px">Não consegui carregar o uso. Rodou o <b>uso-setup.sql</b>? (e precisa ter dados do app já coletados)</div>'; }
}
