/* dichava.app, painel da clínica: dados, conta, regras e conteúdo.
   Mesmas chaves e mesmas tabelas do painel atual. O desenho das telas fica em telas.js. */
/* ==================================================================
   dichava.app, Painel da Clínica
   SPA autocontido. Dados no localStorage (por dispositivo).
   Integração: Agenda Prontuário Caixa se alimentam.
================================================================== */
'use strict';

/* -------- utilidades -------- */
const $ = (s,el=document)=>el.querySelector(s);
const $$ = (s,el=document)=>[...el.querySelectorAll(s)];
const uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n=>(n<0?'-':'')+'R$ '+Math.abs(+n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
// data de HOJE no fuso LOCAL (não em UTC). Sem isto, à noite no Brasil o
// toISOString já aponta pro dia seguinte e a agenda mostra o dia errado.
const todayISO = ()=>{ const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
const now = ()=>Date.now();
function fmtDate(iso){ if(!iso) return '-'; const [y,m,d]=iso.split('-'); return `${d}/${m}/${y}`; }
function fmtDateLong(iso){ const dt=new Date(iso+'T12:00'); return dt.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}); }
function idade(iso){ if(!iso) return null; const b=new Date(iso), n=new Date(); let a=n.getFullYear()-b.getFullYear(); const mo=n.getMonth()-b.getMonth(); if(mo<0||(mo===0&&n.getDate()<b.getDate()))a--; return a; }
function initials(nome){ return (nome||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase(); }
function addDaysISO(iso,n){ const d=new Date(iso+'T12:00'); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }

/* -------- persistência (clínica compartilhada via Supabase) -------- */
let KEY='dichava_clinica_v1';
let DB;
let AUTH=null;     // {id,nome,email,reg} do profissional logado
let _DEMO=false;   // modo demonstração: painel completo com dados fictícios, sem conta
let CLINICA=null;  // {id,nome,codigo,papel,dono_id}, clínica ativa
let MEMBROS=[];    // membros da clínica
function emptyDB(){ return {config:{clinica:'Minha Clínica',profissional:'',especialidade:''},pacientes:[],agendamentos:[],prontuarios:[],financeiro:[],documentos:[],avaliacoes:[],lixeira:[],auditoria:[]}; }
function normalizeDB(d){
  DB = (d && typeof d==='object') ? d : {};
  DB.pacientes ||= []; DB.agendamentos ||= []; DB.prontuarios ||= []; DB.financeiro ||= []; DB.documentos ||= []; DB.avaliacoes ||= []; DB.lixeira ||= []; DB.auditoria ||= [];
  DB.config ||= {clinica:'Minha Clínica',profissional:'',especialidade:''};
  if(CLINICA && CLINICA.nome) DB.config.clinica=CLINICA.nome;
}
function load(){ // fallback offline / modo solo local
  try{ DB=JSON.parse(localStorage.getItem(KEY)); }catch(e){ DB=null; }
  if(!DB || !DB.pacientes){ DB=emptyDB(); }
  normalizeDB(DB);
}
let _saveT=null, _pendingSave=false;
function save(){
  if(CLINICA && _SB){
    _pendingSave=true; // há edição local ainda não confirmada na nuvem refresh não pode sobrescrever
    try{ localStorage.setItem('clinica_cache_'+CLINICA.id, JSON.stringify(DB)); }catch(e){}
    const dot=$('#save-dot'); if(dot) dot.textContent='salvando…';
    clearTimeout(_saveT); _saveT=setTimeout(salvarNuvem, 700);
    portalSyncAgendar();
  } else {
    try{ localStorage.setItem(KEY, JSON.stringify(DB)); }catch(e){}
  }
}
async function salvarNuvem(){
  if(!CLINICA || !_SB){ _pendingSave=false; return; }
  try{
    const{error}=await _SB.from('clinicas').update({dados:DB, atualizado_em:new Date().toISOString()}).eq('id',CLINICA.id);
    if(error) throw error;
    _pendingSave=false;
    const dot=$('#save-dot'); if(dot){ dot.textContent='salvo'; clearTimeout(dot._t); dot._t=setTimeout(()=>{dot.textContent='';},1600); }
  }catch(e){
    const dot=$('#save-dot'); if(dot) dot.textContent='salvando…';
    clearTimeout(_saveT); _saveT=setTimeout(salvarNuvem, 3000); // mantém _pendingSave e tenta de novo (não perde a edição)
  }
}

/* -------- dados de exemplo -------- */
function seed(){
  const p1=uid(),p2=uid(),p3=uid();
  const t=todayISO();
  return {
    config:{clinica:'Clínica dichava',profissional:'Dra. Marina Alves',especialidade:'Psicologia'},
    pacientes:[
      {id:p1,nome:'Ana Beatriz Souza',nascimento:'1994-03-12',telefone:'(11) 98888-1010',email:'ana.souza@email.com',cpf:'',endereco:'',tags:['ativo'],obs:'Acompanhamento semanal.',criadoEm:now()},
      {id:p2,nome:'Carlos Mendes',nascimento:'1988-11-02',telefone:'(11) 97777-2020',email:'carlos.m@email.com',cpf:'',endereco:'',tags:['ativo'],obs:'',criadoEm:now()},
      {id:p3,nome:'Júlia Ferreira',nascimento:'2000-06-25',telefone:'(21) 96666-3030',email:'',cpf:'',endereco:'',tags:['novo'],obs:'Primeira consulta.',criadoEm:now()},
    ],
    agendamentos:[
      {id:uid(),pacienteId:p1,data:t,hora:'09:00',duracao:50,tipo:'Consulta',status:'confirmado',valor:180,formaPagamento:'pix',pago:false,obs:'',criadoEm:now()},
      {id:uid(),pacienteId:p2,data:t,hora:'11:00',duracao:50,tipo:'Retorno',status:'agendado',valor:180,formaPagamento:'',pago:false,obs:'',criadoEm:now()},
      {id:uid(),pacienteId:p3,data:t,hora:'15:00',duracao:50,tipo:'Avaliação',status:'agendado',valor:220,formaPagamento:'',pago:false,obs:'Primeira sessão.',criadoEm:now()},
      {id:uid(),pacienteId:p1,data:addDaysISO(t,-7),hora:'09:00',duracao:50,tipo:'Consulta',status:'atendido',valor:180,formaPagamento:'pix',pago:true,obs:'',criadoEm:now()},
    ],
    prontuarios:[
      {id:uid(),pacienteId:p1,agendamentoId:null,data:addDaysISO(t,-7),tipo:'evolucao',queixa:'Ansiedade em contextos sociais.',conduta:'Manter técnica de respiração; tarefa de exposição gradual.',texto:'Paciente relatou melhora na semana. Trabalhamos gatilhos no ambiente de trabalho.',criadoEm:now()},
    ],
    financeiro:[
      {id:uid(),tipo:'entrada',categoria:'Consulta',descricao:'Consulta · Ana Beatriz Souza',valor:180,data:addDaysISO(t,-7),formaPagamento:'pix',pacienteId:p1,agendamentoId:null,criadoEm:now()},
      {id:uid(),tipo:'saida',categoria:'Aluguel',descricao:'Aluguel da sala',valor:900,data:addDaysISO(t,-5),formaPagamento:'transferencia',pacienteId:null,agendamentoId:null,criadoEm:now()},
    ],
  };
}

/* -------- lookups -------- */
const pac = id=>DB.pacientes.find(p=>p.id===id);
const pacNome = id=>pac(id)?.nome||'-';
const STATUS = {agendado:{l:'Agendado',c:'g'},confirmado:{l:'Confirmado',c:'s'},atendido:{l:'Atendido',c:'v'},faltou:{l:'Faltou',c:'a'},cancelado:{l:'Cancelado',c:'e'}};
const PAG = {pix:'Pix',dinheiro:'Dinheiro',cartao:'Cartão',transferencia:'Transferência',convenio:'Convênio','':'-'};

/* =============== ESTADO DE NAVEGAÇÃO =============== */
let route='dash';
// Aba Rede: visível só fora do site real (teste/localhost); escondida em dichava.app.
const REDE_VISIVEL = true; /* Rede aberta na produção */
let agendaDay=todayISO();
let agendaView='dia';
let filtroPaciente='';
let _pacStatus='todos';
function setPacStatus(s){ _pacStatus=s; render(); }
let prontSelPaciente=null;

function go(r){
  route=r;
  _guiaTool=null;
  $$('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===r));
  render();
  if(r==='mensagens'||r==='agenda'){ try{carregarSolicitacoes();}catch(e){} }
  if(r==='rede'){ try{carregarRedeEventos(true);}catch(e){} }
  $('.content').scrollTo?.(0,0); window.scrollTo(0,0);
}

/* =============== RENDER PRINCIPAL =============== */
const TITLES={dash:['Visão geral','Resumo da clínica hoje'],agenda:['Agenda',''],pacientes:['Pacientes','Cadastro e histórico'],prontuarios:['Prontuários','Registros clínicos'],caixa:['Caixa','Financeiro da clínica'],projecao:['Projeção','Metas e planejamento da clínica'],documentos:['Documentos','Recibos, declarações, pareceres e relatórios'],contratos:['Contratos','Contrato terapêutico e aceite do paciente'],mensagens:['Mensagens','Conversas com pacientes'],perfil:['Meu perfil','Como você aparece no app'],equipe:['Equipe','Profissionais da clínica'],guia:['Guia do app','Conheça cada ferramenta do painel'],divulgacao:['Divulgação','Materiais pra indicar o app'],rede:['Rede dichava','Biblioteca e cursos pra você'],config:['Configurações','']};
/* ===== ÍCONES SVG DO PAINEL (estilo gradiente do app) ===== */
const CIC={
  dash:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-dash" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><rect x="3" y="3" width="8" height="8" rx="2.2" fill="url(#cic-dash)"/><rect x="13" y="3" width="8" height="5" rx="2.2" fill="url(#cic-dash)" opacity=".65"/><rect x="13" y="10" width="8" height="11" rx="2.2" fill="url(#cic-dash)"/><rect x="3" y="13" width="8" height="8" rx="2.2" fill="url(#cic-dash)" opacity=".65"/></svg>`,
  agenda:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6FC3FF"/><stop offset="1" stop-color="#3E7BF0"/></linearGradient></defs><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="url(#cic-ag)"/><path d="M3.5 9.3h17" stroke="#fff" stroke-width="1.1" opacity=".55"/><path d="M8 3.2v3.4M16 3.2v3.4" stroke="url(#cic-ag)" stroke-width="2" stroke-linecap="round"/><g fill="#fff"><circle cx="8" cy="13" r="1.15"/><circle cx="12" cy="13" r="1.15"/><circle cx="16" cy="13" r="1.15"/><circle cx="8" cy="16.6" r="1.15"/><circle cx="12" cy="16.6" r="1.15"/></g></svg>`,
  pacientes:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-pac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><circle cx="12" cy="8" r="4.2" fill="url(#cic-pac)"/><path d="M4 20.5c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5Z" fill="url(#cic-pac)"/></svg>`,
  prontuarios:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-pr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE3CF"/><stop offset="1" stop-color="#0EA5A0"/></linearGradient></defs><rect x="5" y="3.5" width="14" height="17" rx="3" fill="url(#cic-pr)"/><rect x="9" y="2.4" width="6" height="3.2" rx="1.4" fill="#fff" opacity=".9"/><g stroke="#fff" stroke-width="1.5" stroke-linecap="round"><path d="M8.5 10h7M8.5 13.2h7M8.5 16.4h4"/></g></svg>`,
  caixa:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-cx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><rect x="3" y="6" width="18" height="12" rx="2.6" fill="url(#cic-cx)"/><circle cx="12" cy="12" r="2.8" fill="#fff" opacity=".92"/><circle cx="6.4" cy="12" r="1" fill="#fff" opacity=".7"/><circle cx="17.6" cy="12" r="1" fill="#fff" opacity=".7"/></svg>`,
  documentos:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-doc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B692F6"/><stop offset="1" stop-color="#7B54D3"/></linearGradient></defs><path d="M6 3h7l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill="url(#cic-doc)"/><path d="M13 3v5h5" fill="#fff" opacity=".35"/><g stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M8 12.5h8M8 15.5h8M8 18h5"/></g></svg>`,
  mensagens:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-msg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><path d="M4 4h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5L5 19.7V16H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="url(#cic-msg)"/><g fill="#fff"><circle cx="8.5" cy="10" r="1.2"/><circle cx="12" cy="10" r="1.2"/><circle cx="15.5" cy="10" r="1.2"/></g></svg>`,
  perfil:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-pf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6FC3FF"/><stop offset="1" stop-color="#3E7BF0"/></linearGradient></defs><circle cx="12" cy="12" r="9.3" fill="url(#cic-pf)"/><circle cx="12" cy="9.6" r="3.1" fill="#fff"/><path d="M6.2 18.6c.9-2.6 3.1-4 5.8-4s4.9 1.4 5.8 4A9.3 9.3 0 0 1 6.2 18.6Z" fill="#fff"/></svg>`,
  equipe:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-eq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC463"/><stop offset="1" stop-color="#F5871F"/></linearGradient></defs><circle cx="8.5" cy="8.5" r="3.4" fill="url(#cic-eq)"/><circle cx="16" cy="9.5" r="2.8" fill="url(#cic-eq)" opacity=".7"/><path d="M2.5 19.5c0-3.3 2.7-5.3 6-5.3s6 2 6 5.3Z" fill="url(#cic-eq)"/><path d="M14.5 19.5c.1-2.4 1-3.9 2.6-4.6 2.4 0 4.4 1.8 4.4 4.6Z" fill="url(#cic-eq)" opacity=".7"/></svg>`,
  guia:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-guianav" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE3CF"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><path d="M12 3 2.6 7.5 12 12l9.4-4.5z" fill="url(#cic-guianav)"/><path d="M2.6 16.5 12 21l9.4-4.5M2.6 12 12 16.5 21.4 12" fill="none" stroke="url(#cic-guianav)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  config:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-cfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#AEB7C2"/><stop offset="1" stop-color="#5B6672"/></linearGradient></defs><path d="M19.4 13c.04-.32.06-.66.06-1s-.02-.68-.07-1l2.11-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.73-1l-.38-2.65A.49.49 0 0 0 14 2h-4a.49.49 0 0 0-.49.42l-.38 2.65a7.3 7.3 0 0 0-1.73 1l-2.49-1a.5.5 0 0 0-.61.22l-2 3.46a.5.5 0 0 0 .12.64L4.6 11c-.05.32-.07.66-.07 1s.02.68.07 1l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46a.5.5 0 0 0 .61.22l2.49-1a7.3 7.3 0 0 0 1.73 1l.38 2.65c.04.24.25.42.49.42h4c.24 0 .45-.18.49-.42l.38-2.65a7.3 7.3 0 0 0 1.73-1l2.49 1a.5.5 0 0 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64L19.4 13Z" fill="url(#cic-cfg)"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg>`,
  contratos:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-ctr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA98A"/><stop offset="1" stop-color="#E5605A"/></linearGradient></defs><path d="M6 3h8l4 4v9.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" fill="url(#cic-ctr)"/><path d="M14 3v4h4" fill="#fff" opacity=".38"/><g stroke="#fff" stroke-width="1.4" stroke-linecap="round"><path d="M8 9.8h6M8 12.3h6"/></g><path d="M7.5 16.6c1.1-1.5 1.9-1.5 2.9 0 .8 1.2 1.6 1.2 2.4 0 .7-1 1.4-1.1 2.2-.3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  projecao:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-prj" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="3.2" fill="url(#cic-prj)"/><path d="M6.5 15.5l3.4-3.4 3 2.5 4.6-5.2" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.8 9h2.9v2.9" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  divulgacao:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-div" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB27A"/><stop offset="1" stop-color="#F2663B"/></linearGradient></defs><path d="M3 10v4a1 1 0 0 0 1 1h2l9 4V5L6 9H4a1 1 0 0 0-1 1Z" fill="url(#cic-div)"/><path d="M18 8.5a4 4 0 0 1 0 7" fill="none" stroke="url(#cic-div)" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  rede:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-rede" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE3CF"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><path d="M12 3 2.5 7.5 12 12l9.5-4.5L12 3Z" fill="url(#cic-rede)"/><path d="M6 10.6V15c0 1.5 2.7 2.9 6 2.9s6-1.4 6-2.9v-4.4" fill="none" stroke="url(#cic-rede)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M21.5 7.7v5" fill="none" stroke="url(#cic-rede)" stroke-width="1.8" stroke-linecap="round"/></svg>`
};
// Dá um id de gradiente ÚNICO a cada inserção do ícone. Sem isso, o mesmo
// id ("cic-pr" etc.) se repete no DOM (sidebar oculta + barra + "Mais") e o
// Android não resolve url(#id) da árvore display:none → gradiente some.
let _cicN=0;
function cicUniq(svg){ if(!svg)return ''; const n=(++_cicN); return svg.replace(/cic-[a-z]+/g, m=>m+'-'+n); }
function pintarIconesClinica(){
  document.querySelectorAll('[data-nav] .ic').forEach(el=>{
    const nav=el.closest('[data-nav]').dataset.nav;
    if(CIC[nav]){ el.innerHTML=cicUniq(CIC[nav]); el.style.fontSize='0'; }
  });
}
// menu "Mais" (mobile) — funções que não cabem na barra inferior
function abrirMaisMenu(){
  const items=[].concat(REDE_VISIVEL?[['rede','Rede']]:[],[['divulgacao','Divulgação'],['prontuarios','Prontuários'],['documentos','Documentos'],['contratos','Contratos'],['caixa','Caixa'],['projecao','Projeção'],['guia','Guia do app'],['perfil','Meu perfil'],['config','Configurações']]);
  const supIc=`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-sup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC463"/><stop offset="1" stop-color="#F5871F"/></linearGradient></defs><path d="M12 2.6a9 9 0 0 0-9 9v4.2a2.4 2.4 0 0 0 2.4 2.4H7v-6.6H5.2A6.8 6.8 0 0 1 18.8 12H17V18h1.2A2.4 2.4 0 0 0 21 15.6V11.6a9 9 0 0 0-9-9Z" fill="url(#cic-sup)"/><path d="M17 18v.6a2.6 2.6 0 0 1-2.6 2.6H12" fill="none" stroke="url(#cic-sup)" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  openModal(`<div class="modal"><div class="modal-head"><h3>Mais</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body" style="padding-top:8px"><div class="mais-grid">
      ${items.map(([r,nome])=>`<button class="mais-item" onclick="closeModal();go('${r}')"><span class="mais-ic">${cicUniq(CIC[r]||'')}</span><span>${nome}</span></button>`).join('')}
      <button class="mais-item" onclick="closeModal();abrirSuporteProf()"><span class="mais-ic">${cicUniq(supIc)}</span><span>Suporte <span class="badge" id="badge-sup-m" style="display:none"></span></span></button>
    </div></div></div>`);
}
// ===== DIVULGAÇÃO: materiais prontos pro profissional indicar o app =====
let _DIVUL={};
function viewDivulgacao(){
  const cod=CLINICA?CLINICA.codigo:'';
  const linkAgenda=cod?('https://dichava.app/agendar/?c='+cod):'https://dichava.app';
  _DIVUL={
    paciente:'Oi! Queria te indicar um app que pode te acompanhar entre as nossas sessões. Chama dichava, é gratuito e foi feito na lógica da redução de danos, sem julgamento. Tem diário do dia a dia, um modo de apoio pras horas difíceis e conteúdo com base científica. Se quiser experimentar, baixa aqui: https://dichava.app',
    agendamento:'Oi! Pra marcar sua consulta comigo é por aqui, é só escolher o melhor horário: '+linkAgenda,
    leg1:'Agora faço parte da Rede dichava\nÉ um app gratuito de redução de danos, sem julgamento, pra quem quer repensar a relação com o uso no próprio tempo. Além das ferramentas de autocuidado, ele conecta quem precisa a profissionais que acolhem de verdade.\nSe você procura acompanhamento sem moralismo, me chama ou baixa o app em dichava.app.',
    leg2:'Agora você me encontra também no dichava.app\nUm app de redução de danos, gratuito e sem julgamento. Baixa lá e me chama pra gente conversar.',
    leg3:'Cuidar da relação com o uso começa de onde você está, no seu tempo, sem exigir que você pare de tudo de uma vez. Foi por isso que entrei pra Rede dichava. O app é gratuito e você me encontra por lá: dichava.app.',
    reels1:'Ideia: conte em 20 a 30 segundos por que você indica o dichava aos seus pacientes. Fale simples, como faria no consultório. Sugestão de fala: "Muita gente acha que redução de danos é só parar. Eu indico o dichava porque ele acompanha a pessoa no dia a dia, sem julgamento, e é gratuito." Mostre a tela do app no fim e chame pra baixar.',
    reels2:'Ideia: mostre rápido o que tem no app. Abra o diário de uso, o modo de apoio pros momentos difíceis e o conteúdo. Diga em uma frase pra que serve cada parte. Feche com "baixa em dichava.app e me chama se quiser conversar".',
    reels3:'Ideia: escolha um mito comum sobre uso de substâncias, explique em uma frase por que ele não se sustenta e conecte com a ideia de cuidar sem cobrança. No fim, indique o app e o seu contato.'
  };
  const bloco=(titulo,chave,texto,dica)=>`
    <div class="card" style="padding:16px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
        <b style="font-size:15.5px">${titulo}</b><span style="flex:1"></span>
        <button class="btn sm ghost cp" onclick="copiarModelo('${chave}')">Copiar</button>
      </div>
      <div style="white-space:pre-wrap;font-size:15px;color:var(--txs);line-height:1.55;background:var(--cin);border-radius:10px;padding:11px 13px">${esc(texto)}</div>
      ${dica?`<div style="font-size:14px;color:var(--txm);margin-top:6px">${dica}</div>`:''}
    </div>`;
  return `
    <div class="card" style="padding:16px;margin-bottom:14px;background:var(--vf)">
      <p style="font-size:15px;color:var(--txs);line-height:1.55;margin:0">Textos prontos pra você convidar seus pacientes e falar do app nas redes. Toque em copiar, ajuste com as suas palavras e compartilhe. O que soa como você funciona melhor que texto pronto.</p>
    </div>
    <div class="sec-title" style="margin-top:0">Convidar pacientes</div>
    ${bloco('Mensagem pra mandar no WhatsApp','paciente',_DIVUL.paciente)}
    ${bloco('Link de agendamento','agendamento',_DIVUL.agendamento,'Esse link abre a sua página de horários.')}
    <div class="sec-title">Postar nas redes</div>
    ${bloco('Legenda de apresentação','leg1',_DIVUL.leg1)}
    ${bloco('Legenda curta pros stories','leg2',_DIVUL.leg2)}
    ${bloco('Legenda com um toque educativo','leg3',_DIVUL.leg3)}
    <div class="sec-title">Ideias de Reels e vídeo</div>
    ${bloco('Por que eu indico o dichava','reels1',_DIVUL.reels1)}
    ${bloco('O que tem dentro do app','reels2',_DIVUL.reels2)}
    ${bloco('Mito e realidade sobre uso','reels3',_DIVUL.reels3)}`;
}
function copiarModelo(k){ const t=_DIVUL[k]; if(!t){ toast('Nada pra copiar',1); return; } try{ navigator.clipboard.writeText(t); toast('Copiado'); }catch(e){ toast('Copie o texto manualmente',1); } }

/* ============================================================
   REDE dichava · Biblioteca + Cursos (conteúdo embutido, MVP)
   Conteúdo inicial e fácil de trocar. Visível a quem está no
   painel (o gate já barra profissionais expirados).
   ============================================================ */
let _redeTab='biblioteca';
let _redeView='home';
let _guiaTool=null;
const CURSOS_ATIVOS=false; /* cursos ainda não ativos: escondidos do menu da Rede */
let _cursoAtual=null, _aulaAtual=null;

// ----- BIBLIOTECA: estante de sugestões de leitura (livros reais, por tema) -----
// Só indicações (título/autor/editora/sobre). Sem conteúdo dos livros e sem a
// imagem original da capa, pra respeitar direitos autorais. Capas estilizadas.
const ESTANTE=[
  {tema:"Fundamentos da Redução de Danos", cor:"#2FA35F", livros:[
    {t:"Redução de Danos", a:"G. Alan Marlatt", ed:"Artmed", d:"O livro que sistematiza a redução de danos como abordagem clínica. Bom pra responder como aplicar RD na prática, com estratégias concretas pra lidar com comportamentos de alto risco."},
    {t:"Na Fissura", a:"Johann Hari", ed:"Companhia das Letras", d:"Uma reportagem envolvente que refaz a história da guerra às drogas e mostra por que a conexão importa mais que a punição. Ótimo pra entender de onde vem o proibicionismo e o que funciona melhor."},
    {t:"Avessos do Prazer", a:"Gilberta Acselrad (org.)", ed:"Editora Fiocruz", d:"Coletânea brasileira que cruza drogas, aids e direitos humanos. Ajuda a pensar redução de danos como política pública e questão de cidadania."},
    {t:"Drug, Set, and Setting", a:"Norman Zinberg", lang:"em inglês", d:"O clássico que mostra que o efeito de uma droga depende da substância, da pessoa e do contexto. Base teórica pra entender por que o mesmo uso gera experiências diferentes."},
    {t:"Undoing Drugs", a:"Maia Szalavitz", lang:"em inglês", d:"Conta a história do movimento de redução de danos pelo mundo. Bom pra entender como essas ideias nasceram e se espalharam."},
    {t:"Toxicomanias: incidências clínicas e socioantropológicas", a:"Antônio Nery Filho (org.)", ed:"EDUFBA / CETAD", d:"Coletânea da escola baiana que junta clínica e ciências sociais. Boa porta de entrada pra literatura brasileira sobre o tema."},
    {t:"Drogas e Cultura: novas perspectivas", a:"Labate, Goulart, Fiore, MacRae e Carneiro (orgs.)", ed:"EDUFBA", d:"Reúne pesquisadores brasileiros mostrando que o uso de drogas é também fenômeno cultural, não só médico ou criminal."},
    {t:"Drogas e Drogadição no Brasil", a:"Richard Bucher", ed:"Artes Médicas", d:"Referência brasileira que ajuda a entender como o país construiu seu olhar sobre drogas e prevenção."},
    {t:"Drogas para Adultos", a:"Carl Hart", ed:"Zahar", d:"O neurocientista defende que a maioria dos adultos usa drogas de forma responsável e questiona o pânico. Provocador e baseado em ciência."},
    {t:"No Reino dos Fantasmas Famintos", a:"Gabor Maté", d:"Do trabalho com dependentes graves, Maté liga o vício ao trauma e à dor. Ajuda a olhar a pessoa por trás do uso com mais compaixão."},
  ]},
  {tema:"Política de Drogas, Proibicionismo e Justiça", cor:"#C0392B", livros:[
    {t:"Drogas: a história do proibicionismo", a:"Henrique Carneiro", ed:"Autonomia Literária", d:"O historiador brasileiro conta como certas substâncias viraram crime. Essencial pra entender que a ilegalidade é uma construção histórica, não algo natural."},
    {t:"Um Preço Muito Alto", a:"Carl Hart", ed:"Zahar", d:"Autobiografia e ciência juntas: o autor mostra como pobreza e racismo, não a droga em si, explicam boa parte dos danos. Forte pra desmontar mitos."},
    {t:"A Política Criminal de Drogas no Brasil", a:"Salo de Carvalho", ed:"Saraiva", d:"Análise jurídica de como a lei de drogas funciona no Brasil e a quem ela pune. Referência pra quem quer entender o lado legal."},
    {t:"Proibições, riscos, danos e enganos: as drogas tornadas ilícitas", a:"Maria Lúcia Karam", ed:"Lumen Juris", d:"A jurista defende que a proibição causa mais dano que a própria droga. Argumento afiado sobre liberdade e direitos."},
    {t:"Narcotráfico: uma guerra na guerra", a:"Thiago Rodrigues", ed:"Desatino", d:"Analisa a guerra às drogas como guerra política e econômica. Ajuda a enxergar os interesses por trás do combate."},
    {t:"A Nova Segregação: racismo e encarceramento em massa", a:"Michelle Alexander", ed:"Boitempo", d:"Mostra como a guerra às drogas nos EUA virou uma forma de encarceramento em massa da população negra. Os paralelos com o Brasil são fortes."},
    {t:"Historia general de las drogas", a:"Antonio Escohotado", lang:"em espanhol", d:"Panorama enciclopédico do uso de substâncias na história humana. Denso, mas revelador de como sempre convivemos com drogas."},
    {t:"Acionistas do Nada: quem são os traficantes de droga", a:"Orlando Zaccone", ed:"Revan", d:"Um delegado analisa quem realmente é preso como traficante no Brasil. Desmonta a imagem do grande traficante."},
    {t:"A Face Oculta da Droga", a:"Rosa del Olmo", ed:"Revan", d:"Clássico latino-americano sobre como o discurso do medo foi construído em torno das drogas."},
    {t:"Drugs Without the Hot Air", a:"David Nutt", lang:"em inglês", d:"O cientista britânico compara os danos reais de cada droga, sem alarmismo. Bom pra ter uma noção de risco baseada em evidência."},
  ]},
  {tema:"Clínica e Psicanálise das Toxicomanias", cor:"#7B54D3", livros:[
    {t:"A Droga: drogas e toxicômanos", a:"Claude Olievenstein", ed:"Brasiliense", d:"Do psiquiatra francês pioneiro no cuidado a toxicômanos. Ajuda a pensar o sujeito por trás do uso, para além do sintoma."},
    {t:"Destino do Toxicômano", a:"Claude Olievenstein", ed:"Almed", d:"Reflexão clínica sobre o percurso de quem se torna dependente. Sensível e humano."},
    {t:"A Clínica do Toxicômano: a falta da falta", a:"Claude Olievenstein (org.)", ed:"Artes Médicas", d:"Discute o manejo clínico da toxicomania a partir da ideia da falta. Pra quem quer aprofundar a escuta."},
    {t:"Drogas e Aids: estratégias de redução de danos", a:"Fábio Mesquita e Francisco Inácio Bastos (orgs.)", ed:"Hucitec", d:"Marco fundador da redução de danos no Brasil, nascido do enfrentamento à Aids. Mostra a origem prática do cuidado que a rede pratica hoje."},
    {t:"Alcoolismo, Delinquência, Toxicomania", a:"Charles Melman", ed:"Escuta", d:"Leitura psicanalítica de orientação lacaniana sobre as formas de gozo no uso. Denso, pra quem gosta de teoria."},
    {t:"A Droga do Toxicômano", a:"Jésus Santiago", ed:"Jorge Zahar", d:"Analisa a relação do sujeito com a droga na era da ciência. Referência psicanalítica brasileira."},
    {t:"O Prazer e o Mal: filosofia da droga", a:"Giulia Sissa", ed:"Civilização Brasileira", d:"Ensaio filosófico sobre o desejo e o prazer nas drogas. Amplia a conversa para além do olhar médico."},
    {t:"As Drogas na Contemporaneidade: perspectivas clínicas e culturais", a:"Antônio Nery Filho (org.)", ed:"EDUFBA", d:"Junta clínica e cultura pra pensar o uso hoje. Boa síntese da escola baiana."},
  ]},
  {tema:"Dependência, Cérebro e Ciência", cor:"#2f6fd3", livros:[
    {t:"The Biology of Desire", a:"Marc Lewis", lang:"em inglês", d:"O neurocientista, ele mesmo ex-dependente, argumenta que vício é aprendizado, não doença. Muda a forma de entender a recaída."},
    {t:"Unbroken Brain", a:"Maia Szalavitz", lang:"em inglês", d:"Defende o vício como um transtorno de desenvolvimento e aprendizagem. Bom pra questionar o modelo de doença."},
    {t:"Buzzed", a:"Cynthia Kuhn, Scott Swartzwelder e Wilkie Wilson", lang:"em inglês", d:"Guia direto e sem pânico sobre o que cada droga faz no corpo. Ótimo de consulta rápida."},
    {t:"Drogas Psicotrópicas: o que são e como agem", a:"E. A. Carlini e col. (CEBRID)", ed:"Unifesp", d:"Cartilha brasileira do CEBRID explicando de forma simples como cada substância age. Acessível até pra indicar a pacientes."},
    {t:"No Reino dos Espíritos Famintos: uma jornada pelo vício", a:"Gabor Maté", ed:"Vestígio", d:"Uma visão compassiva e informada pelo trauma sobre o uso e a dependência. Ajuda a enxergar a pessoa, não o rótulo."},
    {t:"Nas Tramas do Crack: etnografia da vida cotidiana em cenas de uso", a:"Taniele Rui", ed:"Terceiro Nome", d:"Etnografia das cenas de uso que humaniza quem usa crack e desmonta o pânico. Essencial pra atuar no território sem julgamento."},
    {t:"Memoirs of an Addicted Brain", a:"Marc Lewis", lang:"em inglês", d:"Memória do autor cruzada com neurociência. Mostra por dentro o que a droga faz no cérebro."},
    {t:"Never Enough", a:"Judith Grisel", lang:"em inglês", d:"A neurocientista e ex-usuária explica por que a tolerância sempre pede mais. Claro sobre o mecanismo do vício."},
  ]},
  {tema:"Abordagens Terapêuticas e Prevenção de Recaída", cor:"#0EA5A0", livros:[
    {t:"Entrevista Motivacional: ajudando as pessoas a mudar", a:"William Miller e Stephen Rollnick", ed:"Artmed", d:"O livro que fundou a entrevista motivacional. Pra aprender a ajudar a pessoa a encontrar os próprios motivos pra mudar."},
    {t:"Prevenção de Recaída", a:"G. Alan Marlatt e Dennis Donovan", ed:"Artmed", d:"Manual clássico sobre como prevenir e manejar recaídas. Cheio de estratégias aplicáveis no consultório."},
    {t:"Changing for Good", a:"Prochaska, Norcross e DiClemente", lang:"em inglês", d:"Apresenta os estágios da mudança. Útil pra entender em que ponto o paciente está e como acompanhar."},
    {t:"Cognitive Therapy of Substance Abuse", a:"Aaron Beck e col.", lang:"em inglês", d:"Base da terapia cognitiva aplicada ao uso de substâncias. Pra quem trabalha com TCC."},
    {t:"Mindfulness-Based Relapse Prevention", a:"Bowen, Chawla e Marlatt", lang:"em inglês", d:"Junta mindfulness e prevenção de recaída. Protocolo prático pra trabalhar a fissura."},
    {t:"Álcool e Redução de Danos: uma abordagem inovadora para países em transição", a:"Ministério da Saúde (org.)", ed:"Ministério da Saúde", d:"Manual prático de cuidado ao uso de álcool pela ótica da redução de danos. Direto pra clínica e pro trabalho comunitário."},
    {t:"Uso de Drogas e Prevenção: da desconstrução da postura proibicionista às ações redutoras de vulnerabilidade", a:"Marcelo Sodelli", ed:"Iglu", d:"Repensa a prevenção fora da lógica proibicionista, com foco em reduzir vulnerabilidades. Base pra desenhar cuidado no território."},
  ]},
  {tema:"Álcool", cor:"#C77D0E", livros:[
    {t:"O Tratamento do Alcoolismo", a:"Griffith Edwards", ed:"Artmed", d:"Referência clínica clássica sobre como cuidar de problemas com álcool. Prática e equilibrada."},
    {t:"The Natural History of Alcoholism", a:"George Vaillant", lang:"em inglês", d:"Estudo de décadas sobre o curso do alcoolismo ao longo da vida. Mostra que a trajetória não é linear."},
    {t:"The Disease Concept of Alcoholism", a:"E. M. Jellinek", lang:"em inglês", d:"O texto que consolidou a ideia de alcoolismo como doença. Importante pra entender e também debater esse modelo."},
    {t:"Drink? The New Science of Alcohol", a:"David Nutt", lang:"em inglês", d:"O cientista explica o que o álcool faz no corpo e como beber com menos risco. Baseado em evidência."},
    {t:"É Fácil Parar de Beber", a:"Allen Carr", ed:"Sextante", d:"Método popular pra repensar a relação com o álcool. Leitura leve, voltada ao público geral."},
    {t:"Drinking: A Love Story", a:"Caroline Knapp", lang:"em inglês", d:"Memória tocante sobre a relação de amor e destruição com a bebida. Humaniza a experiência."},
    {t:"The Recovering", a:"Leslie Jamison", lang:"em inglês", d:"Cruza memória pessoal, literatura e reflexão sobre dependência e recuperação. Denso e bonito."},
    {t:"Alcoólicos Anônimos (Livro Azul)", a:"Alcoólicos Anônimos", d:"O livro que fundou os AA. Útil pra conhecer a lógica dos grupos de ajuda mútua."},
  ]},
  {tema:"Cannabis, Ayahuasca e Plantas de Poder", cor:"#5a8f2f", livros:[
    {t:"Rodas de Fumo: o uso da maconha entre camadas médias urbanas", a:"Edward MacRae e Júlio Assis Simões", ed:"EDUFBA", d:"Pesquisa brasileira sobre como usuários de maconha se autorregulam. Mostra o uso controlado na prática, longe do estereótipo."},
    {t:"O Grande Livro da Cannabis", a:"Rowan Robinson", ed:"Jorge Zahar", d:"Panorama histórico, cultural e prático sobre a planta. Boa introdução geral."},
    {t:"Marijuana Reconsidered", a:"Lester Grinspoon", lang:"em inglês", d:"Clássico de Harvard que reavaliou os riscos da maconha nos anos 70. Um marco na desmistificação."},
    {t:"O Uso Ritual da Ayahuasca", a:"Beatriz Labate e Wladimyr Araújo (orgs.)", ed:"Mercado de Letras", d:"Coletânea acadêmica sobre a ayahuasca nas religiões brasileiras. Referência no tema."},
    {t:"Guiado pela Lua: xamanismo e uso ritual da ayahuasca no culto do Santo Daime", a:"Edward MacRae", ed:"Brasiliense", d:"Estudo do uso ritual da ayahuasca no Santo Daime. Mostra como o contexto controla o uso."},
    {t:"O Uso Ritual das Plantas de Poder", a:"Beatriz Labate e Sandra Goulart (orgs.)", ed:"Mercado de Letras", d:"Amplia a discussão para outras substâncias de uso ritual. Olhar antropológico."},
    {t:"A Botânica do Desejo", a:"Michael Pollan", ed:"Intrínseca", d:"Conta a história de plantas que mexem com o desejo humano, a cannabis entre elas. Leitura envolvente."},
  ]},
  {tema:"Psicodélicos: ciência, terapia e cultura", cor:"#6D3BD3", livros:[
    {t:"Como Mudar Sua Mente", a:"Michael Pollan", ed:"Intrínseca", d:"O renascimento científico dos psicodélicos, contado por dentro. Ótima porta de entrada ao tema."},
    {t:"As Portas da Percepção", a:"Aldous Huxley", ed:"Biblioteca Azul", d:"O ensaio clássico sobre a experiência com mescalina. Curto e influente."},
    {t:"LSD: Meu Filho Problemático", a:"Albert Hofmann", d:"O químico que descobriu o LSD conta a história da substância. Fascinante e pessoal."},
    {t:"DMT: A Molécula do Espírito", a:"Rick Strassman", d:"Relata a pesquisa clínica com DMT e as experiências extremas dos voluntários. Provocador."},
    {t:"O Alimento dos Deuses", a:"Terence McKenna", d:"Tese ousada sobre o papel das plantas psicoativas na evolução humana. Especulativo e instigante."},
    {t:"Reinos do Inconsciente Humano", a:"Stanislav Grof", d:"Mapeia estados de consciência a partir da pesquisa com LSD. Base da psicologia transpessoal."},
    {t:"The Psychedelic Explorer's Guide", a:"James Fadiman", lang:"em inglês", d:"Guia prático e cuidadoso sobre uso de psicodélicos, inclusive microdosagem."},
    {t:"The Psychedelic Experience", a:"Leary, Metzner e Alpert", lang:"em inglês", d:"Manual histórico dos anos 60, inspirado no Livro Tibetano dos Mortos."},
    {t:"The Psychedelic Renaissance", a:"Ben Sessa", lang:"em inglês", d:"Panorama do retorno dos psicodélicos à psiquiatria. Bom apanhado científico."},
  ]},
  {tema:"Saúde Mental e Reforma Psiquiátrica", cor:"#345b74", livros:[
    {t:"A Instituição Negada", a:"Franco Basaglia", ed:"Graal", d:"O texto que inspirou a reforma psiquiátrica. Denúncia do manicômio e defesa da liberdade."},
    {t:"Loucos pela Vida: a trajetória da reforma psiquiátrica no Brasil", a:"Paulo Amarante", ed:"Editora Fiocruz", d:"Conta a história da reforma psiquiátrica brasileira. Essencial pra entender a RAPS de hoje."},
    {t:"Saúde Mental e Atenção Psicossocial", a:"Paulo Amarante", ed:"Editora Fiocruz", d:"Introdução didática ao campo da saúde mental no SUS. Boa base pra quem está começando."},
    {t:"História da Loucura", a:"Michel Foucault", ed:"Perspectiva", d:"Como a sociedade passou a trancar a loucura. Clássico pra pensar exclusão e normalidade."},
    {t:"Manicômios, Prisões e Conventos", a:"Erving Goffman", ed:"Perspectiva", d:"Estudo clássico sobre as instituições totais e o que elas fazem com as pessoas."},
    {t:"Imagens do Inconsciente", a:"Nise da Silveira", d:"A psiquiatra brasileira mostra o cuidado pela arte, não pela contenção. Inspirador."},
    {t:"O Mito do Normal", a:"Gabor Maté", ed:"Sextante", d:"Liga o adoecimento ao trauma e a uma cultura que adoece. Amplo e humano."},
    {t:"O Corpo Guarda as Marcas", a:"Bessel van der Kolk", ed:"Sextante", d:"Referência sobre trauma e como ele fica registrado no corpo. Fundamental pra entender o sofrimento por trás do uso."},
    {t:"Holocausto Brasileiro", a:"Daniela Arbex", ed:"Intrínseca", d:"Reportagem sobre o maior hospício do Brasil e suas mortes. Duro e necessário."},
  ]},
  {tema:"Testemunhos, Ensaios e Literatura", cor:"#4a4a55", livros:[
    {t:"Confissões de um Comedor de Ópio", a:"Thomas De Quincey", ed:"L&PM", d:"O relato fundador da literatura sobre drogas, de 1821. Prazer e tormento em primeira pessoa."},
    {t:"Os Paraísos Artificiais", a:"Charles Baudelaire", ed:"L&PM", d:"O poeta reflete sobre haxixe e ópio. Beleza e crítica lado a lado."},
    {t:"Junky", a:"William S. Burroughs", ed:"Companhia das Letras", d:"Relato cru e direto da vida com a heroína, sem romantismo."},
    {t:"Almoço Nu", a:"William S. Burroughs", ed:"Companhia das Letras", d:"Romance experimental e delirante nascido do vício. Radical na forma."},
    {t:"Trainspotting", a:"Irvine Welsh", ed:"Rocco", d:"A juventude e a heroína na Escócia dos anos 80. Ácido, cômico e trágico."},
    {t:"On the Road: Pé na Estrada", a:"Jack Kerouac", ed:"L&PM", d:"O clássico beat da estrada, com álcool e substâncias como pano de fundo da busca."},
    {t:"Medo e Delírio em Las Vegas", a:"Hunter S. Thompson", d:"Viagem alucinada e satírica pelo sonho americano. Jornalismo gonzo em estado puro."},
    {t:"A Virgem dos Sicários", a:"Fernando Vallejo", ed:"Companhia das Letras", d:"Colômbia, violência e drogas num romance intenso. Cru e poético."},
    {t:"Estação Carandiru", a:"Drauzio Varella", ed:"Companhia das Letras", d:"O médico relata o cotidiano da prisão, onde drogas e sobrevivência se cruzam. Humano e direto."},
    {t:"Réquiem para um Sonho", a:"Hubert Selby Jr.", lang:"orig. em inglês", d:"Quatro vidas destruídas pela dependência, cada uma à sua maneira. Devastador."},
  ]},
];
// helper de referências (usado nas aulas dos cursos)
function refsHtml(refs){ if(!refs||!refs.length) return '';
  const li=refs.map(r=>{ const tag=r.tipo?`<span class="ref-tag">${esc(r.tipo)}</span>`:'';
    const txt=r.url?`<a href="${r.url}" target="_blank" rel="noopener">${esc(r.ref)} <i data-ic="caret-right-b"></i></a>`:esc(r.ref);
    return `<li>${tag}${txt}</li>`; }).join('');
  return `<div class="refs-box"><b>Referências e leitura</b><ul>${li}</ul></div>`;
}

// ----- CURSOS (feitos dentro do app, com progresso salvo no aparelho) -----
// Cada aula tem: apresentacao (fica sempre), roteiro em formato de video com
// slides (os subtitulos <h4> viram slides), video (null ate o .mp4 no Storage)
// e referencias (textos e livros).
const CURSOS=[
  {id:'c-rd', titulo:'Introdução à Redução de Danos na Prática Clínica', subtitulo:'O essencial pra acolher e acompanhar quem usa substâncias, no próprio tempo.', nivel:'Introdutório', duracao:'3 módulos · 9 aulas', cor:'#4CAF5A',
   sobre:'Uma formação enxuta e prática em redução de danos, pensada pra quem atende. São 9 aulas em vídeo, de 5 a 10 minutos cada, com apresentação, conteúdo com slides e referências. O foco é sair da teoria e chegar rápido no que fazer no consultório.',
   publico:'Psicólogas, psiquiatras, assistentes sociais, terapeutas, redutores de danos e demais profissionais que acompanham pessoas que usam álcool e outras drogas.',
   referencias:[
     {tipo:'organização', ref:'Centro de Convivência É de Lei.', url:'https://edelei.org'},
     {tipo:'organização', ref:'Atualização em RD (EPSJV/Fiocruz).', url:'https://www.epsjv.fiocruz.br'},
     {tipo:'organização', ref:'Plataforma Brasileira de Política de Drogas (PBPD).', url:'https://pbpd.org.br'}
   ],
   modulos:[
     {titulo:'Módulo 1 · Fundamentos essenciais', aulas:[
       {titulo:'O que é (e o que não é) redução de danos', dur:'7 min', video:null,
        apresentacao:'A base de tudo: o que a redução de danos realmente é, e os mitos que atrapalham.',
        roteiro:`<p>Oi, seja bem-vindo a esse curso. Vou começar pela pergunta mais importante de todas, porque é dela que sai tudo o que a gente vai ver: o que é, de verdade, redução de danos? E eu quero começar pelo que ela não é, porque é aí que mora a maior parte da confusão.</p>
          <h4>Três mitos que atrapalham</h4>
          <p>Primeiro mito: que redução de danos é ser contra a abstinência. Não é. A abstinência é uma das metas possíveis, e uma ótima meta pra muita gente. Ela só não é a única, nem a porta de entrada obrigatória.</p>
          <p>Segundo mito: que é passar a mão na cabeça ou incentivar o uso. Também não. Reduzir dano é justamente levar o risco a sério e agir sobre ele.</p>
          <p>Terceiro mito: que é coisa de quem desistiu do paciente. É o contrário. É continuar cuidando de quem os modelos tradicionais abandonaram, porque a pessoa não conseguiu parar.</p>
          <h4>Então o que é?</h4>
          <p>Redução de danos é uma abordagem de cuidado que parte de onde a pessoa está, sem exigir que ela pare de usar pra receber ajuda. O foco sai do consumo em si e vai pros danos ligados a ele, que dá pra reduzir mesmo quando o uso continua.</p>
          <ul>
            <li><b>Pragmatismo:</b> a gente trabalha com a realidade, não com o cenário ideal.</li>
            <li><b>Autonomia:</b> a pessoa continua dona das próprias escolhas.</li>
            <li><b>Baixa exigência:</b> o cuidado não depende de estar abstinente pra acontecer.</li>
          </ul>
          <h4>No consultório</h4>
          <p>Imagina alguém que bebe todo dia e chega dizendo que não quer parar. No modelo antigo, essa pessoa não teria o que fazer com você até decidir parar. Na redução de danos, você tem muito a oferecer: entender o padrão, reduzir risco, cuidar do sono, da comida, das relações. O cuidado começa hoje, não quando ela parar.</p>
          <p>Guarda essa ideia, porque ela é a espinha dorsal de todas as próximas aulas.</p>`,
        referencias:[
          {tipo:'livro', ref:'MARLATT, G. A. Redução de Danos. Porto Alegre: Artmed.'},
          {tipo:'organização', ref:'Centro de Convivência É de Lei.', url:'https://edelei.org'}
        ]},
       {titulo:'Por que a abstinência não é o ponto de partida', dur:'6 min', video:null,
        apresentacao:'Por que exigir abstinência primeiro afasta as pessoas, e o que colocar no lugar.',
        roteiro:`<p>Nesta aula eu quero atacar de frente a maior herança do modelo antigo: a ideia de que a pessoa precisa parar de usar pra merecer cuidado. Essa exigência parece rigor, mas na prática ela afasta.</p>
          <h4>O problema da exigência de abstinência</h4>
          <p>Quando você coloca a abstinência como condição de entrada, acontece uma coisa simples: quem não consegue parar, não volta. A pessoa some, e some justamente no momento em que mais precisava de alguém.</p>
          <p>E tem um efeito silencioso: a pessoa aprende a mentir. Ela diz que parou pra continuar sendo atendida, e aí você perde o dado mais importante, que é a verdade sobre o uso dela.</p>
          <h4>O que colocar no lugar</h4>
          <p>Em vez de exigir o fim do uso, a gente trabalha com a redução do dano. E isso abre um leque de metas que a pessoa realmente consegue perseguir.</p>
          <ul>
            <li>Espaçar o tempo entre um uso e outro.</li>
            <li>Reduzir a quantidade ou a frequência.</li>
            <li>Trocar por uma forma de uso menos arriscada.</li>
            <li>Não usar sozinho, não misturar, se hidratar, se alimentar.</li>
          </ul>
          <p>Cada uma dessas metas reduz dano de verdade, e nenhuma delas exige parar. Isso mantém a pessoa perto de você.</p>
          <h4>A abstinência continua na mesa</h4>
          <p>E fica claro: nada disso é contra parar de usar. Se a pessoa quer a abstinência, ótimo, você caminha com ela pra isso. A diferença é que agora a abstinência é um destino possível, escolhido por ela, e não o pedágio pra receber cuidado.</p>
          <h4>No consultório</h4>
          <p>Uma meta pequena e cumprida vale mais que uma meta gigante e abandonada. Quando a pessoa consegue passar de todo dia pra três dias na semana, isso é sucesso clínico, e é assim que você deve tratar. Comemore o passo, porque é ele que sustenta o próximo.</p>`,
        referencias:[
          {tipo:'livro', ref:'MARLATT, G. A. Redução de Danos. Porto Alegre: Artmed.'},
          {tipo:'livro', ref:'MILLER, W. R.; ROLLNICK, S. Entrevista Motivacional. Porto Alegre: Artmed.'}
        ]},
       {titulo:'O espectro do uso: do experimental à dependência', dur:'7 min', video:null,
        apresentacao:'Nem todo uso é doença: como localizar a pessoa no espectro sem rótulo que paralisa.',
        roteiro:`<p>Um dos erros mais comuns na clínica é tratar todo uso de substância como se fosse a mesma coisa, ou como se fosse sempre doença. Nesta aula a gente desfaz isso com uma ferramenta simples: o espectro do uso.</p>
          <h4>Do experimental à dependência</h4>
          <p>Pensa numa linha, com vários pontos ao longo dela.</p>
          <ul>
            <li><b>Uso experimental:</b> poucas vezes, por curiosidade.</li>
            <li><b>Uso recreativo ou funcional:</b> com algum controle, e às vezes até uma função na vida da pessoa.</li>
            <li><b>Uso problemático:</b> quando começa a trazer prejuízo concreto, no trabalho, na saúde, nas relações.</li>
            <li><b>Dependência:</b> quando o uso vira central e fica difícil de interromper mesmo com prejuízo.</li>
          </ul>
          <h4>A pessoa se move nos dois sentidos</h4>
          <p>E aqui está o ponto mais importante: isso não é uma escada de mão única rumo ao fundo do poço. A pessoa transita nesse espectro nos dois sentidos ao longo da vida. Alguém pode estar no uso problemático hoje e no uso funcional daqui a seis meses. O movimento é possível, e o seu trabalho é favorecer esse movimento.</p>
          <h4>Cuidado com o rótulo</h4>
          <p>Chamar todo mundo de dependente ou viciado não ajuda, e muitas vezes atrapalha. O rótulo pesado paralisa, faz a pessoa se ver como um caso perdido. Prefira descrever o padrão de uso, sem carimbar a identidade da pessoa.</p>
          <h4>No consultório</h4>
          <p>Uma boa pergunta de avaliação é: como esse uso está afetando a sua vida hoje? A resposta te diz muito mais sobre onde a pessoa está no espectro do que a substância em si ou a quantidade. Duas pessoas que usam a mesma coisa podem estar em pontos completamente diferentes.</p>`,
        referencias:[
          {tipo:'livro', ref:'MARLATT, G. A. Redução de Danos. Porto Alegre: Artmed.'},
          {tipo:'livro', ref:'BUCHER, R. Drogas e Drogadição no Brasil. Porto Alegre: Artes Médicas.'}
        ]}
     ]},
     {titulo:'Módulo 2 · A clínica na prática', aulas:[
       {titulo:'Acolhimento sem julgamento: a primeira conversa', dur:'8 min', video:null,
        apresentacao:'A primeira conversa decide se a pessoa volta: como construir segurança e verdade.',
        roteiro:`<p>A primeira conversa é a mais importante de todas, porque é ela que decide se vai ter uma segunda. E quem usa substâncias muitas vezes chega no seu consultório já encolhido, esperando sermão. Se você confirmar essa expectativa, perdeu. Se quebrar, ganhou a relação.</p>
          <h4>Comece pela pessoa, não pela substância</h4>
          <p>Antes de perguntar de droga, pergunte da vida. Como está o sono, o trabalho, as relações, o dia a dia. Isso não é enrolação, é o que mostra pra pessoa que ela é muito mais do que o uso dela.</p>
          <h4>Pergunte antes de aconselhar</h4>
          <p>Uma pergunta aberta abre a conversa. "Como o uso entra na sua vida hoje?" convida a pessoa a se estender. Já "você quer parar?" fecha, porque coloca a pessoa contra a parede logo de cara.</p>
          <h4>Cuidado com as palavras</h4>
          <p>Algumas palavras carregam culpa e afastam. Evite viciado, recaída e limpo. Elas parecem técnicas, mas soam como julgamento. Prefira falar em uso, em voltar a usar, em períodos sem usar. A linguagem que você escolhe já é parte do cuidado.</p>
          <ul>
            <li>Nomeie o que a pessoa já faz de cuidado, por menor que seja.</li>
            <li>Escute mais do que fala.</li>
            <li>Deixe claro que o objetivo é dela, não seu.</li>
          </ul>
          <h4>No consultório</h4>
          <p>Acolher não é concordar com tudo, nem abrir mão da sua leitura clínica. É criar um espaço seguro o bastante pra pessoa falar a verdade. E sem verdade não existe cuidado que funcione, porque você estaria tratando uma história inventada. Se a pessoa sair sentindo que foi ouvida sem ser julgada, ela volta. E é na volta que o trabalho acontece.</p>`,
        referencias:[
          {tipo:'livro', ref:'MILLER, W. R.; ROLLNICK, S. Entrevista Motivacional. Porto Alegre: Artmed.'},
          {tipo:'organização', ref:'Centro de Convivência É de Lei.', url:'https://edelei.org'}
        ]},
       {titulo:'Entrevista motivacional na lógica da RD', dur:'9 min', video:null,
        apresentacao:'Como ajudar a pessoa a encontrar os próprios motivos, sem empurrar os seus.',
        roteiro:`<p>Nesta aula a gente vê uma ferramenta que combina como luva com a redução de danos: a entrevista motivacional. A ideia central é linda de simples: a pessoa já tem, dentro dela, motivos pra mudar. Seu papel não é instalar motivação de fora, é ajudar a de dentro a aparecer.</p>
          <h4>A armadilha do convencimento</h4>
          <p>Quando a gente tenta convencer, empurrando argumentos, acontece um efeito curioso: a pessoa defende o outro lado. Quanto mais você diz "você tem que parar", mais ela encontra razões pra continuar. A briga trava a mudança.</p>
          <h4>Quatro movimentos que dá pra treinar</h4>
          <ul>
            <li><b>Perguntar aberto:</b> convide a pessoa a se estender, em vez de responder sim ou não.</li>
            <li><b>Afirmar:</b> reconheça forças, esforços e tentativas.</li>
            <li><b>Refletir:</b> devolva com as suas palavras o que você ouviu, pra pessoa se escutar.</li>
            <li><b>Resumir:</b> costure o que foi dito antes de seguir, mostrando que você acompanhou.</li>
          </ul>
          <h4>Trabalhe a ambivalência, não brigue com ela</h4>
          <p>Querer e não querer ao mesmo tempo é normal, é humano. A pessoa quer parar e quer continuar, tudo junto. Quando você para de brigar com essa ambivalência e ajuda a pessoa a explorar os dois lados, ela ganha espaço pra pensar. E é desse espaço que a decisão dela nasce, muito mais firme do que qualquer decisão que você tentasse impor.</p>
          <h4>No consultório</h4>
          <p>Preste atenção quando a própria pessoa começa a falar de mudança: "eu queria diminuir", "tô cansado disso". Isso é ouro. Em vez de atropelar com conselho, faça ela desenvolver: "me conta mais sobre isso". Você está regando o motivo que já era dela.</p>`,
        referencias:[
          {tipo:'livro', ref:'MILLER, W. R.; ROLLNICK, S. Entrevista Motivacional: ajudando as pessoas a mudar. Porto Alegre: Artmed.'}
        ]},
       {titulo:'Construindo metas possíveis com a pessoa', dur:'7 min', video:null,
        apresentacao:'Metas realistas, construídas com a pessoa, no ritmo dela e medidas de verdade.',
        roteiro:`<p>Depois que existe vínculo e a pessoa está pensando em mudar, chega a hora das metas. E aqui tem uma regra de ouro que evita quase todo fracasso: a meta é da pessoa, e precisa ser realista pra semana que vem, não pra um futuro ideal.</p>
          <h4>Parta do que a pessoa quer</h4>
          <p>A tentação é definir a meta que você acha certa. Resista. Uma meta que você impõe é uma meta que a pessoa abandona. Comece do que ela já quer mudar, mesmo que pareça pouco pra você.</p>
          <h4>Pequeno, concreto e mensurável</h4>
          <ul>
            <li>Quebre em passos pequenos e observáveis.</li>
            <li>Prefira "beber só no fim de semana" a "beber menos", porque dá pra saber se cumpriu.</li>
            <li>Combine como vocês vão medir. O diário do app ajuda muito aqui, porque tira a conversa do "eu acho" e traz o que de fato aconteceu.</li>
          </ul>
          <h4>Revisar sem drama</h4>
          <p>Se a meta não deu certo, não é fracasso, é informação. Talvez ela fosse grande demais, ou o momento não era esse. Ajustar faz parte, e ajustar sem julgamento ensina a pessoa que ela pode tentar de novo sem se sentir derrotada.</p>
          <h4>No consultório</h4>
          <p>Comemore os passos. Quando a pessoa sai de todo dia pra três vezes na semana, isso é uma vitória clínica de verdade, e merece ser reconhecida como tal. É esse reconhecimento que dá combustível pro próximo passo. Metas intermediárias não são consolação, são o caminho.</p>`,
        referencias:[
          {tipo:'livro', ref:'MARLATT, G. A. Redução de Danos. Porto Alegre: Artmed.'},
          {tipo:'livro', ref:'MILLER, W. R.; ROLLNICK, S. Entrevista Motivacional. Porto Alegre: Artmed.'}
        ]},
       {titulo:'Manejo de fissura e situações de risco', dur:'8 min', video:null,
        apresentacao:'O que fazer com a fissura, como preparar a pessoa pros gatilhos e falar de segurança.',
        roteiro:`<p>A fissura assusta a pessoa e às vezes assusta o profissional também. Mas ela tem uma característica que muda tudo quando a gente entende: ela passa. A vontade sobe, chega num pico e desce, geralmente em poucos minutos. Ensinar isso já é um cuidado enorme.</p>
          <h4>Surfar a onda</h4>
          <p>Uma imagem ajuda muito: a fissura é como uma onda. Ela cresce, quebra e baixa. Em vez de lutar contra a onda, o que cansa e assusta, a pessoa aprende a observar a vontade sem agir, esperando ela passar. Isso tem nome na literatura, surfar o impulso, e funciona.</p>
          <h4>Plano pros gatilhos</h4>
          <p>Fissura raramente vem do nada. Costuma ter gatilho: um lugar, uma companhia, um horário, uma emoção. Mapeie junto com a pessoa quais são os gatilhos dela e combinem, antes, o que fazer quando eles aparecem.</p>
          <ul>
            <li>Identificar as situações de maior risco.</li>
            <li>Ter uma ação combinada pra cada uma.</li>
            <li>Ter alguém pra chamar no momento difícil.</li>
          </ul>
          <h4>Fale de segurança sem medo</h4>
          <p>E aqui um ponto que muita gente evita: fale abertamente sobre segurança, inclusive sobre sinais de overdose e o que fazer. Isso não empurra a pessoa pro uso, pelo contrário. Informação sobre risco salva vida e mostra que você está do lado dela, no mundo real, não num mundo ideal onde o risco não existe.</p>
          <h4>No consultório</h4>
          <p>Combine um plano simples pra fissura antes que ela aconteça, quando a pessoa está calma. No meio da crise é tarde pra planejar. Um plano decidido com antecedência é o que a pessoa alcança quando a onda vem.</p>`,
        referencias:[
          {tipo:'livro', ref:'MARLATT, G. A. Redução de Danos. Porto Alegre: Artmed.'},
          {tipo:'organização', ref:'ABORDA: Associação Brasileira de Redutores(as) de Danos.'}
        ]}
     ]},
     {titulo:'Módulo 3 · Levando pro dia a dia', aulas:[
       {titulo:'Redução de danos com o apoio do dichava', dur:'6 min', video:null,
        apresentacao:'Como transformar tudo isso em prática entre as sessões, com o app.',
        roteiro:`<p>Até aqui a gente falou de princípios e de clínica. Nesta aula eu quero mostrar como isso vira prática concreta entre uma sessão e outra, com o apoio do dichava. Porque o cuidado não acontece só nos cinquenta minutos do consultório, ele acontece na vida.</p>
          <h4>O diário de uso</h4>
          <p>O diário é onde a pessoa registra o dia a dia. Isso muda a sua conversa, porque tira o acompanhamento do campo da memória e do "eu acho" e traz o que de fato aconteceu. Você chega na sessão com material real pra trabalhar junto.</p>
          <h4>Metas no ritmo da pessoa</h4>
          <p>Aquelas metas pequenas que vocês combinaram ficam visíveis e acompanhadas. A pessoa vê o próprio progresso, e ver o progresso é um dos maiores combustíveis pra continuar.</p>
          <h4>O modo de apoio</h4>
          <p>E tem o modo de apoio, pros momentos de fissura, justamente quando você não está por perto. É a ponte entre as sessões, uma mãozinha na hora difícil.</p>
          <h4>No consultório</h4>
          <p>Uma dica que faz diferença: apresente o app na sessão, com o aparelho na mão da pessoa, mostrando onde registrar e pra que serve cada parte. Funciona muito melhor do que só mandar o link e torcer. Quando a pessoa entende pra que serve, ela usa. E quando ela usa, vocês dois ganham material pra um cuidado mais concreto.</p>`,
        referencias:[
          {tipo:'organização', ref:'Centro de Convivência É de Lei: materiais de RD.', url:'https://edelei.org'}
        ]},
       {titulo:'Ética, sigilo e trabalho em rede', dur:'7 min', video:null,
        apresentacao:'Suas responsabilidades com os dados e por que você não cuida sozinho.',
        roteiro:`<p>Pra fechar o curso, dois assuntos que sustentam tudo o que a gente viu: cuidar bem dos dados da pessoa, e saber que você não precisa cuidar sozinho.</p>
          <h4>Sigilo e LGPD</h4>
          <p>No painel, você é o controlador dos dados dos seus pacientes. Isso vem com regras simples, mas sérias.</p>
          <ul>
            <li>Registre só o necessário, e trate tudo com o mesmo sigilo do prontuário de papel.</li>
            <li>Não compartilhe login, cada profissional tem o seu.</li>
            <li>Prontuário e financeiro são privados, visíveis só pra você.</li>
            <li>A pessoa pode pedir os dados dela ou a exclusão quando quiser, é um direito pela LGPD.</li>
          </ul>
          <h4>Você faz parte de uma rede</h4>
          <p>Redução de danos raramente é trabalho solitário. No Brasil existe uma rede pública de cuidado, a RAPS, com o CAPS AD, o Consultório na Rua e a Atenção Básica. Conhecer o que existe no território do seu paciente amplia muito o que você pode oferecer.</p>
          <h4>Encaminhar é ampliar, não descartar</h4>
          <p>Encaminhar bem não é passar o problema pra frente. É colocar mais gente pra cuidar daquela pessoa. Sempre que der, encaminhe com o vínculo aberto, deixando a porta do seu acompanhamento no lugar, pra pessoa sentir que ganhou apoio, não que foi dispensada.</p>
          <h4>No consultório</h4>
          <p>Tenha à mão os serviços do território onde seus pacientes moram. Um bom encaminhamento, na hora certa, é competência clínica, e mostra pra pessoa que ela está cercada de cuidado, não sozinha. É assim que a gente encerra: cuidando em rede, no tempo de cada um. Obrigado por chegar até aqui, e bom trabalho.</p>`,
        referencias:[
          {tipo:'lei', ref:'BRASIL. Lei nº 13.709/2018 (LGPD).'},
          {tipo:'documento', ref:'BRASIL. Portaria GM/MS nº 3.088/2011 (RAPS).'},
          {tipo:'documento', ref:'Ministério da Saúde. Saúde mental no SUS.', url:'https://bvsms.saude.gov.br'}
        ]}
     ]}
   ]},
  {id:'c-app', titulo:'Dominando o dichava na sua prática', subtitulo:'Um tour prático pelo painel profissional e pelo app do paciente.', nivel:'Prático', duracao:'2 módulos · 7 aulas', cor:'#3E7BF0',
   sobre:'Um guia prático pra tirar o máximo do dichava: como usar o painel profissional, o que o paciente vê no app, como recomendar pra quem você atende e como receber os relatórios que a pessoa compartilha com você. São aulas curtas, direto ao ponto.',
   publico:'Qualquer profissional que usa ou vai usar o dichava no dia a dia.',
   modulos:[
     {titulo:'Módulo 1 · O painel profissional', ebook:{titulo:'Manual do painel profissional', url:'/cursos/ebooks/manual-painel.html'}, aulas:[
       {titulo:'Primeiros passos: perfil, diretório e horário', dur:'6 min', video:null,
        apresentacao:'O básico pra começar: montar seu perfil, aparecer no diretório e definir seu horário.',
        roteiro:`<p>Vamos começar do começo: o que fazer nos primeiros minutos dentro do painel pra já sair na frente. São três coisas.</p>
          <h4>1. Monte seu perfil</h4>
          <p>Vá em Meu perfil e preencha tipo de profissional, bio, especialidades, modalidade, cidade, foto e capa. É assim que os pacientes te veem. Capriche na bio, ela é a sua vitrine. Depois de salvar, o perfil passa por uma aprovação rápida da nossa equipe antes de ir pro ar.</p>
          <h4>2. Apareça no diretório</h4>
          <p>Assim que aprovado, e com um plano ativo, seu perfil entra no diretório do app, onde os pacientes procuram profissionais. Se quiser, dá pra ocultar e voltar a mostrar a qualquer momento, sem perder nada.</p>
          <h4>3. Defina seu horário de atendimento</h4>
          <p>Em Configurações, no card Horário de atendimento, escolha os dias e as horas que você atende. Isso vira um texto no seu perfil, tipo Segunda a sexta, das 8h às 18h. É só informativo e está disponível em todos os planos.</p>
          <h4>Na prática</h4>
          <p>Perfil completo, com foto e bio bem escrita, recebe muito mais contato do que perfil pela metade. Reserve dez minutos pra deixar o seu redondo logo no primeiro dia.</p>`},
       {titulo:'Agenda e agendamento online', dur:'7 min', video:null,
        apresentacao:'Como usar a agenda e deixar o paciente marcar sozinho pelos seus horários.',
        roteiro:`<p>A agenda é o coração do painel. Nesta aula, como usar no dia a dia e como abrir o agendamento online.</p>
          <h4>Sua agenda</h4>
          <p>Em Agenda você marca consultas por horário, vê o dia inteiro e navega entre as datas. O que está marcado pra hoje aparece automaticamente na Visão geral, então você bate o olho e já sabe o dia.</p>
          <h4>Agendamento online</h4>
          <p>Nos planos Profissional e Clínica, você abre horários e o paciente marca sozinho, pelo seu link, sem aquele vai e vem no WhatsApp. Em Configurações, na Disponibilidade para agendamento online, você digita os horários exatos que quer abrir por dia.</p>
          <h4>Confirmar e lembrar</h4>
          <p>Quando alguém solicita um horário, aparece um aviso na Agenda e em Mensagens. Você confirma ou recusa com um toque. E o paciente recebe um lembrete automático um dia antes, o que reduz falta.</p>
          <h4>Na prática</h4>
          <p>Abra só os horários que você realmente quer preencher. Os que já têm consulta somem sozinhos da lista do paciente, então não tem risco de marcação dupla.</p>`},
       {titulo:'Prontuário, documentos e caixa', dur:'7 min', video:null,
        apresentacao:'Registrar a evolução, emitir documentos e organizar o financeiro.',
        roteiro:`<p>Três ferramentas que profissionalizam a sua rotina: prontuário, documentos e caixa.</p>
          <h4>Prontuário</h4>
          <p>Em Prontuários você registra a evolução de cada paciente. Nos planos com IA, um assistente ajuda a organizar a evolução pra você, poupando tempo de digitação. Tudo é privado, visível só pra você.</p>
          <h4>Documentos</h4>
          <p>Dá pra emitir recibos, declarações, atestados e pareceres com modelos prontos. E a sua assinatura digital, que você desenha ou envia uma vez em Configurações, entra automaticamente nos documentos.</p>
          <h4>Caixa</h4>
          <p>No Caixa você lança entradas e saídas e acompanha o financeiro. Quem tem relatórios vê faturamento, ticket médio e comparecimento, pra entender o próprio negócio.</p>
          <h4>Na prática</h4>
          <p>Registre a evolução logo depois da sessão, enquanto está fresco. Dois minutos ali economizam muito na hora de retomar o caso semanas depois.</p>`},
       {titulo:'Mensagens: conversas com pacientes', dur:'5 min', video:null,
        apresentacao:'Como funcionam os contatos que chegam pelo app e como responder.',
        roteiro:`<p>Quando um paciente te encontra no diretório e quer falar com você, isso chega em Mensagens. Nesta aula, como funciona.</p>
          <h4>De onde vem a conversa</h4>
          <p>No app do paciente, ao ver o seu perfil, a pessoa toca em Conversar. Isso abre uma conversa com você, e chega uma primeira mensagem de contato. Você responde direto pelo painel.</p>
          <h4>Solicitações de horário</h4>
          <p>Se você usa o agendamento online, os pedidos de horário também aparecem aqui, junto com um aviso. É o mesmo lugar pra combinar tudo.</p>
          <h4>Na prática</h4>
          <p>Responda rápido, mesmo que seja só pra dizer que retorna em breve. No primeiro contato, a agilidade conta muito pra pessoa decidir seguir com você. Um oi acolhedor no mesmo dia faz diferença.</p>`}
     ]},
     {titulo:'Módulo 2 · O app do paciente e o cuidado compartilhado', ebook:{titulo:'Guia de indicação ao paciente', url:'/cursos/ebooks/guia-indicacao.html'}, aulas:[
       {titulo:'O que o paciente vê: diário, metas e modo de apoio', dur:'6 min', video:null,
        apresentacao:'Conheça o app do paciente pra saber o que a pessoa tem em mãos.',
        roteiro:`<p>Pra recomendar bem o dichava, você precisa conhecer o que o paciente vê do outro lado. É um app gratuito, na lógica da redução de danos. Vou te dar o tour.</p>
          <h4>Diário e registros</h4>
          <p>A pessoa registra o dia a dia: uso, humor, contexto, gatilhos. Com o tempo, isso vira um histórico e gera insights sobre o próprio padrão, tipo em que horários ou situações o uso acontece mais.</p>
          <h4>Metas no próprio ritmo</h4>
          <p>O paciente define metas na lógica da redução de danos, sem exigência de abstinência. Pode ser espaçar o uso, reduzir, criar uma atividade alternativa. Ele acompanha o progresso e comemora as conquistas.</p>
          <h4>Modo de apoio</h4>
          <p>Pros momentos difíceis, de fissura ou impulso, tem um modo de apoio, com recursos pra atravessar a hora complicada. É a mãozinha entre as sessões.</p>
          <h4>Na prática</h4>
          <p>Conhecer o app te ajuda a integrar ele ao seu trabalho. Quando o paciente registra durante a semana, você chega na sessão com material real pra conversar, em vez de depender só da memória dele.</p>`},
       {titulo:'Como recomendar o dichava pro seu paciente', dur:'6 min', video:null,
        apresentacao:'O jeito certo de apresentar o app numa sessão, com material pronto.',
        roteiro:`<p>Recomendar bem faz toda a diferença entre o paciente só baixar, ou baixar e usar. Nesta aula, como apresentar o dichava.</p>
          <h4>Apresente na sessão</h4>
          <p>O melhor jeito é mostrar na hora, com o aparelho na mão da pessoa. Abra o diário, mostre o modo de apoio, aponte pra que serve cada parte. Explique que é gratuito, sem julgamento, e que ela não precisa parar de usar pra usar o app.</p>
          <h4>Use os materiais prontos</h4>
          <p>Na aba Divulgação do seu painel, tem textos prontos pra mandar por mensagem depois da sessão, além do seu link de agendamento. Copia, ajusta com as suas palavras e envia.</p>
          <h4>Conecte com o acompanhamento</h4>
          <p>Combine com a pessoa como vocês vão usar. Por exemplo, ela registra o uso durante a semana e vocês olham juntos na próxima sessão. Quando o app tem função clara no tratamento, o paciente usa de verdade.</p>
          <h4>Na prática</h4>
          <p>Uma frase simples funciona: eu uso esse app com meus pacientes pra acompanhar entre as sessões, é gratuito, quer que eu te mostre agora? Direto, sem pressão.</p>`},
       {titulo:'Relatórios: o paciente exporta e compartilha com você', dur:'6 min', video:null,
        apresentacao:'Como o paciente gera um relatório em PDF e leva pra você.',
        roteiro:`<p>Um dos recursos mais úteis pro seu acompanhamento: o paciente pode transformar o que registrou num relatório e compartilhar com você. Nesta aula, como isso funciona.</p>
          <h4>O relatório em PDF</h4>
          <p>Na tela de Relatórios do app, o paciente vê o resumo do período: registros, humor, metas e conquistas. Com um toque em Exportar em PDF, ele gera um documento pra guardar ou levar pra você.</p>
          <h4>Compartilhar com o terapeuta</h4>
          <p>O próprio app sugere isso: o relatório é ótimo pra compartilhar com o terapeuta ou médico. A pessoa pode te mandar o PDF antes da sessão, e você chega já sabendo como foi a semana dela.</p>
          <h4>Exportar os dados</h4>
          <p>Além do relatório, nas configurações o paciente pode exportar todo o histórico em texto e fazer backup. Os dados dele ficam no aparelho dele, sob o controle dele, o que reforça a confiança.</p>
          <h4>Na prática</h4>
          <p>Combine pra ele te enviar o relatório um dia antes da consulta. Você ganha um retrato real da semana, e a sessão rende muito mais, focada no que de fato aconteceu.</p>`}
     ]}
   ]},
  {id:'c-redes', titulo:'Atuação psi antiproibicionista nas redes sociais', subtitulo:'Levar a redução de danos pras redes com ética, voz própria e constância.', nivel:'Intermediário', duracao:'3 módulos · 9 aulas', cor:'#8E5BF0',
   sobre:'Uma formação prática pra profissionais de saúde que querem comunicar redução de danos nas redes sociais com responsabilidade, tratando a comunicação como extensão do cuidado, não como marketing. São 9 aulas divididas em ética, voz e criação de conteúdo, cada módulo com um ebook de apoio. Usamos a página Dichavando como estudo de caso.',
   publico:'Psicólogas, psiquiatras e demais profissionais de saúde que atuam ou querem atuar nas redes falando de álcool e outras drogas na perspectiva da redução de danos.',
   referencias:[
     {tipo:'organização', ref:'Conselho Federal de Psicologia (Código de Ética e resoluções).', url:'https://site.cfp.org.br'},
     {tipo:'organização', ref:'Centro de Convivência É de Lei.', url:'https://edelei.org'},
     {tipo:'organização', ref:'Plataforma Brasileira de Política de Drogas (PBPD).', url:'https://pbpd.org.br'}
   ],
   modulos:[
     {titulo:'Módulo 1 · Ética e responsabilidade', ebook:{titulo:'Ética do psi nas redes sociais', url:'/cursos/ebooks/etica-psi-redes.html'}, aulas:[
       {titulo:'A rede não é o consultório', dur:'7 min', video:null,
        apresentacao:'A fronteira que evita quase todo problema: informar em público sem atender ninguém por ali.',
        roteiro:`<p>Vou começar por uma distinção que evita quase todo problema: perfil não é consultório. Nas redes você educa, informa e aproxima. Você não avalia, não diagnostica e não conduz o caso de ninguém em público. Guardar essa fronteira protege você e protege a pessoa.</p>
          <h4>O sigilo não tem exceção</h4>
          <p>Não existe caso interessante o bastante pra virar post. Mesmo sem nome, mesmo disfarçado, se alguém puder se reconhecer, está fora. Cidade, profissão, um episódio marcante: detalhes pequenos remontam a identidade com facilidade.</p>
          <h4>Comentário e DM não são atendimento</h4>
          <p>Quando alguém desabafa pedindo conduta, o cuidado é acolher e encaminhar, nunca orientar clinicamente por ali. Tenha uma resposta pronta: validar a procura, dizer que cada caso precisa de avaliação, e mostrar como buscar atendimento.</p>
          <h4>Na prática</h4>
          <p>Deixe claro no perfil e nos destaques que ali é conteúdo, e que atendimento acontece em outro lugar. Isso alinha a expectativa de quem chega e te poupa de situações difíceis.</p>`,
        referencias:[
          {tipo:'documento', ref:'Código de Ética Profissional do Psicólogo (CFP).', url:'https://site.cfp.org.br'}
        ]},
       {titulo:'O que o seu conselho espera de você', dur:'7 min', video:null,
        apresentacao:'Publicidade em saúde na prática: identificação, sem promessa de cura, sem sensacionalismo.',
        roteiro:`<p>Cada categoria tem regras de publicidade e de conduta, mas os princípios se repetem. Conhecer isso te dá liberdade pra criar sem medo, porque você sabe onde ficam as linhas.</p>
          <h4>Os pontos que quase todo conselho cobra</h4>
          <p>Identifique-se com transparência, nome e registro visíveis. Você responde pelo que publica. Não prometa resultado nem cura: no nosso campo, além de vedado, é falso. Nada de sensacionalismo, de antes e depois, de explorar o desespero pra vender.</p>
          <h4>O paciente não é conteúdo</h4>
          <p>Depoimento, print de conversa, foto de sessão: fora, salvo regras muito específicas e consentimento formal, o que raramente compensa o risco. A relação de cuidado é assimétrica, e o sim do paciente pode não ser tão livre quanto parece.</p>
          <h4>Na prática</h4>
          <p>Antes de publicar, pergunte: se um colega do meu conselho lesse isso, eu ficaria tranquilo? Na dúvida sobre uma regra específica, pergunte ao seu conselho regional antes, não depois.</p>`,
        referencias:[
          {tipo:'documento', ref:'Resoluções do CFP sobre publicidade e sobre atendimento por tecnologias.', url:'https://site.cfp.org.br'},
          {tipo:'documento', ref:'Código de Ética Médica e normas de publicidade (CFM), para a medicina.', url:'https://portal.cfm.org.br'}
        ]},
       {titulo:'Falar de drogas sem apologia nem moralismo', dur:'8 min', video:null,
        apresentacao:'O fio da navalha do conteúdo antiproibicionista: informar reduzindo risco, sem incentivar nem aterrorizar.',
        roteiro:`<p>Esse é o maior medo de quem começa, e também onde mora o conteúdo mais potente. A boa notícia: existe um caminho ético claro no meio dos dois extremos.</p>
          <h4>Os dois extremos que a gente evita</h4>
          <p>De um lado, glamourizar o uso, ensinar a usar melhor como quem dá dica de consumo, tratar substância como identidade. Do outro, o terror, a foto chocante, a moral do isso destrói vidas. Nenhum dos dois cuida.</p>
          <h4>O que colocar no lugar</h4>
          <p>Informação honesta que reduz risco: contexto, sinais de alerta, o que fazer numa emergência, e sempre a autonomia da pessoa. O foco é o cuidado, não o consumo. Três âncoras seguram o conteúdo: público adulto e responsabilidade, base em evidência, e acolhimento com limite.</p>
          <h4>Na prática</h4>
          <p>Sinalize 18+ quando fizer sentido, deixe explícito que a informação serve pra reduzir dano e nunca pra incentivar, e apoie toda afirmação sobre risco ou efeito numa fonte que você sustentaria numa banca.</p>`,
        referencias:[
          {tipo:'livro', ref:'MARLATT, G. A. Redução de Danos. Porto Alegre: Artmed.'},
          {tipo:'organização', ref:'Centro de Convivência É de Lei.', url:'https://edelei.org'}
        ]}
     ]},
     {titulo:'Módulo 2 · Voz, público e linguagem', ebook:{titulo:'Do consultório pra tela: sua voz e seu público', url:'/cursos/ebooks/voz-e-publico.html'}, aulas:[
       {titulo:'Pra quem você fala e a dor que resolve', dur:'7 min', video:null,
        apresentacao:'Escolher um público e falar da dor da pessoa, não da sua especialidade.',
        roteiro:`<p>Falar pra todo mundo é o caminho mais rápido pra não falar com ninguém. Escolher um público não exclui os outros, ele organiza o seu recado e define seu tom.</p>
          <h4>Três públicos no campo da redução de danos</h4>
          <p>Quem usa e quer se cuidar, no próprio tempo. Familiares, muitas vezes desesperados e cheios de culpa. E outros profissionais, que querem se formar e trocar. Fale com os três, mas escolha um principal.</p>
          <h4>Da especialidade pra dor</h4>
          <p>Ninguém segue especialista em dependência química. Gente segue quem parece entender o que ela sente. Saia da técnica e vá pra dor: liste as cinco frases que você mais ouve de quem chega, elas são o seu melhor roteiro, porque são a dor dita nas palavras de quem sente.</p>
          <h4>Na prática</h4>
          <p>Imagine uma pessoa real do seu público, o que ela sente ao abrir o celular às 23h. Se você consegue vê-la, seu conteúdo vai falar com ela.</p>`,
        referencias:[
          {tipo:'livro', ref:'MILLER, W. R.; ROLLNICK, S. Entrevista Motivacional. Porto Alegre: Artmed.'}
        ]},
       {titulo:'Linguagem que aproxima', dur:'6 min', video:null,
        apresentacao:'Traduzir o clínico sem empobrecer e sem infantilizar.',
        roteiro:`<p>Traduzir não é rebaixar, é respeitar. O jargão cria distância e muitas vezes esconde insegurança. A linguagem boa é simples sem ser rasa, calorosa sem ser boba.</p>
          <h4>Princípios que resolvem a maior parte</h4>
          <p>Uma ideia por vez, se a frase tem três vírgulas e um outrossim, quebre. Use a palavra da pessoa, não a do manual: fissura comunica mais que craving pra maioria. E não infantilize: seu público é adulto e inteligente, só não é da área.</p>
          <h4>Concreto ganha do abstrato</h4>
          <p>Cuidar de si é vago. Beber água entre uma dose e outra é uma imagem que a pessoa executa. Sempre que puder, troque o conceito por uma cena.</p>
          <h4>Na prática</h4>
          <p>Depois de escrever, leia em voz alta. Se soar como você conversando, chegou lá. Se soar como artigo, corte pela metade e tente de novo.</p>`,
        referencias:[
          {tipo:'ebook', ref:'Ebook do módulo: Do consultório pra tela (Rede dichava).'}
        ]},
       {titulo:'O caso Dichavando', dur:'8 min', video:null,
        apresentacao:'Como uma página de redução de danos construiu voz e confiança, e o que dá pra aprender disso.',
        roteiro:`<p>O Dichavando nasceu de uma inquietação simples: falar de drogas com informação e sem moralismo, num país onde quase tudo sobre o tema é medo ou proibição. Vale olhar o que ele fez de propósito, pra aprender método, não só copiar.</p>
          <h4>O que sustentou a voz</h4>
          <p>Um posicionamento claro e repetido: redução de danos, autonomia, informação sem julgamento. Honestidade sobre risco, nem terror nem apologia. E um tom de quem está do lado, não acima, sem sermão. A pessoa que usa se sentia vista, não corrigida.</p>
          <h4>Constância vira comunidade</h4>
          <p>Não foi um viral, foi presença. Aparecer com regularidade e coerência é o que transforma seguidor em comunidade. E o conteúdo não terminou no post: virou porta de entrada pra algo maior, o próprio dichava.app.</p>
          <h4>A lição transferível</h4>
          <p>Voz forte não é ser polêmico nem estar sempre certo. É ter um ponto de vista claro, tratar o público como adulto e aparecer com constância dizendo a mesma coisa de formas novas. Autoridade se constrói na repetição coerente.</p>`,
        referencias:[
          {tipo:'perfil', ref:'@dichavando no Instagram, referência de comunicação de redução de danos.'}
        ]}
     ]},
     {titulo:'Módulo 3 · Criar e sustentar', ebook:{titulo:'Criar e sustentar conteúdo', url:'/cursos/ebooks/criar-e-sustentar.html'}, aulas:[
       {titulo:'Anatomia do post e design que comunica', dur:'8 min', video:null,
        apresentacao:'A estrutura de quatro tempos de um bom post, e o design que faz a mensagem entrar sem esforço.',
        roteiro:`<p>Ter o que dizer é metade. A outra metade é dizer de um jeito que se entende. Quase todo conteúdo que funciona segue uma estrutura de quatro tempos.</p>
          <h4>Gancho, contexto, cuidado, chamada</h4>
          <p>O gancho tem uma função só: fazer parar. O contexto mostra que você entende a situação. O cuidado é o miolo, o que reduz dano de verdade. E a chamada diz o que fazer com aquilo, uma só, clara. Se a primeira linha some no ver mais, trate-a como manchete.</p>
          <h4>Design é legibilidade, não enfeite</h4>
          <p>Uma ideia principal por tela, respiro em volta, contraste alto, e consistência de fontes e cores pra criar reconhecimento. No carrossel, uma ideia por slide.</p>
          <h4>Acessibilidade é cuidado</h4>
          <p>Texto alternativo nas imagens, legenda nos vídeos, contraste que qualquer um enxerga. Num trabalho de redução de danos, excluir quem tem deficiência contradiz o próprio valor de encontrar a pessoa onde ela está.</p>`,
        referencias:[
          {tipo:'diretriz', ref:'WCAG, princípios de acessibilidade (texto alternativo, legendas, contraste).'}
        ]},
       {titulo:'Formatos e planejamento editorial', dur:'7 min', video:null,
        apresentacao:'Quando usar cada formato e como os pilares de conteúdo preenchem o calendário sozinhos.',
        roteiro:`<p>Cada formato tem uma força. Carrossel pra ensinar passo a passo e virar referência que a pessoa salva. Reels pra alcance e pra mostrar quem você é. Imagem única pra uma frase que já entrega valor. Stories pro vínculo do dia a dia. Legenda longa quando o assunto pede profundidade.</p>
          <h4>Pilares de conteúdo</h4>
          <p>Sem plano, você acorda com a pergunta paralisante, o que posto hoje. A solução são três a cinco temas fixos que você reveza: informação, acolhimento, educação política e bastidores. Com os pilares, o calendário se preenche sozinho.</p>
          <h4>Na prática</h4>
          <p>Monte um quadro simples com dia, pilar, formato e tema. A semana inteira se organiza numa página, e a decisão diária deixa de pesar.</p>`,
        referencias:[
          {tipo:'ebook', ref:'Ebook do módulo: Criar e sustentar conteúdo (Rede dichava).'}
        ]},
       {titulo:'Constância sem burnout e medir o que importa', dur:'7 min', video:null,
        apresentacao:'Uma rotina que você sustenta, e as métricas que dizem se o conteúdo está cuidando.',
        roteiro:`<p>Frequência que você não sustenta é pior que frequência baixa, porque o tranco de sumir custa mais que a ausência constante. Melhor duas vezes por semana pra sempre que todo dia por um mês e depois nada.</p>
          <h4>Como sustentar</h4>
          <p>Produza em lote, reserve um bloco pra criar vários posts de uma vez. Reaproveite, um carrossel vira reels, vira stories, vira legenda. Tenha um banco de ideias com toda dúvida de paciente. E ponha limite: horário pra DM, dia de folga das redes.</p>
          <h4>Medir o que importa</h4>
          <p>Curtida é vaidade, não bússola. Olhe salvamentos e compartilhamentos, mensagens de isso me ajudou, procura real de gente chegando ao atendimento, e a constância que você mantém sem se odiar.</p>
          <h4>Na prática</h4>
          <p>No fim do mês, pergunte: o que eu publiquei cuidou de alguém? Essa é a métrica que sustenta o resto.</p>`,
        referencias:[
          {tipo:'organização', ref:'Materiais do Centro de Convivência É de Lei.', url:'https://edelei.org'}
        ]}
     ]}
   ]}
];

// progresso dos cursos (por aparelho, via localStorage)
function _progGet(){ try{ return JSON.parse(localStorage.getItem('dichava_cursos_prog')||'{}'); }catch(e){ return {}; } }
function _progSet(o){ try{ localStorage.setItem('dichava_cursos_prog', JSON.stringify(o)); }catch(e){} }
function aulaConcluida(cid,mi,ai){ const o=_progGet(); return !!(o[cid]&&o[cid][mi+'-'+ai]); }
function marcarAula(cid,mi,ai,val){ const o=_progGet(); o[cid]=o[cid]||{}; if(val)o[cid][mi+'-'+ai]=1; else delete o[cid][mi+'-'+ai]; _progSet(o); }
function cursoTotais(c){ let tot=0,done=0; c.modulos.forEach((m,mi)=>m.aulas.forEach((a,ai)=>{tot++; if(aulaConcluida(c.id,mi,ai))done++;})); return {tot,done,pct:tot?Math.round(done/tot*100):0}; }

// ----- VIEWS -----
// ===== ÍCONES DA REDE (SVG gradiente, padrão do painel) =====
const REDEIC={
  biblio:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-biblio" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B692F6"/><stop offset="1" stop-color="#7B54D3"/></linearGradient></defs><rect x="3.6" y="5" width="3.6" height="15" rx="1.1" fill="url(#cic-biblio)"/><rect x="8" y="5" width="3.6" height="15" rx="1.1" fill="url(#cic-biblio)" opacity=".78"/><rect x="12.4" y="5" width="3.6" height="15" rx="1.1" fill="url(#cic-biblio)"/><rect x="15.8" y="6.4" width="3.4" height="13.6" rx="1.1" fill="url(#cic-biblio)" opacity=".78" transform="rotate(10 17.5 13)"/><rect x="3" y="20.2" width="18.4" height="1.6" rx=".8" fill="url(#cic-biblio)"/></svg>`,
  cursos:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-cursos" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE3CF"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><path d="M12 4 2.6 8.1 12 12.2l9.4-4.1z" fill="url(#cic-cursos)"/><path d="M6.2 10.6V15c0 1.4 2.6 2.8 5.8 2.8s5.8-1.4 5.8-2.8v-4.4" fill="none" stroke="url(#cic-cursos)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M21.4 8.1v5" fill="none" stroke="url(#cic-cursos)" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  interv:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-interv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC463"/><stop offset="1" stop-color="#F5871F"/></linearGradient></defs><circle cx="8" cy="8.5" r="3.1" fill="url(#cic-interv)"/><circle cx="16" cy="8.5" r="3.1" fill="url(#cic-interv)" opacity=".72"/><path d="M2.5 19c0-3.1 2.5-5.1 5.5-5.1s5.5 2 5.5 5.1z" fill="url(#cic-interv)"/><path d="M13 19c.15-2.4 1.1-3.9 3.5-4.7 3 0 5 2 5 5.1z" fill="url(#cic-interv)" opacity=".72"/></svg>`,
  rodas:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-rodas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6FC3FF"/><stop offset="1" stop-color="#3E7BF0"/></linearGradient></defs><path d="M2.8 7.2A2.4 2.4 0 0 1 5.2 4.8h8.8a2.4 2.4 0 0 1 2.4 2.4v4.2a2.4 2.4 0 0 1-2.4 2.4H8l-3.8 3.1V13.8h-.4a2.4 2.4 0 0 1-2.4-2.4z" fill="url(#cic-rodas)"/><g fill="#fff"><circle cx="6.6" cy="9.3" r="1.05"/><circle cx="9.6" cy="9.3" r="1.05"/><circle cx="12.6" cy="9.3" r="1.05"/></g><path d="M18.4 8.6a2.6 2.6 0 0 1 2.8 2.6v6.2l-2.9-2.4h-3.1" fill="none" stroke="url(#cic-rodas)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/></svg>`,
  eventos:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-eventos" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="url(#cic-eventos)"/><path d="M3.5 9.4h17" stroke="#fff" stroke-width="1.1" opacity=".5"/><path d="M8 3.2v3.4M16 3.2v3.4" stroke="url(#cic-eventos)" stroke-width="2" stroke-linecap="round"/><path d="M12 12l1.05 2.13 2.35.34-1.7 1.66.4 2.34L12 17.7l-2.1 1.1.4-2.34-1.7-1.66 2.35-.34z" fill="#fff"/></svg>`,
  roteiro:`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-roteiro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#AEB7C2"/><stop offset="1" stop-color="#5B6672"/></linearGradient></defs><rect x="3" y="7.5" width="18" height="12" rx="2.4" fill="url(#cic-roteiro)"/><path d="M3.4 7.6 6 4.6l3 2.6M8.5 7.4 11 4.4l3 2.6M13.6 7.3 16 4.4l3 2.6" fill="none" stroke="url(#cic-roteiro)" stroke-width="1.4" stroke-linejoin="round"/><path d="M10.5 11.4v4.2l3.4-2.1z" fill="#fff"/></svg>`
};
function redeIco(k){ return cicUniq(REDEIC[k]||''); }
const MURAL=[
  {k:'interv', ic:'interv', t:'Grupos de intervisão', tint:'#FFF4E5', info:'',
   d:'Encontros entre profissionais da rede pra discutir casos, trocar condutas e se apoiar na clínica. Supervisão horizontal, sem hierarquia.',
   itens:[]},
  {k:'rodas', ic:'rodas', t:'Rodas de conversa', tint:'#E8F0FF', info:'',
   d:'Conversas abertas sobre redução de danos e o cuidado no dia a dia, com troca de experiências entre quem está na prática.',
   itens:[]},
  {k:'eventos', ic:'eventos', t:'Eventos internos', tint:'#E9F7EE', info:'',
   d:'Palestras, lançamentos e encontros da Rede dichava, online e presenciais, só pra quem faz parte.',
   itens:[]}
];
let _redeEventosLoaded=false;
async function carregarRedeEventos(force){
  if(typeof _SB==='undefined'||!_SB) return;
  if(_redeEventosLoaded && !force) return;
  _redeEventosLoaded=true;
  try{
    const{data}=await _SB.from('rede_eventos').select('*').eq('ativo',true).order('data',{ascending:true});
    const byArea={interv:[],rodas:[],eventos:[]};
    (data||[]).forEach(e=>{ if(byArea[e.area]) byArea[e.area].push({data:e.data,hora:e.hora||'',titulo:e.titulo,sub:e.sub||'',tag:e.tag||'',link:e.link||'',video:e.video||''}); });
    MURAL.forEach(m=>{ m.itens = byArea[m.k]||[]; });
    if(route==='rede' && _redeView!=='biblioteca' && _redeView!=='cursos' && !_cursoAtual) render();
  }catch(e){ _redeEventosLoaded=false; }
}
function _mesAb(m){ return ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'][m]||''; }
function fmtDMural(iso){ const d=new Date(iso+'T12:00:00'); return {dia:d.getDate(), mes:_mesAb(d.getMonth())}; }
function muralProx(m){ let hoje; try{hoje=todayISO();}catch(e){hoje='';} const datas=(m.itens||[]).map(i=>i.data).sort();
  const fut=datas.filter(x=>x>=hoje); return fut[0]||datas[datas.length-1]||null; }

function viewRede(){
  if(_cursoAtual){ const c=CURSOS.find(x=>x.id===_cursoAtual); if(c) return _aulaAtual? viewAula(c) : viewCursoDetalhe(c); _cursoAtual=null; }
  if(_redeView==='guia') return _guiaTool? guiaDetalhe(_guiaTool) : guiaExplorer();
  if(_redeView==='biblioteca') return `<button class="btn ghost sm" style="margin-bottom:8px" onclick="irRede('home')"><i data-ic="caret-left-b"></i>Rede</button>`+listaBiblioteca();
  if(_redeView==='cursos' && CURSOS_ATIVOS) return `<button class="btn ghost sm" style="margin-bottom:8px" onclick="irRede('home')"><i data-ic="caret-left-b"></i>Rede</button>`+listaCursos();
  return redeHome();
}
function irRede(v){ _redeView=v; _cursoAtual=null; _aulaAtual=null; _bibTema=-1; _guiaTool=null; render(); window.scrollTo(0,0); }
function _pad2(n){ return String(n).padStart(2,'0'); }
function gcalUrl(i, area){
  const dur = area==='eventos'?120:90;
  const parts=(i.data||'').split('-').map(Number); const Y=parts[0],M=parts[1],D=parts[2];
  const enc=encodeURIComponent;
  const text=(i.titulo||'Encontro')+' - Rede dichava';
  const det=((i.sub?i.sub+' - ':'')+'Encontro da Rede dichava.');
  let dates; const hm=/(\d{1,2})\s*(?:h|:)?\s*(\d{0,2})/.exec(i.hora||'');
  if(hm){ const h=+hm[1], mi=hm[2]?+hm[2]:0; const s=new Date(Y,M-1,D,h,mi); const e=new Date(s.getTime()+dur*60000);
    const f=d=>''+d.getFullYear()+_pad2(d.getMonth()+1)+_pad2(d.getDate())+'T'+_pad2(d.getHours())+_pad2(d.getMinutes())+'00';
    dates=f(s)+'/'+f(e);
  } else { const f=(yy,mm,dd)=>''+yy+_pad2(mm)+_pad2(dd); const e=new Date(Y,M-1,D+1);
    dates=f(Y,M,D)+'/'+f(e.getFullYear(),e.getMonth()+1,e.getDate()); }
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+enc(text)+'&dates='+dates+'&details='+enc(det)+'&ctz=America/Sao_Paulo';
}
function fmtDataExt(iso){ const d=new Date(iso+'T12:00:00'); const dias=['dom','seg','ter','qua','qui','sex','sáb'];
  const mm=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  return dias[d.getDay()]+', '+d.getDate()+' de '+mm[d.getMonth()]; }
// deixa o horário legível: "19" -> "19h", "19:00" -> "19h00", "19h" -> "19h"
function fmtHora(h){ h=String(h||'').trim(); if(!h) return '';
  const m=/^(\d{1,2})\s*(?:h|:)?\s*(\d{0,2})$/.exec(h);
  if(!m) return h;
  return m[1]+'h'+(m[2]?m[2].padStart(2,'0'):''); }
function proxDestaque(){ let hoje; try{hoje=todayISO();}catch(e){hoje='';} let best=null;
  MURAL.forEach(m=>(m.itens||[]).forEach(i=>{ if(i.data>=hoje){ if(!best||i.data<best.data) best=Object.assign({},i,{area:m.k,areaNome:m.t,ic:m.ic,tint:m.tint}); } }));
  return best; }
// ── Vídeo (gravação) das rodas ──
function ytId(u){ u=String(u||'').trim(); if(!u) return '';
  var m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|^)([A-Za-z0-9_-]{11})(?:[?&].*)?$/);
  if(m) return m[1];
  m=u.match(/[?&]v=([A-Za-z0-9_-]{11})/); return m?m[1]:'';
}
// Última roda de conversa com vídeo (gravação), pra destacar "Assista".
function rodaGravada(){
  var rodas=(MURAL.find(m=>m.k==='rodas')||{}).itens||[];
  var com=rodas.filter(i=>i.video && ytId(i.video));
  if(!com.length) return null;
  com.sort((a,b)=> a.data<b.data?1 : (a.data>b.data?-1:0)); // mais recente primeiro
  return com[0];
}
function abrirVideoRoda(url,titulo){
  var id=ytId(url);
  if(!id){ toast('Vídeo indisponível'); return; }
  var src='https://www.youtube-nocookie.com/embed/'+id+'?rel=0&modestbranding=1';
  openModal('<div class="modal" style="max-width:760px">'
    +'<div class="modal-head"><h3>'+esc(titulo||'Roda de conversa')+'</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>'
    +'<div class="modal-body" style="padding:12px"><div style="position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden">'
    +'<iframe src="'+esc(src)+'" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>'
    +'</div></div></div>');
}
function abrirRodaGravada(){ var rg=rodaGravada(); if(rg) abrirVideoRoda(rg.video, rg.titulo); }
function assistirMural(idx){ var i=_muralItens&&_muralItens[idx]; if(i&&i.video) abrirVideoRoda(i.video, i.titulo); }
// Todos os eventos futuros (hoje em diante), ordenados por data. Usado no aviso da Visão geral.
function todosDestaques(){ let hoje; try{hoje=todayISO();}catch(e){hoje='';} const out=[];
  MURAL.forEach(m=>(m.itens||[]).forEach(i=>{ if(i.data>=hoje) out.push(Object.assign({},i,{area:m.k,areaNome:m.t,ic:m.ic,tint:m.tint})); }));
  out.sort((a,b)=> a.data<b.data?-1 : (a.data>b.data?1 : 0));
  return out; }
function redeHome(){
  try{carregarRedeEventos();}catch(e){}
  const heroMark=cicUniq(`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#fff" stroke-width="1.5" opacity=".92"><path d="M6.5 7.6l5.5 2.8 5.5-2.8M6.5 16.4l5.5-2.8 5.5 2.8M12 10.4v3.2"/></g><g fill="#fff"><circle cx="6.5" cy="7.6" r="2"/><circle cx="17.5" cy="7.6" r="2"/><circle cx="6.5" cy="16.4" r="2"/><circle cx="17.5" cy="16.4" r="2"/><circle cx="12" cy="12" r="2.4"/></g></svg>`);
  const totC=CURSOS.length, totL=ESTANTE.reduce((n,s)=>n+s.livros.length,0);
  const dq=proxDestaque();
  const rg=rodaGravada();
  const vcard=rg?`<button class="rede-destaque" style="margin-top:2px" onclick="abrirRodaGravada()">
      <span class="rd-data" style="background:#0E7490;color:#fff"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>
      <span class="rd-body"><span class="rd-tag">Assista a roda de conversa</span><span class="rd-t">${esc(rg.titulo)}</span><span class="rd-m">Gravação${rg.data?' · '+fmtDataExt(rg.data):''}</span></span>
      <span class="rd-go"><i data-ic="caret-right-b"></i></span></button>`:'';
  const destaque=dq?`<button class="rede-destaque" onclick="abrirMural('${dq.area}')">
      <span class="rd-data"><b>${fmtDMural(dq.data).dia}</b><span>${fmtDMural(dq.data).mes}</span></span>
      <span class="rd-body"><span class="rd-tag">Em destaque</span><span class="rd-t">${esc(dq.titulo)}</span><span class="rd-m">${esc(dq.areaNome)}${dq.hora?' · '+fmtHora(dq.hora):''} · ${fmtDataExt(dq.data)}</span></span>
      <span class="rd-go"><i data-ic="caret-right-b"></i></span></button>`:'';
  const mural=MURAL.map(m=>{ const px=muralProx(m); const pb=px?fmtDMural(px):null;
    const badge=pb?`<span class="mural-badge on">${pb.dia} ${pb.mes}</span>`:((m.itens&&m.itens.length)?`<span class="mural-badge on">${m.itens.length} novo${m.itens.length>1?'s':''}</span>`:`<span class="mural-badge">Em breve</span>`);
    return `<button class="mural-card" onclick="abrirMural('${m.k}')">
      <span class="mural-ic" style="background:${m.tint}">${redeIco(m.ic)}</span>
      <span class="mural-body"><span class="mural-t">${esc(m.t)}</span><span class="mural-d">${esc(m.d)}</span></span>
      ${badge}</button>`; }).join('');
  const guiaIco=cicUniq(`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cic-guia" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE3CF"/><stop offset="1" stop-color="#2FA35F"/></linearGradient></defs><path d="M12 3 3 7.5l9 4.5 9-4.5z" fill="url(#cic-guia)"/><path d="M3 16.5 12 21l9-4.5M3 12 12 16.5 21 12" fill="none" stroke="url(#cic-guia)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  const guiaCard=`<button class="acesso-card" onclick="irRede('guia')"><span class="acesso-ic">${guiaIco}</span><span class="acesso-t">Guia do app</span><span class="acesso-s">${GUIA_TOOLS.length} ferramentas</span></button>`;
  const cursosCard=CURSOS_ATIVOS?`<button class="acesso-card" onclick="irRede('cursos')"><span class="acesso-ic">${redeIco('cursos')}</span><span class="acesso-t">Cursos</span><span class="acesso-s">${CURSOS.length} curso${CURSOS.length>1?'s':''}</span></button>`:'';
  const acessos=`<div class="rede-acessos">${guiaCard}${cursosCard}
      <button class="acesso-card" onclick="irRede('biblioteca')"><span class="acesso-ic">${redeIco('biblio')}</span><span class="acesso-t">Biblioteca</span><span class="acesso-s">${totL} livros</span></button>
    </div>`;
  return `<div class="rede-hero">
      <svg class="rede-hero-bg" viewBox="0 0 200 120" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <g stroke="#fff" stroke-width="1" fill="none" opacity=".16"><path d="M42 28 L92 18 L152 44 M92 18 L120 82 M42 28 L68 96 L120 82 L172 60 M152 44 L172 60 M120 82 L96 118"/></g>
        <g fill="#fff" opacity=".22"><circle cx="42" cy="28" r="3.2"/><circle cx="92" cy="18" r="4"/><circle cx="152" cy="44" r="3.2"/><circle cx="120" cy="82" r="4.4"/><circle cx="68" cy="96" r="3"/><circle cx="172" cy="60" r="2.6"/><circle cx="96" cy="118" r="2.4"/></g>
      </svg>
      <div class="rede-hero-in"><span class="rede-hero-mark">${heroMark}</span>
        <div><div class="rede-hero-t">Rede dichava</div><div class="rede-hero-s">Seu espaço na rede: encontros, formação e leitura pra caminhar junto.</div></div>
      </div>
      <div class="rede-hero-tags">
        <span class="rede-hero-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>Encontros</span>
        <span class="rede-hero-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 0-2 2z"/><path d="M5 20a2 2 0 0 1 2-2h12"/></svg>Biblioteca</span>
        <span class="rede-hero-tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5l9 4.5 9-4.5z"/><path d="M3 16.5 12 21l9-4.5M3 12 12 16.5 21 12"/></svg>Guia do app</span>
      </div></div>
    ${destaque}
    ${vcard}
    <div class="rede-sec-h">Mural</div>
    <div class="mural">${mural}</div>
    <div class="rede-sec-h">Explore o painel</div>
    ${acessos}`;
}
let _muralArea=null, _muralItens=[];
function _toggleMi(el,ev){ if(ev.target.closest('a')||ev.target.classList.contains('mi-chk'))return; const c=el.querySelector('.mi-chk'); if(c)c.checked=!c.checked; }
function abrirMural(k){
  const m=MURAL.find(x=>x.k===k); if(!m)return;
  const itens=(m.itens||[]).slice().sort((a,b)=>a.data.localeCompare(b.data));
  _muralArea=k; _muralItens=itens;
  const corpo=itens.length?(
    `<div class="rede-sec-h" style="margin:20px 2px 8px">Escolha os encontros <span style="font-weight:600;text-transform:none;letter-spacing:0;color:var(--txm)">(pode marcar mais de um)</span></div><div class="mural-itens">`+
    itens.map((i,idx)=>{ const f=fmtDMural(i.data); return `<div class="mitem sel" onclick="_toggleMi(this,event)"><input type="checkbox" class="mi-chk" data-i="${idx}" onclick="event.stopPropagation()"><div class="mitem-data"><b>${f.dia}</b><span>${f.mes}</span></div>
      <div class="mitem-body"><div class="mitem-t">${esc(i.titulo)}</div><div class="mitem-s">${[fmtHora(i.hora),fmtDataExt(i.data)].filter(Boolean).join(' · ')}${i.sub?' · '+esc(i.sub):''}</div><a class="mitem-cal" href="${gcalUrl(i,m.k)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Adicionar ao Google Agenda</a>${i.video?`<button type="button" class="mitem-cal" style="border:0;background:none;cursor:pointer;color:var(--v);font-weight:700;margin-left:12px;padding:0" onclick="event.stopPropagation();assistirMural(${idx})"><i data-ic="play"></i>Assistir a gravação</button>`:''}</div>
      ${i.tag?`<span class="mitem-tag">${esc(i.tag)}</span>`:''}</div>`; }).join('')+`</div>`+
    `<button class="btn" style="width:100%;justify-content:center;margin-top:16px" onclick="confirmarInteresse()">Confirmar interesse</button>`+
    `<p style="font-size:13px;color:var(--txm);text-align:center;margin-top:10px">Marque os encontros que quer participar que a gente confirma sua vaga e te avisa.</p>`
  ):(
    `<div class="mural-info" style="text-align:center;margin-top:16px">Em breve. Assim que os próximos encontros forem marcados, aparecem aqui e a gente avisa pelo painel.</div>`
  );
  const info=m.info?`<div class="mural-info">${esc(m.info)}</div>`:'';
  openModal(`<div class="modal" style="max-width:460px"><div class="modal-head"><h3>${esc(m.t)}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="display:flex;justify-content:center;margin-bottom:10px"><span class="mural-ic lg" style="background:${m.tint}">${redeIco(m.ic)}</span></div>
      <p style="font-size:15.5px;line-height:1.6;color:var(--txs);text-align:center;margin:0">${esc(m.d)}</p>
      ${info}
      ${corpo}
    </div></div>`);
}
async function confirmarInteresse(){
  const sel=[].slice.call(document.querySelectorAll('.mi-chk:checked')).map(c=>_muralItens[+c.dataset.i]).filter(Boolean);
  if(!sel.length){ toast('Marque ao menos um encontro.',2500); return; }
  closeModal();
  const m=MURAL.find(x=>x.k===_muralArea);
  try{
    if(!(typeof _SB!=='undefined' && _SB && AUTH && AUTH.id)) throw new Error('sem sessão');
    const rows=sel.map(i=>({ area:_muralArea, area_nome:(m?m.t:_muralArea), item:i.titulo, item_data:i.data, user_id:AUTH.id, nome:(AUTH.nome||null) }));
    const{error}=await _SB.from('rede_interesses').upsert(rows, { onConflict:'user_id,area,item', ignoreDuplicates:true });
    if(error) throw error;
    toast(sel.length>1?('Interesse registrado em '+sel.length+' encontros.'):'Interesse registrado. A gente te avisa.');
  }catch(e){ console.error('rede_interesses',e); toast('Não consegui registrar agora. Tenta de novo em instantes.',3200); }
}

function _capa(s,l,big){
  const lang=l.lang?`<span class="livro-lang">${esc(l.lang)}</span>`:'';
  return `<span class="livro-capa ${big?'lg':''}" style="background:${s.cor}"><span class="livro-edge"></span>${lang}<span class="livro-t">${esc(l.t)}</span><span class="livro-rule"></span><span class="livro-a">${esc(l.a)}</span></span>`;
}
let _bibTema=-1;
function setBibTema(i){ _bibTema=i; render(); const v=document.getElementById('view'); if(v&&v.scrollIntoView)try{v.scrollIntoView({block:'start'});}catch(e){} }

function listaBiblioteca(){
  const totLiv=ESTANTE.reduce((n,s)=>n+s.livros.length,0);
  const hero=`<div class="biblio-hero"><div class="biblio-hero-ic">${redeIco('biblio')}</div>
    <div class="biblio-hero-tx"><div class="biblio-hero-t">Estante dichava</div>
    <div class="biblio-hero-s">Sugestões de leitura reais pra se aprofundar no cuidado. Toque numa capa pra saber do que trata.</div>
    <div class="biblio-hero-pills"><span>${ESTANTE.length} temas</span><span>${totLiv} livros</span></div></div></div>`;
  const chips=`<div class="biblio-chips"><button class="bchip ${_bibTema<0?'on':''}" onclick="setBibTema(-1)">Todos</button>`+
    ESTANTE.map((s,i)=>`<button class="bchip ${_bibTema===i?'on':''}" onclick="setBibTema(${i})">${esc(s.tema)}</button>`).join('')+`</div>`;
  let html=hero+chips;
  ESTANTE.forEach((s,si)=>{
    if(_bibTema>=0 && _bibTema!==si) return;
    html+=`<div class="estante-tema">${esc(s.tema)} <span class="estante-n">${s.livros.length}</span></div>`;
    html+=`<div class="estante-shelf"><div class="estante-row">`+ s.livros.map((l,li)=>`<button class="livro" onclick="abrirLivro(${si},${li})" title="${esc(l.t)}">${_capa(s,l)}</button>`).join('') +`</div></div>`;
  });
  return html;
}
function abrirLivro(si,li){
  const s=ESTANTE[si]; const l=s&&s.livros[li]; if(!l)return;
  const meta=[l.a, l.ed, l.lang].filter(Boolean).join(' · ');
  openModal(`<div class="modal" style="max-width:460px"><div class="modal-head"><h3>Sugestão de leitura</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="livro-hero">${_capa(s,l,true)}</div>
      <div style="text-align:center;margin-top:16px"><b style="font-size:16px;line-height:1.25;display:block">${esc(l.t)}</b>
        <div style="font-size:15px;color:var(--txs);margin-top:5px">${esc(meta)}</div>
        <span class="livro-tag" style="background:${s.cor}">${esc(s.tema)}</span></div>
      ${l.d?`<div class="livro-sobre"><div class="livro-sobre-h">O que você encontra</div><p>${esc(l.d)}</p></div>`:''}
      <p style="font-size:13px;color:var(--txm);margin-top:14px;line-height:1.5;text-align:center">Indicação de leitura. Procure em livrarias, sebos ou bibliotecas. Aqui ficam só as sugestões, respeitando os direitos autorais.</p>
    </div></div>`);
}

// ----- GUIA interativo do app: cada ferramenta esmiuçada (toque pra explorar) -----
const GUIA_TOOLS=[
  {id:'agenda', nome:'Agenda', cor:'#3E7BF0', ic:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
   resumo:'Seus horários, sessões e recorrências.',
   oque:'É onde você organiza seus atendimentos em dia, semana e mês, cria sessões avulsas ou recorrentes e acompanha quem já confirmou presença.',
   passos:['No menu, abra Agenda e toque num horário vago, ou no botão "+ Consulta" no topo.','Escolha o paciente e a duração; se for fixo, marque pra repetir toda semana.','Use as abas Dia, Semana e Mês pra navegar, e veja o status pelas cores (agendada, confirmada, realizada).'],
   dicas:['Sessões recorrentes poupam tempo com pacientes fixos.','Ao marcar a sessão como realizada, dá pra já lançar o pagamento no Caixa.']},
  {id:'pacientes', nome:'Pacientes', cor:'#4CAF5A', ic:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
   resumo:'Cadastro e histórico de quem você atende.',
   oque:'Reúne os dados de cada paciente numa ficha: histórico de sessões, prontuário, documentos, contratos e o Portal do paciente.',
   passos:['No menu, abra Pacientes e toque em "+ Paciente"; preencha nome e contato.','Toque no nome pra abrir a ficha completa (histórico, prontuário, documentos e Portal).','Edite os dados a qualquer momento pelo botão de editar na ficha.'],
   dicas:['Quanto mais completa a ficha, mais rápido saem recibos, declarações e contratos.','Tudo do paciente fica reunido nessa ficha, num lugar só.']},
  {id:'prontuarios', nome:'Prontuários', cor:'#8E5BF0', ic:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/>',
   resumo:'Evoluções e registros clínicos.',
   oque:'O lugar seguro pra registrar a evolução de cada sessão. O assistente de IA ajuda a organizar o texto, sem substituir sua escuta nem sua decisão clínica.',
   passos:['No menu, abra Prontuários e toque no paciente que você quer registrar.','Escreva a evolução da sessão no campo que abre, do seu jeito.','Se quiser, use o botão da IA pra organizar o texto; você revisa e salva.'],
   dicas:['Os registros ficam em ordem de data, fáceis de revisar antes da sessão.','A IA é só apoio de escrita: o que fica salvo é sempre o que você revisou.']},
  {id:'caixa', nome:'Caixa', cor:'#16A34A', ic:'<path d="M3 7h18v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 7l2-3h14l2 3M15 13h2"/>',
   resumo:'O financeiro da sua clínica.',
   oque:'Controla o que entra e sai no mês: recebimentos de sessões, despesas e saldo, pra você enxergar a saúde financeira do consultório.',
   passos:['No menu, abra Caixa e toque em "+ Entrada" pra um recebimento ou "+ Saída" pra uma despesa.','Ou marque a sessão como realizada na Agenda, que o recebimento já entra aqui.','Veja Entradas, Saídas e Saldo do mês no topo; dá pra exportar em CSV.'],
   dicas:['Lançar na hora evita esquecer depois.','O Caixa alimenta os relatórios de faturamento e ticket médio.']},
  {id:'projecao', nome:'Projeção', cor:'#EA8C00', ic:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
   resumo:'Metas e planejamento do mês.',
   oque:'Ajuda a definir uma meta de faturamento e acompanhar o quanto você já caminhou, pra planejar agenda e captação com clareza.',
   passos:['No menu, abra Projeção e preencha "Sua meta": meta de faturamento, valor médio da sessão e sessões por paciente.','Veja quantos pacientes e sessões você precisa pra chegar lá.','Acompanhe o progresso ao longo do mês e ajuste a meta quando quiser.'],
   dicas:['Metas realistas motivam mais do que metas grandes demais.','Use a projeção pra decidir quando abrir novos horários.']},
  {id:'documentos', nome:'Documentos', cor:'#0E7490', ic:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="12" cy="15" r="2.4"/>',
   resumo:'Recibos, declarações, pareceres e relatórios.',
   oque:'Gera documentos profissionais a partir dos dados do paciente: recibo, declaração de comparecimento, atestado, parecer e encaminhamento.',
   passos:['No menu, abra Documentos e escolha o tipo (Recibo, Declaração, Atestado, Parecer ou Encaminhamento).','Selecione o paciente; o documento já vem preenchido com os dados dele.','Revise e baixe ou compartilhe com o paciente.'],
   dicas:['Recibos saem prontos a partir dos pagamentos lançados no Caixa.','Confira sempre se o modelo atende às normas do seu conselho antes de assinar.']},
  {id:'contratos', nome:'Contratos', cor:'#5C6BC0', ic:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 14l2 2 4-4"/>',
   resumo:'Contrato terapêutico e aceite do paciente.',
   oque:'Monta o contrato terapêutico e permite o aceite do paciente, deixando o combinado registrado de forma clara pros dois lados.',
   passos:['No menu, abra Contratos e toque em "+ Contrato estruturado" (com campos) ou "Texto livre".','Ajuste as cláusulas e gere o link.','Envie pro paciente; ele lê, aceita, e o aceite fica guardado na ficha dele.'],
   dicas:['Um contrato claro previne mal-entendidos sobre faltas e valores.','O aceite fica datado e acessível quando você precisar.']},
  {id:'mensagens', nome:'Mensagens', cor:'#2FA35F', ic:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
   resumo:'Conversas com seus pacientes.',
   oque:'Centraliza a comunicação com quem você atende, pra combinar sessões e enviar lembretes sem misturar com o seu pessoal.',
   passos:['No menu, abra Mensagens e toque na conversa com o paciente.','Mande lembretes ou avisos; os pedidos de horário feitos pelo app também chegam aqui.','O número ao lado de Mensagens mostra o que está sem resposta.'],
   dicas:['Lembretes reduzem faltas sem você precisar lembrar na mão.','Tudo o que foi combinado por aqui fica registrado.']},
  {id:'escalas', nome:'Escalas', cor:'#8E5BF0', ic:'<path d="M9 11H3v10h6zM15 3H9v18h6zM21 7h-6v14h6z"/>', badge:'novo',
   resumo:'AUDIT, PHQ-9, GAD-7, DAST-10 e ASSIST.',
   oque:'São 5 escalas validadas com pontuação automática e interpretação por faixa. Você pode aplicar na sessão ou pedir pro paciente responder pelo app.',
   passos:['Pra aplicar você mesmo: abra a ficha do paciente, vá no Prontuário e no card "Escalas clínicas" toque em "Aplicar".','Pra o paciente responder: na ficha dele, na seção "Portal do paciente", toque em "Escalas e questionários", escolha a escala e toque em "Pedir ao paciente".','O resultado e a faixa voltam pro prontuário, com uma reflexão clínica.'],
   dicas:['Use as escalas como recorte, em conversa com o que aparece na sessão.','Pra pedir pelo app, o paciente precisa estar com o Portal liberado.']},
  {id:'portal', nome:'Portal do paciente', cor:'#3E7BF0', ic:'<rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M10 18h4"/>',
   resumo:'Libere o app pra quem você atende.',
   oque:'É a ponte com o app do paciente: você libera o acesso, a pessoa usa o app e pode compartilhar registros com você, e por aqui você pede escalas e envia materiais.',
   passos:['No menu, abra Pacientes e toque na ficha do paciente.','Desça até a seção "Portal do paciente" e toque em "Liberar acesso ao portal".','Passe o código/link pro paciente; depois acompanhe ali o que ele respondeu e compartilhou.'],
   dicas:['O app do paciente é gratuito, isso facilita a indicação.','Com o Portal liberado, você já pode pedir escalas e enviar materiais pra ele.']},
  {id:'perfil', nome:'Meu perfil', cor:'#D4557A', ic:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
   resumo:'Como você aparece no diretório do app.',
   oque:'Controla sua vitrine na rede: foto, especialidades, cidade, modalidade e contato. É assim que pessoas que procuram redução de danos te encontram.',
   passos:['No menu, abra Meu perfil e preencha bio, especialidades, cidade, modalidade e contato.','Adicione uma foto que transmita acolhimento.','Salve e confira como seu card aparece no diretório.'],
   dicas:['Perfis completos aparecem melhor e passam mais confiança.','A presença no diretório vale a partir do plano Profissional.']},
  {id:'divulgacao', nome:'Divulgação', cor:'#EA8C00', ic:'<path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 8a5 5 0 0 1 0 8"/>',
   resumo:'Materiais pra indicar o app.',
   oque:'Materiais prontos pra indicar o dichava pros seus pacientes e divulgar seu trabalho: textos pra WhatsApp, seu link de agendamento e legendas pras redes.',
   passos:['Na ficha do paciente, na seção "Portal do paciente", toque em "Materiais" pra enviar conteúdo direto pra ele.','Na área Divulgação (no celular, pelo menu "Mais"), copie os textos prontos e o seu link de agendamento.','Ajuste com as suas palavras e compartilhe.'],
   dicas:['Indicar o app ao paciente fortalece o cuidado entre as sessões.','O link de agendamento na bio do Instagram deixa o paciente marcar sozinho.']},
  {id:'rede', nome:'Rede dichava', cor:'#2FA35F', ic:'<path d="M22 9 12 5 2 9l10 4 10-4z"/><path d="M6 11v5c0 1 2.7 2.4 6 2.4s6-1.4 6-2.4v-5"/>',
   resumo:'Encontros, biblioteca e este guia.',
   oque:'Seu espaço de pertencimento: encontros e intervisão com a rede, uma biblioteca de leituras sobre o cuidado e este guia do app.',
   passos:['No menu, abra Rede e veja o Mural; toque num encontro pra confirmar seu interesse.','Em Biblioteca, explore as sugestões de leitura.','No Guia do app, conheça cada ferramenta com calma.'],
   dicas:['A intervisão ajuda a não carregar os casos difíceis sozinho.','Os encontros aparecem no Mural assim que são marcados.']},
  {id:'backup', nome:'Backup e dados', cor:'#546E7A', ic:'<path d="M18 10a4 4 0 0 0-7.7-1.3A3.5 3.5 0 1 0 6 15h11a3 3 0 0 0 1-5z"/><path d="M12 11v5m-2-2 2 2 2-2"/>',
   resumo:'Seus dados seguros e portáteis.',
   oque:'Seus dados são seus: dá pra baixar um backup completo e restaurar quando precisar, seguindo a LGPD.',
   passos:['No menu, abra Configurações.','Na seção "Backup e exportação", toque em "Backup completo (JSON)" pra baixar uma cópia de tudo.','Pra restaurar, toque em "Importar backup" e selecione o arquivo JSON.'],
   dicas:['Baixe um backup de tempos em tempos, é um bom hábito.','Seus dados nunca ficam presos: você leva quando quiser.']},
  {id:'config', nome:'Personalização', cor:'#6B7280', ic:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 14 21a2 2 0 0 1-4 0 1.65 1.65 0 0 0-2.9-1.17l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 3 10a2 2 0 0 1 0-4 1.65 1.65 0 0 0 1.17-2.9l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 10 3a2 2 0 0 1 4 0 1.65 1.65 0 0 0 2.9 1.17l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 21 14z"/>',
   resumo:'Ajuste o painel do seu jeito.',
   oque:'Nas Configurações você ajusta os dados da clínica (que entram nos documentos), horário de atendimento, notificações e o atalho na tela inicial.',
   passos:['No menu, abra Configurações.','Em "Dados da clínica", ajuste nome, responsável e especialidade.','Configure também Horário de atendimento, Notificações e o atalho na tela inicial.'],
   dicas:['Os dados da clínica aparecem nos seus recibos e documentos.','Ative as notificações pra ser avisado de pedidos de horário e mensagens.']},
];
// Novidades e atualizações. Pra adicionar, basta colocar um item novo no topo desta lista.
const GUIA_NEWS=[
  {data:'Dezembro de 2026', tag:'novo', titulo:'Guia interativo do app', desc:'Este guia que você está usando: toque em cada ferramenta pra ver, no detalhe, o que ela faz e como usar no dia a dia.'},
  {data:'Dezembro de 2026', tag:'novo', titulo:'Escalas no Portal do Paciente', desc:'Libere AUDIT, PHQ-9, GAD-7, DAST-10 e ASSIST pro paciente responder pelo app. O resultado volta pro prontuário com a faixa e uma reflexão clínica.'},
  {data:'Dezembro de 2026', tag:'upd', titulo:'Resultado de escala mais completo', desc:'Cada resultado agora mostra o que a faixa sugere e ganchos pra conversar com o que vem aparecendo em sessão, sempre como um recorte.'},
];
// categorias do guia (organiza a grade)
const GUIA_CATS=[
  {t:'Atendimento', ids:['agenda','pacientes','prontuarios','escalas']},
  {t:'Financeiro', ids:['caixa','projecao']},
  {t:'Documentos', ids:['documentos','contratos']},
  {t:'Paciente e comunicação', ids:['portal','mensagens']},
  {t:'Sua presença na rede', ids:['perfil','divulgacao','rede']},
  {t:'Conta e dados', ids:['backup','config']},
];
// ferramentas que já têm print real (demo). As demais mostram um visual com o ícone.
const GUIA_PRINTS={agenda:'agenda',pacientes:'guia-pacientes',prontuarios:'guia-prontuarios',caixa:'caixa',projecao:'projecao',documentos:'documentos',divulgacao:'divulgacao',config:'config',rede:'rede'};
function _guiaTile(t){ return `<button class="guia-tile" onclick="irGuia('${t.id}')">
    ${t.badge?`<span class="guia-badge ${t.badge==='novo'?'novo':'upd'}">${t.badge==='novo'?'novo':'atualizado'}</span>`:''}
    <span class="guia-tile-ic" style="background:${t.cor}"><svg viewBox="0 0 24 24">${t.ic}</svg></span>
    <span class="guia-tile-n">${esc(t.nome)}</span>
    <span class="guia-tile-s">${esc(t.resumo)}</span></button>`; }
function guiaExplorer(){
  const cats=GUIA_CATS.map(c=>{
    const tiles=c.ids.map(id=>GUIA_TOOLS.find(x=>x.id===id)).filter(Boolean).map(_guiaTile).join('');
    if(!tiles) return '';
    return `<div class="guia-cat-h">${esc(c.t)}</div><div class="guia-grid">${tiles}</div>`;
  }).join('');
  const icNovo='<path d="M12 5v14M5 12h14"/>', icUpd='<path d="M20 6 9 17l-5-5"/>';
  const news=GUIA_NEWS.length?GUIA_NEWS.map(n=>`<div class="guia-news-item">
      <span class="guia-news-dot"><svg viewBox="0 0 24 24">${n.tag==='novo'?icNovo:icUpd}</svg></span>
      <div><div class="guia-news-t">${esc(n.titulo)}<span class="guia-tag ${n.tag==='novo'?'novo':'upd'}">${n.tag==='novo'?'novo':'melhoria'}</span></div>
        <div class="guia-news-d">${esc(n.desc)}</div>
        <div class="guia-news-date">${esc(n.data)}</div></div></div>`).join('')
    :`<div class="guia-news-empty">Toda vez que uma ferramenta nova chega ou algo melhora, aparece aqui.</div>`;
  const back = (typeof route!=='undefined' && route==='rede') ? `<button class="btn ghost sm" style="margin-bottom:8px" onclick="irRede('home')"><i data-ic="caret-left-b"></i>Rede</button>` : '';
  return `${back}
  <div class="guia-wrap">
    <div class="guia-hero"><span class="guia-hero-ic"><svg viewBox="0 0 24 24"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg></span>
      <div><div class="guia-hero-t">Guia do app</div><div class="guia-hero-s">Toque numa ferramenta pra abrir a prévia, com imagem e o passo a passo. No seu tempo.</div></div></div>
    ${cats}
    <div class="guia-sec-h">Novidades e atualizações</div>
    <div class="guia-news">${news}</div>
  </div>`;
}
function guiaDetalhe(id){
  const t=GUIA_TOOLS.find(x=>x.id===id); if(!t) return guiaExplorer();
  const idx=GUIA_TOOLS.findIndex(x=>x.id===id);
  const prev=GUIA_TOOLS[idx-1], next=GUIA_TOOLS[idx+1];
  const passos=(t.passos||[]).map((p,i)=>`<li><span class="gn">${i+1}</span><span>${esc(p)}</span></li>`).join('');
  const dicas=(t.dicas||[]).map(d=>`<li>${esc(d)}</li>`).join('');
  const visual = GUIA_PRINTS[id]
    ? `<div class="gd-shot"><div class="gd-shot-bar"><span></span><span></span><span></span></div><div class="gd-shot-img"><img src="./guia-prints/${GUIA_PRINTS[id]}.webp" alt="Prévia de ${esc(t.nome)}" loading="lazy"></div></div>`
    : `<div class="gd-hero" style="background:${t.cor}"><svg viewBox="0 0 24 24">${t.ic}</svg></div>`;
  const badge=t.badge?` <span class="guia-tag ${t.badge==='novo'?'novo':'upd'}">${t.badge==='novo'?'novo':'atualizado'}</span>`:'';
  return `<button class="btn ghost sm" style="margin-bottom:10px" onclick="voltarGuia()"><i data-ic="caret-left-b"></i>Guia do app</button>
  <div class="gd-wrap">
    <div class="gd-head"><span class="gd-ic" style="background:${t.cor}"><svg viewBox="0 0 24 24">${t.ic}</svg></span>
      <div><div class="gd-t">${esc(t.nome)}${badge}</div><div class="gd-s">${esc(t.resumo)}</div></div></div>
    ${visual}
    <p class="gd-oque">${esc(t.oque)}</p>
    ${passos?`<div class="guia-blk"><div class="guia-blk-h">Como usar</div><ul class="guia-steps">${passos}</ul></div>`:''}
    ${dicas?`<div class="guia-blk"><div class="guia-blk-h">Dicas</div><ul class="guia-dicas">${dicas}</ul></div>`:''}
    <div class="gd-nav">
      ${prev?`<button class="gd-navb" onclick="irGuia('${prev.id}')"><i data-ic="caret-left-b"></i>${esc(prev.nome)}</button>`:'<span></span>'}
      ${next?`<button class="gd-navb" onclick="irGuia('${next.id}')">${esc(next.nome)} <i data-ic="caret-right-b"></i></button>`:'<span></span>'}
    </div>
  </div>`;
}
function irGuia(id){ _redeView='guia'; _guiaTool=id; _cursoAtual=null; _aulaAtual=null; render(); window.scrollTo(0,0); }
function voltarGuia(){ _guiaTool=null; render(); window.scrollTo(0,0); }
function listaCursos(){
  const intro=`<div class="card" style="padding:16px;margin-bottom:16px;background:var(--vf)"><p style="margin:0;font-size:15px;color:var(--txs);line-height:1.55">Cursos rápidos pra fazer no seu tempo, direto aqui no painel. Seu progresso fica salvo neste aparelho.</p></div>`;
  const cards=CURSOS.map(c=>{ const p=cursoTotais(c); return `<div class="curso-card" onclick="abrirCurso('${c.id}')">
    <div class="curso-capa" style="background:${c.cor};height:96px"><span class="nv">${esc(c.nivel)}</span></div>
    <div class="curso-bd"><b>${esc(c.titulo)}</b><div class="sub">${esc(c.subtitulo)}</div>
      <div style="font-size:14px;color:var(--txm);margin-top:8px">${p.tot} aulas · ${esc(c.duracao)}</div>
      <div class="curso-prog"><i style="width:${p.pct}%"></i></div>
      <div style="font-size:13px;color:var(--txs);margin-top:6px">${p.done}/${p.tot} concluídas</div>
    </div></div>`; }).join('');
  return intro+`<div class="curso-grid">${cards}</div>`;
}
function abrirCurso(id){ _cursoAtual=id; _aulaAtual=null; render(); window.scrollTo(0,0); }
function voltarRede(){ _cursoAtual=null; _aulaAtual=null; _redeView='cursos'; render(); window.scrollTo(0,0); }
function voltarCurso(cid){ _cursoAtual=cid; _aulaAtual=null; render(); window.scrollTo(0,0); }
function abrirAula(cid,mi,ai){ _cursoAtual=cid; _aulaAtual={mi:mi,ai:ai}; render(); window.scrollTo(0,0); }
function toggleAula(cid,mi,ai){ marcarAula(cid,mi,ai,!aulaConcluida(cid,mi,ai)); render(); }

function cargaCurso(c){ let min=0; (c.modulos||[]).forEach(m=>(m.aulas||[]).forEach(a=>{ const mm=parseInt(String(a.dur||'').replace(/\D/g,''),10); if(!isNaN(mm))min+=mm; }));
  if(!min) return c.duracao||''; const h=Math.floor(min/60), r=min%60; return h?(h+'h'+(r?(' '+r+'min'):'')):(min+' min'); }
function gerarCertificado(cid){
  const c=CURSOS.find(x=>x.id===cid); if(!c)return;
  const pr=cursoTotais(c);
  if(pr.pct<100){ toast('Conclua todas as aulas pra emitir o certificado.',4000); return; }
  const nome=(((AUTH&&AUTH.nome)||'').trim())||'Profissional';
  const carga=cargaCurso(c);
  const d=new Date(); const meses=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const dataStr=d.getDate()+' de '+meses[d.getMonth()]+' de '+d.getFullYear();
  const cod='CERT-'+String(cid).toUpperCase().replace(/[^A-Z0-9]/g,'')+'-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  const mods=(c.modulos||[]).map(m=>`<li>${esc(m.titulo)}</li>`).join('');
  const mark='<svg viewBox="0 0 24 24" width="32" height="32"><g fill="none" stroke="#2FA35F" stroke-width="1.6"><path d="M6.5 7.6l5.5 2.8 5.5-2.8M6.5 16.4l5.5-2.8 5.5 2.8M12 10.4v3.2"/></g><g fill="#2FA35F"><circle cx="6.5" cy="7.6" r="2"/><circle cx="17.5" cy="7.6" r="2"/><circle cx="6.5" cy="16.4" r="2"/><circle cx="17.5" cy="16.4" r="2"/><circle cx="12" cy="12" r="2.4"/></g></svg>';
  const html=`<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><title>Certificado - ${esc(c.titulo)}</title><style>
  @page{size:A4 landscape;margin:0}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Georgia,"Times New Roman",serif;color:#1B2A1C;background:#EDEFE9}
  .sheet{width:297mm;height:210mm;padding:13mm;display:flex}
  .frame{flex:1;border:2px solid #2FA35F;border-radius:8px;position:relative;padding:16mm 20mm;display:flex;flex-direction:column;align-items:center;text-align:center;background:#fff}
  .frame:before{content:"";position:absolute;top:5mm;left:5mm;right:5mm;bottom:5mm;border:1px solid #A5D6A7;border-radius:5px;pointer-events:none}
  .brand{display:flex;align-items:center;gap:8px;color:#2FA35F;font-family:Arial,Helvetica,sans-serif;font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:12px}
  .kicker{margin-top:15mm;font-family:Arial,Helvetica,sans-serif;letter-spacing:.32em;text-transform:uppercase;color:#5D7060;font-size:12px}
  h1{font-size:30px;color:#2E7D32;margin-top:4mm;letter-spacing:.04em}
  .lead{margin-top:7mm;color:#5D7060;font-size:15px}
  .nome{font-size:38px;margin:3mm 0;color:#1B2A1C;border-bottom:1px solid #E4E4DF;padding-bottom:4mm;min-width:55%}
  .curso{font-size:20px;font-weight:bold;margin-top:5mm;color:#1B2A1C}
  .meta{margin-top:3mm;color:#5D7060;font-size:14px}
  .mods{margin-top:5mm;max-width:82%}
  .mods b{display:block;text-transform:uppercase;letter-spacing:.14em;font-size:10px;margin-bottom:2mm;color:#9E9E9E;font-family:Arial,Helvetica,sans-serif}
  .mods ul{list-style:none;display:flex;flex-wrap:wrap;gap:2.5mm;justify-content:center}
  .mods li{background:#F5F5F0;border-radius:20px;padding:2mm 4mm;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#5D7060}
  .foot{margin-top:auto;width:100%;display:flex;justify-content:space-between;align-items:flex-end;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#9E9E9E}
  .sig{text-align:center}.sig b{display:block;color:#1B2A1C;font-size:13px;border-top:1px solid #1B2A1C;padding-top:2mm;margin-top:12mm;min-width:55mm}
  </style></head><body><div class="sheet"><div class="frame">
    <div class="brand">${mark}<span>Rede dichava</span></div>
    <div class="kicker">Certificado de Conclusão</div>
    <h1>Certificado</h1>
    <div class="lead">Certificamos que</div>
    <div class="nome">${esc(nome)}</div>
    <div class="lead">concluiu com aproveitamento o curso</div>
    <div class="curso">${esc(c.titulo)}</div>
    <div class="meta">Carga horária de ${esc(carga)} &middot; ${pr.tot} aulas &middot; ${esc(dataStr)}</div>
    <div class="mods"><b>Módulos</b><ul>${mods}</ul></div>
    <div class="foot"><div style="text-align:left">Código: ${cod}<br>Emitido em ${esc(dataStr)}</div>
      <div class="sig"><b>Rede dichava</b>dichava.app</div>
      <div style="text-align:right">Formação em<br>Redução de Danos</div></div>
  </div></div></body></html>`;
  const w=window.open('','_blank'); if(!w){ toast('Permita pop-ups pra abrir o certificado.',5000); return; }
  w.document.write(html); w.document.close();
  try{ w.focus(); }catch(e){}
  setTimeout(()=>{ try{ w.print(); }catch(e){} }, 500);
}
function viewCursoDetalhe(c){
  const p=cursoTotais(c);
  const feito=p.pct===100;
  let html=`<button class="btn ghost sm" onclick="voltarRede()"><i data-ic="caret-left-b"></i>Voltar</button>
    <div class="card" style="padding:0;overflow:hidden;margin:12px 0 14px">
      <div class="curso-capa" style="background:${c.cor};height:120px"><span class="nv">${esc(c.nivel)}</span></div>
      <div style="padding:16px 18px"><h2 style="font-size:20px;margin:0 0 4px">${esc(c.titulo)}</h2>
      <p style="color:var(--txs);font-size:15px;margin:0 0 12px;line-height:1.5">${esc(c.subtitulo)}</p>
      <div class="curso-prog"><i style="width:${p.pct}%"></i></div>
      <div style="font-size:14px;color:var(--txs);margin-top:6px">${p.done} de ${p.tot} aulas concluídas · ${p.pct}%</div></div>
    </div>`;
  if(feito) html+=`<div class="card" style="padding:16px;margin-bottom:14px;background:var(--vf);border-color:var(--vc)">
      <div style="display:flex;align-items:center;gap:12px">
        <span class="rico" style="width:32px;height:32px">${redeIco('cursos')}</span>
        <div><b style="font-size:15.5px;color:var(--ve)">Curso concluído</b><div style="font-size:14px;color:var(--txs);margin-top:2px">Você completou todas as aulas. Emita seu certificado abaixo.</div></div>
      </div>
      <button class="btn" style="width:100%;justify-content:center;margin-top:12px" onclick="gerarCertificado('${c.id}')">Baixar certificado</button>
    </div>`;
  // ementa
  const emenBits=[];
  if(c.sobre) emenBits.push(`<div style="margin-bottom:10px"><b style="font-size:14px;color:var(--txs);">Sobre o curso</b><p style="margin:5px 0 0;font-size:15px;color:var(--txs);line-height:1.55">${esc(c.sobre)}</p></div>`);
  if(c.publico) emenBits.push(`<div style="margin-bottom:10px"><b style="font-size:14px;color:var(--txs);">Para quem é</b><p style="margin:5px 0 0;font-size:15px;color:var(--txs);line-height:1.55">${esc(c.publico)}</p></div>`);
  emenBits.push(`<div><b style="font-size:14px;color:var(--txs);">Formato</b><p style="margin:5px 0 0;font-size:15px;color:var(--txs);line-height:1.55">${p.tot} aulas no seu ritmo, cada uma com apresentação, vídeo e referências. Os vídeos estão sendo gravados; por enquanto você acompanha pelo roteiro. Progresso salvo neste aparelho.</p></div>`);
  html+=`<div class="card" style="padding:16px;margin-bottom:18px">${emenBits.join('')}</div>`;
  // módulos e aulas
  c.modulos.forEach((m,mi)=>{
    html+=`<div class="mod-tt">${esc(m.titulo)}</div>`;
    m.aulas.forEach((a,ai)=>{ const ok=aulaConcluida(c.id,mi,ai);
      html+=`<div class="aula-row" onclick="abrirAula('${c.id}',${mi},${ai})">
        <div class="aula-check ${ok?'ok':''}">${ok?'':''}</div>
        <div class="aula-tt">${esc(a.titulo)}<span class="du">${esc(a.dur)}</span></div>
        <span style="color:var(--txm)"><i data-ic="caret-right-b"></i></span></div>`;
    });
    if(m.ebook){
      html+=`<a class="ebook-row" href="${esc(m.ebook.url)}" target="_blank" rel="noopener">
        <div class="ebook-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v15l-5-3-5 3V5"/><path d="M17 3h1a2 2 0 0 1 2 2v13"/></svg></div>
        <div class="ebook-tt">Ebook do módulo<span class="du">${esc(m.ebook.titulo)}</span></div>
        <span class="ebook-go">Abrir <i data-ic="caret-right-b"></i></span></a>`;
    }
  });
  // referências
  if(c.referencias&&c.referencias.length){
    html+=`<div class="mod-tt">Para se aprofundar</div>
      <div class="card" style="padding:14px 16px">
      <p style="font-size:14px;color:var(--txm);margin:0 0 10px;line-height:1.5">Este curso é uma introdução. Pra ir além, vale conhecer o trabalho de quem é referência em redução de danos no Brasil:</p>
      <div style="display:flex;flex-direction:column;gap:8px">
      ${c.referencias.map(r=>`<a href="${r.url}" target="_blank" rel="noopener" style="font-size:15px;font-weight:600;color:var(--v);text-decoration:none">${esc(r.nome)} <i data-ic="caret-right-b"></i></a>`).join('')}
      </div></div>`;
  }
  return html;
}
function viewAula(c){
  const mi=_aulaAtual.mi, ai=_aulaAtual.ai;
  const m=c.modulos[mi]; const a=m&&m.aulas[ai];
  if(!a){ _aulaAtual=null; return viewCursoDetalhe(c); }
  const ok=aulaConcluida(c.id,mi,ai);
  const flat=[]; c.modulos.forEach((mm,x)=>mm.aulas.forEach((aa,y)=>flat.push({mi:x,ai:y})));
  const idx=flat.findIndex(f=>f.mi===mi&&f.ai===ai);
  const prev=idx>0?flat[idx-1]:null; const next=idx<flat.length-1?flat[idx+1]:null;
  let nav=`<div style="display:flex;gap:10px;margin-top:24px">`;
  nav+= prev?`<button class="btn ghost" style="flex:1;justify-content:center" onclick="abrirAula('${c.id}',${prev.mi},${prev.ai})"><i data-ic="caret-left-b"></i>Anterior</button>`:'';
  nav+= next?`<button class="btn" style="flex:2;justify-content:center" onclick="marcarAula('${c.id}',${mi},${ai},1);abrirAula('${c.id}',${next.mi},${next.ai})">Concluir e continuar <i data-ic="caret-right-b"></i></button>`
            :`<button class="btn" style="flex:2;justify-content:center" onclick="marcarAula('${c.id}',${mi},${ai},1);voltarCurso('${c.id}')">Concluir curso</button>`;
  nav+=`</div>`;
  const toggle=`<button class="btn ghost sm" style="margin-top:14px" onclick="toggleAula('${c.id}',${mi},${ai})">${ok?'Concluída (toque pra desmarcar)':'Marcar como concluída'}</button>`;
  const apres=a.apresentacao?`<div class="aula-apres">${esc(a.apresentacao)}</div>`:'';
  let corpo;
  if(a.video){
    corpo=`<div class="aula-video"><video controls playsinline preload="metadata" src="${a.video}" style="width:100%;border-radius:14px;background:#000;display:block"></video></div>`;
    if(a.roteiro) corpo+=`<details class="aula-transcri"><summary>Ver transcrição da aula</summary><div class="aula-body" style="margin-top:10px">${a.roteiro}</div></details>`;
  } else {
    corpo=`<div class="roteiro-box"><div class="roteiro-tag">${redeIco('roteiro')}Roteiro do vídeo · gravação em breve</div><div class="aula-body">${a.roteiro||''}</div></div>`;
  }
  const refs=refsHtml(a.referencias);
  return `<button class="btn ghost sm" onclick="voltarCurso('${c.id}')"><i data-ic="caret-left-b"></i>${esc(c.titulo)}</button>
    <h2 style="font-size:21px;margin:14px 0 4px">${esc(a.titulo)}</h2>
    <div style="font-size:14px;color:var(--txm);margin-bottom:18px">${esc(m.titulo)} · ${esc(a.dur)}</div>
    ${apres}
    ${corpo}
    ${refs}
    ${toggle}
    ${nav}`;
}
// ===== ADICIONAR À TELA INICIAL (instalar o PWA) =====
let _deferredPrompt=null;
window.addEventListener('beforeinstallprompt',(e)=>{ e.preventDefault(); _deferredPrompt=e; });
function ehStandalone(){ try{ return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true; }catch(e){ return false; } }
async function instalarApp(){
  if(ehStandalone()){ toast('O app já está na sua tela inicial'); return; }
  if(_deferredPrompt){
    _deferredPrompt.prompt();
    try{ await _deferredPrompt.userChoice; }catch(e){}
    _deferredPrompt=null;
    return;
  }
  const iOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
  openModal(`<div class="modal"><div class="modal-head"><h3>Adicionar à tela inicial</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body" style="font-size:15.5px;line-height:1.6;color:var(--txs)">
      ${iOS?`<p>No iPhone, use o <b>Safari</b>. Se você abriu pelo link de dentro do WhatsApp ou Instagram, toque nos três pontos e em "Abrir no navegador".</p>
        <ol style="margin:12px 0 0 18px;padding:0;display:flex;flex-direction:column;gap:8px">
          <li>Toque no ícone de compartilhar embaixo, o quadrado com a seta pra cima.</li>
          <li>Role a lista e toque em "Adicionar à Tela de Início".</li>
          <li>Toque em "Adicionar".</li>
        </ol>`:`<p>No Android, use o <b>Chrome</b>.</p>
        <ol style="margin:12px 0 0 18px;padding:0;display:flex;flex-direction:column;gap:8px">
          <li>Toque nos três pontinhos no canto de cima.</li>
          <li>Toque em "Adicionar à tela inicial" (às vezes aparece como "Instalar aplicativo").</li>
          <li>Confirme em "Adicionar".</li>
        </ol>`}
      <p style="margin-top:12px;font-size:14px;color:var(--txm)">Depois o dichava abre como um app, em tela cheia.</p>
    </div>
    <div class="modal-foot"><button class="btn" onclick="closeModal()">Entendi</button></div>
  </div>`);
}
// ===== EXCLUIR CONTA (self-service, com dupla confirmação e motivo) =====
function abrirExcluirConta(){
  if(_DEMO){ toast('Não disponível na demonstração.',1); return; }
  if(!_SB||!AUTH){ toast('Sem conexão.',1); return; }
  openModal(`<div class="modal"><div class="modal-head"><h3 style="color:var(--er,#C62828)">Excluir minha conta</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body" style="font-size:15.5px;line-height:1.6;color:var(--txs)">
      <div style="background:#FFF0F0;border:1px solid #f2c7c7;border-radius:12px;padding:12px 14px;margin-bottom:14px;color:#8a2b2b">
        <b>Esta ação é permanente e não pode ser desfeita.</b><br>
        Vamos apagar <b>tudo</b>: sua conta, seu perfil público, sua agenda, seus pacientes, prontuários, financeiro e documentos.
      </div>
      <p style="margin-bottom:8px">Antes de continuar, baixe uma cópia dos seus dados. Você também faz isso em Configurações, em "Backup e exportação".</p>
      <button class="btn ghost sm" onclick="exportar()" style="margin-bottom:16px"><i data-ic="download-simple"></i>Baixar backup completo (JSON)</button>
      <div class="field"><label>Por que você está saindo? (obrigatório)</label><textarea id="exc-motivo" style="min-height:80px" placeholder="Seu retorno ajuda a melhorar o dichava"></textarea></div>
      <div class="field"><label>Digite EXCLUIR para confirmar</label><input id="exc-word" placeholder="EXCLUIR" autocomplete="off"></div>
      <label style="display:flex;gap:9px;align-items:flex-start;cursor:pointer;font-size:15px"><input type="checkbox" id="exc-chk" style="margin-top:3px;flex-shrink:0"><span>Entendo que minha conta e todos os meus dados serão apagados para sempre.</span></label>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn danger" id="exc-btn" onclick="confirmarExcluirConta()">Excluir minha conta</button></div>
  </div>`);
}
async function confirmarExcluirConta(){
  const motivo=(document.getElementById('exc-motivo')?.value||'').trim();
  const word=(document.getElementById('exc-word')?.value||'').trim().toUpperCase();
  const chk=document.getElementById('exc-chk');
  if(!motivo){ toast('Conte rapidamente o motivo.',1); return; }
  if(word!=='EXCLUIR'){ toast('Digite EXCLUIR (em maiúsculas) para confirmar.',1); return; }
  if(!chk||!chk.checked){ toast('Marque a caixa de confirmação.',1); return; }
  // segunda confirmação, nativa, pra evitar exclusão sem querer
  if(!confirm('Tem certeza absoluta? Isso apaga sua conta e TODOS os dados agora, sem como recuperar.')) return;
  const btn=document.getElementById('exc-btn'); if(btn){ btn.disabled=true; btn.textContent='Excluindo…'; }
  try{
    const {error}=await _SB.rpc('excluir_minha_conta',{p_motivo:motivo});
    if(error) throw error;
    try{ await _SB.auth.signOut(); }catch(e){}
    try{ localStorage.clear(); }catch(e){}
    alert('Sua conta foi excluída. Sentimos muito pela sua saída.');
    location.href='/';
  }catch(e){
    if(btn){ btn.disabled=false; btn.textContent='Excluir minha conta'; }
    toast('Não consegui excluir. Tenta de novo.',5000);
  }
}
/* ===== CÓDIGOS PREMIUM (presentear pacientes) ===== */
async function abrirCodigosPremium(){
  const caps=meusCaps();
  if(!caps.codigos){
    openModal(`<div class="modal"><div class="modal-head"><h3>Códigos premium</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
      <div class="modal-body"><div class="card" style="text-align:center;padding:22px">
        <div style="font-size:15px;font-weight:800;margin-bottom:8px">Recurso dos planos Profissional e Clínica</div>
        <p style="color:var(--txs);font-size:15px">Presenteie seus pacientes com o <b>dichava premium</b>. O plano <b>Profissional</b> inclui 10 códigos e o <b>Clínica</b>, 25. Faça um upgrade pra liberar.</p>
      </div></div></div>`);
    return;
  }
  openModal(`<div class="modal wide"><div class="modal-head"><h3>Códigos premium</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body" id="cod-body"><div class="card empty"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div></div></div>`);
  try{
    const {data,error}=await _SB.rpc('gerar_codigos_premium');
    if(error)throw error;
    renderCodigos(data);
  }catch(e){ document.getElementById('cod-body').innerHTML='<div class="card empty">Não consegui carregar.<br><small style="color:var(--txm)">'+esc(e.message||'')+'. Rodou o planos-recursos-setup.sql?</small></div>'; }
}
function renderCodigos(d){
  const cods=(d&&d.codigos)||[]; const usados=cods.filter(c=>c.usado_por).length;
  document.getElementById('cod-body').innerHTML=`
    <p style="color:var(--txs);font-size:15px;margin:0 2px 12px">Presenteie pacientes com o <b>premium</b> (1 ano). ${usados} de ${cods.length} usados.</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${cods.map(c=>`<div class="eq-code" style="border-style:solid;${c.usado_por?'opacity:.5':''}">
        <b style="flex:1;font-family:monospace">${esc(c.codigo)}</b>
        ${c.usado_por?'<span class="chip" style="background:var(--vf);color:var(--ve);font-size:13px;padding:2px 8px;border-radius:20px">usado</span>':`<button class="btn sm ghost cp" onclick="compartilharCodigo('${esc(c.codigo)}')">Compartilhar</button>`}
      </div>`).join('')}
    </div>
    <p style="color:var(--txm);font-size:14px;margin-top:14px">Cada código dá 1 ano de premium e só pode ser usado uma vez. O paciente resgata em <b>Premium, Tenho um código</b> no app.</p>`;
}
function compartilharCodigo(cod){
  const msg='Ganhei um presente pra você no dichava.app Use o código '+cod+' pra ativar 1 ano de premium. Baixe em https://dichava.app';
  if(navigator.share){ navigator.share({text:msg}).catch(()=>{}); }
  else { try{ navigator.clipboard.writeText(msg); toast('Mensagem copiada'); }catch(e){ toast(cod); } }
}
/* ===== SUPORTE (lado do profissional) ===== */
let _supPollP=null, _supSig=undefined, _supN=0;
// ===== FAQ / Pré-atendimento — perguntas e respostas por ferramenta do painel =====
const SUP_FAQ=[
  {t:'Conta, plano e pagamento', ic:'<i data-ic="wallet"></i>', q:[
    {p:'Como libero meu acesso ao painel?',r:'Após o cadastro, seu acesso fica "em análise". É só falar com a gente (WhatsApp ou aqui no chat), combinar o pagamento do plano escolhido e assim que confirmarmos, liberamos na hora. Você também pode enviar o comprovante pelo botão na tela de análise.'},
    {p:'Onde envio o comprovante de pagamento?',r:'Na tela "acesso em análise" (logo após o login, antes de liberar) tem o botão "Enviar comprovante de pagamento". Se já estiver com o painel liberado, mande por aqui mesmo.'},
    {p:'Como troco de plano?',r:'Nos conte por aqui qual plano você quer (Essencial, Profissional ou Clínica) que ajustamos pra você. O Profissional acrescenta agendamento online, lembretes automáticos, assistente de IA no prontuário, relatórios e destaque no diretório. O Clínica ainda inclui equipe compartilhada (até 5 profissionais).'},
    {p:'Minha assinatura expirou, e agora?',r:'Quando o período acaba, o painel pede renovação. É só combinar o novo pagamento com a gente que reativamos o acesso na hora, sem perder nenhum dado.'},
  ]},
  {t:'Agenda e agendamento online', ic:'<i data-ic="calendar-blank"></i>', q:[
    {p:'Como marco uma consulta?',r:'Em Agenda, toque em "Novo" (ou no dia desejado) e preencha paciente, horário, tipo e valor. O que estiver marcado pra hoje aparece automaticamente na Visão geral.'},
    {p:'Como configuro meus horários disponíveis online?',r:'Em Configurações, Disponibilidade online, defina os dias e faixas de horário. Esses horários é que aparecem pro paciente quando ele acessa seu link de agendamento.'},
    {p:'Onde está meu link de agendamento?',r:'Na aba Equipe (ou no seu perfil) tem o link dichava.app/agendar/?c=SEUCODIGO. Compartilhe na bio do Instagram e no WhatsApp. O paciente pede um horário e você confirma na Agenda.'},
    {p:'Um paciente pediu horário, como confirmo?',r:'A solicitação aparece na Agenda e em Mensagens com um aviso. É só tocar em Confirmar (ou Recusar). Ao confirmar, o horário entra na sua agenda.'},
  ]},
  {t:'Pacientes e prontuários', ic:'<i data-ic="users-three"></i>', q:[
    {p:'Como cadastro um paciente?',r:'Na aba Pacientes, toque em "Novo" e preencha os dados. Depois você pode abrir o paciente e adicionar prontuários (registros clínicos) na linha do tempo dele.'},
    {p:'Como escrevo um prontuário?',r:'Abra o paciente e toque em novo registro. Você escreve anamnese, evolução, condutas. Tudo fica organizado por data. Em Prontuários você vê o histórico completo.'},
    {p:'O que são as escalas clínicas?',r:'No prontuário você pode aplicar escalas (AUDIT, PHQ-9, GAD-7, DAST-10) com pontuação automática e acompanhar a evolução ao longo do tempo.'},
  ]},
  {t:'Caixa e financeiro', ic:'<i data-ic="currency-circle-dollar"></i>', q:[
    {p:'Como o caixa é preenchido?',r:'Ao marcar uma consulta como Atendida + Paga, uma entrada é lançada no caixa automaticamente. Você também pode lançar entradas e saídas manualmente na aba Caixa.'},
    {p:'O que é "A receber"?',r:'É a soma das consultas marcadas como atendidas mas ainda não pagas. Assim você não perde de vista o que falta receber.'},
    {p:'Consigo ver um relatório financeiro?',r:'Sim. Na aba Caixa você vê faturamento do mês, saídas e saldo. Há também o relatório financeiro com o resumo do período.'},
  ]},
  {t:'Documentos e assinatura', ic:'<i data-ic="file-text"></i>', q:[
    {p:'Como emito um recibo ou atestado?',r:'Na aba Documentos (menu Mais), escolha o tipo (recibo, declaração, atestado, parecer, encaminhamento), preencha e toque em "Salvar e gerar". Abre pronto pra imprimir/salvar em PDF.'},
    {p:'Como coloco minha assinatura nos documentos?',r:'Em Configurações, Assinatura digital, desenhe ou envie uma imagem da sua assinatura. Ela aparece automaticamente acima da linha em todo documento que você emitir.'},
    {p:'Tem modelos prontos de relatório?',r:'Sim. Ao emitir um Parecer/Relatório, há modelos por especialidade (Psicologia, Psiquiatria, Serviço Social, Redução de danos, Encerramento) que preenchem um texto-base editável.'},
  ]},
  {t:'Meu perfil público', ic:'<i data-ic="identification-card"></i>', q:[
    {p:'Como apareço na rede de profissionais do app?',r:'Em Meu perfil, preencha tipo, bio, especialidades, modalidade, foto e capa, e envie para aprovação. Após aprovarmos, seu perfil aparece no diretório do app pros pacientes.'},
    {p:'Por que meu perfil está "em análise"?',r:'Todo perfil público passa por uma aprovação rápida antes de aparecer na rede, pra garantir a qualidade. Assim que revisarmos, ele é publicado.'},
    {p:'O que é o selo Destaque?',r:'Nos planos Profissional e Clínica, seu perfil ganha um selo Destaque e aparece no topo da lista de profissionais do app.'},
  ]},
  {t:'Link na bio', ic:'<i data-ic="link-simple"></i>', q:[
    {p:'Como monto meu "link na bio"?',r:'No painel há o construtor do link na bio (estilo Linktree): foto, fundo, cores, fontes, títulos e links, com prévia ao vivo. Publique e use o link na bio do Instagram.'},
  ]},
  {t:'Equipe e clínica compartilhada', ic:'<i data-ic="users-three"></i>', q:[
    {p:'Como convido outros profissionais?',r:'A equipe compartilhada é um recurso do plano Clínica (até 5 profissionais). Na aba Equipe você copia o código e o profissional entra por ele, passando a ver a mesma agenda, pacientes e caixa.'},
    {p:'Meu plano não deixa convidar, por quê?',r:'Essencial e Profissional são individuais (1 profissional). Pra ter equipe na mesma clínica, faça upgrade pro plano Clínica.'},
  ]},
  {t:'Mensagens e backup', ic:'<i data-ic="gear-six"></i>', q:[
    {p:'Como converso com meus pacientes?',r:'Na aba Mensagens você vê as conversas iniciadas pelos pacientes pelo app e responde por ali mesmo, em tempo real.'},
    {p:'Meus dados estão seguros? Como faço backup?',r:'Seus dados ficam salvos com segurança ligados à sua conta. Em Configurações você exporta um backup completo (JSON) e os prontuários em PDF quando quiser.'},
  ]},
];
function abrirSuporteProf(){
  if(!_SB||!AUTH){ toast('Sem conexão',1); return; }
  openModal(`<div class="modal"><div class="modal-head"><div class="avatar" style="background:#FFC463;color:#fff">S</div><div style="flex:1"><h3 style="margin:0">Central de ajuda</h3><div style="font-size:14px;color:var(--txm)">dichava · pré-atendimento</div></div><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="fecharSuporteProf()"><i data-ic="x-b"></i></button></div>
    <div id="sup-root"></div></div>`);
  supHome();
}
function fecharSuporteProf(){ clearInterval(_supPollP); _supPollP=null; closeModal(); }
function supHome(){
  clearInterval(_supPollP); _supPollP=null;
  const root=document.getElementById('sup-root'); if(!root)return;
  root.innerHTML=`<div style="padding:16px;max-height:64vh;overflow-y:auto">
    <p style="font-size:15px;color:var(--txs);margin:0 2px 14px">Sobre o que é sua dúvida? Escolha um tópico. A maioria se resolve na hora.</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${SUP_FAQ.map((t,i)=>`<button class="sup-item" onclick="supTopico(${i})"><span style="font-size:18px">${t.ic}</span><span style="flex:1;text-align:left">${esc(t.t)}</span><span style="color:var(--txm)"><i data-ic="caret-right-b"></i></span></button>`).join('')}
    </div>
    <button class="btn ghost" style="width:100%;justify-content:center;margin-top:14px" onclick="supChatHumano()">Falar com um atendente</button>
  </div>`;
}
function supTopico(i){
  const t=SUP_FAQ[i]; const root=document.getElementById('sup-root'); if(!t||!root)return;
  root.innerHTML=`<div style="padding:16px;max-height:64vh;overflow-y:auto">
    <button class="sup-back" onclick="supHome()"><i data-ic="arrow-left-b"></i>Todos os tópicos</button>
    <div style="font-size:16px;font-weight:800;margin:6px 2px 12px">${t.ic} ${esc(t.t)}</div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${t.q.map((qa,j)=>`<button class="sup-item" onclick="supResposta(${i},${j})"><span style="flex:1;text-align:left">${esc(qa.p)}</span><span style="color:var(--txm)"><i data-ic="caret-right-b"></i></span></button>`).join('')}
    </div>
    <button class="btn ghost" style="width:100%;justify-content:center;margin-top:14px" onclick="supChatHumano()">Não achei minha dúvida, falar com atendente</button>
  </div>`;
}
function supResposta(i,j){
  const qa=SUP_FAQ[i].q[j]; const root=document.getElementById('sup-root'); if(!qa||!root)return;
  root.innerHTML=`<div style="padding:16px;max-height:64vh;overflow-y:auto">
    <button class="sup-back" onclick="supTopico(${i})"><i data-ic="arrow-left-b"></i>${esc(SUP_FAQ[i].t)}</button>
    <div style="font-size:15px;font-weight:800;margin:8px 2px 10px">${esc(qa.p)}</div>
    <div style="background:var(--cin);border-radius:12px;padding:14px;font-size:15.5px;line-height:1.6;color:var(--tx)">${esc(qa.r)}</div>
    <div style="text-align:center;margin-top:16px;font-size:15px;color:var(--txs)">Isso resolveu?</div>
    <div style="display:flex;gap:8px;margin-top:8px">
      <button class="btn" style="flex:1;justify-content:center" onclick="supResolvido()">Sim, obrigado</button>
      <button class="btn ghost" style="flex:1;justify-content:center" onclick="supChatHumano()">Não, falar com atendente</button>
    </div>
  </div>`;
}
function supResolvido(){ toast('Que bom! Qualquer coisa, estamos aqui'); fecharSuporteProf(); }
function supChatHumano(){
  const root=document.getElementById('sup-root'); if(!root)return;
  root.innerHTML=`<button class="sup-back" style="margin:12px 0 0 16px" onclick="supHome()"><i data-ic="arrow-left-b"></i>Central de ajuda</button>
    <div id="supp-scroll" style="height:46vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;background:var(--cin);padding:14px;margin-top:10px"></div>
    <div class="modal-foot" style="gap:8px"><textarea id="supp-input" rows="1" placeholder="Descreva sua dúvida pro atendente…" style="flex:1;resize:none;max-height:100px;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font-family:inherit;background:var(--bg)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();enviarSuporteProf();}"></textarea><button class="btn" onclick="enviarSuporteProf()">Enviar</button></div>`;
  _supSig=undefined; _supN=0; carregarSuppMsgs(true); marcarSuppLidas();
  clearInterval(_supPollP); _supPollP=setInterval(()=>carregarSuppMsgs(false),4000);
}
async function carregarSuppMsgs(scroll){
  if(!_SB||!AUTH)return;
  try{
    const {data}=await _SB.from('suporte_mensagens').select('*').eq('prof_id',AUTH.id).order('criado_em',{ascending:true});
    const sc=document.getElementById('supp-scroll'); if(!sc)return;
    const arr=data||[]; const sig=arr.length+'|'+(arr.length?arr[arr.length-1].criado_em:'');
    if(!scroll && sig===_supSig) return; // polling sem novidade: não mexe na leitura
    const novaMsg=_supSig!==undefined && sig!==_supSig && arr.length>_supN;
    const perto=(sc.scrollHeight - sc.scrollTop - sc.clientHeight) < 80;
    const prevTop=sc.scrollTop; _supSig=sig; _supN=arr.length;
    sc.innerHTML=arr.map(m=>{const mine=m.remetente==='prof';const h=new Date(m.criado_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});return `<div style="max-width:80%;padding:9px 13px;border-radius:15px;font-size:15.5px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:var(--sh);${mine?'align-self:flex-end;background:var(--v);color:#fff;border-bottom-right-radius:5px':'align-self:flex-start;background:var(--card);border-bottom-left-radius:5px'}">${esc(m.texto)}<div style="font-size:12.5px;opacity:.6;text-align:right;margin-top:3px">${h}</div></div>`;}).join('')||'<div style="margin:auto;color:var(--txm);font-size:15px;text-align:center;padding:0 20px">Escreva sua dúvida que um atendente responde por aqui.</div>';
    if(scroll || (novaMsg && perto)) sc.scrollTop=sc.scrollHeight; else sc.scrollTop=prevTop;
  }catch(e){ const sc=document.getElementById('supp-scroll'); if(sc)sc.innerHTML='<div style="margin:auto;color:var(--txm);font-size:15px">Suporte indisponível. Rode o suporte-setup.sql.</div>'; }
}
async function enviarSuporteProf(){
  const inp=document.getElementById('supp-input'); const t=(inp.value||'').trim(); if(!t)return;
  inp.value='';
  try{ await _SB.from('suporte_mensagens').insert({prof_id:AUTH.id,remetente:'prof',texto:t,lida_prof:true}); await carregarSuppMsgs(true); }
  catch(e){ toast('Erro ao enviar',1); inp.value=t; }
}
async function marcarSuppLidas(){ try{ await _SB.from('suporte_mensagens').update({lida_prof:true}).eq('prof_id',AUTH.id).eq('remetente','suporte'); }catch(e){} }
// Blindagem anti-autofill: nenhum campo do painel deve ser preenchido pelo
// gerenciador de senha do navegador (evita expor a senha em campos de texto).
// Não toca na tela de login, que já tem a própria proteção.
function blindarInput(el){
  if(!el || el.dataset.af) return;
  const ty=(el.type||'text').toLowerCase();
  if(ty==='password'||ty==='checkbox'||ty==='radio'||ty==='file'||ty==='range'||ty==='color'||ty==='date'||ty==='datetime-local'||ty==='time'||ty==='month'||ty==='week') return;
  if(el.list) return; // campos com datalist têm autocomplete próprio
  el.dataset.af='1';
  el.setAttribute('autocomplete','off'); el.setAttribute('autocorrect','off');
  el.setAttribute('autocapitalize','off'); el.setAttribute('spellcheck','false');
  el.setAttribute('data-lpignore','true'); el.setAttribute('data-1p-ignore','');
  el.setAttribute('readonly',''); // bloqueia o autofill no load; libera ao focar/clicar
  const off=()=>{ el.removeAttribute('readonly'); el.removeEventListener('focus',off); el.removeEventListener('pointerdown',off); };
  el.addEventListener('focus',off); el.addEventListener('pointerdown',off);
}
function blindarAutofill(root){ try{ (root||document.getElementById('view')||document).querySelectorAll('input:not([data-af])').forEach(blindarInput); }catch(e){} }
/* async: envolve uma ação numa operação "ocupada" — desabilita o botão,
   mostra progresso imediato, evita duplo clique e sempre reabilita no fim. */
async function runBusy(btn, busyLabel, fn){
  if(!btn) return (typeof fn==='function'?fn():undefined);
  if(btn.dataset.busy==='1') return;                 // já em andamento: ignora duplo clique
  const orig=btn.innerHTML, wOrig=btn.style.width;
  btn.style.width=btn.offsetWidth+'px';              // trava a largura pra não "pular"
  btn.dataset.busy='1'; btn.disabled=true;
  btn.innerHTML='<span class="spin" style="width:16px;height:16px;border-width:2px;vertical-align:-3px"></span> '+(busyLabel||'Salvando…');
  try{ return await fn(); }
  finally{ btn.disabled=false; btn.dataset.busy=''; btn.innerHTML=orig; btn.style.width=wOrig; }
}
function skelForm(){
  const bar=w=>`<div class="skel skel-row" style="width:${w}"></div>`;
  return `<div class="card" style="max-width:560px" aria-busy="true" role="status" aria-label="Carregando">
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px">
      <div class="skel" style="width:64px;height:64px;border-radius:50%;flex:none"></div>
      <div style="flex:1">${bar('55%')}${bar('35%')}</div>
    </div>
    ${bar('28%')}${bar('92%')}${bar('28%')}${bar('92%')}${bar('28%')}${bar('70%')}
  </div>`;
}
function skelList(n){ n=n||4; let rows='';
  for(let i=0;i<n;i++) rows+=`<div class="skel-card"><div style="display:flex;gap:12px;align-items:center"><div class="skel" style="width:44px;height:44px;border-radius:50%;flex:none"></div><div style="flex:1"><div class="skel skel-row" style="width:45%;margin-top:0"></div><div class="skel skel-row" style="width:75%"></div></div></div></div>`;
  return `<div aria-busy="true" role="status" aria-label="Carregando">${rows}</div>`;
}
function render(){
  try{ if(REDE_VISIVEL){ const _nr=document.getElementById('nav-rede'); if(_nr&&_nr.style.display==='none') _nr.style.display=''; } }catch(e){}
  const [t,s]=TITLES[route]||['',''];
  $('#pg-title').textContent=t; $('#pg-sub').textContent=s;
  const v=$('#view');
  if(route==='dash') { v.innerHTML=viewDash(); try{renderChecklist();}catch(e){} }
  else if(route==='agenda') v.innerHTML=viewAgenda();
  else if(route==='pacientes') v.innerHTML=viewPacientes();
  else if(route==='prontuarios') v.innerHTML=viewProntuarios();
  else if(route==='caixa') v.innerHTML=viewCaixa();
  else if(route==='projecao') { v.innerHTML=viewProjecao(); }
  else if(route==='documentos') v.innerHTML=viewDocumentos();
  else if(route==='divulgacao') v.innerHTML=viewDivulgacao();
  else if(route==='rede') v.innerHTML=viewRede();
  else if(route==='contratos') { v.innerHTML=viewContratos(); carregarContratos(); }
  else if(route==='mensagens') { v.innerHTML=viewMensagens(); carregarConversas(); }
  else if(route==='perfil') { v.innerHTML=skelForm(); carregarPerfil(); }
  else if(route==='equipe') v.innerHTML=viewEquipe();
  else if(route==='guia') v.innerHTML = _guiaTool ? guiaDetalhe(_guiaTool) : guiaExplorer();
  else if(route==='config') { v.innerHTML=viewConfig(); try{initAssinPad();}catch(e){} try{atualizarPushBtn();}catch(e){} try{carregarHorarioAtend();}catch(e){} }
  try{blindarAutofill(v);}catch(e){}
  updateBadges();
  if(!_DEMO) try{ mostrarBannerEvento(); }catch(e){}
}
function updateBadges(){
  const hoje=DB.agendamentos.filter(a=>a.data===todayISO()&&a.status!=='cancelado').length;
  const b=$('#badge-agenda'); b.textContent=hoje||''; b.style.display=hoje?'':'none';
}

/* =============== VISÃO GERAL =============== */
function viewDash(){
  const t=todayISO();
  const hoje=DB.agendamentos.filter(a=>a.data===t&&a.status!=='cancelado').sort((a,b)=>a.hora.localeCompare(b.hora));
  const mes=t.slice(0,7);
  const entradasMes=DB.financeiro.filter(f=>f.tipo==='entrada'&&f.data.startsWith(mes)&&meuReg(f)).reduce((s,f)=>s+ +f.valor,0);
  const saidasMes=DB.financeiro.filter(f=>f.tipo==='saida'&&f.data.startsWith(mes)&&meuReg(f)).reduce((s,f)=>s+ +f.valor,0);
  const aReceber=DB.agendamentos.filter(a=>a.status==='atendido'&&!a.pago&&meuReg(a)).reduce((s,a)=>s+ +a.valor,0);
  const ativos=DB.pacientes.filter(p=>(p.status||'ativo')!=='inativo').length;

  let kpis=`<div class="grid kpis">
    <div class="card kpi"><div class="ic-bg"><i data-ic="calendar-blank"></i></div><div class="lbl">Consultas hoje</div><div class="val">${hoje.length}</div><div class="dl">${hoje.filter(a=>a.status==='atendido').length} atendida(s)</div></div>
    <div class="card kpi"><div class="ic-bg">$</div><div class="lbl">Faturamento do mês</div><div class="val" style="color:var(--ve)">${brl(entradasMes)}</div><div class="dl">Saídas: ${brl(saidasMes)}</div></div>
    <div class="card kpi"><div class="ic-bg"><i data-ic="scales"></i></div><div class="lbl">Saldo do mês</div><div class="val" style="color:${entradasMes-saidasMes>=0?'var(--ve)':'var(--er)'}">${brl(entradasMes-saidasMes)}</div><div class="dl">Entradas − saídas</div></div>
    <div class="card kpi"><div class="ic-bg">${CIC.pacientes}</div><div class="lbl">Pacientes</div><div class="val">${ativos}</div><div class="dl">A receber: ${brl(aReceber)}</div></div>
  </div>`;

  let ag = hoje.length ? `<div class="card"><div class="tbl-wrap"><table>
    <thead><tr><th>Hora</th><th>Paciente</th><th>Tipo</th><th>Status</th><th></th></tr></thead><tbody>
    ${hoje.map(a=>{const st=STATUS[a.status];return `<tr onclick="openAgendamento('${a.id}')" style="cursor:pointer">
      <td class="mono"><b>${a.hora}</b></td>
      <td><div class="cell-user"><div class="avatar">${initials(pacNome(a.pacienteId))}</div><div>${esc(pacNome(a.pacienteId))}</div></div></td>
      <td>${esc(a.tipo)}</td>
      <td><span class="chip ${st.c}">${st.l}</span></td>
      <td style="text-align:right"><span class="chip g">${brl(a.valor)}</span></td>
    </tr>`}).join('')}
    </tbody></table></div></div>`
    : `<div class="card empty"><div class="big"><i data-ic="calendar-blank"></i></div><b>Sem consultas hoje</b>Aproveite para organizar prontuários ou o caixa.</div>`;

  // próximos dias
  const prox=DB.agendamentos.filter(a=>a.data>t&&a.status!=='cancelado').sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora)).slice(0,5);
  let proxHtml = prox.length? `<div class="card"><div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Hora</th><th>Paciente</th><th>Tipo</th></tr></thead><tbody>
    ${prox.map(a=>`<tr onclick="openAgendamento('${a.id}')" style="cursor:pointer"><td>${fmtDate(a.data)}</td><td class="mono">${a.hora}</td><td>${esc(pacNome(a.pacienteId))}</td><td>${esc(a.tipo)}</td></tr>`).join('')}
    </tbody></table></div></div>` : `<div class="card empty"><b>Nada agendado à frente</b>Use o botão “Novo” para marcar.</div>`;

  // aniversariantes do mês
  const mm=t.slice(5,7);
  const hojeDD=t.slice(8,10);
  const aniv=DB.pacientes.filter(p=>p.nascimento&&p.nascimento.slice(5,7)===mm)
    .sort((a,b)=>a.nascimento.slice(8,10).localeCompare(b.nascimento.slice(8,10)));
  let anivHtml = aniv.length ? `<div class="card" style="padding:15px 16px;margin-bottom:6px;border:1.5px solid #E6B84D">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:11px">
      <svg viewBox="0 0 24 24" fill="none" stroke="#D79A1E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:24px;height:24px;flex:none"><path d="M4 20h16"/><path d="M5 20v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6"/><path d="M4 15c1.4 1.3 3 1.3 4.5 0s3-1.3 4.5 0 3 1.3 4.5 0"/><path d="M12 8V6"/><circle cx="12" cy="4.4" r="1"/></svg>
      <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15.5px">Aniversariantes do mês</div><div style="font-size:14px;color:var(--txm)">Mande os parabéns pra quem você cuida.</div></div>
      <span style="font-size:14px;color:var(--txm);font-weight:700;flex:none">${aniv.length}</span>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">${aniv.map(p=>{
      const dd=p.nascimento.slice(8,10); const isHoje=dd===hojeDD;
      const tel=(p.telefone||'').replace(/\D/g,''); const num=tel?(tel.length<=11?('55'+tel):tel):'';
      const msg='Feliz aniversário, '+(p.nome||'').split(' ')[0]+'! Que seu dia seja leve e cheio de cuidado. Um abraço.';
      const wa=num?`<a class="btn sm" style="text-decoration:none" href="https://wa.me/${num}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Enviar parabéns</a>`:`<span style="font-size:13px;color:var(--txm);align-self:center">sem telefone</span>`;
      const id=idade(p.nascimento);
      return `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:${isHoje?'rgba(230,184,77,.24)':'rgba(230,184,77,.1)'};border-radius:12px;padding:9px 12px">
        <div style="min-width:0"><b>${esc(p.nome)}</b> <span style="color:var(--txm);font-size:14px">· ${dd}/${mm}${id!=null?' · '+id+' anos':''}</span>${isHoje?' <span style="background:#E6B84D;color:#3a2c05;font-size:12.5px;font-weight:800;border-radius:999px;padding:2px 8px;margin-left:4px">hoje</span>':''}</div>
        <div style="display:flex;gap:6px;flex:none;align-items:center">${wa}<button class="btn ghost sm" onclick="openPaciente('${p.id}')">Ver</button></div>
      </div>`;
    }).join('')}</div>
  </div>` : '';

  return `<div id="checklist-box"></div>` + portalAlertHTML() + kpis + anivHtml
    + `<div class="sec-title">Agenda de hoje <span class="grow"></span><button class="btn sm ghost" onclick="go('agenda')">Ver agenda</button></div>`+ag
    + `<div class="sec-title">Próximas consultas</div>`+proxHtml;
}
/* ===== Checklist "Comece por aqui" (primeiros passos) ===== */
async function renderChecklist(){
  const box=document.getElementById('checklist-box'); if(!box||!AUTH)return;
  try{ if(localStorage.getItem('dr_checklist_done_'+AUTH.id)==='1'){ box.innerHTML=''; return; } }catch(e){}
  // estado de cada passo
  let perfilOk=false, temAgenda=meusCaps().agendaOnline;
  try{ if(_SB){ const{data:p}=await _SB.from('profissionais').select('bio,tipo_prof,status,plano').eq('id',AUTH.id).maybeSingle(); perfilOk=!!(p&&p.bio&&p.tipo_prof); if(p&&p.plano){ temAgenda=!!(PLANO_CAPS[p.plano]||PLANO_CAPS.essencial).agendaOnline; } } }catch(e){}
  const dispOk = !!(AGENDA_CFG&&AGENDA_CFG.dias&&Object.keys(AGENDA_CFG.dias).length);
  let notifOk=false; try{ notifOk=await pushProAtivo(); }catch(e){}
  let linkOk=false; try{ linkOk=localStorage.getItem('dr_link_shared_'+AUTH.id)==='1'; }catch(e){}
  // passos do agendamento online só aparecem em planos que têm o recurso (Profissional/Clínica)
  const temPaciente = !!(typeof DB!=='undefined' && DB && Array.isArray(DB.pacientes) && DB.pacientes.length>0);
  const passos=[
    {ok:perfilOk, t:'Complete seu perfil público', d:'Foto, bio, especialidades e valor', act:"go('perfil')", cta:'Completar'},
    {ok:temPaciente, t:'Cadastre seu primeiro paciente', d:'Comece a usar o painel no dia a dia', act:"formPaciente()", cta:'Cadastrar'},
  ];
  if(temAgenda){
    passos.push({ok:dispOk, t:'Defina sua disponibilidade', d:'Os horários que o paciente pode escolher', act:"go('config')", cta:'Definir'});
    passos.push({ok:linkOk, t:'Compartilhe seu link de agendamento', d:'Na bio do Instagram, WhatsApp…', act:"compartilharMeuLink()", cta:'Compartilhar'});
  }
  passos.push({ok:notifOk, t:'Ative as notificações', d:temAgenda?'Avisos de agendamento e mensagem':'Avisos de mensagem', act:"go('config')", cta:'Ativar'});
  const feitos=passos.filter(p=>p.ok).length;
  if(feitos===passos.length){ try{localStorage.setItem('dr_checklist_done_'+AUTH.id,'1');}catch(e){} box.innerHTML=''; return; }
  box.innerHTML=`<div class="card ck-card">
    <div class="ck-head"><div><b>Comece por aqui</b><span>${feitos} de ${passos.length} concluídos</span></div><button aria-label="Fechar" class="ck-x" onclick="fecharChecklist()" title="Dispensar"><i data-ic="x-b"></i></button></div>
    <div class="ck-bar"><div class="ck-fill" style="width:${Math.round(feitos/passos.length*100)}%"></div></div>
    <div class="ck-list">${passos.map(p=>`<div class="ck-item ${p.ok?'done':''}">
      <span class="ck-tick">${p.ok?'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5 11-11"/></svg>':''}</span>
      <span class="ck-tx"><b>${p.t}</b><span>${p.d}</span></span>
      ${p.ok?'':`<button class="btn sm" onclick="${p.act}">${p.cta}</button>`}
    </div>`).join('')}</div>
  </div>`;
}
function fecharChecklist(){ try{localStorage.setItem('dr_checklist_done_'+AUTH.id,'1');}catch(e){} const b=document.getElementById('checklist-box'); if(b)b.innerHTML=''; }

/* =============== AGENDA =============== */
const HORAS=[];for(let h=5;h<=23;h++){HORAS.push(String(h).padStart(2,'0')+':00');}
function weekStartISO(iso){ const d=new Date(iso+'T12:00'); const wd=(d.getDay()+6)%7; return addDaysISO(iso,-wd); }
function shiftMonthISO(iso,n){ let [y,m,d]=iso.split('-').map(Number); m=m-1+n; y+=Math.floor(m/12); m=((m%12)+12)%12; const last=new Date(y,m+1,0).getDate(); d=Math.min(d,last); return y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'); }
function shiftAgenda(dir){ if(agendaView==='semana')agendaDay=addDaysISO(agendaDay,7*dir); else if(agendaView==='mes')agendaDay=shiftMonthISO(agendaDay,dir); else agendaDay=addDaysISO(agendaDay,dir); render(); }
function setAgendaView(v){ agendaView=v; render(); }
function mesLabel(iso){ const M=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']; const [y,m]=iso.split('-').map(Number); return M[m-1]+' de '+y; }
function viewAgenda(){
  const seg=`<div class="seg">${[['dia','Dia'],['semana','Semana'],['mes','Mês']].map(([v,l])=>`<button class="segb ${agendaView===v?'on':''}" onclick="setAgendaView('${v}')">${l}</button>`).join('')}</div>`;
  let label;
  if(agendaView==='semana'){ const s=weekStartISO(agendaDay); label=fmtDate(s)+' – '+fmtDate(addDaysISO(s,6)); }
  else if(agendaView==='mes'){ label=mesLabel(agendaDay); }
  else { label=(agendaDay===todayISO()?'Hoje, ':'')+fmtDateLong(agendaDay); }
  const toolbar=`<div class="toolbar">
      <div class="daynav">
        <button aria-label="Período anterior" title="Período anterior" class="icon-btn" onclick="shiftAgenda(-1)"><i data-ic="caret-left-b"></i></button>
        <b>${label}</b>
        <button aria-label="Próximo período" title="Próximo período" class="icon-btn" onclick="shiftAgenda(1)"><i data-ic="caret-right-b"></i></button>
      </div>
      <button class="btn sm ghost" onclick="agendaDay=todayISO();render()">Hoje</button>
      <input type="date" value="${agendaDay}" onchange="agendaDay=this.value;render()" style="padding:9px 12px;border-radius:11px;border:1.5px solid var(--line);background:var(--card)">
      ${seg}
      <div class="grow"></div>
      <button class="btn" onclick="formAgendamento(null,'${agendaDay}')"><i data-ic="plus-b"></i>Agendamento</button>
    </div>`;
  const body = agendaView==='semana'?viewAgendaSemana() : agendaView==='mes'?viewAgendaMes() : viewAgendaDia();
  return toolbar + solicitacoesBanner() + body;
}
function viewAgendaDia(){
  const dia=DB.agendamentos.filter(a=>a.data===agendaDay).sort((a,b)=>a.hora.localeCompare(b.hora));
  let slots=HORAS.map(h=>{
    const appts=dia.filter(a=>a.hora>=h&&a.hora<String(+h.slice(0,2)+1).padStart(2,'0')+':00');
    return `<div class="cal-time">${h}</div><div class="cal-slot">${appts.map(a=>{
      const st=STATUS[a.status];
      const presOk=a.solicId&&PRESENCAS[a.solicId]==='confirmada';
      return `<div class="appt st-${a.status}" onclick="openAgendamento('${a.id}')">
        <b>${a.hora} · ${esc(pacNome(a.pacienteId))}${presOk?' <span style="color:#2E7D32"></span>':''}</b>
        <small>${esc(a.tipo)} · ${st.l} · ${brl(a.valor)}${(MEMBROS.length>1&&a.profNome)?' · '+esc(a.profNome):''}${presOk?' · <b style="color:#2E7D32">presença confirmada</b>':''}</small>
      </div>`;}).join('')}</div>`;
  }).join('');
  return `${dia.length?'':'<div class="card empty" style="margin-bottom:14px"><div class="big"><i data-ic="calendar-blank"></i></div><b>Dia livre</b>Nenhuma consulta marcada para esta data.</div>'}
    <div class="card"><div class="cal">${slots}</div></div>`;
}
function viewAgendaSemana(){
  const s=weekStartISO(agendaDay); const wd=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const cols=[]; for(let i=0;i<7;i++){ const di=addDaysISO(s,i);
    const appts=DB.agendamentos.filter(a=>a.data===di).sort((a,b)=>a.hora.localeCompare(b.hora));
    cols.push(`<div class="wk-col ${di===todayISO()?'hoje':''}">
      <div class="wk-h" onclick="agendaDay='${di}';setAgendaView('dia')"><b>${wd[i]}</b><span>${di.slice(8,10)}/${di.slice(5,7)}</span></div>
      <div class="wk-body">${appts.length?appts.map(a=>`<div class="wk-ap st-${a.status}" onclick="openAgendamento('${a.id}')"><b>${a.hora}</b> ${esc(pacNome(a.pacienteId).split(' ')[0])}</div>`).join(''):'<div class="wk-empty">-</div>'}</div>
    </div>`);
  }
  return `<div class="card" style="padding:12px"><div class="wk">${cols.join('')}</div></div>`;
}
function viewAgendaMes(){
  const wd=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const first=agendaDay.slice(0,7)+'-01'; const start=weekStartISO(first);
  const head=wd.map(w=>`<div class="mo-wd">${w}</div>`).join('');
  let cells='';
  for(let i=0;i<42;i++){ const di=addDaysISO(start,i);
    const inMonth=di.slice(0,7)===agendaDay.slice(0,7);
    const n=DB.agendamentos.filter(a=>a.data===di).length;
    cells+=`<div class="mo-cell ${inMonth?'':'off'} ${di===todayISO()?'hoje':''}" onclick="agendaDay='${di}';setAgendaView('dia')"><span class="mo-n">${di.slice(8,10)}</span>${n?`<span class="mo-badge">${n}</span>`:''}</div>`;
  }
  return `<div class="card" style="padding:12px"><div class="mo-grid">${head}${cells}</div></div>`;
}
let SOLIC=[];
function solicitacoesBanner(){
  if(!SOLIC||!SOLIC.length)return '';
  return `<div class="card" style="padding:14px 16px;margin-bottom:14px;box-shadow:none">
    <div style="display:flex;align-items:center;gap:7px;font-weight:800;font-size:15.5px;margin-bottom:4px"><svg width="17" height="17" viewBox="0 0 24 24" style="flex:none"><path d="M12 3a5 5 0 0 0-5 5v3l-1.5 3a1 1 0 0 0 .9 1.5h11.2a1 1 0 0 0 .9-1.5L17 11V8a5 5 0 0 0-5-5Z" fill="#EA8B0C"/><path d="M10 18.5a2 2 0 0 0 4 0" fill="none" stroke="#EA8B0C" stroke-width="1.7" stroke-linecap="round"/></svg>Solicitações de agendamento (${SOLIC.length})</div>
    <div style="font-size:14px;color:var(--txs);margin-bottom:8px"><i data-ic="lightbulb"></i>Fale com a pessoa pelo WhatsApp pra combinar os detalhes <b>antes</b> de confirmar na agenda.</div>
    ${SOLIC.map(s=>{ const tel=(s.telefone||'').replace(/\D/g,''); const temTel=tel.length>=10; return `<div style="border-top:1px solid var(--line);padding:11px 0">
      <div style="font-weight:700;font-size:15.5px">${esc(s.nome||'Visitante')}</div>
      <div style="font-size:14px;color:var(--txs);margin-top:3px"><i data-ic="calendar-blank"></i>${s.data_pref?fmtDate(s.data_pref):'Sem data preferida'}${s.hora_pref?' às '+esc(s.hora_pref):''}</div>
      ${s.telefone?`<div style="font-size:14px;color:var(--txs);margin-top:2px"><i data-ic="device-mobile"></i>${esc(s.telefone)}</div>`:''}
      ${s.mensagem?`<div style="font-size:14px;color:var(--tx);margin-top:6px;background:var(--cin);border-radius:9px;padding:8px 10px">“${esc(s.mensagem)}”</div>`:''}
      ${temTel?`<button class="btn sm" style="margin-top:9px;background:#25D366;color:#fff;display:inline-flex;align-items:center;gap:6px" onclick="contatarSolicWA('${s.id}')"><svg width="15" height="15" viewBox="0 0 24 24" style="flex:none"><path d="M12 3.5a8.4 8.4 0 0 0-7.2 12.7L3.5 20.5l4.4-1.2A8.4 8.4 0 1 0 12 3.5Z" fill="#fff"/><path d="M8.5 8.2c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.4l.7 1.6c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3-.1.5.3.6 1.3 1.7 2.3 2.1.2.1.4.1.5-.1l.5-.6c.2-.2.3-.2.5-.1l1.5.8c.2.1.3.2.3.4 0 .5-.2 1.2-.9 1.5-.6.3-1.6.3-3.4-.6-2-1-3.3-3-3.5-3.4-.2-.3-.9-1.4-.9-2.5 0-.9.4-1.3.6-1.4Z" fill="#25D366"/></svg>Falar no WhatsApp</button>`:`<div style="font-size:14px;color:#C0616B;margin-top:8px"><i data-ic="warning"></i>Sem WhatsApp informado</div>`}
      <div style="display:flex;gap:8px;margin-top:9px"><button class="btn sm" onclick="confirmarSolic('${s.id}')">Confirmar na agenda</button><button class="btn sm ghost" onclick="recusarSolic('${s.id}')">Recusar</button></div>
    </div>`;}).join('')}
  </div>`;
}
function contatarSolicWA(id){
  const s=SOLIC.find(x=>x.id===id); if(!s)return;
  const tel=(s.telefone||'').replace(/\D/g,''); if(tel.length<10){ toast('Sem telefone válido nesta solicitação',1); return; }
  const num=tel.length<=11?('55'+tel):tel;
  const nome=s.nome?String(s.nome).trim().split(/\s+/)[0]:'';
  const prof=(AUTH&&AUTH.nome)?String(AUTH.nome).split(' ')[0]:((CLINICA&&CLINICA.nome)||'');
  const quando=s.data_pref?(fmtDate(s.data_pref)+(s.hora_pref?' às '+s.hora_pref:'')):'';
  const msg='Olá'+(nome?', '+nome:'')+'! '+(prof?('Aqui é '+prof+'. '):'')+'Recebi sua solicitação de horário'+(quando?' para '+quando:'')+' pelo dichava.app Podemos confirmar os detalhes?';
  window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank');
}
let PRESENCAS={};
async function carregarSolicitacoes(){
  if(!CLINICA||!_SB){SOLIC=[];return;}
  try{ const{data}=await _SB.from('solicitacoes').select('*').eq('clinica_id',CLINICA.id).eq('status','nova').order('criado_em',{ascending:false}); SOLIC=data||[]; if(route==='agenda'||route==='mensagens')render(); try{atualizarBadgeMsgs();updateBadgeAgenda&&updateBadgeAgenda();}catch(e){} }catch(e){ SOLIC=[]; }
  // presenças confirmadas pelos pacientes (p/ badge na agenda)
  try{ const{data}=await _SB.from('solicitacoes').select('id,presenca').eq('clinica_id',CLINICA.id).eq('presenca','confirmada'); PRESENCAS={}; (data||[]).forEach(r=>{PRESENCAS[r.id]='confirmada';}); }catch(e){}
}
async function confirmarSolic(id){
  const s=SOLIC.find(x=>x.id===id); if(!s)return;
  // acha ou cria o paciente pelo telefone/nome
  let p=DB.pacientes.find(x=>x.telefone&&s.telefone&&x.telefone.replace(/\D/g,'')===s.telefone.replace(/\D/g,''));
  if(!p){ p={id:uid(),nome:s.nome,telefone:s.telefone||'',tags:['novo'],criadoEm:now()}; DB.pacientes.push(p); }
  // cria o agendamento na preferência (ou hoje 09:00)
  const ag={id:uid(),pacienteId:p.id,data:s.data_pref||todayISO(),hora:s.hora_pref||'09:00',duracao:50,tipo:'Consulta',status:'agendado',valor:0,formaPagamento:'',pago:false,obs:s.mensagem||'',solicId:id,criadoEm:now()};
  DB.agendamentos.push(ag); save();
  try{ await _SB.from('solicitacoes').update({status:'confirmada'}).eq('id',id); }catch(e){}
  SOLIC=SOLIC.filter(x=>x.id!==id);
  agendaDay=ag.data; toast('Consulta criada na agenda. Ajuste os detalhes se quiser'); render();
  try{syncOcupados();}catch(e){}
  setTimeout(()=>openAgendamento(ag.id),200);
}
async function recusarSolic(id){
  if(!confirm('Recusar esta solicitação?'))return;
  try{ await _SB.from('solicitacoes').update({status:'recusada'}).eq('id',id); }catch(e){}
  SOLIC=SOLIC.filter(x=>x.id!==id); toast('Solicitação recusada'); render();
}
function shiftDay(n){ agendaDay=addDaysISO(agendaDay,n); render(); }

/* =============== PACIENTES =============== */
function viewPacientes(){
  const q=filtroPaciente.toLowerCase();
  const ehInativo=p=>(p.status||'ativo')==='inativo';
  const nAtivos=DB.pacientes.filter(p=>!ehInativo(p)).length;
  const nInativos=DB.pacientes.filter(ehInativo).length;
  const list=DB.pacientes
    .filter(p=>_pacStatus==='todos'?true:(_pacStatus==='inativo'?ehInativo(p):!ehInativo(p)))
    .filter(p=>!q||p.nome.toLowerCase().includes(q)||(p.telefone||'').includes(q)||(p.email||'').toLowerCase().includes(q))
    .sort((a,b)=>a.nome.localeCompare(b.nome));
  _pacVisIds=list.map(p=>p.id);
  const allVis=_pacVisIds.length>0 && _pacVisIds.every(id=>_pacSel[id]);
  let rows=list.map(p=>{
    const ultima=DB.agendamentos.filter(a=>a.pacienteId===p.id&&a.status==='atendido').sort((a,b)=>b.data.localeCompare(a.data))[0];
    const prox=DB.agendamentos.filter(a=>a.pacienteId===p.id&&a.data>=todayISO()&&a.status!=='cancelado').sort((a,b)=>a.data.localeCompare(b.data))[0];
    const a=idade(p.nascimento);
    const sit=ehInativo(p)?'<span class="chip g">Inativo</span>':'<span class="chip v">Ativo</span>';
    return `<tr onclick="${_pacSelMode?`togglePacSel('${p.id}')`:`openPaciente('${p.id}')`}" style="cursor:pointer${ehInativo(p)?';opacity:.62':''}${_pacSelMode&&_pacSel[p.id]?';background:rgba(46,155,79,.10)':''}">
      ${_pacSelMode?`<td style="width:36px;text-align:center"><input type="checkbox" ${_pacSel[p.id]?'checked':''} onclick="event.stopPropagation();togglePacSel('${p.id}')" style="width:17px;height:17px;accent-color:#2E9B4F"></td>`:''}
      <td><div class="cell-user"><div class="avatar">${initials(p.nome)}</div><div><b>${esc(p.nome)}</b><small>${a!=null?a+' anos · ':''}${esc(p.telefone||'sem telefone')}</small></div></div></td>
      <td>${ultima?fmtDate(ultima.data):'-'}</td>
      <td>${prox?`<span class="chip s">${fmtDate(prox.data)} ${prox.hora}</span>`:'<span class="chip g">-</span>'}</td>
      <td style="text-align:right">${sit} ${(p.tags||[]).map(t=>`<span class="chip v">${esc(t)}</span>`).join(' ')}</td>
    </tr>`;
  }).join('');
  const chip=(k,l)=>`<button class="btn ${_pacStatus===k?'':'ghost'} sm" onclick="setPacStatus('${k}')">${l}</button>`;
  const filtros=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${chip('todos','Todos ('+(nAtivos+nInativos)+')')}${chip('ativo','Ativos ('+nAtivos+')')}${chip('inativo','Inativos ('+nInativos+')')}</div>`;

  const nLix=(DB.lixeira||[]).length;
  return `<div class="toolbar">
      <div class="search"><span class="si"><i data-ic="magnifying-glass-b"></i></span><input placeholder="Buscar paciente..." value="${esc(filtroPaciente)}" oninput="filtroPaciente=this.value;debouncedPac()"></div>
      ${nLix?`<button class="btn ghost" onclick="abrirLixeira()"><i data-ic="trash"></i>Lixeira (${nLix})</button>`:''}
      ${DB.pacientes.length?`<button class="btn ghost" onclick="togglePacMode()">${_pacSelMode?'<i data-ic="x-b"></i>Cancelar':'<i data-ic="check-circle"></i>Selecionar'}</button>`:''}
      <button class="btn" onclick="formPaciente()"><i data-ic="plus-b"></i>Paciente</button>
    </div>
    ${_pacSelMode?`<div class="card" style="display:flex;align-items:center;gap:10px;padding:10px 12px;margin-bottom:10px;flex-wrap:wrap">
      <b style="font-size:15px">${pacSelCount()} selecionado(s)</b>
      <button class="btn ghost sm" onclick="togglePacSelAll()">${allVis?'Limpar seleção':'Selecionar todos'}</button>
      <span style="flex:1"></span>
      <button class="btn danger sm" onclick="excluirPacientesSelecionados()"${pacSelCount()?'':' disabled'}><i data-ic="trash"></i>Excluir selecionados</button>
    </div>`:''}
    ${filtros}
    ${list.length?`<div class="card"><div class="tbl-wrap"><table>
      <thead><tr>${_pacSelMode?`<th style="width:36px;text-align:center"><input type="checkbox" ${allVis?'checked':''} onclick="togglePacSelAll()" style="width:17px;height:17px;accent-color:#2E9B4F"></th>`:''}<th>Paciente</th><th>Última consulta</th><th>Próxima</th><th style="text-align:right">Tags</th></tr></thead>
      <tbody>${rows}</tbody></table></div></div>`
    :`<div class="card empty"><div class="big">${CIC.pacientes}</div><b>${filtroPaciente?'Nenhum resultado':'Seus pacientes aparecem aqui'}</b>${filtroPaciente?'Tente outro termo.':'Cadastre o primeiro ou compartilhe seu link de agendamento pra começar a receber solicitações.'}${filtroPaciente?'':`<div style="display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap"><button class="btn sm" onclick="formPaciente()"><i data-ic="plus-b"></i>Cadastrar paciente</button>${CLINICA?`<button class="btn ghost sm" onclick="compartilharMeuLink()">Compartilhar meu link</button>`:''}</div>`}</div>`}`;
}
let _pacT; function debouncedPac(){ clearTimeout(_pacT); _pacT=setTimeout(()=>{ if(route==='pacientes') render(); },200); }
// Seleção múltipla de pacientes (exclusão em massa -> lixeira)
let _pacSelMode=false, _pacSel={}, _pacVisIds=[];
function pacSelCount(){ return Object.keys(_pacSel).length; }
function togglePacMode(){ _pacSelMode=!_pacSelMode; if(!_pacSelMode)_pacSel={}; render(); }
function togglePacSel(id){ if(_pacSel[id])delete _pacSel[id]; else _pacSel[id]=1; render(); }
function togglePacSelAll(){
  const todosMarcados=_pacVisIds.length>0 && _pacVisIds.every(id=>_pacSel[id]);
  if(todosMarcados){ _pacVisIds.forEach(id=>delete _pacSel[id]); }
  else { _pacVisIds.forEach(id=>{ _pacSel[id]=1; }); }
  render();
}
function excluirPacientesSelecionados(){
  const ids=Object.keys(_pacSel); if(!ids.length){ toast('Selecione ao menos um paciente.',2500); return; }
  const nomes=ids.map(id=>{const p=pac(id);return p?p.nome:null;}).filter(Boolean);
  const amostra=nomes.slice(0,6).map(n=>`<li>${esc(n)}</li>`).join('')+(nomes.length>6?`<li>e mais ${nomes.length-6}</li>`:'');
  openModal(`<div class="modal"><div class="modal-head"><h3>Excluir ${ids.length} paciente(s)?</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="gate-info" style="margin-bottom:10px">Os pacientes selecionados vão para a lixeira. Eles saem da lista, mas continuam recuperáveis por lá. Agendamentos e prontuários não são apagados.</div>
      <ul style="margin:0 0 2px 18px;font-size:15px;color:var(--tx);line-height:1.6">${amostra}</ul>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn danger" onclick="confirmarExclusaoPacientes()">Excluir ${ids.length}</button></div></div>`);
}
function confirmarExclusaoPacientes(){
  const ids=Object.keys(_pacSel); if(!ids.length){ closeModal(); return; }
  const agora=new Date().toISOString(); DB.lixeira=DB.lixeira||[]; let n=0;
  ids.forEach(id=>{ const p=pac(id); if(!p)return; p.arquivadoEm=agora; DB.lixeira.push(p); if(prontSelPaciente===id)prontSelPaciente=null; n++; });
  DB.pacientes=DB.pacientes.filter(x=>!_pacSel[x.id]);
  logAudit('pacientes_arquivados', n+' paciente(s) em massa');
  _pacSel={}; _pacSelMode=false;
  save(); closeModal(); toast(n+' paciente(s) movidos para a lixeira'); render();
}

/* =============== PRONTUÁRIOS =============== */
// ── Prontuários privados por profissional (plano Clínica em equipe) ──
// Com 2+ profissionais na clínica, cada prontuário é visível SÓ para quem o criou
// (sigilo clínico/LGPD). Sozinho (1 membro) vê tudo. Registros antigos sem autor
// ficam com o responsável (dono) da clínica.
function ehEquipe(){ return !!(MEMBROS && MEMBROS.length>1); }
// Um registro é "meu"? Em equipe, dados privados (prontuário, escala, financeiro)
// só são visíveis a quem os criou (profId). Sozinho, vê tudo. Registro antigo sem
// autor fica com o responsável (dono). Agenda e pacientes NÃO usam isto (compartilhados).
function meuReg(o){
  if(!ehEquipe()) return true;
  const meu=AUTH&&AUTH.id;
  if(o&&o.profId) return o.profId===meu;
  return !!(CLINICA&&CLINICA.papel==='dono');
}
function meuPront(r){ return meuReg(r); }
function prontsDoPac(pid){ return DB.prontuarios.filter(r=>r.pacienteId===pid&&meuReg(r)); }
function viewProntuarios(){
  // lista de pacientes com contagem de registros; seleção abre a linha do tempo
  if(prontSelPaciente && pac(prontSelPaciente)) return viewProntuarioPaciente(prontSelPaciente);
  const list=DB.pacientes.map(p=>({p,n:prontsDoPac(p.id).length}))
    .sort((a,b)=>a.p.nome.localeCompare(b.p.nome));
  return `<div class="toolbar"><div class="sub" style="color:var(--txs);font-weight:600">Selecione um paciente para ver e escrever registros clínicos.</div></div>
    ${list.length?`<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
      ${list.map(({p,n})=>`<div class="card" style="padding:16px;cursor:pointer" onclick="prontSelPaciente='${p.id}';render()">
        <div class="cell-user"><div class="avatar">${initials(p.nome)}</div><div><b>${esc(p.nome)}</b><small>${n} registro(s)</small></div></div>
      </div>`).join('')}
    </div>`:`<div class="card empty"><div class="big"><i data-ic="notebook"></i></div><b>Sem pacientes</b>Cadastre em “Pacientes” primeiro.</div>`}`;
}
function viewProntuarioPaciente(pid){
  const p=pac(pid);
  const regs=prontsDoPac(pid).sort((a,b)=>b.data.localeCompare(a.data)||b.criadoEm-a.criadoEm);
  const TIPO={anamnese:'Anamnese',evolucao:'Evolução',consulta:'Consulta',conduta:'Conduta / Prescrição',nota:'Nota',avaliacao:'Avaliação'};
  const bloco=(rot,val,cor)=>val?`<div style="background:${cor||'var(--cin)'};border-radius:10px;padding:8px 11px;margin-top:6px;font-size:15px"><b style="color:var(--txs)">${rot}:</b> ${esc(val)}</div>`:'';
  return `<div class="toolbar">
      <button class="btn sm ghost" onclick="prontSelPaciente=null;render()"><i data-ic="caret-left-b"></i>Voltar</button>
      <div class="cell-user" style="margin-left:6px"><div class="avatar">${initials(p.nome)}</div><div><b>${esc(p.nome)}</b><small>${idade(p.nascimento)!=null?idade(p.nascimento)+' anos':''}</small></div></div>
      <div class="grow"></div>
      <button class="btn sm ghost" onclick="escolherEscala('${pid}')"><i data-ic="plus-b"></i>Escala</button>
      <button class="btn sm ghost" onclick="exportarProntuario('${pid}')"><i data-ic="download-simple"></i>Exportar</button>
      <button class="btn" onclick="formProntuario('${pid}')"><i data-ic="plus-b"></i>Registro</button>
    </div>
    ${ehEquipe()?`<div style="display:flex;align-items:center;gap:7px;background:var(--cin);border-radius:10px;padding:8px 12px;margin-bottom:12px;font-size:14px;color:var(--txs)"><span><i data-ic="lock-key"></i></span><span>Estes registros são <b>privados</b>: só você vê os prontuários que escreve. A agenda e o cadastro do paciente são compartilhados com a equipe.</span></div>`:''}
    ${escalasSecao(pid)}
    ${regs.length?`<div class="card" style="padding:22px"><div class="tl">
      ${regs.map(r=>`<div class="tl-item">
        <div class="dt">${fmtDate(r.data)} · <span class="chip r">${TIPO[r.tipo]||r.tipo}</span>${r.sessao?` · <span class="chip g">Sessão ${esc(r.sessao)}</span>`:''}</div>
        ${r.queixa?`<div style="margin-bottom:4px"><b style="font-size:15px;color:var(--txs)">Queixa/Foco:</b> ${esc(r.queixa)}</div>`:''}
        ${bloco('Objetivos trabalhados',r.objetivos)}
        ${r.texto?`<div style="margin-top:6px">${esc(r.texto)}</div>`:''}
        ${bloco('Intervenções / Condutas',r.intervencoes)}
        ${bloco('Recursos usados',r.recursos)}
        ${bloco('Pontos de atenção',r.pontos,'var(--ams)')}
        ${bloco('Plano p/ próxima sessão',(r.plano||r.conduta),'var(--vf)')}
        <div style="margin-top:6px"><button class="btn sm ghost" onclick="formProntuario('${pid}','${r.id}')">Editar</button></div>
      </div>`).join('')}
    </div></div>
    <p style="font-size:14px;color:var(--txm);margin:12px 2px 0">Registros de apoio. Não substituem o prontuário oficial do seu conselho. Guarde sua cópia com "Exportar".</p>`:`<div class="card empty"><div class="big"><i data-ic="notebook"></i></div><b>Nenhum registro</b>Comece o histórico clínico deste paciente.</div>`}`;
}
// exporta o prontuário do paciente em página imprimível (salvar como PDF)
function exportarProntuario(pid){
  const p=pac(pid); if(!p)return;
  const regs=prontsDoPac(pid).sort((a,b)=>a.data.localeCompare(b.data)||a.criadoEm-b.criadoEm);
  const TIPO={anamnese:'Anamnese',evolucao:'Evolução',consulta:'Consulta',conduta:'Conduta / Prescrição',nota:'Nota',avaliacao:'Avaliação'};
  const linha=(rot,val)=>val?`<p style="margin:4px 0"><b>${rot}:</b> ${esc(val).replace(/\n/g,'<br>')}</p>`:'';
  const cli=(CLINICA&&CLINICA.nome)||DB.config.clinica||'';
  const prof=(AUTH&&AUTH.nome)||DB.config.profissional||'';
  const html=`<html><head><meta charset="utf-8"><title>Prontuário: ${esc(p.nome)}</title>
    <style>body{font-family:system-ui,Segoe UI,sans-serif;color:#1B2A1C;max-width:760px;margin:20px auto;padding:0 20px;line-height:1.5}
    h1{font-size:20px;margin:0 0 2px} .meta{color:#5D7060;font-size:13px;margin-bottom:16px}
    .reg{border:1px solid #E4E4DF;border-radius:12px;padding:14px 16px;margin-bottom:12px;page-break-inside:avoid}
    .reg h3{margin:0 0 6px;font-size:15px} .tag{background:#F0F0EC;border-radius:20px;padding:2px 10px;font-size:12px;font-weight:700}
    .disc{color:#9E9E9E;font-size:11px;margin-top:20px;border-top:1px solid #eee;padding-top:10px}</style></head>
    <body>
    <h1>Prontuário: ${esc(p.nome)}</h1>
    <div class="meta">${cli?esc(cli)+' · ':''}${prof?'Prof.: '+esc(prof)+' · ':''}${idade(p.nascimento)!=null?idade(p.nascimento)+' anos · ':''}${esc(p.telefone||'')}${p.emergNome?' · Emergência: '+esc(p.emergNome)+' '+esc(p.emergTel||''):''}</div>
    ${regs.length?regs.map(r=>`<div class="reg"><h3>${fmtDate(r.data)} <span class="tag">${TIPO[r.tipo]||r.tipo}</span>${r.sessao?' <span class="tag">Sessão '+esc(r.sessao)+'</span>':''}</h3>
      ${linha('Queixa/Foco',r.queixa)}${linha('Objetivos trabalhados',r.objetivos)}${linha('Evolução',r.texto)}${linha('Intervenções/Condutas',r.intervencoes)}${linha('Recursos usados',r.recursos)}${linha('Pontos de atenção',r.pontos)}${linha('Plano p/ próxima sessão',r.plano||r.conduta)}</div>`).join(''):'<p>Sem registros.</p>'}
    ${(function(){const avs=(DB.avaliacoes||[]).filter(a=>a.pacienteId===pid&&meuReg(a)).sort((a,b)=>a.data.localeCompare(b.data));if(!avs.length)return '';return '<h2 style="font-size:16px;margin:22px 0 8px">Escalas aplicadas</h2><table style="width:100%;border-collapse:collapse;font-size:13px"><tr style="text-align:left;color:#5D7060"><th style="padding:4px 8px;border-bottom:1px solid #ddd">Data</th><th style="padding:4px 8px;border-bottom:1px solid #ddd">Escala</th><th style="padding:4px 8px;border-bottom:1px solid #ddd">Escore</th><th style="padding:4px 8px;border-bottom:1px solid #ddd">Interpretação</th></tr>'+avs.map(a=>'<tr><td style="padding:4px 8px;border-bottom:1px solid #f0f0f0">'+fmtDate(a.data)+'</td><td style="padding:4px 8px;border-bottom:1px solid #f0f0f0">'+(ESCALAS[a.escala]?ESCALAS[a.escala].nome:a.escala)+'</td><td style="padding:4px 8px;border-bottom:1px solid #f0f0f0"><b>'+a.score+'/'+escMax(a.escala)+'</b></td><td style="padding:4px 8px;border-bottom:1px solid #f0f0f0">'+escInterpret(a).rotulo+'</td></tr>').join('')+'</table>';})()}
    <div class="disc">Documento gerado pelo dichava.app como ferramenta de apoio. Não substitui o prontuário oficial exigido pelo conselho profissional. Gerado em ${fmtDate(todayISO())}.</div>
    </body></html>`;
  const w=window.open('','_blank');
  if(!w){ toast('Permita pop-ups para exportar',1); return; }
  w.document.write(html); w.document.close(); setTimeout(()=>{try{w.print();}catch(e){}},400);
}
// exporta TODOS os prontuários (todos os pacientes) num PDF só
function exportarTodosProntuarios(){
  const comReg=DB.pacientes.filter(p=>prontsDoPac(p.id).length);
  if(!comReg.length){toast('Nenhum prontuário para exportar ainda.',1);return;}
  const TIPO={anamnese:'Anamnese',evolucao:'Evolução',consulta:'Consulta',conduta:'Conduta / Prescrição',nota:'Nota',avaliacao:'Avaliação'};
  const linha=(rot,val)=>val?`<p style="margin:4px 0"><b>${rot}:</b> ${esc(val).replace(/\n/g,'<br>')}</p>`:'';
  const cli=(CLINICA&&CLINICA.nome)||DB.config.clinica||'';const prof=(AUTH&&AUTH.nome)||DB.config.profissional||'';
  const secoes=comReg.map(p=>{
    const regs=prontsDoPac(p.id).sort((a,b)=>a.data.localeCompare(b.data)||a.criadoEm-b.criadoEm);
    return `<section style="page-break-before:always"><h1>${esc(p.nome)}</h1>
      <div class="meta">${idade(p.nascimento)!=null?idade(p.nascimento)+' anos · ':''}${esc(p.telefone||'')} · ${regs.length} registro(s)</div>
      ${regs.map(r=>`<div class="reg"><h3>${fmtDate(r.data)} <span class="tag">${TIPO[r.tipo]||r.tipo}</span>${r.sessao?' <span class="tag">Sessão '+esc(r.sessao)+'</span>':''}</h3>
        ${linha('Queixa/Foco',r.queixa)}${linha('Objetivos trabalhados',r.objetivos)}${linha('Evolução',r.texto)}${linha('Intervenções/Condutas',r.intervencoes)}${linha('Recursos usados',r.recursos)}${linha('Pontos de atenção',r.pontos)}${linha('Plano p/ próxima sessão',r.plano||r.conduta)}</div>`).join('')}
    </section>`;
  }).join('');
  const html=`<html><head><meta charset="utf-8"><title>Prontuários: ${esc(cli||prof)}</title>
    <style>body{font-family:system-ui,Segoe UI,sans-serif;color:#1B2A1C;max-width:760px;margin:20px auto;padding:0 20px;line-height:1.5}
    h1{font-size:20px;margin:18px 0 2px} section:first-child h1{margin-top:0} section:first-child{page-break-before:auto!important}
    .meta{color:#5D7060;font-size:13px;margin-bottom:14px}
    .reg{border:1px solid #E4E4DF;border-radius:12px;padding:14px 16px;margin-bottom:12px;page-break-inside:avoid}
    .reg h3{margin:0 0 6px;font-size:15px} .tag{background:#F0F0EC;border-radius:20px;padding:2px 10px;font-size:12px;font-weight:700}
    .cover{border-bottom:2px solid #2FA35F;padding-bottom:14px;margin-bottom:8px}
    .disc{color:#9E9E9E;font-size:11px;margin-top:24px;border-top:1px solid #eee;padding-top:10px}</style></head><body>
    <div class="cover"><h1 style="font-size:24px;margin:0">Prontuários: backup completo</h1><div class="meta">${cli?esc(cli)+' · ':''}${prof?'Prof.: '+esc(prof)+' · ':''}${comReg.length} paciente(s) · gerado em ${fmtDate(todayISO())}</div></div>
    ${secoes}
    <div class="disc">Documento gerado pelo dichava.app como ferramenta de apoio. Não substitui o prontuário oficial exigido pelo conselho profissional.</div>
    </body></html>`;
  const w=window.open('','_blank');if(!w){toast('Permita pop-ups para exportar',1);return;}
  w.document.write(html);w.document.close();setTimeout(()=>{try{w.print();}catch(e){}},500);
}

/* =============== ESCALAS CLÍNICAS VALIDADAS =============== */
const LIK4=[['Nenhuma vez',0],['Vários dias',1],['Mais da metade dos dias',2],['Quase todos os dias',3]];
const ESCALAS={
  phq9:{nome:'PHQ-9',sub:'Sintomas depressivos nas últimas 2 semanas',ops:LIK4,ref:'PHQ-9 (Kroenke, Spitzer & Williams, 2001). Instrumento de rastreio de depressão, de uso livre. Validado no Brasil (Santos et al., 2013). Apoio à avaliação, não é diagnóstico.',
    itens:['Pouco interesse ou prazer em fazer as coisas','Sentir-se para baixo, deprimido(a) ou sem esperança','Dificuldade para dormir, ou dormir demais','Sentir-se cansado(a) ou com pouca energia','Falta de apetite ou comer demais','Sentir-se mal consigo mesmo(a), um fracasso ou que decepcionou a si/família','Dificuldade de concentração (ler, ver TV)','Lentidão ou inquietação percebida por outros','Pensamentos de que seria melhor estar morto(a) ou de se ferir'],
    faixas:[[0,4,'Mínima'],[5,9,'Leve'],[10,14,'Moderada'],[15,19,'Moderadamente grave'],[20,27,'Grave']]},
  gad7:{nome:'GAD-7',sub:'Sintomas de ansiedade nas últimas 2 semanas',ops:LIK4,ref:'GAD-7 (Spitzer et al., 2006). Rastreio de transtorno de ansiedade generalizada, de uso livre. Validado no Brasil (Moreno et al., 2016). Apoio à avaliação, não é diagnóstico.',
    itens:['Sentir-se nervoso(a), ansioso(a) ou no limite','Não conseguir parar ou controlar as preocupações','Preocupar-se demais com coisas diferentes','Dificuldade para relaxar','Ficar tão inquieto(a) que é difícil ficar parado(a)','Ficar facilmente incomodado(a) ou irritado(a)','Sentir medo como se algo terrível fosse acontecer'],
    faixas:[[0,4,'Mínima'],[5,9,'Leve'],[10,14,'Moderada'],[15,21,'Grave']]},
  audit:{nome:'AUDIT',sub:'Uso de álcool',peritem:true,ref:'AUDIT (Saunders et al., 1993, OMS). Recomendado pela OMS e pelo Ministério da Saúde (Política de Atenção a Álcool e Outras Drogas) para rastreio do uso de álcool. Domínio público.',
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
  dast10:{nome:'DAST-10',sub:'Uso de drogas (exceto álcool) nos últimos 12 meses',simnao:true,ref:'DAST-10 (Skinner, 1982). Rastreio de problemas relacionados ao uso de drogas, amplamente utilizado. Item 3 tem pontuação invertida. Apoio à avaliação, não é diagnóstico.',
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
    ref:'ASSIST v3.0 (OMS/WHO, Humeniuk et al., 2010). Rastreio de envolvimento com álcool, tabaco e outras substâncias, recomendado pela OMS e pelo Ministério da Saúde na atenção a álcool e outras drogas. Aplique por substância. Apoio à avaliação, não é diagnóstico.',
    subs:['Tabaco','Álcool','Cannabis','Cocaína/crack','Estimulantes (anfetaminas)','Inalantes','Sedativos/hipnóticos','Alucinógenos','Opioides','Outra'],
    itens:[
      {q:'Q2. Com que frequência usou nos últimos 3 meses?',ops:[['Nunca',0],['1 ou 2 vezes',2],['Mensalmente',3],['Semanalmente',4],['Diariamente/quase',6]]},
      {q:'Q3. Com que frequência teve forte desejo/urgência de usar?',ops:[['Nunca',0],['1 ou 2 vezes',3],['Mensalmente',4],['Semanalmente',5],['Diariamente/quase',6]]},
      {q:'Q4. Com que frequência o uso causou problemas (saúde, social, legal, financeiro)?',ops:[['Nunca',0],['1 ou 2 vezes',4],['Mensalmente',5],['Semanalmente',6],['Diariamente/quase',7]]},
      {q:'Q5. Com que frequência deixou de fazer o que era esperado por causa do uso?',ops:[['Nunca',0],['1 ou 2 vezes',5],['Mensalmente',6],['Semanalmente',7],['Diariamente/quase',8]]},
      {q:'Q6. Alguém já demonstrou preocupação com seu uso?',ops:[['Não, nunca',0],['Sim, nos últimos 3 meses',6],['Sim, mas não nos últimos 3 meses',3]]},
      {q:'Q7. Já tentou reduzir/parar o uso sem conseguir?',ops:[['Não, nunca',0],['Sim, nos últimos 3 meses',6],['Sim, mas não nos últimos 3 meses',3]]}
    ]}
};
function escFaixa(esc,score){const E=ESCALAS[esc];if(!E.faixas)return '-';const f=E.faixas.find(([a,b])=>score>=a&&score<=b);return f?f[2]:'-';}
// interpretação centralizada (ASSIST depende da substância)
function assistRisco(subs,score){const alc=String(subs||'').toLowerCase().indexOf('lcool')>=0;const lo=alc?10:3;return score<=lo?'Baixo risco':(score<=26?'Risco moderado':'Alto risco');}
function escInterpret(av){
  if(av.escala==='assist'){const rot=assistRisco(av.subs,av.score);const cor=rot==='Baixo risco'?'#2E7D32':(rot==='Risco moderado'?'#EA8B0C':'#C62828');return {rotulo:rot+(av.subs?' · '+av.subs:''),cor};}
  return {rotulo:escFaixa(av.escala,av.score),cor:escColor(av.escala,av.score)};
}
function escMax(esc){const E=ESCALAS[esc];if(E.simnao)return E.itens.length;if(E.peritem)return E.itens.reduce((s,it)=>s+Math.max.apply(null,it.ops.map(o=>o[1])),0);return E.itens.length*Math.max.apply(null,E.ops.map(o=>o[1]));}
function escColor(esc,score){const max=escMax(esc),r=score/max;return r<0.25?'#2E7D32':r<0.5?'#EA8B0C':r<0.75?'#E8590C':'#C62828';}

// ── Leitura do resultado (significado por faixa + enquadramento clínico) ──
const ESC_SIG={
  phq9:{'Mínima':'Poucos ou nenhum sintoma depressivo neste recorte.','Leve':'Sintomas depressivos leves. Em geral, acompanhar e reavaliar ao longo do tempo.','Moderada':'Sintomas depressivos em intensidade moderada. Costuma justificar um plano de cuidado mais ativo e reavaliação próxima.','Moderadamente grave':'Sintomas depressivos moderadamente graves. Atenção clínica mais próxima, com avaliação de risco e de encaminhamentos.','Grave':'Sintomas depressivos graves. Pede avaliação clínica detalhada, atenção ao risco e definição de conduta ou encaminhamento.'},
  gad7:{'Mínima':'Poucos ou nenhum sintoma de ansiedade neste recorte.','Leve':'Sintomas de ansiedade leves. Acompanhar e reavaliar ao longo do tempo.','Moderada':'Sintomas de ansiedade moderados. Costuma justificar um plano de manejo mais ativo.','Grave':'Sintomas de ansiedade graves. Atenção clínica mais próxima e avaliação de conduta.'},
  audit:{'Baixo risco':'Padrão de uso de baixo risco neste recorte. Vale reforço de cuidado e orientação.','Uso de risco':'Uso em zona de risco. A OMS sugere orientação e intervenção breve com foco em redução de danos.','Uso nocivo':'Uso nocivo, com danos prováveis. Intervenção breve e acompanhamento mais próximo; avaliar metas de redução com a pessoa.','Provável dependência':'Padrão compatível com provável dependência. Avaliação mais aprofundada e, se a pessoa quiser, articulação com a rede (RAPS, CAPS AD).'},
  dast10:{'Nenhum problema':'Sem indicativos de problemas ligados ao uso neste recorte.','Baixo':'Nível baixo de problemas relacionados ao uso. Orientação e acompanhamento.','Moderado':'Nível moderado. Costuma justificar intervenção breve e acompanhamento mais próximo.','Substancial':'Nível substancial de problemas. Avaliação mais detalhada e plano de cuidado; considerar articulação com a rede.','Grave':'Nível grave. Avaliação aprofundada e, se a pessoa quiser, articulação com a rede (RAPS, CAPS AD).'}
};
const ESC_SIG_ASSIST={'Baixo risco':'Risco baixo para esta substância neste recorte. Reforço de cuidado e orientação.','Risco moderado':'Risco moderado. A OMS sugere intervenção breve com foco em redução de danos.','Alto risco':'Alto risco, uso mais intenso e com mais problemas associados. Avaliação mais aprofundada e, se a pessoa quiser, articulação com a rede.'};
const ESC_REFLEXAO='Isto é um recorte de um momento e de autorrelato, não um diagnóstico. Vale ler junto com o que tem aparecido nas sessões, com o contexto de vida e com a evolução ao longo do tempo. Como esse resultado conversa com o que vocês vêm trabalhando? A leitura clínica e a conduta são suas.';
function assistFaixas(subs){ const alc=String(subs||'').toLowerCase().indexOf('lcool')>=0; const lo=alc?10:3; return [[0,lo,'Baixo risco'],[lo+1,26,'Risco moderado'],[27,39,'Alto risco']]; }
function escSignificado(av){ if(av.escala==='assist') return ESC_SIG_ASSIST[assistRisco(av.subs,av.score)]||''; const m=ESC_SIG[av.escala]; return m?(m[escFaixa(av.escala,av.score)]||''):''; }
function escFaixasDisplay(av){
  const ek=av.escala;
  const faixas = (ek==='assist') ? assistFaixas(av.subs) : ((ESCALAS[ek]&&ESCALAS[ek].faixas)||[]);
  const atual = (ek==='assist') ? assistRisco(av.subs,av.score) : escFaixa(ek,av.score);
  return faixas.map(f=>({label:f[2], range:(f[0]===f[1]?(''+f[0]):(f[0]+' a '+f[1])), atual:(f[2]===atual), cor:escColor(ek,f[1])}));
}

// seção de escalas no prontuário do paciente
function escalasSecao(pid){
  if(PORTAL_ESC[pid]===undefined){ PORTAL_ESC[pid]=[]; carregarPortalEscalas(pid); }
  const locais=(DB.avaliacoes||[]).filter(a=>a.pacienteId===pid&&meuReg(a));
  const avs=locais.concat(PORTAL_ESC[pid]||[]).sort((a,b)=>b.data.localeCompare(a.data)||((b.criadoEm||0)-(a.criadoEm||0)));
  const acoes=`<button class="btn sm ghost" onclick="escolherEscala('${pid}')"><i data-ic="plus-b"></i>Aplicar</button>`;
  if(!avs.length)return `<div class="card" style="padding:14px 16px;margin-bottom:14px"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:15.5px">Escalas clínicas</b><span class="grow" style="flex:1"></span>${acoes}</div><div style="font-size:14px;color:var(--txs);margin-top:6px">Aplique você mesmo (AUDIT, PHQ-9, GAD-7, DAST-10, ASSIST), com pontuação automática e evolução no tempo. Para pedir que o <b>paciente</b> responda, use "Escalas e questionários" na seção <b>Portal do paciente</b>.</div></div>`;
  // agrupa por escala p/ sparkline
  const porEsc={}; avs.forEach(a=>{(porEsc[a.escala]=porEsc[a.escala]||[]).push(a);});
  let cards='';
  Object.keys(porEsc).forEach(k=>{
    const arr=porEsc[k].slice().sort((a,b)=>a.data.localeCompare(b.data));
    const ult=arr[arr.length-1];
    cards+=`<div class="card" style="padding:14px 16px;margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:10px"><div><b style="font-size:15.5px">${ESCALAS[k]?ESCALAS[k].nome:k}</b><div style="font-size:14px;color:var(--txs)">Último: ${fmtDate(ult.data)}${ult.portal?' · respondida pelo paciente':''}</div></div>
        <span class="grow" style="flex:1"></span>
        <div style="text-align:right">${(()=>{const it=escInterpret(ult);return `<div style="font-size:22px;font-weight:800;color:${it.cor}">${ult.score}<span style="font-size:14px;color:var(--txm)">/${escMax(k)}</span></div><div style="font-size:13px;font-weight:700;color:${it.cor}">${esc(it.rotulo)}</div>`;})()}</div>
      </div>
      ${arr.length>1?escSpark(k,arr):''}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${arr.slice().reverse().map(a=>`<span class="chip g" style="cursor:pointer${a.portal?';background:#eaf1fa;color:#1f4e79;border:1px solid #cfe0f2':''}" title="${a.portal?'Respondida pelo paciente no portal':'Aplicada por você'}" onclick="verEscala('${a.id}')">${fmtDate(a.data)}: ${a.score}${a.portal?' · paciente':''}</span>`).join('')}</div>
    </div>`;
  });
  return `<div class="sec-title" style="margin-top:4px">Escalas clínicas <span class="grow" style="flex:1"></span>${acoes}</div>${cards}`;
}
function escSpark(k,arr){
  const max=escMax(k),W=260,H=44,n=arr.length;
  const pts=arr.map((a,i)=>{const x=n>1?(i/(n-1))*W:0;const y=H-4-(a.score/max)*(H-8);return [x,y];});
  const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const dots=arr.map((a,i)=>`<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="3" fill="${escColor(k,a.score)}"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="margin-top:6px" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="var(--v)" stroke-width="2"/>${dots}</svg>`;
}
function escolherEscala(pid){
  openModal(`<div class="modal"><div class="modal-head"><h3>Escolha a escala</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body"><div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">
      ${Object.keys(ESCALAS).map(k=>`<div class="card" style="padding:14px;cursor:pointer;box-shadow:none" onclick="formEscala('${pid}','${k}')"><b>${ESCALAS[k].nome}</b><div style="font-size:14px;color:var(--txs);margin-top:3px">${ESCALAS[k].sub}</div></div>`).join('')}
    </div>
    <div style="font-size:13px;color:var(--txs);background:var(--cin);border-radius:10px;padding:10px 12px;margin-top:14px;line-height:1.6">
      <b>Validade e posicionamento.</b> São instrumentos de <b>rastreio (screening)</b> de uso livre / domínio público, amplamente validados e usados em saúde pública. <b>OMS</b> e <b>Ministério da Saúde</b> recomendam AUDIT/ASSIST na atenção a álcool e outras drogas. Não são testes psicológicos restritos (SATEPSI/CFP) nem substituem a avaliação: o <b>diagnóstico e a conduta são responsabilidade do profissional</b> (CFP/CFM). Servem para apoiar a decisão clínica e acompanhar a evolução.
    </div></div></div>`);
}
function escItens(ek){const E=ESCALAS[ek];return E.itens.map(it=>{ if(E.simnao)return {q:it.q,ops:[['Não',it.rev?1:0],['Sim',it.rev?0:1]]}; if(E.peritem)return {q:it.q,ops:it.ops}; return {q:it,ops:E.ops}; });}
function formEscala(pid,ek){
  const E=ESCALAS[ek],itens=escItens(ek);
  openModal(`<div class="modal wide"><div class="modal-head"><h3>${esc(E.nome)}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="font-size:14px;color:var(--txs);margin-bottom:6px">${esc(E.sub)} · <b>${esc(pacNome(pid))}</b></div>
      ${E.ref?`<div style="font-size:13px;color:var(--txm);background:var(--cin);border-radius:10px;padding:9px 11px;margin-bottom:12px">${esc(E.ref)}</div>`:''}
      ${E.assist?`<div class="field"><label>Substância avaliada</label><select id="esc-subs">${E.subs.map(s=>`<option>${esc(s)}</option>`).join('')}</select></div>`:''}
      <form id="esc-form">
      ${itens.map((it,i)=>`<div class="field" style="margin-bottom:14px"><label>${i+1}. ${esc(it.q)}</label>
        <div class="esc-ops">${it.ops.map(o=>`<label class="esc-op"><input type="radio" name="q${i}" value="${o[1]}"> ${esc(o[0])}</label>`).join('')}</div></div>`).join('')}
      </form>
      <div class="field"><label>Data</label><input id="esc-data" type="date" value="${todayISO()}"></div>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn" onclick="salvarEscala('${pid}','${ek}')">Calcular e salvar</button></div>
  </div>`);
}
function salvarEscala(pid,ek){
  const E=ESCALAS[ek],itens=escItens(ek);let score=0,faltou=false;const respostas=[];
  for(let i=0;i<itens.length;i++){const sel=document.querySelector('#esc-form input[name="q'+i+'"]:checked');if(!sel){faltou=true;break;}const v=+sel.value;score+=v;respostas.push(v);}
  if(faltou){toast('Responda todas as perguntas',1);return;}
  const subs=E.assist?($('#esc-subs')?.value||''):'';
  const av={id:uid(),pacienteId:pid,escala:ek,score,respostas,subs,data:$('#esc-data').value||todayISO(),profId:(AUTH&&AUTH.id)||null,profNome:(AUTH&&AUTH.nome)||'',criadoEm:now()};
  DB.avaliacoes.push(av);save();closeModal();render();
  setTimeout(()=>toast(E.nome+(subs?' ('+subs+')':'')+': '+score+' · '+escInterpret(av).rotulo),100);
}
function verEscala(id){
  let av=(DB.avaliacoes||[]).find(a=>a.id===id);
  if(!av){ for(const k in PORTAL_ESC){ const f=(PORTAL_ESC[k]||[]).find(a=>a.id===id); if(f){av=f;break;} } }
  if(!av)return;const E=ESCALAS[av.escala];
  const itensResp=(av.respostas&&av.respostas.itens)?av.respostas.itens:null;
  const INT=escInterpret(av), faixas=escFaixasDisplay(av), sig=escSignificado(av);
  openModal(`<div class="modal"><div class="modal-head"><h3>${E?E.nome:av.escala} · ${fmtDate(av.data)}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="text-align:center;margin-bottom:6px"><div style="font-size:34px;font-weight:800;color:${INT.cor}">${av.score}<span style="font-size:15px;color:var(--txm)">/${escMax(av.escala)}</span></div><div style="font-weight:700;color:${INT.cor}">${esc(INT.rotulo)}</div></div>
      <p style="font-size:14px;color:var(--txs);text-align:center;margin:0 0 12px">Paciente: <b>${esc(pacNome(av.pacienteId))}</b>${av.subs?' · '+esc(av.subs):''}${av.portal?` · <b style="color:var(--v)">respondida pelo paciente no portal</b>${av.respondida_em?(' em '+fmtDate((av.respondida_em||'').slice(0,10))):''}`:''}</p>
      ${faixas.length?`<div style="margin-bottom:12px">${faixas.map(f=>`<div style="display:flex;align-items:center;gap:9px;padding:7px 11px;border-radius:9px;margin-bottom:4px;${f.atual?`background:${f.cor}1f;border:1px solid ${f.cor}66`:''}">
        <span style="width:9px;height:9px;border-radius:50%;background:${f.cor};flex:none"></span>
        <span style="font-size:14px;${f.atual?'font-weight:800;color:'+f.cor:'color:var(--txs)'}">${esc(f.label)}</span>
        <span style="flex:1"></span><span style="font-size:13px;color:var(--txm)">${f.range}</span></div>`).join('')}</div>`:''}
      ${sig?`<div style="font-size:15px;line-height:1.55;background:${INT.cor}12;border-radius:8px;padding:10px 12px;margin-bottom:10px"><b style="font-size:14px;color:var(--txs);display:block;margin-bottom:2px">O que esse resultado sugere</b>${esc(sig)}</div>`:''}
      <div style="font-size:14px;line-height:1.6;color:var(--txs);background:var(--cin);border-radius:9px;padding:10px 12px;margin-bottom:10px">${esc(ESC_REFLEXAO)}</div>
      ${itensResp?`<div style="margin-top:4px"><b style="font-size:14px;color:var(--txs)">Respostas do paciente</b><div style="margin-top:4px">${itensResp.map((x,i)=>`<div style="font-size:14px;padding:6px 0;border-bottom:1px solid var(--cin)">${i+1}. ${esc(x.q)} <b style="color:var(--v)">(${x.valor})</b></div>`).join('')}</div></div>`:''}
      ${E&&E.ref?`<div style="font-size:13px;color:var(--txm);background:var(--cin);border-radius:10px;padding:9px 11px;margin-top:10px">${esc(E.ref)}</div>`:''}
    </div>
    <div class="modal-foot">${av.portal?'':`<button class="btn danger ghost" style="margin-right:auto" onclick="delEscala('${id}')">Excluir</button>`}<button class="btn" onclick="closeModal()">Fechar</button></div>
  </div>`);
}
function delEscala(id){if(!confirm('Excluir esta avaliação?'))return;DB.avaliacoes=(DB.avaliacoes||[]).filter(a=>a.id!==id);save();try{closeModal();}catch(e){}render();}

/* ===== Escalas respondidas pelo paciente (portal) ===== */
let PORTAL_ESC={}, _pescLoad={};
async function carregarPortalEscalas(pid){
  if(!_SB||!CLINICA||!CLINICA.id||_pescLoad[pid])return; _pescLoad[pid]=true;
  try{
    const{data}=await _SB.from('portal_escalas')
      .select('id,escala,subs,score,faixa,status,respondida_em,respostas,acesso:portal_acessos!inner(pac_local_id,clinica_id)')
      .eq('acesso.clinica_id',CLINICA.id).eq('acesso.pac_local_id',pid).eq('status','respondida')
      .order('respondida_em',{ascending:false});
    PORTAL_ESC[pid]=(data||[]).map(r=>({id:'portal:'+r.id,portal:true,pacienteId:pid,escala:r.escala,subs:r.subs||'',score:r.score,faixa:r.faixa,respostas:r.respostas,respondida_em:r.respondida_em,data:(r.respondida_em||'').slice(0,10)}));
  }catch(e){ PORTAL_ESC[pid]=PORTAL_ESC[pid]||[]; }
  _pescLoad[pid]=false;
  try{ if(prontSelPaciente===pid) render(); }catch(e){}
}
// Guia de cada escala (pra quê serve, como e quando aplicar)
const ESC_GUIA={
  audit:{praque:'Rastreia o padrão de uso de álcool e o nível de risco (uso de risco, uso nocivo, provável dependência).',como:'10 perguntas. O paciente responde pensando nos últimos 12 meses. Leva cerca de 2 minutos.',quando:'Na triagem inicial, diante de sinais de uso de álcool, ou para acompanhar a evolução ao longo do processo.'},
  assist:{praque:'Avalia o envolvimento e o risco com uma substância específica (tabaco, álcool, cannabis, cocaína e outras) nos últimos 3 meses.',como:'Uma aplicação por substância; você escolhe a substância ao pedir. Leva cerca de 3 minutos.',quando:'Quando há uso de mais de uma substância, ou para detalhar o risco de cada uma separadamente.'},
  dast10:{praque:'Rastreia problemas ligados ao uso de drogas (fora o álcool) nos últimos 12 meses.',como:'10 perguntas de sim ou não. Leva cerca de 2 minutos.',quando:'Na triagem de uso de drogas e para acompanhar mudanças ao longo do tempo.'},
  phq9:{praque:'Rastreia sintomas depressivos e a gravidade nas últimas 2 semanas.',como:'9 perguntas sobre as últimas 2 semanas. Leva cerca de 2 minutos. Inclui um item sobre pensamentos de se ferir; converse sobre o resultado.',quando:'Na triagem de humor e para monitorar a resposta ao longo do acompanhamento.'},
  gad7:{praque:'Rastreia sintomas de ansiedade nas últimas 2 semanas.',como:'7 perguntas sobre as últimas 2 semanas. Leva cerca de 1 minuto.',quando:'Na triagem de ansiedade e para monitorar a evolução.'}
};
async function portalEscalas(pid){
  const p=pac(pid);
  if(!(p&&p.portal&&p.portal.ativo)){ toast('Libere o portal do paciente primeiro.',1); return; }
  openModal(`<div class="modal wide"><div class="modal-head"><h3>Escalas e questionários</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body"><div style="text-align:center;padding:30px"><span class="spin"></span></div></div></div>`);
  let lista=[];
  try{
    const{data}=await _SB.from('portal_escalas')
      .select('id,escala,subs,status,score,faixa,pedido_em,respondida_em,acesso:portal_acessos!inner(pac_local_id,clinica_id)')
      .eq('acesso.clinica_id',CLINICA.id).eq('acesso.pac_local_id',pid).order('pedido_em',{ascending:false});
    lista=data||[];
  }catch(e){}
  const recente={}; lista.forEach(r=>{ if(!recente[r.escala]) recente[r.escala]=r; });
  const cards=Object.keys(ESCALAS).map(k=>{
    const g=ESC_GUIA[k]||{}, st=recente[k];
    let chip='';
    if(st&&st.status==='pendente') chip=`<span class="chip" style="background:#fff4e5;color:#9a5b00;border:1px solid #f0d9b3">Pendente</span>`;
    else if(st&&st.status==='respondida') chip=`<span class="chip v">Respondida ${fmtDate((st.respondida_em||'').slice(0,10))}</span>`;
    return `<div class="card" style="padding:14px 15px;margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:15.5px">${ESCALAS[k].nome}</b><span style="font-size:13px;color:var(--txs)">${esc(ESCALAS[k].sub)}</span><span class="grow" style="flex:1"></span>${chip}</div>
      <p style="font-size:14px;margin:9px 0 0;line-height:1.5">${esc(g.praque||'')}</p>
      <div style="font-size:13px;color:var(--txs);margin-top:7px;line-height:1.6;background:var(--cin);border-radius:9px;padding:9px 11px"><b>Como aplicar:</b> ${esc(g.como||'')}<br><b>Quando aplicar:</b> ${esc(g.quando||'')}</div>
      <div style="margin-top:11px"><button class="btn sm" onclick="formPedirEscala('${pid}','${k}')">Pedir ao paciente</button></div>
    </div>`;
  }).join('');
  const body=`<p style="font-size:14px;color:var(--txs);margin:0 0 14px">O paciente responde no portal (código + e-mail) e o resultado volta para o prontuário, com pontuação e evolução. Escolha abaixo o que faz sentido para <b>${esc(pacNome(pid))}</b>.</p>
    ${cards}
    <div style="font-size:13px;color:var(--txm);background:var(--cin);border-radius:10px;padding:10px 12px;margin-top:4px;line-height:1.6">
      <b>Validade e posicionamento.</b> São instrumentos de <b>rastreio (screening)</b> de uso livre / domínio público, amplamente validados e usados em saúde pública. <b>OMS</b> e <b>Ministério da Saúde</b> recomendam AUDIT/ASSIST na atenção a álcool e outras drogas. Não são testes psicológicos restritos (SATEPSI/CFP) nem substituem a avaliação: o <b>diagnóstico e a conduta são responsabilidade do profissional</b>. Servem para apoiar a decisão clínica e acompanhar a evolução.
    </div>`;
  const mb=document.querySelector('.modal-body'); if(mb) mb.innerHTML=body;
}
function formPedirEscala(pid,ek){
  const E=ESCALAS[ek];
  openModal(`<div class="modal"><div class="modal-head"><h3>Pedir ${esc(E.nome)}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="font-size:14px;color:var(--txs);margin-bottom:10px">${esc(E.sub)} · <b>${esc(pacNome(pid))}</b></div>
      ${E.assist?`<div class="field"><label>Substância avaliada</label><select id="ped-subs">${E.subs.map(s=>`<option>${esc(s)}</option>`).join('')}</select></div>`:''}
      <div class="field"><label>Recado para o paciente (opcional)</label><textarea id="ped-obs" rows="3" placeholder="Ex.: responde com calma antes da nossa próxima sessão."></textarea></div>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="portalEscalas('${pid}')">Voltar</button><button class="btn" onclick="enviarPedidoEscala('${pid}','${ek}')">Enviar ao paciente</button></div>
  </div>`);
}
async function enviarPedidoEscala(pid,ek){
  const E=ESCALAS[ek]; if(!E)return;
  if(!_SB||!CLINICA||!CLINICA.id){ toast('Sem conexão agora.',1); return; }
  const subs=E.assist?(($('#ped-subs')&&$('#ped-subs').value)||''):'';
  const obs=(($('#ped-obs')&&$('#ped-obs').value)||'').trim();
  try{
    const{error}=await _SB.rpc('portal_escala_atribuir',{p_clinica:CLINICA.id,p_pac_local:pid,p_escala:ek,p_subs:subs||null,p_obs:obs||null});
    if(error)throw error;
    toast(E.nome+' enviada ao paciente no portal.');
    portalEscalas(pid);
  }catch(e){
    const m=String((e&&e.message)||e||'');
    if(/ativo/i.test(m)) toast('Libere o portal do paciente primeiro.',1);
    else toast('Não foi possível enviar: '+m,1);
  }
}

/* =============== CAIXA =============== */
let caixaMes=todayISO().slice(0,7);
let _caixaShow=10; // quantas movimentações mostrar (paginação "mostrar mais")
function viewCaixa(){
  const movs=DB.financeiro.filter(f=>f.data.startsWith(caixaMes)&&meuReg(f)).sort((a,b)=>b.data.localeCompare(a.data)||b.criadoEm-a.criadoEm);
  const entradas=movs.filter(f=>f.tipo==='entrada').reduce((s,f)=>s+ +f.valor,0);
  const saidas=movs.filter(f=>f.tipo==='saida').reduce((s,f)=>s+ +f.valor,0);
  const aReceber=DB.agendamentos.filter(a=>a.status==='atendido'&&!a.pago&&meuReg(a)).reduce((s,a)=>s+ +a.valor,0);
  // por forma de pagamento (entradas)
  const porForma={};
  movs.filter(f=>f.tipo==='entrada').forEach(f=>{porForma[f.formaPagamento||'']=(porForma[f.formaPagamento||'']||0)+ +f.valor;});

  const [y,m]=caixaMes.split('-');
  const label=new Date(y,m-1,1).toLocaleDateString('pt-BR',{month:'long',year:'numeric'});

  let kpis=`<div class="grid kpis" style="margin-bottom:6px">
    <div class="card kpi"><div class="ic-bg"><i data-ic="download-simple"></i></div><div class="lbl">Entradas</div><div class="val" style="color:var(--ve)">${brl(entradas)}</div></div>
    <div class="card kpi"><div class="ic-bg"><i data-ic="upload-simple"></i></div><div class="lbl">Saídas</div><div class="val" style="color:var(--er)">${brl(saidas)}</div></div>
    <div class="card kpi"><div class="ic-bg"><i data-ic="scales"></i></div><div class="lbl">Saldo</div><div class="val" style="color:${entradas-saidas>=0?'var(--ve)':'var(--er)'}">${brl(entradas-saidas)}</div></div>
    <div class="card kpi" onclick="abrirAReceber()" style="cursor:pointer" title="Ver e dar baixa"><div class="ic-bg"><i data-ic="hourglass-medium"></i></div><div class="lbl">A receber</div><div class="val" style="color:var(--lrj)">${brl(aReceber)}</div><div class="dl">${aReceber>0?'Toque para dar baixa':'Atendidos não pagos'}</div></div>
  </div>`;

  let formas=Object.keys(porForma).length?`<div class="pill-row" style="margin:10px 2px 0">
    ${Object.entries(porForma).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span class="chip v">${PAG[k]||k}: ${brl(v)}</span>`).join('')}
  </div>`:'';

  const movsVis=movs.slice(0,_caixaShow);
  let rows=movsVis.map(f=>`<tr>
    <td class="mono">${fmtDate(f.data)}</td>
    <td>${f.tipo==='entrada'?'<span class="chip v">Entrada</span>':'<span class="chip e">Saída</span>'}</td>
    <td><b>${esc(f.descricao||f.categoria)}</b>${f.categoria&&f.descricao?`<br><small style="color:var(--txs)">${esc(f.categoria)}</small>`:''}</td>
    <td>${PAG[f.formaPagamento]||f.formaPagamento||'-'}</td>
    <td class="mono" style="text-align:right;font-weight:800;color:${f.tipo==='entrada'?'var(--ve)':'var(--er)'}">${f.tipo==='entrada'?'+':'−'}${brl(f.valor).replace('R$ ','')}</td>
    <td style="text-align:right"><button aria-label="Excluir" class="icon-btn" style="width:32px;height:32px;font-size:15.5px;box-shadow:none;border:none;background:transparent" onclick="delFinanceiro('${f.id}')" title="Excluir"><svg width="15" height="15" viewBox="0 0 24 24" style="vertical-align:-2px"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Z" fill="#9AA3AD"/><path d="M6 8h12l-1 12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 8Z" fill="#C0616B"/><g stroke="#fff" stroke-width="1.2"><path d="M10 11v7M14 11v7"/></g></svg></button></td>
  </tr>`).join('');

  return `<div class="toolbar">
      <div class="daynav">
        <button aria-label="Mês anterior" title="Mês anterior" class="icon-btn" onclick="shiftMes(-1)"><i data-ic="caret-left-b"></i></button>
        <b style="min-width:150px">${label}</b>
        <button aria-label="Próximo mês" title="Próximo mês" class="icon-btn" onclick="shiftMes(1)"><i data-ic="caret-right-b"></i></button>
      </div>
      <div class="grow"></div>
      <button class="btn ghost sm" onclick="baixarCaixaCSV()" title="Exportar o mês em CSV (Excel)"><i data-ic="download-simple"></i>CSV</button>
      <button class="btn ghost sm" onclick="formFinanceiro('saida')"><i data-ic="plus-b"></i>Saída</button>
      <button class="btn" onclick="formFinanceiro('entrada')"><i data-ic="plus-b"></i>Entrada</button>
    </div>
    ${ehEquipe()?`<div style="display:flex;align-items:center;gap:7px;background:var(--cin);border-radius:10px;padding:8px 12px;margin:2px 0 10px;font-size:14px;color:var(--txs)"><span><i data-ic="lock-key"></i></span><span>Seu caixa é <b>privado</b>: cada profissional vê só o próprio financeiro. A agenda e os pacientes são compartilhados com a equipe.</span></div>`:''}
    ${kpis}${formas}
    ${relatorioFinanceiro()}
    ${caixaExtras()}
    <div class="sec-title">Movimentações</div>
    ${movs.length?`<div class="card"><div class="tbl-wrap"><table>
      <thead><tr><th>Data</th><th>Tipo</th><th>Descrição</th><th>Forma</th><th style="text-align:right">Valor</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>${movs.length>_caixaShow?`<div style="text-align:center;padding:12px 0 2px"><button class="btn ghost sm" onclick="caixaMais()">Mostrar mais (${movs.length-_caixaShow} restante${movs.length-_caixaShow>1?'s':''})</button></div>`:(_caixaShow>10?`<div style="text-align:center;padding:12px 0 2px"><button class="btn ghost sm" onclick="_caixaShow=10;render()">Mostrar menos</button></div>`:'')}</div>`
    :`<div class="card empty"><div class="big">$</div><b>Sem movimentações neste mês</b>Consultas atendidas e marcadas como pagas entram aqui automaticamente.</div>`}`;
}
function shiftMes(n){ const [y,m]=caixaMes.split('-').map(Number); const d=new Date(y,m-1+n,1); caixaMes=d.toISOString().slice(0,7); _caixaShow=10; render(); }
function caixaMais(){ _caixaShow+=10; render(); }
// Relatório: faturamento 6 meses + ticket médio + comparecimento
function relatorioFinanceiro(){
  if(!meusCaps().relatorios && !_DEMO) return `<div class="sec-title">Relatório <span style="font-size:13px;background:var(--roxof,#F1EBFB);color:#7B54D3;border-radius:20px;padding:2px 9px;font-weight:800;vertical-align:middle">Profissional</span></div>
    <div class="card" style="padding:20px;max-width:620px">
      <p style="color:var(--txs);font-size:15px;line-height:1.55;margin:0 0 14px"><i data-ic="chart-bar"></i>Veja <b>faturamento dos últimos meses</b>, ticket médio, taxa de comparecimento e a evolução da sua clínica, num relatório visual, exportável.</p>
      <a class="btn" href="/assinar/" target="_blank" rel="noopener" style="text-decoration:none">Liberar no Profissional</a></div>`;
  const [y,m]=caixaMes.split('-').map(Number);
  const meses=[]; for(let i=5;i>=0;i--){const d=new Date(y,m-1-i,1);meses.push(d.toISOString().slice(0,7));}
  const fat=meses.map(mm=>({mm,v:DB.financeiro.filter(f=>f.tipo==='entrada'&&(f.data||'').startsWith(mm)&&meuReg(f)).reduce((s,f)=>s+ +f.valor,0)}));
  const maxFat=Math.max(...fat.map(x=>x.v),1);
  const pagasMes=DB.agendamentos.filter(a=>a.pago&&(a.data||'').startsWith(caixaMes)&&+a.valor>0&&meuReg(a));
  const ticket=pagasMes.length?pagasMes.reduce((s,a)=>s+ +a.valor,0)/pagasMes.length:0;
  const atendidos=DB.agendamentos.filter(a=>a.status==='atendido'&&(a.data||'').startsWith(caixaMes)&&meuReg(a)).length;
  const marcados=DB.agendamentos.filter(a=>(a.data||'').startsWith(caixaMes)&&a.status!=='cancelado'&&meuReg(a)).length;
  const compar=marcados?Math.round(atendidos/marcados*100):0;
  const total6=fat.reduce((s,x)=>s+x.v,0);
  return `<div class="sec-title">Relatório</div>
  <div class="card" style="padding:18px 18px 14px">
    <div class="rl-kpis">
      <div><div class="rl-k">Ticket médio</div><div class="rl-v">${brl(ticket)}</div></div>
      <div><div class="rl-k">Consultas atendidas</div><div class="rl-v">${atendidos}<span class="rl-s"> no mês</span></div></div>
      <div><div class="rl-k">Comparecimento</div><div class="rl-v">${compar}<span class="rl-s">%</span></div></div>
      <div><div class="rl-k">Faturamento 6 meses</div><div class="rl-v" style="color:var(--ve)">${brl(total6)}</div></div>
    </div>
    <div class="rl-chart">
      ${fat.map(x=>{const h=Math.round(x.v/maxFat*100);const cur=x.mm===caixaMes;return `<div class="rl-col"><div class="rl-barwrap"><div class="rl-bar${cur?' on':''}" style="height:${Math.max(h,x.v>0?6:0)}%" title="${brl(x.v)}"></div></div><div class="rl-ml">${new Date(x.mm+'-01T12:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','')}</div></div>`;}).join('')}
    </div>
    <div class="rl-hint">Faturamento (entradas) dos últimos 6 meses</div>
  </div>`;
}

/* =============== CAIXA — extras: exportar, a receber, categorias, Carnê-Leão =============== */
function baixarCSV(nome, linhas){
  const csv=linhas.map(r=>r.map(c=>{c=String(c==null?'':c); return /[";\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c;}).join(';')).join('\r\n');
  const blob=new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=nome; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function _vBR(n){ return (+n||0).toFixed(2).replace('.',','); }
function baixarCaixaCSV(){
  const movs=DB.financeiro.filter(f=>(f.data||'').startsWith(caixaMes)&&meuReg(f)).sort((a,b)=>(a.data||'').localeCompare(b.data||''));
  if(!movs.length){ toast('Sem movimentações neste mês',1); return; }
  const linhas=[['Data','Tipo','Categoria','Descrição','Forma','Valor']];
  movs.forEach(f=>linhas.push([fmtDate(f.data), f.tipo==='entrada'?'Entrada':'Saída', f.categoria||'', f.descricao||'', PAG[f.formaPagamento]||f.formaPagamento||'', (f.tipo==='saida'?'-':'')+_vBR(f.valor)]));
  baixarCSV('caixa-'+caixaMes+'.csv', linhas);
}
function abrirAReceber(){
  const lista=DB.agendamentos.filter(a=>a.status==='atendido'&&!a.pago&&meuReg(a)).sort((a,b)=>(a.data||'').localeCompare(b.data||''));
  const total=lista.reduce((s,a)=>s+ +a.valor,0);
  const body = lista.length ? lista.map(a=>{
    const p=DB.pacientes.find(x=>x.id===a.pacienteId)||{}; const tel=(p.telefone||'').replace(/\D/g,'');
    const nome=esc(p.nome||pacNome(a.pacienteId)||'Paciente');
    const wa=tel?('https://wa.me/55'+tel+'?text='+encodeURIComponent('Oi! Passando pra lembrar do pagamento da nossa sessão do dia '+fmtDate(a.data)+' ('+brl(a.valor)+'). Qualquer dúvida, estou à disposição.')):'';
    return '<div style="display:flex;align-items:center;gap:8px;padding:10px 2px;border-bottom:1px solid var(--line)">'
      +'<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:15px">'+nome+'</div>'
      +'<div style="font-size:14px;color:var(--txs)">'+fmtDate(a.data)+' · '+brl(a.valor)+'</div></div>'
      +(wa?'<a class="btn ghost sm" href="'+wa+'" target="_blank" rel="noopener">Cobrar</a>':'')
      +'<button class="btn sm" onclick="marcarPagoAR(\''+a.id+'\')">Marcar pago</button></div>';
  }).join('') : '<div style="color:var(--txm);font-size:15px;padding:10px 2px">Tudo em dia, nada a receber.</div>';
  openModal('<div class="modal" style="max-width:520px"><div class="modal-head"><h3>A receber'+(total>0?' · '+brl(total):'')+'</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div><div class="modal-body">'+body+'</div></div>');
}
function marcarPagoAR(id){
  const a=DB.agendamentos.find(x=>x.id===id); if(!a) return;
  a.pago=true; try{ sincronizarCaixa(a); }catch(e){}
  save(); toast('Marcado como pago'); abrirAReceber(); render();
}
function _somaFin(mes,tipo){ return DB.financeiro.filter(f=>f.tipo===tipo&&(f.data||'').startsWith(mes)&&meuReg(f)).reduce((s,f)=>s+ +f.valor,0); }
function _porCategoria(mes,tipo){ const o={}; DB.financeiro.filter(f=>f.tipo===tipo&&(f.data||'').startsWith(mes)&&meuReg(f)).forEach(f=>{const c=f.categoria||'Sem categoria';o[c]=(o[c]||0)+ +f.valor;}); return Object.entries(o).sort((a,b)=>b[1]-a[1]); }
function _mesAnterior(mes){ const [y,m]=mes.split('-').map(Number); return new Date(y,m-2,1).toISOString().slice(0,7); }
// Tabela mensal do IRPF (Carnê-Leão) — valores de referência; confira os vigentes.
const IRPF_FAIXAS=[
  {ate:2259.20, aliq:0,     ded:0},
  {ate:2826.65, aliq:0.075, ded:169.44},
  {ate:3751.05, aliq:0.15,  ded:381.44},
  {ate:4664.68, aliq:0.225, ded:662.77},
  {ate:Infinity,aliq:0.275, ded:896.00}
];
function _impostoCarne(base){ if(base<=0) return {aliq:0,imposto:0}; for(const f of IRPF_FAIXAS){ if(base<=f.ate) return {aliq:f.aliq, imposto:Math.max(0, base*f.aliq - f.ded)}; } return {aliq:0,imposto:0}; }
function baixarCarneCSV(){
  const rec=DB.financeiro.filter(f=>f.tipo==='entrada'&&(f.data||'').startsWith(caixaMes)&&meuReg(f)).sort((a,b)=>(a.data||'').localeCompare(b.data||''));
  if(!rec.length){ toast('Sem receitas neste mês',1); return; }
  const linhas=[['Data','Descrição','Pagador','Valor']];
  rec.forEach(f=>linhas.push([fmtDate(f.data), f.descricao||f.categoria||'', pacNome(f.pacienteId)||'', _vBR(f.valor)]));
  baixarCSV('carne-leao-receitas-'+caixaMes+'.csv', linhas);
}
function caixaExtras(){
  if(!meusCaps().relatorios && !_DEMO) return '';
  const ent=_somaFin(caixaMes,'entrada'), sai=_somaFin(caixaMes,'saida');
  const mAnt=_mesAnterior(caixaMes); const entAnt=_somaFin(mAnt,'entrada');
  const varPct = entAnt>0 ? Math.round((ent-entAnt)/entAnt*100) : null;
  const varTxt = varPct==null ? '<span style="color:var(--txm)">sem base do mês anterior</span>'
    : (varPct>=0?'<span style="color:var(--ve);font-weight:700"><i data-ic="trend-up"></i>'+varPct+'%</span>':'<span style="color:var(--er);font-weight:700"><i data-ic="trend-down"></i>'+Math.abs(varPct)+'%</span>')+' <span style="color:var(--txm)">vs. mês anterior</span>';
  // por categoria
  const catS=_porCategoria(caixaMes,'saida'); const maxS=Math.max(1,...catS.map(x=>x[1]));
  const catE=_porCategoria(caixaMes,'entrada'); const maxE=Math.max(1,...catE.map(x=>x[1]));
  const barra=(rows,max,cor)=> rows.length? rows.slice(0,6).map(([c,v])=>`<div style="display:flex;align-items:center;gap:8px;font-size:14px;padding:3px 0">
      <span style="width:120px;flex-shrink:0;color:var(--txs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c)}</span>
      <div style="flex:1;height:8px;background:var(--cin);border-radius:5px;overflow:hidden"><div style="height:100%;width:${Math.round(v/max*100)}%;background:${cor};border-radius:5px"></div></div>
      <span style="width:88px;text-align:right;font-weight:700">${brl(v)}</span></div>`).join('') : '<div style="color:var(--txm);font-size:14px;padding:4px 0">Nada lançado.</div>';
  // Carnê-Leão
  const base=Math.max(0, ent - sai); const ir=_impostoCarne(base);
  const carne=`<div class="card" style="padding:18px;margin-top:12px">
    <div class="sec-title" style="margin-top:0">Carnê-Leão <span style="font-size:13px;background:#E9F7EE;color:#1B7A43;border-radius:20px;padding:2px 9px;font-weight:800;vertical-align:middle">estimativa</span></div>
    <div class="rl-kpis">
      <div><div class="rl-k">Receitas do mês</div><div class="rl-v" style="color:var(--ve)">${brl(ent)}</div></div>
      <div><div class="rl-k">Despesas (livro-caixa)</div><div class="rl-v">${brl(sai)}</div></div>
      <div><div class="rl-k">Base de cálculo</div><div class="rl-v">${brl(base)}</div></div>
      <div><div class="rl-k">Imposto estimado</div><div class="rl-v" style="color:var(--lrj)">${brl(ir.imposto)}</div><div class="rl-s">${ir.aliq?Math.round(ir.aliq*100)+'% na faixa':'isento'}</div></div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn ghost sm" onclick="baixarCarneCSV()"><i data-ic="download-simple"></i>Exportar receitas do mês (CSV)</button>
    </div>
    <p style="font-size:13px;color:var(--txm);line-height:1.5;margin:12px 0 0">Estimativa simplificada pela tabela mensal do IRPF (receitas menos despesas do livro-caixa). Não considera dependentes, INSS/previdência nem outras deduções, e as faixas são de referência. Use como provisão e confirme o valor no Carnê-Leão Web da Receita ou com seu contador.</p>
  </div>`;
  return `<div class="sec-title">Análise do mês</div>
    <div class="card" style="padding:18px">
      <div style="font-size:15px;color:var(--txs);margin-bottom:10px">Faturamento: <b style="color:var(--ve)">${brl(ent)}</b> &nbsp; ${varTxt}</div>
      <div style="font-weight:700;font-size:14px;color:var(--txs);margin:6px 0 4px">Entradas por categoria</div>
      ${barra(catE,maxE,'var(--v)')}
      <div style="font-weight:700;font-size:14px;color:var(--txs);margin:12px 0 4px">Saídas por categoria</div>
      ${barra(catS,maxS,'#E07A5A')}
    </div>
    ${carne}`;
}
/* =============== CONFIG =============== */
/* =============== DISPONIBILIDADE PARA AGENDAMENTO ONLINE =============== */
let AGENDA_CFG=null;
const DIAS_SEM=[[1,'Seg'],[2,'Ter'],[3,'Qua'],[4,'Qui'],[5,'Sex'],[6,'Sáb'],[0,'Dom']];
async function carregarAgendaCfg(){
  if(!_SB||!AUTH){AGENDA_CFG={dur:50,dias:{}};return;}
  try{ const{data}=await _SB.from('profissionais').select('agenda_config').eq('id',AUTH.id).maybeSingle(); AGENDA_CFG=(data&&data.agenda_config)||{dur:50,dias:{}}; }
  catch(e){ AGENDA_CFG={dur:50,dias:{}}; }
  if(route==='config')render();
}
// ===== HORÁRIO DE ATENDIMENTO (texto no perfil do diretório, todos os planos) =====
function horarioAtendCard(){
  const dias=[['seg','Seg'],['ter','Ter'],['qua','Qua'],['qui','Qui'],['sex','Sex'],['sab','Sáb'],['dom','Dom']];
  return `<div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Horário de atendimento</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:6px">Esse é o horário que <b>aparece no seu perfil</b> pros pacientes no diretório. É só informativo (não abre horário pra marcar) e está disponível em <b>todos os planos</b>.</p>
    <p style="font-size:14px;color:var(--txm);margin-bottom:12px">Monte rapidinho: escolha os dias e o horário, toque em Aplicar e ajuste o texto se quiser.</p>
    <div class="hat-dias">${dias.map(([d,l])=>`<button type="button" class="hat-dia" data-d="${d}" onclick="this.classList.toggle('on')">${l}</button>`).join('')}</div>
    <div style="display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap">
      <span style="font-size:15px;color:var(--txs)">Das</span>
      <input id="hat-de" type="text" inputmode="numeric" placeholder="08:00" style="width:78px;padding:9px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);font-size:15px;text-align:center">
      <span style="font-size:15px;color:var(--txs)">às</span>
      <input id="hat-ate" type="text" inputmode="numeric" placeholder="18:00" style="width:78px;padding:9px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);font-size:15px;text-align:center">
      <button class="btn ghost sm" onclick="montarHorarioAtend()">Aplicar</button>
    </div>
    <div class="field" style="margin-top:14px"><label>Texto que aparece no perfil</label>
      <input id="hat-texto" placeholder="Ex.: Segunda a sexta, das 8h às 18h" style="width:100%">
    </div>
    <button class="btn" style="margin-top:12px" onclick="runBusy(this,'Salvando…',()=>salvarHorarioAtend())">Salvar horário</button>
  </div>`;
}
function _fmtHora(s){ s=(s||'').trim().replace('h',':').replace(/[^0-9:]/g,''); if(!s)return ''; let a=s.split(':'); let h=parseInt(a[0],10); if(isNaN(h))return ''; let m=(a[1]||'').padEnd(2,'0').slice(0,2); return (m&&m!=='00')?(h+'h'+m):(h+'h'); }
function montarHorarioAtend(){
  const ordem=['seg','ter','qua','qui','sex','sab','dom'];
  const nomes={seg:'Segunda',ter:'Terça',qua:'Quarta',qui:'Quinta',sex:'Sexta',sab:'Sábado',dom:'Domingo'};
  const sel=[...document.querySelectorAll('.hat-dia.on')].map(b=>b.dataset.d).sort((a,b)=>ordem.indexOf(a)-ordem.indexOf(b));
  let diasTxt='';
  if(sel.length){
    const idx=sel.map(d=>ordem.indexOf(d));
    const consecutivo=idx.every((v,i)=>i===0||v===idx[i-1]+1);
    if(consecutivo && sel.length>=3) diasTxt=nomes[sel[0]]+' a '+nomes[sel[sel.length-1]];
    else if(sel.length===1) diasTxt=nomes[sel[0]];
    else diasTxt=sel.slice(0,-1).map(d=>nomes[d]).join(', ')+' e '+nomes[sel[sel.length-1]];
  }
  const de=_fmtHora((document.getElementById('hat-de')||{}).value);
  const ate=_fmtHora((document.getElementById('hat-ate')||{}).value);
  let txt=diasTxt;
  if(de&&ate) txt+=(txt?', ':'')+'das '+de+' às '+ate;
  else if(de) txt+=(txt?', ':'')+'a partir das '+de;
  const el=document.getElementById('hat-texto'); if(el) el.value=txt;
}
async function carregarHorarioAtend(){
  const el=document.getElementById('hat-texto'); if(!el||!_SB||!AUTH)return;
  try{ const{data}=await _SB.from('profissionais').select('disponibilidade').eq('id',AUTH.id).maybeSingle(); if(data&&el&&!el.value) el.value=data.disponibilidade||''; }catch(e){}
}
async function salvarHorarioAtend(){
  const el=document.getElementById('hat-texto'); if(!el)return;
  const txt=el.value.trim();
  try{ const{error}=await _SB.from('profissionais').update({disponibilidade:txt}).eq('id',AUTH.id); if(error)throw error; toast('Horário salvo Já aparece no seu perfil'); }
  catch(e){ toast('Não consegui salvar agora, tente de novo',4000); }
}
function dispCard(){
  const cfg=AGENDA_CFG||{dur:50,dias:{}};
  if(!meusCaps().agendaOnline && !_DEMO) return `<div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Agendamento online <span style="font-size:13px;background:var(--roxof,#F1EBFB);color:#7B54D3;border-radius:20px;padding:2px 9px;font-weight:800;vertical-align:middle">Profissional</span></div>
    <p style="color:var(--txs);font-size:15px;line-height:1.55;margin:2px 0 14px"><i data-ic="calendar-blank"></i>Deixe o <b>paciente marcar sozinho</b> nos horários que você abrir, e ele recebe um <b>lembrete automático</b> um dia antes. Menos idas e vindas no WhatsApp.</p>
    <a class="btn" href="/assinar/" target="_blank" rel="noopener" style="text-decoration:none">Liberar no Profissional</a></div>`;
  if(!AGENDA_CFG) return `<div class="card" style="padding:22px;max-width:560px;margin-top:16px"><div class="sec-title" style="margin-top:0">Disponibilidade online</div><div style="text-align:center;padding:14px"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div></div>`;
  return `<div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Disponibilidade para agendamento online</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:12px">Defina os dias e horários que você atende. Os pacientes verão esses horários no seu perfil no app e poderão solicitar.</p>
    <p style="font-size:14px;color:var(--txm);margin-bottom:10px">Digite os <b>horários exatos</b> que você quer abrir por dia (separados por vírgula). Ex.: <code>09:00, 11:00, 14:00</code>. Só esses horários aparecem pro paciente, e os que já têm consulta somem automaticamente.</p>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:2px">
      ${DIAS_SEM.map(([d,lbl])=>{const w=cfg.dias&&cfg.dias[d];return `<div style="display:flex;align-items:center;gap:9px">
        <label class="esc-op" style="min-width:88px;flex:none"><input type="checkbox" id="disp-on-${d}" ${(w&&w.length)?'checked':''}> ${lbl}</label>
        <input type="text" id="disp-t-${d}" value="${w?w.join(', '):''}" placeholder="09:00, 11:00, 14:00" style="flex:1;padding:9px 11px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);font-size:15px">
      </div>`;}).join('')}
    </div>
    <button class="btn" style="margin-top:14px" onclick="runBusy(this,'Salvando…',()=>salvarDisponibilidade())">Salvar disponibilidade</button>
    ${CLINICA?`<p style="font-size:14px;color:var(--txm);margin-top:10px">Também disponível pelo link: <b>dichava.app/agendar/?c=${esc(CLINICA.codigo)}</b></p>`:''}
  </div>`;
}
function ocupadosDaAgenda(){
  const hoje=todayISO(), lim=addDaysISO(hoje,60);
  return [...new Set((DB.agendamentos||[]).filter(a=>a.status!=='cancelado'&&a.data>=hoje&&a.data<=lim&&(!a.profId||a.profId===(AUTH&&AUTH.id))).map(a=>a.data+' '+a.hora))];
}
async function salvarDisponibilidade(){
  if(!meusCaps().agendaOnline && !_DEMO){ try{upsellPro('Agendamento online','Deixe o paciente marcar sozinho nos horários que você abrir, com lembrete automático um dia antes.');}catch(e){} return; }
  const dias={};
  DIAS_SEM.forEach(([d])=>{ const on=$('#disp-on-'+d)&&$('#disp-on-'+d).checked; if(on){
    const raw=($('#disp-t-'+d).value||''); const times=[...new Set(raw.split(/[,;\s]+/).map(s=>s.trim()).filter(s=>/^\d{1,2}:\d{2}$/.test(s)).map(s=>s.length===4?'0'+s:s))].sort();
    if(times.length) dias[d]=times;
  }});
  AGENDA_CFG={dur:(AGENDA_CFG&&AGENDA_CFG.dur)||50,dias,ocupados:ocupadosDaAgenda()};
  if(!_SB||!AUTH){toast('Sem conexão',1);return;}
  try{
    const upd={agenda_config:AGENDA_CFG}; if(CLINICA)upd.agenda_codigo=CLINICA.codigo;
    const{error}=await _SB.from('profissionais').update(upd).eq('id',AUTH.id);
    if(error)throw error;
    toast('Disponibilidade salva');
  }catch(e){ toast('Não consegui salvar. Tenta de novo.',5000); }
}
// mantém a lista pública de horários OCUPADOS sincronizada com a agenda real
async function syncOcupados(){
  if(!_SB||!AUTH||!AGENDA_CFG)return;
  try{ AGENDA_CFG.ocupados=ocupadosDaAgenda(); await _SB.from('profissionais').update({agenda_config:AGENDA_CFG}).eq('id',AUTH.id); }catch(e){}
}
function viewConfig(){
  const c=DB.config;
  return `<div class="card" style="padding:22px;max-width:560px">
    <div class="sec-title" style="margin-top:0">Dados da clínica</div>
    <div class="field"><label>Nome da clínica</label><input id="cf-clin" value="${esc(c.clinica)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore data-form-type="other" readonly onfocus="this.removeAttribute('readonly')"></div>
    <div class="field"><label>Profissional responsável</label><input id="cf-prof" value="${esc(c.profissional)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore data-form-type="other" readonly onfocus="this.removeAttribute('readonly')"></div>
    <div class="field"><label>Especialidade</label><input id="cf-esp" value="${esc(c.especialidade||'')}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore data-form-type="other" readonly onfocus="this.removeAttribute('readonly')"></div>
    <button class="btn" onclick="runBusy(this,'Salvando…',()=>salvarConfig())">Salvar</button>
  </div>
  ${ehStandalone()?'':`<div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Atalho no celular</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:12px">Adicione o painel à tela inicial pra abrir como um app, em tela cheia, sem a barra do navegador.</p>
    <button class="btn" onclick="instalarApp()">Adicionar à tela inicial</button>
  </div>`}
  <div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Notificações</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:14px">Receba um aviso na hora quando um paciente <b>solicitar um horário</b> ou <b>mandar mensagem</b>, mesmo com o painel fechado.</p>
    <button class="btn" id="cf-push-btn" onclick="togglePushPro()">Ativar notificações</button>
    <p id="cf-push-st" style="font-size:14px;color:var(--txm);margin-top:10px"></p>
  </div>
  <div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Assinatura digital</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:14px">Desenhe ou envie sua assinatura. Ela aparece automaticamente acima da linha nos documentos que você emitir (recibos, atestados, declarações…).</p>
    <div id="assin-preview">${c.assinatura?`<div style="text-align:center;margin-bottom:12px"><img src="${c.assinatura}" style="max-width:280px;max-height:90px;object-fit:contain;border:1.5px solid var(--line);border-radius:10px;background:#fff;padding:6px"></div>`:''}</div>
    <div style="border:1.5px dashed var(--line);border-radius:12px;background:#fff;padding:6px;margin-bottom:10px">
      <canvas id="assin-pad" style="width:100%;height:150px;touch-action:none;display:block;border-radius:8px;cursor:crosshair"></canvas>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button class="btn sm" onclick="salvarAssinatura()">Salvar assinatura</button>
      <button class="btn ghost sm" onclick="limparAssinatura()">Limpar</button>
      <button class="btn ghost sm" onclick="$('#assin-file').click()"><i data-ic="upload-simple"></i>Enviar imagem</button>
      ${c.assinatura?`<button class="btn danger ghost sm" onclick="removerAssinatura()">Remover</button>`:''}
      <input id="assin-file" type="file" accept="image/*" class="hide" onchange="assinaturaUpload(this.files[0])">
    </div>
  </div>
  ${horarioAtendCard()}
  ${dispCard()}
  <div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Backup e exportação</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:14px">Seus dados ficam salvos <b>neste dispositivo</b>. Faça backups periódicos, assim você não perde nada e pode transferir pra outro aparelho.</p>
    <div class="bkp-row" onclick="exportar()"><div class="bkp-ic" style="background:#E9F7EE;color:#2FA35F">${docIcon({cor:'#2FA35F',ic:'<path d="M12 3v11m0 0l-4-4m4 4l4-4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20h16" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Backup completo (JSON)</b><span>Todos os dados: pacientes, agenda, prontuários e caixa</span></div><span class="bkp-go"><i data-ic="download-simple"></i></span></div>
    <div class="bkp-row" onclick="exportarTodosProntuarios()"><div class="bkp-ic" style="background:#F1EBFB;color:#7B54D3">${docIcon({cor:'#7B54D3',ic:'<path d="M7 3h10v18H7z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Prontuários em PDF</b><span>Todos os pacientes num documento imprimível</span></div><span class="bkp-go"><i data-ic="download-simple"></i></span></div>
    <div class="bkp-row" onclick="$('#imp-file').click()"><div class="bkp-ic" style="background:#E8F0FF;color:#3E7BF0">${docIcon({cor:'#3E7BF0',ic:'<path d="M12 21V10m0 0l-4 4m4-4l4 4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 4h16" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Importar backup</b><span>Restaurar de um arquivo JSON exportado</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></div>
    <input id="imp-file" type="file" accept="application/json" class="hide" onchange="importar(this.files[0])">

    <div class="sec-title" style="font-size:15px;margin:20px 0 6px">Importar pacientes de uma planilha</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:10px">Trouxe seus pacientes de outro sistema? Baixe o modelo, cole seus dados e importe. Os campos são reconhecidos automaticamente.</p>
    <div class="bkp-row" onclick="baixarModeloPacientes()"><div class="bkp-ic" style="background:#FFF4E0;color:#E7A400">${docIcon({cor:'#E7A400',ic:'<path d="M12 3v11m0 0l-4-4m4 4l4-4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20h16" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Baixar modelo (CSV)</b><span>Planilha com todas as colunas pra você preencher</span></div><span class="bkp-go"><i data-ic="download-simple"></i></span></div>
    <div class="bkp-row" onclick="$('#imp-pac-file').click()"><div class="bkp-ic" style="background:#E9F7EE;color:#2FA35F">${docIcon({cor:'#2FA35F',ic:'<path d="M12 21V10m0 0l-4 4m4-4l4 4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 4h16" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Importar planilha de pacientes</b><span>Arquivo CSV (Excel, Google Sheets ou outro sistema)</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></div>
    <input id="imp-pac-file" type="file" accept=".csv,text/csv" class="hide" onchange="importarPacientesCSV(this.files[0]);this.value='';">
    <div class="bkp-row" onclick="$('#imp-ag-file').click()"><div class="bkp-ic" style="background:#E8F0FF;color:#3E7BF0">${docIcon({cor:'#3E7BF0',ic:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9h16M8 3v4M16 3v4" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Importar agenda / sessões</b><span>CSV com Data, Horário, Paciente e Valor. Cria os agendamentos (e pacientes que faltarem)</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></div>
    <input id="imp-ag-file" type="file" accept=".csv,text/csv" class="hide" onchange="importarAgendaCSV(this.files[0]);this.value='';">
    <div class="bkp-row" onclick="$('#imp-pront-file').click()"><div class="bkp-ic" style="background:#F1EBFB;color:#7B54D3">${docIcon({cor:'#7B54D3',ic:'<path d="M7 3h10v18H7z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Importar prontuários / evoluções</b><span>CSV com registros clínicos. Vincula cada sessão ao paciente (você revisa antes)</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></div>
    <input id="imp-pront-file" type="file" accept=".csv,text/csv" class="hide" onchange="importarProntuariosCSV(this.files[0]);this.value='';">
    <div class="bkp-row" onclick="removerDuplicados()"><div class="bkp-ic" style="background:#FFF0F0;color:#C0616B">${docIcon({cor:'#C0616B',ic:'<path d="M8 8h9a2 2 0 0 1 2 2v9" stroke-linecap="round"/><rect x="5" y="5" width="11" height="11" rx="2"/>'})}</div><div class="bkp-tx"><b>Remover pacientes duplicados</b><span>Une cadastros com o mesmo nome (mantém agenda e prontuários)</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></div>

    <button class="btn danger sm" style="margin-top:16px" onclick="resetar()">Apagar todos os dados</button>
  </div>
  <div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Conta</div>
    <div class="info-grid" style="margin-bottom:14px">
      <div><div class="il">Profissional</div><div class="iv">${esc(AUTH?AUTH.nome:'-')}</div></div>
      <div><div class="il">E-mail</div><div class="iv">${esc(AUTH?AUTH.email:'-')}</div></div>
      ${AUTH&&AUTH.reg?`<div><div class="il">Registro</div><div class="iv">${esc(AUTH.reg)}</div></div>`:''}
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="btn ghost sm" onclick="tutStart()"><i data-ic="arrows-clockwise"></i>Rever tutorial</button>
      <button class="btn danger ghost sm" onclick="gateLogout()">Sair da conta</button>
    </div>
    ${_DEMO?'':`<div style="border-top:1px solid var(--line);margin-top:16px;padding-top:14px">
      <div style="font-size:15px;font-weight:700;color:var(--er,#C62828);margin-bottom:4px">Excluir minha conta</div>
      <p style="color:var(--txs);font-size:14px;line-height:1.5;margin-bottom:10px">Apaga em definitivo sua conta e todos os dados: perfil, agenda, pacientes, prontuários, financeiro e documentos. Não dá pra desfazer. Baixe um backup antes, em "Backup e exportação" acima.</p>
      <button class="btn danger sm" onclick="abrirExcluirConta()">Excluir minha conta</button>
    </div>`}
  </div>
  <div class="card" style="padding:22px;max-width:560px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Privacidade e termos</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:14px">Como cuidamos dos dados e as regras de uso do Painel. Vale a pena reler quando quiser.</p>
    <div style="display:flex;flex-direction:column;gap:2px">
      <a class="bkp-row" href="/landing/profissional-lgpd.html" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="bkp-ic" style="background:#E9F7EE;color:#2FA35F">${docIcon({cor:'#2FA35F',ic:'<path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" stroke-linecap="round" stroke-linejoin="round"/>'})}</div><div class="bkp-tx"><b>Termo do profissional (LGPD)</b><span>Sua responsabilidade como controlador dos dados</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></a>
      <a class="bkp-row" href="/landing/privacidade.html" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="bkp-ic" style="background:#E8F0FF;color:#3E7BF0">${docIcon({cor:'#3E7BF0',ic:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Política de Privacidade</b><span>O que coletamos e como protegemos</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></a>
      <a class="bkp-row" href="/landing/termos.html" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="bkp-ic" style="background:#F1EBFB;color:#7B54D3">${docIcon({cor:'#7B54D3',ic:'<path d="M7 3h10v18H7z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3" stroke-linecap="round"/>'})}</div><div class="bkp-tx"><b>Termos de Uso</b><span>As regras de uso do dichava.app</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></a>
      <a class="bkp-row" href="/landing/seguranca.html" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="bkp-ic" style="background:#FFF3E0;color:#EA8B0C">${docIcon({cor:'#EA8B0C',ic:'<path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" stroke-linejoin="round"/>'})}</div><div class="bkp-tx"><b>Segurança</b><span>Como os dados ficam protegidos</span></div><span class="bkp-go"><i data-ic="caret-right-b"></i></span></a>
    </div>
  </div>`;
}
async function salvarConfig(){
  const nome=$('#cf-clin').value.trim()||'Minha Clínica';
  DB.config.clinica=nome;
  DB.config.profissional=$('#cf-prof').value.trim()||'Profissional';
  DB.config.especialidade=$('#cf-esp').value.trim();
  // grava o nome também na coluna clinicas.nome (fonte do sidebar/cabeçalho)
  if(CLINICA && _SB && !_DEMO){
    try{ const{error}=await _SB.from('clinicas').update({nome}).eq('id',CLINICA.id); if(!error) CLINICA.nome=nome; }catch(e){}
  }
  save(); syncHeader(); toast('Configurações salvas'); render();
}
function syncHeader(){ $('#side-prof').textContent=(AUTH&&AUTH.nome)||DB.config.profissional||'Profissional'; $('#side-clin').textContent=(CLINICA&&CLINICA.nome)||DB.config.clinica||'Minha Clínica'; }

/* ===== Assinatura digital (canvas pad) ===== */
let _assinPad=null;
function initAssinPad(){
  const cv=document.getElementById('assin-pad'); if(!cv)return; _assinPad={cv,drawn:false};
  const dpr=window.devicePixelRatio||1; const r=cv.getBoundingClientRect();
  cv.width=Math.max(1,r.width*dpr); cv.height=Math.max(1,r.height*dpr);
  const ctx=cv.getContext('2d'); ctx.scale(dpr,dpr); ctx.lineWidth=2.4; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.strokeStyle='#111';
  _assinPad.ctx=ctx; let drawing=false;
  const pos=e=>{const b=cv.getBoundingClientRect();const t=e.touches?e.touches[0]:e;return{x:t.clientX-b.left,y:t.clientY-b.top};};
  const start=e=>{drawing=true;const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);e.preventDefault();};
  const move=e=>{if(!drawing)return;const p=pos(e);ctx.lineTo(p.x,p.y);ctx.stroke();_assinPad.drawn=true;e.preventDefault();};
  const end=()=>{drawing=false;};
  cv.addEventListener('mousedown',start); cv.addEventListener('mousemove',move); window.addEventListener('mouseup',end);
  cv.addEventListener('touchstart',start,{passive:false}); cv.addEventListener('touchmove',move,{passive:false}); cv.addEventListener('touchend',end);
}
function limparAssinatura(){ const cv=document.getElementById('assin-pad'); if(cv&&_assinPad){_assinPad.ctx.clearRect(0,0,cv.width,cv.height);_assinPad.drawn=false;} }
function salvarAssinatura(){
  if(!_assinPad||!_assinPad.drawn){toast('Desenhe a assinatura primeiro',1);return;}
  // recorta o traço num canvas branco pra ficar leve e legível
  const cv=_assinPad.cv; DB.config.assinatura=cv.toDataURL('image/png'); save(); toast('Assinatura salva'); render();
}
function removerAssinatura(){ if(!confirm('Remover a assinatura salva?'))return; delete DB.config.assinatura; save(); toast('Assinatura removida'); render(); }
function assinaturaUpload(file){
  if(!file)return;
  if(!/^image\//.test(file.type||'')){toast('Envie uma imagem (JPG/PNG).',1);return;}
  if(file.size>8*1024*1024){toast('Imagem muito grande (máx. 8 MB)',1);return;}
  const rd=new FileReader();
  rd.onload=()=>{const img=new Image();img.onload=()=>{const cv=document.createElement('canvas');const mw=560,sc=Math.min(1,mw/img.width);cv.width=img.width*sc;cv.height=img.height*sc;const cx=cv.getContext('2d');cx.drawImage(img,0,0,cv.width,cv.height);DB.config.assinatura=cv.toDataURL('image/png');save();toast('Assinatura enviada');render();};img.src=rd.result;};
  rd.readAsDataURL(file);
}

/* =============== DOCUMENTOS (recibos, declarações, pareceres...) =============== */
const DOC_TIPOS=[
  {k:'recibo',nome:'Recibo de pagamento',desc:'Comprovante de valor recebido',cor:'#2FA35F',bg:'#E9F7EE',ic:'<path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21V3Z"/><path d="M9 8.5h6M9 12.5h6" stroke-linecap="round"/>'},
  {k:'declaracao',nome:'Declaração de comparecimento',desc:'Comprova presença no atendimento',cor:'#3E7BF0',bg:'#E8F0FF',ic:'<path d="M7 3h7l4 4v14H7z"/><path d="M9.3 13l2 2 4-4.2" stroke-linecap="round" stroke-linejoin="round"/>'},
  {k:'atestado',nome:'Atestado',desc:'Afastamento / repouso',cor:'#0EA5A0',bg:'#E0F5F3',ic:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 8.5v6M9 11.5h6" stroke-linecap="round"/>'},
  {k:'parecer',nome:'Parecer / Relatório',desc:'Documento técnico descritivo',cor:'#7B54D3',bg:'#F1EBFB',ic:'<path d="M7 3h10v18H7z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3" stroke-linecap="round"/>'},
  {k:'encaminhamento',nome:'Encaminhamento',desc:'Encaminha a outro profissional/serviço',cor:'#E0742F',bg:'#FCEEE2',ic:'<path d="M4 12h12" stroke-linecap="round"/><path d="M12 6.5 17.5 12 12 17.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 5v14" stroke-linecap="round"/>'},
];
function docIcon(t){return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${t.cor}" stroke-width="1.8">${t.ic}</svg>`;}
// Modelos de parecer/relatório por especialidade — texto-base editável
const MODELOS_ESP=[
  {k:'psi',esp:'Psicologia',titulo:'Relatório psicológico',texto:'1. IDENTIFICAÇÃO\nPaciente atendido(a) em processo psicoterapêutico desde ____/____/______.\n\n2. DEMANDA / QUEIXA\nDescreva a demanda inicial e os objetivos do acompanhamento.\n\n3. PROCEDIMENTOS\nAtendimentos individuais, com frequência ____, em abordagem ____________.\n\n4. ANÁLISE\nDescreva a evolução, recursos e aspectos observados ao longo do processo.\n\n5. CONCLUSÃO\nConsiderações finais e, quando cabível, encaminhamentos e recomendações.\n\n(Elaborado conforme a Resolução CFP nº 06/2019.)'},
  {k:'psiq',esp:'Psiquiatria',titulo:'Relatório médico',texto:'IDENTIFICAÇÃO: paciente em acompanhamento psiquiátrico.\n\nHISTÓRIA CLÍNICA: descreva o quadro, início e evolução dos sintomas.\n\nCONDUTA / PLANO TERAPÊUTICO: descreva a abordagem (medicamentosa e/ou psicossocial), na perspectiva da redução de danos.\n\nSITUAÇÃO ATUAL: descreva o estado atual e a adesão ao tratamento.\n\nCONCLUSÃO / RECOMENDAÇÕES.'},
  {k:'social',esp:'Serviço Social',titulo:'Relatório social',texto:'1. IDENTIFICAÇÃO E DEMANDA\nDescreva a situação apresentada.\n\n2. SITUAÇÃO SOCIOFAMILIAR\nComposição familiar, moradia, renda, rede de apoio e vínculos.\n\n3. ANÁLISE SOCIAL\nAnálise da realidade social e dos determinantes envolvidos.\n\n4. PARECER / ENCAMINHAMENTOS\nConclusão técnica e encaminhamentos à rede socioassistencial.'},
  {k:'rd',esp:'Redução de danos',titulo:'Relatório de acompanhamento (RD)',texto:'CONTEXTO: acompanhamento na lógica da redução de danos, sem exigência de abstinência.\n\nPADRÃO DE USO E METAS PACTUADAS: descreva o uso relatado e as metas construídas com o paciente.\n\nESTRATÉGIAS DE CUIDADO: práticas de menor risco, autocuidado e apoio adotadas.\n\nEVOLUÇÃO: mudanças observadas no período.\n\nCONSIDERAÇÕES E PRÓXIMOS PASSOS.'},
  {k:'alta',esp:'Encerramento',titulo:'Relatório de encerramento',texto:'MOTIVO DO ENCERRAMENTO: descreva (alta, transferência, decisão do paciente etc.).\n\nRESUMO DO ACOMPANHAMENTO: período, objetivos e principais avanços.\n\nSITUAÇÃO NA ALTA: estado atual do paciente.\n\nRECOMENDAÇÕES / PORTAS ABERTAS PARA RETORNO.'},
];
function aplicarModeloEsp(){
  const sel=$('#d-modelo'); if(!sel||!sel.value)return;
  const m=MODELOS_ESP.find(x=>x.k===sel.value); if(!m)return;
  const tx=$('#d-texto'), tt=$('#d-titulo');
  if(tx&&(!tx.value.trim()||confirm('Substituir o conteúdo atual pelo modelo?'))){ tx.value=m.texto; if(tt)tt.value=m.titulo; }
}
function viewDocumentos(){
  const docs=(DB.documentos||[]).slice().sort((a,b)=>(b.criadoEm||0)-(a.criadoEm||0));
  const lixo='<svg width="15" height="15" viewBox="0 0 24 24" style="vertical-align:-2px"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Z" fill="#9AA3AD"/><path d="M6 8h12l-1 12a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 8Z" fill="#C0616B"/><g stroke="#fff" stroke-width="1.2"><path d="M10 11v7M14 11v7"/></g></svg>';
  return `<div class="sec-title" style="margin-top:2px">Emitir documento</div>
  <div class="doc-grid">
    ${DOC_TIPOS.map(t=>`<button class="doccard" onclick="formDocumento('${t.k}')" style="--dc:${t.cor}">
      <span class="doccard-ic" style="background:${t.bg}">${docIcon(t)}</span>
      <span class="doccard-tx"><span class="doccard-n">${t.nome}</span><span class="doccard-d">${t.desc}</span></span>
      <span class="doccard-go"><i data-ic="plus-b"></i></span>
    </button>`).join('')}
  </div>
  <div class="sec-title" style="display:flex;align-items:center;gap:8px">Documentos emitidos ${docs.length?`<span class="doc-count">${docs.length}</span>`:''}</div>
  ${docs.length?`<div class="card" style="padding:6px 4px"><div class="tbl-wrap"><table class="doc-tbl"><thead><tr><th>Data</th><th>Tipo</th><th>Paciente</th><th></th></tr></thead><tbody>
    ${docs.map(d=>{const t=DOC_TIPOS.find(x=>x.k===d.tipo)||{nome:d.tipo,cor:'#8A8A8A'};return `<tr>
      <td class="mono">${fmtDate(d.data)}</td>
      <td><span class="doc-pill" style="color:${t.cor};background:${t.bg||'var(--cin)'}">${t.nome}</span></td>
      <td>${esc(d.pacienteNome||'-')}</td>
      <td style="text-align:right;white-space:nowrap"><button class="btn sm ghost" onclick="imprimirDocumento('${d.id}')"><i data-ic="download-simple"></i>Imprimir</button> <button class="btn sm ghost" onclick="formDocumento('${d.tipo}','${d.id}')">Editar</button> <button class="icon-btn" style="width:32px;height:32px;font-size:15.5px;box-shadow:none;background:transparent" onclick="delDocumento('${d.id}')" title="Excluir">${lixo}</button></td>
    </tr>`}).join('')}
  </tbody></table></div></div>`:`<div class="card empty"><div class="big"><i data-ic="file-text"></i></div><b>Nenhum documento ainda</b>Escolha um tipo acima para emitir o primeiro.</div>`}
  <p style="font-size:14px;color:var(--txm);margin:12px 2px 0">Modelos padronizados de apoio. Confira a adequação às normas do seu conselho antes de assinar e emitir. O CID só deve constar com autorização do paciente.</p>`;
}
function formDocumento(tipo,id){
  const d=id?DB.documentos.find(x=>x.id===id):{tipo,data:todayISO()};
  const t=DOC_TIPOS.find(x=>x.k===tipo)||{nome:'Documento'};
  const opts=DB.pacientes.slice().sort((x,y)=>x.nome.localeCompare(y.nome)).map(p=>`<option value="${p.id}" ${p.id===d.pacienteId?'selected':''}>${esc(p.nome)}</option>`).join('');
  let campos='';
  if(tipo==='recibo') campos=`<div class="row2"><div class="field"><label>Valor (R$)</label><input id="d-valor" type="number" step="0.01" value="${esc(d.valor||'')}"></div><div class="field"><label>Referente a</label><input id="d-ref" value="${esc(d.ref||'sessão de atendimento')}"></div></div>`;
  else if(tipo==='declaracao') campos=`<div class="row2"><div class="field"><label>Das (hora)</label><input id="d-hi" type="time" value="${esc(d.hi||'09:00')}"></div><div class="field"><label>Às (hora)</label><input id="d-hf" type="time" value="${esc(d.hf||'10:00')}"></div></div>`;
  else if(tipo==='atestado') campos=`<div class="row2"><div class="field"><label>Dias de afastamento</label><input id="d-dias" type="number" value="${esc(d.dias||'1')}"></div><div class="field"><label>CID (opcional)</label><input id="d-cid" value="${esc(d.cid||'')}" placeholder="vazio = sigilo"></div></div><div class="field"><label>Observação (opcional)</label><textarea id="d-obs">${esc(d.obs||'')}</textarea></div>`;
  else if(tipo==='parecer') campos=`<div class="field"><label>Modelo por especialidade <span style="color:var(--txm);font-weight:400">(opcional, preenche um texto-base)</span></label><select id="d-modelo" onchange="aplicarModeloEsp()"><option value="">Começar do zero</option>${MODELOS_ESP.map(m=>`<option value="${m.k}">${esc(m.esp)} · ${esc(m.titulo)}</option>`).join('')}</select></div><div class="field"><label>Título</label><input id="d-titulo" value="${esc(d.titulo||'Parecer técnico')}"></div><div class="field"><label>Conteúdo</label><textarea id="d-texto" style="min-height:180px" placeholder="Descreva o parecer/relatório... ou escolha um modelo acima.">${esc(d.texto||'')}</textarea></div>`;
  else if(tipo==='encaminhamento') campos=`<div class="field"><label>Encaminhar para</label><input id="d-para" value="${esc(d.para||'')}" placeholder="Ex.: Psiquiatria, CAPS, Nutrição"></div><div class="field"><label>Motivo</label><textarea id="d-motivo">${esc(d.motivo||'')}</textarea></div>`;
  openModal(`<div class="modal"><div class="modal-head"><h3>${id?'Editar':'Novo'}: ${t.nome}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="row2"><div class="field"><label>Paciente</label><select id="d-pac"><option value="">Selecione</option>${opts}</select></div><div class="field"><label>Data</label><input id="d-data" type="date" value="${d.data||todayISO()}"></div></div>
      ${campos}
      <p style="font-size:14px;color:var(--txs);background:var(--cin);border-radius:10px;padding:9px 11px">O cabeçalho e a assinatura usam o nome e o registro do profissional. Confira a adequação ao seu conselho.</p>
    </div>
    <div class="modal-foot">${id?`<button class="btn danger ghost" style="margin-right:auto" onclick="delDocumento('${id}')">Excluir</button>`:''}<button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn" onclick="runBusy(this,'Gerando…',()=>salvarDocumento('${tipo}','${id||''}'))">Salvar e gerar</button></div>
  </div>`);
}
function salvarDocumento(tipo,id){
  const gv=x=>{const el=$('#'+x);return el?el.value.trim():'';};
  const pacId=gv('d-pac'); const pacienteNome=pacId?pacNome(pacId):'';
  const dados={tipo,data:$('#d-data').value,pacienteId:pacId,pacienteNome,
    valor:gv('d-valor'),ref:gv('d-ref'),hi:gv('d-hi'),hf:gv('d-hf'),dias:gv('d-dias'),cid:gv('d-cid'),obs:gv('d-obs'),
    titulo:gv('d-titulo'),texto:gv('d-texto'),para:gv('d-para'),motivo:gv('d-motivo')};
  if(id){ Object.assign(DB.documentos.find(x=>x.id===id),dados); }
  else { dados.id=uid(); dados.criadoEm=now(); DB.documentos.push(dados); id=dados.id; }
  save(); closeModal(); toast('Documento salvo'); render(); imprimirDocumento(id);
}
function delDocumento(id){ if(!confirm('Excluir este documento?'))return; DB.documentos=(DB.documentos||[]).filter(d=>d.id!==id); save(); try{closeModal();}catch(e){} toast('Documento excluído'); render(); }
function docCorpo(d){
  const pac=d.pacienteNome||'____________________', dataF=fmtDate(d.data);
  if(d.tipo==='recibo') return `<p>Recebi de <b>${esc(pac)}</b> a importância de <b>R$ ${esc(d.valor||'________')}</b>, referente a <b>${esc(d.ref||'atendimento')}</b>.</p><p>Para clareza, firmo o presente recibo.</p>`;
  if(d.tipo==='declaracao') return `<p>Declaro, para os devidos fins, que <b>${esc(pac)}</b> compareceu a atendimento em <b>${dataF}</b>${(d.hi&&d.hf)?`, no período das <b>${esc(d.hi)}</b> às <b>${esc(d.hf)}</b>`:''}.</p>`;
  if(d.tipo==='atestado') return `<p>Atesto, para os devidos fins, que <b>${esc(pac)}</b> necessita de afastamento de suas atividades por <b>${esc(d.dias||'__')} dia(s)</b>, a partir de <b>${dataF}</b>.</p>${d.cid?`<p>CID: <b>${esc(d.cid)}</b> (informado mediante autorização do paciente).</p>`:''}${d.obs?`<p>${esc(d.obs)}</p>`:''}`;
  if(d.tipo==='parecer') return `<p style="text-align:center"><b>${esc(d.titulo||'Parecer técnico')}</b></p><p><b>Paciente:</b> ${esc(pac)}</p><p style="white-space:pre-wrap">${esc(d.texto||'')}</p>`;
  if(d.tipo==='encaminhamento') return `<p>Encaminho <b>${esc(pac)}</b> para <b>${esc(d.para||'____________________')}</b>.</p>${d.motivo?`<p><b>Motivo:</b> ${esc(d.motivo)}</p>`:''}`;
  return '';
}
function imprimirDocumento(id){
  const d=(DB.documentos||[]).find(x=>x.id===id); if(!d)return;
  const t=DOC_TIPOS.find(x=>x.k===d.tipo)||{nome:'Documento'};
  const cli=(CLINICA&&CLINICA.nome)||DB.config.clinica||'';
  const prof=(AUTH&&AUTH.nome)||DB.config.profissional||'____________________';
  const reg=(AUTH&&AUTH.reg)||'';
  const html=`<html><head><meta charset="utf-8"><title>${t.nome}: ${esc(d.pacienteNome||'')}</title>
    <style>body{font-family:Georgia,'Times New Roman',serif;color:#1a1a1a;max-width:720px;margin:30px auto;padding:0 30px;line-height:1.7}
    .hd{text-align:center;border-bottom:2px solid #333;padding-bottom:10px;margin-bottom:26px}
    .hd b{font-size:18px} .hd small{color:#555;font-size:13px;display:block}
    h1{font-size:17px;text-align:center;margin:0 0 22px;text-transform:uppercase;letter-spacing:1px}
    p{margin:0 0 12px;text-align:justify}
    .sig{margin-top:64px;text-align:center} .sig .line{border-top:1px solid #333;width:280px;margin:0 auto 4px}
    .sig img{max-width:230px;max-height:78px;object-fit:contain;display:block;margin:0 auto -6px}
    .foot{margin-top:40px;font-size:11px;color:#888;border-top:1px solid #eee;padding-top:8px}
    @media print{body{margin:0}}</style></head>
    <body>
    <div class="hd"><b>${esc(cli||prof)}</b><small>${esc(prof)}${reg?' · '+esc(reg):''}</small></div>
    <h1>${t.nome}</h1>
    ${docCorpo(d)}
    <p style="text-align:right;margin-top:26px">${fmtDate(d.data)}.</p>
    <div class="sig">${DB.config.assinatura?`<img src="${DB.config.assinatura}" alt="assinatura">`:''}<div class="line"></div><b>${esc(prof)}</b><br><small>${reg?esc(reg):'Registro profissional'}</small></div>
    <div class="foot">Documento gerado pelo dichava.app (ferramenta de apoio). A adequação às normas do conselho profissional e a validade da assinatura são de responsabilidade do profissional emissor.</div>
    </body></html>`;
  const w=window.open('','_blank'); if(!w){toast('Permita pop-ups para gerar o documento',1);return;}
  w.document.write(html); w.document.close(); setTimeout(()=>{try{w.print();}catch(e){}},400);
}

/* =============== MENSAGENS (chat com pacientes) =============== */
let PCONVS=[], _pconv=null, _ppoll=null, _pchatSig=undefined, _pchatN=0;
function viewMensagens(){ return '<div style="max-width:640px">'+solicitacoesBanner()+'<div class="sec-title" style="margin-top:4px">Conversas</div><div id="conv-list">'+skelList(4)+'</div></div>'; }
async function carregarConversas(){
  const box=document.getElementById('conv-list'); if(!box||!_SB||!AUTH)return;
  try{
    const{data}=await _SB.from('conversas').select('*').eq('prof_id',AUTH.id).order('atualizado_em',{ascending:false});
    PCONVS=data||[];
    if(!PCONVS.length){ box.innerHTML='<div class="card empty"><div class="big"><i data-ic="chats-circle"></i></div><b>Nenhuma conversa ainda</b>Quando um paciente falar com você pelo app, aparece aqui.</div>'; atualizarBadgeMsgs(); return; }
    box.innerHTML='<div class="card" style="padding:4px 10px">'+PCONVS.map(c=>{const nova=c.atualizado_em&&(!c.prof_lida_em||new Date(c.atualizado_em)>new Date(c.prof_lida_em));return `<div class="conv-row" onclick="abrirConversaPanel('${c.id}')"><div class="avatar">${initials(c.user_nome||'?')}</div><div style="flex:1;min-width:0"><b>${esc(c.user_nome||'Paciente')}</b><div style="font-size:14px;color:var(--txs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.ultima_msg||'Nova conversa')}</div></div>${nova?'<span style="width:10px;height:10px;border-radius:50%;background:var(--er);flex-shrink:0"></span>':''}</div>`;}).join('')+'</div>';
    atualizarBadgeMsgs();
  }catch(e){ box.innerHTML='<div class="card empty">Não consegui carregar as conversas.</div>'; }
}
function atualizarBadgeMsgs(){ const n=(PCONVS||[]).filter(c=>c.atualizado_em&&(!c.prof_lida_em||new Date(c.atualizado_em)>new Date(c.prof_lida_em))).length+(SOLIC||[]).length; ['badge-msgs','badge-msgs-m'].forEach(id=>{const b=document.getElementById(id);if(b){b.textContent=n||'';b.style.display=n?'':'none';}}); }
async function contarMsgsPanel(){ if(!_SB||!AUTH)return; try{ const{data}=await _SB.from('conversas').select('atualizado_em,prof_lida_em').eq('prof_id',AUTH.id); const n=(data||[]).filter(c=>c.atualizado_em&&(!c.prof_lida_em||new Date(c.atualizado_em)>new Date(c.prof_lida_em))).length+(SOLIC||[]).length; const b=document.getElementById('badge-msgs'); if(b){b.textContent=n||'';b.style.display=n?'':'none';} }catch(e){} }

/* ── Vigia de mensagens (reforço): enquanto o painel está aberto, checa
      mensagens novas a cada 20s, atualiza o badge e mostra um aviso local.
      Complementa o push do servidor (que cobre o painel fechado). ── */
let _msgWatchT=null, _msgSeen=null;
async function _watchMsgs(){
  if(!_SB||!AUTH||_DEMO)return;
  try{
    const{data}=await _SB.from('conversas').select('id,user_nome,ultima_msg,atualizado_em,prof_lida_em').eq('prof_id',AUTH.id);
    const convs=data||[];
    const naoLidas=convs.filter(c=>c.atualizado_em&&(!c.prof_lida_em||new Date(c.atualizado_em)>new Date(c.prof_lida_em)));
    const n=naoLidas.length+((typeof SOLIC!=='undefined'&&SOLIC)?SOLIC.length:0);
    ['badge-msgs','badge-msgs-m'].forEach(id=>{const b=document.getElementById(id);if(b){b.textContent=n||'';b.style.display=n?'':'none';}});
    if(_msgSeen===null){ _msgSeen={}; naoLidas.forEach(c=>_msgSeen[c.id]=c.atualizado_em); return; } // 1ª passada: só memoriza
    naoLidas.forEach(c=>{
      const antes=_msgSeen[c.id];
      const nova=!antes||new Date(c.atualizado_em)>new Date(antes);
      const aberta=(typeof _pconv!=='undefined'&&_pconv&&_pconv.id===c.id);
      if(nova&&!aberta) _notifMsgLocal(c);
    });
    const novo={}; naoLidas.forEach(c=>novo[c.id]=c.atualizado_em); _msgSeen=novo;
  }catch(e){}
}
function _notifMsgLocal(c){
  try{
    if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
    // se já está olhando as mensagens com o painel na frente, não precisa de aviso de sistema
    if(document.visibilityState==='visible'&&route==='mensagens')return;
    const titulo=(c.user_nome||'Paciente')+' te enviou uma mensagem';
    const corpo=(c.ultima_msg||'Nova mensagem').slice(0,120);
    const opts={body:corpo,icon:'../icones/painel-2-192.png',badge:'../icones/painel-2-192.png',tag:'msg-'+c.id,renotify:true,data:{url:location.pathname}};
    const mostrar=(reg)=>{ try{ if(reg&&reg.showNotification) reg.showNotification(titulo,opts); else if('Notification' in window) new Notification(titulo,{body:corpo}); }catch(_){} };
    if('serviceWorker' in navigator) navigator.serviceWorker.getRegistration('./').then(reg=>mostrar(reg||_swRegClin)).catch(()=>mostrar(_swRegClin));
    else mostrar(null);
  }catch(e){}
}
function iniciarWatchMsgs(){ if(_DEMO)return; clearInterval(_msgWatchT); _msgSeen=null; _watchMsgs(); _msgWatchT=setInterval(_watchMsgs,20000); }
function abrirConversaPanel(id){
  const c=PCONVS.find(x=>x.id===id); if(!c)return; _pconv=c;
  openModal(`<div class="modal"><div class="modal-head"><div class="avatar">${initials(c.user_nome||'?')}</div><h3 style="flex:1">${esc(c.user_nome||'Paciente')}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="fecharConversaPanel()"><i data-ic="x-b"></i></button></div>
    <div id="pchat-scroll" style="height:54vh;overflow-y:auto;display:flex;flex-direction:column;gap:8px;background:var(--cin);padding:16px"></div>
    <div class="modal-foot" style="gap:8px"><textarea id="pchat-input" rows="1" placeholder="Escreva uma mensagem…" style="flex:1;resize:none;max-height:100px;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;font-family:inherit;background:var(--bg)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();enviarMsgPanel();}"></textarea><button class="btn" onclick="enviarMsgPanel()">Enviar</button></div>
  </div>`);
  _pchatSig=undefined; _pchatN=0; carregarMsgsPanel(true); clearInterval(_ppoll); _ppoll=setInterval(()=>carregarMsgsPanel(false),4000); marcarLidaPanel();
}
function fecharConversaPanel(){ clearInterval(_ppoll); closeModal(); carregarConversas(); }
async function carregarMsgsPanel(scroll){
  if(!_SB||!_pconv)return;
  try{
    const{data}=await _SB.from('mensagens').select('*').eq('conversa_id',_pconv.id).order('criado_em',{ascending:true});
    const msgs=data||[]; const sc=document.getElementById('pchat-scroll'); if(!sc)return;
    const sig=msgs.length+'|'+(msgs.length?msgs[msgs.length-1].criado_em:'');
    // atualização automática (polling) sem novidade: não mexe na tela, deixa a leitura em paz
    if(!scroll && sig===_pchatSig) return;
    const novaMsg = _pchatSig!==undefined && sig!==_pchatSig && msgs.length>_pchatN;
    const perto = (sc.scrollHeight - sc.scrollTop - sc.clientHeight) < 80; // já estava no fim?
    const prevTop=sc.scrollTop;
    _pchatSig=sig; _pchatN=msgs.length;
    sc.innerHTML=msgs.map(m=>{const mine=m.de_id===AUTH.id;const hora=new Date(m.criado_em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return `<div style="max-width:78%;padding:9px 13px;border-radius:15px;font-size:15.5px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:var(--sh);${mine?'align-self:flex-end;background:var(--v);color:#fff;border-bottom-right-radius:5px':'align-self:flex-start;background:var(--card);border-bottom-left-radius:5px'}">${esc(m.texto)}<div style="font-size:12.5px;opacity:.6;text-align:right;margin-top:3px">${hora}</div></div>`;}).join('')||'<div style="margin:auto;color:var(--txm);font-size:15px">Sem mensagens ainda. Diga um oi <svg width="16" height="16" viewBox="0 0 24 24" style="vertical-align:-3px"><path d="M13 3.5a1.4 1.4 0 0 1 2.7.5v6l1.2-3.3a1.4 1.4 0 0 1 2.6 1l-1.6 5.2A6.5 6.5 0 0 1 5.6 12l-1.5-3a1.4 1.4 0 0 1 2.4-1.4l1 1.6-2-4.2a1.4 1.4 0 0 1 2.5-1.2l1.4 3-.9-4.3A1.4 1.4 0 0 1 11 1.9l1 4.6V3.5Z" fill="#F4B740"/></svg></div>';
    // rola pro fim só ao abrir/enviar (scroll=true) ou quando chega msg nova e ela já estava no fim; senão preserva a posição de leitura
    if(scroll || (novaMsg && perto)) sc.scrollTop=sc.scrollHeight;
    else sc.scrollTop=prevTop;
  }catch(e){}
}
async function enviarMsgPanel(){
  const el=document.getElementById('pchat-input'); const txt=(el.value||'').trim(); if(!txt||!_pconv||!_SB)return; el.value='';
  try{
    const agora=new Date().toISOString();
    await _SB.from('mensagens').insert({conversa_id:_pconv.id,de_id:AUTH.id,texto:txt});
    await _SB.from('conversas').update({ultima_msg:txt.slice(0,120),atualizado_em:agora,prof_lida_em:agora}).eq('id',_pconv.id);
    try{ _SB.functions.invoke('push-msg',{body:{conversa_id:_pconv.id,de_id:AUTH.id,texto:txt}}); }catch(e){}
    carregarMsgsPanel(true);
  }catch(e){ toast('Não enviou',1); el.value=txt; }
}
async function marcarLidaPanel(){ if(!_SB||!_pconv)return; try{ await _SB.from('conversas').update({prof_lida_em:new Date().toISOString()}).eq('id',_pconv.id);}catch(e){} }
/* =============== MEU PERFIL =============== */
async function carregarPerfil(){
  const v=document.getElementById('view'); if(!v||!_SB||!AUTH)return;
  try{
    const{data:p}=await _SB.from('profissionais').select('*').eq('id',AUTH.id).maybeSingle();
    if(!p){ v.innerHTML='<div class="card" style="padding:22px;max-width:560px"><b>Você ainda não tem um perfil público.</b><p style="color:var(--txs);font-size:15px;margin-top:8px">Crie seu perfil profissional no <b>app dichava</b> (área do profissional) para aparecer na rede e receber pacientes.</p></div>'; return; }
    const mod=(p.modalidade||'').includes('online')&&(p.modalidade||'').includes('presencial')?'Online e presencial':(p.modalidade||'').includes('online')?'Online':'Presencial';
    const st={pendente:'Em análise',aprovado:'Aprovado',rejeitado:'Reprovado',reaprovar:'Em análise (edição)'}[p.status]||p.status||'-';
    // mesma regra da view profissionais_pub: Profissional, Clínica ou quem já estava antes da mudança
    const foraDir=p.diretorio_legado===false&&!['profissional','clinica'].includes(p.plano);
    v.innerHTML=`<div class="card" style="padding:22px;max-width:620px">
      <div class="cell-user" style="margin-bottom:14px"><div class="avatar" style="width:54px;height:54px;font-size:19px">${initials(p.nome)}</div><div><b style="font-size:17px">${esc(p.nome)}</b><div style="color:var(--txs);font-size:15px">${esc(p.tipo_prof||'')}${p.reg?' · '+esc(p.reg):''}</div><span class="chip ${p.status==='aprovado'?'v':(p.status==='rejeitado'?'e':'a')}" style="margin-top:4px">${st}</span></div></div>
      ${p.bio?`<div class="pro-field"><div class="lbl">Bio</div><div class="val">${esc(p.bio)}</div></div>`:''}
      ${p.especialidades?`<div class="pro-field"><div class="lbl">Especialidades</div><div class="val">${esc(p.especialidades)}</div></div>`:''}
      <div class="info-grid" style="margin-top:10px">
        <div><div class="il">Modalidade</div><div class="iv">${mod}</div></div>
        ${p.valor?`<div><div class="il">Valor médio</div><div class="iv">${esc(p.valor)}</div></div>`:''}
        ${p.cidade?`<div><div class="il">Cidade</div><div class="iv">${esc(p.cidade)}</div></div>`:''}
        ${p.telefone?`<div><div class="il">WhatsApp</div><div class="iv">${esc(p.telefone)}</div></div>`:''}
      </div>
      <button class="btn" style="margin-top:16px" onclick="editarPerfilPanel()"><i data-ic="pencil-simple"></i>Editar perfil público</button>
      <p style="font-size:14px;color:var(--txm);margin-top:10px">Alterações no perfil público passam por <b>nova aprovação</b> da equipe. A <b>disponibilidade de agendamento</b> você define em <b>Configurações</b>.</p>
      ${foraDir?`<div style="margin-top:16px;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--cin)">
        <div style="font-weight:700;font-size:15.5px">Seu plano não inclui o diretório</div>
        <div style="font-size:14px;color:var(--txs);margin-top:3px">No Essencial, o painel é para o seu uso e o perfil não aparece na rede. O diretório faz parte dos planos <b>Profissional</b> e <b>Clínica</b>.</div>
      </div>`:`<div style="margin-top:16px;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--cin)">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="flex:1">
            <div style="font-weight:700;font-size:15.5px">${p.oculto_diretorio?'<i data-ic="eye-slash"></i>Perfil oculto no diretório':'<i data-ic="eye"></i>Perfil visível no diretório'}</div>
            <div style="font-size:14px;color:var(--txs);margin-top:3px">${p.oculto_diretorio?'Seu perfil <b>não aparece</b> para os pacientes. Você continua com acesso normal ao painel.':'Seu perfil aparece na rede para os pacientes. Você pode ocultá-lo e continuar usando o painel normalmente.'}</div>
          </div>
          <button class="btn ${p.oculto_diretorio?'':'ghost'} sm" style="white-space:nowrap" onclick="toggleOcultoDiretorio(${p.oculto_diretorio?'true':'false'})">${p.oculto_diretorio?'Mostrar no diretório':'Ocultar do diretório'}</button>
        </div>
      </div>`}
    </div>
    <div class="card jornada-card" style="padding:22px;max-width:620px;margin-top:16px">
      <div class="sec-title" style="margin-top:0">Como o paciente te vê</div>
      <p style="color:var(--txs);font-size:15px;margin-bottom:16px">Veja e entenda a jornada do outro lado, do momento em que o paciente te encontra até você confirmar o atendimento.</p>
      <div class="jornada">
        <div class="jstep"><div class="jic" style="background:#E9F7EE">${CIC.pacientes||''}</div><div class="jtx"><b>1. Seu perfil aparece</b><span>Na rede de profissionais do app, com foto, bio e avaliações.</span></div></div>
        <div class="jline"></div>
        <div class="jstep"><div class="jic" style="background:#E8F0FF">${CIC.agenda||''}</div><div class="jtx"><b>2. O paciente pede um horário</b><span>Escolhe um dia/hora e envia a solicitação pela sua página.</span></div></div>
        <div class="jline"></div>
        <div class="jstep"><div class="jic" style="background:#F1EBFB">${CIC.dash||''}</div><div class="jtx"><b>3. Você confirma na Agenda</b><span>Recebe o aviso e confirma. O atendimento entra na sua agenda.</span></div></div>
      </div>
      ${CLINICA?`<button class="btn" style="width:100%;justify-content:center;margin-top:18px" onclick="window.open('https://dichava.app/agendar/?c=${esc(CLINICA.codigo)}','_blank')">Ver minha página pública</button>
      <p style="font-size:14px;color:var(--txm);margin-top:9px;text-align:center">É exatamente o que o paciente vê ao te encontrar.</p>`:''}
    </div>
    ${CLINICA?`<div class="card" style="padding:22px;max-width:980px;margin-top:16px">
      <div class="sec-title" style="margin-top:0"><i data-ic="link-simple"></i>Link na bio: construtor</div>
      <p style="color:var(--txs);font-size:15px;margin-bottom:12px">Monte sua página pública (estilo Linktree): fundo, cores, fonte, textos e links. A prévia atualiza <b>ao vivo</b>. <b>Não passa por aprovação.</b></p>
      <div class="eq-code" style="border-style:solid;margin-bottom:16px"><span style="font-size:14px;color:var(--txs);font-weight:700;word-break:break-all;flex:1">dichava.app/bio/?c=${esc(CLINICA.codigo)}</span><button class="btn sm ghost cp" onclick="copiarLinkBio()">Copiar</button> <button class="btn sm ghost" onclick="window.open('https://dichava.app/bio/?c=${esc(CLINICA.codigo)}','_blank')">Abrir</button> <button class="btn sm ghost" onclick="qrBio()">QR code</button></div>
      <div class="bio-builder">
        <div class="bb-controls">
          <div class="bb-lbl">Fundo</div>
          <div class="bb-sw-row" id="bb-fundos"></div>
          <div style="display:flex;align-items:center;gap:10px;margin-top:9px;flex-wrap:wrap"><span style="font-size:14px;color:var(--txs)">Cor sólida:</span><input type="color" class="bb-color" id="bb-solid" value="#1B3A2A" oninput="setFundoSolid(this.value)"><label class="btn sm ghost" style="cursor:pointer"><i data-ic="image"></i>Imagem de fundo<input type="file" accept="image/*" id="bb-bgimg" onchange="setFundoImg(this)" style="display:none"></label></div>
          <div class="bb-lbl">Cor de destaque (botões)</div>
          <input type="color" class="bb-color" id="bb-acc" value="#ffffff" oninput="setCfg('botao.cor',this.value)">
          <div class="bb-lbl">Estilo dos botões</div>
          <div class="bb-seg" id="bb-estilo"><button data-v="suave" onclick="setCfg('botao.estilo','suave',this)">Suave</button><button data-v="preench" onclick="setCfg('botao.estilo','preench',this)">Preenchido</button><button data-v="contorno" onclick="setCfg('botao.estilo','contorno',this)">Contorno</button></div>
          <div class="bb-lbl">Cantos</div>
          <div class="bb-seg" id="bb-raio"><button data-v="6" onclick="setCfg('botao.raio',6,this)">Reto</button><button data-v="16" onclick="setCfg('botao.raio',16,this)">Médio</button><button data-v="26" onclick="setCfg('botao.raio',26,this)">Redondo</button></div>
          <div class="bb-lbl">Fonte</div>
          <div class="bb-seg" id="bb-fonte"><button data-v="" onclick="setCfg('fonte','',this)">Padrão</button><button data-v="serif" onclick="setCfg('fonte','serif',this)">Elegante</button><button data-v="round" onclick="setCfg('fonte','round',this)">Arredondada</button><button data-v="poppins" onclick="setCfg('fonte','poppins',this)">Poppins</button><button data-v="condensed" onclick="setCfg('fonte','condensed',this)">Condensada</button><button data-v="hand" onclick="setCfg('fonte','hand',this)">Manuscrita</button><button data-v="mono" onclick="setCfg('fonte','mono',this)">Mono</button></div>
          <div class="bb-lbl">Título</div><input class="bb-inp" id="bb-titulo" placeholder="${esc(p.nome)}" oninput="setCfg('titulo',this.value)">
          <div class="bb-lbl">Subtítulo</div><input class="bb-inp" id="bb-subt" placeholder="${esc(p.tipo_prof||'')}" oninput="setCfg('subtitulo',this.value)">
          <div class="bb-lbl">Texto do botão de agendar</div><input class="bb-inp" id="bb-txtag" placeholder="Agendar consulta" oninput="setCfg('txtAgendar',this.value)">
          <div class="bb-lbl">Mostrar</div>
          <div class="bb-toggles">
            <label><input type="checkbox" id="bb-nota" onchange="setCfg('mostrarNota',this.checked)"> Nota / avaliações</label>
            <label><input type="checkbox" id="bb-reg" onchange="setCfg('mostrarReg',this.checked)"> Registro (CRP/CRM)</label>
            <label><input type="checkbox" id="bb-selo" onchange="setCfg('selo',this.checked)"> Selo verificado</label>
            <label><input type="checkbox" id="bb-bio" onchange="setCfg('mostrarBio',this.checked)"> Bio</label>
          </div>
          <div class="bb-lbl">Links</div>
          <div id="biolinks-list"></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">
            <input id="bl-icone" placeholder="🔗" maxlength="2" style="width:50px;text-align:center;padding:9px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);font-size:15px">
            <input id="bl-titulo" placeholder="Título" style="flex:1;min-width:90px;padding:9px 11px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);font-size:15px">
            <input id="bl-url" placeholder="https://..." style="flex:1;min-width:120px;padding:9px 11px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);font-size:15px">
            <button aria-label="Adicionar link" title="Adicionar link" class="btn sm" onclick="addBioLink()"><i data-ic="plus-b"></i></button>
          </div>
          <button class="btn" style="margin-top:16px;width:100%" onclick="runBusy(this,'Publicando…',()=>salvarBio())">Salvar e publicar</button>
        </div>
        <div class="bb-preview"><div class="bb-phone"><iframe id="bio-frame" src="/bio/?preview=1" title="Prévia"></iframe></div><div style="font-size:13px;color:var(--txm);text-align:center;margin-top:8px">Prévia ao vivo</div></div>
      </div>
    </div>`:`<div class="card" style="padding:18px;max-width:620px;margin-top:16px"><p style="font-size:15px;color:var(--txs)">Configure sua clínica no servidor pra ter um <b>link na bio</b>.</p></div>`}`;
    if(foraDir){ const j=v.querySelector('.jornada-card'); if(j) j.remove(); }
    _bioProf=p; _bioCfg=(p.bio_config&&typeof p.bio_config==='object')?p.bio_config:{}; _bioLinks=Array.isArray(p.bio_links)?p.bio_links.slice():[];
    if(!_bioCfg.fundo&&p.capa)_bioCfg.fundo={tipo:'preset',v:p.capa};
    bbInit();
    try{blindarAutofill(v);}catch(e){}
  }catch(e){ v.innerHTML='<div class="card empty">Não consegui carregar o perfil.</div>'; }
}
let _bioProf=null,_bioCfg={},_bioLinks=[],_bioAvg=0,_bioN=0;
const BIO_FUNDOS={verde:'linear-gradient(150deg,#1B3A2A,#2FA35F 62%,#3FA76A)',oceano:'linear-gradient(150deg,#0B2E4A,#1E7FB0 60%,#37C0C9)',roxo:'linear-gradient(150deg,#2E1B48,#6B4BCE 62%,#9B5DE5)',porsol:'linear-gradient(150deg,#5A1E3A,#E0642F 58%,#F5A623)',rosa:'linear-gradient(150deg,#4A1436,#C93E77 60%,#F473A6)',grafite:'linear-gradient(150deg,#15181C,#3A424C 60%,#5B6672)',petroleo:'linear-gradient(150deg,#08201E,#0E6B63 60%,#1BA89B)',vinho:'linear-gradient(150deg,#2B0B12,#7A1F3D 60%,#C0395F)',floresta:'linear-gradient(150deg,#12240F,#2E5B1E 55%,#6FA53C)',meianoite:'linear-gradient(160deg,#0B1026,#243B7A 60%,#4F73C4)'};
async function bbInit(){
  const fb=document.getElementById('bb-fundos');
  if(fb)fb.innerHTML=Object.keys(BIO_FUNDOS).map(k=>`<button aria-label="Escolher fundo" class="bb-sw" data-v="${k}" style="background:${BIO_FUNDOS[k]}" title="${k}" onclick="setFundoPreset('${k}',this)"></button>`).join('');
  segActive('bb-estilo',(_bioCfg.botao&&_bioCfg.botao.estilo)||'suave');
  segActive('bb-raio',String((_bioCfg.botao&&_bioCfg.botao.raio)||16));
  segActive('bb-fonte',_bioCfg.fonte||'');
  if(_bioCfg.fundo&&_bioCfg.fundo.tipo==='preset')fundoActive(_bioCfg.fundo.v);
  const ac=document.getElementById('bb-acc');if(ac)ac.value=(_bioCfg.botao&&_bioCfg.botao.cor)||'#ffffff';
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v||'';};
  set('bb-titulo',_bioCfg.titulo);set('bb-subt',_bioCfg.subtitulo);set('bb-txtag',_bioCfg.txtAgendar);
  const chk=(id,v)=>{const e=document.getElementById(id);if(e)e.checked=v;};
  chk('bb-nota',_bioCfg.mostrarNota!==false);chk('bb-reg',_bioCfg.mostrarReg!==false);chk('bb-selo',_bioCfg.selo!==false);chk('bb-bio',_bioCfg.mostrarBio!==false);
  renderBioLinks();
  try{const{data:av}=await _SB.from('avaliacoes_prof').select('nota').eq('prof_id',_bioProf.id);if(av&&av.length){_bioN=av.length;_bioAvg=av.reduce((s,a)=>s+a.nota,0)/_bioN;}}catch(e){}
  bioPreview();
}
function segActive(id,val){const c=document.getElementById(id);if(!c)return;[...c.children].forEach(b=>b.classList.toggle('on',b.dataset.v===String(val)));}
function fundoActive(v){document.querySelectorAll('#bb-fundos .bb-sw').forEach(s=>s.classList.toggle('on',s.dataset.v===v));}
function setCfg(path,val,btn){const parts=path.split('.');let o=_bioCfg;for(let i=0;i<parts.length-1;i++){o[parts[i]]=o[parts[i]]||{};o=o[parts[i]];}o[parts[parts.length-1]]=val;if(btn){[...btn.parentElement.children].forEach(c=>c.classList.remove('on'));btn.classList.add('on');}bioPreview();}
function setFundoPreset(v,el){_bioCfg.fundo={tipo:'preset',v};fundoActive(v);bioPreview();}
function setFundoSolid(hex){_bioCfg.fundo={tipo:'solid',cor:hex};fundoActive('__none__');bioPreview();}
function setFundoImg(input){
  const f=input.files&&input.files[0];if(!f)return;
  if(f.size>8*1024*1024){toast('Imagem muito grande (máx. 8 MB)',1);input.value='';return;}
  const rd=new FileReader();
  rd.onload=e=>{const img=new Image();img.onload=()=>{
    const max=1080;let w=img.width,h=img.height;if(w>h){if(w>max){h=Math.round(h*max/w);w=max;}}else{if(h>max){w=Math.round(w*max/h);h=max;}}
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);
    _bioCfg.fundo={tipo:'img',url:cv.toDataURL('image/jpeg',0.82)};fundoActive('__none__');bioPreview();toast('Imagem de fundo aplicada');
  };img.onerror=()=>toast('Não consegui ler a imagem',1);img.src=e.target.result;};
  rd.readAsDataURL(f);
}
function mostrarQR(url,titulo,arquivo){
  const qr='https://api.qrserver.com/v1/create-qr-code/?size=340x340&margin=12&data='+encodeURIComponent(url);
  openModal(`<div class="modal"><div class="modal-head"><h3>${esc(titulo)}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body" style="text-align:center">
      <img src="${qr}" alt="QR code" style="width:250px;height:250px;border-radius:14px;border:1px solid var(--line);background:#fff">
      <p style="font-size:14px;color:var(--txs);margin-top:12px;word-break:break-all">${esc(url)}</p>
      <p style="font-size:14px;color:var(--txm);margin-top:8px">Aponte a câmera pra abrir. Salve/imprima pra divulgar no consultório, cartão ou stories.</p>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Fechar</button><a class="btn" href="${qr}&download=1" download="${arquivo}" target="_blank" rel="noopener">Baixar PNG</a></div>
  </div>`);
}
function qrBio(){ mostrarQR('https://dichava.app/bio/?c='+CLINICA.codigo,'QR code da sua bio','qr-bio-dichava.png'); }
function qrAgenda(){ mostrarQR('https://dichava.app/agendar/?c='+CLINICA.codigo,'QR code do agendamento','qr-agenda-dichava.png'); }
function renderBioLinks(){
  const el=document.getElementById('biolinks-list');if(!el)return;
  el.innerHTML=_bioLinks.length?_bioLinks.map((l,i)=>`<div style="display:flex;align-items:center;gap:9px;padding:8px 10px;background:var(--cin);border-radius:11px;margin-bottom:6px">
    <span style="font-size:16px">${esc(l.icone||'🔗')}</span>
    <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:14px">${esc(l.titulo||'Link')}</div><div style="font-size:13px;color:var(--txs);word-break:break-all">${esc(l.url||'')}</div></div>
    <button aria-label="Mover para cima" title="Mover para cima" class="bbmv" onclick="moveBioLink(${i},-1)" ${i===0?'disabled':''}><i data-ic="upload-simple"></i></button>
    <button aria-label="Mover para baixo" title="Mover para baixo" class="bbmv" onclick="moveBioLink(${i},1)" ${i===_bioLinks.length-1?'disabled':''}><i data-ic="download-simple"></i></button>
    <button aria-label="Remover link" title="Remover link" class="bbmv" style="color:var(--er)" onclick="remBioLink(${i})"><i data-ic="x-b"></i></button>
  </div>`).join(''):'<div style="font-size:14px;color:var(--txm);margin-bottom:6px">Nenhum link ainda.</div>';
}
function addBioLink(){const ic=($('#bl-icone').value||'').trim();const t=($('#bl-titulo').value||'').trim();let u=($('#bl-url').value||'').trim();if(!t||!u){toast('Preencha título e URL',1);return;}if(!/^https?:\/\//i.test(u)&&!/^mailto:|^tel:/i.test(u))u='https://'+u;_bioLinks.push({titulo:t,url:u,icone:ic||'🔗'});$('#bl-icone').value='';$('#bl-titulo').value='';$('#bl-url').value='';renderBioLinks();bioPreview();}
function remBioLink(i){_bioLinks.splice(i,1);renderBioLinks();bioPreview();}
function moveBioLink(i,d){const j=i+d;if(j<0||j>=_bioLinks.length)return;const t=_bioLinks[i];_bioLinks[i]=_bioLinks[j];_bioLinks[j]=t;renderBioLinks();bioPreview();}
function bioPreview(){const f=document.getElementById('bio-frame');if(!f||!f.contentWindow||!_bioProf)return;const prof=Object.assign({},_bioProf,{bio_links:_bioLinks});f.contentWindow.postMessage({type:'bio-preview',prof,config:_bioCfg,avg:_bioAvg,n:_bioN},'*');}
window.addEventListener('message',e=>{if(e.data&&e.data.type==='bio-preview-ready')bioPreview();});
async function salvarBio(){if(!_SB||!AUTH){toast('Sem conexão',1);return;}try{const upd={bio_config:_bioCfg,bio_links:_bioLinks};if(CLINICA)upd.agenda_codigo=CLINICA.codigo;const{error}=await _SB.from('profissionais').update(upd).eq('id',AUTH.id);if(error)throw error;toast('Bio publicada!');}catch(e){toast('Não consegui salvar. Tenta de novo.',5000);}}
function copiarLinkBio(){const url='https://dichava.app/bio/?c='+CLINICA.codigo;try{navigator.clipboard.writeText(url);toast('Link copiado');}catch(e){toast(url);}}
/* ── Edição completa do perfil público (dentro do painel) ── */
let _pfFoto=null,_pfFotoMini=null,_pfCapa='verde';
const PF_CAPAS={verde:'linear-gradient(150deg,#1B3A2A,#2FA35F 62%,#3FA76A)',oceano:'linear-gradient(150deg,#0B2E4A,#1E7FB0 60%,#37C0C9)',roxo:'linear-gradient(150deg,#2E1B48,#6B4BCE 62%,#9B5DE5)',porsol:'linear-gradient(150deg,#5A1E3A,#E0642F 58%,#F5A623)',rosa:'linear-gradient(150deg,#4A1436,#C93E77 60%,#F473A6)',grafite:'linear-gradient(150deg,#15181C,#3A424C 60%,#5B6672)'};
const PF_TIPOS=['Psicóloga(o)','Psiquiatra','Médica(o)','Enfermeira(o)','Nutricionista','Fisioterapeuta','Terapeuta ocupacional','Terapeuta','Redutora(or) de danos','Assistente social','Outro profissional da saúde'];
function editarPerfilPanel(){
  const p=_bioProf||{};
  _pfFoto=p.foto||null; _pfFotoMini=p.foto_mini||null; _pfCapa=(p.capa&&PF_CAPAS[p.capa])?p.capa:'verde';
  const mod=p.modalidade||'';
  openModal(`<div class="modal wide"><div class="modal-head"><h3>Editar perfil público</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="background:#FFF4D6;color:#8A6B00;border-radius:10px;padding:10px 12px;font-size:14px;margin-bottom:14px"><i data-ic="warning"></i>Ao salvar, seu perfil volta para <b>análise</b> e fica temporariamente indisponível na rede até a nova aprovação.</div>
      <div class="field"><label>Foto de perfil</label>
        <div style="display:flex;align-items:center;gap:14px">
          <div id="pf-foto-prev" style="width:64px;height:64px;border-radius:50%;background:var(--cin);border:1px solid var(--line);display:grid;place-items:center;font-size:24px;overflow:hidden;flex-shrink:0"></div>
          <label class="btn sm ghost" style="cursor:pointer"><i data-ic="camera"></i>Escolher foto<input type="file" accept="image/*" id="pf-foto" onchange="pfFotoSel(this)" style="display:none"></label>
          <button type="button" id="pf-foto-rm" onclick="pfFotoRm()" style="display:none;background:none;border:none;color:var(--txm);font-size:14px;cursor:pointer;text-decoration:underline">remover</button>
        </div>
      </div>
      <div class="field"><label>Tema da capa da ficha</label><div class="bb-sw-row" id="pf-capas"></div></div>
      <div class="field"><label>Nome completo *</label><input id="pf-nome" value="${esc(p.nome||AUTH.nome||'')}" placeholder="Como você quer aparecer (ex: Guilherme Storti)"><div style="font-size:13px;color:var(--txs);margin-top:4px">É assim que você aparece no diretório e na sua bio.</div></div>
      <div class="field"><label>Tipo de profissional *</label><select id="pf-tipo">${PF_TIPOS.map(t=>`<option ${t===p.tipo_prof?'selected':''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label>Bio * <span style="color:var(--txm);font-weight:400">(como trabalha com uso de substâncias)</span></label><textarea id="pf-bio" style="min-height:90px" placeholder="Ex.: Atendo sem impor abstinência…">${esc(p.bio||'')}</textarea></div>
      <div class="field"><label>Especialidades <span style="color:var(--txm);font-weight:400">(separadas por vírgula)</span></label><input id="pf-esp" value="${esc(p.especialidades||'')}" placeholder="Redução de danos, Ansiedade…"></div>
      <div class="row2"><div class="field"><label>Modalidade *</label><select id="pf-mod"><option value="online" ${mod==='online'?'selected':''}>Online</option><option value="presencial" ${mod==='presencial'?'selected':''}>Presencial</option><option value="online,presencial" ${(mod.includes('online')&&mod.includes('presencial'))?'selected':''}>Online e presencial</option></select></div><div class="field"><label>Cidade / região</label><input id="pf-cidade" value="${esc(p.cidade||'')}"></div></div>
      <div class="row2"><div class="field"><label>Valor médio da sessão (R$) *</label><input id="pf-valor" value="${esc(p.valor||'')}" placeholder="Ex.: R$ 150"><div style="font-size:13px;color:var(--txs);margin-top:4px">Obrigatório. Não aparece no diretório nem no perfil público, só na hora de agendar. Serve também pra nossa curadoria.</div></div><div class="field"><label>Duração</label><input id="pf-dur" value="${esc(p.duracao||'')}" placeholder="50 min"></div></div>
      <div class="field"><label>Disponibilidade (texto na ficha)</label><input id="pf-disp" value="${esc(p.disponibilidade||'')}" placeholder="Ex.: Seg, Qua e Sex · tarde"></div>
      <div class="field"><label>WhatsApp</label><input id="pf-tel" value="${esc(p.telefone||'')}" placeholder="(00) 00000-0000"></div>

      <div class="sec-title" style="margin:18px 0 4px;font-size:15px;color:var(--txm);">Formação</div>
      <div class="row2"><div class="field"><label>Registro (CRP/CRM)</label><input id="pf-reg" value="${esc(p.reg||AUTH.reg||'')}" placeholder="ex: CRP 06/1234"></div><div class="field"><label>Estado (UF)</label><input id="pf-estado" value="${esc(p.estado||'')}" placeholder="ex: SP" maxlength="2" style=""></div></div>
      <div class="row2"><div class="field"><label>Instituição onde se formou</label><input id="pf-inst" value="${esc(p.instituicao||'')}" placeholder="ex: USP"></div><div class="field"><label>Ano de formação</label><input id="pf-ano" value="${esc(p.ano_formacao||'')}" inputmode="numeric" maxlength="4" placeholder="ex: 2015"></div></div>
      <div class="field"><label>Especialização <span style="color:var(--txm);font-weight:400">(se tiver)</span></label><input id="pf-espz" value="${esc(p.especializacao||'')}" placeholder="ex: TCC, Psicanálise, Redução de danos…"></div>

      <div class="sec-title" style="margin:18px 0 4px;font-size:15px;color:var(--txm);">Atendimento</div>
      <div class="field"><label>Públicos que atende</label><input id="pf-pub" value="${esc(p.publicos||'')}" placeholder="ex: adultos, adolescentes, LGBTQIA+…"></div>
      <div class="field"><label>Idiomas de atendimento</label><input id="pf-idiomas" value="${esc(p.idiomas||'')}" placeholder="ex: Português, Inglês, Libras"></div>

      <div class="sec-title" style="margin:18px 0 4px;font-size:15px;color:var(--txm);">Redes</div>
      <div class="row2"><div class="field"><label>Instagram</label><input id="pf-insta" value="${esc(p.instagram||'')}" placeholder="@seu.insta"></div><div class="field"><label>Site</label><input id="pf-site" value="${esc(p.site||'')}" placeholder="site.com"></div></div>
      <div class="field"><label>LinkedIn <span style="color:var(--txm);font-weight:400">(opcional)</span></label><input id="pf-linkedin" value="${esc(p.linkedin||'')}" placeholder="linkedin.com/in/voce"></div>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn" onclick="runBusy(this,'Enviando…',()=>salvarPerfilPanel())">Salvar e enviar p/ aprovação</button></div>
  </div>`);
  const cs=document.getElementById('pf-capas');
  if(cs)cs.innerHTML=Object.keys(PF_CAPAS).map(k=>`<button aria-label="Escolher capa" class="bb-sw" data-v="${k}" style="background:${PF_CAPAS[k]}" title="${k}" onclick="pfSetCapa('${k}',this)"></button>`).join('');
  pfFotoRender(); pfCapaActive();
}
function _miniFromDataURL(src){
  return new Promise(res=>{ try{ const img=new Image(); img.onload=()=>{ try{ const M=96; let w=img.width,h=img.height; if(w>h){if(w>M){h=Math.round(h*M/w);w=M;}}else{if(h>M){w=Math.round(w*M/h);h=M;}} const cv=document.createElement('canvas'); cv.width=w; cv.height=h; cv.getContext('2d').drawImage(img,0,0,w,h); res(cv.toDataURL('image/jpeg',0.5)); }catch(e){res(null);} }; img.onerror=()=>res(null); img.src=src; }catch(e){res(null);} });
}
async function backfillFotoMini(){
  try{
    if(!_SB||!AUTH||(typeof _DEMO!=='undefined'&&_DEMO))return;
    const{data:p,error}=await _SB.from('profissionais').select('foto,foto_mini').eq('id',AUTH.id).maybeSingle();
    if(error||!p||!p.foto||p.foto_mini)return; // sem foto, ou mini já existe, ou coluna ausente
    const mini=await _miniFromDataURL(p.foto);
    if(mini){ try{ await _SB.from('profissionais').update({foto_mini:mini}).eq('id',AUTH.id); }catch(_){} }
  }catch(e){}
}
function pfFotoSel(input){const f=input.files&&input.files[0];if(!f)return;if(f.size>8*1024*1024){toast('Imagem muito grande (máx. 8 MB)',1);input.value='';return;}const rd=new FileReader();rd.onload=e=>{const img=new Image();img.onload=()=>{const max=320;let w=img.width,h=img.height;if(w>h){if(w>max){h=Math.round(h*max/w);w=max;}}else{if(h>max){w=Math.round(w*max/h);h=max;}}const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(img,0,0,w,h);_pfFoto=cv.toDataURL('image/jpeg',0.82);try{const Mm=96;let mw=img.width,mh=img.height;if(mw>mh){if(mw>Mm){mh=Math.round(mh*Mm/mw);mw=Mm;}}else{if(mh>Mm){mw=Math.round(mw*Mm/mh);mh=Mm;}}const mcv=document.createElement('canvas');mcv.width=mw;mcv.height=mh;mcv.getContext('2d').drawImage(img,0,0,mw,mh);_pfFotoMini=mcv.toDataURL('image/jpeg',0.5);}catch(_){_pfFotoMini=null;}pfFotoRender();};img.onerror=()=>toast('Não consegui ler a imagem',1);img.src=e.target.result;};rd.readAsDataURL(f);}
function pfFotoRm(){_pfFoto=null;_pfFotoMini=null;pfFotoRender();const i=document.getElementById('pf-foto');if(i)i.value='';}
function pfFotoRender(){const pv=document.getElementById('pf-foto-prev'),rm=document.getElementById('pf-foto-rm');if(!pv)return;if(_pfFoto){pv.innerHTML=`<img src="${_pfFoto}" style="width:100%;height:100%;object-fit:cover">`;if(rm)rm.style.display='inline';}else{pv.innerHTML='<i data-ic="camera"></i>';if(rm)rm.style.display='none';}}
function pfSetCapa(k,el){_pfCapa=k;pfCapaActive();}
function pfCapaActive(){document.querySelectorAll('#pf-capas .bb-sw').forEach(s=>s.classList.toggle('on',s.dataset.v===_pfCapa));}
async function salvarPerfilPanel(){
  if(!_SB||!AUTH){toast('Sem conexão',1);return;}
  const g=id=>{const e=document.getElementById(id);return e?e.value.trim():'';};
  const tipo=g('pf-tipo'),bio=g('pf-bio'),mod=g('pf-mod'),valorPf=g('pf-valor'),nomePf=g('pf-nome');
  if(!nomePf){toast('Informe seu nome completo.',3500);return;}
  if(!tipo||bio.length<20||!mod){toast('Preencha tipo, bio (mín. 20 caracteres) e modalidade.',3500);return;}
  if(!valorPf){toast('Informe o valor médio da sessão (não aparece no diretório, só no agendamento).',4000);return;}
  const insta=g('pf-insta'), site=g('pf-site');
  // Se o perfil já estava APROVADO e o profissional editou, marcamos como
  // 'reaprovar' (não 'pendente') pra o admin separar essas pendências de diretório.
  let novoStatus='pendente';
  try{ const{data:cur}=await _SB.from('profissionais').select('status').eq('id',AUTH.id).maybeSingle(); if(cur&&cur.status==='aprovado')novoStatus='reaprovar'; }catch(_){}
  const payload={tipo_prof:tipo,bio,especialidades:g('pf-esp'),modalidade:mod,cidade:g('pf-cidade'),valor:g('pf-valor'),duracao:g('pf-dur'),disponibilidade:g('pf-disp'),telefone:g('pf-tel'),
    link:(insta||site||''), reg:(g('pf-reg')||AUTH.reg||null), estado:g('pf-estado').toUpperCase(), instituicao:g('pf-inst'), ano_formacao:g('pf-ano'), especializacao:g('pf-espz'), publicos:g('pf-pub'), idiomas:g('pf-idiomas'), instagram:insta, site:site, linkedin:g('pf-linkedin'),
    foto:_pfFoto||null,capa:_pfCapa||'verde',status:novoStatus};
  if(CLINICA&&CLINICA.codigo) payload.agenda_codigo=CLINICA.codigo; // garante que o link da bio/agenda funcione
  try{
    const full=Object.assign({id:AUTH.id,nome:nomePf},payload);
    let r=await _SB.from('profissionais').upsert(full);
    if(r.error){
      // alguma coluna nova ainda não existe (SQL não rodado) → salva o essencial e não trava
      const base={id:AUTH.id,nome:nomePf,reg:full.reg,tipo_prof:full.tipo_prof,bio:full.bio,especialidades:full.especialidades,modalidade:full.modalidade,cidade:full.cidade,valor:full.valor,duracao:full.duracao,disponibilidade:full.disponibilidade,telefone:full.telefone,status:novoStatus};
      r=await _SB.from('profissionais').upsert(base);
    }
    if(r.error)throw r.error;
    try{ await _SB.from('profissionais').update({foto_mini:_pfFotoMini||null}).eq('id',AUTH.id); }catch(_){}
    // reflete o novo nome na sessão (sidebar/cabeçalho) e nos metadados da conta
    AUTH.nome=nomePf; try{DB.config.profissional=nomePf;}catch(_){}
    try{syncHeader();}catch(_){}
    try{ await _SB.auth.updateUser({data:{nome:nomePf}}); }catch(_){}
    toast('Perfil enviado para aprovação');closeModal();carregarPerfil();
  }catch(e){toast('Não consegui salvar. Tenta de novo.',5000);}
}
// Oculta/mostra o perfil no diretório público SEM mudar o status (não passa por
// reaprovação) e sem mexer no acesso ao painel.
async function toggleOcultoDiretorio(atual){
  if(!_SB||!AUTH){toast('Sem conexão',1);return;}
  const novo=!atual;
  if(novo && !confirm('Ocultar seu perfil do diretório?\n\nOs pacientes deixam de ver você na rede. Seu acesso ao painel continua igual. Você pode reativar quando quiser.')) return;
  try{
    const{error}=await _SB.from('profissionais').update({oculto_diretorio:novo}).eq('id',AUTH.id);
    if(error)throw error;
    toast(novo?'Perfil ocultado do diretório':'Perfil visível no diretório');
    carregarPerfil();
  }catch(e){
    const m=(e&&e.message)||'';
    if(/oculto_diretorio/.test(m)) toast('Rode o SQL "ocultar-diretorio-setup.sql" primeiro.',5000);
    else toast('Erro: '+m,5000);
  }
}

/* =============== EQUIPE (clínica compartilhada) =============== */
function viewEquipe(){
  if(!CLINICA){
    return `<div class="card empty"><div class="big"><i data-ic="users-three"></i></div><b>Modo local</b>Este painel está funcionando só neste aparelho. Para compartilhar com uma equipe, configure a clínica no servidor.</div>`;
  }
  const ehDono=CLINICA.papel==='dono';
  const membros=MEMBROS.slice().sort((a,b)=>(a.papel==='dono'?-1:1)-(b.papel==='dono'?-1:1)||String(a.nome||'').localeCompare(String(b.nome||'')));
  const caps=meusCaps(); const podeEquipe=caps.equipe_max>1; const cheio=membros.length>=caps.equipe_max;
  const equipeCard = (!podeEquipe)
    ? `<div class="card" style="padding:20px;max-width:620px">
        <div class="sec-title" style="margin-top:0">Equipe compartilhada</div>
        <p style="color:var(--txs);font-size:15px">Ter outros profissionais na mesma agenda, pacientes e caixa é um recurso do plano <b>Clínica</b> (até 5 profissionais). Faça upgrade pra convidar sua equipe.</p>
      </div>`
    : `<div class="card" style="padding:20px;max-width:620px">
        <div class="sec-title" style="margin-top:0">Convide sua equipe <span style="color:var(--txm);font-weight:600;font-size:15px">(${membros.length}/${caps.equipe_max})</span></div>
        <p style="color:var(--txs);font-size:15px;margin-bottom:12px">${cheio?'Você atingiu o limite de profissionais do seu plano.':'Compartilhe este código com outros profissionais. Quem entrar passa a ver a <b>mesma agenda, pacientes e caixa</b>.'}</p>
        ${cheio?'':`<div class="eq-code"><span style="font-size:14px;color:var(--txs);font-weight:700">CÓDIGO</span> <b id="eq-code-v">${esc(CLINICA.codigo)}</b><button class="btn sm ghost cp" onclick="copiarCodigo()">Copiar</button></div>`}
      </div>`;
  return `
  ${equipeCard}
  ${(meusCaps().agendaOnline||_DEMO)?`<div class="card" style="padding:20px;max-width:620px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Agendamento online</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:12px">Compartilhe este link com seus pacientes (bio do Instagram, WhatsApp). Eles solicitam um horário e você confirma na <b>Agenda</b>.</p>
    <div class="eq-code" style="border-style:solid"><span style="font-size:14px;color:var(--txs);font-weight:700;word-break:break-all;flex:1">dichava.app/agendar/?c=${esc(CLINICA.codigo)}</span><button class="btn sm ghost cp" onclick="copiarLinkAgenda()">Copiar</button> <button class="btn sm ghost" onclick="qrAgenda()">QR code</button></div>
  </div>`:`<div class="card" style="padding:20px;max-width:620px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Agendamento online <span style="font-size:13px;background:var(--roxof,#F1EBFB);color:#7B54D3;border-radius:20px;padding:2px 9px;font-weight:800;vertical-align:middle">Profissional</span></div>
    <p style="color:var(--txs);font-size:15px;line-height:1.55;margin:2px 0 14px">Deixe o paciente marcar sozinho nos horários que você abrir, com lembrete automático um dia antes. Menos idas e vindas no WhatsApp. Disponível no plano Profissional.</p>
    <a class="btn" href="/assinar/" target="_blank" rel="noopener" style="text-decoration:none">Liberar no Profissional</a>
  </div>`}
  <div class="card" style="padding:20px;max-width:620px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Profissionais (${membros.length})</div>
    ${membros.map(m=>`<div class="eq-mem">
      <div class="avatar">${initials(m.nome||'?')}</div>
      <div><b>${esc(m.nome||'Profissional')}</b>${m.user_id===AUTH.id?' <span style="color:var(--txm);font-size:14px">(você)</span>':''}</div>
      <span class="papel ${m.papel==='dono'?'dono':''}">${m.papel==='dono'?'Responsável':'Membro'}</span>
      ${(ehDono && m.user_id!==AUTH.id)?`<button class="btn sm danger" style="margin-left:10px" onclick="removerMembro('${m.user_id}')">Remover</button>`:''}
    </div>`).join('')}
  </div>
  <div class="card" style="padding:20px;max-width:620px;margin-top:16px">
    <div class="sec-title" style="margin-top:0">Esta clínica</div>
    <div class="field"><label>Nome da clínica</label><input id="eq-nome" value="${esc(CLINICA.nome)}" ${ehDono?'':'disabled'} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore data-form-type="other" readonly onfocus="this.removeAttribute('readonly')"></div>
    ${ehDono?`<button class="btn sm" onclick="renomearClinica()">Salvar nome</button>`:'<p style="color:var(--txm);font-size:15px">Só o responsável pode renomear a clínica.</p>'}
    <div style="height:14px"></div>
    <button class="btn danger ghost sm" onclick="sairClinica()">${ehDono?'Sair (e transferir depois)':'Sair desta clínica'}</button>
    <p style="font-size:14px;color:var(--txs);margin-top:16px;border-top:1px solid var(--line);padding-top:14px">Faz parte da equipe de outra clínica? <a href="#" onclick="event.preventDefault();joinClinicaCodigo()" style="color:var(--v);font-weight:700">Entrar com um código</a></p>
  </div>`;
}
function copiarCodigo(){ try{ navigator.clipboard.writeText(CLINICA.codigo); toast('Código copiado'); }catch(e){ toast(CLINICA.codigo); } }
function copiarLinkAgenda(){ const url='https://dichava.app/agendar/?c='+CLINICA.codigo; try{localStorage.setItem('dr_link_shared_'+(AUTH?AUTH.id:''),'1');}catch(e){} try{ navigator.clipboard.writeText(url); toast('Link copiado'); }catch(e){ toast(url); } }
// Compartilhar o PRÓPRIO link (agendamento + bio) num modal limpo, sem a tela de equipe.
function compartilharUrl(u){ if(navigator.share){ navigator.share({url:u}).catch(()=>{}); } else { try{ navigator.clipboard.writeText(u); toast('Link copiado'); }catch(e){ toast(u); } } }
function compartilharMeuLink(){
  if(!CLINICA){ toast('Estamos preparando seu espaço, tente em instantes.',1); return; }
  try{localStorage.setItem('dr_link_shared_'+(AUTH?AUTH.id:''),'1');}catch(e){}
  const cod=CLINICA.codigo;
  const linkAg='https://dichava.app/agendar/?c='+cod;
  const linkBio='https://dichava.app/bio/?c='+cod;
  const temAg=(meusCaps().agendaOnline||_DEMO);
  const bloco=(titulo,url,copiar,qr)=>`<div class="field" style="margin-top:14px"><label>${titulo}</label>
    <div class="eq-code" style="border-style:solid"><span style="flex:1;word-break:break-all;font-size:15px;font-weight:700">${url}</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <button class="btn sm" onclick="compartilharUrl('${url}')">Compartilhar</button>
      <button class="btn ghost sm" onclick="${copiar}">Copiar</button>
      <button class="btn ghost sm" onclick="${qr}">QR code</button>
    </div></div>`;
  openModal(`<div class="modal"><div class="modal-head"><h3>Meu link</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <p style="color:var(--txs);font-size:15px;margin:0">${temAg?'Compartilhe na bio do Instagram, no WhatsApp ou onde quiser. Os pacientes te encontram e solicitam horário.':'Compartilhe sua página na bio do Instagram, no WhatsApp ou onde quiser. Os pacientes te encontram na rede e falam com você pelas mensagens.'}</p>
      ${temAg?bloco('Link de agendamento',linkAg,'copiarLinkAgenda()','qrAgenda()'):''}
      ${bloco('Sua página (link na bio)',linkBio,'copiarLinkBio()','qrBio()')}
    </div></div>`);
}
async function renomearClinica(){
  const nome=($('#eq-nome').value||'').trim(); if(!nome){toast('Informe um nome',1);return;}
  try{ const{error}=await _SB.from('clinicas').update({nome}).eq('id',CLINICA.id); if(error)throw error;
    CLINICA.nome=nome; DB.config.clinica=nome; save(); syncHeader(); toast('Nome atualizado'); }
  catch(e){ toast('Erro ao renomear',1); }
}
async function removerMembro(uid){
  if(!confirm('Remover este profissional da clínica?'))return;
  try{ const{error}=await _SB.from('clinica_membros').delete().eq('clinica_id',CLINICA.id).eq('user_id',uid); if(error)throw error;
    MEMBROS=MEMBROS.filter(m=>m.user_id!==uid); render(); toast('Profissional removido'); }
  catch(e){ toast('Erro ao remover',1); }
}
async function sairClinica(){
  if(!confirm('Sair desta clínica? Você deixa de ver os dados dela neste aparelho.'))return;
  try{ await _SB.from('clinica_membros').delete().eq('clinica_id',CLINICA.id).eq('user_id',AUTH.id);
    CLINICA=null; MEMBROS=[]; _appReady=false; location.reload(); }
  catch(e){ toast('Erro ao sair',1); }
}

/* =============== MODAIS / FORMS =============== */
function openModal(html){ $('#overlay').innerHTML=html; $('#overlay').classList.add('on'); try{blindarAutofill($('#overlay'));}catch(e){} }
function closeModal(){ $('#overlay').classList.remove('on'); $('#overlay').innerHTML=''; }
$('#overlay').addEventListener('click',e=>{ if(e.target.id==='overlay') closeModal(); });

/* -- Paciente -- */
function formPaciente(id){
  const p=id?pac(id):{nome:'',nascimento:'',telefone:'',email:'',cpf:'',endereco:'',obs:'',tags:[]};
  openModal(`<div class="modal"><div class="modal-head"><h3>${id?'Editar':'Novo'} paciente</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="field"><label>Nome completo *</label><input id="f-nome" value="${esc(p.nome)}" placeholder="Nome do paciente"></div>
      <div class="row2">
        <div class="field"><label>Nascimento</label><input id="f-nasc" type="date" value="${p.nascimento||''}"></div>
        <div class="field"><label>Telefone</label><input id="f-tel" value="${esc(p.telefone)}" placeholder="(00) 00000-0000"></div>
      </div>
      <div class="row2">
        <div class="field"><label>E-mail</label><input id="f-email" value="${esc(p.email)}" placeholder="email@exemplo.com"></div>
        <div class="field"><label>CPF</label><input id="f-cpf" value="${esc(p.cpf||'')}"></div>
      </div>
      <div class="field"><label>Endereço</label><input id="f-end" value="${esc(p.endereco||'')}"></div>
      <div class="sec-title" style="font-size:15px;margin:8px 0 6px">Contato de emergência</div>
      <div class="row3">
        <div class="field"><label>Nome</label><input id="f-emnome" value="${esc(p.emergNome||'')}" placeholder="Quem avisar"></div>
        <div class="field"><label>Telefone</label><input id="f-emtel" value="${esc(p.emergTel||'')}" placeholder="(00) 00000-0000"></div>
        <div class="field"><label>Parentesco/vínculo</label><input id="f-empar" value="${esc(p.emergParen||'')}" placeholder="Ex.: mãe, cônjuge"></div>
      </div>
      <div class="sec-title" style="font-size:15px;margin:8px 0 6px">Atendimento e financeiro</div>
      <div class="field"><label>Situação</label><select id="f-status">
        <option value="ativo" ${(p.status||'ativo')!=='inativo'?'selected':''}>Ativo (em acompanhamento)</option>
        <option value="inativo" ${(p.status||'ativo')==='inativo'?'selected':''}>Inativo (fora de acompanhamento)</option>
      </select></div>
      <div class="row2">
        <div class="field"><label>Frequência</label><select id="f-freq">
          ${[['','-'],['semanal','Semanal'],['quinzenal','Quinzenal'],['mensal','Mensal'],['avulsa','Avulsa / sob demanda']].map(([k,v])=>`<option value="${k}" ${k===(p.frequencia||'')?'selected':''}>${v}</option>`).join('')}
        </select></div>
        <div class="field"><label>Cobrança</label><select id="f-cobranca" onchange="_cobToggle()">
          <option value="avulso" ${(p.cobranca!=='pacote'&&p.cobranca!=='mensalidade')?'selected':''}>Avulsa (por sessão)</option>
          <option value="pacote" ${p.cobranca==='pacote'?'selected':''}>Pacote (fechado)</option>
          <option value="mensalidade" ${p.cobranca==='mensalidade'?'selected':''}>Mensalidade (recorrente)</option>
        </select></div>
      </div>
      <div class="row2">
        <div class="field"><label id="lbl-valorsess">Valor (R$)</label><input id="f-valorsess" type="number" step="0.01" min="0" value="${p.valorSessao!=null&&p.valorSessao!==''?esc(p.valorSessao):''}" placeholder="Ex.: 180"></div>
        <div class="field"><label>Meio de pagamento</label><select id="f-formapg">${Object.entries(PAG).map(([k,v])=>`<option value="${k}" ${k===(p.formaPagamento||'')?'selected':''}>${v}</option>`).join('')}</select></div>
      </div>
      <div class="field" id="wrap-venc" style="display:none"><label>Dia de vencimento da mensalidade</label>
        <select id="f-venc">${[5,10,20].map(d=>`<option value="${d}" ${(+p.vencimentoDia||5)===d?'selected':''}>Todo dia ${d}</option>`).join('')}</select></div>
      <div style="font-size:13px;color:var(--txs);margin:-4px 0 8px">Valor e forma já entram automático quando você agenda com este paciente. Se a frequência for <b>semanal</b> ou <b>quinzenal</b>, o agendamento já sugere a série recorrente. Na <b>mensalidade</b>, o portal do paciente mostra o valor e a data de vencimento.</div>
      <div class="field"><label>Tags (separadas por vírgula)</label><input id="f-tags" value="${esc((p.tags||[]).join(', '))}" placeholder="ativo, retorno..."></div>
      <div class="field"><label>Observações</label><textarea id="f-obs" placeholder="Notas gerais (alergias, condições, etc.)">${esc(p.obs||'')}</textarea></div>
    </div>
    <div class="modal-foot">${id?`<button class="btn danger ghost" style="margin-right:auto" onclick="delPaciente('${id}')">Excluir</button>`:''}
      <button class="btn ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn" onclick="savePaciente('${id||''}')">Salvar</button></div>
  </div>`);
  setTimeout(()=>{ $('#f-nome')?.focus(); _cobToggle(); },50);
}
function _cobToggle(){
  const c=$('#f-cobranca')?$('#f-cobranca').value:''; const w=$('#wrap-venc'); const lv=$('#lbl-valorsess');
  if(w) w.style.display=(c==='mensalidade')?'':'none';
  if(lv) lv.textContent=(c==='mensalidade')?'Valor da mensalidade (R$)':'Valor (R$)';
}
function savePaciente(id){
  const nome=$('#f-nome').value.trim();
  if(!nome){ toast('Informe o nome',1); return; }
  const data={nome,nascimento:$('#f-nasc').value,telefone:$('#f-tel').value.trim(),email:$('#f-email').value.trim(),
    cpf:$('#f-cpf').value.trim(),endereco:$('#f-end').value.trim(),obs:$('#f-obs').value.trim(),
    emergNome:$('#f-emnome').value.trim(),emergTel:$('#f-emtel').value.trim(),emergParen:$('#f-empar').value.trim(),
    valorSessao:$('#f-valorsess').value!==''?(+$('#f-valorsess').value||0):'',cobranca:$('#f-cobranca').value,vencimentoDia:(+($('#f-venc')&&$('#f-venc').value)||5),formaPagamento:$('#f-formapg').value,frequencia:$('#f-freq').value,
    status:($('#f-status')&&$('#f-status').value)||'ativo',
    tags:$('#f-tags').value.split(',').map(s=>s.trim()).filter(Boolean)};
  if(id){ Object.assign(pac(id),data); logAudit('paciente_editado','Paciente: '+nome); } else { DB.pacientes.push({id:uid(),...data,criadoEm:now()}); logAudit('paciente_criado','Paciente: '+nome); }
  save(); closeModal(); toast('Paciente salvo'); render();
}
// Registro de auditoria (quem alterou o quê e quando) — guardado no próprio DB da clínica.
function logAudit(acao,detalhe){
  try{
    DB.auditoria=DB.auditoria||[];
    const quem=(AUTH&&(AUTH.nome||AUTH.email))||'-';
    DB.auditoria.push({ts:new Date().toISOString(),quem,acao,detalhe:detalhe||''});
    if(DB.auditoria.length>500) DB.auditoria=DB.auditoria.slice(-500);
  }catch(e){}
}
// SOFT DELETE: em vez de apagar, move o paciente pra lixeira (recuperável).
function delPaciente(id){
  const p=pac(id); if(!p)return;
  if(!confirm('Mover "'+(p.nome||'este paciente')+'" para a lixeira?\n\nEle sai da lista, mas continua recuperável por lá. Agendamentos e prontuários não são apagados.')) return;
  p.arquivadoEm=new Date().toISOString();
  DB.lixeira=DB.lixeira||[]; DB.lixeira.push(p);
  DB.pacientes=DB.pacientes.filter(x=>x.id!==id);
  logAudit('paciente_arquivado','Paciente: '+(p.nome||id));
  save(); closeModal(); if(prontSelPaciente===id)prontSelPaciente=null; toast('Movido para a lixeira'); render();
}
function abrirLixeira(){
  const lix=(DB.lixeira||[]).slice().sort((a,b)=>String(b.arquivadoEm||'').localeCompare(String(a.arquivadoEm||'')));
  const linhas=lix.length?lix.map(p=>`<div class="pcard" style="display:flex;align-items:center;gap:10px;padding:11px 12px">
      <div class="avatar">${initials(p.nome)}</div>
      <div style="flex:1;min-width:0"><b>${esc(p.nome||'Sem nome')}</b><div style="font-size:14px;color:var(--txs)">${esc(p.telefone||'sem telefone')}${p.arquivadoEm?' · na lixeira desde '+fmtDate(p.arquivadoEm.slice(0,10)):''}</div></div>
      <button class="btn ghost sm" onclick="restaurarPaciente('${p.id}')"><i data-ic="arrow-u-up-left-b"></i>Restaurar</button>
      <button class="btn danger ghost sm" onclick="excluirDefinitivo('${p.id}')">Excluir</button>
    </div>`).join(''):'<div class="empty" style="padding:20px">A lixeira está vazia</div>';
  openModal(`<div class="modal"><div class="modal-head"><h3><i data-ic="trash"></i>Lixeira</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="font-size:14px;color:var(--txs);margin-bottom:10px">Pacientes movidos pra cá saem das listas mas continuam recuperáveis. "Excluir" apaga de vez.</div>
      ${linhas}
      <div style="margin-top:12px;text-align:center"><a href="#" onclick="event.preventDefault();abrirAuditoria()" style="font-size:15px;color:var(--v);font-weight:700;text-decoration:none">Ver histórico de alterações</a></div>
    </div></div>`);
}
function restaurarPaciente(id){
  const i=(DB.lixeira||[]).findIndex(x=>x.id===id); if(i<0)return;
  const p=DB.lixeira[i]; delete p.arquivadoEm;
  DB.lixeira.splice(i,1); DB.pacientes.push(p);
  logAudit('paciente_restaurado','Paciente: '+(p.nome||id));
  save(); toast('Paciente restaurado'); render(); abrirLixeira();
}
function excluirDefinitivo(id){
  const p=(DB.lixeira||[]).find(x=>x.id===id); if(!p)return;
  if(!confirm('Excluir DEFINITIVAMENTE "'+(p.nome||'este paciente')+'"?\n\nEssa ação NÃO tem volta. Os prontuários e agendamentos ligados a ele ficarão sem vínculo.')) return;
  DB.lixeira=DB.lixeira.filter(x=>x.id!==id);
  logAudit('paciente_excluido_definitivo','Paciente: '+(p.nome||id));
  save(); toast('Excluído definitivamente'); abrirLixeira();
}
function abrirAuditoria(){
  const AC={paciente_criado:'Paciente criado',paciente_editado:'Paciente editado',paciente_arquivado:'Movido pra lixeira',paciente_restaurado:'Restaurado',paciente_excluido_definitivo:'⨯ Excluído definitivo',paciente_inativado:'Marcado inativo',paciente_reativado:'Reativado'};
  const log=(DB.auditoria||[]).slice().reverse();
  const linhas=log.length?log.map(a=>{
    const d=new Date(a.ts); const quando=isNaN(d)?a.ts:d.toLocaleString('pt-BR');
    return `<div style="padding:9px 0;border-top:1px solid var(--line)"><div style="font-size:15px"><b>${esc(AC[a.acao]||a.acao)}</b></div><div style="font-size:14px;color:var(--txs)">${esc(a.detalhe||'')}</div><div style="font-size:13px;color:var(--txm)">${esc(a.quem||'-')} · ${esc(quando)}</div></div>`;
  }).join(''):'<div class="empty" style="padding:20px">Sem registros ainda.</div>';
  openModal(`<div class="modal"><div class="modal-head"><h3>Histórico de alterações</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body" style="max-height:70vh;overflow:auto">
      <div style="font-size:14px;color:var(--txs);margin-bottom:4px">Últimas alterações em pacientes (quem, o quê e quando).</div>
      ${linhas}
    </div></div>`);
}
function togglePacStatus(id){
  const p=pac(id); if(!p)return;
  const novo=(p.status||'ativo')==='inativo'?'ativo':'inativo';
  p.status=novo;
  logAudit(novo==='inativo'?'paciente_inativado':'paciente_reativado','Paciente: '+(p.nome||id));
  save(); toast(novo==='inativo'?'Paciente marcado como inativo':'Paciente reativado'); closeModal(); render();
}
function openPaciente(id){
  const p=pac(id);
  const ags=DB.agendamentos.filter(a=>a.pacienteId===id).sort((a,b)=>(b.data+b.hora).localeCompare(a.data+a.hora));
  const regs=prontsDoPac(id).length;
  const a=idade(p.nascimento);
  openModal(`<div class="modal wide"><div class="modal-head">
      <div class="avatar" style="width:42px;height:42px;font-size:16px">${initials(p.nome)}</div>
      <div style="flex:1"><h3 style="margin:0">${esc(p.nome)} ${(p.status||'ativo')==='inativo'?'<span class="chip g" style="vertical-align:middle">Inativo</span>':'<span class="chip v" style="vertical-align:middle">Ativo</span>'}</h3><div class="sub" style="color:var(--txs);font-size:14px">${a!=null?a+' anos · ':''}${esc(p.telefone||'sem telefone')}</div></div>
      <button class="btn ghost sm" onclick="togglePacStatus('${id}')">${(p.status||'ativo')==='inativo'?'Reativar':'Marcar inativo'}</button>
      <button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="info-grid" style="margin-bottom:16px">
        <div><div class="il">E-mail</div><div class="iv">${esc(p.email||'-')}</div></div>
        <div><div class="il">Nascimento</div><div class="iv">${fmtDate(p.nascimento)}</div></div>
        <div><div class="il">CPF</div><div class="iv">${esc(p.cpf||'-')}</div></div>
        <div><div class="il">Endereço</div><div class="iv">${esc(p.endereco||'-')}</div></div>
        <div><div class="il">Frequência</div><div class="iv">${p.frequencia?({semanal:'Semanal',quinzenal:'Quinzenal',mensal:'Mensal',avulsa:'Avulsa'}[p.frequencia]||esc(p.frequencia)):'-'}</div></div>
        <div><div class="il">Valor</div><div class="iv">${(p.valorSessao!=null&&p.valorSessao!=='')?brl(+p.valorSessao)+(p.cobranca==='mensalidade'?(' · mensalidade (vence dia '+(+p.vencimentoDia||5)+')'):p.cobranca==='pacote'?' · pacote':' · avulsa'):'-'}</div></div>
        <div><div class="il">Pagamento</div><div class="iv">${p.formaPagamento?esc(PAG[p.formaPagamento]||p.formaPagamento):'-'}</div></div>
      </div>
      ${p.emergNome||p.emergTel?`<div style="background:var(--erf);border-radius:11px;padding:11px 13px;margin-bottom:16px;font-size:15px"><b style="color:var(--er)">Emergência:</b> ${esc(p.emergNome||'-')}${p.emergParen?' ('+esc(p.emergParen)+')':''}${p.emergTel?' · <a href="tel:'+esc(p.emergTel.replace(/[^0-9+]/g,''))+'" style="color:var(--er);font-weight:700">'+esc(p.emergTel)+'</a>':''}</div>`:''}
      ${p.obs?`<div style="background:var(--cin);border-radius:11px;padding:11px 13px;margin-bottom:16px;font-size:15px"><b>Obs:</b> ${esc(p.obs)}</div>`:''}
      <div class="pill-row" style="margin-bottom:16px">${(p.tags||[]).map(t=>`<span class="chip v">${esc(t)}</span>`).join('')}</div>
      <div style="display:flex;gap:8px;margin-bottom:18px;flex-wrap:wrap">
        <button class="btn sm" onclick="closeModal();formAgendamento(null,todayISO(),'${id}')"><i data-ic="plus-b"></i>Agendar</button>
        <button class="btn sm ghost" onclick="closeModal();formProntuario('${id}')"><i data-ic="plus-b"></i>Registro clínico</button>
        <button class="btn sm ghost" onclick="closeModal();prontSelPaciente='${id}';go('prontuarios')">Ver prontuário (${regs})</button>
        <button class="btn sm ghost" onclick="closeModal();formPaciente('${id}')">Editar dados</button>
      </div>
      ${portalSecHTML(p)}
      <div class="sec-title" style="margin:0 0 10px">Histórico de consultas</div>
      ${ags.length?`<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Hora</th><th>Tipo</th><th>Status</th><th style="text-align:right">Valor</th></tr></thead>
        <tbody>${ags.map(x=>{const st=STATUS[x.status];return `<tr onclick="closeModal();openAgendamento('${x.id}')" style="cursor:pointer"><td>${fmtDate(x.data)}</td><td class="mono">${x.hora}</td><td>${esc(x.tipo)}</td><td><span class="chip ${st.c}">${st.l}</span></td><td class="mono" style="text-align:right">${brl(x.valor)}</td></tr>`}).join('')}</tbody></table></div>`
      :'<p style="color:var(--txs);font-size:15px">Nenhuma consulta ainda.</p>'}
    </div></div>`);
  if(p.portal&&p.portal.ativo) portalCarregarPend(id);
}

/* ===================== PORTAL DO PACIENTE ===================== */
const PORTAL_URL='https://dichava.app/portal/';
// espelho só do paciente (sem prontuário): agenda, histórico, pagamentos
function snapshotPaciente(id){
  const p=pac(id); const t=todayISO();
  const ags=DB.agendamentos.filter(a=>a.pacienteId===id);
  const proximas=ags.filter(a=>a.data>=t&&(a.status==='agendado'||a.status==='confirmado'))
    .sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora)).slice(0,20)
    .map(a=>({data:a.data,hora:a.hora,tipo:a.tipo,duracao:a.duracao,status:a.status}));
  const historico=ags.filter(a=>(a.status==='atendido'||a.status==='faltou'||a.status==='cancelado'))
    .sort((a,b)=>(b.data+b.hora).localeCompare(a.data+a.hora)).slice(0,40)
    .map(a=>({data:a.data,hora:a.hora,tipo:a.tipo,status:a.status}));
  const cobr=ags.filter(a=>a.status==='atendido'&&(+a.valor>0)).sort((a,b)=>b.data.localeCompare(a.data));
  let aberto=0,atrasado=0;
  const itens=cobr.slice(0,40).map(a=>{ const pago=!!a.pago; const atr=(!pago&&a.data<t);
    if(!pago){ aberto+=(+a.valor||0); if(atr) atrasado+=(+a.valor||0); }
    return {data:a.data,descricao:a.tipo||'Sessão',valor:+a.valor||0,pago,atrasado:atr}; });
  const plano=(p.cobranca==='mensalidade')
    ? {tipo:'mensalidade', valor:(+p.valorSessao||0), dia:(+p.vencimentoDia||5), freq:(p.frequencia||'')}
    : {tipo:(p.cobranca||'avulso')};
  return {prof:{nome:(AUTH&&AUTH.nome)||DB.config.profissional||'',clinica:(CLINICA&&CLINICA.nome)||DB.config.clinica||''},
    atualizado_em:new Date().toISOString(), proximas, historico, pagamentos:{itens,aberto,atrasado,plano}};
}
let _portalT=null;
function portalSyncAgendar(){ if(!CLINICA||!_SB||_DEMO)return; clearTimeout(_portalT); _portalT=setTimeout(portalSync,1600); }
async function portalSync(){
  if(!CLINICA||!_SB||_DEMO)return;
  const ativos=DB.pacientes.filter(p=>p.portal&&p.portal.ativo);
  if(!ativos.length)return;
  const itens=ativos.map(p=>({pac_local_id:p.id,email:(p.email||''),nome:p.nome,dados:snapshotPaciente(p.id)}));
  try{ await _SB.rpc('portal_sync',{p_clinica:CLINICA.id,p_itens:itens}); }catch(e){}
}
function portalSecHTML(p){
  const ativo=!!(p.portal&&p.portal.ativo), cod=(p.portal&&p.portal.codigo)||'';
  if(!ativo){
    const semEmail=!(p.email&&p.email.trim());
    return `<div class="sec-title" style="margin:0 0 10px">Portal do paciente</div>
      <div style="background:var(--cin);border-radius:12px;padding:13px 15px;margin-bottom:18px">
        <p style="font-size:15px;margin:0 0 10px;color:var(--txs)">Dê ao paciente um acesso para ver a agenda, as sessões, os pagamentos, pedir documentos e usar ferramentas do processo. Ele entra com um código e o e-mail cadastrado.</p>
        ${semEmail
          ? `<p style="font-size:15px;color:var(--er);margin:0 0 10px">Cadastre o e-mail do paciente para liberar o portal.</p><button class="btn sm ghost" onclick="closeModal();formPaciente('${p.id}')">Editar dados</button>`
          : `<button class="btn sm" id="pt-ativar" onclick="portalAtivar('${p.id}')">Liberar acesso ao portal</button>`}
      </div>`;
  }
  return `<div class="sec-title" style="margin:0 0 10px">Portal do paciente <span class="chip v" style="vertical-align:middle">Ativo</span></div>
    <div style="background:var(--cin);border-radius:12px;padding:13px 15px;margin-bottom:18px">
      <div style="font-size:13px;color:var(--txs);font-weight:800;">Código de acesso</div>
      <div style="font-size:24px;font-weight:800;font-family:ui-monospace,Menlo,Consolas,monospace;margin:1px 0 3px">${esc(cod)}</div>
      <div style="font-size:14px;color:var(--txs);margin-bottom:11px">E-mail: ${esc(p.email||'-')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm" onclick="portalWhats('${p.id}')">Enviar por WhatsApp</button>
        <button class="btn sm ghost" onclick="portalCopiar('${p.id}')">Copiar acesso</button>
        <button class="btn sm ghost" onclick="portalContratos('${p.id}')">Contrato no portal</button>
        <button class="btn sm ghost" onclick="portalMateriais('${p.id}')">Materiais</button>
        <button class="btn sm ghost" onclick="portalEscalas('${p.id}')">Escalas e questionários</button>
        <button class="btn sm ghost" style="color:var(--er)" onclick="portalDesativar('${p.id}')">Desativar</button>
      </div>
      <div id="pt-pend-${p.id}" style="margin-top:4px"></div>
    </div>`;
}
async function portalAtivar(id){
  const p=pac(id);
  if(!(p.email&&p.email.trim())){ toast('Cadastre o e-mail do paciente primeiro',1); return; }
  const b=document.getElementById('pt-ativar'); if(b){ b.disabled=true; b.textContent='Liberando…'; }
  try{
    const{data,error}=await _SB.rpc('portal_ativar',{p_clinica:CLINICA.id,p_pac_local:id,p_email:p.email.trim(),p_nome:p.nome,p_dados:snapshotPaciente(id)});
    if(error) throw error;
    p.portal={ativo:true,codigo:data.codigo}; save();
    toast('Portal liberado'); openPaciente(id);
  }catch(e){ toast('Não foi possível liberar agora',1); if(b){ b.disabled=false; b.textContent='Liberar acesso ao portal'; } }
}
async function portalDesativar(id){
  if(!confirm('Desativar o acesso do paciente ao portal? Ele não conseguirá mais entrar com o código atual.'))return;
  try{
    const{error}=await _SB.rpc('portal_desativar',{p_clinica:CLINICA.id,p_pac_local:id});
    if(error) throw error;
    const p=pac(id); if(p.portal) p.portal.ativo=false; save();
    toast('Portal desativado'); openPaciente(id);
  }catch(e){ toast('Não foi possível desativar',1); }
}
function portalTexto(p){
  return 'Oi'+(p.nome?', '+p.nome.split(' ')[0]:'')+'! Esse é o seu acesso ao portal do nosso acompanhamento.'
    +'\n\nEntre em '+PORTAL_URL+'\nCódigo: '+((p.portal&&p.portal.codigo)||'')+'\nE-mail: '+(p.email||'')
    +'\n\nLá você acompanha suas sessões e pagamentos, pode pedir documentos e usar ferramentas do processo.';
}
function portalCopiar(id){ const p=pac(id); try{ navigator.clipboard.writeText(portalTexto(p)); toast('Acesso copiado'); }catch(e){ toast('Copie manualmente',1); } }
function portalWhats(id){ const p=pac(id); const tel=(p.telefone||'').replace(/\D/g,''); const num=tel?(tel.length<=11?('55'+tel):tel):''; window.open('https://wa.me/'+num+'?text='+encodeURIComponent(portalTexto(p)),'_blank'); }
const _PTIPOS={relatorio:'Relatório',atestado:'Atestado',declaracao:'Declaração de comparecimento',recibo:'Recibo',outro:'Outro'};
async function portalCarregarPend(id){
  const box=document.getElementById('pt-pend-'+id); if(!box||!_SB)return;
  try{
    const{data:acc}=await _SB.from('portal_acessos').select('id').eq('clinica_id',CLINICA.id).eq('pac_local_id',id).limit(1);
    if(!acc||!acc.length)return; const aid=acc[0].id;
    const [rp,rn,rf]=await Promise.all([
      _SB.from('portal_pedidos').select('id,tipo,descricao,status,criado_em').eq('acesso_id',aid).neq('status','concluido').order('criado_em',{ascending:false}),
      _SB.from('portal_notas').select('id,texto,atualizado_em').eq('acesso_id',aid).eq('compartilhada',true).order('atualizado_em',{ascending:false}),
      _SB.from('portal_ferramentas').select('chave,dados,atualizado_em').eq('acesso_id',aid).eq('compartilhada',true)
    ]);
    const ped=rp.data||[], notas=rn.data||[], ferr=rf.data||[];
    let h='';
    if(ped.length){ h+=`<div style="font-size:14px;font-weight:800;color:var(--txs);margin:12px 0 7px">Pedidos de documento</div>`;
      h+=ped.map(x=>`<div style="background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:7px">
        <div style="font-weight:700;font-size:15px">${esc(_PTIPOS[x.tipo]||x.tipo)} <span class="chip ${x.status==='em_andamento'?'a':'g'}" style="vertical-align:middle">${x.status==='em_andamento'?'Em andamento':'Recebido'}</span></div>
        ${x.descricao?`<div style="font-size:14px;color:var(--txs);margin:3px 0 0">${esc(x.descricao)}</div>`:''}
        <div style="display:flex;gap:7px;margin-top:8px">
          ${x.status!=='em_andamento'?`<button class="btn sm ghost" onclick="portalPed('${x.id}','${id}','em_andamento')">Em andamento</button>`:''}
          <button class="btn sm" onclick="portalPed('${x.id}','${id}','concluido')">Marcar pronto</button>
        </div></div>`).join('');
    }
    if(notas.length){ h+=`<div style="font-size:14px;font-weight:800;color:var(--txs);margin:12px 0 7px">Anotações compartilhadas</div>`;
      h+=notas.map(n=>`<div style="background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:7px;font-size:15px;white-space:pre-wrap">${esc(n.texto)}<div style="font-size:13px;color:var(--txs);margin-top:5px">${fmtDate((n.atualizado_em||'').slice(0,10))}</div></div>`).join('');
    }
    ferr.forEach(f=>{ const d=f.dados||{}; let corpo='';
      if(f.chave==='registro'){ corpo=['pesou|O que pesou','foco|Foco','tentei|Já tentei','afeta|Afeta o dia a dia','espero|Espera da sessão'].map(kv=>{const[k,l]=kv.split('|');return d[k]?('<b>'+l+':</b> '+esc(d[k])):'';}).filter(Boolean).join('<br>'); }
      else if(f.chave==='plano'){ corpo=['gatilhos|Gatilhos','sinais|Sinais de alerta','estrategias|Estratégias','apoios|Rede de apoio'].map(kv=>{const[k,l]=kv.split('|');return d[k]?('<b>'+l+':</b> '+esc(d[k])):'';}).filter(Boolean).join('<br>'); }
      if(corpo){ const titulo=f.chave==='registro'?'Preparar a próxima sessão':'Plano de enfrentamento';
        h+=`<div style="font-size:14px;font-weight:800;color:var(--txs);margin:12px 0 7px">${titulo} (compartilhado)</div>
        <div style="background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:7px;font-size:15px;line-height:1.55">${corpo}</div>`; }
    });
    box.innerHTML=h;
  }catch(e){}
}
async function portalPed(pedId,id,status){
  let resposta=null;
  if(status==='concluido'){ resposta=prompt('Mensagem pro paciente (opcional):','Seu documento está pronto. Combinamos a entrega na sessão.'); if(resposta===null)return; }
  try{
    const upd={status,atualizado_em:new Date().toISOString()}; if(resposta!=null) upd.resposta=resposta;
    const{error}=await _SB.from('portal_pedidos').update(upd).eq('id',pedId); if(error)throw error;
    toast('Pedido atualizado'); portalCarregarPend(id); carregarPortalPend();
  }catch(e){ toast('Não foi possível atualizar',1); }
}
/* disponibilizar/retirar contratos no portal do paciente */
const _CSTAT={pendente:'Pendente',aceito:'Assinado'};
async function portalContratos(id){
  const p=pac(id); if(!_SB){ toast('Sem conexão',1); return; }
  openModal(`<div class="modal"><div class="modal-head"><h3>Contrato no portal</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body"><p style="font-size:15px;color:var(--txs);margin:0 0 6px">Escolha um contrato para <b>${esc(p.nome)}</b> ver e assinar no portal. Ele fica disponível sempre.</p>
    <div id="pc-box" style="margin-top:8px"><div style="text-align:center;padding:16px"><span class="spin"></span></div></div></div></div>`);
  try{
    const{data,error}=await _SB.from('contratos').select('id,titulo,status,clinica_id,pac_local_id,aceite_em,criado_em').eq('prof_id',AUTH.id).order('criado_em',{ascending:false});
    if(error) throw error;
    const list=data||[];
    const vinc=list.filter(c=>c.clinica_id===CLINICA.id && c.pac_local_id===id);
    const outros=list.filter(c=>!(c.clinica_id===CLINICA.id && c.pac_local_id===id));
    const box=document.getElementById('pc-box'); if(!box)return;
    let h='';
    if(vinc.length){ h+='<div class="sec-title" style="margin:4px 0 8px">No portal deste paciente</div>';
      h+=vinc.map(c=>`<div style="display:flex;align-items:center;gap:8px;background:var(--cin);border-radius:10px;padding:9px 12px;margin-bottom:7px">
        <div style="flex:1;min-width:0"><b>${esc(c.titulo||'Contrato')}</b> <span class="chip ${c.status==='aceito'?'v':'g'}" style="vertical-align:middle">${_CSTAT[c.status]||c.status}</span></div>
        <button class="btn sm ghost" style="flex:none;color:var(--er)" onclick="portalDesvincContrato('${c.id}','${id}')">Retirar</button></div>`).join('');
    }
    h+='<div class="sec-title" style="margin:12px 0 8px">Seus contratos</div>';
    h+= outros.length? outros.map(c=>`<div style="display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:9px 12px;margin-bottom:7px">
        <div style="flex:1;min-width:0"><b>${esc(c.titulo||'Contrato')}</b>${c.pac_local_id?' <span class="chip g" style="vertical-align:middle">em outro paciente</span>':''}</div>
        <button class="btn sm" style="flex:none" onclick="portalVincContrato('${c.id}','${id}')">Disponibilizar</button></div>`).join('')
      : '<p style="font-size:15px;color:var(--txs)">Você ainda não criou contratos. Crie um na aba Contratos.</p>';
    h+=`<button class="btn sm ghost" style="margin-top:8px" onclick="closeModal();go('contratos')">Ir para Contratos</button>`;
    box.innerHTML=h;
  }catch(e){ const box=document.getElementById('pc-box'); if(box) box.innerHTML='<p style="color:var(--er);font-size:15px">Não foi possível carregar.</p>'; }
}
async function portalVincContrato(cid,pacId){
  try{ const{error}=await _SB.from('contratos').update({clinica_id:CLINICA.id,pac_local_id:pacId}).eq('id',cid); if(error)throw error;
    toast('Disponibilizado no portal'); portalContratos(pacId);
  }catch(e){ toast('Não foi possível',1); }
}
async function portalDesvincContrato(cid,pacId){
  try{ const{error}=await _SB.from('contratos').update({clinica_id:null,pac_local_id:null}).eq('id',cid); if(error)throw error;
    toast('Retirado do portal'); portalContratos(pacId);
  }catch(e){ toast('Não foi possível',1); }
}
/* materiais compartilhados com o paciente no portal */
async function portalMateriais(id){
  const p=pac(id); if(!_SB){ toast('Sem conexão',1); return; }
  openModal(`<div class="modal"><div class="modal-head"><h3>Materiais no portal</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <p style="font-size:15px;color:var(--txs);margin:0 0 10px">Compartilhe textos, exercícios ou links com <b>${esc(p.nome)}</b>. Aparecem na aba Materiais do portal.</p>
      <div class="field"><label>Título</label><input id="mt-tit" placeholder="Ex: Exercício de respiração"></div>
      <div class="field"><label>Link (opcional)</label><input id="mt-url" placeholder="https://..."></div>
      <div class="field"><label>Descrição (opcional)</label><textarea id="mt-desc" placeholder="Uma orientação curta"></textarea></div>
      <button class="btn sm" id="mt-go" onclick="portalMatAdd('${id}')">Adicionar</button>
      <div id="mt-box" style="margin-top:14px"><div style="text-align:center;padding:12px"><span class="spin"></span></div></div>
    </div></div>`);
  portalMatLista(id);
}
async function portalMatLista(id){
  const box=document.getElementById('mt-box'); if(!box)return;
  try{
    const{data,error}=await _SB.from('portal_materiais').select('id,titulo,url,descricao,criado_em').eq('clinica_id',CLINICA.id).eq('pac_local_id',id).order('criado_em',{ascending:false});
    if(error)throw error; const list=data||[];
    box.innerHTML = list.length? list.map(m=>`<div style="display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:9px 12px;margin-bottom:7px">
      <div style="flex:1;min-width:0"><b>${esc(m.titulo)}</b>${m.url?` · <a href="${esc(m.url)}" target="_blank" rel="noopener" style="color:var(--vg,#2E7D32)">link</a>`:''}${m.descricao?`<div style="font-size:14px;color:var(--txs)">${esc(m.descricao)}</div>`:''}</div>
      <button class="btn sm ghost" style="flex:none;color:var(--er)" onclick="portalMatDel('${m.id}','${id}')">Remover</button></div>`).join('')
      : '<p style="font-size:15px;color:var(--txs)">Nenhum material ainda.</p>';
  }catch(e){ box.innerHTML='<p style="color:var(--er);font-size:15px">Não foi possível carregar.</p>'; }
}
async function portalMatAdd(id){
  const tit=($('#mt-tit').value||'').trim(), url=($('#mt-url').value||'').trim(), desc=($('#mt-desc').value||'').trim();
  if(!tit){ toast('Dê um título',1); return; }
  const b=$('#mt-go'); b.disabled=true; b.innerHTML='<span class="spin"></span>';
  try{ const{error}=await _SB.from('portal_materiais').insert({clinica_id:CLINICA.id,pac_local_id:id,titulo:tit,url:url||null,descricao:desc||null}); if(error)throw error;
    $('#mt-tit').value='';$('#mt-url').value='';$('#mt-desc').value=''; toast('Material adicionado'); portalMatLista(id);
  }catch(e){ toast('Não foi possível',1); }
  b.disabled=false; b.textContent='Adicionar';
}
async function portalMatDel(mid,id){
  if(!confirm('Remover este material do portal?'))return;
  try{ const{error}=await _SB.from('portal_materiais').delete().eq('id',mid); if(error)throw error; toast('Removido'); portalMatLista(id); }
  catch(e){ toast('Não foi possível',1); }
}
async function portalSRespVisto(rid,pacId){
  try{ const{error}=await _SB.from('portal_sessao_respostas').update({visto:true}).eq('id',rid); if(error)throw error; carregarPortalPend(); }
  catch(e){ toast('Não foi possível',1); }
}
/* pedidos de documento em aberto (todos os pacientes) — aviso na Visão geral */
let PORTAL_PEND=[], PORTAL_SRESP=[];
async function carregarPortalPend(){
  if(!CLINICA||!_SB||_DEMO){ PORTAL_PEND=[]; PORTAL_SRESP=[]; return; }
  try{
    const [rp,rs]=await Promise.all([
      _SB.from('portal_pedidos').select('id,tipo,descricao,criado_em,acesso:portal_acessos!inner(pac_local_id,nome,clinica_id)')
        .neq('status','concluido').eq('acesso.clinica_id',CLINICA.id).order('criado_em',{ascending:false}),
      _SB.from('portal_sessao_respostas').select('id,data,hora,tipo,mensagem,acesso:portal_acessos!inner(pac_local_id,nome,clinica_id)')
        .in('tipo',['remarcar','falta']).eq('visto',false).eq('acesso.clinica_id',CLINICA.id).order('criado_em',{ascending:false})
    ]);
    PORTAL_PEND=(rp.data||[]).map(x=>({id:x.id,tipo:x.tipo,descricao:x.descricao,pac_local_id:x.acesso&&x.acesso.pac_local_id,nome:x.acesso&&x.acesso.nome}));
    PORTAL_SRESP=(rs.data||[]).map(x=>({id:x.id,data:x.data,hora:x.hora,tipo:x.tipo,mensagem:x.mensagem,pac_local_id:x.acesso&&x.acesso.pac_local_id,nome:x.acesso&&x.acesso.nome}));
  }catch(e){ PORTAL_PEND=[]; PORTAL_SRESP=[]; }
  if(route==='dash'){ try{ render(); }catch(e){} }
}
function portalAlertHTML(){
  let out='';
  if(PORTAL_SRESP&&PORTAL_SRESP.length){
    const n=PORTAL_SRESP.length;
    out+=`<div class="card" style="padding:14px 16px;margin-bottom:12px;border:1.5px solid #E6A23C">
      <div style="display:flex;align-items:center;gap:11px;margin-bottom:11px">
        <svg viewBox="0 0 24 24" fill="none" stroke="#D98324" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="width:26px;height:26px;flex:none"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.3h17"/><path d="M8 3v3M16 3v3"/><path d="M15 15l-3 3-1.6-1.6"/></svg>
        <div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">Atenção: ${n} aviso${n>1?'s':''} de sessão</div>
        <div style="font-size:14px;color:var(--txs)">Pacientes pediram remarcação ou avisaram falta pelo portal.</div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px">${PORTAL_SRESP.map(x=>`
        <div style="display:flex;align-items:flex-start;gap:8px;background:rgba(230,162,60,.13);border-radius:11px;padding:9px 12px">
          <div style="min-width:0;flex:1"><b>${esc(x.nome||'Paciente')}</b> <span style="color:var(--txs);font-size:14px">· ${x.tipo==='remarcar'?'quer remarcar':'avisou falta'} · ${fmtDate(x.data)}${x.hora?(' '+esc(x.hora)):''}</span>${x.mensagem?`<div style="font-size:14px;color:var(--txs);margin-top:2px">"${esc(x.mensagem)}"</div>`:''}</div>
          <div style="display:flex;gap:6px;flex:none">${x.pac_local_id?`<button class="btn sm ghost" onclick="openPaciente('${x.pac_local_id}')">Abrir</button>`:''}<button class="btn sm" onclick="portalSRespVisto('${x.id}','${x.pac_local_id||''}')">OK, vi</button></div>
        </div>`).join('')}</div>
    </div>`;
  }
  const _hid=_pendHide(); const pend=(PORTAL_PEND||[]).filter(x=>!_hid[x.id]);
  if(!pend.length) return out;
  const n=pend.length;
  return out+`<div class="card" style="padding:14px 16px;margin-bottom:12px;border:1.5px solid #E6A23C">
    <div style="display:flex;align-items:center;gap:11px;margin-bottom:11px">
      <svg viewBox="0 0 24 24" fill="none" stroke="#D98324" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="width:26px;height:26px;flex:none"><path d="M10.3 3.6 2.4 17a1.9 1.9 0 0 0 1.6 2.9h16a1.9 1.9 0 0 0 1.6-2.9L13.7 3.6a1.9 1.9 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
      <div style="flex:1;min-width:0">
        <div style="font-weight:800;font-size:15px">Atenção: ${n} pedido${n>1?'s':''} de documento</div>
        <div style="font-size:14px;color:var(--txs)">Pacientes pediram documentos pelo portal. Abra para responder e marcar como pronto.</div>
      </div>
      <button class="btn sm ghost" style="flex:none;align-self:flex-start" title="Esconder este aviso (volta se chegar pedido novo)" onclick="portalPendDispensar()">Dispensar</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:7px">${pend.map(x=>`
      <div style="display:flex;align-items:center;gap:8px;background:rgba(230,162,60,.13);border-radius:11px;padding:9px 12px">
        <div style="min-width:0;flex:1"><b>${esc(x.nome||'Paciente')}</b> <span style="color:var(--txs);font-size:14px">· ${esc(_PTIPOS[x.tipo]||x.tipo||'Documento')}</span>${x.descricao?`<div style="font-size:14px;color:var(--txs);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.descricao)}</div>`:''}</div>
        ${x.pac_local_id?`<button class="btn sm" style="flex:none" onclick="openPaciente('${x.pac_local_id}')">Abrir</button>`:''}
      </div>`).join('')}</div>
  </div>`;
}

function _pendHide(){ try{ return JSON.parse(localStorage.getItem('dr_portal_pend_hide')||'{}')||{}; }catch(e){ return {}; } }
function portalPendDispensar(){ try{ const h=_pendHide(); (PORTAL_PEND||[]).forEach(x=>{ h[x.id]=1; }); localStorage.setItem('dr_portal_pend_hide',JSON.stringify(h)); }catch(e){} try{ toast('Aviso dispensado'); }catch(e){} render(); }

/* -- Agendamento -- */
function formAgendamento(id,dataDefault,pacDefault){
  const dp=(!id&&pacDefault)?pac(pacDefault):null;
  const a=id?DB.agendamentos.find(x=>x.id===id):{pacienteId:pacDefault||'',data:dataDefault||todayISO(),hora:'09:00',duracao:50,tipo:'Consulta',status:'agendado',valor:(dp&&dp.valorSessao?+dp.valorSessao:180),formaPagamento:(dp&&dp.formaPagamento)||'',pago:false,obs:''};
  const opts=DB.pacientes.sort((x,y)=>x.nome.localeCompare(y.nome)).map(p=>`<option value="${p.id}" ${p.id===a.pacienteId?'selected':''}>${esc(p.nome)}</option>`).join('');
  openModal(`<div class="modal"><div class="modal-head"><h3>${id?'Editar':'Novo'} agendamento</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="field"><label>Paciente *</label><select id="f-pac" onchange="_agPacChange()"><option value="">Selecione</option>${opts}</select>
        <button class="btn sm ghost" style="margin-top:8px" onclick="closeModal();formPaciente()"><i data-ic="plus-b"></i>Cadastrar novo paciente</button></div>
      <div class="row3">
        <div class="field"><label>Data</label><input id="f-data" type="date" value="${a.data}"></div>
        <div class="field"><label>Hora</label><input id="f-hora" type="time" value="${a.hora}"></div>
        <div class="field"><label>Duração (min)</label><input id="f-dur" type="number" value="${a.duracao}"></div>
      </div>
      <div class="row2">
        <div class="field"><label>Tipo</label><select id="f-tipo">${['Consulta','Retorno','Avaliação','Primeira sessão','Online'].map(t=>`<option ${t===a.tipo?'selected':''}>${t}</option>`).join('')}</select></div>
        <div class="field"><label>Status</label><select id="f-status">${Object.entries(STATUS).map(([k,v])=>`<option value="${k}" ${k===a.status?'selected':''}>${v.l}</option>`).join('')}</select></div>
      </div>
      ${!id?`<div class="row2">
        <div class="field"><label>Repetição</label><select id="f-rec" onchange="_recToggle()">
          <option value="avulsa">Sessão avulsa (única)</option>
          <option value="semanal">Semanal (toda semana)</option>
          <option value="quinzenal">Quinzenal (a cada 15 dias)</option>
        </select></div>
        <div class="field" id="f-rec-qtd-wrap" style="display:none"><label>Nº de sessões</label><input id="f-rec-qtd" type="number" min="2" max="52" value="8"></div>
      </div>`:(a.serieId?(()=>{ const futuras=DB.agendamentos.filter(x=>x.serieId===a.serieId&&x.data>=a.data&&x.status!=='atendido').length; return `<div style="background:var(--cin);border-radius:10px;padding:10px 12px;margin:0 0 4px">
        <p style="display:flex;gap:6px;align-items:center;font-size:14px;color:var(--txs);margin:0 0 6px"><span style="font-size:15.5px"><i data-ic="arrows-clockwise"></i></span><span>Faz parte de uma série <b>${a.recorrencia==='quinzenal'?'quinzenal':'semanal'}</b>.</span></p>
        ${futuras>1?`<label style="display:flex;gap:8px;align-items:center;font-size:15px;cursor:pointer"><input type="checkbox" id="f-serie-all" style="width:16px;height:16px;flex:none"><span>Aplicar as alterações às <b>${futuras-1}</b> sessões seguintes da série (horário, tipo, valor, forma e observações. Cada sessão mantém sua própria data).</span></label>`:''}
      </div>`; })():'')}
      ${(MEMBROS&&MEMBROS.length>1)?`<div class="field"><label>Profissional</label><select id="f-prof">${MEMBROS.map(m=>`<option value="${m.user_id}" ${((a.profId||AUTH&&AUTH.id)===m.user_id)?'selected':''}>${esc(m.nome||'Profissional')}</option>`).join('')}</select></div>`:''}
      <div class="row3">
        <div class="field"><label>Valor (R$)</label><input id="f-valor" type="number" step="0.01" value="${a.valor}"></div>
        <div class="field"><label>Forma pagto</label><select id="f-forma">${Object.entries(PAG).map(([k,v])=>`<option value="${k}" ${k===a.formaPagamento?'selected':''}>${v}</option>`).join('')}</select></div>
        <div class="field"><label>Pago?</label><select id="f-pago"><option value="0" ${!a.pago?'selected':''}>Não</option><option value="1" ${a.pago?'selected':''}>Sim</option></select></div>
      </div>
      <div class="field"><label>Observações</label><textarea id="f-obs" placeholder="Notas do agendamento">${esc(a.obs||'')}</textarea></div>
      <p style="display:flex;gap:6px;align-items:flex-start;font-size:14px;color:var(--txs)"><svg width="15" height="15" viewBox="0 0 24 24" style="flex:none;margin-top:1px"><path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8.9.9 1.5l.2 1.1h4.8l.2-1.1c.1-.6.4-1.1.9-1.5A6 6 0 0 0 12 3Z" fill="#EAB308"/><rect x="9.5" y="18" width="5" height="2.4" rx="1.2" fill="#B8860B"/></svg><span>Ao marcar <b>Atendido</b> + <b>Pago = Sim</b>, uma entrada é lançada no caixa automaticamente.</span></p>
    </div>
    ${id?`<button class="btn sm ghost" style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;background:#25D36618;color:#128C4B" onclick="lembrarConsulta('${id}')"><svg width="15" height="15" viewBox="0 0 24 24" style="flex:none"><path d="M12 3.5a8.4 8.4 0 0 0-7.2 12.7L3.5 20.5l4.4-1.2A8.4 8.4 0 1 0 12 3.5Z" fill="#25D366"/><path d="M8.5 8.2c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .6.4l.7 1.6c.1.2 0 .4-.1.5l-.4.5c-.1.1-.2.3-.1.5.3.6 1.3 1.7 2.3 2.1.2.1.4.1.5-.1l.5-.6c.2-.2.3-.2.5-.1l1.5.8c.2.1.3.2.3.4 0 .5-.2 1.2-.9 1.5-.6.3-1.6.3-3.4-.6-2-1-3.3-3-3.5-3.4-.2-.3-.9-1.4-.9-2.5 0-.9.4-1.3.6-1.4Z" fill="#fff"/></svg>Enviar lembrete no WhatsApp</button>`:''}
    <div class="modal-foot">${id?`<button class="btn danger ghost" style="margin-right:auto" onclick="delAgendamento('${id}')">Excluir</button>`:''}
      <button class="btn ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn" onclick="saveAgendamento('${id||''}')">Salvar</button></div>
  </div>`);
  if(!id&&pacDefault){ try{_agPacChange();}catch(e){} }
}
function _agPacChange(){ const pid=$('#f-pac')?.value; const p=pid?pac(pid):null; if(!p)return;
  const v=$('#f-valor'); if(v&&p.valorSessao!=null&&p.valorSessao!=='')v.value=p.valorSessao;
  const f=$('#f-forma'); if(f&&p.formaPagamento)f.value=p.formaPagamento;
  const r=$('#f-rec'); if(r&&(p.frequencia==='semanal'||p.frequencia==='quinzenal')){ r.value=p.frequencia; try{_recToggle();}catch(e){} }
}
function lembrarConsulta(agId){
  const a=DB.agendamentos.find(x=>x.id===agId); if(!a)return;
  const p=pac(a.pacienteId); const tel=((p&&p.telefone)||'').replace(/[^0-9]/g,'');
  if(tel.length<10){ toast('Cadastre o telefone do paciente para enviar o lembrete',1); return; }
  const num=tel.length<=11?('55'+tel):tel;
  const cli=(CLINICA&&CLINICA.nome)||DB.config.clinica||'';
  const nome=p&&p.nome?p.nome.split(' ')[0]:'';
  const msg='Olá'+(nome?', '+nome:'')+'! Passando para lembrar da sua consulta em '+fmtDate(a.data)+' às '+a.hora+(cli?' · '+cli:'')+'. Podemos confirmar sua presença?';
  window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank');
}
function saveAgendamento(id){
  const pacId=$('#f-pac').value;
  if(!pacId){ toast('Selecione o paciente',1); return; }
  const profSel=$('#f-prof');const profId=profSel?profSel.value:(AUTH&&AUTH.id||'');const profNome=profId&&MEMBROS.length?(MEMBROS.find(m=>m.user_id===profId)||{}).nome||'':((AUTH&&AUTH.nome)||'');
  const data={pacienteId:pacId,data:$('#f-data').value,hora:$('#f-hora').value,duracao:+$('#f-dur').value||50,
    tipo:$('#f-tipo').value,status:$('#f-status').value,valor:+$('#f-valor').value||0,profId,profNome,
    formaPagamento:$('#f-forma').value,pago:$('#f-pago').value==='1',obs:$('#f-obs').value.trim()};
  // aviso de conflito de horário (mesmo profissional, sobreposição no mesmo dia)
  const hm=s=>{const[h,m]=String(s||'0:0').split(':').map(Number);return (h||0)*60+(m||0);};
  const ini=hm(data.hora), fim=ini+(data.duracao||50);
  const conflito=DB.agendamentos.find(x=>x.id!==id && x.data===data.data && x.status!=='cancelado'
    && (!data.profId || !x.profId || x.profId===data.profId)
    && hm(x.hora) < fim && (hm(x.hora)+(+x.duracao||50)) > ini);
  if(conflito){
    const quem=pacNome(conflito.pacienteId);
    if(!confirm('Já existe '+quem+' agendado(a) às '+conflito.hora+' neste dia'+(conflito.profNome&&MEMBROS.length>1?' com '+conflito.profNome:'')+'.\n\nMarcar mesmo assim?')) return;
  }
  // Recorrência (só ao criar): gera a série de sessões
  const recEl=!id&&$('#f-rec'); const rec=recEl?recEl.value:'avulsa';
  if(!id && rec!=='avulsa'){
    const passo=rec==='quinzenal'?14:7;
    const qtd=Math.max(2,Math.min(52,parseInt(($('#f-rec-qtd')||{}).value,10)||8));
    const serieId=uid(); const hoje=todayISO(); let criados=0;
    for(let k=0;k<qtd;k++){ const dISO=addDaysISO(data.data,passo*k);
      const st=(k===0)?data.status:(dISO<hoje?'atendido':'agendado');
      const ag={id:uid(),...data,data:dISO,status:st,pago:(k===0?data.pago:false),serieId,recorrencia:rec,criadoEm:now()};
      DB.agendamentos.push(ag); sincronizarCaixa(ag); criados++;
    }
    save(); closeModal(); toast(''+criados+' sessões '+(rec==='quinzenal'?'quinzenais':'semanais')+' criadas',3000); render();
    try{syncOcupados();}catch(e){}
    return;
  }
  let ag;
  if(id){ ag=DB.agendamentos.find(x=>x.id===id); Object.assign(ag,data); }
  else { ag={id:uid(),...data,criadoEm:now()}; DB.agendamentos.push(ag); }
  sincronizarCaixa(ag);
  // Editar a série inteira: aplica os mesmos campos (menos a data) às sessões seguintes
  const serieAll=id&&($('#f-serie-all')||{}).checked&&ag&&ag.serieId;
  if(serieAll){
    const campos=['hora','duracao','tipo','valor','profId','profNome','formaPagamento','obs'];
    let n=0;
    DB.agendamentos.forEach(x=>{ if(x.serieId===ag.serieId&&x.id!==ag.id&&x.data>=ag.data&&x.status!=='atendido'){
      campos.forEach(f=>x[f]=data[f]); sincronizarCaixa(x); n++; }});
    save(); closeModal(); toast('Série atualizada ('+(n+1)+' sessões)',3000); render();
    try{syncOcupados();}catch(e){}
    return;
  }
  save(); closeModal(); toast('Agendamento salvo'); render();
  try{syncOcupados();}catch(e){}
}
function _recToggle(){ const s=$('#f-rec'),w=$('#f-rec-qtd-wrap'); if(s&&w)w.style.display=(s.value==='avulsa')?'none':''; }
function delAgendamento(id){
  const a=DB.agendamentos.find(x=>x.id===id);
  const serie=a&&a.serieId?DB.agendamentos.filter(x=>x.serieId===a.serieId&&x.data>=a.data&&x.status!=='atendido'):[];
  if(serie.length>1){
    if(confirm('Esta sessão faz parte de uma série recorrente.\n\nApagar TAMBÉM as '+(serie.length-1)+' sessões seguintes desta série (que ainda não foram atendidas)?\n\nOK = apagar a série · Cancelar = só esta.')){
      const ids=new Set(serie.map(x=>x.id));
      DB.agendamentos=DB.agendamentos.filter(x=>!ids.has(x.id));
      DB.financeiro=DB.financeiro.filter(f=>!ids.has(f.agendamentoId));
      save(); closeModal(); toast('Série removida ('+serie.length+' sessões)'); render(); return;
    }
  } else if(!confirm('Excluir este agendamento?')) return;
  DB.agendamentos=DB.agendamentos.filter(a=>a.id!==id);
  DB.financeiro=DB.financeiro.filter(f=>f.agendamentoId!==id); // remove entrada vinculada
  save(); closeModal(); toast('Agendamento excluído'); render();
}
function openAgendamento(id){ formAgendamento(id); }

/* Integração agenda → caixa */
function sincronizarCaixa(ag){
  const existente=DB.financeiro.find(f=>f.agendamentoId===ag.id);
  const deveLancar = ag.status==='atendido' && ag.pago && +ag.valor>0;
  if(deveLancar && !existente){
    DB.financeiro.push({id:uid(),tipo:'entrada',categoria:ag.tipo||'Consulta',
      descricao:`${ag.tipo||'Consulta'} · ${pacNome(ag.pacienteId)}`,valor:+ag.valor,data:ag.data,
      formaPagamento:ag.formaPagamento||'',pacienteId:ag.pacienteId,agendamentoId:ag.id,
      profId:ag.profId||(AUTH&&AUTH.id)||null,profNome:ag.profNome||(AUTH&&AUTH.nome)||'',criadoEm:now()});
  } else if(existente){
    if(!deveLancar){ DB.financeiro=DB.financeiro.filter(f=>f!==existente); }
    else { existente.valor=+ag.valor; existente.data=ag.data; existente.formaPagamento=ag.formaPagamento||''; existente.descricao=`${ag.tipo||'Consulta'} · ${pacNome(ag.pacienteId)}`; }
  }
}

/* -- Prontuário -- */
const PRONT_TIPOS=[['anamnese','Anamnese'],['avaliacao','Avaliação'],['evolucao','Evolução'],['consulta','Consulta'],['conduta','Conduta / Prescrição'],['nota','Nota']];
function formProntuario(pid,rid){
  let proxSessao='';
  if(!rid){ const nums=prontsDoPac(pid).filter(x=>x.sessao).map(x=>parseInt(x.sessao,10)).filter(n=>!isNaN(n)); if(nums.length)proxSessao=Math.max.apply(null,nums)+1; }
  const r=rid?DB.prontuarios.find(x=>x.id===rid):{pacienteId:pid,data:todayISO(),tipo:'evolucao',sessao:proxSessao};
  openModal(`<div class="modal wide"><div class="modal-head"><h3>${rid?'Editar':'Novo'} registro: ${esc(pacNome(pid))}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="row3">
        <div class="field"><label>Data</label><input id="f-data" type="date" value="${r.data}"></div>
        <div class="field"><label>Tipo</label><select id="f-tipo">${PRONT_TIPOS.map(([k,v])=>`<option value="${k}" ${k===r.tipo?'selected':''}>${v}</option>`).join('')}</select></div>
        <div class="field"><label>Nº da sessão</label><input id="f-sessao" type="number" min="0" value="${esc(r.sessao||'')}" placeholder="Ex.: 4"></div>
      </div>
      <div class="field"><label>Queixa do dia / Foco</label><input id="f-queixa" value="${esc(r.queixa||'')}" placeholder="Motivo, tema central ou queixa principal"></div>
      <div class="field"><label>Objetivos trabalhados</label><textarea id="f-objetivos" placeholder="O que se buscou nesta sessão/atendimento">${esc(r.objetivos||'')}</textarea></div>
      <div class="field"><label>Registro clínico / Evolução</label><textarea id="f-texto" style="min-height:130px" placeholder="Escreva em tópicos soltos e toque em “Organizar com IA”, ou registre normalmente...">${esc(r.texto||'')}</textarea>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px">
          <button type="button" class="btn sm" id="ia-btn" onclick="organizarComIA()" style="background:#7B54D3"><span id="ia-btn-tx">Organizar com IA</span></button>
          <span style="font-size:14px;color:var(--txs)">A IA distribui seu rascunho nos campos abaixo. <b>Revise sempre</b> antes de salvar.</span>
        </div>
      </div>
      <div class="row2">
        <div class="field"><label>Intervenções / Condutas realizadas</label><textarea id="f-intervencoes" placeholder="Técnicas, procedimentos, condutas aplicadas">${esc(r.intervencoes||'')}</textarea></div>
        <div class="field"><label>Recursos usados</label><textarea id="f-recursos" placeholder="Materiais, escalas, exames, instrumentos">${esc(r.recursos||'')}</textarea></div>
      </div>
      <div class="row2">
        <div class="field"><label>Pontos de atenção</label><textarea id="f-pontos" placeholder="Riscos, alertas, sinais a acompanhar">${esc(r.pontos||'')}</textarea></div>
        <div class="field"><label>Plano para próxima sessão</label><textarea id="f-plano" placeholder="Encaminhamentos, tarefas, próximos passos">${esc(r.plano||r.conduta||'')}</textarea></div>
      </div>
      <p style="font-size:14px;color:var(--txs);background:var(--cin);border-radius:10px;padding:10px 12px;margin-top:4px">Ferramenta de apoio à organização clínica. <b>Não substitui</b> o prontuário oficial exigido pelo seu conselho, nem é um registro certificado. Mantenha sua cópia oficial (use <b>Exportar</b> no prontuário).</p>
    </div>
    <div class="modal-foot">${rid?`<button class="btn danger ghost" style="margin-right:auto" onclick="delProntuario('${rid}')">Excluir</button>`:''}
      <button class="btn ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn" onclick="saveProntuario('${pid}','${rid||''}')">Salvar</button></div>
  </div>`);
}
function saveProntuario(pid,rid){
  const g=id=>{const el=$('#'+id);return el?el.value.trim():'';};
  const data={pacienteId:pid,data:$('#f-data').value,tipo:$('#f-tipo').value,sessao:g('f-sessao'),
    queixa:g('f-queixa'),objetivos:g('f-objetivos'),texto:g('f-texto'),intervencoes:g('f-intervencoes'),
    recursos:g('f-recursos'),pontos:g('f-pontos'),plano:g('f-plano'),conduta:g('f-plano')};
  if(!data.texto && !data.queixa && !data.objetivos){ toast('Escreva ao menos a queixa, objetivos ou o registro',1); return; }
  if(rid){ Object.assign(DB.prontuarios.find(x=>x.id===rid),data); }
  else { DB.prontuarios.push({id:uid(),...data,agendamentoId:null,profId:(AUTH&&AUTH.id)||null,profNome:(AUTH&&AUTH.nome)||'',criadoEm:now()}); prontSelPaciente=pid; }
  save(); closeModal(); toast('Registro salvo'); render();
}
function delProntuario(rid){
  if(!confirm('Excluir este registro clínico?')) return;
  DB.prontuarios=DB.prontuarios.filter(r=>r.id!==rid); save(); closeModal(); toast('Registro excluído'); render();
}
/* ===== IA: organiza o rascunho nos campos do prontuário ===== */
// ===== CONSENTIMENTO LGPD PARA USO DE IA =====
function iaConsentAceito(){
  try{ if(DB&&DB.config&&DB.config.iaConsent&&AUTH&&DB.config.iaConsent[AUTH.id]) return true; }catch(e){}
  try{ if(AUTH&&localStorage.getItem('dr_ia_consent_'+AUTH.id)==='1') return true; }catch(e){}
  return false;
}
function salvarIaConsent(){
  try{ DB.config=DB.config||{}; DB.config.iaConsent=DB.config.iaConsent||{}; if(AUTH) DB.config.iaConsent[AUTH.id]={em:new Date().toISOString(),versao:1}; save(); }catch(e){}
  try{ if(AUTH) localStorage.setItem('dr_ia_consent_'+AUTH.id,'1'); }catch(e){}
  try{ logAudit('ia_consentimento','Aceitou o uso de IA (LGPD)'); }catch(e){}
}
let _iaConsentCb=null;
function iaChkTog(chk){ const b=document.getElementById('ia-consent-ok'); if(b){ b.disabled=!chk.checked; b.style.opacity=chk.checked?'':'.55'; } }
function _confirmarIaConsent(){ salvarIaConsent(); closeModal(); const cb=_iaConsentCb; _iaConsentCb=null; if(cb)cb(); }
function modalConsentIA(onConfirm){
  _iaConsentCb=onConfirm;
  const rox='#6C4BD1';
  const svgCpu='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="'+rox+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M9.5 3v2M14.5 3v2M9.5 19v2M14.5 19v2M3 9.5h2M3 14.5h2M19 9.5h2M19 14.5h2"/><path d="M10.5 10.5l1.5 1.5-1.5 1.5M13.5 13.5h-1"/></svg>';
  const svgShield='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="'+rox+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.4-3 7.4-7 8.9-4-1.5-7-4.5-7-8.9V6l7-3z"/><rect x="9.3" y="11" width="5.4" height="4.2" rx="1"/><path d="M10.4 11v-1a1.6 1.6 0 0 1 3.2 0v1"/></svg>';
  const svgDoc='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="'+rox+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h6.5L18 7.5V17a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M13 3v5h5"/><rect x="8.7" y="11.6" width="5.6" height="4" rx="1"/><path d="M9.8 11.6v-1a1.7 1.7 0 0 1 3.4 0v1"/></svg>';
  const bull=(icon,txt)=>'<div style="display:flex;gap:11px;margin:13px 0"><div style="flex:none;width:38px;height:38px;border-radius:10px;background:#EFEAFB;display:grid;place-items:center">'+icon+'</div><div style="font-size:15px;color:var(--txs);line-height:1.55">'+txt+'</div></div>';
  openModal(`<div class="modal" style="max-width:460px;max-height:92vh;overflow:auto">
    <div style="text-align:center;padding:2px 0 0">
      <div style="width:62px;height:62px;border-radius:50%;background:#EFEAFB;display:grid;place-items:center;margin:0 auto 10px">${svgCpu}</div>
      <h3 style="margin:0;font-size:19px">Uso de Inteligência Artificial</h3>
      <div style="width:46px;height:3px;background:${rox};border-radius:3px;margin:9px auto 2px"></div>
    </div>
    <div class="modal-body" style="padding-top:12px">
      <p style="font-size:15.5px;color:var(--txs);line-height:1.6;margin:0 0 4px">Ao marcar a caixa abaixo, você permite que usemos inteligência artificial para <b style="color:var(--tx)">gerar conteúdos como textos, resumos e sugestões</b> a partir do que você escrever no prontuário.</p>
      ${bull(svgShield,'O conteúdo do registro pode ser processado por provedores e modelos de IA, inclusive em servidores <b style="color:var(--tx)">no Brasil ou no exterior</b>, apenas para viabilizar essa organização. <b style="color:var(--tx)">Não enviamos o nome nem dados que identifiquem o paciente</b>, só o texto clínico.')}
      ${bull(svgDoc,'O tratamento dos dados segue a <b style="color:var(--tx)">LGPD (Lei nº 13.709/2018)</b> e a nossa Política de Privacidade. Seu consentimento fica registrado com data e hora.')}
      <label style="display:flex;gap:10px;align-items:flex-start;background:var(--cin);border:1px solid var(--line);border-radius:12px;padding:12px;cursor:pointer;margin-top:6px">
        <input type="checkbox" id="ia-consent-chk" onchange="iaChkTog(this)" style="margin-top:2px;width:18px;height:18px;flex:none;accent-color:${rox}">
        <span style="font-size:15px;line-height:1.5">Li, compreendi e <b>concordo</b> com o uso de inteligência artificial conforme descrito, e autorizo o processamento do conteúdo clínico que eu fornecer.</span>
      </label>
    </div>
    <div class="modal-foot">
      <button class="btn ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn" id="ia-consent-ok" disabled style="background:#7B54D3;opacity:.55" onclick="_confirmarIaConsent()">Confirmar e continuar</button>
    </div>
  </div>`);
}
async function organizarComIA(){
  if(!meusCaps().ia && !_DEMO){ upsellPro('Assistente de IA no prontuário','A IA organiza seu rascunho nos campos do prontuário (queixa, objetivos, intervenções, plano) em segundos. Você escreve solto e ela estrutura pra você.'); return; }
  // Consentimento LGPD antes do primeiro uso da IA (fica registrado; roda 1x)
  if(!_DEMO && !iaConsentAceito()){ modalConsentIA(organizarComIA); return; }
  const btn=$('#ia-btn'), tx=$('#ia-btn-tx');
  const g=id=>{const el=$('#'+id);return el?el.value.trim():'';};
  // fonte = o rascunho principal; se vazio, junta o que já estiver preenchido
  let texto=g('f-texto');
  if(!texto){
    texto=[['Queixa',g('f-queixa')],['Objetivos',g('f-objetivos')],['Intervenções',g('f-intervencoes')],['Recursos',g('f-recursos')],['Pontos de atenção',g('f-pontos')],['Plano',g('f-plano')]]
      .filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');
  }
  if(texto.length<3){ toast('Escreva algumas anotações no registro antes de organizar.',1); return; }
  if(_DEMO){ toast('A IA organiza suas anotações automaticamente. No modo demonstração ela fica desativada. Crie sua conta pra usar de verdade.',4500); return; }
  if(!_SB){ toast('Sem conexão',1); return; }
  const antes=tx?tx.textContent:'';
  if(btn){btn.disabled=true;btn.style.opacity='.7';} if(tx)tx.textContent='Organizando…';
  try{
    const {data,error}=await _SB.functions.invoke('evolucao-ia',{body:{texto,contexto:(DB.config&&DB.config.especialidade)||''}});
    if(error){ let msg=''; try{const b=await error.context.json(); msg=b&&b.error;}catch(_){}; throw new Error(msg||'A IA está indisponível. Tente novamente.'); }
    const c=(data&&data.campos)||{};
    const set=(id,val)=>{ const el=$('#'+id); if(el && typeof val==='string' && val.trim()) el.value=val.trim(); };
    set('f-texto',c.evolucao); set('f-queixa',c.queixa); set('f-objetivos',c.objetivos);
    set('f-intervencoes',c.intervencoes); set('f-recursos',c.recursos); set('f-pontos',c.pontos); set('f-plano',c.plano);
    toast('Organizado. Revise e salve');
  }catch(e){ toast((e&&e.message)||'Erro ao organizar',4000); }
  finally{ if(btn){btn.disabled=false;btn.style.opacity='';} if(tx)tx.textContent=antes||'Organizar com IA'; }
}
/* =============== PROJEÇÃO / METAS =============== */
function viewProjecao(){
  const m=(DB.config&&DB.config.meta)||{};
  const alvo=+m.alvo||0, vs=+m.valorSessao||0, freq=+m.freq||4, dias=+m.dias||5, desp=+m.desp||0, faltas=+m.faltas||0;
  setTimeout(()=>{try{calcProjecao();}catch(e){}},0);
  return `<div class="card" style="padding:22px;max-width:640px">
    <div class="sec-title" style="margin-top:0">Sua meta</div>
    <p style="color:var(--txs);font-size:15px;margin-bottom:16px">Preencha o que souber. O painel calcula quantos pacientes e sessões você precisa, o líquido, quanto cobrar, e te dá dicas conforme seus números.</p>
    <div class="row3">
      <div class="field"><label>Meta de faturamento / mês (R$)</label><input id="m-alvo" type="number" min="0" step="50" value="${alvo||''}" placeholder="ex.: 8000" oninput="calcProjecao()"></div>
      <div class="field"><label>Valor médio da sessão (R$)</label><input id="m-vs" type="number" min="0" step="10" value="${vs||''}" placeholder="ex.: 180" oninput="calcProjecao()"></div>
      <div class="field"><label>Sessões por paciente / mês</label><input id="m-freq" type="number" min="1" max="30" step="1" value="${freq}" placeholder="4 = semanal" oninput="calcProjecao()"></div>
    </div>
    <div class="row3">
      <div class="field"><label>Dias de atendimento / semana</label><input id="m-dias" type="number" min="1" max="7" step="1" value="${dias}" placeholder="ex.: 5" oninput="calcProjecao()"></div>
      <div class="field"><label>Despesas fixas / mês (R$)</label><input id="m-desp" type="number" min="0" step="50" value="${desp||''}" placeholder="aluguel, sistema… (opcional)" oninput="calcProjecao()"></div>
      <div class="field"><label>Taxa de faltas estimada (%)</label><input id="m-faltas" type="number" min="0" max="90" step="1" value="${faltas||''}" placeholder="ex.: 10 (opcional)" oninput="calcProjecao()"></div>
    </div>
  </div>
  <div id="proj-res" style="margin-top:16px"></div>`;
}
function calcProjecao(){
  const g=id=>{const el=$('#'+id);return el?+el.value||0:0;};
  const alvo=g('m-alvo'), vs=g('m-vs');
  let freq=g('m-freq'); if(freq<1)freq=4;
  let dias=g('m-dias'); if(dias<1)dias=5;
  const desp=g('m-desp'); let faltasPct=g('m-faltas'); if(faltasPct<0)faltasPct=0; if(faltasPct>90)faltasPct=90;
  if(!DB.config)DB.config={}; DB.config.meta={alvo,valorSessao:vs,freq,dias,desp,faltas:faltasPct}; save();
  const box=$('#proj-res'); if(!box)return;
  if(!alvo||!vs){ box.innerHTML='<div class="card empty">Preencha ao menos a <b>meta</b> e o <b>valor da sessão</b> pra ver a projeção.</div>'; return; }

  const faltasFrac=faltasPct/100;
  const sessMesLiq=Math.ceil(alvo/vs);                                  // sessões que precisam acontecer
  const sessMesBruto=Math.ceil(sessMesLiq/Math.max(0.1,(1-faltasFrac)));// agendar mais pra compensar faltas
  const pacientes=Math.ceil(sessMesLiq/freq);
  const sessSemana=Math.ceil(sessMesBruto/4.33);
  const sessDiaNum=dias>0?sessSemana/dias:0;
  const sessDia=dias>0?sessDiaNum.toFixed(1):'-';
  const liquido=alvo-desp;
  const reserva=Math.round(alvo*0.15);
  const anual=alvo*12;
  const perdaFaltas=Math.round((sessMesBruto-sessMesLiq)*vs);

  // realidade
  const mes=todayISO().slice(0,7);
  const entradasMes=DB.financeiro.filter(f=>f.tipo==='entrada'&&(f.data||'').startsWith(mes)&&meuReg(f)).reduce((s,f)=>s+ +f.valor,0);
  const pct=alvo>0?Math.min(100,Math.round(entradasMes/alvo*100)):0;
  const falta=Math.max(0,alvo-entradasMes);
  const pacAtuais=DB.pacientes.length;
  const gapPac=Math.max(0,pacientes-pacAtuais);
  const atend=DB.agendamentos.filter(a=>a.status==='atendido'&&+a.valor>0&&meuReg(a));
  const ticketReal=atend.length?Math.round(atend.reduce((s,a)=>s+ +a.valor,0)/atend.length):0;
  const precoNec=pacAtuais>0?Math.ceil(alvo/(pacAtuais*freq)):0;

  // dicas dinâmicas
  const dicas=[];
  if(sessDiaNum>8) dicas.push('Sua agenda precisaria de ~<b>'+sessDia+' sessões/dia</b>. Atenção à sobrecarga. Aumentar o valor da sessão, criar pacotes ou abrir mais um dia alivia bastante.');
  if(faltasFrac>=0.15) dicas.push('Faltas em '+faltasPct+'% custam cerca de <b>'+brl(perdaFaltas)+'/mês</b>. Política de cancelamento (aviso de 24h) e cobrança de falta reduzem essa perda.');
  if(ticketReal&&vs<ticketReal) dicas.push('Seu <b>ticket médio real</b> é '+brl(ticketReal)+', acima do valor que você informou ('+brl(vs)+'). Talvez já dê pra mirar mais alto.');
  if(pacAtuais>0&&precoNec>vs*1.25) dicas.push('Com seus <b>'+pacAtuais+' pacientes atuais</b>, o valor precisaria ir a <b>'+brl(precoNec)+'/sessão</b> pra bater a meta. Captar novos pacientes divide esse peso.');
  if(desp>0&&liquido<alvo*0.6) dicas.push('As despesas fixas consomem <b>'+Math.round(desp/alvo*100)+'%</b> do faturamento. Vale revisar os custos ou repassar parte ao valor da sessão.');
  if(pct>=100) dicas.push('Meta do mês <b>batida!</b> Que tal subir a meta, ou investir em captação e formação?');
  dicas.push('Separe ~15% do faturamento (<b>'+brl(reserva)+'</b>) pra impostos e reserva, assim a meta líquida não vira susto lá na frente.');
  dicas.push('<b>Pacotes mensais</b> com pequeno desconto trazem previsibilidade de renda e reduzem faltas.');
  const dicasHtml=dicas.slice(0,5).map(d=>`<li style="position:relative;padding:7px 0 7px 24px;font-size:15px;color:var(--txs);border-top:1px solid var(--line)"><span style="position:absolute;left:0;top:7px"><i data-ic="lightbulb"></i></span>${d}</li>`).join('');

  const row=(lbl,val,strong)=>`<div style="display:flex;justify-content:space-between;padding:7px 0;font-size:15.5px;border-top:1px solid var(--line)"><span style="color:var(--txs)">${lbl}</span><b style="${strong||''}">${val}</b></div>`;

  box.innerHTML=`<div class="grid kpis">
    <div class="card kpi"><div class="ic-bg"><i data-ic="users-three"></i></div><div class="lbl">Pacientes necessários</div><div class="val">${pacientes}</div><div class="dl">${freq}x/mês cada</div></div>
    <div class="card kpi"><div class="ic-bg"><i data-ic="calendar-blank"></i></div><div class="lbl">Sessões / mês</div><div class="val">${sessMesLiq}</div><div class="dl">${faltasPct>0?('agende ~'+sessMesBruto+' p/ faltas'):('<i data-ic="scales"></i>'+sessSemana+'/semana')}</div></div>
    <div class="card kpi"><div class="ic-bg"><i data-ic="file-text"></i></div><div class="lbl">Sessões / dia</div><div class="val">${sessDia}</div><div class="dl">em ${dias} dia(s)/semana</div></div>
    <div class="card kpi"><div class="ic-bg">$</div><div class="lbl">Valor da sessão</div><div class="val" style="color:var(--ve)">${brl(vs)}</div><div class="dl">meta ${brl(alvo)}/mês</div></div>
  </div>
  <div class="card" style="padding:20px;max-width:640px;margin-top:4px">
    <div class="sec-title" style="margin-top:0">Financeiro</div>
    ${row('Faturamento bruto (meta)',brl(alvo))}
    ${desp>0?row('Despesas fixas','− '+brl(desp)):''}
    ${row('Líquido estimado',brl(liquido),'color:var(--ve)')}
    ${row('Reserva sugerida (impostos ~15%)','− '+brl(reserva))}
    ${row('Projeção anual',brl(anual))}
  </div>
  ${pacAtuais>0?`<div class="card" style="padding:18px 20px;max-width:640px;margin-top:14px;background:var(--vf,#f0f7f1)">
    <div style="font-size:15px;color:var(--txs)">Com seus <b style="color:var(--tx)">${pacAtuais}</b> pacientes atuais atendendo ${freq}x/mês, pra bater a meta você precisaria cobrar</div>
    <div style="font-size:26px;font-weight:800;color:var(--ve);margin-top:4px">${brl(precoNec)}<span style="font-size:15.5px;font-weight:600;color:var(--txs)"> / sessão</span></div>
  </div>`:''}
  <div class="card" style="padding:20px;max-width:640px;margin-top:14px">
    <div class="sec-title" style="margin-top:0">Este mês, na vida real</div>
    <div style="display:flex;justify-content:space-between;font-size:15px;margin-bottom:6px"><span style="color:var(--txs)">Faturado</span><b>${brl(entradasMes)} de ${brl(alvo)}</b></div>
    <div style="height:12px;background:var(--line);border-radius:8px;overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--v)"></div></div>
    <div style="font-size:15px;color:var(--txs);margin-top:10px">${pct}% da meta · ${falta>0?('faltam '+brl(falta)):'meta batida!'}${ticketReal?(' · ticket médio real '+brl(ticketReal)):''}</div>
    <div style="border-top:1px solid var(--line);margin-top:14px;padding-top:12px;font-size:15px;color:var(--txs)">Você tem <b style="color:var(--tx)">${pacAtuais}</b> paciente(s) cadastrado(s).${gapPac>0?(' Pra bater a meta nessa frequência, faltam cerca de <b style="color:var(--tx)">'+gapPac+'</b>.'):' Já tem base suficiente pra meta: foco na agenda cheia!'}</div>
  </div>
  <div class="card" style="padding:20px;max-width:640px;margin-top:14px">
    <div class="sec-title" style="margin-top:0">Dicas pra você</div>
    <ul style="list-style:none;margin:0;padding:0">${dicasHtml}</ul>
  </div>
  <p style="font-size:14px;color:var(--txs);max-width:640px;margin-top:12px">Estimativas de planejamento (4,33 semanas/mês). Não substituem contador. Use como norte, não como promessa.</p>`;
}
/* =============== CONTRATOS =============== */
let CONTRATOS=[];
function fmtDT(d){ if(!d)return''; try{return new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return d;} }
const CONTR_TPL={
  generico:`CONTRATO TERAPÊUTICO\n\n1. Do atendimento\nAs sessões terão duração de 50 minutos, com frequência combinada entre as partes.\n\n2. Sigilo\nTudo o que for tratado é protegido por sigilo profissional, conforme o código de ética da categoria e a LGPD, salvo as exceções previstas em lei (risco à vida do paciente ou de terceiros).\n\n3. Valor e pagamento\nO valor da sessão e a forma de pagamento são combinados previamente.\n\n4. Faltas e cancelamentos\nCancelamentos devem ser avisados com no mínimo 24h de antecedência. Faltas sem aviso poderão ser cobradas.\n\n5. Duração do processo\nNão há prazo fixo; o processo é reavaliado periodicamente entre as partes.\n\n6. Compromisso\nO paciente se compromete a comparecer e participar ativamente; o profissional se compromete com o cuidado técnico e ético.`,
  tcc:`CONTRATO TERAPÊUTICO: ABORDAGEM COGNITIVO-COMPORTAMENTAL (TCC)\n\n1. Enquadre\nSessões de 50 minutos, em geral semanais. A TCC é um trabalho ativo e colaborativo, que pode incluir tarefas entre as sessões.\n\n2. Objetivos\nOs objetivos são definidos em conjunto e revisados ao longo do processo.\n\n3. Sigilo\nGarantido conforme o código de ética e a LGPD, salvo risco à vida do paciente ou de terceiros.\n\n4. Tarefas entre sessões\nParte do progresso depende do engajamento com as práticas combinadas fora da sessão.\n\n5. Valor, faltas e cancelamentos\nValor combinado previamente. Cancelar com 24h de antecedência; faltas sem aviso podem ser cobradas.\n\n6. Compromisso mútuo\nColaboração ativa do paciente e conduta técnica e ética do profissional.`,
  psicanalise:`CONTRATO TERAPÊUTICO: ABORDAGEM PSICANALÍTICA\n\n1. Enquadre\nAs sessões terão dia, horário e frequência combinados entre as partes. A constância do enquadre faz parte do trabalho.\n\n2. Associação livre e sigilo\nO paciente é convidado a falar livremente. Tudo é protegido por sigilo, conforme o código de ética e a LGPD, salvo risco à vida.\n\n3. Sessões reservadas\nPor se tratar de horário reservado, sessões não canceladas com a antecedência combinada poderão ser cobradas.\n\n4. Valor e pagamento\nCombinados previamente e reajustados conforme acordo.\n\n5. Duração\nO processo não tem prazo determinado e é conduzido conforme a demanda do paciente.\n\n6. Compromisso\nComparecimento regular do paciente e escuta ética e qualificada do profissional.`
};
function viewContratos(){
  return `<div style="margin-bottom:16px">
      <p style="color:var(--txs);font-size:15px;line-height:1.55;margin:0 0 12px">Crie o contrato, copie o link e envie ao paciente. Ele lê, assina o aceite e vira um documento validado.</p>
      <div style="display:flex;flex-direction:column;gap:8px;max-width:420px">
        <button class="btn" style="width:100%;justify-content:center" onclick="formContratoEstrut()"><i data-ic="plus-b"></i>Contrato estruturado</button>
        <button class="btn ghost" style="width:100%;justify-content:center" onclick="formContrato()">Texto livre</button>
      </div>
    </div>
  <div id="contr-list"><div class="card empty">Carregando…</div></div>`;
}
async function carregarContratos(){
  const box=$('#contr-list');
  if(!_SB||!AUTH){ if(box)box.innerHTML='<div class="card empty">Sem conexão.</div>'; return; }
  try{
    const {data,error}=await _SB.from('contratos').select('*').eq('prof_id',AUTH.id).order('criado_em',{ascending:false});
    if(error) throw error;
    CONTRATOS=data||[]; renderContratos();
  }catch(e){ if(box)box.innerHTML='<div class="card empty">Não consegui carregar os contratos.<br><small style="color:var(--txs)">'+esc(e.message||'')+'. Rodou o contrato-setup.sql?</small></div>'; }
}
function renderContratos(){
  const box=$('#contr-list'); if(!box)return;
  if(!CONTRATOS.length){ box.innerHTML='<div class="card empty"><div class="big"><i data-ic="scroll"></i></div><b>Nenhum contrato ainda</b>Crie o primeiro e envie o link pro paciente aceitar.</div>'; return; }
  box.innerHTML=CONTRATOS.map(c=>{
    const aceito=c.status==='aceito';
    const chip=aceito?`<span class="chip v">Aceito</span>`:`<span class="chip a">Aguardando aceite</span>`;
    return `<div class="card" style="padding:16px 18px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:15px">${esc(c.titulo)}</b>${chip}${(c.dados&&c.dados.tipo==='estruturado')?'<span class="chip b">Estruturado</span>':''}${(c.dados&&c.dados.importado)?'<span class="chip v">Importado</span>':''}</div>
      <div style="font-size:15px;color:var(--txs);margin:4px 0 12px">${c.paciente_nome?esc(c.paciente_nome)+' · ':''}${aceito?('aceito por '+esc(c.aceite_nome)+' em '+fmtDT(c.aceite_em)):('criado em '+fmtDT(c.criado_em))}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm" onclick="copiarLinkContrato('${c.id}')"><i data-ic="link-simple"></i>Copiar link</button>
        <button class="btn ghost sm" onclick="verContrato('${c.id}')">Ver / imprimir</button>
        ${aceito?'':`<button class="btn ghost sm" onclick="${(c.dados&&c.dados.tipo==='estruturado')?'formContratoEstrut':'formContrato'}('${c.id}')">Editar</button>`}
        ${(aceito && c.dados && c.dados.pac && c.dados.pac.nome && !c.dados.importado)?`<button class="btn sm" onclick="importarContratoPaciente('${c.id}')"><i data-ic="plus-b"></i>Importar pro paciente</button>`:''}<button class="btn danger ghost sm" onclick="delContrato('${c.id}')">Excluir</button>
      </div>
    </div>`;
  }).join('');
}
function formContrato(id){
  const c=id?CONTRATOS.find(x=>x.id===id):{titulo:'Contrato terapêutico',texto:'',paciente_nome:''};
  openModal(`<div class="modal wide"><div class="modal-head"><h3>${id?'Editar':'Novo'} contrato</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="row2">
        <div class="field"><label>Título</label><input id="ct-tit" value="${esc(c.titulo||'Contrato terapêutico')}"></div>
        <div class="field"><label>Paciente</label><input id="ct-pac" list="ct-pac-list" value="${esc(c.paciente_nome||'')}" placeholder="Escolha um paciente ou digite o nome" autocomplete="off"><datalist id="ct-pac-list">${(DB.pacientes||[]).slice().sort((a,b)=>(a.nome||'').localeCompare(b.nome||'')).map(p=>`<option value="${esc(p.nome)}">`).join('')}</datalist></div>
      </div>
      ${id?'':`<div class="field"><label>Modelo por abordagem</label><select id="ct-tpl" onchange="aplicarTpl()"><option value="">Escolher um modelo pra começar</option><option value="generico">Genérico</option><option value="tcc">TCC (cognitivo-comportamental)</option><option value="psicanalise">Psicanálise</option></select></div>`}
      <div class="field"><label>Texto do contrato</label><textarea id="ct-txt" style="min-height:280px" placeholder="Escreva ou escolha um modelo acima…">${esc(c.texto||'')}</textarea></div>
      <p style="font-size:14px;color:var(--txs);background:var(--cin);border-radius:10px;padding:10px 12px">Ajuste o texto como quiser. Depois de salvar, copie o link e envie ao paciente pra ele dar o aceite.</p>
    </div>
    <div class="modal-foot">${id?`<button class="btn danger ghost" style="margin-right:auto" onclick="delContrato('${id}')">Excluir</button>`:''}
      <button class="btn ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn" onclick="runBusy(this,'Salvando…',()=>salvarContrato('${id||''}'))">Salvar</button></div>
  </div>`);
}
function aplicarTpl(){ const s=$('#ct-tpl'), t=$('#ct-txt'); if(s&&t&&CONTR_TPL[s.value]){ if(!t.value.trim()||confirm('Substituir o texto atual pelo modelo?')) t.value=CONTR_TPL[s.value]; } }
async function salvarContrato(id){
  const tit=($('#ct-tit').value||'').trim()||'Contrato terapêutico';
  const pac=($('#ct-pac').value||'').trim();
  const txt=($('#ct-txt').value||'').trim();
  if(txt.length<10){ toast('Escreva o texto do contrato',1); return; }
  if(!_SB||!AUTH){ toast('Sem conexão',1); return; }
  try{
    if(id){ const {error}=await _SB.from('contratos').update({titulo:tit,paciente_nome:pac,texto:txt}).eq('id',id); if(error)throw error; }
    else { const {error}=await _SB.from('contratos').insert({prof_id:AUTH.id,titulo:tit,paciente_nome:pac,texto:txt}); if(error)throw error; }
    closeModal(); toast('Contrato salvo'); carregarContratos();
  }catch(e){ toast('Não consegui salvar. Tenta de novo.',5000); }
}
function ceOpt(opts,val){ return '<option value="">Selecione</option>'+opts.map(function(o){return '<option '+(o===val?'selected':'')+'>'+o+'</option>';}).join(''); }
function ceFreqTgl(){ var s=$('#ce-freq'), w=$('#ce-freq-outra-wrap'); if(s&&w) w.style.display=(s.value==='Outra')?'':'none'; }
function formContratoEstrut(id){
  var c=id?CONTRATOS.find(function(x){return x.id===id;}):null;
  var d=(c&&c.dados&&c.dados.prof)||{};
  var MOD=['Online','Presencial','Híbrida'], FREQ=['Semanal','Quinzenal','Outra'], COB=['Por sessão','Mensal','Pacote','Outro'], PAG=['Pix','Transferência','Cartão','Outro'];
  var datal=(DB.pacientes||[]).slice().sort(function(a,b){return (a.nome||'').localeCompare(b.nome||'');}).map(function(pp){return '<option value="'+esc(pp.nome)+'">';}).join('');
  openModal(`<div class="modal wide"><div class="modal-head"><h3>${id?'Editar':'Novo'} contrato estruturado</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="row2">
        <div class="field"><label>Título</label><input id="ce-tit" value="${esc((c&&c.titulo)||'Contrato terapêutico')}"></div>
        <div class="field"><label>Paciente (referência)</label><input id="ce-pac" list="ce-pac-list" value="${esc((c&&c.paciente_nome)||'')}" placeholder="Nome do paciente" autocomplete="off"><datalist id="ce-pac-list">${datal}</datalist></div>
      </div>
      <div class="sec-title" style="margin-top:14px">Atendimento</div>
      <div class="row2">
        <div class="field"><label>Modalidade</label><select id="ce-mod">${ceOpt(MOD,d.modalidade)}</select></div>
        <div class="field"><label>Plataforma / local</label><input id="ce-plat" value="${esc(d.plataforma||'')}" placeholder="Ex.: Google Meet"></div>
      </div>
      <div class="row2">
        <div class="field"><label>Abordagem / orientação</label><input id="ce-abord" value="${esc(d.abordagem||'')}"></div>
        <div class="field"><label>Duração da sessão</label><input id="ce-dur" value="${esc(d.duracao||'')}" placeholder="Ex.: 50 min"></div>
      </div>
      <div class="row2">
        <div class="field"><label>Frequência</label><select id="ce-freq" onchange="ceFreqTgl()">${ceOpt(FREQ,d.frequencia)}</select></div>
        <div class="field" id="ce-freq-outra-wrap" style="display:${d.frequencia==='Outra'?'':'none'}"><label>Qual frequência?</label><input id="ce-freq-outra" value="${esc(d.frequencia_outra||'')}"></div>
      </div>
      <div class="field"><label>Dia e horário habitual</label><input id="ce-dh" value="${esc(d.dia_horario||'')}" placeholder="Ex.: terças, 15h"></div>
      <div class="sec-title">Honorários e pagamento</div>
      <div class="row2">
        <div class="field"><label>Valor por sessão (R$)</label><input id="ce-valor" value="${esc(d.valor||'')}" placeholder="Ex.: 150"></div>
        <div class="field"><label>Forma de cobrança</label><select id="ce-cob">${ceOpt(COB,d.forma_cobranca)}</select></div>
      </div>
      <div class="row2">
        <div class="field"><label>Forma de pagamento</label><select id="ce-pag">${ceOpt(PAG,d.forma_pagamento)}</select></div>
        <div class="field"><label>Data / condição de pagamento</label><input id="ce-cond" value="${esc(d.cond_pagamento||'')}" placeholder="Ex.: até o dia 5"></div>
      </div>
      <div class="sec-title">Cancelamentos</div>
      <div class="row2">
        <div class="field"><label>Antecedência (horas)</label><input id="ce-canch" value="${esc(d.cancel_horas||'')}" placeholder="Ex.: 24"></div>
        <div class="field"><label>Regra acordada (opcional)</label><input id="ce-cancr" value="${esc(d.cancel_regra||'')}"></div>
      </div>
      <p style="font-size:14px;color:var(--txs);background:var(--cin);border-radius:10px;padding:10px 12px;margin-top:6px">As cláusulas de sigilo, atendimento online, limites e encerramento já vêm no contrato como texto padrão. O <b>paciente preenche a identificação dele</b> e marca os aceites na página do link.</p>
    </div>
    <div class="modal-foot">${id?`<button class="btn danger ghost" style="margin-right:auto" onclick="delContrato('${id}')">Excluir</button>`:''}<button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn" onclick="runBusy(this,'Salvando…',()=>salvarContratoEstrut('${id||''}'))">Salvar</button></div>
  </div>`);
}
function gerarTextoContrato(tit,pr,pacNome){
  var L=[]; L.push((tit||'Contrato terapêutico').toUpperCase()); L.push('');
  L.push('INFORMAÇÕES DO ATENDIMENTO');
  L.push('Profissional: '+(pr.nome||'')+(pr.reg?' · '+pr.reg:''));
  if(pacNome) L.push('Paciente: '+pacNome);
  if(pr.modalidade) L.push('Modalidade: '+pr.modalidade);
  if(pr.plataforma) L.push('Plataforma / local: '+pr.plataforma);
  if(pr.abordagem) L.push('Abordagem: '+pr.abordagem);
  if(pr.duracao) L.push('Duração da sessão: '+pr.duracao);
  var fq=pr.frequencia||''; if(fq==='Outra'&&pr.frequencia_outra) fq='Outra: '+pr.frequencia_outra; if(fq) L.push('Frequência: '+fq);
  if(pr.dia_horario) L.push('Dia e horário: '+pr.dia_horario);
  L.push(''); L.push('HONORÁRIOS E PAGAMENTO');
  if(pr.valor) L.push('Valor por sessão: R$ '+pr.valor);
  if(pr.forma_cobranca) L.push('Forma de cobrança: '+pr.forma_cobranca);
  if(pr.forma_pagamento) L.push('Forma de pagamento: '+pr.forma_pagamento);
  if(pr.cond_pagamento) L.push('Data / condição: '+pr.cond_pagamento);
  L.push(''); L.push('CANCELAMENTOS E REMARCAÇÕES');
  L.push('Antecedência de '+(pr.cancel_horas||'-')+' horas.'+(pr.cancel_regra?(' '+pr.cancel_regra):''));
  L.push(''); L.push('As cláusulas de sigilo, atendimento online, limites e encerramento, e a identificação do paciente, constam na página de aceite (link).');
  return L.join('\n');
}
async function salvarContratoEstrut(id){
  var g=function(i){ var e=$('#'+i); return (e&&e.value||'').trim(); };
  var prof={ nome:(AUTH&&AUTH.nome)||'', reg:(AUTH&&AUTH.reg)||'', modalidade:g('ce-mod'), plataforma:g('ce-plat'), abordagem:g('ce-abord'), duracao:g('ce-dur'), frequencia:g('ce-freq'), frequencia_outra:g('ce-freq-outra'), dia_horario:g('ce-dh'), valor:g('ce-valor'), forma_cobranca:g('ce-cob'), forma_pagamento:g('ce-pag'), cond_pagamento:g('ce-cond'), cancel_horas:g('ce-canch'), cancel_regra:g('ce-cancr') };
  var tit=g('ce-tit')||'Contrato terapêutico'; var pacNome=g('ce-pac');
  if(!prof.modalidade){ toast('Escolha a modalidade',1); return; }
  if(!_SB||!AUTH){ toast('Sem conexão',1); return; }
  var old=id?CONTRATOS.find(function(x){return x.id===id;}):null;
  var dados={ tipo:'estruturado', prof:prof, pac:(old&&old.dados&&old.dados.pac)||{}, aceites:(old&&old.dados&&old.dados.aceites)||{} };
  var texto=gerarTextoContrato(tit,prof,pacNome);
  try{
    if(id){ var u=await _SB.from('contratos').update({titulo:tit,paciente_nome:pacNome,texto:texto,dados:dados}).eq('id',id); if(u.error)throw u.error; }
    else { var ins=await _SB.from('contratos').insert({prof_id:AUTH.id,titulo:tit,paciente_nome:pacNome,texto:texto,dados:dados}); if(ins.error)throw ins.error; }
    closeModal(); toast('Contrato salvo'); carregarContratos();
  }catch(e){ var m=(e&&e.message)||''; toast(/dados/.test(m)?'Rode o contrato-estruturado-setup.sql no Supabase primeiro.':'Erro ao salvar: '+m,5000); }
}
async function importarContratoPaciente(id){
  var c=CONTRATOS.find(function(x){return x.id===id;}); if(!c)return;
  var pac=(c.dados&&c.dados.pac)||{};
  var nome=((pac.nome||c.aceite_nome||c.paciente_nome||'')+'').trim();
  if(!nome){ toast('Sem dados do paciente pra importar.',3000); return; }
  if(!confirm('Importar os dados de "'+nome+'" pro cadastro do paciente e registrar no prontuário?')) return;
  var norm=function(s){return (s||'').trim().toLowerCase();};
  var cpfd=function(s){return (s||'').replace(/\D/g,'');};
  var p=DB.pacientes.find(function(x){ return norm(x.nome)===norm(nome) || (pac.cpf&&x.cpf&&cpfd(x.cpf)===cpfd(pac.cpf)); });
  var from={ nome:nome, nascimento:pac.nascimento||'', telefone:pac.telefone||'', email:pac.email||'', cpf:pac.cpf||'', endereco:pac.cidade||'', emergNome:pac.emerg_nome||'', emergTel:pac.emerg_telefone||'', emergParen:pac.emerg_relacao||'' };
  if(p){
    ['nascimento','telefone','email','cpf','endereco','emergNome','emergTel','emergParen'].forEach(function(k){ if(!p[k] && from[k]) p[k]=from[k]; });
    if(pac.profissao){ var o='Profissão: '+pac.profissao; p.obs=(p.obs?p.obs+'\n':'')+o; }
  } else {
    p={ id:uid(), nome:nome, nascimento:from.nascimento, telefone:from.telefone, email:from.email, cpf:from.cpf, endereco:from.endereco, emergNome:from.emergNome, emergTel:from.emergTel, emergParen:from.emergParen, obs:(pac.profissao?('Profissão: '+pac.profissao):''), tags:['contrato'], status:'ativo', criadoEm:now() };
    DB.pacientes.push(p);
  }
  var docNum=(c.id||'').replace(/-/g,'').slice(0,8).toUpperCase();
  var pr=(c.dados&&c.dados.prof)||{};
  var resumo=[pr.modalidade?('Modalidade: '+pr.modalidade):'', pr.valor?('Valor por sessão: R$ '+pr.valor):'', pr.frequencia?('Frequência: '+pr.frequencia):''].filter(Boolean).join(' · ');
  var texto='Contrato terapêutico "'+(c.titulo||'')+'" aceito eletronicamente por '+(c.aceite_nome||nome)+' em '+fmtDT(c.aceite_em)+'. Documento nº '+docNum+'.'+(resumo?('\n'+resumo):'');
  DB.prontuarios.push({ id:uid(), pacienteId:p.id, data:todayISO(), tipo:'Contrato', texto:texto, agendamentoId:null, profId:(AUTH&&AUTH.id)||null, profNome:(AUTH&&AUTH.nome)||'', criadoEm:now() });
  try{ save(); }catch(e){}
  try{ if(_SB){ var nd=Object.assign({},c.dados||{},{importado:true}); await _SB.from('contratos').update({dados:nd}).eq('id',id); c.dados=nd; } }catch(e){}
  toast('Dados importados pro paciente e prontuário'); renderContratos();
}
var CONTR_CL={
  sigilo:'As informações compartilhadas durante o processo são protegidas pelo sigilo profissional, observados os limites previstos na legislação e nas normas profissionais aplicáveis. O profissional compromete-se a preservar a confidencialidade das informações obtidas e a utilizar somente os dados necessários para a prestação do serviço. O(a) paciente poderá solicitar acesso ao seu prontuário, observadas as normas aplicáveis.',
  online:'Quando o atendimento ocorrer por meio digital, o(a) paciente declara estar ciente de que é recomendável buscar um ambiente que ofereça privacidade, segurança e condições adequadas para a realização da sessão. O profissional compromete-se a adotar medidas compatíveis com a proteção do sigilo no ambiente em que realiza os atendimentos.',
  limites:'A psicoterapia é um processo construído conjuntamente entre profissional e paciente. Não existe garantia de resultados específicos ou de determinado número de sessões. O processo poderá envolver diferentes estratégias e intervenções compatíveis com a abordagem e as necessidades identificadas. A psicoterapia não substitui atendimento médico ou outros cuidados de saúde quando necessários; quando pertinente, poderão ser realizados encaminhamentos, respeitando o sigilo e os acordos estabelecidos.',
  encerramento:'O processo poderá ser encerrado por decisão do(a) paciente, por avaliação do profissional ou por decisão conjunta. Sempre que possível, recomenda-se que o encerramento seja conversado previamente em sessão, permitindo a elaboração do término, a avaliação do processo e, quando necessário, encaminhamentos.',
  consent:'Declaro que li e compreendi as informações apresentadas neste contrato terapêutico, tive oportunidade de esclarecer dúvidas e concordo com as condições estabelecidas para a prestação do serviço.'
};
function _cdt(d){ try{ return new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}); }catch(e){ return d||''; } }
function _cdata(d){ if(!d)return''; var pp=(''+d).split('-'); return pp.length===3?(pp[2]+'/'+pp[1]+'/'+pp[0]):d; }
function imprimirContrato(id){
  var c=CONTRATOS.find(function(x){return x.id===id;}); if(!c)return;
  var d=c.dados||{}, pr=d.prof||{}, pac=d.pac||{}, ac=d.aceites||{}, estrut=d.tipo==='estruturado';
  var docNum=(c.id||'').replace(/-/g,'').slice(0,8).toUpperCase();
  var aceito=c.status==='aceito';
  var rw=function(l,v){ v=(v==null?'':(''+v)).trim(); return v?('<div class="rw"><span class="l">'+esc(l)+'</span><span class="v">'+esc(v)+'</span></div>'):''; };
  var body='';
  if(estrut){
    var fq=pr.frequencia||''; if(fq==='Outra'&&pr.frequencia_outra) fq='Outra: '+pr.frequencia_outra;
    body+='<div class="sec"><h2>Informações do atendimento</h2>'+rw('Profissional',(pr.nome||(AUTH&&AUTH.nome)||'')+((pr.reg||(AUTH&&AUTH.reg))?' · '+(pr.reg||AUTH.reg):''))
      +rw('Modalidade',pr.modalidade)+rw('Plataforma / local',pr.plataforma)+rw('Abordagem',pr.abordagem)+rw('Duração da sessão',pr.duracao)+rw('Frequência',fq)+rw('Dia e horário',pr.dia_horario)+'</div>';
    body+='<div class="sec"><h2>Honorários e pagamento</h2>'+rw('Valor por sessão',pr.valor?('R$ '+pr.valor):'')+rw('Forma de cobrança',pr.forma_cobranca)+rw('Forma de pagamento',pr.forma_pagamento)+rw('Data / condição',pr.cond_pagamento)+'</div>';
    body+='<div class="sec"><h2>Cancelamentos e remarcações</h2><p>Antecedência de <b>'+esc(pr.cancel_horas||'-')+' horas</b>. Dentro do prazo, remarcação conforme disponibilidade do profissional. Fora do prazo, poderá haver cobrança, ressalvadas situações excepcionais.</p>'+rw('Regra acordada',pr.cancel_regra)+'</div>';
    body+='<div class="sec"><h2>Identificação do(a) paciente</h2>'+rw('Nome completo',pac.nome)+rw('Nome social',pac.nome_social)+rw('Data de nascimento',_cdata(pac.nascimento))+rw('CPF',pac.cpf)+rw('E-mail',pac.email)+rw('Telefone / WhatsApp',pac.telefone)+rw('Cidade / Estado',pac.cidade)+rw('Profissão',pac.profissao)+rw('Contato de emergência',[pac.emerg_nome,pac.emerg_relacao,pac.emerg_telefone].filter(Boolean).join(' · '))+'</div>';
    var cl=function(t,x,ok){ return '<div class="sec"><h2>'+t+'</h2><p>'+x+'</p>'+(ok!=null?('<p class="ack">'+(ok?'[X]':'[ ]')+' Ciente.</p>'):'')+'</div>'; };
    body+=cl('Sigilo e confidencialidade',CONTR_CL.sigilo,!!ac.sigilo);
    body+=cl('Atendimento online',CONTR_CL.online,!!ac.online);
    body+=cl('Limites e natureza da psicoterapia',CONTR_CL.limites,!!ac.limites);
    body+=cl('Encerramento do processo',CONTR_CL.encerramento,null);
    body+='<div class="sec"><h2>Consentimento</h2><p>'+CONTR_CL.consent+'</p></div>';
  } else {
    body='<div class="sec"><h2>Contrato</h2><pre style="white-space:pre-wrap;font-family:inherit;margin:0">'+esc(c.texto||'')+'</pre></div>';
  }
  var stamp=aceito?('Aceito eletronicamente por <b>'+esc(c.aceite_nome||'')+'</b> em '+_cdt(c.aceite_em)+'.'):'Aguardando aceite do paciente.';
  var html='<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><title>Contrato - '+esc(c.titulo||'')+'</title><style>'
    +'@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font-family:Georgia,serif;color:#1B2A1C;line-height:1.55;font-size:12pt;margin:0}'
    +'h1{font-size:19pt;margin:0 0 2mm}.meta{color:#5D7060;font-size:10pt;margin-bottom:4mm}'
    +'.sec{border-top:1px solid #E2ECE3;padding-top:4mm;margin-top:5mm;page-break-inside:avoid}'
    +'.sec h2{font-size:11pt;text-transform:uppercase;letter-spacing:.04em;color:#2E7D32;margin:0 0 3mm}'
    +'.sec p{margin:0 0 2mm;font-size:11pt}.rw{display:flex;gap:4mm;font-size:11pt;padding:.6mm 0}.rw .l{color:#5D7060;flex:0 0 42mm}.rw .v{font-weight:bold}'
    +'.ack{font-weight:bold;color:#2E7D32}.stamp{margin-top:6mm;border:1px solid #BFE3C4;background:#F0F7F1;border-radius:3mm;padding:4mm;font-size:10.5pt}'
    +'.foot{margin-top:6mm;color:#9E9E9E;font-size:9pt;border-top:1px dashed #E2ECE3;padding-top:3mm}'
    +'</style></head><body>'
    +'<h1>'+esc(c.titulo||'Contrato terapêutico')+'</h1>'
    +'<div class="meta">dichava.app · Documento nº '+docNum+' · gerado em '+_cdt(c.criado_em)+(c.paciente_nome?(' · '+esc(c.paciente_nome)):'')+'</div>'
    +body
    +'<div class="stamp">'+stamp+'</div>'
    +'<div class="foot">Documento gerado por dichava.app · aceite eletrônico. Cópia emitida em '+_cdt(new Date().toISOString())+'.</div>'
    +'</body></html>';
  var w=window.open('','_blank'); if(!w){ toast('Permita pop-ups pra abrir a cópia.',5000); return; }
  w.document.write(html); w.document.close(); try{w.focus();}catch(e){} setTimeout(function(){ try{w.print();}catch(e){} },500);
}
function copiarLinkContrato(id){ const url='https://dichava.app/contrato/?id='+id; try{navigator.clipboard.writeText(url);toast('Link copiado. Envie ao paciente');}catch(e){toast(url);} }
function verContrato(id){
  const c=CONTRATOS.find(x=>x.id===id); if(!c)return;
  const aceito=c.status==='aceito';
  const docNum=(c.id||'').replace(/-/g,'').slice(0,8).toUpperCase();
  openModal(`<div class="modal wide"><div class="modal-head"><h3>${esc(c.titulo)}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="font-size:15px;color:var(--txs);line-height:1.7;margin-bottom:12px">
        Profissional: <b style="color:var(--tx)">${esc((AUTH&&AUTH.nome)||'')}</b>${AUTH&&AUTH.reg?' · '+esc(AUTH.reg):''}<br>
        ${c.paciente_nome?('Paciente: <b style="color:var(--tx)">'+esc(c.paciente_nome)+'</b><br>'):''}
        Documento nº ${docNum} · criado em ${fmtDT(c.criado_em)}<br>
        <span style="font-weight:700;color:${aceito?'var(--ve)':'var(--am,#EA8B0C)'}">${aceito?('Aceito por '+esc(c.aceite_nome)+' em '+fmtDT(c.aceite_em)):'Aguardando aceite do paciente'}</span>
      </div>
      <div style="white-space:pre-wrap;font-size:15.5px;line-height:1.7;border:1px solid var(--line);border-radius:12px;padding:16px;max-height:50vh;overflow:auto">${esc(c.texto)}</div>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="copiarLinkContrato('${c.id}')"><i data-ic="link-simple"></i>Copiar link</button><button class="btn" onclick="imprimirContrato('${c.id}')"><i data-ic="file-pdf"></i>Cópia do contrato (PDF)</button></div>
  </div>`);
}
async function delContrato(id){
  if(!confirm('Excluir este contrato?'))return;
  if(!_SB)return;
  try{ const {error}=await _SB.from('contratos').delete().eq('id',id); if(error)throw error; closeModal(); toast('Contrato excluído'); carregarContratos(); }catch(e){ toast('Erro ao excluir',3000); }
}

/* -- Financeiro manual -- */
function formFinanceiro(tipo){
  const cats = tipo==='entrada'?['Consulta','Avaliação','Pacote','Convênio','Outros']:['Aluguel','Materiais','Impostos','Marketing','Sistema','Contador','Outros'];
  const opts=DB.pacientes.sort((x,y)=>x.nome.localeCompare(y.nome)).map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('');
  openModal(`<div class="modal"><div class="modal-head"><h3>Nova ${tipo==='entrada'?'entrada':'saída'}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="row2">
        <div class="field"><label>Valor (R$) *</label><input id="f-valor" type="number" step="0.01" placeholder="0,00"></div>
        <div class="field"><label>Data</label><input id="f-data" type="date" value="${todayISO()}"></div>
      </div>
      <div class="field"><label>Categoria</label><select id="f-cat">${cats.map(c=>`<option>${c}</option>`).join('')}</select></div>
      <div class="field"><label>Descrição</label><input id="f-desc" placeholder="Descrição do lançamento"></div>
      <div class="row2">
        <div class="field"><label>Forma de pagamento</label><select id="f-forma">${Object.entries(PAG).filter(([k])=>k).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div>
        ${tipo==='entrada'?`<div class="field"><label>Paciente (opcional)</label><select id="f-pac"><option value="">-</option>${opts}</select></div>`:''}
      </div>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button>
      <button class="btn" onclick="saveFinanceiro('${tipo}')">Lançar</button></div>
  </div>`);
  setTimeout(()=>$('#f-valor')?.focus(),50);
}
function saveFinanceiro(tipo){
  const valor=+$('#f-valor').value;
  if(!valor||valor<=0){ toast('Informe um valor válido',1); return; }
  const cat=$('#f-cat').value;
  DB.financeiro.push({id:uid(),tipo,categoria:cat,descricao:$('#f-desc').value.trim()||cat,valor,
    data:$('#f-data').value,formaPagamento:$('#f-forma').value,pacienteId:tipo==='entrada'?($('#f-pac')?.value||null):null,
    agendamentoId:null,profId:(AUTH&&AUTH.id)||null,profNome:(AUTH&&AUTH.nome)||'',criadoEm:now()});
  // ajusta o mês exibido para o lançamento
  caixaMes=$('#f-data').value.slice(0,7);
  save(); closeModal(); toast('Lançamento registrado'); render();
}
function delFinanceiro(id){
  const f=DB.financeiro.find(x=>x.id===id);
  if(f&&f.agendamentoId){
    if(!confirm('Esta entrada veio de um agendamento pago. Ao excluir, o agendamento fica marcado como NÃO pago (pra não recriar a entrada). Continuar?')) return;
    const ag=DB.agendamentos.find(a=>a.id===f.agendamentoId); if(ag)ag.pago=false;
  } else if(!confirm('Excluir este lançamento?')) return;
  DB.financeiro=DB.financeiro.filter(x=>x.id!==id); save(); toast('Lançamento excluído'); render();
}

/* =============== EXPORT/IMPORT/RESET =============== */
function exportar(){
  const blob=new Blob([JSON.stringify(DB,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='dichava-clinica-'+todayISO()+'.json'; a.click(); URL.revokeObjectURL(a.href);
  toast('Backup exportado');
}
function importar(file){
  if(!file) return;
  const r=new FileReader();
  r.onload=()=>{ try{ const d=JSON.parse(r.result); if(!d.pacientes) throw 0; DB=d; save(); syncHeader(); toast('Dados importados'); render(); }catch(e){ toast('Arquivo inválido',1); } };
  r.readAsText(file);
}
/* ===== IMPORTAR PACIENTES DE PLANILHA (CSV) ===== */
// parser de CSV: lida com aspas, vírgula OU ponto e vírgula (auto), \r\n
function parseCSV(text){
  text=String(text||'').replace(/^﻿/,'');
  const nl=text.indexOf('\n'); const first=nl>=0?text.slice(0,nl):text;
  const delim=(first.split(';').length>first.split(',').length)?';':',';
  const rows=[]; let row=[],field='',i=0,inQ=false;
  while(i<text.length){ const c=text[i];
    if(inQ){ if(c==='"'){ if(text[i+1]==='"'){field+='"';i+=2;continue;} inQ=false;i++;continue;} field+=c;i++;continue; }
    if(c==='"'){inQ=true;i++;continue;}
    if(c===delim){row.push(field);field='';i++;continue;}
    if(c==='\r'){i++;continue;}
    if(c==='\n'){row.push(field);rows.push(row);row=[];field='';i++;continue;}
    field+=c;i++;
  }
  if(field.length||row.length){row.push(field);rows.push(row);}
  return rows.filter(r=>r.some(c=>String(c).trim()!==''));
}
function _normH(h){return String(h||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
function _mapPacCol(h){ const n=_normH(h); const inc=(...ks)=>ks.some(k=>n.includes(k));
  // emergência primeiro (senão "telefone de emergência" cai em telefone)
  if(inc('contato de emergencia','emergencia nome','nome emergencia','contato emergencia')) return 'emergNome';
  if(inc('telefone de emergencia','emergencia telefone','tel emergencia','fone emergencia','celular emergencia')) return 'emergTel';
  if(inc('parentesco','vinculo','grau de')) return 'emergParen';
  if(inc('nome completo','nome do paciente','paciente','nome')) return 'nome';
  if(inc('data de nascimento','data nascimento','nascimento','aniversario','dt nasc','nasc')) return 'nascimento';
  if(inc('whatsapp','celular','telefone','fone','contato','tel')) return 'telefone';
  if(inc('e mail','email')) return 'email';
  if(inc('cpf','documento')) return 'cpf';
  if(inc('endereco','logradouro','rua')) return 'endereco';
  if(inc('tags','etiquetas','marcadores')) return 'tags';
  if(inc('observacoes','observacao','anotacoes','notas','historico','obs')) return 'obs';
  // extras (ex: grade de pacientes) — vão pra dentro das observações
  if(inc('frequencia','periodicidade')) return '_freq';
  if(inc('valor por sessao','valor sessao','valor')) return '_valor';
  if(inc('dia da semana','dia')) return '_dia';
  if(inc('horario','hora')) return '_hora';
  return null;
}
function _normData(v){ v=String(v||'').trim(); if(!v)return'';
  let m=v.match(/^(\d{4})-(\d{2})-(\d{2})/); if(m)return m[1]+'-'+m[2]+'-'+m[3];
  m=v.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if(m){let d=m[1].padStart(2,'0'),mo=m[2].padStart(2,'0'),y=m[3]; if(y.length===2)y=(+y>30?'19':'20')+y; return y+'-'+mo+'-'+d;}
  return '';
}
function baixarModeloPacientes(){
  const cols=['Nome completo','Data de nascimento (AAAA-MM-DD)','Telefone','E-mail','CPF','Endereço','Contato de emergência','Telefone de emergência','Parentesco','Tags (separadas por ;)','Observações'];
  const ex=['Ana Beatriz Souza','1994-03-12','(11) 98888-1010','ana@email.com','','Rua Exemplo, 100','Maria Souza','(11) 97777-0000','mãe','ativo; retorno','Acompanhamento semanal'];
  const csv=[cols,ex].map(r=>r.map(c=>/[",;\n]/.test(String(c))?'"'+String(c).replace(/"/g,'""')+'"':c).join(',')).join('\r\n');
  const blob=new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='modelo-pacientes-dichava.csv'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1200); toast('Modelo baixado');
}
let _impPacBuffer=[];
function importarPacientesCSV(file){
  if(!file)return;
  const rd=new FileReader();
  rd.onload=()=>{ try{
    const rows=parseCSV(String(rd.result||''));
    if(rows.length<2){toast('Planilha vazia ou só com cabeçalho.',3000);return;}
    const map=rows[0].map(_mapPacCol);
    if(!map.includes('nome')){toast('Não encontrei a coluna "Nome" na planilha. Baixe o modelo pra conferir os títulos.',5000);return;}
    const novos=[];
    for(let r=1;r<rows.length;r++){ const row=rows[r]; const o={};
      map.forEach((f,ci)=>{ if(f&&!o[f])o[f]=String(row[ci]||'').trim(); });
      if(!o.nome)continue;
      const extra=[];
      if(o._dia||o._hora) extra.push('Sessão: '+[o._dia,o._hora].filter(Boolean).join(' '));
      if(o._freq) extra.push('Frequência: '+o._freq);
      if(o._valor) extra.push('Valor: R$ '+o._valor);
      const obsFull=[o.obs,extra.join(' · ')].filter(Boolean).join(' · ');
      novos.push({ nome:o.nome, nascimento:_normData(o.nascimento), telefone:o.telefone||'', email:o.email||'', cpf:o.cpf||'', endereco:o.endereco||'',
        emergNome:o.emergNome||'', emergTel:o.emergTel||'', emergParen:o.emergParen||'', obs:obsFull,
        tags:(o.tags||'').split(/[;,]/).map(s=>s.trim()).filter(Boolean) });
    }
    const existe=p=>DB.pacientes.some(x=>(p.cpf&&x.cpf&&x.cpf.replace(/\D/g,'')===p.cpf.replace(/\D/g,''))||(String(x.nome||'').trim().toLowerCase()===p.nome.trim().toLowerCase()));
    const add=novos.filter(p=>!existe(p)); const ja=novos.length-add.length; _impPacBuffer=add;
    const amostra=add.slice(0,6).map(p=>`<tr><td style="padding:7px 8px">${esc(p.nome)}</td><td style="padding:7px 8px">${esc(p.telefone||'-')}</td><td style="padding:7px 8px">${esc(p.email||'-')}</td></tr>`).join('');
    openModal(`<div class="modal"><div class="modal-head"><h3>Importar pacientes</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
      <div class="modal-body">
        <div class="gate-info" style="margin-bottom:12px">Encontrei <b>${novos.length}</b> paciente(s) na planilha.<br><b>${add.length}</b> novos serão adicionados${ja?` · <b>${ja}</b> já existem (ignorados)`:''}.</div>
        ${add.length?`<div style="overflow:auto;max-height:260px;border:1px solid var(--line);border-radius:10px"><table style="width:100%;font-size:15px;border-collapse:collapse"><thead><tr style="text-align:left;color:var(--txm)"><th style="padding:7px 8px">Nome</th><th style="padding:7px 8px">Telefone</th><th style="padding:7px 8px">E-mail</th></tr></thead><tbody>${amostra}${add.length>6?`<tr><td colspan="3" style="padding:7px 8px;color:var(--txm)">…e mais ${add.length-6}</td></tr>`:''}</tbody></table></div>`:'<div class="card empty" style="padding:16px">Nada novo pra importar (todos já estão cadastrados).</div>'}
      </div>
      <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button>${add.length?`<button class="btn" onclick="confirmarImportPac()">Importar ${add.length} paciente(s)</button>`:''}</div></div>`);
  }catch(e){toast('Não consegui ler a planilha: '+((e&&e.message)||''),4000);} };
  rd.readAsText(file,'utf-8');
}
function confirmarImportPac(){
  if(!_impPacBuffer.length){closeModal();return;}
  _impPacBuffer.forEach(p=>DB.pacientes.push({id:uid(),...p,criadoEm:now()}));
  const n=_impPacBuffer.length; _impPacBuffer=[];
  save(); closeModal(); toast(''+n+' paciente(s) importado(s)'); render();
}
// Une pacientes com o MESMO nome, mantendo agenda/prontuários vinculados ao único.
function removerDuplicados(){
  const byName={}, keep=[], remap={};
  DB.pacientes.forEach(p=>{ const k=String(p.nome||'').trim().toLowerCase();
    if(!k){ keep.push(p); return; }
    if(byName[k]){ const orig=byName[k];
      ['nascimento','telefone','email','cpf','endereco','obs','emergNome','emergTel','emergParen'].forEach(f=>{ if(!orig[f]&&p[f])orig[f]=p[f]; });
      if(p.tags&&p.tags.length) orig.tags=[...new Set([...(orig.tags||[]),...p.tags])];
      remap[p.id]=orig.id;
    } else { byName[k]=p; keep.push(p); }
  });
  const n=DB.pacientes.length-keep.length;
  if(!n){ toast('Nenhum paciente duplicado encontrado'); return; }
  if(!confirm('Encontrei '+n+' paciente(s) duplicado(s) (mesmo nome). Unir e remover as cópias? Agenda e prontuários continuam vinculados ao paciente único.')) return;
  ['agendamentos','prontuarios','financeiro','documentos'].forEach(col=>{ (DB[col]||[]).forEach(x=>{ if(x.pacienteId&&remap[x.pacienteId])x.pacienteId=remap[x.pacienteId]; }); });
  DB.pacientes=keep; save(); toast(''+n+' duplicado(s) removido(s)'); render();
}
/* ===== IMPORTAR AGENDA / SESSÕES (CSV) ===== */
function _normHora(v){ v=String(v||'').trim(); const m=v.match(/^(\d{1,2}):?(\d{2})/); return m?(m[1].padStart(2,'0')+':'+m[2]):v; }
function _numBRL(v){ v=String(v||'').replace(/[^\d,.-]/g,''); if(v.indexOf(',')>-1)v=v.replace(/\./g,'').replace(',','.'); const n=parseFloat(v); return isNaN(n)?0:n; }
function _mapAgCol(h){ const n=_normH(h); const inc=(...ks)=>ks.some(k=>n.includes(k));
  if(inc('data')&&!inc('nascimento')) return 'data';
  if(inc('paciente','nome')) return 'paciente';
  if(inc('horario','hora')) return 'hora';
  if(inc('valor')) return 'valor';
  if(inc('tipo')) return 'tipo';
  if(inc('frequencia','periodicidade')) return 'freq';
  if(inc('observ','anota')) return 'obs';
  return null;
}
let _impAgBuffer=null;
function importarAgendaCSV(file){
  if(!file)return;
  const rd=new FileReader();
  rd.onload=()=>{ try{
    const rows=parseCSV(String(rd.result||'')); if(rows.length<2){toast('Planilha vazia ou só com cabeçalho.',3000);return;}
    const map=rows[0].map(_mapAgCol);
    if(!map.includes('data')||!map.includes('paciente')){ toast('A planilha de agenda precisa das colunas "Data" e "Paciente". Se é a grade (sem datas), use "Importar planilha de pacientes".',6000); return; }
    const idx={}; DB.pacientes.forEach(p=>{ idx[String(p.nome||'').trim().toLowerCase()]=p; });
    const novosPac=[]; const ags=[]; const hoje=todayISO();
    for(let r=1;r<rows.length;r++){ const row=rows[r]; const o={};
      map.forEach((f,ci)=>{ if(f&&o[f]===undefined)o[f]=String(row[ci]||'').trim(); });
      const nome=(o.paciente||'').trim(); const data=_normData(o.data); if(!nome||!data)continue;
      const key=nome.toLowerCase(); let pac=idx[key];
      if(!pac){ pac={id:uid(),nome,tags:['ativo'],obs:(o.freq?('Frequência: '+o.freq):''),criadoEm:now()}; idx[key]=pac; novosPac.push(pac); }
      ags.push({ pacienteId:pac.id, _nome:nome, data, hora:_normHora(o.hora), duracao:50, tipo:o.tipo||'Consulta', status:(data<hoje?'atendido':'agendado'), valor:_numBRL(o.valor), formaPagamento:'', pago:false, obs:o.obs||'' });
    }
    const existeAg=a=>DB.agendamentos.some(x=>x.pacienteId===a.pacienteId&&x.data===a.data&&String(x.hora||'')===String(a.hora||''));
    const agNovos=ags.filter(a=>!existeAg(a));
    _impAgBuffer={pacientes:novosPac, ags:agNovos};
    const jaAg=ags.length-agNovos.length;
    const amostra=agNovos.slice(0,7).map(a=>`<tr><td style="padding:6px 8px">${esc(fmtDate(a.data))}</td><td style="padding:6px 8px">${esc(a.hora)}</td><td style="padding:6px 8px">${esc(a._nome)}</td><td style="padding:6px 8px">${a.valor?brl(a.valor):'-'}</td></tr>`).join('');
    openModal(`<div class="modal"><div class="modal-head"><h3>Importar agenda</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
      <div class="modal-body">
        <div class="gate-info" style="margin-bottom:12px">Encontrei <b>${ags.length}</b> sessão(ões).<br><b>${agNovos.length}</b> novas serão adicionadas${jaAg?` · <b>${jaAg}</b> já existem (ignoradas)`:''}.${novosPac.length?`<br><b>${novosPac.length}</b> novos pacientes serão criados automaticamente.`:''}</div>
        ${agNovos.length?`<div style="overflow:auto;max-height:280px;border:1px solid var(--line);border-radius:10px"><table style="width:100%;font-size:15px;border-collapse:collapse"><thead><tr style="text-align:left;color:var(--txm)"><th style="padding:6px 8px">Data</th><th style="padding:6px 8px">Hora</th><th style="padding:6px 8px">Paciente</th><th style="padding:6px 8px">Valor</th></tr></thead><tbody>${amostra}${agNovos.length>7?`<tr><td colspan="4" style="padding:6px 8px;color:var(--txm)">…e mais ${agNovos.length-7}</td></tr>`:''}</tbody></table></div>`:'<div class="card empty" style="padding:16px">Nada novo pra importar.</div>'}
        <div style="font-size:14px;color:var(--txm);margin-top:10px">Sessões passadas entram como <b>atendidas</b>; as futuras, como <b>agendadas</b>. Você pode ajustar depois.</div>
      </div>
      <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button>${agNovos.length?`<button class="btn" onclick="confirmarImportAgenda()">Importar ${agNovos.length} sessão(ões)</button>`:''}</div></div>`);
  }catch(e){toast('Não consegui ler a planilha: '+((e&&e.message)||''),4000);} };
  rd.readAsText(file,'utf-8');
}
function confirmarImportAgenda(){
  if(!_impAgBuffer){closeModal();return;}
  _impAgBuffer.pacientes.forEach(p=>DB.pacientes.push(p));
  _impAgBuffer.ags.forEach(a=>{ const{_nome,...rest}=a; DB.agendamentos.push({id:uid(),...rest,criadoEm:now()}); });
  const np=_impAgBuffer.pacientes.length, na=_impAgBuffer.ags.length; _impAgBuffer=null;
  save(); closeModal(); toast(''+na+' sessão(ões)'+(np?' e '+np+' paciente(s)':'')+' importados'); render();
}
/* ===== IMPORTAR PRONTUÁRIOS / EVOLUÇÕES (CSV) ===== */
function _lev(a,b){ a=a||'';b=b||''; const m=a.length,n=b.length; if(!m)return n; if(!n)return m;
  let prev=Array.from({length:n+1},(_, j)=>j), cur=new Array(n+1);
  for(let i=1;i<=m;i++){ cur[0]=i;
    for(let j=1;j<=n;j++){ const c=a[i-1]===b[j-1]?0:1; cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+c); }
    [prev,cur]=[cur,prev];
  } return prev[n];
}
function _sim(a,b){ const L=Math.max(a.length,b.length,1); return 1-_lev(a,b)/L; }
// Pontua o quão bem o nome da planilha (q) casa com o nome do paciente cadastrado (p).
function _scorePac(q,p){ q=_normH(q); p=_normH(p); if(!q||!p)return 0; if(q===p)return 1;
  const qt=q.split(' ').filter(Boolean), pt=p.split(' ').filter(Boolean);
  const tokM=t=> pt.some(x=> x===t || x.startsWith(t) || t.startsWith(x) || _sim(t,x)>=0.82 );
  if(qt.length&&qt.every(tokM)){ const shared=qt.filter(tokM).length; return 0.86+Math.min(0.1,shared*0.03); }
  return _sim(q,p)*0.8;
}
function _mapProntCol(h){ const n=_normH(h); const inc=(...ks)=>ks.some(k=>n.includes(k));
  if(inc('paciente')) return 'paciente';
  if(inc('n sessao','no sessao','numero da sessao','numero sessao','n da sessao')||n==='sessao'||n==='sessoes') return 'sessao';
  if(inc('data')&&!inc('nascimento')) return 'data';
  if(inc('titulo','assunto')) return 'titulo';
  if(inc('humor inicio','humor inicial')) return 'humorIni';
  if(inc('humor final','humor fim')) return 'humorFim';
  if(inc('queixa')) return 'queixa';
  if(inc('objetivo')) return 'objetivos';
  if(inc('intervenc')) return 'intervencoes';
  if(inc('ponto de atenc','pontos de atenc','atencao')) return 'pontos';
  if(inc('plano')) return 'plano';
  if(inc('encaminha')) return 'encaminhamentos';
  if(inc('recurso')) return 'recursos';
  if(inc('registro','evolucao','relato','descricao','anotac','historico')) return 'registro';
  return null;
}
let _impProntState=null;
function importarProntuariosCSV(file){
  if(!file)return;
  const rd=new FileReader();
  rd.onload=()=>{ try{
    const rows=parseCSV(String(rd.result||'')); if(rows.length<2){toast('Planilha vazia ou só com cabeçalho.',3000);return;}
    const map=rows[0].map(_mapProntCol);
    if(!map.includes('paciente')){ toast('A planilha precisa da coluna "Paciente".',5000); return; }
    // Monta os registros e agrupa por nome (bruto) da planilha.
    const recs=[]; const grupos={};
    for(let r=1;r<rows.length;r++){ const row=rows[r]; const o={};
      map.forEach((f,ci)=>{ if(f&&o[f]===undefined)o[f]=String(row[ci]||'').trim(); });
      const nome=(o.paciente||'').trim(); if(!nome)continue;
      const humor=[o.humorIni&&('Humor inicial: '+o.humorIni), o.humorFim&&('Humor final: '+o.humorFim)].filter(Boolean).join(' · ');
      const tit=(o.titulo||'').trim(); const titOk=tit&&!/^s(essao|\.)?\s*\d+$/i.test(_normH(tit).replace(/\s+/g,''))&&_normH(tit)!=='sessao';
      const texto=[titOk?tit:'', o.registro||'', humor].filter(Boolean).join('\n\n');
      const pontos=[o.pontos, o.encaminhamentos&&('Encaminhamentos: '+o.encaminhamentos)].filter(Boolean).join('\n');
      const rec={ _nome:nome, data:_normData(o.data)||todayISO(), sessao:(o.sessao||'').replace(/\D/g,''), tipo:'evolucao',
        queixa:o.queixa||'', objetivos:o.objetivos||'', intervencoes:o.intervencoes||'', recursos:o.recursos||'',
        pontos, plano:o.plano||'', texto };
      if(!(rec.queixa||rec.objetivos||rec.intervencoes||rec.pontos||rec.plano||rec.texto||rec.recursos)) continue;
      recs.push(rec);
      const k=_normH(nome); (grupos[k]=grupos[k]||{raw:nome,recs:[]}).recs.push(rec);
    }
    if(!recs.length){ toast('Nenhum registro clínico encontrado na planilha.',4000); return; }
    // Resolve cada nome distinto -> melhor paciente cadastrado (palpite), com opções ordenadas.
    const nomes=Object.keys(grupos).map(k=>{ const g=grupos[k];
      const cand=DB.pacientes.map(p=>({id:p.id,nome:p.nome,score:_scorePac(g.raw,p.nome)})).sort((a,b)=>b.score-a.score);
      const best=cand[0];
      // Ambíguo se o 2º candidato empata quase igual (ex.: dois "Alessandra").
      const ambiguo=cand[1]&&best&&(best.score-cand[1].score)<0.04&&best.score>=0.72;
      const guess=(best&&best.score>=0.72&&!ambiguo)?best.id:'__novo__';
      return { key:k, raw:g.raw, count:g.recs.length, guess, ambiguo:!!ambiguo, cand };
    }).sort((a,b)=>b.count-a.count);
    _impProntState={grupos, nomes, recs, sel:{}};
    nomes.forEach(nm=>_impProntState.sel[nm.key]=nm.guess);
    _renderImportProntModal();
  }catch(e){toast('Não consegui ler a planilha: '+((e&&e.message)||''),4000);} };
  rd.readAsText(file,'utf-8');
}
function _renderImportProntModal(){
  const st=_impProntState; if(!st)return;
  const optsFor=nm=>{ const opts=nm.cand.filter(c=>c.score>=0.4).slice(0,8);
    return `<option value="__novo__" ${st.sel[nm.key]==='__novo__'?'selected':''}>Criar novo paciente</option>`+
      opts.map(c=>`<option value="${c.id}" ${st.sel[nm.key]===c.id?'selected':''}>${esc(c.nome)}${c.score>=0.999?' (exato)':' ('+Math.round(c.score*100)+'%)'}</option>`).join('')+
      DB.pacientes.filter(p=>!opts.some(c=>c.id===p.id)).sort((a,b)=>String(a.nome).localeCompare(String(b.nome))).map(p=>`<option value="${p.id}" ${st.sel[nm.key]===p.id?'selected':''}>${esc(p.nome)}</option>`).join('');
  };
  const nMatch=st.nomes.filter(nm=>st.sel[nm.key]!=='__novo__').length;
  const nNovo=st.nomes.length-nMatch;
  const linhas=st.nomes.map(nm=>{ const novo=st.sel[nm.key]==='__novo__';
    return `<tr style="border-top:1px solid var(--line)">
      <td style="padding:8px;white-space:nowrap"><b>${esc(nm.raw)}</b><br><span style="font-size:13px;color:var(--txm)">${nm.count} registro(s)</span></td>
      <td style="padding:8px">${nm.ambiguo?'<span title="Vários pacientes parecidos, confira" style="color:#E7A400"><i data-ic="warning"></i></span>':''}<select onchange="_impProntPick('${nm.key}',this.value)" style="width:100%;padding:7px 8px;border:1px solid ${novo?'#2FA35F':'var(--line)'};border-radius:8px;background:var(--bg);color:var(--tx);font-size:15px">${optsFor(nm)}</select></td>
    </tr>`;
  }).join('');
  openModal(`<div class="modal wide"><div class="modal-head"><h3>Importar prontuários</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div class="gate-info" style="margin-bottom:12px"><b>${st.recs.length}</b> registro(s) clínico(s) em <b>${st.nomes.length}</b> nome(s).<br>
        <b>${nMatch}</b> vinculado(s) a pacientes já cadastrados${nNovo?` · <b>${nNovo}</b> criarão paciente novo`:''}.<br>
        <span style="font-size:14px">Como os nomes vêm de jeitos diferentes na planilha, <b>confira a coluna da direita</b> antes de importar. Deixe em “Criar novo paciente” só quem ainda não existe.</span></div>
      <div style="overflow:auto;max-height:52vh;border:1px solid var(--line);border-radius:10px"><table style="width:100%;font-size:15px;border-collapse:collapse">
        <thead><tr style="text-align:left;color:var(--txm);position:sticky;top:0;background:var(--card)"><th style="padding:8px">Nome na planilha</th><th style="padding:8px">Vincular ao paciente</th></tr></thead>
        <tbody>${linhas}</tbody></table></div>
      <div style="font-size:14px;color:var(--txs);margin-top:10px">Registros iguais (mesmo paciente, data e sessão) que já existirem não são duplicados. Dados clínicos ficam só neste dispositivo/na sua conta.</div>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn" onclick="confirmarImportProntuarios()">Importar ${st.recs.length} registro(s)</button></div></div>`);
}
function _impProntPick(key,val){ if(_impProntState){ _impProntState.sel[key]=val; _renderImportProntModal(); } }
function confirmarImportProntuarios(){
  const st=_impProntState; if(!st){closeModal();return;}
  // Resolve o pacienteId final de cada nome (criando os novos).
  const resolved={}; let novosPac=0;
  st.nomes.forEach(nm=>{ let id=st.sel[nm.key];
    if(id==='__novo__'){ const p={id:uid(),nome:nm.raw,tags:['ativo'],obs:'',criadoEm:now()}; DB.pacientes.push(p); id=p.id; novosPac++; }
    resolved[nm.key]=id;
  });
  const existe=(pid,r)=>DB.prontuarios.some(x=>x.pacienteId===pid&&x.data===r.data&&String(x.sessao||'')===String(r.sessao||'')&&(String(x.queixa||'').slice(0,40)===String(r.queixa||'').slice(0,40)));
  let add=0, ja=0;
  st.recs.forEach(r=>{ const pid=resolved[_normH(r._nome)]; if(!pid)return;
    if(existe(pid,r)){ ja++; return; }
    const{_nome,...rest}=r;
    DB.prontuarios.push({id:uid(),pacienteId:pid,agendamentoId:null,conduta:rest.plano||'',...rest,profId:(AUTH&&AUTH.id)||null,profNome:(AUTH&&AUTH.nome)||'',criadoEm:now()});
    add++;
  });
  _impProntState=null;
  save(); closeModal();
  toast(''+add+' prontuário(s) importado(s)'+(novosPac?' · '+novosPac+' paciente(s) novo(s)':'')+(ja?' · '+ja+' já existiam':'')+'',3500);
  render();
}
function resetar(){
  if(!confirm('Apagar TODOS os dados da clínica neste dispositivo? Esta ação não pode ser desfeita.')) return;
  if(!confirm('Tem certeza mesmo? Considere exportar um backup antes.')) return;
  if(CLINICA){ DB=emptyDB(); DB.config.clinica=CLINICA.nome; save(); }
  else { localStorage.removeItem(KEY); DB=emptyDB(); save(); }
  syncHeader(); toast('Dados reiniciados'); go('dash');
}

/* =============== TOAST / TEMA =============== */
let _tT;
function toast(msg,err){ const t=$('#toast'); t.textContent=msg; t.style.background=err?'var(--er)':'var(--dk)'; t.classList.add('on'); clearTimeout(_tT); _tT=setTimeout(()=>t.classList.remove('on'),2200); }
function initTheme(){
  const saved=localStorage.getItem('dichava_clinica_theme');
  if(saved) document.documentElement.setAttribute('data-theme',saved);
}
$('#theme-btn').addEventListener('click',()=>{
  const cur=document.documentElement.getAttribute('data-theme');
  const isDark = cur==='dark' || (!cur && matchMedia('(prefers-color-scheme:dark)').matches);
  const next=isDark?'light':'dark';
  document.documentElement.setAttribute('data-theme',next);
  localStorage.setItem('dichava_clinica_theme',next);
});

/* =============== AUTENTICAÇÃO (mesmo login do app) =============== */
const _SB = (typeof supabase!=='undefined')
  ? supabase.createClient('https://gnpwaywyexcevtzbwiyq.supabase.co','sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4')
  : null;
// Chegou pelo link de "esqueci a senha" → mostra o formulário de nova senha
let _recoveryMode=false;
// detecta recuperação também pela URL (antes de qualquer sessão entrar)
try{ const h=new URLSearchParams((location.hash||'').replace(/^#/,'')); if(h.get('type')==='recovery' || /type=recovery/.test(location.search)) _recoveryMode=true; }catch(e){}
if(_SB){ try{ _SB.auth.onAuthStateChange((event)=>{ if(event==='PASSWORD_RECOVERY'){ _recoveryMode=true; try{const sp=document.getElementById('psplash'); if(sp){sp.classList.add('hide');sp.style.display='none';}}catch(e){} try{showResetForm();}catch(e){} } }); }catch(e){} }

function gateErr(msg){ const e=$('#gate-err'); if(!e)return; if(msg){e.textContent=msg;e.classList.add('on');}else{e.classList.remove('on');} }
function showGate(mode){ // 'login' | 'signup' | 'reset' | 'notpro' | 'pending'
  $('#gate').classList.add('on');
  $('#gate-login').classList.toggle('hide',mode!=='login');
  $('#gate-signup').classList.toggle('hide',mode!=='signup');
  $('#gate-reset')&&$('#gate-reset').classList.toggle('hide',mode!=='reset');
  $('#gate-notpro').classList.toggle('hide',mode!=='notpro');
  $('#gate-pending').classList.toggle('hide',mode!=='pending');
  $('#gate-confirm')&&$('#gate-confirm').classList.toggle('hide',mode!=='confirm');
}
let _lastSignupEmail='';
function mostrarConfirmarEmail(email){
  _lastSignupEmail=email||_lastSignupEmail;
  const el=$('#gate-confirm-email'); if(el)el.textContent=_lastSignupEmail||'seu e-mail';
  showGate('confirm');
}
async function reenviarConfirmacao(){
  if(!_SB||!_lastSignupEmail){ toast('Faça o cadastro primeiro',1); return; }
  const b=$('#gate-resend-btn'); const o=b?b.textContent:''; if(b){b.disabled=true;b.textContent='Reenviando…';}
  try{
    const{error}=await _SB.auth.resend({type:'signup',email:_lastSignupEmail,options:{emailRedirectTo:'https://dichava.app/clinica/'}});
    if(error)throw error;
    toast('E-mail reenviado! Confira a caixa de entrada e o spam',4000);
  }catch(e){
    const m=(e&&e.message)||''; toast(/rate|seconds|limit/i.test(m)?'Aguarde um instante antes de reenviar.':('Não consegui reenviar: '+m),5000);
  }finally{ if(b){b.disabled=false;b.textContent=o;} }
}
// Quem é admin é decidido no servidor (função eh_admin, olha o e-mail do login),
// então o e-mail admin não precisa ficar escrito no código do navegador.
async function ehAdmin(){ if(!_SB||!AUTH) return false; try{ const {data}=await _SB.rpc('eh_admin'); return data===true; }catch(_){ return false; } }
// Planos — mantenha igual ao /admin/ (valores da landing de profissionais)
const PLANOS=[
  {k:'essencial',   nome:'Essencial',   preco:'R$ 79,90/mês',  anual:'R$ 799/ano'},
  {k:'profissional',nome:'Profissional',preco:'R$ 179,90/mês', anual:'R$ 1.799/ano'},
  {k:'clinica',     nome:'Clínica',     preco:'R$ 299,90/mês', anual:'R$ 2.999/ano'},
];
function planoNome(k){ const p=PLANOS.find(x=>x.k===k); return p?p.nome:(k||''); }
function planoLabel(k){ const p=PLANOS.find(x=>x.k===k); return p?(p.nome+' · '+p.preco):(k||''); }
// Capacidades por plano (espelho do banco: plano_caps)
const PLANO_CAPS={
  essencial:   {destaque:false, equipe_max:1, ia:false, agendaOnline:false, relatorios:false, lembretesAuto:false},
  profissional:{destaque:true,  equipe_max:1, ia:true,  agendaOnline:true,  relatorios:true,  lembretesAuto:true},
  clinica:     {destaque:true,  equipe_max:5, ia:true,  agendaOnline:true,  relatorios:true,  lembretesAuto:true}
};
// Upsell padrão pra recursos do plano Profissional/Clínica
function upsellPro(titulo,desc){
  openModal(`<div class="modal"><div class="modal-head"><h3>${titulo}</h3><button aria-label="Fechar" title="Fechar" class="icon-btn" onclick="closeModal()"><i data-ic="x-b"></i></button></div>
    <div class="modal-body">
      <div style="text-align:center;font-size:34px;margin:6px 0 2px"></div>
      <p style="color:var(--txs);font-size:15.5px;text-align:center;line-height:1.5;margin:0 0 6px">${desc}</p>
      <p style="color:var(--txm);font-size:14px;text-align:center;margin:0">Disponível nos planos <b>Profissional</b> e <b>Clínica</b>.</p>
    </div>
    <div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Agora não</button><a class="btn" href="/assinar/" target="_blank" rel="noopener" style="text-decoration:none">Ver planos</a></div></div>`);
}
let _meuPlano=null;
let _meuAcesso=null; // {ate, trial, plano}, usado pelo banner de teste grátis
function meusCaps(){ return PLANO_CAPS[_meuPlano]||PLANO_CAPS.essencial; }
function preencherPlanos(){ const s=$('#s-plano'); if(s&&!s.children.length) s.innerHTML=PLANOS.map(p=>`<option value="${p.k}">${p.nome}: ${p.preco}</option>`).join(''); }
async function enviarComprovante(file){
  if(!file||!_SB||!AUTH) return;
  if(!/^image\//.test(file.type||'')){toast('Envie uma imagem (JPG/PNG).',1);return;}
  if(file.size>8*1024*1024){toast('Imagem muito grande (máx. 8 MB)',1);return;}
  const rd=new FileReader();
  rd.onload=()=>{ const img=new Image(); img.onload=async()=>{
    const cv=document.createElement('canvas'); const mw=1000, sc=Math.min(1,mw/img.width);
    cv.width=img.width*sc; cv.height=img.height*sc; cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
    const durl=cv.toDataURL('image/jpeg',0.82);
    try{ await _SB.from('profissionais').upsert({id:AUTH.id,nome:AUTH.nome,comprovante:durl}); $('#gate-comp-ok').style.display='block'; $('#gate-comp-btn').textContent='Reenviar comprovante'; }
    catch(e){ alert('Não consegui enviar o comprovante agora. Tente pelo WhatsApp.'); }
  }; img.src=rd.result; };
  rd.readAsDataURL(file);
}
// Garante a linha do profissional (pra aparecer na fila do admin) e checa o acesso liberado.
// Retorna {ok:true} pra entrar, ou {ok:false, expirado} pra tela de pendência.
// Se as colunas de acesso ainda não existem (SQL não rodado), NÃO bloqueia (compatível).
async function checarAcesso(){
  if(!_SB||!AUTH) return {ok:true};
  if(await ehAdmin()) return {ok:true};
  try{
    let {data:p,error}=await _SB.from('profissionais').select('ativo,acesso_ate,nome,plano,obs_admin').eq('id',AUTH.id).maybeSingle();
    if(error && /column .*(ativo|acesso_ate|plano)/i.test(error.message||'')) return {ok:true}; // SQL ainda não rodou
    if(!p){
      try{ await _SB.from('profissionais').upsert({id:AUTH.id,nome:AUTH.nome,reg:AUTH.reg||null,telefone:AUTH.telefone||null,plano:AUTH.plano||null,status:'pendente',ativo:false}); }catch(_){}
      return {ok:false, plano:AUTH.plano};
    }
    _meuPlano=p.plano||AUTH.plano||null;
    // Recorrente: 5 dias corridos de carência após o vencimento antes de cortar.
    const rec = /♻️|recorrente/i.test(p.obs_admin||'');
    const grace = rec ? 5*864e5 : 0;
    const fim = p.acesso_ate ? new Date(new Date(p.acesso_ate).getTime()+grace) : null;
    const liberado = p.ativo===true && (!fim || fim > new Date());
    const expirado = p.ativo===true && fim && fim <= new Date();
    _meuAcesso={ate:p.acesso_ate||null, trial:/🎁|teste gr[aá]tis|trial/i.test(p.obs_admin||''), plano:p.plano, recorrente:rec};
    return {ok:liberado, expirado, plano:p.plano};
  }catch(e){ return {ok:true}; } // qualquer erro de rede/coluna: não trava
}
async function entrarLiberado(){
  const acc=await checarAcesso();
  if(!acc.ok){
    if(acc.expirado){ $('#gate-pending-tx').innerHTML=(_meuAcesso&&_meuAcesso.trial)
      ? 'Seu <b>teste grátis de 7 dias</b> terminou Assine pra continuar de onde parou. Seus dados estão salvos e te esperando.'
      : 'Sua assinatura <b>expirou</b>. Renove pra reativar o acesso ao painel.'; }
    const pl=acc.plano||(AUTH&&AUTH.plano); const pinfo=$('#gate-plano-info');
    if(pl&&pinfo){ pinfo.innerHTML='Plano escolhido: <b>'+planoLabel(pl)+'</b>'; pinfo.style.display='block'; }
    showGate('pending'); return false;
  }
  hideGate(); iniciarApp(); return true;
}
// senha: começa mascarada (type text + text-security) e vira password de verdade no 1º foco
function pwFocus(el,ac){ if(!el.dataset.init){ el.type='password'; el.style.webkitTextSecurity='none'; el.dataset.init='1'; if(ac)el.setAttribute('autocomplete',ac); } }
const EYE_OFF='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7c2 0 3.7.6 5.2 1.5M22 12s-3.5 7-10 7c-2 0-3.7-.6-5.2-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>';
const EYE_ON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
function togPwClin(id,btn){ const el=document.getElementById(id); if(!el)return; el.dataset.init='1'; el.style.webkitTextSecurity='none';
  if(el.type==='password'){ el.type='text'; btn.innerHTML=EYE_OFF; btn.setAttribute('aria-label','Ocultar senha'); }
  else { el.type='password'; btn.innerHTML=EYE_ON; btn.setAttribute('aria-label','Mostrar senha'); } }
// Esqueci a senha — abre a tela dedicada (com caixa de e-mail)
function gateShowReset(){
  gateErr('');
  $('#reset-form').classList.remove('hide'); $('#reset-ok').classList.add('hide');
  const pre=($('#g-email').value||'').trim(); const rq=$('#rq-email'); if(rq&&pre)rq.value=pre;
  showGate('reset'); setTimeout(()=>{ const el=$('#rq-email'); if(el&&!el.value)el.focus(); },120);
}
async function gateEnviarReset(){
  const email=($('#rq-email').value||'').trim();
  gateErr('');
  if(!email||!/.+@.+\..+/.test(email)){ gateErr('Informe um e-mail válido.'); $('#rq-email').focus(); return; }
  if(!_SB){ gateErr('Sem conexão com o servidor.'); return; }
  const b=$('#rq-btn'); const orig=b.textContent; b.disabled=true; b.textContent='Enviando…';
  try{
    const {error}=await _SB.auth.resetPasswordForEmail(email,{redirectTo:'https://dichava.app/clinica/'});
    if(error) throw error;
    $('#reset-ok-email').textContent=email;
    $('#reset-form').classList.add('hide'); $('#reset-ok').classList.remove('hide');
  }catch(e){ const m=(e&&e.message)||''; const seg=(m.match(/after (\d+) second/i)||[])[1];
    gateErr(seg?('Aguarde '+seg+' segundos e tente novamente (proteção contra spam).'):/rate|limit|security purposes|seconds/i.test(m)?'Aguarde um instante e tente de novo (proteção contra spam).':/redirect|url/i.test(m)?'URL de redirecionamento não autorizada no Supabase.':('Erro: '+(m||'tente de novo'))); }
  finally{ b.disabled=false; b.textContent=orig; }
}
// Se o usuário chega pelo link de redefinição, mostra o formulário de nova senha
function showResetForm(){
  showGate('login');
  $('#gate-login').innerHTML=`
    <div class="gate-info" style="margin-bottom:14px">Defina sua nova senha de acesso ao painel.</div>
    <div class="field"><label>Nova senha</label><div class="pw-wrap"><input id="r-pw" type="password" placeholder="Mínimo 8 caracteres"><button aria-label="Mostrar ou ocultar senha" title="Mostrar ou ocultar senha" type="button" class="pw-eye" onclick="togPwClin('r-pw',this)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg></button></div></div>
    <button class="btn" onclick="salvarNovaSenha()">Salvar nova senha</button>`;
}
async function salvarNovaSenha(){
  const pw=($('#r-pw').value||''); gateErr('');
  if(pw.length<8){ gateErr('A senha precisa ter ao menos 8 caracteres.'); return; }
  try{ const {error}=await _SB.auth.updateUser({password:pw}); if(error)throw error;
    _recoveryMode=false; try{history.replaceState(null,'',location.pathname);}catch(e){}
    toast('Senha atualizada! Você já está conectado',0); await entrarLiberado(); }
  catch(e){ gateErr('Não consegui salvar. Tente reenviar o link.'); }
}
function gateShowSignup(){ gateErr(''); preencherPlanos(); showGate('signup'); }
// Regras de senha (espelham uma política forte no Supabase)
function senhaRegras(pw){ pw=pw||''; return {
  len:pw.length>=8, up:/[A-Z]/.test(pw), low:/[a-z]/.test(pw), num:/[0-9]/.test(pw), sym:/[^A-Za-z0-9]/.test(pw)
}; }
function senhaValida(pw){ const r=senhaRegras(pw); return r.len&&r.up&&r.low&&r.num&&r.sym; }
function checarSenha(pw){
  const r=senhaRegras(pw); const box=document.getElementById('s-pw-req'); if(!box)return;
  box.querySelectorAll('.pw-ri').forEach(el=>{
    const ok=r[el.dataset.r]; el.classList.toggle('ok',!!ok);
    const k=el.querySelector('.pw-rk'); if(k)k.textContent=ok?'':'';
  });
}
// Volta pro app do paciente. Marca uma flag pra que o app (que compartilha a sessão)
// NÃO redirecione de volta pra cá caso haja uma sessão de profissional ativa.
function voltarAoApp(){
  try{ localStorage.setItem('dr_voltar_app','1'); }catch(e){}
  window.location.href='/';
}
function gateShowLogin(){ gateErr(''); showGate('login'); }
async function sairECriarPro(){ try{ if(_SB) await _SB.auth.signOut(); }catch(e){} AUTH=null; try{$('#s-email').value='';$('#s-pw').value='';}catch(e){} gateErr(''); gateShowSignup(); }
async function gateSignup(){
  gateErr('');
  const nome=$('#s-nome').value.trim(), reg=$('#s-reg').value.trim(), email=$('#s-email').value.trim(), pw=$('#s-pw').value;
  const tel=$('#s-tel').value.trim();
  const plano=($('#s-plano')&&$('#s-plano').value)||null;
  if(!nome){ gateErr('Informe seu nome.'); return; }
  if(!reg){ gateErr('Informe seu registro profissional.'); return; }
  if((tel.replace(/\D/g,'')).length<10){ gateErr('Informe um WhatsApp/telefone válido com DDD.'); return; }
  if(!email||!/.+@.+\..+/.test(email)){ gateErr('Informe um e-mail válido.'); return; }
  if(!senhaValida(pw)){ gateErr('A senha precisa ter 8+ caracteres, com maiúscula, minúscula, número e símbolo.'); checarSenha(pw); return; }
  if(!_SB){ gateErr('Sem conexão com o servidor.'); return; }
  const btn=$('#s-btn'); const orig=btn.textContent; btn.disabled=true; btn.textContent='Criando…';
  try{
    const{data,error}=await _SB.auth.signUp({email,password:pw,options:{data:{nome,tipo:'pro',reg,plano,telefone:tel},emailRedirectTo:'https://dichava.app/clinica/'}});
    if(error){
      const m=error.message||'';
      if(/already|registered|exist/i.test(m)) gateErr('Este e-mail já tem uma conta no dichava.app. Se você já usa como paciente, use OUTRO e-mail para a conta profissional, ou faça login.');
      else if(/password/i.test(m)) gateErr('Senha fraca: use 8+ caracteres com maiúscula, minúscula e número.');
      else gateErr(m);
      return;
    }
    // Supabase ofusca e-mail já existente: retorna user com identities vazio (sem erro)
    if(data && data.user && Array.isArray(data.user.identities) && data.user.identities.length===0){
      gateErr('Este e-mail já tem uma conta no dichava.app. Cada e-mail vale para UMA conta (paciente ou profissional). Se você já usa como paciente, use outro e-mail para a conta profissional, ou faça login.');
      return;
    }
    if(!data.session){ // precisa confirmar e-mail
      _lastSignupEmail=email; gateErr(''); mostrarConfirmarEmail(email); return;
    }
    const u=metaFrom(data.user); AUTH=u;
    const entrou=await entrarLiberado();
    if(entrou) toast('Conta criada! Complete seu perfil em "Meu perfil".',0);
  }catch(e){ gateErr('Não consegui criar a conta agora. Tente de novo.'); }
  finally{ btn.disabled=false; btn.textContent=orig; }
}
function hideGate(){ $('#gate').classList.remove('on'); }

// ===== MODO DEMONSTRAÇÃO =====
// Abre o painel completo com dados fictícios, sem conta e sem tocar no banco.
// Ideal pra o profissional "ver funcionando" antes de criar a conta de verdade.
function entrarDemo(){
  _DEMO=true;
  // id UUID-zero: qualquer leitura que escape volta vazia (nunca casa com dados reais) e não gera erro de formato
  AUTH={id:'00000000-0000-0000-0000-000000000000',nome:'Dra. Marina Alves',email:'',tipo:'pro',reg:'CRP 00/00000',plano:'clinica'};
  _meuPlano='clinica'; // libera todas as ferramentas na demonstração
  hideGate();
  iniciarApp();
}
function mostrarBannerDemo(){
  if(document.getElementById('demo-banner')) return;
  const b=document.createElement('div');
  b.id='demo-banner';
  b.innerHTML='<span><b>Modo demonstração</b>: dados fictícios, nada é salvo.</span>'
    +'<button onclick="sairDemo()">Criar minha conta</button>';
  document.body.appendChild(b);
  document.body.classList.add('has-demo-banner');
}
function sairDemo(){
  try{ if(KEY) localStorage.removeItem(KEY); }catch(e){}
  _DEMO=false;
  location.href='./'; // sem ?demo=1 cai na tela de login/cadastro
}

function metaFrom(user){
  const m=(user&&user.user_metadata)||{};
  return {id:user.id,nome:m.nome||user.email||'Profissional',email:user.email||'',tipo:m.tipo||'user',reg:m.reg||'',plano:m.plano||null,telefone:m.telefone||''};
}

async function bootAuth(){
  // link direto de demonstração: dichava.app/clinica/?demo=1
  try{ if(new URLSearchParams(location.search).get('demo')==='1'){ return entrarDemo(); } }catch(e){}
  // veio pelo link de redefinição → OBRIGA a definir nova senha (não entra direto)
  if(_recoveryMode){ showResetForm(); return; }
  // sem Supabase (offline) → deixa entrar em modo local pra não travar
  if(!_SB){ AUTH={id:'local',nome:'Profissional',email:'',tipo:'pro',reg:''}; return iniciarApp(); }
  try{
    const{data}=await _SB.auth.getSession();
    const sess=data&&data.session;
    // link direto de cadastro: dichava.app/clinica/?criar (abre o formulário de criar conta)
    let _querCriar=false; try{ const _q=new URLSearchParams(location.search); _querCriar=_q.has('criar')||_q.get('cadastro')==='1'; }catch(e){}
    if(!sess||!sess.user){ if(_querCriar){ gateShowSignup(); } else { showGate('login'); } return; }
    const u=metaFrom(sess.user);
    if(u.tipo!=='pro'){ showGate('notpro'); return; }
    AUTH=u; await entrarLiberado();
  }catch(e){ showGate('login'); }
}

async function gateLogin(){
  gateErr('');
  const email=$('#g-email').value.trim(), pw=$('#g-pw').value;
  if(!email||!pw){ gateErr('Preencha e-mail e senha.'); return; }
  if(!_SB){ gateErr('Sem conexão com o servidor.'); return; }
  const btn=$('#g-btn'); const orig=btn.textContent; btn.disabled=true; btn.textContent='Entrando…';
  try{
    const{data,error}=await _SB.auth.signInWithPassword({email,password:pw});
    if(error){ gateErr(/Invalid/.test(error.message)?'E-mail ou senha incorretos.':error.message); return; }
    const u=metaFrom(data.user);
    if(u.tipo!=='pro'){ showGate('notpro'); return; }
    AUTH=u; await entrarLiberado();
  }catch(e){ gateErr('Não consegui entrar agora. Tente de novo.'); }
  finally{ btn.disabled=false; btn.textContent=orig; }
}
async function gateLogout(){
  try{ if(_SB) await _SB.auth.signOut(); }catch(e){}
  AUTH=null; location.reload();
}

/* =============== INÍCIO DO APP (após login) =============== */
let _appReady=false;
/* ===== NOTIFICAÇÕES PUSH (profissional) ===== */
const VAPID_PUB_CLIN='BN_L3cK5MByNbFTBYghnja6ryWbnN99_J2JfMiQDu-hKVkPqNJBAKLnnyBDHHSxvGNfaoIBCG1fQemYrExmUDzE';
function _b64u8Clin(b){const pad='='.repeat((4-b.length%4)%4);const s=(b+pad).replace(/-/g,'+').replace(/_/g,'/');const raw=atob(s);const a=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);return a;}
let _swRegClin=null;
async function registrarSWPro(){ if(!('serviceWorker' in navigator))return null; try{ _swRegClin=await navigator.serviceWorker.register('./sw.js',{scope:'./'}); return _swRegClin; }catch(e){ return null; } }
async function ativarNotificacoesPro(silent){
  if(!_SB||!AUTH)return false;
  if(!('serviceWorker' in navigator)||!('PushManager' in window))return false;
  try{
    const reg=_swRegClin||await registrarSWPro(); if(!reg)return false;
    let perm=Notification.permission;
    if(perm==='default'){ if(silent)return false; perm=await Notification.requestPermission(); }
    if(perm!=='granted')return false;
    let sub=await reg.pushManager.getSubscription();
    if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:_b64u8Clin(VAPID_PUB_CLIN)});
    const j=sub.toJSON();
    await _SB.from('push_subs').upsert({user_id:AUTH.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo',updated_at:new Date().toISOString()},{onConflict:'endpoint'});
    try{ const sw=reg.active||navigator.serviceWorker.controller; if(sw) sw.postMessage({type:'setUid',uid:AUTH.id}); }catch(e){}
    if(!silent)toast('Notificações ativadas');
    return true;
  }catch(e){ if(!silent)toast('Não consegui ativar agora',1); return false; }
}
async function desativarNotificacoesPro(){ try{ const reg=await navigator.serviceWorker.ready; const sub=await reg.pushManager.getSubscription(); if(sub){const ep=sub.endpoint;await sub.unsubscribe();if(_SB)await _SB.from('push_subs').delete().eq('endpoint',ep);} toast('Notificações desativadas'); }catch(e){} }
async function pushProAtivo(){ try{ if(!('serviceWorker' in navigator))return false; const reg=await navigator.serviceWorker.getRegistration('./'); const sub=reg&&await reg.pushManager.getSubscription(); return !!sub; }catch(e){ return false; } }
async function togglePushPro(){ const on=await pushProAtivo(); if(on){ await desativarNotificacoesPro(); } else { await ativarNotificacoesPro(false); } atualizarPushBtn(); }
async function atualizarPushBtn(){ const b=document.getElementById('cf-push-btn'),s=document.getElementById('cf-push-st'); if(!b)return;
  if(!('PushManager' in window)){ b.style.display='none'; if(s)s.textContent='Seu navegador não suporta notificações. No iPhone, adicione o painel à tela inicial primeiro.'; return; }
  const on=await pushProAtivo(); b.textContent=on?'Desativar notificações':'Ativar notificações'; b.className=on?'btn ghost':'btn';
  if(s)s.textContent=on?'Ativadas neste dispositivo':((typeof Notification!=='undefined'&&Notification.permission==='denied')?'Bloqueadas no navegador. Libere nas permissões do site':'Toque pra receber avisos mesmo com o painel fechado'); }

// Orientação pra salvar o painel na tela inicial (com o ícone do profissional)
function mostrarAtalhoHint(){
  const box=document.getElementById('atalho-hint'); if(!box)return;
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true;
  if(standalone){ box.innerHTML=''; return; }                 // já está instalado
  try{ if(localStorage.getItem('dichava_atalho_ok')==='1'){ box.innerHTML=''; return; } }catch(e){}
  const ua=navigator.userAgent||'';
  const iOS=/iPad|iPhone|iPod/.test(ua);
  const passos = iOS
    ? 'Toque em <b>Compartilhar</b> e depois em <b>“Adicionar à Tela de Início”</b>.'
    : 'Abra o menu do navegador (⋮) e toque em <b>“Adicionar à tela inicial”</b>.';
  const folha='<svg viewBox="0 0 24 24"><path d="M4 20c0-8 6-14 16-15C19 13 13 20 5 20"/><path d="M4 20c3-4 6-6 10-8"/></svg>';
  box.innerHTML=`<div class="atalho-card">
    <div class="ai">${folha}</div>
    <div style="flex:1;min-width:0"><b>Deixe o painel na sua tela inicial</b><p>Acesse como um app, com um toque. ${passos}</p></div>
    <button aria-label="Fechar" class="ax" onclick="fecharAtalhoHint()" title="Dispensar"><i data-ic="x-b"></i></button>
  </div>`;
}
function fecharAtalhoHint(){ try{ localStorage.setItem('dichava_atalho_ok','1'); }catch(e){} const b=document.getElementById('atalho-hint'); if(b)b.innerHTML=''; }
async function iniciarApp(){
  if(_appReady) return;
  _appReady=true;
  KEY='dichava_clinica_v1_'+(AUTH?AUTH.id:'local');
  $$('[data-nav]').forEach(a=>a.addEventListener('click',()=>go(a.dataset.nav)));
  try{pintarIconesClinica();}catch(e){}
  $('#quick-add').addEventListener('click',()=>{
    if(route==='pacientes') formPaciente();
    else if(route==='prontuarios') { if(prontSelPaciente) formProntuario(prontSelPaciente); else toast('Selecione um paciente primeiro',1); }
    else if(route==='caixa') formFinanceiro('entrada');
    else if(route==='equipe') { /* sem quick-add */ }
    else if(route==='documentos') { formDocumento('recibo'); }
    else formAgendamento(null,route==='agenda'?agendaDay:todayISO());
  });
  initTheme();
  if(!_DEMO) try{ mostrarAtalhoHint(); }catch(e){}
  if(!_DEMO) try{ mostrarBannerTrial(); }catch(e){}
  if(!_DEMO) try{ mostrarBannerRenov(); }catch(e){}
  if(!_DEMO) try{ registrarSWPro(); ativarNotificacoesPro(true); }catch(e){}  // reinscreve em silêncio se já autorizado
  await bootClinica();
}
// Banner de contagem regressiva do teste grátis (some quando não é trial)
function mostrarBannerTrial(){
  // botão "Assinar" no topo: aparece só pra quem está no período de teste
  const at=document.getElementById('assinar-top'); if(at) at.style.display=(_meuAcesso&&_meuAcesso.trial)?'inline-flex':'none';
  const b=document.getElementById('trial-banner'); if(!b)return;
  if(!_meuAcesso||!_meuAcesso.trial||!_meuAcesso.ate){ b.style.display='none'; b.innerHTML=''; return; }
  const ms=new Date(_meuAcesso.ate).getTime()-Date.now();
  const dias=Math.ceil(ms/864e5);
  if(dias<0){ b.style.display='none'; return; }
  const label=dias<=0?'termina hoje':(dias===1?'falta 1 dia':'faltam '+dias+' dias');
  const urg=dias<=2;
  b.style.cssText='display:block;background:'+(urg?'#FDE9D0':'#EAF7EE')+';border-bottom:1px solid '+(urg?'#E8B872':'#B9E2C4')+';padding:9px 16px;font-size:15px;color:#3a3320;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center';
  b.innerHTML='<span><b>Teste grátis</b>: '+label+'. Depois, garanta seu acesso pra não perder seus dados.</span>'+
    '<a href="/assinar/" target="_blank" rel="noopener" style="background:#128C4B;color:#fff;text-decoration:none;font-weight:700;padding:5px 14px;border-radius:20px;white-space:nowrap">Assinar agora</a>';
}
// Aviso de vencimento na tela inicial. SÓ para renovação manual/Pix (recorrente
// não vê, pois renova sozinho). Dá pra fechar; some por este ciclo (por 'ate').
const _RENOV_JANELA=7; // começa a avisar faltando 7 dias
function mostrarBannerRenov(){
  const b=document.getElementById('renov-banner'); if(!b)return;
  const a=_meuAcesso;
  if(!a||!a.ate||a.recorrente||a.trial){ b.style.display='none'; b.innerHTML=''; return; }
  const dias=Math.ceil((new Date(a.ate).getTime()-Date.now())/864e5);
  if(dias>_RENOV_JANELA || dias<-5){ b.style.display='none'; b.innerHTML=''; return; }
  try{ if(localStorage.getItem('dr_renovAviso_'+a.ate)==='1'){ b.style.display='none'; return; } }catch(e){}
  let label, urg=false;
  if(dias>1) label='Sua assinatura vence em '+dias+' dias';
  else if(dias===1) label='Sua assinatura vence amanhã';
  else if(dias===0){ label='Sua assinatura vence hoje'; urg=true; }
  else { label='Sua assinatura venceu há '+(-dias)+' dia'+((-dias)>1?'s':''); urg=true; }
  const ico='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="'+(urg?'#B4432B':'#B26A00')+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  b.style.cssText='display:flex;align-items:center;gap:9px;flex-wrap:wrap;justify-content:center;background:'+(urg?'#FDE4DC':'#FDF1D8')+';border-bottom:1px solid '+(urg?'#E9A48F':'#E8C877')+';padding:9px 36px 9px 16px;font-size:15px;color:#3a2f20;position:relative';
  b.innerHTML=ico+'<span><b>'+label+'</b>. Renove pra não perder o acesso ao painel e sua presença na Rede.</span>'+
    '<a href="/assinar/" target="_blank" rel="noopener" style="background:#128C4B;color:#fff;text-decoration:none;font-weight:700;padding:5px 14px;border-radius:20px;white-space:nowrap">Renovar</a>'+
    '<button onclick="fecharBannerRenov()" aria-label="Fechar" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:transparent;border:none;font-size:19px;line-height:1;color:#8a7550;cursor:pointer">&times;</button>';
}
function fecharBannerRenov(){
  try{ if(_meuAcesso&&_meuAcesso.ate) localStorage.setItem('dr_renovAviso_'+_meuAcesso.ate,'1'); }catch(e){}
  const b=document.getElementById('renov-banner'); if(b){ b.style.display='none'; b.innerHTML=''; }
}
// Aviso de novo evento da rede na Visão geral. Some ao fechar (por evento) e
// leva pro mural pra confirmar presença. Reusa rede_eventos/proxDestaque.
async function mostrarBannerEvento(){
  const b=document.getElementById('evento-banner'); if(!b)return;
  if(_DEMO || route!=='dash'){ b.style.display='none'; b.innerHTML=''; return; }
  try{ await carregarRedeEventos(); }catch(e){}
  let evs=[]; try{ evs=todosDestaques(); }catch(e){}
  // mostra todos os futuros, menos os que a profissional já fechou (um por evento)
  const vis=(evs||[]).filter(dq=>{ const k='dr_eventoAviso_'+dq.area+'_'+dq.data; try{ return localStorage.getItem(k)!=='1'; }catch(e){ return true; } });
  if(!vis.length){ b.style.display='none'; b.innerHTML=''; return; }
  b.style.display='block';
  b.innerHTML=vis.map(dq=>{
    const chave='dr_eventoAviso_'+dq.area+'_'+dq.data;
    const f=fmtDMural(dq.data);
    return `<div style="position:relative;margin-bottom:10px">
      <div class="rede-destaque" style="margin:0" onclick="abrirMural('${dq.area}')">
        <span class="rd-data"><b>${f.dia}</b><span>${f.mes}</span></span>
        <span class="rd-body"><span class="rd-tag">Novo na rede</span><span class="rd-t">${esc(dq.titulo)}</span><span class="rd-m">${esc(dq.areaNome)}${dq.hora?' · '+fmtHora(dq.hora):''} · ${fmtDataExt(dq.data)}</span><span class="ev-cta">Toque para confirmar presença</span></span>
        <span class="rd-go"><i data-ic="caret-right-b"></i></span>
      </div>
      <button class="ev-x" onclick="event.stopPropagation();fecharBannerEvento('${chave}')" aria-label="Fechar">&times;</button>
    </div>`;
  }).join('');
}
function fecharBannerEvento(chave){
  try{ localStorage.setItem(chave,'1'); }catch(e){}
  try{ mostrarBannerEvento(); }catch(e){ const b=document.getElementById('evento-banner'); if(b){ b.style.display='none'; b.innerHTML=''; } }
}
// descobre a clínica do profissional (ou pede pra criar/entrar)
async function bootClinica(){
  if(_DEMO){ DB=seed(); normalizeDB(DB); CLINICA=null; startApp(); mostrarBannerDemo(); return; }
  if(!_SB){ load(); startApp(); return; }
  try{
    const {data:mem,error} = await _SB.from('clinica_membros').select('clinica_id,papel').eq('user_id',AUTH.id);
    if(error) throw error;
    if(!mem || !mem.length){ await autoCriarClinica(); return; } // solo: cria o espaço de trabalho sem pedir nada
    let pick=mem[0];
    try{ const pref=localStorage.getItem('dichava_clin_'+AUTH.id); if(pref){ const m=mem.find(x=>x.clinica_id===pref); if(m)pick=m; } }catch(e){}
    await carregarClinica(pick.clinica_id, pick.papel);
  }catch(e){
    // tabelas ainda não configuradas → modo local pra não travar
    load(); startApp();
  }
}
// Cria automaticamente o espaço de trabalho do profissional solo (sem a tela "Sua clínica").
async function autoCriarClinica(){
  try{
    const cid=(self.crypto&&crypto.randomUUID)?crypto.randomUUID():('cl-'+Date.now()+'-'+Math.random().toString(16).slice(2));
    const codigo=genCodigo();
    const {error}=await _SB.from('clinicas').insert({id:cid,nome:'Meu consultório',dono_id:AUTH.id,codigo,dados:emptyDB()});
    if(error) throw error;
    const {error:e2}=await _SB.from('clinica_membros').insert({clinica_id:cid,user_id:AUTH.id,nome:AUTH.nome,papel:'dono'});
    if(e2) throw e2;
    try{localStorage.setItem('dichava_clin_'+AUTH.id,cid);}catch(_){}
    await carregarClinica(cid,'dono');
  }catch(e){ mostrarClinicOnboarding(); } // se algo falhar, cai na tela manual
}
// Entrar numa clínica/equipe existente com código (plano Clínica) — opção em Equipe.
async function joinClinicaCodigo(){
  const codigo=prompt('Código da clínica/equipe que te convidou:'); if(!codigo)return;
  try{
    const {data:cid,error}=await _SB.rpc('entrar_clinica',{p_codigo:codigo.trim().toUpperCase(),p_nome:AUTH.nome});
    if(error) throw error; if(!cid) throw new Error('código não encontrado');
    try{localStorage.setItem('dichava_clin_'+AUTH.id,cid);}catch(_){}
    toast('Entrou na clínica! Recarregando…'); setTimeout(()=>location.reload(),800);
  }catch(e){ toast('Código não encontrado. Confira e tenta de novo.',1); }
}
async function carregarClinica(cid,papel){
  try{
    const {data:c} = await _SB.from('clinicas').select('*').eq('id',cid).maybeSingle();
    if(!c){ mostrarClinicOnboarding(); return; }
    CLINICA={id:c.id,nome:c.nome,codigo:c.codigo,papel:papel||'membro',dono_id:c.dono_id};
    try{if(AUTH)localStorage.setItem('dichava_clin_'+AUTH.id,c.id);}catch(_){}
    normalizeDB(c.dados);
    const {data:membros}= await _SB.from('clinica_membros').select('*').eq('clinica_id',cid);
    MEMBROS=membros||[];
    hideClinicOnboarding();
    startApp();
  }catch(e){ toast('Erro ao carregar a clínica',1); mostrarClinicOnboarding(); }
}
async function refreshClinica(){
  if(!CLINICA || !_SB) return;
  if(_pendingSave){ return; } // há edição local ainda não salva não recarrega da nuvem (senão desfaz)
  try{
    const {data:c}=await _SB.from('clinicas').select('dados').eq('id',CLINICA.id).maybeSingle();
    // Reconfere DEPOIS da busca: se o profissional salvou algo enquanto a
    // resposta vinha da nuvem, não podemos sobrescrever (senão perde o registro).
    if(_pendingSave) return;
    if(c){ normalizeDB(c.dados); if(route) render(); }
  }catch(e){}
}
function startApp(){
  if(AUTH && DB && DB.config && (!DB.config._prefilled)){
    if(AUTH.nome && !DB.config.profissional) DB.config.profissional=AUTH.nome;
    DB.config._prefilled=true; save();
  }
  syncHeader();
  go('dash');
  if(!_DEMO){
    try{carregarSolicitacoes();}catch(e){}
    try{carregarAgendaCfg();}catch(e){}
    try{contarMsgsPanel();}catch(e){}
    try{iniciarWatchMsgs();}catch(e){}
    try{backfillFotoMini();}catch(e){}
    try{setTimeout(portalSync,2500);}catch(e){}
    try{carregarPortalPend();}catch(e){}
  }
  if(!localStorage.getItem('dichava_clinica_tut_'+(AUTH?AUTH.id:'local'))) setTimeout(tutStart,400);
  else if(!_DEMO) setTimeout(mostrarLGPDPro,300);
}
/* ===== Termo de responsabilidade LGPD (profissional) ===== */
function mostrarLGPDPro(){
  if(!AUTH)return;
  try{ if(localStorage.getItem('dr_lgpd_pro_'+AUTH.id)==='1')return; }catch(e){}
  openModal(`<div class="modal"><div class="modal-head"><h3>Cuidado com os dados dos pacientes</h3></div>
    <div class="modal-body" style="font-size:15px;line-height:1.6;color:var(--txs)">
      <p>Ao registrar pacientes, prontuários e documentos no Painel dichava, você atua como <b>controlador dos dados</b> dos seus pacientes, conforme a <b>LGPD (Lei nº 13.709/2018)</b>. Você se compromete a:</p>
      <ul style="margin:8px 0 0 18px;padding:0">
        <li>Usar os dados apenas para o <b>atendimento</b>, com base legal adequada;</li>
        <li>Obter <b>consentimento</b> do paciente quando necessário;</li>
        <li>Guardar tudo com <b>sigilo profissional</b>, sem compartilhamento indevido;</li>
        <li>Respeitar os direitos do paciente (acesso, correção, exclusão).</li>
      </ul>
      <p style="margin-top:10px">O dichava.app <b>armazena com segurança</b> esses dados; a responsabilidade pelo conteúdo clínico e pela relação com o paciente é sua.</p>
      <p style="margin-top:10px"><a href="/landing/profissional-lgpd.html" target="_blank" rel="noopener" style="color:var(--v);font-weight:700">Leia o termo completo</a></p>
      <label style="display:flex;gap:9px;align-items:flex-start;margin-top:14px;cursor:pointer"><input type="checkbox" id="lgpd-chk" style="margin-top:3px;flex-shrink:0"><span>Li e concordo com minha responsabilidade como controlador dos dados dos meus pacientes.</span></label>
    </div>
    <div class="modal-foot"><button class="btn" style="width:100%;justify-content:center" onclick="aceitarLGPDPro()">Concordo e continuar</button></div>
  </div>`);
}
function aceitarLGPDPro(){ if(!document.getElementById('lgpd-chk')||!document.getElementById('lgpd-chk').checked){ toast('Marque que você leu e concorda',1); return; } try{localStorage.setItem('dr_lgpd_pro_'+AUTH.id,'1');}catch(e){} closeModal(); }
// puxa alterações da equipe ao voltar pra aba
window.addEventListener('focus', ()=>{ if(CLINICA){ refreshClinica(); try{carregarSolicitacoes();}catch(e){} } });

/* =============== CRIAR / ENTRAR EM CLÍNICA =============== */
function mostrarClinicOnboarding(){ const g=$('#clinicgate'); if(g) g.classList.add('on'); }
function hideClinicOnboarding(){ const g=$('#clinicgate'); if(g) g.classList.remove('on'); }
function genCodigo(){ const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<6;i++) s+=a[Math.floor(Math.random()*a.length)]; return s; }
async function criarClinica(){
  const nome=($('#cl-nome').value||'').trim(); if(!nome){ toast('Dê um nome à clínica',1); return; }
  const btn=$('#cl-criar'); btn.disabled=true; btn.textContent='Criando…';
  try{
    // gera o id no cliente pra NÃO depender de ler de volta (RLS só libera leitura depois de virar membro)
    const cid=(self.crypto&&crypto.randomUUID)?crypto.randomUUID():('cl-'+Date.now()+'-'+Math.random().toString(16).slice(2));
    const codigo=genCodigo();
    const {error} = await _SB.from('clinicas').insert({id:cid,nome,dono_id:AUTH.id,codigo,dados:emptyDB()});
    if(error) throw error;
    const {error:e2}=await _SB.from('clinica_membros').insert({clinica_id:cid,user_id:AUTH.id,nome:AUTH.nome,papel:'dono'});
    if(e2) throw e2;
    await carregarClinica(cid,'dono');
  }catch(e){ toast('Não consegui concluir. Tenta de novo.',1); btn.disabled=false; btn.textContent='Criar clínica'; }
}
async function entrarClinica(){
  const codigo=($('#cl-codigo').value||'').trim().toUpperCase(); if(codigo.length<4){ toast('Código inválido',1); return; }
  const btn=$('#cl-entrar'); btn.disabled=true; btn.textContent='Entrando…';
  try{
    const {data:cid,error} = await _SB.rpc('entrar_clinica',{p_codigo:codigo,p_nome:AUTH.nome});
    if(error) throw error;
    if(!cid) throw new Error('código não encontrado');
    await carregarClinica(cid,'membro');
  }catch(e){ toast('Código não encontrado. Confira e tenta de novo.',1); btn.disabled=false; btn.textContent='Entrar na clínica'; }
}
function clTab(t){
  $('#cl-tab-criar').classList.toggle('on',t==='criar');
  $('#cl-tab-entrar').classList.toggle('on',t==='entrar');
  $('#cl-pane-criar').style.display=t==='criar'?'block':'none';
  $('#cl-pane-entrar').style.display=t==='entrar'?'block':'none';
}

/* =============== TUTORIAL =============== */
const TUT=[
  {ic:'',t:'Bem-vindo(a) ao seu Painel',x:'Um espaço só seu pra organizar a prática clínica: agenda, pacientes, prontuários e caixa, tudo integrado e no mesmo lugar.'},
  {ic:'',t:'Agenda inteligente',x:'Marque consultas por horário, veja o dia inteiro e navegue entre datas. O que está marcado pra hoje aparece na Visão geral automaticamente.'},
  {ic:'',t:'Pacientes & Prontuários',x:'Cadastre seus pacientes e escreva registros clínicos (anamnese, evolução, condutas) numa linha do tempo organizada por pessoa.'},
  {ic:'$',t:'Caixa automático',x:'Ao marcar uma consulta como Atendida + Paga, uma entrada é lançada no caixa sozinha. Veja faturamento, saldo e o que ainda tem a receber.'},
  {ic:'',t:'Seus dados, seu controle',x:'Tudo fica salvo com segurança, ligado à sua conta e à sua clínica. Em Configurações você exporta um backup quando quiser. Vamos começar?'},
];
let _tutI=0;
function tutStart(){ _tutI=0; renderTut(); $('#tut').classList.add('on'); }
function renderTut(){
  const s=TUT[_tutI];
  $('#tut-ic').textContent=s.ic; $('#tut-t').textContent=s.t; $('#tut-x').textContent=s.x;
  $('#tut-dots').innerHTML=TUT.map((_,i)=>`<i class="${i===_tutI?'on':''}"></i>`).join('');
  $('#tut-next').textContent=_tutI===TUT.length-1?'Começar':'Próximo';
  $('#tut-skip').style.display=_tutI===TUT.length-1?'none':'';
}
function tutNext(){ if(_tutI<TUT.length-1){_tutI++;renderTut();} else tutFim(); }
function tutFim(){ $('#tut').classList.remove('on'); try{localStorage.setItem('dichava_clinica_tut_'+(AUTH?AUTH.id:'local'),'1');}catch(e){} setTimeout(mostrarLGPDPro,300); }

/* =============== BOOT =============== */
$('#g-pw')&&$('#g-pw').addEventListener('keydown',e=>{ if(e.key==='Enter') gateLogin(); });
$('#s-pw')&&$('#s-pw').addEventListener('keydown',e=>{ if(e.key==='Enter') gateSignup(); });
// saudação acolhedora conforme o horário
(function(){ const el=document.getElementById('gate-saudacao'); if(!el)return; const h=new Date().getHours();
  el.textContent = h<6?'Boa madrugada, cuide-se também' : h<12?'Bom dia, que bom te ver' : h<18?'Boa tarde, seja bem-vinde' : 'Boa noite, obrigada por estar aqui'; })();
// splash de abertura: folhas caindo (maiores, já preenchendo a tela) + som leve + auto-hide
(function(){
  var sp=document.getElementById('psplash');
  // rouba o foco pra splash: impede o teclado/Face ID de abrir sozinho ao carregar
  try{ if(sp)sp.focus({preventScroll:true}); if(document.activeElement&&document.activeElement!==sp&&document.activeElement.blur)document.activeElement.blur(); }catch(e){}
  var box=document.getElementById('ps-leaves');
  if(box){ var leaf='<path d="M4 20c0-8 6-14 16-15C19 13 13 20 5 20"/><path d="M4 20c3-4 6-6 10-8"/>'; var h='';
    // densidade proporcional à largura: no PC (tela larga) caem mais folhas, igual à sensação do mobile
    var NLEAF=Math.max(18, Math.min(60, Math.round(18*((window.innerWidth||430)/430))));
    for(var i=0;i<NLEAF;i++){ var size=(26+Math.random()*40)|0, left=(Math.random()*100).toFixed(1), dur=(6+Math.random()*5), del=(-(Math.random()*dur)).toFixed(1), dx=((Math.random()*120-60)|0), rot=((Math.random()*360+150)|0);
      h+='<svg class="ps-leaf" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" style="left:'+left+'%;--dx:'+dx+'px;--rot:'+rot+'deg;animation-duration:'+dur.toFixed(1)+'s;animation-delay:'+del+'s">'+leaf+'</svg>'; }
    box.innerHTML=h;
  }
  // som leve (acorde suave). No iOS pode precisar de um toque — tentamos também no 1º toque.
  function chime(){ try{ var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return; var ac=new AC(); if(ac.state==='suspended')ac.resume();
    function tone(f,t,d,v){var o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(ac.destination);var n=ac.currentTime+t;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.05);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.start(n);o.stop(n+d+.02);}
    tone(587.33,0,0.55,.045); tone(880,0.13,0.7,.04); tone(1174.66,0.26,0.8,.028);
  }catch(e){} }
  chime();
  window.addEventListener('pointerdown',function once(){ chime(); window.removeEventListener('pointerdown',once); },{once:true});
  // Só inicia o login DEPOIS da splash sair — evita o iOS oferecer a senha salva (Face ID) na abertura
  if(sp){ setTimeout(function(){ try{sp.blur();}catch(e){} sp.classList.add('hide'); try{bootAuth();}catch(e){} setTimeout(function(){ if(sp.parentNode) sp.style.display='none'; },650); }, 2000); }
  else { try{bootAuth();}catch(e){} }
})();