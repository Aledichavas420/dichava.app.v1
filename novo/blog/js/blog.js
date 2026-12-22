/* blog: lê os textos do banco, filtra, busca e abre. Mesmas tabelas do blog atual (blog_posts, blog_banners, profissionais_pub) */
const SB_URL='https://gnpwaywyexcevtzbwiyq.supabase.co';
const SB_KEY='sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4';
const SB = window.supabase && window.supabase.createClient ? window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false } }) : null;
const el = i => document.getElementById(i), alvo = el('textos'), topo = el('topo');
const O = Object.assign({ base: './', prontos: [] }, window.BLOG_O);
const TITULO = document.title;
let POSTS = null, BNS = [];

/* o que vale nas duas páginas: menu, foto de quem escreve, compartilhar, barra de leitura */
{
  const nav = el('nav'), bt = el('nav-m'), abre = on => { nav.classList.toggle('on', on); bt.setAttribute('aria-expanded', on); bt.textContent = on ? 'Fechar' : 'Menu'; };
  bt.onclick = () => abre(!nav.classList.contains('on'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') abre(false); });
  const rola = () => { nav.classList.toggle('solta', scrollY > 30); const b = el('lido'), t = el('txt'); if (b && t) { const r = t.getBoundingClientRect(); b.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height))})`; } };
  addEventListener('scroll', rola, { passive: true }); rola();
}
const avisa = (b, t) => { const v = b.dataset.v = b.dataset.v || b.textContent; b.textContent = t; setTimeout(() => b.textContent = v, 1800); };
async function copia(b, url) { try { await navigator.clipboard.writeText(url); avisa(b, 'Link copiado'); } catch (e) { prompt('Copie o link:', url); } }
document.addEventListener('click', async e => {
  const c = e.target.closest('[data-copia]'), m = e.target.closest('[data-manda]');
  if (c) return copia(c, c.dataset.copia);
  if (m) { const url = m.dataset.manda; if (!navigator.share) return copia(m, url); try { await navigator.share({ title: m.dataset.t, text: m.dataset.t, url }); } catch (x) { } }
});
async function fotos() {
  const a = [...document.querySelectorAll('.av[data-prof]')], ids = [...new Set(a.map(x => x.dataset.prof))]; if (!SB || !ids.length) return;
  try { const { data } = await SB.from('profissionais_pub').select('id,foto,foto_mini').in('id', ids); (data || []).forEach(p => { const u = p.foto_mini || p.foto; if (u) a.filter(x => x.dataset.prof === p.id).forEach(x => { x.innerHTML = `<img src="${BLOG.esc(u)}" alt="">`; delete x.dataset.prof; }); }); } catch (e) { }
}
const abreSumario = () => { const s = el('sum'); if (s) s.open = matchMedia('(min-width:1080px)').matches; };

/* Dichavaldo lendo: os olhos correm as linhas; se alguém mexe no mouse, ele olha por cima do livro */
{
  const d = el('leitor'), o = d && d.querySelector('.olhos');
  if (o && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let solto = 0, n = 0; const vai = (x, y) => o.style.transform = `translate(${x}px,${y}px)`;
    setInterval(() => { if (Date.now() - solto > 1600) { vai(-13 + n % 5 * 6.5, -9); n++; } }, 420);
    addEventListener('pointermove', e => { solto = Date.now(); const r = d.getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2, k = Math.hypot(a, b) || 1; vai(a / k * 14, -b / k * 10); }, { passive: true });
  }
}

/* lista e endereço. Só na página inicial do blog; a página pronta de cada texto já vem escrita */
if (alvo) {
  const pega = () => { const q = new URLSearchParams(location.search); return { p: q.get('p'), tema: q.get('tema') || '', autor: q.get('autor') || '', q: q.get('q') || '' }; };
  const casa = c => c.replace(/index\.html$/, '');
  const canon = u => { const l = document.querySelector('link[rel=canonical]'); if (l) l.href = u; };
  const pinta = () => {
    const f = pega(), post = f.p && POSTS.find(x => x.slug === f.p);
    topo.hidden = !!post; alvo.classList.toggle('cx', !post);
    if (post) { alvo.innerHTML = BLOG.artigo(post, POSTS, O); document.title = post.titulo + ' · Blog dichava'; canon(BLOG.publica(post)); abreSumario(); }
    else { alvo.innerHTML = BLOG.home(POSTS, O, f, BNS); document.title = f.tema && BLOG.TEMAS[f.tema] ? BLOG.TEMAS[f.tema] + ' · Blog dichava' : TITULO; canon(BLOG.ORIGEM + '/blog/'); if (document.activeElement !== el('q')) el('q').value = f.q; }
    document.body.classList.toggle('lendo', !!post); fotos();
  };
  const vai = (url, rola) => { history.pushState(null, '', url); pinta(); if (rola) { const r = document.querySelector('.res'); r ? r.scrollIntoView({ block: 'start' }) : scrollTo(0, 0); } };
  addEventListener('popstate', () => { if (POSTS) { pinta(); } });
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || !POSTS || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return; const u = new URL(a.href); if (u.origin !== location.origin || casa(u.pathname) !== casa(location.pathname) || u.hash) return; e.preventDefault(); vai(u.search || location.pathname, true); });
  let t; el('q').oninput = e => { clearTimeout(t); t = setTimeout(() => { if (!POSTS) return; const v = e.target.value.trim(); history.replaceState(null, '', v ? '?q=' + encodeURIComponent(v) : location.pathname); pinta(); }, 160); };
  el('busca').onsubmit = e => { e.preventDefault(); el('q').blur(); const r = document.querySelector('.res'); if (r) r.scrollIntoView(); };
  const carrega = async () => {
    const pronta = alvo.querySelector('.dq');
    try {
      if (!SB) throw 0;
      const [a, b] = await Promise.all([SB.from('blog_posts').select('*').eq('status', 'publicado').order('publicado_em', { ascending: false }), SB.from('blog_banners').select('*').eq('ativo', true).order('ordem', { ascending: true }).then(r => r, () => ({}))]);
      if (a.error) throw a.error; POSTS = a.data || []; BNS = b.data || []; pinta();
    } catch (e) {
      if (pronta && !location.search) return;   // já dá pra ler a lista pronta
      alvo.innerHTML = '<div class="vz"><h2>Os textos não carregaram</h2><p>Pode ser a conexão.</p><button class="bt esc" id="dnv">Tentar de novo</button></div>'; el('dnv').onclick = () => { alvo.innerHTML = '<p class="vz">Carregando…</p>'; carrega(); };
    }
  };
  carrega();
} else { fotos(); abreSumario(); }
