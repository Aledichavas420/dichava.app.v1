/* dichava.app — gente do outro lado, sem ninguém escrever nada.
   Respirar junto: quem está respirando agora vira uma luz em volta do círculo.
   Mandar força: um toque manda um vaga-lume pra quem acabou de segurar uma fissura e pediu.
   Banco: sql/rede-junto-setup.sql. Sem ele, ou sem internet, as telas funcionam como antes. */
const JUNTO = (() => {
  const el = i => document.getElementById(i), demo = () => !_SB || !U || U.id === 'demo', pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const rpc = async f => { if (!redePode(f)) throw new Error('termo'); const { data, error } = await _SB.rpc(f); if (error) throw error; return data; };

  /* ═══ Respirar junto ═══ */
  let relogio = 0, dif = 0, outros = 0, vez = 0, visita = 0;
  const luzes = n => { const c = el('roda'), k = Math.min(n, 24); while (c.children.length > k) c.lastChild.remove(); while (c.children.length < k) { const i = c.children.length, d = document.createElement('i'); d.style.setProperty('--a', (i * 137.5 + 20) % 360 + 'deg'); d.style.setProperty('--d', -(i * .73 % 3) + 's'); c.append(d); } };
  const mostra = r => {
    outros = r.outros; if (r.t) dif = r.t - Date.now(); luzes(outros); const ex = demo() ? 'Exemplo: ' : '', on = _rOn;
    el('roda-t').textContent = outros ? ex + (on ? `você e mais ${pl(outros, 'pessoa', 'pessoas')} respirando agora` : `${pl(outros, 'pessoa respirando', 'pessoas respirando')} agora. Entra na roda.`) : r.semana > 1 ? `${r.semana} pessoas respiraram aqui nesta semana` : '';
  };
  const exemplo = () => ({ outros: 13 + Math.round(Math.sin(visita++ / 2) * 2), semana: 318, t: Date.now() });
  const pulso = async v => { if (document.hidden) return; try { const r = demo() ? exemplo() : await rpc('respirar_ping'); if (v === vez) mostra(r); } catch (e) { } };
  const espia = async v => { try { const r = demo() ? exemplo() : await rpc('respirar_ver'); if (v === vez && !_rOn) mostra(r); } catch (e) { } };

  const _ini = iniciarResp, _par = pararResp, _init = initResp;
  initResp = function () { _init(); clearInterval(relogio); outros = 0; luzes(0); el('roda-t').textContent = ''; espia(++vez); };
  iniciarResp = function () { _ini(); const v = ++vez; clearInterval(relogio); pulso(v); relogio = setInterval(() => pulso(v), 20000); };
  pararResp = function (sair) { const on = _rOn; clearInterval(relogio); ++vez; _par(sair); if (on && !demo()) rpc('respirar_sair').catch(() => { }); if (!sair) espia(vez); };
  /* mesmo exercício 4-7-8 do motor. Com mais gente na roda, a saída do ar estica ou encolhe até 2 segundos
     por volta, pra todo mundo acabar no mesmo compasso sem ninguém esperar pra começar */
  let solta = 8;
  rodaResp = function () {
    if (!_rOn) return; const i = _rFase % 3;
    if (_rSeg === 0 && i === 2) { let e = ((Date.now() + dif) / 1000 + 8) % 19; if (e > 9.5) e -= 19; solta = outros ? 8 - Math.max(-2, Math.min(2, Math.round(e))) : 8; }
    const f = [{ n: 'Inspire', d: 4, s: 'scale(1.25)' }, { n: 'Segure', d: 7, s: 'scale(1.25)' }, { n: 'Expire', d: solta, s: 'scale(1)' }][i];
    if (_rSeg === 0) { el('respf').textContent = f.n; el('respci').style.transform = f.s; el('respin').textContent = f.n; }
    el('respc').textContent = f.d - _rSeg; if (++_rSeg >= f.d) { _rFase++; _rSeg = 0; } _rT = setTimeout(rodaResp, 1000);
  };
  /* quantas pessoas, já no cartão da Pausa */
  const cartao = async () => { const s = el('resp-cartao'); if (!s) return; try { const r = demo() ? exemplo() : await rpc('respirar_ver'); s.textContent = r.outros > 1 ? `${demo() ? 'Exemplo: ' : ''}${r.outros} pessoas respirando agora` : 'Respire com ela por dois minutos'; } catch (e) { } };

  /* ═══ Mandar força ═══ */
  let est = null, dem = { precisam: 2, meu: null }, tarefa = 0, mandando = false, vistas = -1;
  const VG = (x, y, i = 0, c = '#FFE08A') => `<g class="vg" style="--d:${-(i * 1.3 % 4)}s"><circle cx="${x}" cy="${y}" r="13" fill="${c}" opacity=".28"/><circle cx="${x}" cy="${y}" r="5" fill="${c}"/></g>`;
  const LUG = [[286, 74], [326, 98], [252, 100], [308, 44], [272, 44], [336, 66], [304, 116], [268, 124], [250, 70], [334, 34], [330, 126], [288, 98]];
  const cena = (n, dich) => `<svg viewBox="0 0 354 170" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><path d="M0 136Q90 100 190 128T354 112V170H0z" fill="#41307A"/><path d="M0 154Q120 122 230 146T354 138V170H0z" fill="#23563F"/>${dich ? VG(300, 144, 9, '#A6E0B1') : ''}${LUG.slice(0, n).map((p, i) => VG(p[0], p[1], i)).join('')}</svg>`;
  const semHoje = () => ls('dr_fcx_' + uid()) === hoje();
  function pinta() {
    const c = el('h-forca'); if (!c) return; const m = est && est.meu, nota = demo() ? '<em>Exemplo da demonstração</em>' : '';
    if (m) { const n = m.luzes; c.innerHTML = `<div class="fc">${cena(n, true)}<b>${n ? `${pl(n, 'pessoa te mandou', 'pessoas te mandaram')} força` : 'Seu sinal está aceso'}</b><p>${n ? 'Tem gente do outro lado.' : 'O Dichavaldo já deixou a primeira luz. Quando alguém mandar força, ela aparece aqui.'}</p><button class="fc-l" onclick="JUNTO.parar()">Já passou, pode apagar</button>${nota}</div>`; if (vistas >= 0 && n > vistas) { vib([12, 40, 12]); c.querySelectorAll('.vg').forEach((g, i, l) => i >= l.length - (n - vistas) && g.classList.add('nova')); } vistas = n; }
    else if (est && est.precisam && !semHoje() && REDE.aberto('forca')) c.innerHTML = `<div class="fc">${cena(2)}<button class="fc-x" onclick="JUNTO.fecha()" aria-label="Fechar" data-ic="x-b"></button><b>Tem gente segurando firme agora</b><p>Um toque manda força. Ninguém vê quem é quem.</p><button class="fc-b" onclick="JUNTO.manda(this)">Mandar força</button>${nota}</div>`;
    else c.innerHTML = '';
  }
  async function ve() { if (mandando || document.hidden) return; try { est = demo() ? { ...dem, meu: dem.meu && { ...dem.meu } } : await rpc('forca_ver'); } catch (e) { est = null; } if (!mandando) pinta(); }
  async function manda(b) {
    if (mandando) return; mandando = true; b.disabled = true; vib([8, 30, 14]);
    const cx = b.closest('.fc'), v = document.createElement('i'); v.className = 'voa'; const r = b.getBoundingClientRect(), q = cx.getBoundingClientRect(); v.style.left = r.left - q.left + r.width / 2 + 'px'; v.style.top = r.top - q.top + 'px'; cx.append(v);
    let foi = true; try { if (demo()) { dem.precisam--; est = { ...dem }; } else { est = await rpc('forca_enviar'); foi = est.foi; } } catch (e) { mandando = false; b.disabled = false; v.remove(); if (e.message !== 'termo') toast('Não consegui mandar agora. Tente de novo em instantes.'); return; }
    setTimeout(() => { cx.querySelector('b').textContent = foi ? 'Sua luz chegou em alguém' : 'Já tem luz pra todo mundo'; cx.querySelector('p').textContent = foi ? 'Essa pessoa vai ver que não está só.' : 'Obrigado por aparecer.'; b.remove(); }, 900);
    setTimeout(() => { mandando = false; pinta(); }, 4600);
  }
  const fecha = () => { ls('dr_fcx_' + uid(), hoje()); pinta(); };
  /* pergunta depois de registrar uma fissura. Dois "agora não" seguidos e ela para de perguntar; na Pausa dá pra pedir quando quiser */
  const pergunta = () => { if (est && est.meu) { toast('Seu sinal já está aceso, na tela inicial.'); return; } openMod('mforca'); };
  const nao = () => { ls('dr_fcn_' + uid(), (ls('dr_fcn_' + uid()) || 0) + 1); closeMod('mforca'); };
  async function pedir(b) {
    b.disabled = true;
    try { if (demo()) { dem.meu = { luzes: 0 }; est = { ...dem }; [3500, 6500, 10500].forEach(t => setTimeout(() => { if (dem.meu) { dem.meu.luzes++; ve(); } }, t)); } else est = await rpc('forca_pedir'); ls('dr_fcn_' + uid(), 0); vistas = 0; closeMod('mforca'); goPg('p-home'); pinta(); setTimeout(() => { const c = el('h-forca'); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 350); }
    catch (e) { if (e.message !== 'termo') toast('Não consegui agora. Tente de novo em instantes.'); }
    b.disabled = false;
  }
  async function parar() { try { if (demo()) dem.meu = null; else await rpc('forca_parar'); vistas = -1; est = null; pinta(); toast('Que bom. Luz apagada.'); ve(); } catch (e) { toast('Não consegui agora. Tente de novo em instantes.'); } }

  let vou = 0; const _fiss = salvFiss; salvFiss = function () { const n = gFs().length; _fiss(); if (gFs().length > n && termoOk() && !(est && est.meu) && (ls('dr_fcn_' + uid()) || 0) < 2) { vou = Date.now(); espera(0); } };
  /* espera o aviso de registro sair e a comemoração fechar; se a pessoa já foi fazer outra coisa, deixa pra lá */
  const espera = n => setTimeout(() => { if (n > 14 || !naHome()) return; document.querySelector('.ov.on,#celebra.on,#fdesbloq.on') ? espera(n + 1) : openMod('mforca'); }, n ? 900 : 3200);
  const _ind = nudgeIndica; nudgeIndica = function (...a) { if (Date.now() - vou < 8000) return; return _ind(...a);   /* um convite por vez */ };
  const _home = renderHome; renderHome = function () { _home(); ve(); };
  const _pg = goPg; goPg = function (id, b) { _pg(id, b); if (id === 'p-jogos') cartao(); };
  const naHome = () => el('vapp').classList.contains('on') && el('shell').dataset.pg === 'p-home';
  setInterval(() => { if (naHome() && !demo()) ve(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (_rOn) pulso(vez); else if (naHome()) ve(); });
  return { manda, fecha, pergunta, nao, pedir, parar, ve };
})();
