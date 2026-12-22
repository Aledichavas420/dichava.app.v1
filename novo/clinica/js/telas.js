/* dichava.app, painel da clínica: desenho das telas.
   Substitui só as funções que montam HTML. Salvar, sincronizar e calcular continua no motor. */

/* ─── ícones do motor ─── */
Object.assign(CIC, { dash: ic('squares-four'), agenda: ic('calendar-blank'), pacientes: ic('users-three'), prontuarios: ic('notebook'), caixa: ic('wallet'), projecao: ic('target'), documentos: ic('file-text'), contratos: ic('scroll'), mensagens: ic('chats-circle'), perfil: ic('user-circle'), guia: ic('book-open'), rede: ic('handshake'), divulgacao: ic('megaphone'), config: ic('gear-six'), equipe: ic('users-three') });
pintarIconesClinica = () => { };
{ const t = { dash: ['Visão geral', ''], agenda: ['Agenda', ''], contratos: ['Contratos', 'Contrato terapêutico e aceite'], perfil: ['Meu perfil', 'Como você aparece no app'], config: ['Configurações', 'Clínica, horários, backup e conta'] }; Object.assign(TITLES, t); }
Object.assign(STATUS, { agendado: { l: 'Agendado', c: 'r' }, confirmado: { l: 'Confirmado', c: 's' }, atendido: { l: 'Atendido', c: 'v' }, faltou: { l: 'Faltou', c: 'e' }, cancelado: { l: 'Cancelado', c: 'g' } });

/* ─── peças ─── */
const vazio = (icone, t, x) => `<div class="card empty"><div class="big">${ic(icone)}</div><b>${t}</b>${x}</div>`;
const chipSt = s => { const st = STATUS[s] || STATUS.agendado; return `<span class="chip ${st.c}">${st.l}</span>`; };
const hm2 = h => { const [a, b] = String(h || '0:0').split(':').map(Number); return (a || 0) * 60 + (b || 0); };
const dSem = iso => new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
const mesNome = m => { const [y, k] = m.split('-').map(Number); const n = new Date(y, k - 1, 1).toLocaleDateString('pt-BR', { month: 'long' }); return n[0].toUpperCase() + n.slice(1); };
const primeiro = n => { const p = String(n || '').trim().split(/\s+/); while (p.length > 1 && /^(dr|dra|prof|profa|psic|enf)\.?$/i.test(p[0])) p.shift(); return p[0] || ''; };
const real0 = n => { const [a, b] = brl(n).split(','); return `${a}<small>,${b}</small>`; };
const linhaAg = (a, quando) => `<button class="lin" onclick="openAgendamento('${a.id}')"><span class="h">${quando || a.hora}</span>${av(pacNome(a.pacienteId))}<span class="tx"><b>${esc(pacNome(a.pacienteId))}</b><small>${esc(a.tipo)}${+a.valor ? `<span class="pr"> · ${brl(a.valor)}</span>` : ''}</small></span>${chipSt(a.status)}</button>`;

/* ─── VISÃO GERAL ─── */
function regua(hoje) {
  if (!hoje.length) return '';
  const a = Math.min(8, ...hoje.map(x => Math.floor(hm2(x.hora) / 60))), z = Math.max(19, ...hoje.map(x => Math.ceil((hm2(x.hora) + (+x.duracao || 50)) / 60)));
  const T = (z - a) * 60, p = m => ((m - a * 60) / T * 100).toFixed(2), n = new Date(), ag = n.getHours() * 60 + n.getMinutes();
  let h = ''; for (let i = a; i <= z; i++) h += `<i class="${(i - a) % 2 ? 'mei' : ''}" style="left:${p(i * 60)}%"><em>${i}h</em></i>`;
  return `<div class="regua"><div class="rg-h">${h}</div>${hoje.map(x => `<button class="rg-b st-${x.status}" style="left:${p(hm2(x.hora))}%;width:${((+x.duracao || 50) / T * 100).toFixed(2)}%" onclick="openAgendamento('${x.id}')" title="${esc(x.hora + ' ' + pacNome(x.pacienteId))}" aria-label="${esc(x.hora + ' ' + pacNome(x.pacienteId))}"><span>${esc(primeiro(pacNome(x.pacienteId)))}</span></button>`).join('')}${ag > a * 60 && ag < z * 60 ? `<div class="rg-ag" style="left:${p(ag)}%"></div>` : ''}</div>`;
}
viewDash = function () {
  const t = todayISO(), mes = t.slice(0, 7);
  const hoje = DB.agendamentos.filter(a => a.data === t && a.status !== 'cancelado').sort((a, b) => a.hora.localeCompare(b.hora));
  const soma = tp => DB.financeiro.filter(f => f.tipo === tp && f.data.startsWith(mes) && meuReg(f)).reduce((s, f) => s + +f.valor, 0);
  const ent = soma('entrada'), sai = soma('saida'), mx = Math.max(ent, sai, 1);
  const aRec = DB.agendamentos.filter(a => a.status === 'atendido' && !a.pago && meuReg(a)).reduce((s, a) => s + +a.valor, 0);
  const ativos = DB.pacientes.filter(p => (p.status || 'ativo') !== 'inativo').length;
  const prox = DB.agendamentos.filter(a => a.data > t && a.status !== 'cancelado').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 5);
  const n = new Date(), H = n.getHours(), min = H * 60 + n.getMinutes(), at = hoje.filter(a => a.status === 'atendido').length;
  const px = hoje.find(a => (a.status === 'agendado' || a.status === 'confirmado') && hm2(a.hora) + (+a.duracao || 50) > min);
  const pend = hoje.filter(a => a.status === 'agendado' || a.status === 'confirmado').length;
  const oi = H < 5 ? 'Boa madrugada' : H < 12 ? 'Bom dia' : H < 18 ? 'Boa tarde' : 'Boa noite', nm = primeiro((AUTH && AUTH.nome) || DB.config.profissional);
  const num = k => k + (k === 1 ? ' consulta' : ' consultas');
  const frase = !hoje.length ? 'Sem consultas hoje. Bom dia pra pôr prontuários e caixa em ordem.' : `${num(hoje.length)} hoje, ${at ? at + (at === 1 ? ' atendida' : ' atendidas') : 'nenhuma atendida ainda'}.`;

  const mm = t.slice(5, 7), dd = t.slice(8, 10);
  const aniv = DB.pacientes.filter(p => p.nascimento && p.nascimento.slice(5, 7) === mm).sort((a, b) => a.nascimento.slice(8, 10).localeCompare(b.nascimento.slice(8, 10)));
  const anivH = aniv.length ? `<section class="card bloco"><h3>Aniversários de ${mesNome(mes).toLowerCase()}</h3>${aniv.map(p => {
    const d = p.nascimento.slice(8, 10), tel = (p.telefone || '').replace(/\D/g, ''), nu = tel ? (tel.length <= 11 ? '55' + tel : tel) : '', id = idade(p.nascimento);
    const msg = 'Feliz aniversário, ' + (p.nome || '').split(' ')[0] + '! Que seu dia seja leve e cheio de cuidado. Um abraço.';
    return `<div class="an"><span class="an-d${d === dd ? ' hj' : ''}">${d}</span><button class="tx" onclick="openPaciente('${p.id}')"><b>${esc(p.nome)}</b><small>${d === dd ? 'é hoje' : ''}${d === dd && id != null ? ', ' : ''}${id != null ? id + ' anos' : ''}</small></button>${nu ? `<a class="btn sm ghost" href="https://wa.me/${nu}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Dar parabéns</a>` : '<small class="apag">sem telefone</small>'}</div>`;
  }).join('')}</section>` : '';

  return `<section class="hoje">
    <div class="hj-tx"><h2>${oi}, ${esc(nm)}</h2><p>${frase}</p></div>
    ${px ? `<button class="hj-px" onclick="openAgendamento('${px.id}')"><small>${hm2(px.hora) <= min ? 'agora' : 'a próxima'}</small><b>${px.hora}</b><span>${esc(pacNome(px.pacienteId))}</span></button>` : pend ? `<button class="hj-px" onclick="agendaDay=todayISO();agendaView='dia';go('agenda')"><small>já passaram</small><b>${pend}</b><span>sem marcar presença</span></button>` : `<button class="hj-px" onclick="formAgendamento(null,todayISO())"><small>agenda livre</small><b>Marcar</b><span>nova consulta</span></button>`}
    ${regua(hoje)}
  </section>
  ${portalAlertHTML()}
  <div class="duas"><div class="col">
    <section class="card bloco b-hoje"><header><h3>Agenda de hoje</h3><button class="lk" onclick="go('agenda')">Ver agenda</button></header>${hoje.length ? hoje.map(a => linhaAg(a)).join('') : '<p class="nada">Nada marcado. Aproveite o respiro.</p>'}</section>
    <section class="card bloco b-prox"><header><h3>Próximas consultas</h3></header>${prox.length ? prox.map(a => linhaAg(a, `<i>${dSem(a.data)} ${a.data.slice(8, 10)}</i>${a.hora}`)).join('') : '<p class="nada">Nada agendado à frente. Use o botão Novo para marcar.</p>'}</section>
  </div><div class="col">
    <div id="checklist-box"></div>
    <section class="card bloco grana"><header><h3>${mesNome(mes)}</h3><button class="lk" onclick="go('caixa')">Abrir caixa</button></header>
      <div class="saldo${ent - sai < 0 ? ' neg' : ''}"><small>Saldo do mês</small><b>${real0(ent - sai)}</b></div>
      <div class="bar"><span>Entradas</span><i style="--w:${ent / mx * 100}%"></i><b>${brl(ent)}</b></div>
      <div class="bar sai"><span>Saídas</span><i style="--w:${sai / mx * 100}%"></i><b>${brl(sai)}</b></div>
      <div class="par"><button onclick="abrirAReceber()"><b>${brl(aRec)}</b><small>a receber</small></button><button onclick="go('pacientes')"><b>${ativos}</b><small>${ativos === 1 ? 'paciente ativo' : 'pacientes ativos'}</small></button></div>
    </section>
    ${anivH}
  </div></div>`;
};

