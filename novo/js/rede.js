/* dichava.app — A rede: Floresta, Mapa de luzes, O que ajudou e Dupla de pausa.
   Nada aqui tem texto digitado. Banco: sql/rede-viva-setup.sql. Sem ele, ou sem internet, o resto do app segue igual. */

/* ordem de liberação: entra no mesmo sistema de registros OU dias que já existe (SUBFEATS, no motor.js) */
SUBFEATS.push(
  { id: 'ajudou', nome: 'O que ajudou', tab: 'Hoje', gate: { reg: 1, dias: 1 }, free: true },
  { id: 'forca', nome: 'Mandar força', tab: 'Hoje', gate: { reg: 2, dias: 2 }, free: true },
  { id: 'rede', nome: 'A rede', tab: 'Hoje', gate: { reg: 4, dias: 4 }, free: true },
  { id: 'mapa', nome: 'Mapa de luzes', tab: 'A rede', gate: { reg: 9, dias: 9 }, free: true });
/* os jogos abrem junto com a aba Pausa; antes o aviso saía dois dias antes dela */
SUBFEATS.splice(SUBFEATS.findIndex(s => s.id === 'jogos'), 1);
{ const _t = toast; toast = function (m, ...r) { return _t(typeof m === 'string' && m.includes('Nova ferramenta em ') ? m.replace(/ \([^()]*\)$/, '') : m, ...r); }; }   /* tudo é grátis: o aviso não precisa dizer */
{ /* quem já usa o app recebe tudo que tem direito de uma vez, só com o selo "Novo", sem uma fila de avisos */
  const _ch = checarSubDesbloqueios; checarSubDesbloqueios = function () {
    const k = 'dr_subrede_' + uid();
    if (!ls(k)) { if (ls('dr_subinit_' + uid())) { const ja = new Set(ls('dr_subunlock_' + uid()) || []), nv = _subNew(); SUBFEATS.filter(s => ['ajudou', 'forca', 'rede', 'mapa'].includes(s.id) && subElegivel(s)).forEach(s => { ja.add(s.id); nv.add(s.id); }); ls('dr_subunlock_' + uid(), [...ja]); _saveSubNew(nv); } ls(k, 1); }
    return _ch();
  };
}

