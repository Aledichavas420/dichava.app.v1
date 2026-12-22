/* dichava.app, área do paciente: desenho das telas. Não grava nada: isso é do motor. */
const ic = n => IC[n] ? `<svg class="ic" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${IC[n]}</svg>` : '';
const BROTO = '../img/dichavaldo.svg';
const dSem = (iso, f = 'long') => { const s = new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { weekday: f }).replace('.', ''); return s[0].toUpperCase() + s.slice(1); };
const quando = iso => { const n = Math.round((new Date(iso + 'T12:00') - new Date(new Date().toDateString() + ' 12:00')) / 864e5); return n === 0 ? 'É hoje' : n === 1 ? 'É amanhã' : n > 1 ? `Faltam ${n} dias` : ''; };

/* cena do topo: manhã, tarde ou noite */
function ceu() {
  const h = new Date().getHours(), c = h < 6 || h >= 18 ? ['#2A1C57', '#4A3592', '#17452B', '#FFE08A'] : h < 12 ? ['#FFC93C', '#FFB04A', '#1F8A46', '#fff'] : ['#8FC8FF', '#5A9BE0', '#1F8A46', '#FFF3CF'], nt = h < 6 || h >= 18;
  return { cls: nt ? 'noite' : 'dia', bg: c[0], svg: `<svg viewBox="0 0 760 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${nt ? '<g fill="#fff">' + [[60, 40], [160, 84], [250, 26], [330, 100], [430, 46], [520, 90], [690, 30], [600, 24]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.500"/>`).join('') + '</g><path d="M668 30a42 42 0 1 0 32 68a50 50 0 0 1-32-68Z" fill="#FFE08A"/>' : `<circle cx="672" cy="92" r="58" fill="${c[3]}"/>`}<path d="M0 240V176C120 120 250 190 400 150S640 108 760 150V240Z" fill="${c[1]}"/><image href="${BROTO}" x="614" y="104" width="128" height="110"/><path d="M0 240V214C150 178 300 226 460 200S680 184 760 196V240Z" fill="${c[2]}"/></svg>` };
}
/* cartazes */
const P = {
  preparar: ['#A9E4EA', '#0B3B40', '<path d="M36 112V26a12 12 0 0 1 12-12h84a12 12 0 0 1 12 12v86Z" fill="#fff"/><path d="M56 42h52M56 62h68M56 82h40" stroke="#C7DDE0" stroke-width="8" stroke-linecap="round"/><g transform="rotate(34 140 76)"><rect x="130" y="16" width="20" height="74" rx="4" fill="#FFC93C"/><path d="M130 90h20l-10 20Z" fill="#2A1540"/><rect x="130" y="10" width="20" height="14" rx="4" fill="#EE5A2A"/></g>'],
  plano: ['#A6E0B1', '#0E3D23', '<path d="M0 112V84C40 62 70 96 110 78S160 60 180 68V112Z" fill="#1F8A46"/><path d="M28 112c10-28 46-16 58-36s36-10 44-34" stroke="#FFF3CF" stroke-width="10" stroke-linecap="round" fill="none" stroke-dasharray="1 17"/><path d="M132 52V10" stroke="#2A1540" stroke-width="6" stroke-linecap="round"/><path d="M135 12h36l-10 12 10 12h-36Z" fill="#EE5A2A"/>'],
  notas: ['#FFC2D9', '#5E1236', '<rect x="44" y="12" width="98" height="120" rx="12" fill="#D6437F"/><rect x="54" y="12" width="88" height="120" rx="8" fill="#fff"/><path d="M74 42h48M74 62h48M74 82h30" stroke="#F3C9DA" stroke-width="8" stroke-linecap="round"/><g stroke="#2A1540" stroke-width="6" stroke-linecap="round"><path d="M40 32h20M40 58h20M40 84h20"/></g>'],
  materiais: ['#FFDF85', '#3E2A00', '<path d="M90 34C64 16 34 16 18 24V112H162V24C146 16 116 16 90 34Z" fill="#fff"/><path d="M90 34V112" stroke="#2A1540" stroke-width="6"/><path d="M36 46q20-6 38 4M36 66q20-6 38 4M106 50q18-10 38-4M106 70q18-10 38-4" stroke="#E9D6A2" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M116 18v42l12-10 12 10V16Z" fill="#EE5A2A"/>'],
  documentos: ['#D9CBFB', '#2A1540', '<path d="M46 112V22A12 12 0 0 1 58 10H112L140 38V112Z" fill="#fff"/><path d="M112 10L140 38H122A10 10 0 0 1 112 28Z" fill="#5A41A8"/><path d="M64 44h32M64 64h58" stroke="#D9CFE6" stroke-width="8" stroke-linecap="round"/><path d="M72 88l14 13 27-28" stroke="#5A41A8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'],
  pagar: ['#FFC2B0', '#4A1608', '<path d="M24 112V46a14 14 0 0 1 14-14h104a14 14 0 0 1 14 14v66Z" fill="#EE5A2A"/><path d="M36 32L118 8a10 10 0 0 1 13 8v16Z" fill="#fff"/><path d="M156 62h-34a14 14 0 0 0 0 28h34Z" fill="#FFC93C"/><circle cx="126" cy="76" r="6" fill="#2A1540"/>']
};
const cartaz = (k, t, s, on) => `<button class="cartaz" style="background:${P[k][0]};color:${P[k][1]}" onclick="${on}"><b>${t}</b><small>${s}</small><svg viewBox="0 0 180 112" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${P[k][2]}</svg></button>`;

/* ─── login ─── */
eyeSvg = () => ic('eye');
{ const antes = renderLogin; renderLogin = function (m, p) {
  antes(m, p);
  document.querySelector('.lhero').innerHTML = `<svg viewBox="0 0 460 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="460" height="250" fill="#C9B3FB"/><circle cx="230" cy="150" r="106" fill="#FFF6DC"/><path d="M0 250V190C90 150 180 200 270 174S400 150 460 170V250Z" fill="#7A55D6"/><image href="${BROTO}" x="142" y="58" width="176" height="152"/><path d="M0 250V218C100 190 200 232 310 208S420 204 460 208V250Z" fill="#1F8A46"/></svg>`;
  document.querySelector('.lbody').insertAdjacentHTML('afterbegin', '<div class="marca">dichava<span>.app</span></div><div class="marca-s">área do paciente</div>');
}; }

