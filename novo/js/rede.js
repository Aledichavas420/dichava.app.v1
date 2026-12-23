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
  const rpc = async (f, a) => { const { data, error } = await _SB.rpc(f, a); if (error) throw error; return data; };
  const aberto = id => _showAll || demo() || subElegivel(SUBFEATS.find(s => s.id === id)), erro = () => toast('Não consegui agora. Tente de novo em instantes.');
  const ex = t => demo() ? `<p class="rd-ex">${t || 'Números de exemplo da demonstração.'}</p>` : '';

  /* ═══ Folhas: cada cuidado do dia planta uma, até cinco ═══ */
  const VALE = ['registro', 'resistencia', 'pausa', 'reflexao', 'tbreak', 'dia', 'meta', 'humor'];
  const plantadas = () => { const f = ls('dr_fl_' + uid()); return f && f.d === hoje() ? f : { d: hoje(), m: [] }; };
  const planta = m => { const f = plantadas(); if (!VALE.includes(m) || f.m.includes(m) || f.m.length >= 5) return; f.m.push(m); ls('dr_fl_' + uid(), f); if (!demo()) rpc('rede_plantar').catch(() => { const g = plantadas(); g.m = g.m.filter(x => x !== m); ls('dr_fl_' + uid(), g); }); };
  const _xp = addXP; addXP = function (n, m) { _xp(n, m); if (n) planta(m); };
  const _voto = termoVote; termoVote = async function (b, o) { planta('humor'); const r = await _voto(b, o); linhaAjudou(); return r; };

  /* ── desenho ── */
  const arv = (t, x, y, s, c1, c2, i) => `<g class="rd-a" style="--i:${i}" transform="translate(${x} ${y}) scale(${s})"><g>${[
    `<path d="M-3 0V-26H3V0z" fill="#7A4A2A"/><circle cx="0" cy="-42" r="22" fill="${c1}"/><path d="M0-64a22 22 0 0 1 0 44z" fill="${c2}"/>`,
    `<path d="M-3 0V-14H3V0z" fill="#7A4A2A"/><path d="M0-78L22-12H-22z" fill="${c1}"/><path d="M0-78L22-12H0z" fill="${c2}"/>`,
    `<path d="M-3 0V-22H3V0z" fill="#7A4A2A"/><path d="M-20-20c-12-14-2-30 8-30 0-18 24-18 24 0 12 0 18 18 8 30z" fill="${c1}"/><path d="M4-63c5 1 8 5 8 13 12 0 18 18 8 30H4z" fill="${c2}"/>`][t]}</g></g>`;
  /* lugares fixos, do fundo pra frente: a floresta enche sempre na mesma ordem, espalhada */
  const LUGAR = [[196, 214], [92, 206], [300, 208], [40, 236], [246, 240], [342, 238], [140, 242], [20, 268], [210, 274], [318, 276], [104, 278], [268, 282], [60, 306], [366, 304], [168, 310], [232, 316], [128, 196], [328, 194], [24, 200], [262, 198], [380, 212], [184, 246], [76, 256], [300, 316]];
  const COR = [['#2F9B55', '#1F7C43'], ['#46A85F', '#2F8E4C'], ['#1F6B3E', '#17552F'], ['#6FBF73', '#4FA45A']], MINHA = ['#FFC93C', '#F2A91F'];
  function floresta(f, meus) {
    const n = Math.max(1, Math.round(LUGAR.length * Math.min(1, f))), l = LUGAR.slice(0, n).map((p, i) => ({ x: p[0], y: p[1], i, m: i < meus })).sort((a, b) => a.y - b.y);
    return `<svg viewBox="0 0 390 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 178Q90 132 196 168T390 150V340H0z" fill="var(--rd-1)"/><path d="M0 214Q110 176 220 206T390 190V340H0z" fill="var(--rd-2)"/><path d="M0 268Q130 236 250 262T390 252V340H0z" fill="var(--rd-3)"/>${l.map(a => arv(a.i % 3, a.x, a.y, .62 + (a.y - 190) / 260, ...(a.m ? MINHA : COR[a.i % 4]), a.i)).join('')}</svg>`;
  }

  /* ═══ Tela ═══ */
  let est = null, vez = 0;
  const exEstado = () => ({ semana: 1284, passada: 1510, minhas: 6 + plantadas().m.length, pessoas: 217, luzes: { sp: 3, rj: 3, mg: 3, es: 2, ba: 2, pr: 2, rs: 2, sc: 1, pe: 2, ce: 2, df: 2, go: 1, pa: 1, am: 1, rn: 1, pb: 1, ma: 1, ms: 1, ...(ls('dr_uf_demo') ? { [ls('dr_uf_demo')]: 3 } : {}) }, meu: ls('dr_uf_demo') || null });
  function pinta(r) {
    est = r; const meta = Math.max(40, Math.round(r.passada * 1.1)), f = r.semana / meta, falta = meta - r.semana;
    el('rd-cena').innerHTML = floresta(f, Math.min(4, Math.ceil(r.minhas / 3))); el('rd-n').textContent = num(r.semana); el('rd-nl').textContent = r.semana === 1 ? 'folha nesta semana' : 'folhas nesta semana';
    el('rd-sub').innerHTML = r.minhas ? `<b>${num(r.minhas)} ${r.minhas === 1 ? 'é sua' : 'são suas'}.</b> As árvores amarelas são de quem está olhando.` : 'Nenhuma é sua ainda. A primeira nasce com um registro, uma pausa ou uma anotação.';
    el('rd-meta').innerHTML = `<div class="rd-bar"><i style="width:${Math.min(100, f * 100)}%"></i></div><p>${falta > 0 ? `Faltam ${num(falta)} pra ${r.passada > 36 ? 'passar a floresta da semana passada' : 'fechar a floresta desta semana'}.` : 'A floresta desta semana está fechada. E continua crescendo.'} Toda segunda começa outra.</p>${ex()}`;
    mapa(r);
  }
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
    try { const r = demo() ? exEstado() : await rpc('rede_ver'); if (v !== vez) return; el('vrede').classList.remove('off'); pinta(r); if (onde) el(onde).scrollIntoView({ block: 'start' }); } catch (e) { if (v === vez) { el('vrede').classList.add('off'); el('rd-cena').innerHTML = floresta(.3, 0); } }
  }
  function fazer() {
    const L = [['wind', 'Respirar junto', 'Quem está respirando agora vira uma luz', "showV('vresp')", 1], ['hand-heart', 'Pedir força', 'Alguém te manda uma luz, sem saber quem é', "showV('vapp');JUNTO.pergunta()", 1], ['trophy', 'Ranking dos jogos', 'Com apelido sorteado', "RANK.abre()", _showAll || featElegivel(FEATURES.find(f => f.id === 'jogos'))], ['users-three', 'Dupla de pausa', 'Pra quem está numa pausa de tolerância', "premDo(abrirTbreak)", _showAll || featElegivel(FEATURES.find(f => f.id === 'tbreak'))]];
    el('rd-fazer').innerHTML = L.filter(l => l[4]).map(l => `<button class="lin" onclick="${l[3]}"><span class="lin-ic">${ic(IC[l[0]] ? l[0] : 'heart')}</span><span class="lin-tx"><b>${l[1]}</b><small>${l[2]}</small></span>${ic('caret-right-b')}</button>`).join('');
  }
  const escolhe = () => { const m = est && est.meu; el('uf-l').innerHTML = Object.entries(BRASIL).sort((a, b) => a[1][0].localeCompare(b[1][0], 'pt')).map(([u, b]) => `<button${u === m ? ' aria-pressed="true"' : ''} onclick="REDE.estado('${u}')">${esc(b[0])}</button>`).join(''); openMod('muf'); };
  async function estado(u) { try { if (demo()) { ls('dr_uf_demo', u); est = exEstado(); } else est = await rpc('rede_estado', { p_uf: u }); closeMod('muf'); mapa(est); vib(8); if (u && !demo() && !est.luzes[u]) toast('Escolhido. A luz acende com o seu próximo cuidado do dia.'); } catch (e) { erro(); } }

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
  async function conta(b) { b.disabled = true; try { if (demo()) ls('dr_aj_demo', { h: hum, o: sel }); else barras(await rpc('ajudou_marcar', { p_humor: hum, p_opcoes: sel })); toast('Guardado. Vai ajudar mais gente.'); closeMod('majudou'); } catch (e) { erro(); } b.disabled = false; }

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
  async function sinal(i) { vib(8); try { if (demo()) { dex.sinais.push({ s: i, eu: true, em: new Date().toISOString() }); dex.sinais = dex.sinais.slice(-6); pin(dex); responde(i === 1 ? 2 : i === 2 ? 5 : 0, 2600); } else pin(await rpc('dupla_sinal', { p_sinal: i })); } catch (e) { erro(); } }
  async function sair(b) { if (b !== 1 && b.dataset.v !== '1') { b.dataset.v = '1'; b.textContent = 'Sair mesmo?'; setTimeout(() => { if (b.isConnected) { b.dataset.v = ''; b.textContent = 'Sair da dupla'; } }, 4000); return; } try { if (demo()) dex = { estado: 'fora' }; else await rpc('dupla_sair'); pin({ estado: 'fora' }); } catch (e) { erro(); } }
  const _rtb = renderTbreak; renderTbreak = function () { _rtb(); const c = el('tb-coletivo'), tb = gTb(); clearInterval(tdp); if (!c || !tb) return; dp = null; c.insertAdjacentHTML('afterend', '<section class="dupla" id="tb-dupla"></section>'); verDupla(); tdp = setInterval(() => { if (el('vtbreak').classList.contains('on') && !demo()) verDupla(); }, 30000); };
  const _treset = tbReset; tbReset = function () { const t = gTb(); _treset(); if (t && !gTb()) { dex = { estado: 'fora' }; if (!demo()) rpc('dupla_sair').catch(() => { }); } };

  return { abre, escolhe, estado, ajudou, marca, conta, entrar, sinal, sair, aberto, floresta };
})();
document.addEventListener('DOMContentLoaded', () => { const c = document.getElementById('rede-art'); if (c) c.innerHTML = REDE.floresta(.8, 3); });