/* ─── AGENDA: calendário de verdade, com bloco do tamanho da consulta ─── */
let agTudo = false;
const PXH = 64;
function faixaH(ls) { return agTudo ? [5, 24] : [Math.min(8, ...ls.map(x => Math.floor(hm2(x.hora) / 60))), Math.max(20, ...ls.map(x => Math.ceil((hm2(x.hora) + (+x.duracao || 50)) / 60)))]; }
function novoAs(dia, hora) { formAgendamento(null, dia); const h = $('#f-hora'); if (h) h.value = hora; }
function colunaDia(dia, ls, a, z, curto) {
  const it = ls.map(x => ({ x, i: hm2(x.hora), f: hm2(x.hora) + Math.max(+x.duracao || 50, 20) })).sort((p, q) => p.i - q.i || p.f - q.f);
  let g = [], fim = -1; const fecha = () => { const k = []; g.forEach(o => { let c = k.findIndex(e => e <= o.i); if (c < 0) c = k.length; k[c] = o.f; o.c = c; }); g.forEach(o => o.n = k.length); g = []; };
  it.forEach(o => { if (g.length && o.i >= fim) { fecha(); fim = -1; } g.push(o); fim = Math.max(fim, o.f); }); fecha();
  let cel = ''; for (let h = a; h < z; h++) cel += `<button class="cd-h" onclick="novoAs('${dia}','${String(h).padStart(2, '0')}:00')" aria-label="Marcar às ${h}h"></button>`;
  const n = new Date(), ag = n.getHours() * 60 + n.getMinutes();
  return `<div class="cd" style="height:${(z - a) * PXH}px">${cel}${it.map(({ x, i, f, c, n }) => {
    const ok = x.solicId && PRESENCAS[x.solicId] === 'confirmada', al = (f - i) / 60 * PXH - 4;
    return `<button class="bl st-${x.status}${al < 44 ? ' fino' : ''}" style="top:${(i - a * 60) / 60 * PXH + 2}px;height:${Math.max(al, 26)}px;left:calc(${c / n * 100}% + 3px);width:calc(${100 / n}% - 6px)" onclick="openAgendamento('${x.id}')"><b>${esc(curto ? primeiro(pacNome(x.pacienteId)) : pacNome(x.pacienteId))}${ok ? ic('check-circle') : ''}</b><small>${x.hora}${curto ? '' : ` · ${esc(x.tipo)} · ${STATUS[x.status].l}${+x.valor ? ' · ' + brl(x.valor) : ''}${MEMBROS.length > 1 && x.profNome ? ' · ' + esc(x.profNome) : ''}${ok ? ' · presença confirmada' : ''}`}</small></button>`;
  }).join('')}${dia === todayISO() && ag > a * 60 && ag < z * 60 ? `<div class="cd-ag" style="top:${(ag - a * 60) / 60 * PXH}px"></div>` : ''}</div>`;
}
const horasCol = (a, z) => `<div class="hs" style="height:${(z - a) * PXH}px">${Array.from({ length: z - a }, (_, i) => `<span style="top:${i * PXH}px">${a + i}h</span>`).join('')}</div>`;
const btTudo = () => `<button class="lk" onclick="agTudo=!agTudo;render()">${agTudo ? 'Só o horário comercial' : 'Mostrar das 5h às 24h'}</button>`;
viewAgendaDia = function () {
  const ls = DB.agendamentos.filter(a => a.data === agendaDay), [a, z] = faixaH(ls);
  return `<div class="card cal1">${horasCol(a, z)}${colunaDia(agendaDay, ls, a, z)}</div><div class="cal-pe"><span>${ls.length ? '' : 'Dia livre. '}Toque num horário vazio para marcar.</span>${btTudo()}</div>`;
};
viewAgendaSemana = function () {
  const s = weekStartISO(agendaDay), ds = Array.from({ length: 7 }, (_, i) => addDaysISO(s, i)), W = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], t = todayISO();
  const doDia = d => DB.agendamentos.filter(a => a.data === d).sort((p, q) => p.hora.localeCompare(q.hora)), [a, z] = faixaH(ds.flatMap(doDia));
  const cab = (d, i) => `<button class="wc${d === t ? ' hj' : ''}" onclick="agendaDay='${d}';setAgendaView('dia')"><small>${W[i]}</small><b>${+d.slice(8, 10)}</b></button>`;
  return `<div class="card cal7"><div></div>${ds.map(cab).join('')}${horasCol(a, z)}${ds.map(d => colunaDia(d, doDia(d), a, z, 1)).join('')}</div>
    <div class="cal-l">${ds.map((d, i) => { const l = doDia(d); return `<section>${cab(d, i)}<div class="card">${l.length ? l.map(x => linhaAg(x)).join('') : `<button class="lin livre" onclick="novoAs('${d}','09:00')">livre ${ic('plus-b')}</button>`}</div></section>`; }).join('')}</div>
    <div class="cal-pe"><span></span>${btTudo()}</div>`;
};
viewAgendaMes = function () {
  const W = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], m = agendaDay.slice(0, 7), st = weekStartISO(m + '-01'), t = todayISO(); let c = '';
  for (let i = 0; i < 42; i++) {
    const d = addDaysISO(st, i); if (i === 35 && d.slice(0, 7) !== m) break;
    const l = DB.agendamentos.filter(a => a.data === d && a.status !== 'cancelado').sort((p, q) => p.hora.localeCompare(q.hora));
    c += `<button class="mc${d.slice(0, 7) === m ? '' : ' off'}${d === t ? ' hj' : ''}" onclick="agendaDay='${d}';setAgendaView('dia')"><b>${+d.slice(8, 10)}</b>${l.slice(0, 3).map(x => `<span class="mp st-${x.status}">${x.hora} ${esc(primeiro(pacNome(x.pacienteId)))}</span>`).join('')}${l.length > 3 ? `<small>mais ${l.length - 3}</small>` : ''}${l.length ? `<em>${l.length}</em>` : ''}</button>`;
  }
  return `<div class="card mes">${W.map(w => `<div class="mw">${w}</div>`).join('')}${c}</div>`;
};
viewAgenda = function () {
  const v = agendaView, s = weekStartISO(agendaDay), f = addDaysISO(s, 6), c = i => `${+i.slice(8, 10)} de ${mesNome(i.slice(0, 7)).toLowerCase().slice(0, 3)}`;
  const lab = v === 'semana' ? `${c(s)} a ${c(f)}` : v === 'mes' ? mesLabel(agendaDay) : (agendaDay === todayISO() ? 'Hoje, ' : '') + fmtDateLong(agendaDay);
  return `<div class="toolbar ag-tb"><div class="daynav"><button aria-label="Período anterior" class="icon-btn" onclick="shiftAgenda(-1)">${ic('caret-left-b')}</button><button aria-label="Próximo período" class="icon-btn" onclick="shiftAgenda(1)">${ic('caret-right-b')}</button><label class="dt"><b>${lab}</b>${ic('caret-down-b')}<input type="date" aria-label="Ir para a data" value="${agendaDay}" onchange="if(this.value){agendaDay=this.value;render()}" onclick="try{this.showPicker()}catch(e){}"></label></div>
      <button class="btn sm ghost" onclick="agendaDay=todayISO();render()">Hoje</button>
      <div class="seg">${[['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']].map(([k, l]) => `<button class="segb${v === k ? ' on' : ''}" onclick="setAgendaView('${k}')">${l}</button>`).join('')}</div></div>`
    + solicitacoesBanner() + (v === 'semana' ? viewAgendaSemana() : v === 'mes' ? viewAgendaMes() : viewAgendaDia());
};

