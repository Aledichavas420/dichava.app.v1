/* O desenho do blog. O navegador e o gerador (novo/tools/gen-blog.mjs) usam este mesmo arquivo, então a página pronta e a lista saem iguais. */
(function (raiz) {
  const ORIGEM = 'https://dichava.app';
  const TEMAS = { rd: 'Redução de danos', clinica: 'Clínica e cuidado', politica: 'Política de drogas', saude: 'Saúde mental', familia: 'Família e vínculos', ciencia: 'Ciência e evidências', historias: 'Histórias e vivências' };
  const BANNERS = [
    { cor: 'app', tag: 'Para você', titulo: 'Baixe o dichava, é grátis', texto: 'Registre seu uso, entenda seus padrões e cuide-se no seu ritmo. Sem julgamento.', cta: 'Abrir o app', url: '/' },
    { cor: 'cuidado', tag: 'Procurando cuidado?', titulo: 'Encontre quem cuida sem julgar', texto: 'Profissionais de redução de danos da Rede dichava, prontos pra caminhar com você.', cta: 'Ver a rede', url: '/landing/rede.html' },
    { cor: 'pro', tag: 'Para profissionais', titulo: 'Faça parte da Rede dichava', texto: 'Diretório, painel de atendimento e encontros de intervisão. Cuidar em rede.', cta: 'Quero entrar', url: '/landing/profissionais.html' }
  ];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chave = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const ini = n => n ? n.trim().split(/\s+/).map(p => p[0]).join('').toUpperCase().slice(0, 2) : '?';
  const data = d => { try { return new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }); } catch (e) { return ''; } };
  const quando = p => p.publicado_em || p.criado_em;
  const autor = p => p.autor_nome || 'Rede dichava';
  const blocos = b => (b || []).map(b => b.t === 'h' ? `<h2>${esc(b.x)}</h2>` : b.t === 'img' ? `<figure><img src="${esc(b.url)}" alt="${esc(b.cap || '')}" loading="lazy">${b.cap ? `<figcaption>${esc(b.cap)}</figcaption>` : ''}</figure>` : b.t === 'quote' ? `<blockquote>${esc(b.x)}${b.by ? `<span class="by">${esc(b.by)}</span>` : ''}</blockquote>` : `<p>${esc(b.x).replace(/\n/g, '<br>')}</p>`).join('');
  const corpo = p => p.corpo_html || blocos(p.blocos);
  const texto = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const minutos = p => Math.max(1, Math.round(texto(corpo(p)).split(' ').length / 200));
  const resumo = p => p.resumo || p.subtitulo || '';
  const capa = p => `<span class="capa">${CAPAS.cena(p.tema, p.slug)}${p.capa ? `<img src="${esc(p.capa)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>`;
  const foto = p => `<span class="av"${p.autor_prof_id && !p.autor_foto ? ` data-prof="${esc(p.autor_prof_id)}"` : ''}>${p.autor_foto ? `<img src="${esc(p.autor_foto)}" alt="" loading="lazy">` : esc(ini(autor(p)))}</span>`;

  /* o={base, prontos}. Texto que já tem página pronta abre nela; o recém-publicado abre aqui mesmo até o gerador passar */
  const link = (p, o) => (o.prontos || []).includes(p.slug) ? `${o.base}p/${encodeURIComponent(p.slug)}/${o.fim || ''}` : `${o.base}?p=${encodeURIComponent(p.slug)}`;
  const filtro = (o, k, v) => `${o.base}${o.fim || ''}?${k}=${encodeURIComponent(v)}`;
  const publica = p => `${ORIGEM}/blog/p/${encodeURIComponent(p.slug)}/`;

  const cartao = (p, o, n = 3) => `<a class="ct" href="${link(p, o)}">${capa(p)}<span class="ct-t">${p.tema ? `<small>${esc(TEMAS[p.tema] || p.tema)}</small>` : ''}<h${n}>${esc(p.titulo)}</h${n}><span class="ct-r">${esc(resumo(p))}</span><span class="de">${esc(autor(p))}, ${minutos(p)} min</span></span></a>`;
  const destaque = (p, o) => `<a class="dq" href="${link(p, o)}" style="--c:${CAPAS.cor(p.tema)}"><span class="dq-t"><small>Texto novo${p.tema ? `, ${esc((TEMAS[p.tema] || p.tema).toLowerCase())}` : ''}</small><h2>${esc(p.titulo)}</h2>${resumo(p) ? `<span class="dq-r">${esc(resumo(p))}</span>` : ''}<span class="quem">${foto(p)}<span><b>${esc(autor(p))}</b>${data(quando(p))}, ${minutos(p)} min</span></span></span>${capa(p)}</a>`;
  const temas = (posts, o) => { const n = {}; posts.forEach(p => { if (TEMAS[p.tema]) n[p.tema] = (n[p.tema] || 0) + 1; }); const t = Object.keys(TEMAS).filter(k => n[k]); return t.length < 2 ? '' : `<section class="tms"><h2>Sobre o que você quer ler?</h2><div class="tms-l">${t.map(k => `<a href="${filtro(o, 'tema', k)}" data-ir style="--c:${CAPAS.cor(k)}">${CAPAS.cena(k)}<b>${esc(TEMAS[k])}</b><span>${n[k]} ${n[k] > 1 ? 'textos' : 'texto'}</span></a>`).join('')}</div></section>`; };
  const autores = (posts, o) => { const m = new Map(); posts.forEach(p => { const a = m.get(autor(p)) || { p, n: 0 }; if (!a.p.autor_foto && p.autor_foto) a.p = p; a.n++; m.set(autor(p), a); }); return m.size < 2 ? '' : `<section class="aut"><h2>Quem escreve</h2><div class="aut-l">${[...m].sort((a, b) => b[1].n - a[1].n).map(([nome, a]) => `<a href="${filtro(o, 'autor', nome)}" data-ir>${foto(a.p)}<b>${esc(nome)}</b><span>${a.p.autor_tipo ? esc(a.p.autor_tipo) + ', ' : ''}${a.n} ${a.n > 1 ? 'textos' : 'texto'}</span></a>`).join('')}</div></section>`; };
  const banners = l => { const b = l && l.length ? l : BANNERS; const fora = u => /^https?:/i.test(u || '') ? ' target="_blank" rel="noopener"' : ''; return `<section class="bns" aria-label="Avisos"><div class="bns-l" id="bns">${b.map(x => { const u = /^\s*(javascript|data):/i.test(x.url || '') ? '/' : x.url || '/'; return x.imagem ? `<a class="bn img" href="${esc(u)}"${fora(u)}><img src="${esc(x.imagem)}" alt="${esc(x.titulo || '')}" loading="lazy"></a>` : `<a class="bn ${esc(x.cor || 'app')}" href="${esc(u)}"${fora(u)}>${x.tag ? `<small>${esc(x.tag)}</small>` : ''}<h3>${esc(x.titulo)}</h3>${x.texto ? `<span>${esc(x.texto)}</span>` : ''}<b>${esc(x.cta || 'Saiba mais')}</b></a>`; }).join('')}</div></section>`; };
  const grade = (l, o, n) => `<div class="gr">${l.map(p => cartao(p, o, n)).join('')}</div>`;
  const acha = (posts, f) => { const q = chave(f.q); return posts.filter(p => (!f.tema || p.tema === f.tema) && (!f.autor || autor(p) === f.autor) && (!q || q.split(/\s+/).every(w => chave([p.titulo, p.subtitulo, p.resumo, autor(p), TEMAS[p.tema], ...(p.tags || [])].join(' ')).includes(w)))); };

  function home(posts, o, f = {}, bns) {
    if (!posts.length) return '<p class="vz">Em breve, os primeiros textos da rede.</p>';
    if (f.tema || f.autor || f.q) {
      const l = acha(posts, f), nome = f.q ? `“${esc(f.q)}”` : esc(f.tema ? TEMAS[f.tema] || f.tema : f.autor);
      return `<section class="res"><a class="volta" href="${o.base}${o.fim || ''}" data-ir>Todos os textos</a><h2>${nome}</h2><p class="lead">${l.length ? `${l.length} ${l.length > 1 ? 'textos' : 'texto'}` : 'Nada por aqui ainda. Tente outra palavra ou escolha um tema.'}</p>${l.length ? grade(l, o) : ''}</section>${temas(posts, o)}`;
    }
    return destaque(posts[0], o) + (posts.length > 1 ? `<section class="rec"><h2>Mais recentes</h2>${grade(posts.slice(1, 7), o)}</section>` : '') + temas(posts, o) + banners(bns) + (posts.length > 7 ? `<section class="rec"><h2>Pra ler com calma</h2>${grade(posts.slice(7), o)}</section>` : '') + autores(posts, o);
  }

  function artigo(p, posts, o) {
    let c = corpo(p), sum = [], n = 0; const tag = (c.match(/<h2/g) || []).length > 1 ? 'h2' : 'h3';
    c = c.replace(new RegExp(`<${tag}([^>]*)>([\\s\\S]*?)</${tag}>`, 'g'), (x, a, t) => { const s = texto(t); if (!s) return ''; const id = 'parte-' + ++n; sum.push(`<li><a href="#${id}">${s}</a></li>`); return `<${tag}${a.replace(/\sid="[^"]*"/, '')} id="${id}">${t}</${tag}>`; });
    const url = publica(p), meta = [p.autor_tipo, p.autor_crp, p.autor_cidade].filter(Boolean).join(', ');
    const outros = posts.filter(x => x.slug !== p.slug), pares = [...outros.filter(x => x.tema === p.tema), ...outros.filter(x => x.tema !== p.tema)].slice(0, 3);
    return `<article class="art"><div class="lido" id="lido"></div>
<header class="art-c" style="--c:${CAPAS.cor(p.tema)}"><div class="cx"><a class="volta" href="${o.base}${o.fim || ''}" data-ir>Todos os textos</a>
<h1>${esc(p.titulo)}</h1>${p.subtitulo ? `<p class="dek">${esc(p.subtitulo)}</p>` : ''}
<div class="quem">${foto(p)}<span><b>${esc(autor(p))}</b><time datetime="${esc(String(quando(p) || '').slice(0, 10))}">${data(quando(p))}</time>, ${minutos(p)} min de leitura${p.tema ? `, em <a href="${filtro(o, 'tema', p.tema)}" data-ir>${esc(TEMAS[p.tema] || p.tema)}</a>` : ''}</span></div></div></header>
<div class="cx art-g"><div class="art-f">${capa(p)}</div>
${sum.length > 2 ? `<details class="sum" id="sum"><summary>Neste texto</summary><ol>${sum.join('')}</ol></details>` : ''}
<div class="txt" id="txt">${c}</div>
<div class="pos">${p.autor_prof_id || p.autor_foto || p.autor_crp ? `<aside class="bio">${foto(p)}<div><small>Escrito por</small><b>${esc(autor(p))}</b>${meta ? `<span>${esc(meta)}</span>` : ''}${p.autor_bio ? `<p>${esc(p.autor_bio)}</p>` : ''}</div></aside>` : ''}
${p.tags && p.tags.length ? `<p class="tags">${p.tags.map(t => `<a href="${filtro(o, 'q', t)}" data-ir>${esc(t)}</a>`).join('')}</p>` : ''}
<div class="manda"><a class="bt zap" href="https://wa.me/?text=${encodeURIComponent(p.titulo + '\n' + url)}" target="_blank" rel="noopener">Mandar no WhatsApp</a><button class="bt vaz" data-manda="${esc(url)}" data-t="${esc(p.titulo)}">Compartilhar</button><button class="bt vaz" data-copia="${esc(url)}">Copiar link</button></div>
<div class="gente"><h2>Quer falar com alguém agora?</h2><p><a href="tel:188"><b>188</b> CVV, conversa 24 horas</a><a href="tel:192"><b>192</b> SAMU, se alguém passou mal</a></p></div></div></div>
${pares.length ? `<section class="cx rec"><h2>Leia também</h2>${grade(pares, o)}</section>` : ''}</article>`;
  }

  function cabeca(p) {
    const url = publica(p), desc = (p.resumo || texto(corpo(p))).slice(0, 160), img = p.capa || ORIGEM + '/og-image.png', dia = d => { try { return new Date(d).toISOString().slice(0, 10); } catch (e) { return undefined; } };
    const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: p.titulo, description: desc, image: [img], datePublished: dia(quando(p)), dateModified: dia(p.atualizado_em || quando(p)), author: { '@type': 'Person', name: autor(p) }, publisher: { '@type': 'Organization', name: 'dichava', logo: { '@type': 'ImageObject', url: ORIGEM + '/og-image.png' } }, mainEntityOfPage: url, articleSection: p.tema ? TEMAS[p.tema] || p.tema : undefined };
    return `<title>${esc(p.titulo)} · Blog dichava</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(p.titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:site_name" content="dichava">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.titulo)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
  }
  raiz.BLOG = { ORIGEM, TEMAS, BANNERS, esc, home, artigo, cabeca, publica, quando };
})(typeof window === 'undefined' ? globalThis : window);
