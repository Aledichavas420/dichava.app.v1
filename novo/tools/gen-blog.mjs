// Gera uma página pronta por texto publicado (/blog/p/<slug>/), a lista inicial do blog já escrita e o sitemap.xml.
// Igual ao gerador atual (tools/gen-blog.mjs), mas o desenho vem de blog/js/modelo.js, o mesmo que o navegador usa.
//   node tools/gen-blog.mjs
//   node tools/gen-blog.mjs --dados textos.json --saida pasta/   (testar sem banco; grava em outra pasta)
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), BLOG_DIR = join(RAIZ, 'blog');
const op = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : ''; };
const SAIDA = op('saida') || BLOG_DIR;
const le = f => readFileSync(join(BLOG_DIR, f), 'utf8');
for (const f of ['js/capas.js', 'js/modelo.js']) (0, eval)(le(f));
const B = globalThis.BLOG, molde = le('index.html');
const troca = (s, a, b, novo) => { const i = s.indexOf(a), j = s.indexOf(b); if (i < 0 || j < 0) throw new Error('marcador ' + a); return s.slice(0, i + a.length) + novo + s.slice(j); };

async function textos() {
  if (op('dados')) return JSON.parse(readFileSync(op('dados'), 'utf8'));
  const js = le('js/blog.js'), URL_ = js.match(/const SB_URL='([^']+)'/)[1], KEY = js.match(/const SB_KEY='([^']+)'/)[1];
  const pega = async q => { const r = await fetch(`${URL_}/rest/v1/${q}`, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }); if (!r.ok) throw new Error(r.status + ' ' + await r.text()); return r.json(); };
  const l = (await pega('blog_posts?status=eq.publicado&select=*&order=publicado_em.desc')).filter(p => p && p.slug);
  const ids = [...new Set(l.filter(p => p.autor_prof_id && !p.autor_foto).map(p => p.autor_prof_id))];
  if (ids.length) try { const f = Object.fromEntries((await pega(`profissionais_pub?id=in.(${ids.join(',')})&select=id,foto,foto_mini`)).map(x => [x.id, x.foto_mini || x.foto])); l.forEach(p => { if (!p.autor_foto && f[p.autor_prof_id]) p.autor_foto = f[p.autor_prof_id]; }); } catch (e) { /* segue com as iniciais */ }
  return l;
}
const dia = d => { try { return new Date(d).toISOString().slice(0, 10); } catch (e) { return ''; } };
function sitemap(l) {
  const hoje = dia(Date.now()), u = (loc, mod, freq, pri) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${mod}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[u(B.ORIGEM + '/', hoje, 'weekly', '1.0'), u(B.ORIGEM + '/landing/', hoje, 'monthly', '0.9'), u(B.ORIGEM + '/blog/', hoje, 'weekly', '0.8'), ...l.map(p => u(B.publica(p), dia(p.atualizado_em || B.quando(p)) || hoje, 'monthly', '0.7'))].join('\n')}\n</urlset>\n`;
}

const lista = await textos(), prontos = lista.map(p => String(p.slug)), fim = op('fim');
if (prontos.some(s => !/^[\w-]+$/.test(s))) throw new Error('endereço de texto inválido');
// lista inicial já escrita: aparece na hora e o buscador lê
let casa = troca(molde, '<!--lista-->', '<!--/lista-->', B.home(lista, { base: './', prontos, fim }));
casa = troca(casa, '/*ops*/', '/*fim-ops*/', `window.BLOG_O=${JSON.stringify({ prontos, fim })};`);
// a página de cada texto usa o mesmo menu e rodapé, dois níveis abaixo
const fundo = troca(troca(molde, '<!--topo-->', '<!--/topo-->', ''), '/*ops*/', '/*fim-ops*/', '').replace(/(href|src)="(?![a-z]+:|\/|#|data)(?:\.\/)?([^"]*)"/g, `$1="../../$2"`).replace('<body>', '<body class="lendo">');
const pagina = p => troca(troca(fundo, '<!--textos-->', '<!--/textos-->', B.artigo(p, lista, { base: '../../', prontos, fim })), '<!--cabeca-->', '<!--/cabeca-->', B.cabeca(p));

const dir = join(SAIDA, 'p');
if (existsSync(dir)) for (const d of readdirSync(dir, { withFileTypes: true })) if (d.isDirectory() && !prontos.includes(d.name)) rmSync(join(dir, d.name), { recursive: true, force: true }); // texto despublicado
for (const p of lista) { mkdirSync(join(dir, p.slug), { recursive: true }); writeFileSync(join(dir, p.slug, 'index.html'), pagina(p)); }
mkdirSync(SAIDA, { recursive: true }); writeFileSync(join(SAIDA, 'index.html'), casa); writeFileSync(join(SAIDA, op('saida') ? 'sitemap.xml' : '../sitemap.xml'), sitemap(lista));
console.log(`${lista.length} textos prontos em ${dir}`);