/* ─── casca: cinco abas; materiais e anotações continuam a um toque ─── */
const TODAS = TABS.slice(), ICT = { sessoes: 'calendar-blank', pagamentos: 'wallet', documentos: 'file-text', ferramentas: 'compass', anotacoes: 'notebook' };
TABS.splice(0, TABS.length, ...['sessoes', 'ferramentas', 'anotacoes', 'documentos', 'pagamentos'].map(k => TODAS.find(t => t.k === k)));
TABS.find(t => t.k === 'sessoes').l = 'Início'; TABS.find(t => t.k === 'ferramentas').l = 'Cuidar'; TABS.find(t => t.k === 'anotacoes').l = 'Diário'; TABS.find(t => t.k === 'pagamentos').l = 'Valores';
renderApp = function () {
  document.body.classList.add('logged');
  $('#app').innerHTML = `<div id="topo"></div><main class="wrap" id="view"></main><nav class="tabs">${TABS.map(t => `<button class="${t.k === tab ? 'on' : ''}" onclick="setTab('${t.k}')">${ic(ICT[t.k])}<span>${t.l}</span></button>`).join('')}</nav>`;
  renderView(); if (!tutSeen()) setTimeout(tutStart, 450);
};
function topo() {
  const t = $('#topo'); if (!t) return; const d = S.dados || {}, pf = (d.prof && d.prof.nome) || '', nm = S.nome ? S.nome.split(' ')[0] : '';
  const eng = `<button class="bola" onclick="setTab('config')" aria-label="Configurações">${ic('gear-six')}</button>`;
  if (tab !== 'sessoes' || escAtual) { const T = { pagamentos: 'Pagamentos', documentos: 'Documentos', ferramentas: 'Cuidar', materiais: 'Materiais', config: 'Configurações', anotacoes: 'Diário' }; t.innerHTML = `<header class="simples"><div class="wrap">${tab === 'materiais' || tab === 'config' ? `<button class="bola" onclick="setTab('${tab === 'config' ? 'sessoes' : 'ferramentas'}')" aria-label="Voltar">${ic('caret-left-b')}</button>` : ''}<h1>${escAtual ? 'Questionário' : T[tab] || ''}</h1>${tab === 'config' ? '' : eng}</div></header>`; return; }
  const c = ceu(), h = new Date().getHours();
  t.innerHTML = `<header class="cena ${c.cls}" style="background:${c.bg}">${c.svg}<div class="wrap"><div class="cn-t"><span class="marca-p">dichava${window.DEMO_SB ? '<em>demonstração, dados fictícios</em>' : ''}</span>${eng}</div><h1>${h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}${nm ? ',<br>' + esc(nm) : ''}</h1>${pf ? `<p>Seu espaço com ${esc(pf)}</p>` : '<p>Seu espaço de acompanhamento</p>'}</div></header>`;
}
{ const antes = renderView; renderView = function () { topo(); antes(); const v = $('#view'); if (v) v.className = 'wrap v-' + tab; }; }
{ const antes = _renderEsc; _renderEsc = function () { antes(); topo(); }; }
{ const antes = setTab; setTab = function (k) { escAtual = null; antes(k); if (k === 'materiais') document.querySelectorAll('nav.tabs button')[TABS.findIndex(t => t.k === 'ferramentas')].classList.add('on'); }; }

