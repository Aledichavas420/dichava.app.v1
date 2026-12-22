/* dichava.app: escolha do ícone da tela inicial (app, painel e área do paciente).
   O celular só lê o ícone na hora de adicionar à tela inicial, por isso a troca pede adicionar de novo. */
(function () {
  const s = document.currentScript, quem = s.dataset.quem, base = s.dataset.base, K = 'dichava_icone_' + quem;
  const le = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, poe = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const OPS = [['2', 'Letra', 'Discreto'], ['3', 'De perto', ''], ['1', 'Dichavaldo', '']], src = (o, t) => (window.ICONE_SRC || {})[o + quem] || `${base}${quem}-${o}-${t}.png`;
  const q = new URLSearchParams(location.search).get('icone'); if (/^[123]$/.test(q)) poe(K, q);
  const atual = () => { const v = le(K); return /^[123]$/.test(v) ? v : '2'; };
  window.modoDiscreto = () => { if (quem !== 'app') return false; try { const u = JSON.parse(le('dr_session') || 'null'), c = JSON.parse(le('dr_c_' + ((u && u.id) || 'demo')) || 'null'); return !!(c && c.discreto); } catch (e) { return false; } };
  function aplica() {
    const o = atual(), d = window.modoDiscreto(), L = (r, h) => { let e = document.querySelector(`link[rel="${r}"]`); if (!e) { e = document.createElement('link'); e.rel = r; document.head.append(e); } e.href = h; };
    L('apple-touch-icon', src(d ? '2' : o, 180)); L('icon', src(d ? '2' : o, 192)); if (!window.ICONE_SRC) L('manifest', d ? 'manifest-discreto.webmanifest' : `manifest-${o}.webmanifest`);
    const t = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (t && quem === 'app') t.content = d ? 'Diário' : 'dichava';
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), solo = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function passos() {
    const l = [];
    if (solo()) l.push(`Copie o link e abra no ${ios ? 'Safari' : 'navegador'}. <button type="button" class="icp-c" onclick="ICONE.copia(this)">Copiar link</button>`);
    if (ios) l.push('Toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>.', 'Abra pelo ícone novo e entre na sua conta.', 'Confira se está tudo lá. Só então apague o ícone antigo.');
    else l.push('Se já tem o app instalado, desinstale o antigo sem marcar a opção de apagar os dados.', 'No menu do navegador, toque em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.');
    return `<ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>` + (quem === 'app' ? '<p class="icp-a"><b>Usa sem conta?</b> Os registros ficam guardados junto com o ícone. Faça o <b>Backup completo</b> antes de apagar o antigo.</p>' : '');
  }
  window.ICONE = {
    atual, aplica,
    escolhe(o, b) { poe(K, o); aplica(); const r = b.closest('.icp'); r.querySelectorAll('[role=radio]').forEach(x => x.setAttribute('aria-checked', x === b)); r.querySelector('.icp-p').hidden = false; },
    copia(b) { const u = location.origin + location.pathname + '?icone=' + atual(), ok = () => { b.textContent = 'Link copiado'; }; try { navigator.clipboard.writeText(u).then(ok, () => { b.textContent = u; }); } catch (e) { b.textContent = u; } },
    html(aberto) { return `<div class="icp"><div class="icp-l" role="radiogroup" aria-label="Ícone da tela inicial">${OPS.map(([o, n, t]) => `<button type="button" role="radio" aria-checked="${o === atual()}" onclick="ICONE.escolhe('${o}',this)"><img src="${src(o, 192)}" alt="" width="76" height="76"><b>${n}</b><small>${t || '&nbsp;'}</small></button>`).join('')}</div><div class="icp-p" ${aberto ? '' : 'hidden'}><h4>Agora é só adicionar de novo</h4>${passos()}</div></div>`; }
  };
  aplica();
})();
