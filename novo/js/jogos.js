/* dichava.app — jogos da Pausa.
   Substitui o miolo dos jogos do motor.js. Mesmos nomes de função, recordes (dr_gbest_*, dr_membest_*) e XP da pausa.
   A física anda sempre a 60 passos por segundo, então o jogo tem a mesma velocidade em qualquer tela. */
const JG = (() => {
  const K = '#2A1540', TAU = Math.PI * 2, el = i => document.getElementById(i);
  const cv = el('game-cv'), x = cv.getContext('2d'), tela = el('gv-tela');
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const chave = k => 'dr_jg_' + k + '_' + (k === 'areia' ? uid().slice(0, 8) + '_local' : uid()), guarda = (k, v) => ls(chave(k), v), le = k => ls(chave(k));   // a imagem da areia é grande: sem o id completo na chave, não entra na cópia da conta
  const sorte = (a, b) => a + Math.random() * (b - a), um = l => l[Math.random() * l.length | 0], entre = (v, a, b) => Math.max(a, Math.min(b, v));
  let W = 380, H = 500, g = null, raf = 0, tipo = '', faisca = [];

  /* ── palco ── */
  function mede() {
    const r = tela.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!r.width) return;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); H = Math.round(W * r.height / r.width);
    const e = cv.width / W; x.setTransform(e, 0, 0, e, 0, 0); x.lineJoin = x.lineCap = 'round';
  }
  function roda(jogo) {
    cancelAnimationFrame(raf); g = jogo; let t0 = performance.now(), resto = 0;
    const q = t => { if (g !== jogo) return; raf = requestAnimationFrame(q); resto += Math.min(100, Math.max(0, t - t0)); t0 = t; while (resto >= 16.6) { resto -= 16.6; if (g.passo) g.passo(); if (g !== jogo) return; } g.desenha(); brilha(); };
    raf = requestAnimationFrame(q);
  }
  const ponto = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.width]; };
  let preso = false;
  cv.addEventListener('pointerdown', e => { if (!g || !g.baixo) return; e.preventDefault(); preso = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } g.baixo(...ponto(e)); });
  cv.addEventListener('pointermove', e => { if (g && g.move && (preso || e.pointerType === 'mouse')) g.move(...ponto(e), preso); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => { if (!preso) return; preso = false; if (g && g.solta) g.solta(...ponto(e)); }));
  document.addEventListener('keydown', e => { if (g && g.tecla && !el('gv-over').classList.contains('on') && g.tecla(e.key)) e.preventDefault(); });
  if (window.ResizeObserver) new ResizeObserver(() => { if (el('vgame').classList.contains('on')) { mede(); if (g && g.mediu) g.mediu(); } }).observe(tela);

  /* ── traço ── */
  const pinta = (c, lw) => { x.fillStyle = c; x.fill(); if (lw !== 0) { x.lineWidth = lw || 4; x.strokeStyle = K; x.stroke(); } };
  const bola = (a, b, r, c, lw) => { x.beginPath(); x.arc(a, b, r, 0, TAU); pinta(c, lw); };
  const oval = (a, b, rx, ry, c, lw, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, TAU); pinta(c, lw); };
  const caixa = (a, b, w, h, r, c, lw) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); pinta(c, lw); };
  const risco = (c, lw, ...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.strokeStyle = c; x.lineWidth = lw; x.stroke(); };
  const letra = (t, a, b, s, c, f = 'Bagel', al = 'center') => { x.font = `${f === 'Bagel' ? 400 : 700} ${s}px ${f},Gabarito,sans-serif`; x.textAlign = al; x.fillStyle = c; x.fillText(t, a, b); };
  const morro = (y, a, f, d, c) => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 10) x.lineTo(i, y + Math.sin(i * f + d) * a + Math.sin(i * f * 2.3 + d * 1.7) * a * .4); x.lineTo(W, H); x.fillStyle = c; x.fill(); };
  const nuvem = (a, b, s, c = '#fff') => { x.fillStyle = c; x.beginPath(); x.arc(a, b, 15 * s, 0, TAU); x.arc(a + 19 * s, b - 9 * s, 19 * s, 0, TAU); x.arc(a + 42 * s, b, 15 * s, 0, TAU); x.rect(a, b, 42 * s, 15 * s); x.fill(); };
  const fundo = c => { x.fillStyle = c; x.fillRect(0, 0, W, H); };
  const folha = (a, b, s, r, c) => { x.save(); x.translate(a, b); x.rotate(r); x.scale(s, s); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-13, -10, -12, -28, 0, -40); x.bezierCurveTo(12, -28, 13, -10, 0, 0); pinta(c, 3.4 / s); x.restore(); };
  const estoura = (a, b, c, n = 9, v = 3) => { if (!calmo()) for (let i = 0; i < n; i++) { const t = i / n * TAU + sorte(0, .5), k = sorte(.6, 1) * v; faisca.push({ a, b, u: Math.cos(t) * k, w: Math.sin(t) * k, c, t: 1, r: sorte(2.5, 5) }); } };
  function brilha() { faisca = faisca.filter(f => (f.t -= .035) > 0); faisca.forEach(f => { f.a += f.u; f.b += f.w; f.w += .06; x.globalAlpha = f.t; x.fillStyle = f.c; x.beginPath(); x.arc(f.a, f.b, f.r, 0, TAU); x.fill(); }); x.globalAlpha = 1; }

  /* ── moldura ── */
  const dica = t => { const d = el('gv-hint'); d.textContent = t; d.style.visibility = t ? '' : 'hidden'; };
  const placar = n => { el('gv-score').textContent = n; };
  /* botões embaixo do palco: [texto, função, ligado?, extra] */
  const botoes = l => { const t = el('gv-tools'); t.innerHTML = ''; t.hidden = !l; (l || []).forEach(b => { const e = document.createElement('button'); if (b.cor) { e.className = 'cor'; e.style.background = b.cor; e.setAttribute('aria-label', b.nome); } else e.innerHTML = (b.ic ? ic(b.ic) : '') + `<span>${b.t}</span>`; if (b.c) e.classList.add(b.c); if (b.on !== undefined) e.setAttribute('aria-pressed', !!b.on); e.disabled = !!b.off; e.onclick = b.f; t.append(e); }); };
  const fecha = (t, p, bt = 'Jogar de novo', f = restartJogo) => { el('gv-over-t').textContent = t; el('gv-over-p').textContent = p; const b = el('gv-over').querySelector('.gv-btn'); b.textContent = bt; b.onclick = f; el('gv-over').classList.add('on'); };

  const JOGOS = {};
  /* {nome, conta: rótulo do placar (sem = sem placar), inicia} */
  const novo = (id, o) => { JOGOS[id] = o; };
  const PREM = ['tetris', 'pong', 'pop', 'memoria'];

  function comeca() {
    cancelAnimationFrame(raf); if (g && g.fim) g.fim(); g = null; faisca = []; const j = JOGOS[tipo];
    el('gv-over').classList.remove('on'); el('gv-rank').hidden = true; el('gv-svg').hidden = true; cv.style.display = ''; botoes(null); dica(''); placar(0); mede(); const h = H; j.inicia(); mede();
    if (Math.abs(H - h) > 1) { if (g && g.fim) g.fim(); g = null; j.inicia(); }   // os botões mudaram a altura do palco: começa já na medida certa
  }
  abrirJogo = function (t) {
    if (!isPremium() && PREM.includes(t)) return abrirPremium();
    const j = JOGOS[t]; if (!j) return; tipo = _gameType = t; try { xpPausa(); } catch (e) { }
    el('gv-title').textContent = j.nome; el('gv-hud').hidden = !j.conta; el('gv-score-l').textContent = j.conta || ''; el('gv-best').textContent = gBest(t);
    el('gv-pad').classList.toggle('on', t === 'tetris'); if (t === 'tetris') bindTetPad();
    fechaNB(); showV('vgame'); setTimeout(() => { if (tipo === t) comeca(); }, 60);
  };
  restartJogo = () => comeca();
  fecharJogo = function () { cancelAnimationFrame(raf); if (g && g.fim) g.fim(); g = null; tipo = ''; _tet = null; el('gv-pad').classList.remove('on'); el('gv-over').classList.remove('on'); botoes(null); showV('vapp'); };
  const avisaFim = (jogo, pontos) => document.dispatchEvent(new CustomEvent('jogo:fim', { detail: { jogo, pontos } }));
  const RESPIRO = ['A vontade já não está igual a quando você começou. Respira.', 'Sua cabeça descansou um pouco. Bebe uma água?', 'Uns minutos a menos de fissura. Isso conta.'];
  fimJogo = function (n) {
    const b = gBest(tipo), rec = n > b; if (rec) { gSetBest(tipo, n); el('gv-best').textContent = n; try { confete(); } catch (e) { } }
    vib(20); fecha(rec ? 'Novo recorde: ' + n : n + ' ' + JOGOS[tipo].conta, um(RESPIRO)); if (g) { const d = g.desenha; g = null; cancelAnimationFrame(raf); d(); }
    avisaFim(tipo, n);
  };

  /* ═══ Flappy Marola ═══ */
  novo('flap', { nome: 'Flappy Marola', conta: 'pontos', inicia() {
    let y = H * .45, v = 0, n = 0, t = 0, on = false; const GAP = 154, PW = 56, R = 15; let bs = [];
    const nasce = a => bs.push({ x: a, top: sorte(56, H - GAP - 110), f: sorte(0, 9) }); nasce(W + 60); nasce(W + 60 + (W + 60) / 2);
    const pula = () => { if (!on) { on = true; dica(''); } v = -7.4; vib(5); };
    dica('Toque pra voar');
    const bambu = (a, b, h, f) => { if (h <= 0) return; caixa(a, b, PW, h, 7, '#4FB765'); x.fillStyle = '#7FD48D'; x.fillRect(a + 9, b + 4, 9, h - 8); for (let i = b + (f * 9) % 50 + 20; i < b + h - 12; i += 58) risco(K, 4, [a, i], [a + PW, i]); };
    roda({ baixo: pula, tecla: k => (k === ' ' || k === 'ArrowUp') && (pula(), true),
      passo() { t++; if (!on) { y = H * .45 + Math.sin(t / 18) * 7; return; } v += .45; y += v; bs.forEach(b => b.x -= 2.3);
        if (bs[0].x < -PW - 8) { bs.shift(); nasce(bs[bs.length - 1].x + (W + 60) / 1.6); }
        for (const b of bs) { if (!b.ok && b.x + PW < 84) { b.ok = 1; placar(++n); vib(4); } if (84 + R > b.x && 84 - R < b.x + PW && (y - R < b.top || y + R > b.top + GAP)) return fimJogo(n); }
        if (y + R > H - 24 || y < R) fimJogo(n); },
      desenha() { fundo('#8FC8FF'); bola(W - 74, 84, 30, '#FFE08A', 0); const d = on ? t : 0; [[60, 96, 1], [250, 160, .8], [420, 60, 1.1]].forEach(([a, b, s]) => nuvem(((a - d * .35) % 520 + 520) % 520 - 70, b, s));
        morro(H - 118, 26, .013, d * .008, '#6DB7FF'); morro(H - 74, 18, .018, d * .02, '#2F9B55'); 
        bs.forEach(b => { bambu(b.x, -12, b.top + 12, b.f); bambu(b.x, b.top + GAP, H - b.top - GAP + 12, b.f + 3); folha(b.x + PW - 4, b.top - 14, .8, 1.1, '#A6E0B1'); folha(b.x + 5, b.top + GAP + 26, .8, -1.1, '#A6E0B1'); });
        morro(H - 20, 4, .03, d * .04, '#1F6B3E');
        x.save(); x.translate(84, y); x.rotate(entre(v * .05, -.35, .7)); const a = Math.sin(t * (on ? .55 : .3)) * .5; oval(-13, -19, 8, 17, '#fff', 3.4, -.7 + a); oval(3, -22, 8, 17, '#fff', 3.4, .1 + a); broto(x, -26, -21, 52); x.restore(); } });
  } });

  /* ═══ Estoura bolhas ═══ */
  novo('pop', { nome: 'Estoura bolhas', conta: 'bolhas', inicia() {
    let bs = [], t = 0, n = 0, fuga = 0, nv = 1, cada = 54, fim = 0; const COR = ['#FFC93C', '#FF9C80', '#C4A1FA', '#8ED69B', '#FFB8D2'];
    dica('Toque nas bolhas. Nos ouriços, não.');
    const nasce = () => { const o = Math.random() < Math.min(.3, .05 + nv * .025), r = o ? 23 : sorte(23, 38); bs.push({ x: sorte(r, W - r), y: H + r, r, v: (.75 + nv * .16) * sorte(.85, 1.35), c: um(COR), o, f: sorte(0, 9) }); };
    const ourico = b => { x.save(); x.translate(b.x, b.y); x.rotate(Math.sin(t / 30 + b.f) * .2); x.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? b.r * .82 : b.r * 1.32; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); pinta('#5A41A8', 3.4); bola(-6, -3, 5, '#fff', 0); bola(7, -3, 5, '#fff', 0); bola(-5, -2, 2.4, K, 0); bola(6, -2, 2.4, K, 0); x.beginPath(); x.arc(0, 10, 5, Math.PI * 1.1, Math.PI * 1.9); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(); x.restore(); };
    roda({ baixo(a, b) { if (fim) return; for (let i = bs.length - 1; i >= 0; i--) { const q = bs[i]; if (Math.hypot(q.x - a, q.y - b) < q.r + 9) { bs.splice(i, 1); if (q.o) { fim = 1; estoura(q.x, q.y, '#5A41A8', 18, 5); vib([50, 40, 70]); return; } estoura(q.x, q.y, q.c, 10, 3.2); placar(++n); vib(6); if (n % 10 === 0 && cada > 18) { nv++; cada -= 3; } return; } } },
      passo() { t++; if (fim) { if (++fim > 34) fimJogo(n); return; } if (t % cada === 0) nasce(); bs.forEach(b => { b.y -= b.v; b.x += Math.sin(t / 26 + b.f) * .35; }); for (const b of bs) if (b.y + b.r < 0) { b.sai = 1; if (!b.o) { fuga++; vib(8); } } bs = bs.filter(b => !b.sai); if (fuga >= 5) fimJogo(n); },
      desenha() { fundo('#1E8C93'); morro(H * .3, 12, .02, t / 60, '#187A84'); morro(H * .62, 14, .016, -t / 70, '#126873'); 
        [[36, 74, '#0E5560'], [66, 110, '#0C4A55'], [318, 96, '#0E5560'], [350, 130, '#0C4A55']].forEach(([a, h, c], i) => { x.beginPath(); x.moveTo(a - 9, H); x.quadraticCurveTo(a + Math.sin(t / 40 + i) * 20, H - h * .5, a + Math.sin(t / 40 + i) * 12, H - h); x.quadraticCurveTo(a + 12 + Math.sin(t / 40 + i) * 20, H - h * .5, a + 11, H); x.fillStyle = c; x.fill(); }); 
        bs.forEach(b => { if (b.o) return ourico(b); bola(b.x, b.y, b.r, b.c, 3.4); x.beginPath(); x.arc(b.x, b.y, b.r * .68, Math.PI * 1.05, Math.PI * 1.45); x.strokeStyle = '#fff'; x.lineWidth = b.r * .16; x.stroke(); });
        for (let i = 0; i < 5; i++) bola(W - 22 - i * 19, 24, 6, i < 5 - fuga ? '#fff' : '#0E5560', 0); letra('Nível ' + nv, 18, 30, 17, '#fff', 'Gabarito', 'left'); } });
  } });

  /* ═══ Blocos ═══ */
  novo('tetris', { nome: 'Blocos', conta: 'linhas', inicia() {
    const C = 10, L = 18, F = [['#8FC8FF', [[1, 1, 1, 1]]], ['#FFC93C', [[1, 1], [1, 1]]], ['#C4A1FA', [[0, 1, 0], [1, 1, 1]]], ['#8ED69B', [[0, 1, 1], [1, 1, 0]]], ['#EE5A2A', [[1, 1, 0], [0, 1, 1]]], ['#FFB8D2', [[1, 0, 0], [1, 1, 1]]], ['#5FD0C5', [[0, 0, 1], [1, 1, 1]]]];
    let m = Array.from({ length: L }, () => Array(C).fill(0)), a = null, prox = um(F), n = 0, t = 0, morto = false, some = [], ts = 0, S, X, Y;
    const mediu = () => { S = Math.floor(Math.min((W - 92) / C, H / L)); X = 0; Y = Math.floor((H - S * L) / 2); }; mediu();
    dica('Arraste a peça pro lado, toque pra girar, puxe pra baixo pra soltar.');
    const bate = (px, py, b) => b.some((r, i) => r.some((v, j) => v && (px + j < 0 || px + j >= C || py + i >= L || (py + i >= 0 && m[py + i][px + j]))));
    const nova = () => { const f = prox; prox = um(F); a = { c: f[0], b: f[1].map(r => r.slice()), x: (C - f[1][0].length) >> 1, y: 0 }; if (bate(a.x, a.y, a.b)) { morto = true; fimJogo(n); } };
    const gruda = () => { a.b.forEach((r, i) => r.forEach((v, j) => { if (v && a.y + i >= 0) m[a.y + i][a.x + j] = a.c; })); a = null; some = m.map((r, i) => r.every(Boolean) ? i : -1).filter(i => i >= 0); if (some.length) { ts = 12; vib(some.length > 1 ? [20, 40, 20] : 10); some.forEach(i => { for (let j = 0; j < C; j += 2) estoura(X + j * S + S / 2, Y + i * S, m[i][j], 2, 3); }); } else nova(); };
    const anda = d => { if (a && !bate(a.x + d, a.y, a.b)) { a.x += d; vib(4); return true; } }, desce = () => { if (!a) return; if (bate(a.x, a.y + 1, a.b)) gruda(); else a.y++; };
    const gira = () => { if (!a) return; const b = a.b[0].map((_, i) => a.b.map(r => r[i]).reverse()); for (const d of [0, -1, 1, -2, 2]) if (!bate(a.x + d, a.y, b)) { a.x += d; a.b = b; vib(5); return; } }, solta = () => { if (!a) return; while (!bate(a.x, a.y + 1, a.b)) a.y++; vib(8); gruda(); };
    const cel = (px, py, c, s = S) => { caixa(px + 1.5, py + 1.5, s - 3, s - 3, s * .26, c, 0); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(px + s * .32, py + s * .32, s * .11, 0, TAU); x.fill(); };
    let p0 = null; _tet = { move: d => anda(d), rot: gira, soft: desce, drop: solta };
    roda({ mediu, fim() { _tet = null; }, tecla: k => k === 'ArrowLeft' ? (anda(-1), 1) : k === 'ArrowRight' ? (anda(1), 1) : k === 'ArrowUp' ? (gira(), 1) : k === 'ArrowDown' ? (desce(), 1) : k === ' ' ? (solta(), 1) : 0,
      baixo(px, py) { p0 = { x: px, y: py, y0: py, m: 0 }; }, move(px, py, on) { if (!on || !p0) return; while (Math.abs(px - p0.x) > S) { const d = Math.sign(px - p0.x); anda(d); p0.x += d * S; p0.m = 1; } if (!p0.m && py - p0.y0 > S * 2.6) { solta(); p0 = null; } }, solta(px, py) { if (p0 && !p0.m && Math.abs(py - p0.y0) < 12) gira(); p0 = null; },
      passo() { if (ts) { if (--ts === 0) { some.forEach(i => { m.splice(i, 1); m.unshift(Array(C).fill(0)); }); n += some.length; placar(n); some = []; nova(); } return; } if (++t >= Math.max(14, 42 - (n >> 2) * 3)) { t = 0; desce(); } },
      desenha() { fundo('#2A1C57'); caixa(X, Y, S * C, S * L, 12, '#1E1343', 0); x.fillStyle = '#2A1C57'; for (let i = 1; i < L; i++) for (let j = 1; j < C; j++) { x.beginPath(); x.arc(X + j * S, Y + i * S, 1.7, 0, TAU); x.fill(); }
        m.forEach((r, i) => r.forEach((c, j) => { if (c) { x.globalAlpha = some.includes(i) ? ts / 12 : 1; cel(X + j * S, Y + i * S, c); x.globalAlpha = 1; } }));
        if (a) { let f = a.y; while (!bate(a.x, f + 1, a.b)) f++; a.b.forEach((r, i) => r.forEach((v, j) => { if (!v) return; x.globalAlpha = .22; cel(X + (a.x + j) * S, Y + (f + i) * S, a.c); x.globalAlpha = 1; cel(X + (a.x + j) * S, Y + (a.y + i) * S, a.c); })); }
        const q = X + S * C + 12; letra('Próxima', q, Y + 24, 16, '#BCAEDD', 'Gabarito', 'left'); prox[1].forEach((r, i) => r.forEach((v, j) => { if (v) cel(q + j * 19, Y + 38 + i * 19, prox[0], 19); })); } });
    nova();
  } });

  /* ═══ Ping-pong retrô ═══ */
  novo('pong', { nome: 'Ping-pong retrô', conta: 'rebatidas', inicia() {
    const P = 12, A = 82, E = '#2C3A14', NUM = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 1, 1], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
    let y = (H - A) / 2, c = y, bx = W / 2, by = H / 2, u = -2.9, v = 1.7, k = 1, n = 0, on = false; dica('Arraste o dedo pra cima e pra baixo. Você é a raquete da esquerda.');
    const mira = (_, b) => { y = entre(b - A / 2, 0, H - A); if (!on) { on = true; dica(''); } };
    roda({ baixo: mira, move: (a, b, pr) => { if (pr || on) mira(a, b); }, tecla: t => t === 'ArrowUp' ? (mira(0, y + A / 2 - 34), 1) : t === 'ArrowDown' ? (mira(0, y + A / 2 + 34), 1) : 0,
      passo() { if (!on) return; const ax = bx; bx += u * k; by += v * k; if (by < 7) { by = 7; v = Math.abs(v); } if (by > H - 7) { by = H - 7; v = -Math.abs(v); }
        const e = 14 + P + 7, d = W - 14 - P - 7; if (u < 0 && ax >= e && bx < e && by > y - 8 && by < y + A + 8) { bx = e; u = Math.abs(u); v = entre((by - y - A / 2) / (A / 2), -1, 1) * 4.5; placar(++n); k = Math.min(2.3, k + .04); vib(6); }
        c += entre((by - A / 2 - c) * .12, -2.6, 2.6); if (u > 0 && ax <= d && bx > d && by > c - 8 && by < c + A + 8) { bx = d; u = -Math.abs(u); v = entre((by - c - A / 2) / (A / 2), -1, 1) * 4.5; }
        if (bx < -8) fimJogo(n); else if (bx > W + 8) { bx = W / 2; by = H / 2; u = -3.4; v = sorte(-1.6, 1.6); k = 1; } },
      desenha() { fundo('#A3BF45'); x.fillStyle = 'rgba(44,58,20,.07)'; for (let i = 0; i < H; i += 4) x.fillRect(0, i, W, 1); x.fillStyle = E; for (let i = 6; i < H; i += 22) x.fillRect(W / 2 - 2, i, 4, 11);
        x.globalAlpha = .5; String(n).split('').forEach((q, i, l) => NUM[q].forEach((r, j) => [4, 2, 1].forEach((b, z) => { if (r & b) x.fillRect(W / 2 - 24 - (l.length - i) * 34 + z * 8, 22 + j * 8, 7, 7); }))); x.globalAlpha = 1;
        x.fillRect(14, y, P, A); x.fillRect(W - 14 - P, c, P, A); x.fillRect(bx - 7, by - 7, 14, 14); } });
  } });

  /* ═══ Memória ═══ */
  const D = (c, s) => [c, s]; const t = `stroke="${K}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"`;
  const FIG = {
    folha: D('#D5F0DA', `<path d="M32 58V26" ${t} fill="none"/><path d="M32 40C12 40 8 22 10 10c16 0 24 12 22 30zM32 46c18 2 24-14 22-26-14 0-24 10-22 26z" fill="#2F9B55" ${t}/>`),
    lua: D('#3A2A78', `<path d="M42 46A21 21 0 1 1 34 9a17 17 0 1 0 8 37z" fill="#FFC93C" ${t}/><circle cx="48" cy="18" r="3" fill="#fff"/><circle cx="54" cy="32" r="2.2" fill="#fff"/>`),
    gota: D('#CFE6FF', `<path d="M32 6c12 16 18 24 18 34a18 18 0 0 1-36 0c0-10 6-18 18-34z" fill="#3F8FE0" ${t}/><path d="M24 40a9 9 0 0 0 8 9" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`),
    sol: D('#8FC8FF', `<path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M18 46l-6 6" ${t}/><circle cx="32" cy="32" r="13" fill="#FFC93C" ${t}/>`),
    cogumelo: D('#FFE7A6', `<path d="M24 34h16l3 20q-11 6-22 0z" fill="#fff" ${t}/><path d="M8 36C8 18 19 9 32 9s24 9 24 27z" fill="#EE5A2A" ${t}/><circle cx="24" cy="24" r="4.5" fill="#fff"/><circle cx="41" cy="21" r="3.6" fill="#fff"/><circle cx="37" cy="30" r="2.6" fill="#fff"/>`),
    onda: D('#FFE7A6', `<path d="M4 52V38C10 20 26 12 40 18c12 5 12 18 3 20-6 1-9-4-6-8-12 0-14 14 2 18h21v4z" fill="#3F8FE0" ${t}/>`),
    estrela: D('#C4A1FA', `<path d="M32 7l7.5 16 17.500 2.300-12.800 12 3.300 17.200L32 46 16.500 54.500l3.300-17.200L7 25.300 24.500 23z" fill="#FFC93C" ${t}/>`),
    borboleta: D('#D5F0DA', `<path d="M31 32C22 10 6 10 8 24c1 9 12 10 23 8zM33 32c9-22 25-22 23-8-1 9-12 10-23 8zM31 33c-14 0-18 16-8 19 7 2 9-9 8-19zM33 33c14 0 18 16 8 19-7 2-9-9-8-19z" fill="#D6437F" ${t}/><path d="M32 22v28" ${t}/>`),
    flor: D('#FFD3E2', `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="16" rx="9" ry="12" fill="#fff" ${t} transform="rotate(${a} 32 32)"/>`).join('')}<circle cx="32" cy="32" r="8" fill="#FFC93C" ${t}/>`),
    abelha: D('#A6E0B1', `<ellipse cx="25" cy="18" rx="8" ry="12" fill="#fff" ${t} transform="rotate(-24 25 18)"/><ellipse cx="38" cy="18" rx="8" ry="12" fill="#fff" ${t} transform="rotate(16 38 18)"/><ellipse cx="32" cy="38" rx="21" ry="15" fill="#FFC93C" ${t}/><path d="M25 24v28M35 23.500v29" ${t} stroke-width="5"/><circle cx="46" cy="35" r="2.600" fill="${K}"/>`),
    caneca: D('#FFB59E', `<path d="M42 28h6q8 0 8 8t-8 8h-6" fill="none" ${t}/><path d="M12 22h32v22q0 10-10 10H22q-10 0-10-10z" fill="#5A41A8" ${t}/><path d="M22 14q-4-4 0-8M33 14q-4-4 0-8" ${t} fill="none"/>`),
    peixe: D('#8BDDE6', `<path d="M42 32l15-13v26z" fill="#FFC93C" ${t}/><ellipse cx="28" cy="32" rx="20" ry="14" fill="#EE5A2A" ${t}/><circle cx="18" cy="29" r="3" fill="${K}"/><path d="M30 22q7 10 0 20" fill="none" ${t}/>`)
  };
  const figura = n => `<svg viewBox="0 0 64 64" aria-hidden="true">${FIG[n][1]}</svg>`;
  const _abreMem = abrirMemoria;
  abrirMemoria = () => { if (!isPremium()) return abrirPremium(); try { xpPausa(); } catch (e) { } fechaNB(); _abreMem(); };
  memBuild = function () {
    const { pares } = memConfig(_memFase), n = pares * 2; _memFlip = []; _memLock = false; _memPairs = _memMoves = 0; _memTotal = pares;
    el('mem-fase').textContent = _memFase; el('mem-moves').textContent = '0'; el('mem-pairs').textContent = '0/' + pares; el('mem-over').classList.remove('on'); el('mem-hint').textContent = 'Vire duas cartas e ache os pares.';
    const mist = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; }, esc = mist(Object.keys(FIG)).slice(0, pares), gr = el('mem-grid');
    gr.style.gridTemplateColumns = `repeat(${{ 8: 2, 12: 3 }[n] || 4},1fr)`;
    gr.innerHTML = mist(esc.concat(esc)).map(f => `<div class="mem-card" role="button" tabindex="0" aria-label="Carta fechada" data-e="${f}"><div class="mem-card-in"><div class="mem-face mem-back"></div><div class="mem-face mem-front" style="background:${FIG[f][0]}">${figura(f)}</div></div></div>`).join('');
    gr.querySelectorAll('.mem-card').forEach(c => { c.onclick = () => { memClick(c); if (c.classList.contains('flip')) c.setAttribute('aria-label', c.dataset.e); }; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } }; });
  };
  const _vence = memVenceu; memVenceu = function () { _vence(); el('mem-over-t').textContent = `Fase ${_memFase} completa`; el('mem-over-p').textContent = `Você achou os pares em ${_memMoves} jogadas. ${um(RESPIRO)}`; el('mem-next').textContent = 'Próxima fase'; };

  /* lembrete não aparece no meio de um jogo */
  const _nt = notif; notif = function (...a) { if (document.querySelector('#vgame.on,#vmemoria.on')) return; return _nt(...a); };

  /* ── abas da estante ── */
  const aba = n => { document.querySelectorAll('#jg-abas button').forEach(b => { const on = b.dataset.g === n; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); document.querySelectorAll('#p-jogos .jogos[data-g]').forEach(j => j.hidden = j.dataset.g !== n); try { localStorage.setItem('dr_jg_aba', n); } catch (e) { } };
  try { aba(localStorage.getItem('dr_jg_aba') || 'acalmar'); } catch (e) { aba('acalmar'); }

  return { FIG, figura, K, TAU, x, cv, tela, el, novo, roda, comeca, mede, dica, placar, botoes, fecha, estoura, avisaFim, guarda, le, sorte, um, entre, calmo, aba, RESPIRO, bola, oval, caixa, risco, letra, morro, nuvem, fundo, folha, pinta, get W() { return W; }, get H() { return H; }, get tipo() { return tipo; }, get jogo() { return g; } };
})();