const REDE = (() => {
  const el = i => document.getElementById(i), demo = () => !_SB || !U || U.id === 'demo', num = n => Number(n || 0).toLocaleString('pt-BR');
  const rpc = async (f, a) => { if (!redePode(f)) throw new Error('termo'); const { data, error } = await _SB.rpc(f, a); if (error) throw error; return data; };
  const aberto = id => _showAll || demo() || subElegivel(SUBFEATS.find(s => s.id === id)), erro = e => e && e.message === 'termo' || toast('Não consegui agora. Tente de novo em instantes.');
  const ex = t => demo() ? `<p class="rd-ex">${t || 'Números de exemplo da demonstração.'}</p>` : '';

  /* ═══ Floresta ═══ cada tipo de cuidado conta uma vez por dia; os cinco juntos são o máximo do dia */
  const TIPO = { registro: 'registro', resistencia: 'resistencia', reflexao: 'reflexao', humor: 'humor', pausa: 'pausa', tbreak: 'pausa', dia: 'pausa' };
  const cuid = () => { const f = ls('dr_fl_' + uid()); return f && f.d === hoje() ? f : { d: hoje(), m: [] }; };
  const planta = m => { m = TIPO[m]; if (!demo() && !termoOk()) return; const f = cuid(); if (!m || f.m.includes(m)) return; f.m.push(m); ls('dr_fl_' + uid(), f); cartao(); if (f.m.length === 1 && aberto('rede')) setTimeout(() => toast('Sua árvore cresceu na Floresta da rede.'), 3600); if (!demo()) rpc('rede_plantar').catch(() => { const g = cuid(); g.m = g.m.filter(x => x !== m); ls('dr_fl_' + uid(), g); }); };
  const _xp = addXP; addXP = function (n, m) { _xp(n, m); if (n) planta(m); };
  const _voto = termoVote; termoVote = async function (b, o) { planta('humor'); const r = await _voto(b, o); linhaAjudou(); return r; };
  const _resp = iniciarResp; iniciarResp = function () { _resp(); planta('pausa'); };
  const abriu = id => _showAll || demo() || featElegivel(FEATURES.find(f => f.id === id));
  const FAZ = [['humor', 'Dizer como você chegou', () => { showV('vapp'); goPg('p-home'); }], ['registro', 'Fazer um registro', () => { showV('vapp'); openMod('mreg'); }], ['resistencia', 'Contar uma vontade que você segurou', () => { showV('vapp'); openMod('mfiss'); }], ['pausa', 'Respirar, ouvir um som ou jogar', () => { if (abriu('jogos')) { showV('vapp'); goPg('p-jogos'); } else showV('vresp'); }], ['reflexao', 'Escrever no diário', () => { showV('vapp'); goPg('p-ref'); }, 'ref']];
  const FASES = ['Sua árvore nasce aqui', 'A sua é um broto', 'A sua já é uma muda', 'A sua está crescendo', 'A sua está grande', 'A sua deu frutos'], CORTE = [1, 3, 6, 11, 18];

  /* ═══ Tela ═══ */
  let est = null, vez = 0, cen = null;
  const exEstado = () => { const w = (new Date().getDay() + 6) % 7 + 1; return { pessoas: 31 * w + 4, tam: [38, 40, 22], dias: Array.from({ length: w }, (_, i) => 31 * (i + 1) + (i === w - 1 ? 4 : 0)), minhas: 4 + cuid().m.length, luzes: { sp: 3, rj: 3, mg: 3, es: 2, ba: 2, pr: 2, rs: 2, sc: 1, pe: 2, ce: 2, df: 2, go: 1, pa: 1, am: 1, rn: 1, pb: 1, ma: 1, ms: 1, ...(ls('dr_uf_demo') ? { [ls('dr_uf_demo')]: 3 } : {}) }, meu: ls('dr_uf_demo') || null }; };
  const SEM = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  function campo() {
    const r = est, k = 'dr_flv_' + uid(), v = ls(k), seg = isoLocal(new Date(Date.now() - (new Date().getDay() + 6) % 7 * 864e5)), de = v && v.s === seg ? v.n : 0, bal = el('rd-voce'); bal.classList.remove('on'); if (cen) cen.para();
    cen = CAMPO.monta(el('rd-campo'), r, { hz: .3, euY: .83, de: Math.min(de, r.minhas), anima: Math.min(3200, 900 + r.pessoas * 14), toca: true,
      dia: (i, n) => { el('rd-n').textContent = i < 0 ? `${num(r.pessoas)} ${r.pessoas === 1 ? 'pessoa se cuidou' : 'pessoas se cuidaram'}` : SEM[i]; el('rd-nl').textContent = i < 0 ? 'nesta semana. Cada uma plantou uma árvore.' : `${num(n)} ${n === 1 ? 'árvore' : 'árvores'}`; },
      fim: () => { bal.textContent = r.minhas ? 'a sua' : 'a sua nasce aqui'; bal.classList.add('on'); if (r.minhas > de) vib([10, 40, 14]); ls(k, { s: seg, n: r.minhas }); } });
  }
  function pinta(r) {
    est = r; campo(); const f = CAMPO.fase(r.minhas), prox = CORTE[f], m = cuid().m;
    el('rd-sub').textContent = FASES[f]; el('rd-meta').innerHTML = `<p>${!r.minhas ? 'Faça qualquer um destes e ela aparece no campo.' : prox ? `Mais ${prox - r.minhas} ${prox - r.minhas === 1 ? 'cuidado' : 'cuidados'} e ela muda de tamanho.` : 'Ela chegou no maior tamanho. Obrigado por cuidar dela.'}</p><h3>O que faz a sua crescer</h3><ul class="rd-faz">${FAZ.filter(x => !x[3] || abriu(x[3])).map(x => `<li><button${m.includes(x[0]) ? ' class="ok"' : ''} onclick="REDE.vai('${x[0]}')"><i>${m.includes(x[0]) ? ic('check-b') : ''}</i><span>${x[1]}</span>${m.includes(x[0]) ? '<small>feito hoje</small>' : ic('caret-right-b')}</button></li>`).join('')}</ul><p class="rd-nt">Cada um vale uma vez por dia. Na segunda, o campo começa vazio de novo.</p>${ex()}`;
    mapa(r);
  }
  const vai = k => FAZ.find(x => x[0] === k)[2]();
  /* cartão da tela inicial: campo de verdade, com a sua árvore */
  function cartao() { const c = el('rede-art'), t = el('rede-tx'); if (!c || !c.offsetWidth) return; const r = est || (demo() ? exEstado() : { pessoas: 0, minhas: cuid().m.length }), k = est && demo() ? exEstado() : { ...r, minhas: Math.max(r.minhas, cuid().m.length) }; CAMPO.monta(c, k, { hz: .3, euY: .86 }); t.textContent = cuid().m.length ? 'Sua árvore cresceu hoje. Veja no campo' : k.minhas ? 'Sua árvore está esperando o cuidado de hoje' : 'Plante a primeira árvore da sua semana'; }
  function mapa(r) {
    const q = Object.keys(r.luzes).length, on = r.meu;
    el('rd-mapa').innerHTML = `<svg viewBox="-4 -4 622 648" role="img" aria-label="Mapa do Brasil com ${q} estados acesos">${Object.entries(BRASIL).map(([u, b]) => `<path d="${b[3]}" class="n${r.luzes[u] || 0}${u === on ? ' meu' : ''}"/>`).join('')}${Object.entries(r.luzes).map(([u, n], i) => { const b = BRASIL[u]; return b ? `<g class="vg" style="--d:${-(i * .9 % 4)}s"><circle cx="${b[1]}" cy="${b[2]}" r="${[0, 13, 19, 27][n]}" fill="#FFE08A" opacity=".3"/><circle cx="${b[1]}" cy="${b[2]}" r="${[0, 5, 7, 9][n]}" fill="#FFE08A"/></g>` : ''; }).join('')}</svg>`;
    el('rd-mt').textContent = q ? `${q} ${q === 1 ? 'estado aceso' : 'estados acesos'} hoje` : 'O mapa ainda está apagado hoje';
    el('rd-mb').innerHTML = on ? `<button class="rd-b" onclick="REDE.escolhe()">Sua luz: ${esc(BRASIL[on][0])}</button><button class="rd-l" onclick="REDE.estado(null)">Apagar</button>` : '<button class="rd-b" onclick="REDE.escolhe()">Acender meu estado</button>';
  }
  async function abre(onde) {
    showV('vrede'); const v = ++vez; el('rd-corpo').scrollTop = 0; fazer(); aplicarSubGates();
    el('rd-humor').innerHTML = HUM.map(([k, , n]) => `<button onclick="REDE.ajudou('${k}')">${cara(k)}<span>${n}</span></button>`).join('');
    if (demo()) el('rd-mapas').style.display = '';
    try { const r = demo() ? exEstado() : await rpc('rede_ver'); if (v !== vez) return; el('vrede').classList.remove('off'); pinta(r); if (onde) el(onde).scrollIntoView({ block: 'start' }); } catch (e) { if (v === vez) { el('vrede').classList.add('off'); if (cen) cen.para(); } }
  }
  function fazer() {
    const L = [['wind', 'Respirar junto', 'Quem está respirando agora vira uma luz', "showV('vresp')", 1], ['hand-heart', 'Pedir força', 'Alguém te manda uma luz, sem saber quem é', "showV('vapp');JUNTO.pergunta()", 1], ['trophy', 'Ranking dos jogos', 'Com apelido sorteado', "RANK.abre()", _showAll || featElegivel(FEATURES.find(f => f.id === 'jogos'))], ['users-three', 'Dupla de pausa', 'Pra quem está numa pausa de tolerância', "premDo(abrirTbreak)", _showAll || featElegivel(FEATURES.find(f => f.id === 'tbreak'))]];
    el('rd-fazer').innerHTML = L.filter(l => l[4]).map(l => `<button class="lin" onclick="${l[3]}"><span class="lin-ic">${ic(IC[l[0]] ? l[0] : 'heart')}</span><span class="lin-tx"><b>${l[1]}</b><small>${l[2]}</small></span>${ic('caret-right-b')}</button>`).join('');
  }
  const escolhe = () => { const m = est && est.meu; el('uf-l').innerHTML = Object.entries(BRASIL).sort((a, b) => a[1][0].localeCompare(b[1][0], 'pt')).map(([u, b]) => `<button${u === m ? ' aria-pressed="true"' : ''} onclick="REDE.estado('${u}')">${esc(b[0])}</button>`).join(''); openMod('muf'); };
  async function estado(u) { try { if (demo()) { ls('dr_uf_demo', u); est = exEstado(); } else est = await rpc('rede_estado', { p_uf: u }); closeMod('muf'); mapa(est); vib(8); if (u && !demo() && !est.luzes[u]) toast('Escolhido. A luz acende com o seu próximo cuidado do dia.'); } catch (e) { erro(e); } }

  /* ═══ O que ajudou ═══ a ordem das respostas é o que fica no banco: só acrescente no fim */
  const OPS = ['Caminhar', 'Banho', 'Respirar fundo', 'Ouvir música', 'Falar com alguém', 'Dormir', 'Comer alguma coisa', 'Beber água', 'Escrever', 'Ocupar as mãos', 'Ficar perto da natureza', 'Esperar passar'];
  const HUM = [['tranquilo', 'tranquilo', 'Tranquilo'], ['bem', 'bem', 'Bem'], ['triste', 'triste', 'Triste'], ['ansioso', 'ansioso', 'Ansioso'], ['intenso', 'com tudo intenso', 'Intenso']];
  const EXA = { tranquilo: [[3, 41], [10, 36], [0, 33], [9, 22], [4, 19]], bem: [[4, 44], [3, 38], [0, 30], [10, 27], [5, 16]], triste: [[4, 47], [3, 39], [1, 28], [5, 26], [8, 21]], ansioso: [[0, 43], [2, 38], [1, 31], [4, 27], [3, 22]], intenso: [[2, 45], [11, 34], [4, 32], [1, 29], [7, 18]] };
  let hum = 'ansioso', sel = [];
  function linhaAjudou() { const c = el('h-ajudou'); if (!c) return; const ck = gCK(), h = ck && ck.data === hoje() && HUM.find(x => x[0] === ck.label); c.innerHTML = h ? `<button class="termo-tog" onclick="REDE.ajudou('${h[0]}')"><span>O que ajuda quem chega ${h[1]}</span>${ic('caret-right-b')}</button>` : ''; }
  const _ck = renderCkStrip; renderCkStrip = function () { _ck(); linhaAjudou(); };
  async function ajudou(h) {
    hum = h; sel = []; const x = HUM.find(k => k[0] === h); el('aj-abas').innerHTML = HUM.map(([k, , n]) => `<button aria-label="${n}" aria-pressed="${k === h}" onclick="REDE.ajudou('${k}')">${cara(k)}</button>`).join('');
    el('aj-t').textContent = 'O que ajuda quem chega ' + x[1]; el('aj-l').innerHTML = ''; el('aj-s').textContent = ''; chips(); if (!el('majudou').classList.contains('on')) openMod('majudou');
    try { const r = demo() ? { pessoas: 214, lista: EXA[h].map(([o, pc]) => ({ o, pc })), minhas: ls('dr_aj_demo') && ls('dr_aj_demo').h === h ? ls('dr_aj_demo').o : null } : await rpc('ajudou_ver', { p_humor: h }); if (h === hum) barras(r); } catch (e) { if (h === hum) el('aj-s').textContent = 'As respostas da rede não carregaram agora.'; }
  }
  function barras(r) { el('aj-s').textContent = r.lista.length ? `${demo() ? 'Exemplo: ' : ''}respostas de ${num(r.pessoas)} pessoas nos últimos 30 dias` : 'Ainda tem pouca resposta aqui. A sua já ajuda a próxima pessoa.'; const m = r.lista[0] ? r.lista[0].pc : 1; el('aj-l').innerHTML = r.lista.map(l => `<li><span style="--w:${Math.max(8, l.pc / m * 100)}%">${OPS[l.o]}</span><b>${l.pc}%</b></li>`).join(''); if (r.minhas) sel = r.minhas.slice(); chips(); }
  const chips = () => { el('aj-c').innerHTML = OPS.map((o, i) => `<button aria-pressed="${sel.includes(i)}" onclick="REDE.marca(${i})">${o}</button>`).join(''); el('aj-b').disabled = !sel.length; };
  const marca = i => { if (sel.includes(i)) sel = sel.filter(x => x !== i); else { if (sel.length === 3) sel.shift(); sel.push(i); } vib(4); chips(); };
  async function conta(b) { b.disabled = true; try { if (demo()) ls('dr_aj_demo', { h: hum, o: sel }); else barras(await rpc('ajudou_marcar', { p_humor: hum, p_opcoes: sel })); toast('Guardado. Vai ajudar mais gente.'); closeMod('majudou'); } catch (e) { erro(e); } b.disabled = false; }

  /* ═══ Dupla de pausa ═══ */
  const SIN = ['Tô firme', 'Hoje tá difícil', 'Força', 'Dormi bem', 'Quase cedi, mas fiquei', 'Valeu por estar aí'];
  let dp = null, dex = { estado: 'fora' }, tdp = 0;
  const pin = r => { dp = r; const c = el('tb-dupla'); if (c) c.innerHTML = duplaHTML(r); };
  function duplaHTML(r) {
    const cab = (t, p) => `<h3>${t}</h3><p>${p}</p>`;
    if (r.estado === 'fila') return cab('Procurando sua dupla', 'Assim que alguém começar uma pausa perto da sua, vocês se encontram aqui. Pode fechar o app, a busca continua.') + '<div class="dp-pr"><i></i><i></i></div><button class="rd-l" onclick="REDE.sair(1)">Parar de procurar</button>';
    if (r.estado === 'acabou') return cab('Sua dupla saiu desta caminhada', 'A sua continua, no seu ritmo.') + '<button class="rd-b" onclick="REDE.entrar(this)">Procurar outra dupla</button><button class="rd-l" onclick="REDE.sair(1)">Seguir só</button>';
    if (r.estado === 'dupla') { const p = r.par, u = r.sinais.filter(s => s.eu).pop(), dif = u && u.s === 1 && Date.now() - new Date(u.em) < 36e5 * 12, ela = r.sinais.filter(s => !s.eu).pop(), prec = ela && ela.s === 1 && !r.sinais.some(s => s.eu && new Date(s.em) > new Date(ela.em));
      return `<div class="dp-q">${RANK.rosto(p)}<div><small>Sua dupla</small><b>${RANK.nome(p)}</b><span>Dia ${p.dia} de ${p.trilha}</span></div></div><div class="dp-f" aria-live="polite">${r.sinais.length ? r.sinais.map(s => `<p class="${s.eu ? 'eu' : ''}">${SIN[s.s]}<small>${s.eu ? 'você, ' : ''}${faz(s.em)}</small></p>`).join('') : '<p class="vz">Vocês acabaram de se encontrar. Manda o primeiro sinal.</p>'}</div>${prec ? '<p class="dp-av">Hoje está difícil do outro lado. Um "Força" ajuda.</p>' : ''}${dif ? '<div class="dp-aj"><b>Quer apoio agora?</b><button onclick="showV(\'vresp\')">Respirar</button><button onclick="showV(\'vcrise\')">Ajuda agora</button></div>' : ''}${p.quieto > 3 ? '<p class="dp-av">Faz uns dias que não chega sinal. Pode ser só a correria.</p>' : ''}<div class="dp-s">${SIN.map((s, i) => `<button${prec && i === 2 ? ' class="v"' : ''} onclick="REDE.sinal(${i})">${s}</button>`).join('')}</div><button class="rd-l" onclick="REDE.sair(this)">Sair da dupla</button>${ex('Dupla de exemplo da demonstração.')}`; }
    return cab('Quer andar com alguém?', 'Alguém que começou a pausa na mesma época que você. Vocês trocam só sinais prontos, sem saber quem é quem.') + '<button class="rd-b" onclick="REDE.entrar(this)">Procurar dupla</button>';
  }
  const faz = d => { const m = Math.max(0, (Date.now() - new Date(d)) / 6e4); return m < 2 ? 'agora' : m < 60 ? `há ${m | 0} min` : m < 1440 ? `há ${m / 60 | 0} h` : m < 2880 ? 'ontem' : `há ${m / 1440 | 0} dias`; };
  const rosto = () => ({ f: Math.random() * 12 | 0, j: Math.random() * 24 | 0, n: 1 + (Math.random() * 99 | 0) });   /* sorteado de novo a cada dupla, nunca o apelido do ranking */
  async function verDupla() { if (document.hidden || !el('tb-dupla')) return; try { pin(demo() ? dex : await rpc('dupla_ver')); } catch (e) { const c = el('tb-dupla'); if (c && !dp) c.remove(); } }
  const responde = (s, t) => setTimeout(() => { if (dex.estado === 'dupla') { dex.sinais.push({ s, em: new Date().toISOString() }); dex.sinais = dex.sinais.slice(-6); if (el('tb-dupla')) { pin(dex); vib(10); } } }, t);
  async function entrar(b) { b.disabled = true; const tb = gTb(), r = rosto(); if (!tb) return; try { if (demo()) { dex = { estado: 'fila' }; setTimeout(() => { if (dex.estado === 'fila') { dex = { estado: 'dupla', par: { f: 7, j: 21, n: 38, dia: tbDiaAtual(tb), trilha: tb.trilha, quieto: 0 }, sinais: [{ s: 0, em: new Date().toISOString() }] }; pin(dex); vib([12, 40, 12]); } }, 3500); pin(dex); } else pin(await rpc('dupla_entrar', { p_inicio: tb.inicio, p_trilha: tb.trilha, p_f: r.f, p_j: r.j, p_n: r.n })); } catch (e) { b.disabled = false; erro(); } }
  async function sinal(i) { vib(8); try { if (demo()) { dex.sinais.push({ s: i, eu: true, em: new Date().toISOString() }); dex.sinais = dex.sinais.slice(-6); pin(dex); responde(i === 1 ? 2 : i === 2 ? 5 : 0, 2600); } else pin(await rpc('dupla_sinal', { p_sinal: i })); } catch (e) { erro(e); } }
  async function sair(b) { if (b !== 1 && b.dataset.v !== '1') { b.dataset.v = '1'; b.textContent = 'Sair mesmo?'; setTimeout(() => { if (b.isConnected) { b.dataset.v = ''; b.textContent = 'Sair da dupla'; } }, 4000); return; } try { if (demo()) dex = { estado: 'fora' }; else await rpc('dupla_sair'); pin({ estado: 'fora' }); } catch (e) { erro(e); } }
  const _rtb = renderTbreak; renderTbreak = function () { _rtb(); const c = el('tb-coletivo'), tb = gTb(); clearInterval(tdp); if (!c || !tb) return; dp = null; c.insertAdjacentHTML('afterend', '<section class="dupla" id="tb-dupla"></section>'); verDupla(); tdp = setInterval(() => { if (el('vtbreak').classList.contains('on') && !demo()) verDupla(); }, 30000); };
  const _treset = tbReset; tbReset = function () { const t = gTb(); _treset(); if (t && !gTb()) { dex = { estado: 'fora' }; if (!demo()) rpc('dupla_sair').catch(() => { }); } };

  return { abre, escolhe, estado, ajudou, marca, conta, entrar, sinal, sair, aberto, vai, campo, cartao };
})();
{ const _h = renderHome; renderHome = function () { _h(); requestAnimationFrame(() => REDE.cartao()); }; const _g = goPg; goPg = function (i, b) { _g(i, b); if (i === 'p-home') requestAnimationFrame(() => REDE.cartao()); }; const _s = showV; showV = function (i) { _s(i); if (i === 'vapp') requestAnimationFrame(() => REDE.cartao()); }; }
