/* dichava.app, área do paciente: login, dados e regras. Mesmas chamadas portal_* do portal atual.
   O desenho das telas fica em telas.js. */
'use strict';
const SB = window.DEMO_SB || (window.supabase ? supabase : {createClient:()=>({rpc:async()=>({data:null,error:new Error('sem conexão')})})}).createClient('https://gnpwaywyexcevtzbwiyq.supabase.co','sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4');
const $ = s=>document.querySelector(s);
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n=>'R$ '+(Math.abs(+n||0)).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
function fmtDia(iso){ if(!iso)return{d:'--',m:''}; const[y,m,d]=iso.split('-'); return{d:d,m:MES[(+m||1)-1]||''}; }
function fmtData(iso){ if(!iso)return'-'; const[y,m,d]=iso.split('-'); return d+'/'+m+'/'+y; }
let toastT;
function toast(msg,err){ const t=$('#toast'); t.textContent=msg; t.className='toast on'+(err?' err':''); clearTimeout(toastT); toastT=setTimeout(()=>t.className='toast',2600); }

/* ---------- sessão ---------- */
let S=null; // {codigo,email,nome,dados}
function saveSess(){ try{ sessionStorage.setItem('portal_sess', JSON.stringify({codigo:S.codigo,email:S.email})); }catch(e){} }
function clearSess(){ try{ sessionStorage.removeItem('portal_sess'); }catch(e){} S=null; }

async function boot(){
  let saved=null; try{ saved=JSON.parse(sessionStorage.getItem('portal_sess')||'null'); }catch(e){}
  if(saved && saved.codigo){
    try{
      const{data}=await SB.rpc('portal_login',{p_codigo:saved.codigo,p_email:saved.email});
      if(data && data.ok){ finishLogin(data, saved.codigo, saved.email); return; }
    }catch(e){}
  }
  const q=new URLSearchParams(location.search);
  // link do profissional (?c=CODIGO) abre direto no modo código pra criar senha
  renderLogin(q.get('c') ? 'codigo' : 'senha', {cod:q.get('c')||'', eml:q.get('e')||''});
}

function finishLogin(data, codigo, email){
  S={codigo:(data.codigo||codigo||'').trim(), email:(email||'').trim(), nome:data.nome||'', dados:data.dados||{}};
  saveSess(); tab='sessoes'; carregarContratosPortal(); carregarExtras(); renderApp();
}
let CONTA=null, MATERIAIS=[], SESRESP={};
async function carregarExtras(){
  try{ const{data}=await SB.rpc('portal_conta',{p_codigo:S.codigo,p_email:S.email}); if(data) CONTA=data; }catch(e){}
  try{ const{data}=await SB.rpc('portal_sessao_respostas_listar',{p_codigo:S.codigo,p_email:S.email}); SESRESP={}; (data||[]).forEach(r=>{ SESRESP[r.data]=r.tipo; }); }catch(e){}
  try{ const{data}=await SB.rpc('portal_materiais_listar',{p_codigo:S.codigo,p_email:S.email}); MATERIAIS=data||[]; }catch(e){}
  if(tab==='sessoes'||tab==='materiais'||tab==='config'){ try{ renderView(); }catch(e){} }
  carregarEscalas();
}