/* ─── PACIENTES ─── */
viewPacientes = function () {
  const q = filtroPaciente.toLowerCase(), t = todayISO(), ina = p => (p.status || 'ativo') === 'inativo';
  const nA = DB.pacientes.filter(p => !ina(p)).length, nI = DB.pacientes.length - nA, S = _pacSelMode;
  const list = DB.pacientes.filter(p => _pacStatus === 'todos' ? true : (_pacStatus === 'inativo' ? ina(p) : !ina(p)))
    .filter(p => !q || p.nome.toLowerCase().includes(q) || (p.telefone || '').includes(q) || (p.email || '').toLowerCase().includes(q)).sort((a, b) => a.nome.localeCompare(b.nome));
  _pacVisIds = list.map(p => p.id);
  const todos = _pacVisIds.length > 0 && _pacVisIds.every(id => _pacSel[id]), nL = (DB.lixeira || []).length;
  const rows = list.map(p => {
    const ag = DB.agendamentos.filter(a => a.pacienteId === p.id);
    const ul = ag.filter(a => a.status === 'atendido').sort((a, b) => b.data.localeCompare(a.data))[0], px = ag.filter(a => a.data >= t && a.status !== 'cancelado').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))[0], id = idade(p.nascimento);
    const tg = (p.tags || []).filter(x => x.toLowerCase() !== 'ativo');
    return `<button class="lin pc${ina(p) ? ' ina' : ''}${S && _pacSel[p.id] ? ' sel' : ''}" onclick="${S ? `togglePacSel('${p.id}')` : `openPaciente('${p.id}')`}">${S ? `<span class="cx">${_pacSel[p.id] ? ic('check-b') : ''}</span>` : ''}${av(p.nome)}<span class="tx"><b>${esc(p.nome)}</b><small>${id != null ? id + ' anos · ' : ''}${esc(p.telefone || 'sem telefone')}</small></span>
      <span class="pc-d"><small>Última</small>${ul ? fmtDate(ul.data).slice(0, 5) : 'nenhuma'}</span><span class="pc-d px"><small>Próxima</small>${px ? `${px.data === t ? 'hoje' : fmtDate(px.data).slice(0, 5)}, ${px.hora}` : 'sem data'}</span>
      <span class="pc-t">${ina(p) ? '<span class="chip g">Inativo</span>' : ''}${tg.map(x => `<span class="chip r">${esc(x)}</span>`).join('')}</span></button>`;
  }).join('');
  const f = (k, l, n) => `<button class="segb${_pacStatus === k ? ' on' : ''}" onclick="setPacStatus('${k}')">${l} <em>${n}</em></button>`;
  return `<div class="toolbar"><div class="search">${ic('magnifying-glass-b')}<input id="busca-pac" placeholder="Buscar por nome, telefone ou e-mail" value="${esc(filtroPaciente)}" oninput="filtroPaciente=this.value;debouncedPac()"></div>
      <div class="seg">${f('todos', 'Todos', nA + nI)}${f('ativo', 'Ativos', nA)}${f('inativo', 'Inativos', nI)}</div>
      ${DB.pacientes.length ? `<button class="btn ghost sm" onclick="togglePacMode()">${S ? 'Cancelar' : 'Selecionar'}</button>` : ''}${nL ? `<button class="btn ghost sm" onclick="abrirLixeira()">${ic('trash')}Lixeira (${nL})</button>` : ''}</div>
    ${S ? `<div class="selbar"><b>${pacSelCount()} selecionado${pacSelCount() === 1 ? '' : 's'}</b><button class="lk" onclick="togglePacSelAll()">${todos ? 'Limpar' : 'Selecionar todos'}</button><button class="btn danger sm" onclick="excluirPacientesSelecionados()"${pacSelCount() ? '' : ' disabled'}>Excluir</button></div>` : ''}
    ${list.length ? `<div class="card lista">${rows}</div>` : `<div class="card empty"><div class="big">${ic('users-three')}</div><b>${filtroPaciente ? 'Nenhum resultado' : 'Seus pacientes aparecem aqui'}</b>${filtroPaciente ? 'Tente outro termo.' : 'Cadastre o primeiro ou compartilhe seu link de agendamento pra começar a receber solicitações.'}${filtroPaciente ? '' : `<div class="acoes"><button class="btn" onclick="formPaciente()">Cadastrar paciente</button>${CLINICA ? '<button class="btn ghost" onclick="compartilharMeuLink()">Compartilhar meu link</button>' : ''}</div>`}</div>`}`;
};
/* a busca redesenha a lista: devolve o cursor ao campo */
debouncedPac = function () { clearTimeout(_pacT); _pacT = setTimeout(() => { if (route !== 'pacientes') return; const e = document.activeElement, eu = e && e.id === 'busca-pac', p = eu ? e.selectionStart : 0; render(); if (eu) { const n = $('#busca-pac'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) { } } } }, 200); };

