/* dichava.app — o campo da Floresta.
   Segunda começa vazio. Cada pessoa que se cuida na semana planta uma árvore; a árvore dela cresce a cada cuidado.
   Desenhado em canvas: aguenta centenas de árvores sem pesar no celular. */
const CAMPO = (() => {
  const TAU = Math.PI * 2, MAX = 260, VERDES = [['#2F9B55', '#1F7C43'], ['#46A85F', '#2F8E4C'], ['#1F6B3E', '#17552F'], ['#6FBF73', '#4FA45A'], ['#3C8F6B', '#2B7356']], MINHA = ['#FFC93C', '#F2A91F'];
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches, mola = t => t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9);
  /* tamanho da árvore pelos cuidados da semana: 0 nada, 1 broto, 2 muda, 3 jovem, 4 grande, 5 com frutos */
  const fase = n => n <= 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 11 ? 3 : n < 18 ? 4 : 5;

  function arvore(x, px, py, s, f, tipo, [a, b], bal = 0) {
    if (s <= 0.01 || !f) return; const t = [0, .8, .62, .82, 1, 1.12][f] * s; x.save(); x.translate(px, py); x.fillStyle = 'rgba(10,50,30,.2)'; x.beginPath(); x.ellipse(3 * t, 0, (f === 1 ? 9 : 20) * t, (f === 1 ? 3 : 5.5) * t, 0, 0, TAU); x.fill(); x.rotate(bal); x.scale(t, t);
    const c = (cx, cy, r, k) => { x.fillStyle = k; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
    if (f === 1) { x.strokeStyle = b; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-1, -9, 0, -17); x.stroke(); [-1, 1].forEach(d => { x.fillStyle = d < 0 ? a : b; x.beginPath(); x.moveTo(0, -13); x.bezierCurveTo(d * 3, -26, d * 14, -28, d * 18, -23); x.bezierCurveTo(d * 16, -13, d * 8, -10, 0, -13); x.fill(); }); }
    else { x.fillStyle = '#7A4A2A'; x.fillRect(-3.4, -28, 6.8, 28);
      if (tipo === 0) { c(0, -44, 23, a); x.save(); x.beginPath(); x.rect(0, -80, 40, 80); x.clip(); c(0, -44, 23, b); x.restore(); }
      else if (tipo === 1) [[0, -82, 17, -46], [0, -62, 23, -14]].reverse().forEach(([, y1, w, y0]) => { x.fillStyle = a; x.beginPath(); x.moveTo(0, y1); x.lineTo(w, y0); x.lineTo(-w, y0); x.fill(); x.fillStyle = b; x.beginPath(); x.moveTo(0, y1); x.lineTo(w, y0); x.lineTo(0, y0); x.fill(); });
      else { c(-13, -36, 15, a); c(12, -36, 16, b); c(0, -51, 17, a); x.save(); x.beginPath(); x.rect(0, -80, 40, 80); x.clip(); c(0, -51, 17, b); x.restore(); }
      if (f === 5) [[-9, -40], [8, -48], [3, -34], [-4, -54]].forEach(([p, q]) => c(p, q, 3.3, '#EE5A2A')); }
    x.restore();
  }

  /* d = { pessoas, tam:[brotos, médias, grandes], dias:[total até seg, até ter, ...], minhas } */
  function monta(cv, d, op = {}) {
    const x = cv.getContext('2d'), noite = document.documentElement.classList.contains('escuro'), r = cv.getBoundingClientRect(), e = Math.min(2.5, devicePixelRatio || 1), W = r.width, H = r.height; cv.width = W * e; cv.height = H * e; x.setTransform(e, 0, 0, e, 0, 0);
    const hz = op.hz || .3, outros = Math.max(0, d.pessoas - (d.minhas ? 1 : 0)), n = Math.min(MAX, outros), eu = { x: W * .5, y: H * (op.euY || .8) }, L = [];
    /* pouca gente, árvores maiores; muita gente, menores e mais juntas */
    const base = Math.max(.46, Math.min(1.15, 5.6 / Math.sqrt(Math.max(24, n)))) * (W / 390) ** .6, tt = d.tam || [1, 1, 1], soma = tt[0] + tt[1] + tt[2] || 1;
    for (let i = 1, k = 0; k < n && i < 3000; i++) { const u = halton(i, 2), v = halton(i, 3), y = H * (hz + .07 + v ** .8 * (.93 - hz - .05)), p = .5 + .75 * (y / H - hz) / (1 - hz), px = (u * 1.08 - .04) * W; if (!op.semEu && Math.abs(px - eu.x) < Math.min(62, H * .14) && y > eu.y - Math.min(80, H * .17) && y < eu.y + Math.min(62, H * .14)) continue; const q = halton(k + 1, 5); L.push({ x: px, y, s: base * p, t: k % 3, c: VERDES[(k * 7) % 5], f: q < tt[0] / soma ? 1 : q < (tt[0] + tt[1]) / soma ? 2 + k % 2 : 4, k, bal: 0 }); k++; }
    const ord = L.slice().sort((a, b) => a.y - b.y), dias = d.dias && d.dias.length ? d.dias : [d.pessoas], tot = Math.max(1, dias[dias.length - 1]);
    const chao = () => { const g = (y, a, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W + 12; i += 12) x.lineTo(i, H * y + Math.sin(i / W * 5 + a) * H * .018); x.lineTo(W, H); x.fill(); }; x.clearRect(0, 0, W, H); g(hz - .035, 1, noite ? '#41307A' : '#A6D9B4'); g(hz + .02, 3, noite ? '#1F5139' : '#8FD39C'); g(.62, 5, noite ? '#1B4731' : '#83CB91'); x.fillStyle = noite ? 'rgba(255,255,255,.06)' : 'rgba(31,124,67,.16)'; for (let i = 1; i < 90; i++) { const v = halton(i, 7), y = H * (hz + .06 + v * (.92 - hz)); x.fillRect(halton(i, 2) * W, y, 5 * (y / H), 2); } };
    let ef = op.de !== undefined ? op.de : d.minhas; const fEu = fase(d.minhas), de = fase(ef);
    const cena = (t, te) => { /* t: 0..1 da semana; te: 0..1 do crescimento da minha */ chao(); let feito = op.semEu; const minha = () => { feito = true; const S = base * 1.1 + .75; if (fEu) { const troca = fEu !== de && te < 1; arvore(x, eu.x, eu.y, S * (troca && te < .3 ? 1 + Math.sin(te / .3 * Math.PI) * .08 : troca ? .72 + .28 * mola((te - .3) / .7) : mola(Math.min(1, te * 1.4))), troca && te < .3 ? de || 1 : fEu, 0, MINHA, 0); } else { x.fillStyle = noite ? '#5B3A22' : '#A9744A'; x.beginPath(); x.ellipse(eu.x, eu.y, 26, 9, 0, 0, TAU); x.fill(); x.fillStyle = '#7A4A2A'; x.beginPath(); x.ellipse(eu.x, eu.y - 1.5, 12, 4, 0, 0, TAU); x.fill(); } };
      for (const a of ord) { if (!feito && a.y > eu.y) minha(); const k = (t * 1.12 - a.k / Math.max(1, n)) * 9; if (k <= 0) continue; arvore(x, a.x, a.y, a.s * mola(Math.min(1, k)), a.f, a.t, a.c, a.bal); } if (!feito) minha(); };
    let raf = 0; const para = () => cancelAnimationFrame(raf);
    const passa = (dur, fim) => { para(); const t0 = performance.now(), q = now => { const t = Math.min(1, (now - t0) / dur), te = Math.max(0, Math.min(1, (now - t0 - dur) / 900)); cena(t, te); if (op.dia) { const alvo = t * tot; let i = dias.findIndex(v => v >= alvo - .001); if (i < 0) i = dias.length - 1; op.dia(t < 1 ? i : -1, Math.round(t * d.pessoas)); } if (t < 1 || te < 1) raf = requestAnimationFrame(q); else { cena(1, 1); if (fim) fim(); } }; raf = requestAnimationFrame(q); };
    if (op.anima && !calmo()) passa(op.anima, op.fim); else { cena(1, 1); if (op.dia) op.dia(-1, d.pessoas); if (op.fim) op.fim(); }
    cv.onpointerdown = op.toca ? ev => { const px = ev.offsetX, py = ev.offsetY; let m = null, md = 46; ord.forEach(a => { const q = Math.hypot(a.x - px, a.y - 22 * a.s - py); if (q < md) { md = q; m = a; } }); if (!m || calmo()) return; const t0 = performance.now(); vib(4); para(); const q = now => { const t = (now - t0) / 700; m.bal = t < 1 ? Math.sin(t * 16) * .16 * (1 - t) : 0; cena(1, 1); if (t < 1) raf = requestAnimationFrame(q); }; raf = requestAnimationFrame(q); } : null;
    return { para, eu };
  }
  return { monta, fase };
})();