/* ─── início ─── */
{ const linha = (s, i) => sessItem(s, true, i); viewSessoes = function () {
  const d = S.dados || {}, px = d.proximas || [], hs = d.historico || [], s = px[0]; let h = '';
  if (s) {
    const r = SESRESP[s.data], L = { confirmado: ['Presença confirmada', 'ok'], remarcar: ['Remarcação pedida', 'warn'], falta: ['Você avisou que não vai', 'err'] }[r], a = `'${s.data}','${esc(s.hora || '')}'`;
    h += `<section class="prox"><div class="px-d"><b>${fmtDia(s.data).d}</b><span>${fmtDia(s.data).m}</span></div><div class="px-t"><small>${quando(s.data) || 'Próxima sessão'}</small><h2>${dSem(s.data)}${s.hora ? `, ${esc(s.hora)}` : ''}</h2><p>${esc(s.tipo || 'Sessão')}${s.duracao ? `, ${s.duracao} minutos` : ''}</p></div>
      <div class="px-a">${L ? `<span class="pill ${L[1]}">${ic(r === 'confirmado' ? 'check-circle' : 'info')}${L[0]}</span><button class="linkbtn" onclick="responderSessao(${a},'mudar')">Mudar resposta</button>` : `<button class="btn" onclick="responderSessao(${a},'confirmado')">Vou estar lá</button><button class="btn ghost" onclick="responderSessao(${a},'remarcar')">Remarcar</button><button class="btn ghost" onclick="responderSessao(${a},'falta')">Não vou poder</button>`}</div></section>`;
  } else h += `<section class="prox vazia"><div class="px-t"><h2>Nenhuma sessão marcada</h2><p>Quando seu profissional agendar, ela aparece aqui.</p></div></section>`;
  h += contratoBannerHTML() + escBannerHTML();
  h += `<div class="sec-h">Entre uma sessão e outra</div><div class="cartazes">${cartaz('preparar', 'Preparar a sessão', 'O que quero levar', "abrirFerr('registro')")}${cartaz('plano', 'Meu plano', 'Pra hora difícil', "abrirFerr('plano')")}${cartaz('notas', 'Diário', 'Só seu, ou dividido', "setTab('anotacoes')")}${cartaz('materiais', 'Materiais', MATERIAIS.length ? `${MATERIAIS.length} do seu profissional` : 'Do seu profissional', "setTab('materiais')")}</div>`;
  if (px.length > 1) h += `<div class="sec-h">Depois dessa</div><div class="card">${px.slice(1).map(x => linha(x, true)).join('')}</div>`;
  h += `<div class="sec-h">Histórico</div>` + (hs.length ? `<div class="card">${hs.map(x => linha(x)).join('')}</div>` : '<div class="card empty">Seu histórico de sessões aparece aqui.</div>');
  if (d.atualizado_em) h += `<p class="nota">Atualizado em ${fmtData(d.atualizado_em.slice(0, 10))}</p>`;
  return h;
}; }
function abrirFerr(k) { setTab('ferramentas'); const f = $('#f-' + k); if (f) { f.open = true; setTimeout(() => f.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); } }

