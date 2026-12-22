/* landing do dichava: maioridade, menu, Dichavaldo, mistura, carta, modo discreto e instalação */
const $ = i => document.getElementById(i), $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* maioridade: mesma chave da landing atual */
function ageOk() { try { localStorage.setItem('dr_maior', '1'); } catch (e) { } document.documentElement.classList.add('maior'); $('top').tabIndex = -1; $('top').focus({ preventScroll: true }); }
function ageNo() { $('idade-b').hidden = true; $('age-no').hidden = false; }
if (!document.documentElement.classList.contains('maior')) $('idade-b').firstElementChild.focus({ preventScroll: true });

/* menu */
{
  const nav = $('nav'), bt = $('nav-m');
  const fecha = f => $$('.cai.on').forEach(c => { if (c !== f) { c.classList.remove('on'); c.firstElementChild.setAttribute('aria-expanded', false); } });
  const menu = on => { nav.classList.toggle('on', on); bt.setAttribute('aria-expanded', on); bt.textContent = on ? 'Fechar' : 'Menu'; };
  bt.onclick = () => menu(!nav.classList.contains('on'));
  $$('.cai>button').forEach(b => b.onclick = e => { e.stopPropagation(); const c = b.parentNode; fecha(c); b.setAttribute('aria-expanded', c.classList.toggle('on')); });
  document.addEventListener('click', e => { if (!e.target.closest('.cai')) fecha(); if (e.target.closest('.nav-l a')) { menu(false); fecha(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { fecha(); menu(false); } });
  const rola = () => { nav.classList.toggle('solta', scrollY > 30); const f = document.querySelector('.fim').getBoundingClientRect(); $('fixo').classList.toggle('on', scrollY > innerHeight && f.top > innerHeight * .8); };
  addEventListener('scroll', rola, { passive: true }); rola();
}

/* Dichavaldo olha pra quem mexe na página e fala quando tocam nele */
{
  const d = $('dich'), olhos = d.querySelector('.olhos'), F = ['Oi. Eu sou o Dichavaldo.', 'Ei, faz cócegas.', 'Bebeu água hoje?', 'Um dia de cada vez.', 'A vontade é uma onda. Ela passa.', 'Aqui ninguém leva bronca.', 'Vai misturar? Dá uma olhada ali embaixo.'];
  let n = 0;
  const olha = (x, y) => { const r = d.getBoundingClientRect(), a = x - r.left - r.width / 2, b = y - r.top - r.height / 2, k = Math.hypot(a, b) || 1, f = Math.min(1, k / 260); olhos.style.transform = `translate(${a / k * 15 * f}px,${-b / k * 11 * f}px)`; };
  addEventListener('pointermove', e => olha(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => olha(e.clientX, e.clientY), { passive: true });
  d.onclick = () => { n = (n + 1) % F.length; $('fala').textContent = F[n]; if (!calmo) d.animate([{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'scale(.95,1.07) rotate(-3deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
}

/* no computador, a demonstração abre dentro do celular da página */
{
  const v = $('viva');
  $('demo-l').addEventListener('click', e => {
    if (innerWidth < 900 || e.metaKey || e.ctrlKey) return; e.preventDefault();
    if (v.querySelector('iframe')) return;
    const f = document.createElement('iframe'); f.src = $('demo-l').getAttribute('href'); f.title = 'Demonstração do dichava'; v.style.setProperty('--esc', v.clientWidth / 390); $('top').classList.add('demo'); v.appendChild(f); v.classList.add('on');
    f.onload = () => { $('fala').textContent = 'Pode mexer. É uma demonstração.'; };
  });
}

/* vai misturar? */
{
  const S = Object.keys(MIX.s); let a = 'Álcool', b = 'Benzodiaz.', vez = 0;
  const p = $('pilulas');
  p.innerHTML = S.map(s => `<button data-s="${s}">${s}</button>`).join('');
  const mostra = () => {
    const k = t => MIX[t][a + '|' + b] || MIX[t][b + '|' + a] || '', n = MIX.n[k('m') || 'N'];
    [...p.children].forEach(x => x.setAttribute('aria-pressed', x.dataset.s === a || x.dataset.s === b));
    $('duelo').innerHTML = `<div class="du-c"><span>${MIX.s[a].v}</span><span>${MIX.s[b].v}</span><strong style="background:${n[1]}">${n[0]}</strong></div>
      <div class="du-n"><b>${a}<small>${MIX.s[a].c}</small></b><b>${b}<small>${MIX.s[b].c}</small></b></div>
      <p class="du-x">${n[2]}</p>${k('o') ? `<p class="du-o"><b>Nessa combinação:</b> ${k('o')}</p>` : ''}${k('a') ? `<p class="du-a"><b>Sinais de alerta:</b> ${k('a')}</p>` : ''}`;
  };
  /* tocar numa terceira troca a mais antiga das duas */
  p.onclick = e => { const s = e.target.dataset.s; if (!s || s === a || s === b) return; vez++ % 2 ? b = s : a = s; mostra(); };
  mostra();
}

/* carta de reflexão */
{
  const t = $('tarot'), f = $('tr-f'), b = $('carta-b'); let fila = [];
  const vira = () => {
    if (t.classList.contains('on')) { t.classList.remove('on'); b.textContent = 'Virar a carta'; return; }
    if (!fila.length) fila = CARTAS.map((_, i) => i).sort(() => Math.random() - .5);
    const c = CARTAS[fila.pop()];
    f.style.background = c.b; f.innerHTML = `<span class="tr-j">${c.v}</span><b class="tr-n">${c.n}</b><strong>${c.q}</strong><span class="tr-s">${c.s}</span><i>${c.r}</i>`;
    t.classList.add('on'); b.textContent = 'Tirar outra';
  };
  t.onclick = vira;
  b.onclick = () => { if (t.classList.contains('on')) { vira(); setTimeout(vira, calmo ? 0 : 480); } else vira(); };
}

/* modo discreto e ícone */
{
  const c = $('celular'), ch = $('chave'), ab = $('abrindo'); let op = '1', tm;
  const pinta = abre => {
    const d = ch.getAttribute('aria-checked') === 'true', n = d ? '2' : op;
    $('ic-img').src = `../icones/app-${n}-192.png`; $('ic-n').textContent = d ? 'Diário' : 'dichava'; c.classList.toggle('disc', d);
    ch.lastElementChild.textContent = d ? 'Desligar o modo discreto' : 'Ligar o modo discreto';
    $$('#escolha button').forEach(b => b.setAttribute('aria-checked', b.dataset.op === n));
    if (!abre) return;
    ab.innerHTML = d ? '<svg viewBox="0 0 120 150"><text x="46" y="132" font-family="Bagel" font-size="150" text-anchor="middle">d</text><path d="M79 44C76 22 88 8 112 5C114 28 101 42 79 44Z" fill="#1F8A46"/></svg>' : '<b>dichava</b><img src="../img/dichavaldo.svg" alt="">';
    clearTimeout(tm); ab.classList.remove('on'); void ab.offsetWidth; ab.classList.add('on'); tm = setTimeout(() => ab.classList.remove('on'), 1900);
  };
  ch.onclick = () => { ch.setAttribute('aria-checked', ch.getAttribute('aria-checked') !== 'true'); pinta(true); };
  $('escolha').onclick = e => { const b = e.target.closest('button'); if (!b) return; op = b.dataset.op; ch.setAttribute('aria-checked', false); pinta(); };
}

/* como instalar: já abre na aba do aparelho */
{
  const abas = $$('.abas button'), vai = t => abas.forEach(b => { const on = b.dataset.t === t; b.setAttribute('aria-selected', on); $('st-' + b.dataset.t).hidden = !on; });
  abas.forEach(b => b.onclick = () => vai(b.dataset.t)); if (/android/i.test(navigator.userAgent)) vai('and');
}
