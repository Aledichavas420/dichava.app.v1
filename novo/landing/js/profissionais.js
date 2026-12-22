/* página de profissionais: demonstração na abertura, um dia no painel e o ensaio do perfil */
window.FALAS = ['Pode entrar, a casa é nossa.', 'Prontuário atrasado? Acontece.', 'Bebeu água entre um atendimento e outro?', 'Menos papel, mais escuta.', 'Intervisão essa semana?'];

/* no computador, o painel de demonstração abre dentro da janela da página */
$('demo-l').addEventListener('click', e => {
  const j = $('janela'); if (innerWidth < 900 || e.metaKey || e.ctrlKey) return; e.preventDefault();
  if (j.querySelector('iframe')) return;
  const f = document.createElement('iframe'), mede = () => j.style.setProperty('--esc', j.clientWidth / 1240);
  f.src = $('demo-l').getAttribute('href'); f.title = 'Demonstração do painel da clínica'; mede(); addEventListener('resize', mede);
  j.appendChild(f); j.classList.add('on'); $('fala').textContent = 'Pode mexer. É uma demonstração.'; j.scrollIntoView({ block: 'center' });
});

/* um dia no painel */
{
  const bs = $$('#horas button'), ps = $$('#hora>.turno');
  const vai = i => { bs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; }); ps.forEach((p, n) => p.hidden = n !== i); };
  bs.forEach((b, i) => {
    b.onclick = () => { vai(i); const t = $('horas'); t.scrollTo({ left: b.offsetLeft - t.offsetLeft - 20, behavior: calmo ? 'auto' : 'smooth' }); };
    b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (i + d + bs.length) % bs.length; bs[n].focus({ preventScroll: true }); bs[n].click(); };
  });
  vai(1);
}

/* ensaio do perfil: fica só na página */
{
  const T = ['Redução de danos', 'Ansiedade', 'Álcool', 'Cannabis', 'Tabaco', 'Relações', 'Luto', 'LGBTQIA+', 'Saúde mental', 'Família'], M = ['Online', 'Presencial'];
  let te = ['Redução de danos', 'Ansiedade', 'Álcool'], mo = ['Online', 'Presencial'];
  const pinta = () => {
    const n = $('e-nome').value.trim() || 'Marina Alves', p = n.split(/\s+/).filter(x => !/^(dra?\.?|d[aeo]s?|e)$/i.test(x));
    $('c-nome').textContent = n; $('c-prof').textContent = $('e-prof').value.trim() || 'Psicologia';
    $('c-av').textContent = ((p[0] || n)[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
    $('c-temas').replaceChildren(...te.map(t => Object.assign(document.createElement('span'), { textContent: t })));
    $('c-modo').textContent = mo.join(' e ').replace('e Presencial', 'e presencial') || 'A combinar';
    [['e-temas', te], ['e-modo', mo]].forEach(([i, l]) => [...$(i).children].forEach(b => b.setAttribute('aria-pressed', l.includes(b.textContent))));
  };
  const bot = (id, l) => { $(id).innerHTML = l.map(x => `<button type="button">${x}</button>`).join(''); };
  bot('e-temas', T); bot('e-modo', M);
  $('e-temas').onclick = e => { const t = e.target.closest('button'); if (!t) return; const x = t.textContent; te = te.includes(x) ? te.filter(y => y !== x) : [...te, x].slice(-4); pinta(); };
  $('e-modo').onclick = e => { const t = e.target.closest('button'); if (!t) return; const x = t.textContent; mo = M.filter(y => y === x ? !mo.includes(y) : mo.includes(y)); pinta(); };
  $('e-nome').oninput = $('e-prof').oninput = pinta; pinta();
}