/* ─── FICHA DO PACIENTE ─── */
const FREQ = { semanal: 'Semanal', quinzenal: 'Quinzenal', mensal: 'Mensal', avulsa: 'Avulsa' };
const lista2 = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
openPaciente = function (id) {
  const p = pac(id); if (!p) return;
  const t = todayISO(), ags = DB.agendamentos.filter(a => a.pacienteId === id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora)), n = prontsDoPac(id).length, id_ = idade(p.nascimento), ina = (p.status || 'ativo') === 'inativo', c = corDe(p.nome);
  const px = ags.filter(a => a.data >= t && (a.status === 'agendado' || a.status === 'confirmado')).pop(), at = ags.filter(a => a.status === 'atendido'), fa = ags.filter(a => a.status === 'faltou').length, dv = at.filter(a => !a.pago && meuReg(a)).reduce((s, a) => s + +a.valor, 0);
  const tel = (p.telefone || '').replace(/\D/g, ''), wa = tel.length >= 10 ? (tel.length <= 11 ? '55' + tel : tel) : '';
  const cont = `${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">${ic('whatsapp-logo')}WhatsApp</a>` : ''}${tel ? `<a href="tel:${tel}">${ic('phone')}Ligar</a>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}">${ic('envelope-simple')}E-mail</a>` : ''}`;
  const vl = p.valorSessao != null && p.valorSessao !== '' ? brl(+p.valorSessao) + (p.cobranca === 'mensalidade' ? `, mensalidade no dia ${+p.vencimentoDia || 5}` : p.cobranca === 'pacote' ? ', pacote' : ' por sessão') : '';
  const D = [['Telefone', p.telefone, 'phone'], ['E-mail', p.email, 'envelope-simple'], ['Nascimento', p.nascimento && fmtDate(p.nascimento), 'calendar-blank'], ['Frequência', p.frequencia && (FREQ[p.frequencia] || p.frequencia), 'arrows-clockwise'], ['Valor', vl, 'currency-circle-dollar'], ['Pagamento', p.formaPagamento && (PAG[p.formaPagamento] || p.formaPagamento), 'wallet'], ['CPF', p.cpf, 'identification-card'], ['Endereço', p.endereco, 'map-pin']];
  const tem = D.filter(d => d[1]), falta = D.filter(d => !d[1]).map(d => d[0] === 'CPF' ? 'CPF' : d[0].toLowerCase()), tags = (p.tags || []).filter(x => x.toLowerCase() !== 'ativo');
  const ac = (i, l, f, k = '') => `<button class="fa-b${k}" onclick="${f}">${ic(i)}<span>${l}</span></button>`;
  openModal(`<div class="modal wide fichap"><div class="fp-top" style="background:${c[0]};color:${c[1]}"><button aria-label="Fechar" class="icon-btn" onclick="closeModal()">${ic('x-b')}</button>
      <span class="fp-av">${initials(p.nome)}</span><h3>${esc(p.nome)}</h3><p>${[id_ != null ? id_ + ' anos' : '', ina ? 'fora de acompanhamento' : 'em acompanhamento', ...tags.map(esc)].filter(Boolean).join(' · ')}</p>${cont ? `<div class="fp-ct">${cont}</div>` : ''}</div>
    <div class="modal-body">
      ${px ? `<button class="fp-px" onclick="closeModal();openAgendamento('${px.id}')"><span class="fp-dt"><b>${px.data.slice(8)}</b>${mesNome(px.data.slice(0, 7)).slice(0, 3).toLowerCase()}</span><span class="tx"><small>Próxima sessão</small><b>${px.data === t ? 'Hoje' : dSem(px.data)[0].toUpperCase() + dSem(px.data).slice(1)}, ${px.hora}</b><small>${esc(px.tipo)}</small></span>${chipSt(px.status)}</button>`
      : `<button class="fp-px sem" onclick="closeModal();formAgendamento(null,todayISO(),'${id}')"><span class="tx"><b>Sem próxima sessão</b><small>Toque para marcar</small></span>${ic('plus-b')}</button>`}
      <div class="fa">${ac('calendar-check', 'Agendar', `closeModal();formAgendamento(null,todayISO(),'${id}')`)}${ac('note-pencil', 'Escrever registro', `closeModal();formProntuario('${id}')`)}${ac('notebook', `Prontuário${n ? ` (${n})` : ''}`, `closeModal();prontSelPaciente='${id}';go('prontuarios')`)}${ac('pencil-simple', 'Editar cadastro', `closeModal();formPaciente('${id}')`)}</div>
      ${ags.length ? `<div class="fp-n"><div><b>${at.length}</b><small>${at.length === 1 ? 'sessão feita' : 'sessões feitas'}</small></div><div><b>${fa}</b><small>${fa === 1 ? 'falta' : 'faltas'}</small></div><div class="${dv ? 'dv' : ''}"><b>${dv ? brl(dv) : 'Em dia'}</b><small>${dv ? 'a receber' : 'pagamentos'}</small></div></div>` : ''}
      ${p.obs ? `<div class="fp-obs">${ic('lightbulb')}<p>${esc(p.obs)}</p></div>` : ''}
      ${p.emergNome || p.emergTel ? `<div class="fp-em">${ic('lifebuoy')}<span class="tx"><small>Emergência${p.emergParen ? `, ${esc(p.emergParen)}` : ''}</small><b>${esc(p.emergNome || 'Sem nome')}</b></span>${p.emergTel ? `<a class="btn sm" href="tel:${esc(p.emergTel.replace(/[^0-9+]/g, ''))}">${esc(p.emergTel)}</a>` : ''}</div>` : ''}
      <h4>Dados</h4><dl class="fp-d">${tem.map(d => `<div>${ic(d[2])}<dt>${d[0]}</dt><dd>${esc(d[1])}</dd></div>`).join('')}</dl>
      ${falta.length ? `<button class="fp-f" onclick="closeModal();formPaciente('${id}',1)"><span>Ainda sem ${lista2(falta)}.</span><b>Completar</b></button>` : ''}
      ${portalSecHTML(p)}
      <h4>Histórico</h4>${ags.length ? `<div class="fp-h">${ags.map(x => `<button class="lin" onclick="closeModal();openAgendamento('${x.id}')"><span class="h"><i>${x.hora}</i>${fmtDate(x.data).slice(0, 5)}</span><span class="tx"><b>${esc(x.tipo)}</b><small>${+x.valor ? brl(x.valor) + (x.status === 'atendido' ? (x.pago ? ', pago' : ', em aberto') : '') : fmtDate(x.data).slice(6)}</small></span>${chipSt(x.status)}</button>`).join('')}</div>` : '<p class="nada">Nenhuma consulta ainda.</p>'}
      <button class="lk fp-in" onclick="togglePacStatus('${id}')">${ina ? 'Reativar paciente' : 'Marcar como inativo'}</button>
    </div></div>`);
  if (p.portal && p.portal.ativo) portalCarregarPend(id);
};
{ const antes = portalSecHTML; portalSecHTML = function (p) {
  if (p.portal && p.portal.ativo) return `<section class="fp-pt on">${antes(p)}</section>`;
  const em = p.email && p.email.trim();
  return `<section class="fp-pt"><div><h4>Área do paciente</h4><p>${em ? `${esc(primeiro(p.nome))} confirma sessões, pede documentos e prepara o que quer levar. Entra com um código e o e-mail.` : 'Cadastre o e-mail para liberar o acesso.'}</p>${em ? `<button class="btn sm" id="pt-ativar" onclick="portalAtivar('${p.id}')">Liberar acesso</button>` : `<button class="btn sm" onclick="closeModal();formPaciente('${p.id}')">Cadastrar e-mail</button>`}</div><svg viewBox="0 0 120 130" aria-hidden="true"><rect x="26" y="8" width="72" height="134" rx="15" fill="#2A1540"/><rect x="33" y="18" width="58" height="120" rx="8" fill="#fff"/><path d="M33 26a8 8 0 0 1 8-8h42a8 8 0 0 1 8 8v24H33Z" fill="#FFC93C"/><rect x="40" y="42" width="44" height="32" rx="7" fill="#fff" stroke="#2A1540" stroke-width="3"/><path d="M52 58l7 7 13-14" fill="none" stroke="#1F8A46" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="84" width="20" height="26" rx="6" fill="#A6E0B1"/><rect x="64" y="84" width="20" height="26" rx="6" fill="#FFC2D9"/></svg></section>`;
}; }

/* ─── CADASTRO: o essencial aberto, o resto em blocos ─── */
const opc = (id, l, v, ex = '') => `<div class="opc" data-p="${id}">${l.map(([k, n]) => `<button type="button" class="${k === v ? 'on' : ''}" aria-pressed="${k === v}" onclick="opcSel(this,'${k}')">${n}</button>`).join('')}</div><select id="${id}" class="hide" ${ex}>${l.map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
function opcSel(b, k) { const d = b.parentElement, s = $('#' + d.dataset.p); s.value = k; [...d.children].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); s.dispatchEvent(new Event('change')); resumos(); }
function resumos() {
  const g = i => { const e = $('#' + i); return e ? e.value.trim() : ''; }, tx = i => { const e = $('#' + i); return e && e.value ? e.selectedOptions[0].text : ''; };
  const R = { at: [tx('f-freq'), g('f-valorsess') ? brl(+g('f-valorsess')) : '', tx('f-formapg')], em: [g('f-emnome'), g('f-empar')], dc: [g('f-cpf'), g('f-end')], ob: [g('f-tags'), g('f-obs')] };
  for (const k in R) { const e = $('#rs-' + k); if (e) { const v = R[k].filter(x => x && x !== '-').join(', '); e.textContent = v || 'opcional'; e.classList.toggle('tem', !!v); } }
  const n = g('f-nome'), a = $('#fc-av'); if (a) { const c = corDe(n); a.textContent = n ? initials(n) : ''; a.style.background = n ? c[0] : ''; a.style.color = n ? c[1] : ''; if (!n) a.innerHTML = ic('user'); }
}
formPaciente = function (id, tudo) {
  const p = id ? pac(id) : { nome: '', tags: [] }, op = tudo || innerWidth > 860 ? 'open' : '', cb = p.cobranca === 'pacote' || p.cobranca === 'mensalidade' ? p.cobranca : 'avulso';
  const F = (i, l, v, x = '') => `<div class="field"><label for="${i}">${l}</label><input id="${i}" value="${esc(v || '')}" ${x}></div>`;
  const B = (k, i, t, h) => `<details class="blc" ${op}><summary>${ic(i)}<span><b>${t}</b><small id="rs-${k}"></small></span>${ic('caret-down-b')}</summary><div>${h}</div></details>`;
  openModal(`<div class="modal fcad"><div class="modal-head"><span class="avatar" id="fc-av"></span><h3>${id ? 'Editar cadastro' : 'Novo paciente'}</h3><button aria-label="Fechar" class="icon-btn" onclick="closeModal()">${ic('x-b')}</button></div>
    <div class="modal-body">
      ${F('f-nome', 'Nome completo', p.nome, 'placeholder="Como a pessoa quer ser chamada" required')}
      <div class="row2">${F('f-tel', 'Telefone', p.telefone, 'type="tel" inputmode="tel" placeholder="(00) 00000-0000"')}${F('f-nasc', 'Nascimento', p.nascimento, 'type="date"')}</div>
      ${F('f-email', 'E-mail', p.email, 'type="email" inputmode="email" placeholder="Libera a área do paciente"')}
      <div class="field"><label>Situação</label>${opc('f-status', [['ativo', 'Em acompanhamento'], ['inativo', 'Inativo']], (p.status || 'ativo') === 'inativo' ? 'inativo' : 'ativo')}</div>
      ${B('at', 'calendar-check', 'Atendimento e valores', `<div class="field"><label>Frequência</label>${opc('f-freq', [['semanal', 'Semanal'], ['quinzenal', 'Quinzenal'], ['mensal', 'Mensal'], ['avulsa', 'Avulsa'], ['', 'A definir']], p.frequencia || '')}</div>
        <div class="field"><label>Cobrança</label>${opc('f-cobranca', [['avulso', 'Por sessão'], ['pacote', 'Pacote'], ['mensalidade', 'Mensalidade']], cb, 'onchange="_cobToggle()"')}</div>
        <div class="row2"><div class="field"><label id="lbl-valorsess" for="f-valorsess">Valor (R$)</label><input id="f-valorsess" type="number" inputmode="decimal" step="0.01" min="0" value="${p.valorSessao != null && p.valorSessao !== '' ? esc(p.valorSessao) : ''}" placeholder="180"></div>
        <div class="field"><label for="f-formapg">Forma de pagamento</label><select id="f-formapg">${Object.entries(PAG).map(([k, v]) => `<option value="${k}" ${k === (p.formaPagamento || '') ? 'selected' : ''}>${k ? v : 'A definir'}</option>`).join('')}</select></div></div>
        <div class="field" id="wrap-venc" style="display:none"><label>Vencimento</label>${opc('f-venc', [['5', 'Dia 5'], ['10', 'Dia 10'], ['20', 'Dia 20']], ['5', '10', '20'].includes(String(p.vencimentoDia)) ? String(p.vencimentoDia) : '5')}</div>
        <p class="dica">Valor e forma já entram sozinhos ao agendar. Semanal e quinzenal sugerem a série de sessões.</p>`)}
      ${B('em', 'lifebuoy', 'Contato de emergência', `${F('f-emnome', 'Nome', p.emergNome, 'placeholder="Quem avisar"')}<div class="row2">${F('f-emtel', 'Telefone', p.emergTel, 'type="tel" inputmode="tel" placeholder="(00) 00000-0000"')}${F('f-empar', 'Vínculo', p.emergParen, 'placeholder="Mãe, amigo, cônjuge"')}</div>`)}
      ${B('dc', 'identification-card', 'Documento e endereço', F('f-cpf', 'CPF', p.cpf, 'inputmode="numeric" placeholder="Usado nos recibos"') + F('f-end', 'Endereço', p.endereco))}
      ${B('ob', 'note-pencil', 'Observações e etiquetas', `<div class="field"><label for="f-obs">Observações</label><textarea id="f-obs" placeholder="Alergias, condições, combinados">${esc(p.obs || '')}</textarea></div>${F('f-tags', 'Etiquetas, separadas por vírgula', (p.tags || []).join(', '), 'placeholder="casal, retorno"')}`)}
      ${id ? `<button class="lk exc" onclick="delPaciente('${id}')">${ic('trash')}Mover para a lixeira</button>` : ''}
    </div><div class="modal-foot"><button class="btn ghost" onclick="closeModal()">Cancelar</button><button class="btn" onclick="savePaciente('${id || ''}')">Salvar</button></div></div>`);
  $('.fcad').addEventListener('input', resumos); $('#f-formapg').addEventListener('change', resumos); _cobToggle(); resumos();
  if (!id) setTimeout(() => { const e = $('#f-nome'); if (e) e.focus(); }, 50);
};

