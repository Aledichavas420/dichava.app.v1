/* páginas do dichava: menu e Dichavaldo */
const $ = i => document.getElementById(i), $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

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

/* Dichavaldo olha pra quem mexe na página e fala quando tocam nele. As falas vêm de cada página, em window.FALAS */
$$('.dich').forEach(d => {
  const olhos = d.querySelector('.olhos'), fala = $('fala'); let n = 0;
  const olha = e => { const r = d.getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2, k = Math.hypot(a, b) || 1, f = Math.min(1, k / 260); olhos.style.transform = `translate(${a / k * 15 * f}px,${-b / k * 11 * f}px)`; };
  addEventListener('pointermove', olha, { passive: true }); addEventListener('pointerdown', olha, { passive: true });
  d.onclick = () => { const F = window.FALAS || []; if (F.length && fala) fala.textContent = F[n = (n + 1) % F.length]; if (!calmo) d.animate([{ transform: 'none' }, { transform: 'scale(1.08,.9)' }, { transform: 'scale(.95,1.07) rotate(-3deg)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); };
});
