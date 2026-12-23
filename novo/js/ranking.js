/* dichava.app — ranking dos jogos.
   Pede autorização no primeiro resultado. O apelido é sorteado, sem texto livre: não há o que moderar.
   Banco: sql/jogos-ranking-setup.sql (ranking_ver, ranking_entrar, ranking_sair, ranking_enviar). */
const RANK = (() => {
  const el = i => document.getElementById(i);
  /* a ordem destas listas é o que fica gravado no banco: só acrescente no fim */
  const FIGS = [['folha', 'Folha'], ['lua', 'Lua'], ['gota', 'Gota'], ['sol', 'Sol'], ['cogumelo', 'Cogumelo'], ['onda', 'Onda'], ['estrela', 'Estrela'], ['borboleta', 'Borboleta'], ['flor', 'Flor'], ['abelha', 'Abelha'], ['caneca', 'Caneca'], ['peixe', 'Peixe']];
  const JEITOS = ['Zen', 'Veloz', 'Gentil', 'Leve', 'Feliz', 'Valente', 'Radiante', 'Brilhante', 'Sagaz', 'Contente', 'Sorridente', 'Confiante', 'Errante', 'de Boa', 'da Serra', 'do Mar', 'da Madrugada', 'do Cerrado', 'da Mata', 'de Domingo', 'do Interior', 'de Verão', 'da Varanda', 'do Quintal'];
  const JOGOS = { pedras: ['Pedras', 'pedra'], flap: ['Flappy', 'ponto'], pop: ['Bolhas', 'bolha'], pong: ['Ping-pong', 'rebatida'], tetris: ['Blocos', 'linha'], tintas: ['Tintas', 'fase'] };
  const conta = (n, j) => `${n} ${JOGOS[j][1]}${n > 1 ? 's' : ''}`;
  const nome = a => `${(FIGS[a.f] || FIGS[0])[1]} ${JEITOS[a.j] || JEITOS[0]} ${a.n}`, rosto = a => { const k = (FIGS[a.f] || FIGS[0])[0]; return `<span class="rk-av" style="background:${JG.FIG[k][0]}">${JG.figura(k)}</span>`; };
  const sorteia = () => ({ f: Math.random() * FIGS.length | 0, j: Math.random() * JEITOS.length | 0, n: 1 + (Math.random() * 99 | 0) });
  const demo = () => !_SB || !U || U.id === 'demo';
  /* {aceita: true|false, f, j, n}. Sem registro = ainda não perguntou */
  const eu = v => v === undefined ? ls('dr_rk_' + uid()) : ls('dr_rk_' + uid(), v);
  const rpc = async (f, a) => { const { data, error } = await _SB.rpc(f, a); if (error) throw error; return data; };
  let jogo = 'pedras', sempre = false, novo = null, ult = null, vez = 0;

  /* resultado que não subiu (sem internet) espera e vai junto do próximo, dentro da mesma semana */
  const semana = () => { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const fila = v => { if (v !== undefined) return ls('dr_rkp_' + uid(), v); const q = ls('dr_rkp_' + uid()); return q && q.s === semana() ? q : { s: semana(), p: {} }; };
  async function envia(j, n) {
    if (demo()) return exemplo(j, false);
    const q = fila(); if (n > (q.p[j] || 0)) q.p[j] = n; fila(q); let r = null;
    for (const k of Object.keys(q.p)) { const v = await rpc('ranking_enviar', { p_jogo: k, p_pontos: q.p[k] }); if (k === j) r = v; const a = fila(); if (a.p[k] === q.p[k]) { delete a.p[k]; fila(a); } }
    return r;
  }
  /* na demonstração não há banco: a lista é de exemplo e a tela diz isso */
  function exemplo(j, s) {
    const teto = { pedras: 41, flap: 58, pop: 164, pong: 72, tetris: 63, tintas: 34 }[j], l = Array.from({ length: 23 }, (_, i) => ({ f: (i * 7 + j.length) % 12, j: (i * 5 + 13 + j.length * 3) % 24, n: (i * 37 + 11) % 99 + 1, p: Math.max(1, Math.round(teto * (s ? 1.4 : 1) * (1 - i / 26) ** 1.5)) })), e = eu(), p = +gBest(j);
    if (e && e.aceita && p) l.push({ f: e.f, j: e.j, n: e.n, p, eu: true }); l.sort((a, b) => b.p - a.p); l.forEach((x, i) => x.pos = i && l[i - 1].p === x.p ? l[i - 1].pos : i + 1); const m = l.find(x => x.eu);
    return { total: l.length, lista: l.slice(0, 20), eu: m ? { pos: m.pos, p: m.p } : null, apelido: e && e.aceita ? e : null };
  }

  /* ── fim de um jogo ── */
  document.addEventListener('jogo:fim', async e => {
    const { jogo: j, pontos: n } = e.detail, d = el('gv-rank'); d.hidden = true; if (!JOGOS[j] || !(n > 0)) return;
    ult = { j, n }; const s = eu(), eu_ = ++vez;
    if (!s) return void setTimeout(() => { if (eu_ === vez && el('gv-over').classList.contains('on') && el('vgame').classList.contains('on')) pergunta(); }, 2000);
    if (s.aceita) mostraPos(j, n, eu_);
  });
  async function mostraPos(j, n, v = vez) { const d = el('gv-rank'); try { const r = await envia(j, n); if (v !== vez || !r || !r.eu) return; d.innerHTML = `<b>${r.eu.pos}º</b><span>${r.total > 1 ? `nesta semana, entre ${r.total} pessoas` : 'Primeiro resultado desta semana'}</span>`; d.hidden = false; } catch (e) { } }

  /* ── autorização ── */
  const pintaApelido = () => { el('rk-novo').innerHTML = rosto(novo) + `<b>${nome(novo)}</b>`; };
  function pergunta() {
    const s = eu(); novo = s && s.f !== undefined ? { f: s.f, j: s.j, n: s.n } : sorteia();
    el('rk-res').textContent = ult ? `Você fez ${conta(ult.n, ult.j)}. Dá pra comparar com outras pessoas do app sem dizer quem você é.` : 'Dá pra comparar seus resultados com os de outras pessoas do app sem dizer quem você é.';
    pintaApelido(); openMod('mrkjogo');
  }
  const sortear = () => { novo = sorteia(); pintaApelido(); vib(6); };
  async function aceitar(b) {
    b.disabled = true;
    try { if (!demo()) await rpc('ranking_entrar', { p_figura: novo.f, p_jeito: novo.j, p_numero: novo.n }); eu({ aceita: true, ...novo }); syncToCloud(); closeMod('mrkjogo'); if (ult && el('vgame').classList.contains('on')) mostraPos(ult.j, ult.n); else { if (ult) await envia(ult.j, ult.n).catch(() => { }); lista(); } }
    catch (e) { toast('Não consegui agora. Tente de novo em instantes.'); }
    b.disabled = false;
  }
  /* o "não" vale pra sempre: só volta a aparecer se a pessoa procurar */
  const recusar = () => { const s = eu(); if (!s) { eu({ aceita: false }); syncToCloud(); } closeMod('mrkjogo'); };
  async function sair(b) {
    if (b.dataset.v !== '1') { b.dataset.v = '1'; b.textContent = 'Apagar meus resultados?'; setTimeout(() => { if (b.isConnected) { b.dataset.v = ''; b.textContent = 'Sair do ranking'; } }, 4000); return; }
    try { if (!demo()) await rpc('ranking_sair'); fila({ s: semana(), p: {} }); eu({ aceita: false }); syncToCloud(); toast('Pronto. Seus resultados saíram do ranking.'); lista(); } catch (e) { toast('Não consegui agora. Tente de novo em instantes.'); }
  }

  /* ── tela ── */
  function abre(j) { if (j && JOGOS[j]) { jogo = j; sempre = false; } el('rk-jogos').innerHTML = Object.keys(JOGOS).map(k => `<button data-k="${k}" onclick="RANK.troca('${k}')">${JOGOS[k][0]}</button>`).join(''); showV('vrank'); lista(); }
  const volta = () => { if (JG.tipo) showV('vgame'); else showV('vapp'); };
  const troca = k => { jogo = k; lista(); }, periodo = s => { sempre = s; lista(); };
  async function lista() {
    const c = el('rk-corpo'), pe = el('rk-pe'), meu = jogo + sempre; document.querySelectorAll('#rk-jogos button').forEach(b => { const on = b.dataset.k === jogo; b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
    document.querySelectorAll('#rk-per button').forEach(b => b.classList.toggle('on', (b.dataset.s === '1') === sempre)); c.classList.add('espera'); let r;
    try { r = demo() ? exemplo(jogo, sempre) : await rpc('ranking_ver', { p_jogo: jogo, p_sempre: sempre }); } catch (e) { if (meu !== jogo + sempre) return; c.classList.remove('espera'); pe.innerHTML = ''; c.innerHTML = '<div class="rk-vz"><b>O ranking não carregou</b><p>Pode ser a conexão.</p><button class="gv-btn" onclick="RANK.lista()">Tentar de novo</button></div>'; return; }
    if (meu !== jogo + sempre) return; c.classList.remove('espera');
    /* entrou por outro aparelho, ou saiu: o banco manda */
    if (!demo()) { const s = eu(); if (r.apelido && !(s && s.aceita)) eu({ aceita: true, ...r.apelido }); if (!r.apelido && s && s.aceita) eu({ aceita: false, f: s.f, j: s.j, n: s.n }); }
    const l = r.lista, dentro = !!r.apelido, cx = (x, i) => x ? `<div class="rk-p p${i}${x.eu ? ' eu' : ''}">${rosto(x)}<b>${nome(x)}</b><span>${conta(x.p, jogo)}</span><i>${x.pos}</i></div>` : `<div class="rk-p p${i} vago"><i>${i}</i></div>`;
    c.innerHTML = !l.length ? `<div class="rk-vz"><b>Ninguém por aqui ainda</b><p>${sempre ? 'O ranking começa com o primeiro resultado.' : 'Esta semana ainda está vazia. O primeiro resultado abre o placar.'}</p><button class="gv-btn" onclick="RANK.jogar()">Jogar ${JOGOS[jogo][0]}</button></div>`
      : `<div class="rk-pod">${cx(l[1], 2)}${cx(l[0], 1)}${cx(l[2], 3)}</div><ol class="rk-l">${l.slice(3).map(x => `<li${x.eu ? ' class="eu"' : ''}><em>${x.pos}</em>${rosto(x)}<b>${x.eu ? 'Você, ' : ''}${nome(x)}</b><span>${x.p}</span></li>`).join('')}</ol>${demo() ? '<p class="rk-nota">Lista de exemplo. Com uma conta, aparecem pessoas de verdade.</p>' : ''}`;
    const longe = r.eu && !l.some(x => x.eu);
    pe.innerHTML = dentro ? `${longe ? `<div class="rk-meu"><em>${r.eu.pos}</em>${rosto(r.apelido)}<b>Você, ${nome(r.apelido)}</b><span>${r.eu.p}</span></div>` : ''}<div class="rk-ac"><span>Você é ${nome(r.apelido)}</span><button onclick="RANK.muda()">Trocar apelido</button><button onclick="RANK.sair(this)">Sair do ranking</button></div>`
      : `<button class="gv-btn" onclick="RANK.entra()">Participar do ranking</button><p class="rk-nota">Aparece só um apelido sorteado. Os jogos funcionam igual sem participar.</p>`;
  }
  return { rosto, nome, abre, volta, troca, periodo, lista, sortear, aceitar, recusar, sair, entra() { ult = ult || (+gBest(jogo) ? { j: jogo, n: +gBest(jogo) } : null); pergunta(); }, muda() { ult = null; pergunta(); }, jogar() { abrirJogo(jogo); }, FIGS, JEITOS, JOGOS };
})();