/* ─── PRONTUÁRIOS ─── */
{ const antes = viewProntuarios; viewProntuarios = function () {
  if (prontSelPaciente && pac(prontSelPaciente)) return antes();
  const l = DB.pacientes.map(p => ({ p, r: prontsDoPac(p.id).sort((a, b) => b.data.localeCompare(a.data)) })).sort((a, b) => a.p.nome.localeCompare(b.p.nome));
  return l.length ? `<div class="fichas">${l.map(({ p, r }) => `<button class="ficha" onclick="prontSelPaciente='${p.id}';render()"><span class="aba" style="background:${corDe(p.nome)[0]}"></span><span class="fi">${av(p.nome)}<b>${esc(p.nome)}</b><small>${r.length ? `${r.length} registro${r.length > 1 ? 's' : ''}, último em ${fmtDate(r[0].data).slice(0, 5)}` : 'sem registros ainda'}</small></span></button>`).join('')}</div>` : vazio('notebook', 'Sem pacientes', 'Cadastre em Pacientes primeiro.');
}; }

/* ─── CAIXA ─── */
viewCaixa = function () {
  const mv = DB.financeiro.filter(f => f.data.startsWith(caixaMes) && meuReg(f)).sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm - a.criadoEm);
  const s = t => mv.filter(f => f.tipo === t).reduce((x, f) => x + +f.valor, 0), ent = s('entrada'), sai = s('saida'), mx = Math.max(ent, sai, 1);
  const aRec = DB.agendamentos.filter(a => a.status === 'atendido' && !a.pago && meuReg(a)).reduce((x, a) => x + +a.valor, 0), pf = {};
  mv.filter(f => f.tipo === 'entrada').forEach(f => { pf[f.formaPagamento || ''] = (pf[f.formaPagamento || ''] || 0) + +f.valor; });
  let dia = '';
  const li = mv.slice(0, _caixaShow).map(f => {
    const c = f.data !== dia ? `<div class="dia-h">${dSem(dia = f.data)}, ${fmtDate(f.data).slice(0, 5)}</div>` : '', e = f.tipo === 'entrada';
    return `${c}<div class="lin mv"><span class="mv-i ${e ? 'e' : 's'}">${ic(e ? 'arrow-down-b' : 'arrow-up-b')}</span><span class="tx"><b>${esc(f.descricao || f.categoria)}</b><small>${[f.categoria && f.descricao ? esc(f.categoria) : '', f.formaPagamento ? esc(PAG[f.formaPagamento] || f.formaPagamento) : ''].filter(Boolean).join(' · ')}</small></span><b class="val ${e ? 'e' : ''}">${e ? '+' : '-'} ${brl(f.valor).replace('R$ ', '')}</b><button class="icon-btn lx" aria-label="Excluir" title="Excluir" onclick="delFinanceiro('${f.id}')">${ic('trash')}</button></div>`;
  }).join('');
  const falta = mv.length - _caixaShow;
  return `<div class="toolbar"><div class="daynav"><button aria-label="Mês anterior" class="icon-btn" onclick="shiftMes(-1)">${ic('caret-left-b')}</button><button aria-label="Próximo mês" class="icon-btn" onclick="shiftMes(1)">${ic('caret-right-b')}</button><b>${mesNome(caixaMes)} de ${caixaMes.slice(0, 4)}</b></div><span class="grow"></span>
      <button class="btn ghost sm" onclick="baixarCaixaCSV()">${ic('download-simple')}CSV</button><button class="btn ghost sm" onclick="formFinanceiro('saida')">${ic('minus-b')}Saída</button><button class="btn sm" onclick="formFinanceiro('entrada')">${ic('plus-b')}Entrada</button></div>
    ${ehEquipe() ? `<div class="aviso">${ic('lock-key')}<span>Seu caixa é <b>privado</b>: cada profissional vê só o próprio financeiro. A agenda e os pacientes são compartilhados com a equipe.</span></div>` : ''}
    <section class="cofre"><div class="saldo${ent - sai < 0 ? ' neg' : ''}"><small>Saldo de ${mesNome(caixaMes).toLowerCase()}</small><b>${real0(ent - sai)}</b></div>
      <div class="cf-b"><div class="bar"><span>Entradas</span><i style="--w:${ent / mx * 100}%"></i><b>${brl(ent)}</b></div><div class="bar sai"><span>Saídas</span><i style="--w:${sai / mx * 100}%"></i><b>${brl(sai)}</b></div>
      ${Object.keys(pf).length ? `<p class="formas">${Object.entries(pf).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${!k || PAG[k] === '-' ? 'Sem forma' : esc(PAG[k] || k)} <b>${brl(v)}</b>`).join('<span></span>')}</p>` : ''}</div>
      <button class="cf-r" onclick="abrirAReceber()"><small>A receber</small><b>${brl(aRec)}</b><span>${aRec > 0 ? 'Dar baixa' : 'Tudo em dia'}</span></button></section>
    <div class="duas"><div class="col"><div class="sec-title">Movimentações</div>
    ${mv.length ? `<div class="card lista">${li}${falta > 0 ? `<button class="mais-l" onclick="caixaMais()">Mostrar mais ${falta}</button>` : _caixaShow > 10 ? '<button class="mais-l" onclick="_caixaShow=10;render()">Mostrar menos</button>' : ''}</div>` : vazio('wallet', 'Sem movimentações neste mês', 'Consultas atendidas e marcadas como pagas entram aqui automaticamente.')}</div>
    <div class="col">${relatorioFinanceiro()}${caixaExtras()}</div></div>`;
};

/* ─── DOCUMENTOS ─── */
{ const antes = viewDocumentos; viewDocumentos = function () {
  const g = `<div class="cartazes">${DOC_TIPOS.map(t => { const c = CARTAZ_DOC[t.k] || CARTAZ_DOC.parecer; return `<button class="cartaz" style="background:${c[0]};color:${c[1]}" onclick="formDocumento('${t.k}')"><b>${t.nome}</b><small>${t.desc}</small>${c[2]}</button>`; }).join('')}</div>`;
  return antes().replace(/<div class="sec-title"[^>]*>Emitir documento<\/div>\s*<div class="doc-grid">[\s\S]*?<\/div>/, g);
}; }

/* ─── REDE e GUIA: ícones do mesmo conjunto ─── */
Object.assign(REDEIC, { rede: ic('handshake'), interv: ic('users-three'), rodas: ic('chats-circle'), eventos: ic('calendar-check'), cursos: ic('compass'), guia: ic('compass'), biblio: ic('books'), biblioteca: ic('books') });
{ const IG = { agenda: 'calendar-blank', pacientes: 'users-three', prontuarios: 'notebook', caixa: 'wallet', projecao: 'target', documentos: 'file-text', contratos: 'scroll', mensagens: 'chats-circle', escalas: 'chart-bar', portal: 'device-mobile', perfil: 'user-circle', divulgacao: 'megaphone', rede: 'handshake', backup: 'cloud-check', config: 'gear-six' }, C = ['#A9E4EA', '#A6E0B1', '#D9CBFB', '#FFDF85', '#FFC2B0', '#BFE0FF', '#FFC2D9'];
  GUIA_TOOLS.forEach((t, i) => { if (IG[t.id]) { t.cor = C[i % C.length]; t.ic = `<g transform="scale(.09375)" fill="#2A1540" stroke="none">${IC[IG[t.id]]}</g>`; } }); }

/* ─── CONFIGURAÇÕES: escolha do ícone ─── */
{ const antes = viewConfig; viewConfig = function () {
  const h = antes(), i = h.lastIndexOf('<div class="card"', h.indexOf('>Notificações</div>'));
  return h.slice(0, i) + `<div class="card"><div class="sec-title">Ícone na tela inicial</div><p style="color:var(--txs);margin-bottom:14px">A letra é a mais discreta. Toque para escolher.</p>${ICONE.html()}</div>` + h.slice(i);
}; }

/* ─── MENU MAIS (celular) ─── */
abrirMaisMenu = function () {
  const g = [[['prontuarios', 'Prontuários'], ['caixa', 'Caixa'], ['projecao', 'Projeção'], ['documentos', 'Documentos'], ['contratos', 'Contratos']], [['perfil', 'Meu perfil'], ['divulgacao', 'Divulgação'], ...(REDE_VISIVEL ? [['rede', 'Rede']] : []), ['guia', 'Guia do app'], ['config', 'Configurações']]];
  openModal(`<div class="modal"><div class="modal-head"><h3>Mais</h3><button aria-label="Fechar" class="icon-btn" onclick="closeModal()">${ic('x-b')}</button></div><div class="modal-body mais">${g.map(l => `<div>${l.map(([r, n]) => `<button onclick="closeModal();go('${r}')">${CIC[r]}<span>${n}</span></button>`).join('')}</div>`).join('')}<div><button onclick="closeModal();abrirSuporteProf()">${ic('lifebuoy')}<span>Suporte <span class="badge" id="badge-sup-m" style="display:none"></span></span></button></div></div></div>`);
};

/* ─── TUTORIAL ─── */
{ const antes = renderTut; renderTut = function () { antes(); $('#tut-ic').innerHTML = `<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${CENA_TUT[_tutI]()}</svg>`; }; }

/* ─── casca ─── */
{ const antes = render; render = function () { const v = $('#view'); v.className = 'content r-' + route + (route === 'rede' ? '-' + _redeView : ''); document.body.dataset.r = route; antes(); if (route === 'dash') { const n = new Date(), d = innerWidth < 861 ? n.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(/ de /g, ' ') : fmtDateLong(todayISO()); $('#pg-title').textContent = d[0].toUpperCase() + d.slice(1); } const b = $('#quick-add'); if (b) { const n = { pacientes: 'Paciente', prontuarios: 'Registro', caixa: 'Entrada', documentos: 'Recibo' }[route] || 'Consulta'; b.querySelector('span').textContent = n; b.style.display = ['equipe', 'caixa', 'config', 'guia', 'rede', 'perfil', 'divulgacao', 'projecao', 'contratos', 'mensagens'].includes(route) || (route === 'prontuarios' && !prontSelPaciente) ? 'none' : ''; } }; }
{ const antes = syncHeader; syncHeader = function () { antes(); const e = $('#side-av'), n = (AUTH && AUTH.nome) || DB.config.profissional || ''; if (e) { const c = corDe(n); e.textContent = initials(n.replace(/^(dr|dra)\.?\s+/i, '')); e.style.background = c[0]; e.style.color = c[1]; } }; }
toast = function (msg, err) { const t = $('#toast'); t.textContent = msg; t.style.background = ''; t.classList.toggle('erro', err === 1 || err === true); t.classList.add('on'); clearTimeout(_tT); _tT = setTimeout(() => t.classList.remove('on'), err > 1 ? err : 2400); };
$('#gate-arte').innerHTML = arteLogin();
function temaIc() { const d = document.documentElement.getAttribute('data-theme'), e = d ? d === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; $('#theme-btn').innerHTML = ic(e ? 'sun' : 'moon'); $('#theme-btn').dataset.ok = 1; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = e ? '#17101F' : '#F4F2F6'; }
$('#theme-btn').addEventListener('click', temaIc); { const a = initTheme; initTheme = function () { try { a(); } catch (e) { } temaIc(); }; }

/* ─── dados fictícios da demonstração, com alguns meses de história ─── */
{ const antes = seed; seed = function () {
  const D = antes(), t = todayISO(), P = D.pacientes; Object.assign(P[0], { frequencia: 'semanal', valorSessao: 180, formaPagamento: 'pix', emergNome: 'Helena Souza', emergTel: '(11) 95555-0102', emergParen: 'irmã' }); const g = (n, nasc, tel, st, tags) => { const p = { id: uid(), nome: n, nascimento: nasc, telefone: tel, email: '', cpf: '', endereco: '', tags: tags || [], obs: '', status: st || 'ativo', criadoEm: now() }; P.push(p); return p.id; };
  const mm = t.slice(5, 7), a = P[0].id, b = P[1].id, r = g('Rafael Nogueira', `1991-${mm}-24`, '(11) 95555-0140'), l = g('Lívia Campos', '1985-08-30', '(11) 95555-0177', 'ativo', ['casal']), m = g('Mateus Prado', '1979-01-17', '(21) 95555-0121'); g('Teresa Amaral', '1968-05-09', '(11) 95555-0163', 'inativo');
  const ag = (p, d, h, st, tp, v, pg) => D.agendamentos.push({ id: uid(), pacienteId: p, data: addDaysISO(t, d), hora: h, duracao: 50, tipo: tp || 'Consulta', status: st, valor: v || 180, formaPagamento: pg ? 'pix' : '', pago: !!pg, obs: '', criadoEm: now() });
  ag(r, 0, '17:00', 'confirmado'); [[a, 7, '09:00'], [b, 1, '10:00'], [l, 1, '14:00', 'Terapia de casal', 260], [m, 2, '16:00'], [r, 3, '11:00'], [l, 8, '14:00', 'Terapia de casal', 260]].forEach(x => ag(x[0], x[1], x[2], x[1] < 3 ? 'confirmado' : 'agendado', x[3], x[4]));
  const f = (tipo, categoria, desc, valor, data, fp) => D.financeiro.push({ id: uid(), tipo, categoria, descricao: desc, valor, data, formaPagamento: fp || 'pix', pacienteId: null, agendamentoId: null, criadoEm: now() });
  [[r, -1, '17:00', 1], [m, -2, '16:00', 1], [l, -3, '14:00', 1], [b, -4, '10:00', 0]].forEach(x => { const v = x[0] === l ? 260 : 180; ag(x[0], x[1], x[2], 'atendido', x[0] === l ? 'Terapia de casal' : 'Consulta', v, x[3]); if (x[3]) f('entrada', x[0] === l ? 'Terapia de casal' : 'Consulta', (x[0] === l ? 'Terapia de casal' : 'Consulta') + ' · ' + P.find(p => p.id === x[0]).nome, v, addDaysISO(t, x[1])); });
  [2100, 2680, 2450, 3120, 3400].forEach((v, i) => { const d = new Date(); d.setDate(12); d.setMonth(d.getMonth() - 5 + i); f('entrada', 'Consulta', 'Consultas do mês', v, d.toISOString().slice(0, 10)); });
  f('entrada', 'Grupo', 'Grupo de redução de danos', 1240, addDaysISO(t, -4), 'transferencia'); f('saida', 'Supervisão', 'Supervisão clínica', 220, addDaysISO(t, -6));
  return D;
}; }

/* ─── COMPUTADOR ─── */
/* menu recolhido mostra só o ícone: o nome aparece ao passar o mouse */
document.querySelectorAll('.nav-item').forEach(a => { const n = a.querySelector('.nt'); if (n) a.title = n.textContent; });

/* mensagens: em tela larga a conversa abre ao lado da lista, em vez de janela por cima */
{
  let aberta = null;
  const nada = () => `<div class="nada-conv">${ic('chats-circle')}<b>Escolha uma conversa</b>Ela abre aqui do lado.</div>`;
  const marca = () => document.querySelectorAll('.conv-row').forEach(r => r.classList.toggle('on', !!(aberta && _pconv && (r.getAttribute('onclick') || '').includes(`'${_pconv.id}'`))));
  const v0 = viewMensagens; viewMensagens = function () {
    queueMicrotask(() => { const p = $('#conv-painel'); if (p && aberta) p.replaceChildren(aberta); });
    return `<div class="msgs">${v0().replace('<div ', '<div class="conv-l" ')}<div id="conv-painel">${nada()}</div></div>`;
  };
  const a0 = abrirConversaPanel; abrirConversaPanel = function (id) {
    a0(id); const p = $('#conv-painel'), m = $('#overlay .modal'); if (!p || !m || innerWidth < 1080) return;
    const sc = m.querySelector('#pchat-scroll'); aberta = m; p.replaceChildren(m); closeModal(); if (sc) sc.scrollTop = sc.scrollHeight; marca(); m.querySelector('#pchat-input').focus({ preventScroll: true });
  };
  const f0 = fecharConversaPanel; fecharConversaPanel = function () { aberta = null; _pconv = null; const p = $('#conv-painel'); if (p) p.innerHTML = nada(); f0(); };
  const c0 = carregarConversas; carregarConversas = async function () { if (_DEMO) demoConv(); else await c0(); marca(); };
  /* saiu da tela de mensagens: para de buscar */
  const m0 = carregarMsgsPanel; carregarMsgsPanel = async function (r) {
    if (!$('#pchat-scroll')) { if (route !== 'mensagens') { clearInterval(_ppoll); aberta = null; _pconv = null; } return; }
    if (_DEMO) return demoMsgs(); return m0(r);
  };

  /* demonstração: conversas fictícias */
  const D = [['Ana Beatriz Souza', 'Consegui segurar ontem. Anotei no diário.', '14:12', [['Oi Ana, como foi a semana?', 1, '10:20'], ['Teve um dia difícil, mas não foi como antes.', 0, '13:58'], ['O que ajudou?', 1, '14:05'], ['Consegui segurar ontem. Anotei no diário.', 0, '14:12']]], ['Carlos Mendes', 'Pode ser na quinta às 10h?', '11:40', [['Preciso remarcar a de quarta.', 0, '11:32'], ['Claro. Tenho quinta de manhã.', 1, '11:36'], ['Pode ser na quinta às 10h?', 0, '11:40']]], ['Lívia Campos', 'Obrigada, até semana que vem.', 'ontem', [['Mandei o recibo no seu e-mail.', 1, '17:02'], ['Obrigada, até semana que vem.', 0, '17:10']]]];
  function demoConv() {
    PCONVS = D.map((d, i) => ({ id: 'demo' + i, user_nome: d[0], ultima_msg: d[1] })); const b = $('#conv-list'); if (!b) return;
    b.innerHTML = '<div class="card" style="padding:4px 10px">' + D.map((d, i) => `<div class="conv-row" onclick="abrirConversaPanel('demo${i}')"><div class="avatar">${initials(d[0])}</div><div style="flex:1;min-width:0"><b>${d[0]}</b><div style="color:var(--txs);font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${d[1]}</div></div><small style="color:var(--txm)">${d[2]}</small></div>`).join('') + '</div>';
  }
  function demoMsgs() {
    const s = $('#pchat-scroll'), d = _pconv && D[+_pconv.id.slice(4)]; if (!s || !d || s.children.length) return;
    s.innerHTML = d[3].map(([t, meu, h]) => `<div style="max-width:78%;padding:9px 13px;border-radius:15px;font-size:15.5px;line-height:1.4;${meu ? 'align-self:flex-end;background:var(--v);color:#fff;border-bottom-right-radius:5px' : 'align-self:flex-start;background:var(--card);border-bottom-left-radius:5px'}">${t}<div style="font-size:12.5px;opacity:.7;text-align:right;margin-top:3px">${h}</div></div>`).join('');
  }
  const e0 = enviarMsgPanel; enviarMsgPanel = async function () { if (_DEMO) return toast('Na demonstração a mensagem não é enviada.'); return e0(); };
  const p0 = carregarPerfil; carregarPerfil = async function () {
    if (!_DEMO) return p0();
    $('#view').innerHTML = `<div class="card"><div class="cell-user" style="margin-bottom:14px"><div class="avatar" style="width:54px;height:54px;font-size:19px">MA</div><div><b style="font-size:19px">Dra. Marina Alves</b><div style="color:var(--txs);font-size:15px">Psicologia, perfil de exemplo</div></div></div>
      <div class="pro-field"><div class="lbl">Bio</div><div class="val">Atendo pessoas adultas que querem repensar a relação com o uso, no tempo de cada uma.</div></div>
      <div class="info-grid" style="margin-top:10px"><div><div class="il">Modalidade</div><div class="iv">Online e presencial</div></div><div><div class="il">Valor médio</div><div class="iv">R$ 180</div></div></div>
      <p style="font-size:15px;color:var(--txs);margin-top:16px">Na sua conta, aqui ficam a edição do perfil, a visibilidade na rede e o construtor da página pública.</p></div>
      <div class="card jornada-card"><div class="sec-title" style="margin-top:0">Como o paciente te vê</div><div class="jornada"><div class="jstep"><div class="jic">${CIC.pacientes || ''}</div><div class="jtx"><b>1. Seu perfil aparece</b><span>Na rede de profissionais do app, com foto, bio e avaliações.</span></div></div><div class="jline"></div><div class="jstep"><div class="jic">${CIC.agenda || ''}</div><div class="jtx"><b>2. O paciente pede um horário</b><span>Escolhe um dia e hora e envia a solicitação pela sua página.</span></div></div><div class="jline"></div><div class="jstep"><div class="jic">${CIC.dash || ''}</div><div class="jtx"><b>3. Você confirma na Agenda</b><span>Recebe o aviso e confirma. O atendimento entra na sua agenda.</span></div></div></div></div>`;
  };
}