/* ─── cuidar ─── */
viewFerramentas = function (v) {
  const f = (k, p, t, s) => `<details class="fq" id="f-${k}"><summary style="background:${P[p][0]};color:${P[p][1]}"><span><b>${t}</b><small>${s}</small></span><svg viewBox="0 0 180 112" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${P[p][2]}</svg></summary><div class="bd" id="bd-${k}"><span class="spin dark"></span></div></details>`;
  v.innerHTML = escSecaoHTML() + `<div class="sec-h">Ferramentas do seu processo</div>` + f('registro', 'preparar', 'Preparar a próxima sessão', 'Organize o que você quer levar') + f('plano', 'plano', 'Plano de enfrentamento', 'Um mapa seu, pros momentos difíceis')
    + `<div class="sec-h">Mais apoio</div><div class="cartazes">${cartaz('materiais', 'Materiais', 'Textos e exercícios', "setTab('materiais')")}${cartaz('notas', 'Diário', 'Suas anotações', "setTab('anotacoes')")}</div><p class="nota">Precisa de ajuda agora? CVV <a href="tel:188">188</a>, 24 horas. SAMU <a href="tel:192">192</a>.</p>`;
  ['registro', 'plano'].forEach(k => { FERR[k].loaded = false; $('#f-' + k).addEventListener('toggle', function () { if (this.open) carregarFerramenta(k); }); });
};

/* ─── configurações: escolha do ícone ─── */
{ const antes = viewConfig; viewConfig = function () { return antes().replace('<div class="sec-h">Portal</div>', `<div class="sec-h">Ícone na tela inicial</div><div class="card">${ICONE.html()}</div><div class="sec-h">Portal</div>`); }; }

/* ─── tutorial: cena em vez de ícone ─── */
const TU = ['', 'pagar', 'documentos', 'plano', 'notas', ''];
{ const antes = tutRender; tutRender = function () {
  antes(); const e = document.querySelector('.tut .ic'); e.className = 'tu-c'; const k = TU[_ti], c = P[k] || ['#5A41A8'];
  e.style.background = c[0]; e.innerHTML = k ? `<svg viewBox="0 0 180 112" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${P[k][2]}</svg>` : `<img src="${BROTO}" alt="">`;
  if (_ti === 3) document.querySelector('.tut p').innerHTML = document.querySelector('.tut p').innerHTML.replace('<b>Ferramentas</b>', '<b>Cuidar</b>'); if (_ti === 1) document.querySelector('.tut p').innerHTML = document.querySelector('.tut p').innerHTML.replace('Em <b>Sessões</b>', 'No <b>Início</b>').replace('Em <b>Pagamentos</b>', 'Em <b>Valores</b>');
}; }
if (window.DEMO_SB) SB.rpc('portal_login').then(r => finishLogin(r.data, 'DEMO', 'rafael@exemplo.com')); else boot();