/* ---------- login ---------- */
let _lmode='senha';
function renderLogin(mode,pre){
  _lmode=mode||'senha'; pre=pre||{};
  document.body.classList.remove('logged');
  const mark=`<div class="lmark"><svg viewBox="0 0 24 24" fill="none" stroke="#f6f3ea" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c0-8 6-14 16-15C19 13 13 20 5 20"/><path d="M4 20c3-4 6-6 10-8"/></svg></div>`;
  const hero=`<div class="lhero">${mark}<div class="ttl">dichava<span>.app</span></div><div class="tag">Portal do paciente</div></div>`;
  let body;
  if(_lmode==='senha'){
    body=`<div class="lbody">
      <p style="font-size:16px;color:var(--txm);margin:0 0 16px;text-align:center">Que bom te ver. Entre para acompanhar seu processo.</p>
      <label class="fld">E-mail</label>
      <input id="in-eml" type="email" autocomplete="email" inputmode="email" placeholder="seu@email.com" value="${esc(pre.eml||'')}">
      <label class="fld" style="margin-top:13px">Senha</label>
      <div class="pwrap">
        <input id="in-sen" type="password" autocomplete="current-password" placeholder="sua senha" style="padding-right:44px">
        <button class="eye" type="button" onclick="togglePw('in-sen',this)" aria-label="Mostrar senha">${eyeSvg()}</button>
      </div>
      <button class="btn block" id="in-go" style="margin-top:18px" onclick="goSenha()">Entrar</button>
      <div style="text-align:center;margin-top:14px"><button class="llink" onclick="renderLogin('codigo',{})">Primeiro acesso ou esqueci a senha</button></div>
    </div>`;
  } else {
    body=`<div class="lbody">
      <p style="font-size:16px;color:var(--txm);margin:0 0 16px;text-align:center">Use o <b>código</b> que seu profissional te passou e crie uma senha para os próximos acessos.</p>
      <label class="fld">E-mail cadastrado</label>
      <input id="in-eml" type="email" autocomplete="email" inputmode="email" placeholder="seu@email.com" value="${esc(pre.eml||'')}">
      <label class="fld" style="margin-top:13px">Código de acesso</label>
      <input id="in-cod" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Ex: ABCD2345" value="${esc(pre.cod||'')}" style="text-transform:uppercase;letter-spacing:2px;font-weight:700">
      <label class="fld" style="margin-top:13px">Crie uma senha</label>
      <div class="pwrap">
        <input id="in-nova" type="password" autocomplete="new-password" placeholder="mínimo 4 caracteres" style="padding-right:44px">
        <button class="eye" type="button" onclick="togglePw('in-nova',this)" aria-label="Mostrar senha">${eyeSvg()}</button>
      </div>
      <button class="btn block" id="in-go" style="margin-top:18px" onclick="goCodigo()">Entrar e salvar senha</button>
      <div style="text-align:center;margin-top:14px"><button class="llink" onclick="renderLogin('senha',{})">Já tenho senha</button></div>
    </div>`;
  }
  $('#app').innerHTML=`<div class="wrap center" style="gap:0">
    <div class="lcard">${hero}${body}</div>
    <p style="font-size:14px;text-align:center;margin-top:18px;color:var(--txm);max-width:380px">Seus dados ficam protegidos. Ninguém além de você e do seu profissional tem acesso.</p>
  </div>`;
  const last=$('#'+(_lmode==='senha'?'in-sen':'in-nova'));
  if(last) last.addEventListener('keydown',e=>{ if(e.key==='Enter'){ _lmode==='senha'?goSenha():goCodigo(); } });
}
function eyeSvg(){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'; }
function togglePw(id,btn){ const i=$('#'+id); if(!i)return; i.type=i.type==='password'?'text':'password'; btn.style.opacity=i.type==='text'?'1':'.6'; }
async function goSenha(){
  const eml=$('#in-eml').value.trim(), sen=$('#in-sen').value;
  if(!eml||!sen){ toast('Preencha e-mail e senha.',1); return; }
  const b=$('#in-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{
    const{data,error}=await SB.rpc('portal_login_senha',{p_email:eml,p_senha:sen});
    if(error) throw error;
    if(!data||!data.ok){ toast('E-mail ou senha não conferem.',1); b.disabled=false; b.textContent='Entrar'; return; }
    finishLogin(data, data.codigo, eml);
  }catch(e){ toast('Não foi possível entrar agora.',1); b.disabled=false; b.textContent='Entrar'; }
}
async function goCodigo(){
  const eml=$('#in-eml').value.trim(), cod=$('#in-cod').value.trim(), nova=$('#in-nova').value;
  if(!eml||!cod){ toast('Preencha e-mail e código.',1); return; }
  if(!nova||nova.length<4){ toast('Crie uma senha de pelo menos 4 caracteres.',1); return; }
  const b=$('#in-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{
    const{data,error}=await SB.rpc('portal_definir_senha',{p_codigo:cod,p_email:eml,p_senha:nova});
    if(error) throw error;
    if(!data||!data.ok){ toast(data&&data.erro==='curta'?'Senha muito curta.':'Código ou e-mail não conferem.',1); b.disabled=false; b.textContent='Entrar e salvar senha'; return; }
    toast('Senha criada. Bem-vindo(a)!'); finishLogin(data, data.codigo||cod, eml);
  }catch(e){ toast('Não foi possível entrar agora.',1); b.disabled=false; b.textContent='Entrar e salvar senha'; }
}
function sair(){ clearSess(); renderLogin('senha',{}); window.scrollTo(0,0); }

/* ---------- app logado ---------- */
let tab='sessoes';
const TABS=[
  {k:'sessoes',  l:'Sessões',    i:'<path d="M3.5 5h17a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/><path d="M2.5 9.3h19"/><path d="M8 3v3M16 3v3"/>'},
  {k:'pagamentos',l:'Pagamentos',i:'<rect x="2.5" y="6" width="19" height="12.5" rx="2.2"/><path d="M2.5 10h19"/>'},
  {k:'documentos',l:'Documentos',i:'<path d="M6 3h8l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v4h4"/>'},
  {k:'ferramentas',l:'Ferramentas',i:'<path d="M3 11.5a7 7 0 0 1 11.9-5"/><path d="M21 12.5a7 7 0 0 1-11.9 5"/><path d="M14.5 3.5l1 3-3 .5"/><path d="M9.5 20.5l-1-3 3-.5"/>'},
  {k:'materiais',l:'Materiais', i:'<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2V5Z"/><path d="M19 18H6"/>'},
  {k:'anotacoes',l:'Anotações', i:'<path d="M5 3.5h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z"/><path d="M8 8h8M8 12h8M8 16h5"/>'},
];
function renderApp(){
  document.body.classList.add('logged');
  const d=S.dados||{};
  const prof=(d.prof&&d.prof.nome)?d.prof.nome:'';
  $('#app').innerHTML = `
  <header class="top"><div class="wrap">
    <div class="row">
      <div class="grow" style="display:flex;align-items:center;gap:10px">
        <span class="hmark"><svg viewBox="0 0 24 24" fill="none" stroke="#f6f3ea" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c0-8 6-14 16-15C19 13 13 20 5 20"/><path d="M4 20c3-4 6-6 10-8"/></svg></span>
        <div><div class="logo">dichava<span>.app</span></div><div class="sub">Portal do paciente</div></div>
      </div>
      <button class="btn ghost sm" style="color:#fff;border-color:rgba(255,255,255,.4)" onclick="setTab('config')" aria-label="Configurações"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="margin-right:2px"><circle cx="12" cy="12" r="3"/><path d="M19.4 13a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/></svg>Config</button>
    </div>
    <div class="who">${S.nome?('Olá, '+esc(S.nome.split(' ')[0])+'. '):''}${prof?('Acompanhamento com '+esc(prof)+'.'):'Seu espaço de acompanhamento.'}</div>
  </div></header>
  <main class="wrap" id="view"></main>
  <nav class="tabs">${TABS.map(t=>`<button class="${t.k===tab?'on':''}" onclick="setTab('${t.k}')">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${t.i}</svg>${t.l}</button>`).join('')}</nav>`;
  renderView();
  if(!tutSeen()) setTimeout(tutStart,450);
}
function setTab(k){ tab=k; document.querySelectorAll('nav.tabs button').forEach((b,i)=>b.classList.toggle('on',TABS[i].k===k)); renderView(); window.scrollTo(0,0); }
function renderView(){
  const v=$('#view'); if(!v)return;
  if(tab==='sessoes') v.innerHTML=viewSessoes();
  else if(tab==='pagamentos') v.innerHTML=viewPagamentos();
  else if(tab==='documentos'){ v.innerHTML=viewDocumentosBase(); carregarPedidos(); }
  else if(tab==='ferramentas') viewFerramentas(v);
  else if(tab==='materiais') v.innerHTML=viewMateriais();
  else if(tab==='config') v.innerHTML=viewConfig();
  else if(tab==='anotacoes'){ v.innerHTML=`<div class="sec-h">Minhas anotações</div><div id="notas-box"><div style="text-align:center;padding:20px"><span class="spin dark"></span></div></div>`; carregarNotas(); }
}

/* ===== Sessões ===== */
const STL={agendado:['Agendada','mut'],confirmado:['Confirmada','ok'],atendido:['Realizada','ok'],faltou:['Falta','err'],cancelado:['Cancelada','mut']};
function sessItem(s,showStatus,acoes){
  const dd=fmtDia(s.data), st=STL[s.status]||['',''];
  let act='';
  if(acoes){
    const r=SESRESP[s.data];
    const lbl={confirmado:['Você confirmou','ok'],remarcar:['Remarcação pedida','warn'],falta:['Você avisou que não vai','err']};
    if(r && lbl[r]){ act=`<div style="margin-top:9px;display:flex;align-items:center;gap:9px"><span class="pill ${lbl[r][1]}">${lbl[r][0]}</span><button class="linkbtn" onclick="responderSessao('${s.data}','${esc(s.hora||'')}','mudar')">mudar</button></div>`; }
    else { act=`<div style="margin-top:9px;display:flex;gap:7px;flex-wrap:wrap">
      <button class="btn sm" onclick="responderSessao('${s.data}','${esc(s.hora||'')}','confirmado')">Confirmar</button>
      <button class="btn ghost sm" onclick="responderSessao('${s.data}','${esc(s.hora||'')}','remarcar')">Remarcar</button>
      <button class="btn ghost sm" onclick="responderSessao('${s.data}','${esc(s.hora||'')}','falta')">Não vou poder</button></div>`; }
  }
  return `<div class="item" style="flex-wrap:wrap">
    <div class="dateblk"><div class="d">${dd.d}</div><div class="m">${dd.m}</div></div>
    <div class="grow">
      <div style="font-weight:700">${esc(s.tipo||'Sessão')}${s.hora?` <span class="muted" style="font-weight:600">· ${esc(s.hora)}</span>`:''}</div>
      <div class="muted" style="font-size:14.5px">${fmtData(s.data)}${s.duracao?` · ${s.duracao} min`:''}</div>
    </div>
    ${showStatus?`<span class="pill ${st[1]}">${st[0]}</span>`:''}
    ${act?`<div style="flex-basis:100%">${act}</div>`:''}
  </div>`;
}
async function responderSessao(data,hora,tipo){
  if(tipo==='mudar'){ delete SESRESP[data]; renderView(); return; }
  let msg=null;
  if(tipo==='remarcar') msg=prompt('Quer deixar um recado para o profissional? (opcional)\nEx: dias/horários que funcionam melhor','');
  else if(tipo==='falta') msg=prompt('Quer deixar um recado? (opcional)','');
  if(msg===null && tipo!=='confirmado' && tipo!=='mudar'){ /* cancelou o prompt */ if(tipo!=='confirmado') return; }
  try{
    const{error}=await SB.rpc('portal_sessao_responder',{p_codigo:S.codigo,p_email:S.email,p_data:data,p_hora:hora,p_tipo:tipo,p_msg:msg||''});
    if(error) throw error;
    SESRESP[data]=tipo; toast(tipo==='confirmado'?'Presença confirmada':tipo==='remarcar'?'Pedido de remarcação enviado':'Aviso enviado'); renderView();
  }catch(e){ toast('Não foi possível enviar agora.',1); }
}
function viewSessoes(){
  const d=S.dados||{};
  const prox=(d.proximas||[]), hist=(d.historico||[]);
  const upd=d.atualizado_em?('Atualizado em '+fmtData((d.atualizado_em||'').slice(0,10))):'';
  let h=contratoBannerHTML();
  h+=escBannerHTML();
  h+=`<div class="sec-h">Próximas sessões</div>`;
  h+= prox.length? `<div class="card">${prox.map(s=>sessItem(s,true,true)).join('')}</div>` : `<div class="card empty">Nenhuma sessão agendada por enquanto.</div>`;
  h+=`<div class="sec-h">Histórico</div>`;
  h+= hist.length? `<div class="card">${hist.map(s=>sessItem(s,true)).join('')}</div>` : `<div class="card empty">Seu histórico de sessões aparece aqui.</div>`;
  if(upd) h+=`<p class="muted" style="font-size:14px;text-align:center;margin-top:14px">${upd}</p>`;
  return h;
}

/* ===== Pagamentos ===== */
function proxVencimento(dia){
  const t=new Date(); const d=t.getDate(); let y=t.getFullYear(), m=t.getMonth();
  if(d>dia){ m++; if(m>11){ m=0; y++; } }
  return y+'-'+String(m+1).padStart(2,'0')+'-'+String(dia).padStart(2,'0');
}
function viewPagamentos(){
  const p=(S.dados&&S.dados.pagamentos)||{};
  const plano=p.plano||{};
  const itens=p.itens||[];
  let h=`<div class="sec-h">Pagamentos</div>`;
  if(plano.tipo==='mensalidade'){
    const dia=+plano.dia||5; const venc=proxVencimento(dia);
    const freqTxt=plano.freq==='semanal'?'Plano de sessões semanais':plano.freq==='quinzenal'?'Plano de sessões quinzenais':'';
    h+=`<div class="card" style="padding:16px">
      <div style="font-size:14.5px;font-weight:800;color:var(--txm);">Mensalidade</div>
      <div style="font-size:28px;font-weight:800;margin:3px 0 2px">${brl(plano.valor)}<span style="font-size:16px;font-weight:600;color:var(--txm)"> /mês</span></div>
      ${freqTxt?`<div class="muted" style="font-size:14.5px">${freqTxt}</div>`:''}
      <div style="display:flex;align-items:center;gap:11px;margin-top:14px;background:var(--soft);border-radius:12px;padding:11px 13px">
        <svg viewBox="0 0 24 24" fill="none" stroke="var(--verde2)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:24px;height:24px;flex:none"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.3h17"/><path d="M8 3v3M16 3v3"/></svg>
        <div style="flex:1"><div style="font-weight:700;font-size:16px">Próximo vencimento</div><div class="muted" style="font-size:14.5px">Todo dia ${dia} de cada mês</div></div>
        <div style="font-weight:800;font-size:15px">${fmtData(venc)}</div>
      </div>
    </div>
    <p class="muted" style="font-size:14px;text-align:center;margin-top:14px">Os valores são combinados com o seu profissional.</p>`;
    return h;
  }
  h+=`<div class="kpi">
    <div class="b"><div class="n" style="${(+p.atrasado>0)?'color:var(--err)':''}">${brl(p.atrasado||0)}</div><div class="l">Em atraso</div></div>
    <div class="b"><div class="n">${brl(p.aberto||0)}</div><div class="l">Em aberto</div></div>
  </div>`;
  if(+p.atrasado>0) h+=`<div class="card" style="background:var(--errbg);box-shadow:none;margin-top:4px;font-size:15px;color:var(--er)">Há valores em atraso. Se precisar, combine com seu profissional pela aba Documentos ou direto com ele.</div>`;
  h+=`<div class="card mt">`;
  h+= itens.length? itens.map(it=>{
    const st = it.pago?['Pago','ok'] : (it.atrasado?['Em atraso','err']:['Em aberto','warn']);
    return `<div class="item"><div class="grow">
        <div style="font-weight:700">${esc(it.descricao||'Sessão')}</div>
        <div class="muted" style="font-size:14.5px">${fmtData(it.data)}</div>
      </div>
      <div style="text-align:right;flex:none">
        <div style="font-weight:800">${brl(it.valor)}</div>
        <span class="pill ${st[1]}" style="margin-top:3px">${st[0]}</span>
      </div></div>`;
  }).join('') : `<div class="empty">Nada registrado por aqui ainda.</div>`;
  h+=`</div>`;
  h+=`<p class="muted" style="font-size:14px;text-align:center;margin-top:14px">Os valores são lançados pelo seu profissional.</p>`;
  return h;
}

/* ===== Contrato ===== */
let PCONTRATOS=[];
async function carregarContratosPortal(){
  try{
    const{data,error}=await SB.rpc('portal_contratos',{p_codigo:S.codigo,p_email:S.email});
    if(error) throw error;
    PCONTRATOS=data||[];
  }catch(e){ PCONTRATOS=[]; }
  if(tab==='sessoes'||tab==='documentos'){ try{ renderView(); }catch(e){} }
}
function abrirContrato(id){ window.open('/contrato/?id='+encodeURIComponent(id),'_blank','noopener'); }
function contratoBannerHTML(){
  const pend=PCONTRATOS.filter(c=>c.status!=='aceito');
  if(!pend.length) return '';
  const c=pend[0];
  return `<div class="card" style="margin-bottom:4px">
    <div style="display:flex;align-items:center;gap:11px">
      <svg viewBox="0 0 24 24" fill="none" stroke="#C9871E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:26px;height:26px;flex:none"><path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v4h4"/><path d="M9 13h6M9 16h4"/></svg>
      <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">Contrato para assinar</div><div style="font-size:14.5px;color:var(--txm)">${esc(c.titulo||'Contrato terapêutico')}</div></div>
    </div>
    <button class="btn block" style="margin-top:12px" onclick="abrirContrato('${c.id}')">Ler e assinar</button>
  </div>`;
}
function contratosSecHTML(){
  if(!PCONTRATOS.length) return '';
  return `<div class="sec-h">Seu contrato terapêutico</div><div class="card">${PCONTRATOS.map(c=>{
    const ok=c.status==='aceito';
    return `<div class="item"><div class="grow">
        <div style="font-weight:700">${esc(c.titulo||'Contrato terapêutico')}</div>
        <div class="muted" style="font-size:14.5px">${ok?('Assinado em '+fmtData((c.aceite_em||'').slice(0,10))):'Aguardando sua assinatura'}</div>
      </div>
      <button class="btn sm ${ok?'ghost':''}" style="flex:none" onclick="abrirContrato('${c.id}')">${ok?'Ver':'Assinar'}</button>
    </div>`;
  }).join('')}</div>`;
}

/* ===== Documentos ===== */
const TIPOS_DOC=[['relatorio','Relatório'],['atestado','Atestado'],['declaracao','Declaração de comparecimento'],['recibo','Recibo'],['outro','Outro']];
const STPED={aberto:['Recebido','warn'],em_andamento:['Em andamento','warn'],concluido:['Pronto','ok']};
function viewDocumentosBase(){
  return contratosSecHTML()
  + `<div class="sec-h">Pedir um documento</div>
  <div class="card">
    <label class="fld">Tipo</label>
    <select id="ped-tipo">${TIPOS_DOC.map(t=>`<option value="${t[0]}">${t[1]}</option>`).join('')}</select>
    <label class="fld" style="margin-top:12px">Detalhes (opcional)</label>
    <textarea id="ped-desc" placeholder="Ex: período, finalidade, para quem é destinado..."></textarea>
    <button class="btn block mt" id="ped-go" style="margin-top:14px" onclick="pedirDoc()">Enviar pedido</button>
    <p class="muted" style="font-size:14.5px;margin:12px 2px 0">Seu profissional recebe o pedido e responde quando o documento estiver pronto.</p>
  </div>
  <div class="sec-h">Meus pedidos</div>
  <div id="ped-box"><div style="text-align:center;padding:16px"><span class="spin dark"></span></div></div>`;
}
async function pedirDoc(){
  const tipo=$('#ped-tipo').value, desc=$('#ped-desc').value.trim();
  const b=$('#ped-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{
    const{error}=await SB.rpc('portal_pedido_criar',{p_codigo:S.codigo,p_email:S.email,p_tipo:tipo,p_descricao:desc});
    if(error) throw error;
    $('#ped-desc').value=''; toast('Pedido enviado.'); carregarPedidos();
  }catch(e){ toast('Não foi possível enviar.',1); }
  b.disabled=false; b.textContent='Enviar pedido';
}
async function carregarPedidos(){
  const box=$('#ped-box'); if(!box)return;
  try{
    const{data,error}=await SB.rpc('portal_pedidos_listar',{p_codigo:S.codigo,p_email:S.email});
    if(error) throw error;
    const list=data||[];
    if(!list.length){ box.innerHTML=`<div class="card empty">Você ainda não pediu nenhum documento.</div>`; return; }
    box.innerHTML=`<div class="card">`+list.map(p=>{
      const tl=(TIPOS_DOC.find(t=>t[0]===p.tipo)||[p.tipo,p.tipo])[1];
      const st=STPED[p.status]||['',''];
      return `<div class="item"><div class="grow">
        <div style="font-weight:700">${esc(tl)}</div>
        ${p.descricao?`<div class="muted" style="font-size:14.5px">${esc(p.descricao)}</div>`:''}
        <div class="muted" style="font-size:14px;margin-top:3px">Pedido em ${fmtData((p.criado_em||'').slice(0,10))}</div>
        ${p.resposta?`<div style="background:var(--soft);border-radius:10px;padding:9px 11px;margin-top:8px;font-size:15px">${esc(p.resposta)}</div>`:''}
      </div><span class="pill ${st[1]}" style="flex:none">${st[0]}</span></div>`;
    }).join('')+`</div>`;
  }catch(e){ box.innerHTML=`<div class="card empty">Não foi possível carregar seus pedidos.</div>`; }
}

/* ===== Anotações ===== */
let NOTAS=[];
async function carregarNotas(){
  const box=$('#notas-box'); if(!box)return;
  try{
    const{data,error}=await SB.rpc('portal_notas_listar',{p_codigo:S.codigo,p_email:S.email});
    if(error) throw error;
    NOTAS=data||[]; renderNotas();
  }catch(e){ box.innerHTML=`<div class="card empty">Não foi possível carregar as anotações.</div>`; }
}
function renderNotas(){
  const box=$('#notas-box'); if(!box)return;
  box.innerHTML=`
  <div class="card">
    <textarea id="nt-new" placeholder="Escreva uma anotação para você. Se quiser, pode compartilhar com seu profissional."></textarea>
    <div class="row" style="justify-content:space-between;margin-top:10px">
      <label class="toggle"><input type="checkbox" id="nt-share"> Compartilhar com profissional</label>
      <button class="btn sm" id="nt-go" onclick="salvarNota()">Salvar</button>
    </div>
  </div>
  <div class="mt">${NOTAS.length? NOTAS.map(notaCard).join('') : '<div class="card empty">Nenhuma anotação ainda.</div>'}</div>`;
}
function notaCard(n){
  return `<div class="note" id="nt-${n.id}">
    <div style="white-space:pre-wrap;font-size:16px">${esc(n.texto)}</div>
    <div class="meta">
      <span>${fmtData((n.atualizado_em||n.criado_em||'').slice(0,10))}</span>
      ${n.compartilhada?'<span class="pill ok">Compartilhada</span>':'<span class="pill mut">Só sua</span>'}
      <span class="grow"></span>
      <button class="linkbtn" onclick="editarNota('${n.id}')">Editar</button>
      <button class="linkbtn" style="color:var(--err)" onclick="apagarNota('${n.id}')">Apagar</button>
    </div>
  </div>`;
}
async function salvarNota(){
  const txt=$('#nt-new').value.trim(), share=$('#nt-share').checked;
  if(!txt){ toast('Escreva algo primeiro.',1); return; }
  const b=$('#nt-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{
    const{error}=await SB.rpc('portal_nota_salvar',{p_codigo:S.codigo,p_email:S.email,p_id:null,p_texto:txt,p_compartilhada:share});
    if(error) throw error;
    toast('Anotação salva.'); await carregarNotas();
  }catch(e){ toast('Não foi possível salvar.',1); b.disabled=false; b.textContent='Salvar'; }
}
function editarNota(id){
  const n=NOTAS.find(x=>x.id===id); if(!n)return;
  const el=$('#nt-'+id); if(!el)return;
  el.innerHTML=`<textarea id="ed-${id}">${esc(n.texto)}</textarea>
    <div class="row" style="justify-content:space-between;margin-top:10px">
      <label class="toggle"><input type="checkbox" id="eds-${id}" ${n.compartilhada?'checked':''}> Compartilhar com profissional</label>
      <div style="display:flex;gap:8px">
        <button class="btn ghost sm" onclick="renderNotas()">Cancelar</button>
        <button class="btn sm" onclick="confirmarEdicao('${id}')">Salvar</button>
      </div>
    </div>`;
}
async function confirmarEdicao(id){
  const txt=$('#ed-'+id).value.trim(), share=$('#eds-'+id).checked;
  if(!txt){ toast('A anotação não pode ficar vazia.',1); return; }
  try{
    const{error}=await SB.rpc('portal_nota_salvar',{p_codigo:S.codigo,p_email:S.email,p_id:id,p_texto:txt,p_compartilhada:share});
    if(error) throw error;
    toast('Anotação atualizada.'); await carregarNotas();
  }catch(e){ toast('Não foi possível salvar.',1); }
}
async function apagarNota(id){
  if(!confirm('Apagar esta anotação?'))return;
  try{
    const{error}=await SB.rpc('portal_nota_apagar',{p_codigo:S.codigo,p_email:S.email,p_id:id});
    if(error) throw error;
    toast('Anotação apagada.'); await carregarNotas();
  }catch(e){ toast('Não foi possível apagar.',1); }
}

/* ===== Ferramentas ===== */
function viewFerramentas(v){
  v.innerHTML=escSecaoHTML()+`<div class="sec-h">Ferramentas do seu processo</div>
  <details class="fq" id="f-registro"><summary>Preparar a próxima sessão <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary>
    <div class="bd" id="bd-registro"><div style="text-align:center;padding:12px"><span class="spin dark"></span></div></div></details>
  <details class="fq" id="f-plano"><summary>Plano de enfrentamento <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary>
    <div class="bd" id="bd-plano"><div style="text-align:center;padding:12px"><span class="spin dark"></span></div></div></details>`;
  $('#f-registro').addEventListener('toggle',function(){ if(this.open) carregarFerramenta('registro'); },{once:false});
  $('#f-plano').addEventListener('toggle',function(){ if(this.open) carregarFerramenta('plano'); },{once:false});
}
const FERR={registro:{loaded:false},plano:{loaded:false}};
async function carregarFerramenta(chave){
  const bd=$('#bd-'+chave); if(!bd)return;
  if(FERR[chave].loaded){ return; }
  try{
    const{data,error}=await SB.rpc('portal_ferramenta_ler',{p_codigo:S.codigo,p_email:S.email,p_chave:chave});
    if(error) throw error;
    FERR[chave]={loaded:true, dados:(data&&data.dados)||{}, compartilhada:!!(data&&data.compartilhada)};
    if(chave==='registro') renderRegistro(); else renderPlano();
  }catch(e){ bd.innerHTML=`<div class="empty">Não foi possível carregar.</div>`; }
}
const _RGCAMPOS=[
  ['pesou','O que mais pesou desde a última sessão','Situações, sentimentos, o que ficou na cabeça...'],
  ['foco','Se desse pra falar de uma coisa só, qual seria','O que você mais quer cuidar agora...'],
  ['tentei','O que eu já tentei ou o que me ajudou','O que funcionou, o que não funcionou...'],
  ['afeta','Como isso tem afetado meu dia a dia','No sono, no trabalho, nas relações, no uso...'],
  ['espero','O que eu espero dessa sessão','O que seria bom sair daqui tendo conversado...'],
];
function renderRegistro(){
  const bd=$('#bd-registro'); if(!bd)return; const d=FERR.registro.dados||{};
  bd.innerHTML=`<p class="muted" style="font-size:15px;margin:0 0 12px">Responda no seu tempo, do seu jeito. Ajuda a organizar e afinar o que você quer trazer. Se quiser, compartilhe com seu profissional para a sessão já começar focada.</p>`
    + _RGCAMPOS.map(c=>`<label class="fld">${c[1]}</label><textarea id="rg-${c[0]}" placeholder="${c[2]}">${esc(d[c[0]]||'')}</textarea><div style="height:12px"></div>`).join('')
    + `<div class="row" style="justify-content:space-between;margin-top:2px">
      <label class="toggle"><input type="checkbox" id="rg-share" ${FERR.registro.compartilhada?'checked':''}> Compartilhar com profissional</label>
      <button class="btn sm" id="rg-go" onclick="salvarRegistro()">Salvar</button>
    </div>`;
}
async function salvarRegistro(){
  const dados={}; _RGCAMPOS.forEach(c=>{ const e=$('#rg-'+c[0]); dados[c[0]]=e?e.value.trim():''; });
  const share=$('#rg-share').checked;
  const b=$('#rg-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{
    const{error}=await SB.rpc('portal_ferramenta_salvar',{p_codigo:S.codigo,p_email:S.email,p_chave:'registro',p_dados:dados,p_compartilhada:share});
    if(error) throw error;
    FERR.registro.dados=dados; FERR.registro.compartilhada=share; toast('Salvo.');
  }catch(e){ toast('Não foi possível salvar.',1); }
  b.disabled=false; b.textContent='Salvar';
}
/* ===== Materiais ===== */
function viewMateriais(){
  let h=`<div class="sec-h">Materiais do seu profissional</div>`;
  if(!MATERIAIS.length) return h+`<div class="card empty">Quando seu profissional compartilhar materiais (textos, exercícios, links), eles aparecem aqui.</div>`;
  h+=`<div class="card">${MATERIAIS.map(m=>`<div class="item"><div class="grow">
      <div style="font-weight:700">${esc(m.titulo)}</div>
      ${m.descricao?`<div class="muted" style="font-size:14.5px">${esc(m.descricao)}</div>`:''}
      <div class="muted" style="font-size:14px;margin-top:3px">${fmtData((m.criado_em||'').slice(0,10))}</div>
    </div>${m.url?`<a class="btn sm ghost" style="text-decoration:none;flex:none" href="${esc(m.url)}" target="_blank" rel="noopener">Abrir</a>`:''}</div>`).join('')}</div>`;
  return h;
}
/* ===== Configurações ===== */
function viewConfig(){
  const prefs=(CONTA&&CONTA.prefs)||{}; const lembretes=prefs.lembretes!==false;
  return `<div class="sec-h">Configurações</div>
  <div class="card">
    <div style="font-size:14.5px;font-weight:800;color:var(--txm);">Conta</div>
    <div style="margin-top:8px"><div class="muted" style="font-size:14.5px">Nome</div><div style="font-weight:700">${esc((CONTA&&CONTA.nome)||S.nome||'-')}</div></div>
    <div style="margin-top:10px"><div class="muted" style="font-size:14.5px">E-mail de acesso</div><div style="font-weight:700">${esc((CONTA&&CONTA.email)||S.email||'-')}</div></div>
  </div>
  <div class="card mt">
    <label class="toggle" style="display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:16px;color:var(--ink)">
      <span>Lembrete de sessão por e-mail<br><span class="muted" style="font-weight:500;font-size:14.5px">Avisamos no dia anterior à sua sessão.</span></span>
      <input type="checkbox" id="cf-lemb" ${lembretes?'checked':''} onchange="salvarPref('lembretes', this.checked)" style="width:auto">
    </label>
  </div>
  <div class="sec-h">Trocar senha</div>
  <div class="card">
    <label class="fld">Nova senha</label>
    <div class="pwrap"><input id="cf-sen" type="password" placeholder="mínimo 4 caracteres" style="padding-right:44px"><button class="eye" type="button" onclick="togglePw('cf-sen',this)" aria-label="Mostrar senha">${eyeSvg()}</button></div>
    <button class="btn sm" style="margin-top:12px" id="cf-go" onclick="trocarSenha()">Salvar nova senha</button>
  </div>
  <div class="sec-h">Portal</div>
  <div class="card">
    <div class="lhint" style="margin-bottom:11px">Deixe o portal na tela inicial do celular. ${homeHint()}</div>
    <button class="btn ghost sm" onclick="tutStart()">Rever tutorial</button>
  </div>
  <button class="btn ghost block" style="margin-top:16px;color:var(--err);" onclick="sair()">Sair da conta</button>
  <div style="height:12px"></div>`;
}
async function salvarPref(k,v){
  const o={}; o[k]=v;
  try{ const{data,error}=await SB.rpc('portal_prefs_salvar',{p_codigo:S.codigo,p_email:S.email,p_prefs:o}); if(error)throw error; if(CONTA) CONTA.prefs=data||CONTA.prefs; toast('Preferência salva.'); }
  catch(e){ toast('Não foi possível salvar.',1); }
}
async function trocarSenha(){
  const nova=$('#cf-sen').value;
  if(!nova||nova.length<4){ toast('Crie uma senha de pelo menos 4 caracteres.',1); return; }
  const b=$('#cf-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{ const{data,error}=await SB.rpc('portal_definir_senha',{p_codigo:S.codigo,p_email:S.email,p_senha:nova}); if(error)throw error;
    if(!data||!data.ok){ toast('Não foi possível trocar a senha.',1); } else { $('#cf-sen').value=''; toast('Senha atualizada.'); }
  }catch(e){ toast('Não foi possível salvar.',1); }
  b.disabled=false; b.textContent='Salvar nova senha';
}
function renderPlano(){
  const bd=$('#bd-plano'); if(!bd)return; const d=FERR.plano.dados||{};
  bd.innerHTML=`<p class="muted" style="font-size:15px;margin:0 0 12px">Um mapa seu, para consultar nos momentos difíceis. Monte no seu tempo, com seu profissional se quiser.</p>
    <label class="fld">Meus gatilhos</label>
    <textarea id="pl-gat" placeholder="Situações, lugares, pessoas ou sentimentos que costumam disparar...">${esc(d.gatilhos||'')}</textarea>
    <label class="fld" style="margin-top:12px">Sinais de alerta</label>
    <textarea id="pl-sin" placeholder="Como meu corpo e minha cabeça avisam que algo está difícil...">${esc(d.sinais||'')}</textarea>
    <label class="fld" style="margin-top:12px">O que me ajuda (estratégias)</label>
    <textarea id="pl-est" placeholder="O que já funcionou, o que posso fazer para me cuidar e reduzir riscos...">${esc(d.estrategias||'')}</textarea>
    <label class="fld" style="margin-top:12px">Minha rede de apoio</label>
    <textarea id="pl-apo" placeholder="Quem posso chamar, contatos e serviços de apoio...">${esc(d.apoios||'')}</textarea>
    <div class="row" style="justify-content:space-between;margin-top:12px">
      <label class="toggle"><input type="checkbox" id="pl-share" ${FERR.plano.compartilhada?'checked':''}> Compartilhar com profissional</label>
      <button class="btn sm" id="pl-go" onclick="salvarPlano()">Salvar</button>
    </div>`;
}
async function salvarPlano(){
  const dados={gatilhos:$('#pl-gat').value.trim(),sinais:$('#pl-sin').value.trim(),estrategias:$('#pl-est').value.trim(),apoios:$('#pl-apo').value.trim()};
  const share=$('#pl-share').checked;
  const b=$('#pl-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{
    const{error}=await SB.rpc('portal_ferramenta_salvar',{p_codigo:S.codigo,p_email:S.email,p_chave:'plano',p_dados:dados,p_compartilhada:share});
    if(error) throw error;
    FERR.plano.dados=dados; FERR.plano.compartilhada=share; toast('Plano salvo.');
  }catch(e){ toast('Não foi possível salvar.',1); }
  b.disabled=false; b.textContent='Salvar';
}

/* ---------- tutorial de primeiro acesso ---------- */
function tutSeen(){ try{ return localStorage.getItem('portal_tut_'+(S&&S.codigo))==='1'; }catch(e){ return false; } }
function tutMark(){ try{ localStorage.setItem('portal_tut_'+(S&&S.codigo),'1'); }catch(e){} }
const _iOS=/iPad|iPhone|iPod/.test(navigator.userAgent||'');
function homeHint(){
  if(_iOS) return 'No <b>Safari</b>, toque no botão <b>Compartilhar</b> (o quadrado com a seta pra cima) e depois em <b>Adicionar à Tela de Início</b>.';
  return 'No <b>Chrome</b>, toque no <b>menu</b> (os três pontinhos no canto) e depois em <b>Adicionar à tela inicial</b> (ou <b>Instalar app</b>).';
}
const TUT=[
  {ic:'<path d="M12 21s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.7-7 10-7 10Z"/>',
   t:'Bem-vindo(a) ao seu portal',
   p:()=>`Esse é o seu espaço de acompanhamento${(S.dados&&S.dados.prof&&S.dados.prof.nome)?(' com <b>'+esc(S.dados.prof.nome)+'</b>'):''}. Em menos de um minuto eu te mostro o que tem por aqui.`},
  {ic:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.3h17"/><path d="M8 3v3M16 3v3"/>',
   t:'Suas sessões e pagamentos',
   p:()=>'Em <b>Sessões</b> você vê as próximas e o histórico (realizadas e faltas). Em <b>Pagamentos</b>, o que está em aberto ou em atraso. Tudo é lançado pelo seu profissional.'},
  {ic:'<path d="M6 3h8l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v4h4"/>',
   t:'Peça documentos',
   p:()=>'Precisa de um <b>relatório, atestado, declaração ou recibo</b>? Peça direto na aba <b>Documentos</b> e acompanhe ali quando ficar pronto.'},
  {ic:'<path d="M3 11.5a7 7 0 0 1 11.9-5"/><path d="M21 12.5a7 7 0 0 1-11.9 5"/><path d="M14.5 3.5l1 3-3 .5"/><path d="M9.5 20.5l-1-3 3-.5"/>',
   t:'Ferramentas do seu processo',
   p:()=>'Na aba <b>Ferramentas</b> você tem o <b>Preparar a próxima sessão</b> (organiza e afina o que você quer trazer) e o <b>Plano de enfrentamento</b> (seus gatilhos, sinais de alerta e estratégias de cuidado). Você escolhe se compartilha com seu profissional.'},
  {ic:'<path d="M5 3.5h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
   t:'Suas anotações',
   p:()=>'Um espaço só seu. Cada anotação pode ficar <b>só pra você</b> ou ser <b>compartilhada</b> com o profissional, do jeito que fizer sentido.'},
  {ic:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
   t:'Deixe na tela inicial do celular',
   p:()=>'Pra abrir rápido, como um aplicativo: '+homeHint()+' Pronto, o atalho fica na sua tela inicial.'},
];
let _ti=0;
function tutStart(){ if(document.getElementById('tut-bk'))return; _ti=0; tutRender(); }
function tutRender(){
  const s=TUT[_ti]; const last=_ti===TUT.length-1;
  let bk=document.getElementById('tut-bk');
  if(!bk){ bk=document.createElement('div'); bk.className='tut-bk'; bk.id='tut-bk'; document.body.appendChild(bk); }
  bk.innerHTML=`<div class="tut">
    <div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${s.ic}</svg></div>
    <h3>${s.t}</h3>
    <p>${typeof s.p==='function'?s.p():s.p}</p>
    <div class="dots">${TUT.map((_,i)=>`<i class="${i===_ti?'on':''}"></i>`).join('')}</div>
    <div class="nav">
      ${last?'<span style="flex:1"></span>':'<button class="skip" onclick="tutClose()">Pular</button><span style="flex:1"></span>'}
      ${_ti>0?'<button class="btn ghost sm" onclick="tutPrev()">Voltar</button>':''}
      <button class="btn sm" onclick="tutNext()">${last?'Começar':'Próximo'}</button>
    </div>
  </div>`;
}
function tutNext(){ if(_ti>=TUT.length-1){ tutClose(); return; } _ti++; tutRender(); }
function tutPrev(){ if(_ti>0){ _ti--; tutRender(); } }
function tutClose(){ tutMark(); const o=document.getElementById('tut-bk'); if(o)o.remove(); }

/* ═══════════ Escalas (questionários pedidos pelo profissional) ═══════════ */
(function(){var st=document.createElement('style');st.textContent=
".esc-op{display:block;width:100%;text-align:left;padding:13px 15px;border:1.5px solid #e0e4dd;border-radius:12px;background:#fff;font:inherit;font-size:16px;color:#243029;cursor:pointer;line-height:1.35}"+
".esc-op.on{border-color:var(--v,#2E7D32);background:#eef7f0;font-weight:600}"+
"nav.tabs button.hasdot{position:relative}"+
"nav.tabs button.hasdot::after{content:'';position:absolute;top:5px;right:calc(50% - 16px);width:7px;height:7px;border-radius:50%;background:#E8590C}";
document.head.appendChild(st);})();

const LIK4=[['Nenhuma vez',0],['Vários dias',1],['Mais da metade dos dias',2],['Quase todos os dias',3]];
const ESCALAS={
  phq9:{nome:'PHQ-9',sub:'Sintomas depressivos nas últimas 2 semanas',ops:LIK4,
    itens:['Pouco interesse ou prazer em fazer as coisas','Sentir-se para baixo, deprimido(a) ou sem esperança','Dificuldade para dormir, ou dormir demais','Sentir-se cansado(a) ou com pouca energia','Falta de apetite ou comer demais','Sentir-se mal consigo mesmo(a), um fracasso ou que decepcionou a si/família','Dificuldade de concentração (ler, ver TV)','Lentidão ou inquietação percebida por outros','Pensamentos de que seria melhor estar morto(a) ou de se ferir'],
    faixas:[[0,4,'Mínima'],[5,9,'Leve'],[10,14,'Moderada'],[15,19,'Moderadamente grave'],[20,27,'Grave']]},
  gad7:{nome:'GAD-7',sub:'Sintomas de ansiedade nas últimas 2 semanas',ops:LIK4,
    itens:['Sentir-se nervoso(a), ansioso(a) ou no limite','Não conseguir parar ou controlar as preocupações','Preocupar-se demais com coisas diferentes','Dificuldade para relaxar','Ficar tão inquieto(a) que é difícil ficar parado(a)','Ficar facilmente incomodado(a) ou irritado(a)','Sentir medo como se algo terrível fosse acontecer'],
    faixas:[[0,4,'Mínima'],[5,9,'Leve'],[10,14,'Moderada'],[15,21,'Grave']]},
  audit:{nome:'AUDIT',sub:'Uso de álcool',peritem:true,
    itens:[
      {q:'Com que frequência você toma bebidas alcoólicas?',ops:[['Nunca',0],['Mensalmente ou menos',1],['2 a 4 vezes/mês',2],['2 a 3 vezes/semana',3],['4+ vezes/semana',4]]},
      {q:'Quantas doses toma num dia normal em que bebe?',ops:[['1 ou 2',0],['3 ou 4',1],['5 ou 6',2],['7 a 9',3],['10+',4]]},
      {q:'Com que frequência toma 6+ doses numa única ocasião?',ops:[['Nunca',0],['Menos que mensal',1],['Mensalmente',2],['Semanalmente',3],['Diariamente/quase',4]]},
      {q:'Com que frequência não conseguiu parar de beber depois de começar?',ops:[['Nunca',0],['Menos que mensal',1],['Mensalmente',2],['Semanalmente',3],['Diariamente/quase',4]]},
      {q:'Com que frequência deixou de fazer o esperado por causa do álcool?',ops:[['Nunca',0],['Menos que mensal',1],['Mensalmente',2],['Semanalmente',3],['Diariamente/quase',4]]},
      {q:'Com que frequência precisou beber pela manhã para se sentir bem?',ops:[['Nunca',0],['Menos que mensal',1],['Mensalmente',2],['Semanalmente',3],['Diariamente/quase',4]]},
      {q:'Com que frequência sentiu culpa ou remorso depois de beber?',ops:[['Nunca',0],['Menos que mensal',1],['Mensalmente',2],['Semanalmente',3],['Diariamente/quase',4]]},
      {q:'Com que frequência não lembrou do que aconteceu na noite anterior por beber?',ops:[['Nunca',0],['Menos que mensal',1],['Mensalmente',2],['Semanalmente',3],['Diariamente/quase',4]]},
      {q:'Você ou outra pessoa já se machucou porque você bebeu?',ops:[['Não',0],['Sim, mas não no último ano',2],['Sim, no último ano',4]]},
      {q:'Algum familiar, amigo ou profissional já se preocupou ou sugeriu que você bebesse menos?',ops:[['Não',0],['Sim, mas não no último ano',2],['Sim, no último ano',4]]}
    ],
    faixas:[[0,7,'Baixo risco'],[8,15,'Uso de risco'],[16,19,'Uso nocivo'],[20,40,'Provável dependência']]},
  dast10:{nome:'DAST-10',sub:'Uso de drogas (exceto álcool) nos últimos 12 meses',simnao:true,
    itens:[
      {q:'Usou drogas além das indicadas por razões médicas?'},
      {q:'Abusa de mais de uma droga ao mesmo tempo?'},
      {q:'Consegue sempre parar de usar quando quer?',rev:true},
      {q:'Já teve "brancos" ou flashbacks pelo uso?'},
      {q:'Sente-se mal ou culpado(a) pelo uso?'},
      {q:'Seu(sua) parceiro(a) ou pais reclamam do seu uso?'},
      {q:'Já negligenciou a família por causa do uso?'},
      {q:'Já se envolveu em atividades ilegais para obter drogas?'},
      {q:'Já sentiu sintomas de abstinência ao parar?'},
      {q:'Teve problemas de saúde pelo uso (memória, convulsões, hepatite, sangramento)?'}
    ],
    faixas:[[0,0,'Nenhum problema'],[1,2,'Baixo'],[3,5,'Moderado'],[6,8,'Substancial'],[9,10,'Grave']]},
  assist:{nome:'ASSIST (OMS)',sub:'Envolvimento com substância nos últimos 3 meses',peritem:true,assist:true,
    itens:[
      {q:'Com que frequência usou nos últimos 3 meses?',ops:[['Nunca',0],['1 ou 2 vezes',2],['Mensalmente',3],['Semanalmente',4],['Diariamente/quase',6]]},
      {q:'Com que frequência teve forte desejo/urgência de usar?',ops:[['Nunca',0],['1 ou 2 vezes',3],['Mensalmente',4],['Semanalmente',5],['Diariamente/quase',6]]},
      {q:'Com que frequência o uso causou problemas (saúde, social, legal, financeiro)?',ops:[['Nunca',0],['1 ou 2 vezes',4],['Mensalmente',5],['Semanalmente',6],['Diariamente/quase',7]]},
      {q:'Com que frequência deixou de fazer o que era esperado por causa do uso?',ops:[['Nunca',0],['1 ou 2 vezes',5],['Mensalmente',6],['Semanalmente',7],['Diariamente/quase',8]]},
      {q:'Alguém já demonstrou preocupação com seu uso?',ops:[['Não, nunca',0],['Sim, nos últimos 3 meses',6],['Sim, mas não nos últimos 3 meses',3]]},
      {q:'Já tentou reduzir/parar o uso sem conseguir?',ops:[['Não, nunca',0],['Sim, nos últimos 3 meses',6],['Sim, mas não nos últimos 3 meses',3]]}
    ]}
};
function escItens(ek){const E=ESCALAS[ek];if(!E)return[];return E.itens.map(it=>{ if(E.simnao)return {q:it.q,ops:[['Não',it.rev?1:0],['Sim',it.rev?0:1]]}; if(E.peritem)return {q:it.q,ops:it.ops}; return {q:it,ops:E.ops}; });}
function escMax(ek){const E=ESCALAS[ek];if(!E)return 0;if(E.simnao)return E.itens.length;if(E.peritem)return E.itens.reduce((s,it)=>s+Math.max.apply(null,it.ops.map(o=>o[1])),0);return E.itens.length*Math.max.apply(null,E.ops.map(o=>o[1]));}
function escFaixa(ek,score){const E=ESCALAS[ek];if(!E||!E.faixas)return '';const f=E.faixas.find(x=>score>=x[0]&&score<=x[1]);return f?f[2]:'';}
function assistRisco(subs,score){const alc=String(subs||'').toLowerCase().indexOf('lcool')>=0;const lo=alc?10:3;return score<=lo?'Baixo risco':(score<=26?'Risco moderado':'Alto risco');}
function escNome(e){const E=ESCALAS[e.escala];let n=E?E.nome:e.escala;if(e.subs)n+=' · '+e.subs;return n;}

let ESC=[], escAtual=null, escResp=[], escStep=-1;
async function carregarEscalas(){
  try{ const{data}=await SB.rpc('portal_escalas_listar',{p_codigo:S.codigo,p_email:S.email}); ESC=Array.isArray(data)?data:[]; }catch(e){ ESC=[]; }
  escBadge();
  if(!escAtual && (tab==='sessoes'||tab==='ferramentas')){ try{ renderView(); }catch(e){} }
}
function escPend(){ return ESC.filter(e=>e.status==='pendente'); }
function escBadge(){ try{ const btns=document.querySelectorAll('nav.tabs button'); const idx=TABS.findIndex(t=>t.k==='ferramentas'); if(idx<0||!btns[idx])return; btns[idx].classList.toggle('hasdot', escPend().length>0); }catch(e){} }

function escBannerHTML(){
  const p=escPend(); if(!p.length) return '';
  const one=p.length===1;
  return `<div class="card" style="background:var(--vf);margin-bottom:14px">
    <div style="display:flex;align-items:center;gap:11px">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#2E7D32" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      <div style="flex:1;min-width:0"><b>Seu profissional pediu um questionário</b>
        <div class="muted" style="font-size:14.5px">${one?('“'+esc(escNome(p[0]))+'” pra você responder quando puder.'):(p.length+' questionários pra responder quando puder.')}</div>
      </div>
      <button class="btn sm" style="flex:none" onclick="${one?`abrirEscala('${p[0].id}')`:`setTab('ferramentas')`}">${one?'Responder':'Ver'}</button>
    </div></div>`;
}
function escSecaoHTML(){
  const pend=escPend(), resp=ESC.filter(e=>e.status==='respondida');
  if(!pend.length && !resp.length) return '';
  let h=`<div class="sec-h">Questionários do seu profissional</div>`;
  if(pend.length){
    h+=`<div class="card">`+pend.map(e=>`<div style="display:flex;align-items:center;gap:10px;padding:7px 0">
      <div style="flex:1;min-width:0"><b>${esc(escNome(e))}</b>${e.obs?`<div class="muted" style="font-size:14.5px;margin-top:2px">“${esc(e.obs)}”</div>`:''}<div class="muted" style="font-size:14px;margin-top:2px">Pedido em ${fmtData((e.pedido_em||'').slice(0,10))}</div></div>
      <button class="btn sm" style="flex:none" onclick="abrirEscala('${e.id}')">Responder</button></div>`).join('<div style="border-top:1px solid var(--line)"></div>')+`</div>`;
  }
  if(resp.length){
    h+=`<p class="muted" style="font-size:14.5px;margin:14px 2px 5px">Já respondidos</p><div class="card">`+resp.map(e=>`<div style="display:flex;align-items:center;gap:10px;padding:6px 0">
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#2E7D32" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M20 6L9 17l-5-5"/></svg>
      <div style="flex:1;min-width:0"><b style="font-weight:600">${esc(escNome(e))}</b><div class="muted" style="font-size:14px">Respondido em ${fmtData((e.respondida_em||'').slice(0,10))}. Seu profissional recebeu.</div></div></div>`).join('')+`</div>`;
  }
  return h;
}
function _escFoot(){ return `<p class="muted" style="font-size:13px;text-align:center;margin-top:16px;line-height:1.5">Apoio à avaliação, não é diagnóstico. Se precisar de ajuda agora: CVV <b>188</b> (24h) · SAMU <b>192</b>.</p>`; }
function abrirEscala(id){
  const e=ESC.find(x=>x.id===id&&x.status==='pendente');
  if(!e){ toast('Esse questionário não está mais disponível.',true); carregarEscalas(); return; }
  if(!ESCALAS[e.escala]){ toast('Questionário indisponível nesta versão do app.',true); return; }
  escAtual=e; escResp=[]; escStep=-1; _renderEsc(); window.scrollTo(0,0);
}
function voltarEscala(){ escAtual=null; renderView(); window.scrollTo(0,0); }
function escIr(step){ escStep=step; _renderEsc(); window.scrollTo(0,0); }
function escPick(val){
  escResp[escStep]=val; const itens=escItens(escAtual.escala);
  if(escStep<itens.length-1){ escStep++; _renderEsc(); window.scrollTo(0,0); } else { enviarEscala(); }
}
function _renderEsc(){
  const v=$('#view'); if(!v||!escAtual) return;
  const E=ESCALAS[escAtual.escala], itens=escItens(escAtual.escala);
  const topo=`<button class="llink" onclick="voltarEscala()" style="margin-bottom:10px">Voltar</button>`;
  if(escStep<0){
    v.innerHTML=topo+`<div class="card">
      <div class="sec-h" style="margin-top:0">${esc(E.nome)}</div>
      <p style="margin:0 0 10px">${esc(E.sub||'')}${escAtual.subs?(' · <b>'+esc(escAtual.subs)+'</b>'):''}</p>
      ${escAtual.obs?`<div class="card" style="background:var(--sup);border:none;font-size:15px;margin:0 0 12px"><b>Do seu profissional:</b> ${esc(escAtual.obs)}</div>`:''}
      <p class="muted" style="font-size:15px;line-height:1.55">São ${itens.length} perguntas. Responda com sinceridade, pensando no período indicado. Não existe resposta certa ou errada. Isso ajuda seu profissional a te acompanhar melhor.</p>
      <button class="btn block" style="margin-top:12px" onclick="escIr(0)">Começar</button>
    </div>`+_escFoot();
    return;
  }
  const it=itens[escStep], sel=escResp[escStep], pct=Math.round((escStep/itens.length)*100);
  v.innerHTML=topo+`<div class="card">
    <div style="height:6px;background:var(--sup);border-radius:4px;overflow:hidden;margin-bottom:12px"><div style="height:100%;width:${pct}%;background:var(--v,#2E7D32);transition:width .2s"></div></div>
    <div class="muted" style="font-size:14.5px">Pergunta ${escStep+1} de ${itens.length}</div>
    <div style="font-size:16px;font-weight:600;margin:6px 0 14px;line-height:1.4">${esc(it.q)}</div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${it.ops.map(o=>`<button class="esc-op${sel===o[1]&&escResp[escStep]!==undefined?' on':''}" onclick="escPick(${o[1]})">${esc(o[0])}</button>`).join('')}
    </div>
    ${escStep>0?`<button class="llink" onclick="escIr(${escStep-1})" style="margin-top:14px">Pergunta anterior</button>`:''}
  </div>`+_escFoot();
}
async function enviarEscala(){
  const itens=escItens(escAtual.escala);
  if(escResp.length<itens.length || escResp.slice(0,itens.length).some(x=>x===undefined||x===null)){ toast('Responda todas as perguntas.',true); return; }
  const score=escResp.slice(0,itens.length).reduce((s,v)=>s+(+v||0),0);
  const faixa=(escAtual.escala==='assist')?assistRisco(escAtual.subs,score):escFaixa(escAtual.escala,score);
  const respostas={escala:escAtual.escala,subs:escAtual.subs||null,max:escMax(escAtual.escala),itens:itens.map((it,i)=>({q:it.q,valor:escResp[i]}))};
  const cur=escAtual, nome=escNome(cur);
  const v=$('#view'); if(v) v.innerHTML=`<div style="text-align:center;padding:48px"><span class="spin dark"></span></div>`;
  try{
    const{error}=await SB.rpc('portal_escala_responder',{p_codigo:S.codigo,p_email:S.email,p_id:cur.id,p_respostas:respostas,p_score:score,p_faixa:faixa});
    if(error) throw error;
    const e=ESC.find(x=>x.id===cur.id); if(e){ e.status='respondida'; e.score=score; e.faixa=faixa; e.respondida_em=new Date().toISOString(); }
    escAtual=null; escBadge();
    if(v) v.innerHTML=`<div class="card" style="text-align:center;padding:30px 18px">
      
      <b style="font-size:18px">Respostas enviadas</b>
      <p class="muted" style="margin:8px 0 0;line-height:1.55">Obrigado por responder “${esc(nome)}”. Seu profissional vai receber e conversar com você sobre isso quando se encontrarem.</p>
      <button class="btn block" style="margin-top:20px" onclick="setTab('ferramentas')">Voltar aos questionários</button>
    </div>`+_escFoot();
  }catch(err){ toast('Não foi possível enviar agora. Tente de novo.',true); escAtual=cur; escStep=itens.length-1; _renderEsc(); }
}

// boot() é chamado em telas.js, com a camada visual pronta