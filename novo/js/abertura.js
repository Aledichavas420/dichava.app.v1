/* dichava.app: tela de abertura do app, do painel e da área do paciente.
   Um desenho só, com cor, objeto e frases de cada público. */
(function () {
  const Q = {
    app: { bg: '#FFC93C', tx: '#2A1540', sol: '#FFF6DC', m1: '#F4A41F', m2: '#1F8A46', raio: '#FFD666', s: '', f: ['No seu ritmo, sem julgamento.', 'Um dia de cada vez.', 'Você não está só.', 'Cada pequeno passo conta.', 'Respira. A vontade é uma onda.', 'Seu ritmo é o ritmo certo.'] },
    painel: { bg: '#2A1540', tx: '#fff', sol: '#FF9A5C', m1: '#4A2F8F', m2: '#1F8A46', raio: '#371F52', s: 'painel da clínica', f: ['Menos papel, mais escuta.', 'A clínica em ordem, você com a pessoa.', 'Seu dia já está organizado.', 'Agenda, prontuário e caixa num lugar só.'] },
    paciente: { bg: '#C9B3FB', tx: '#2A1540', sol: '#FFF6DC', m1: '#7A55D6', m2: '#1F8A46', raio: '#D6C5FC', s: 'área do paciente', f: ['Seu espaço entre uma sessão e outra.', 'O que você quer levar pra próxima?', 'O cuidado continua aqui.', 'Do seu jeito, no seu tempo.'] }
  };
  const TR = 'stroke="#2A1540" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
  /* objeto que o Dichavaldo segura na frente: 200 x 120 */
  const OBJ = {
    app: '',
    painel: `<g ${TR}><path d="M6 132V34a12 12 0 0 1 12-12h52l14 16h98a12 12 0 0 1 12 12v82Z" fill="#FFC93C"/><path d="M26 132V56h148v76Z" fill="#fff"/></g><g stroke-width="8" stroke-linecap="round"><path d="M44 78h40" stroke="#1F8A46"/><path d="M44 98h112M100 78h56" stroke="#D9CFE6"/></g>`,
    paciente: `<g ${TR}><path d="M26 20h148a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22h-96l-26 24v-24H26A22 22 0 0 1 4 86V42a22 22 0 0 1 22-22Z" fill="#fff"/></g><path d="M100 92c-26-17-29-39-13-41q9 0 13 11q4-11 13-11c16 2 13 24-13 41Z" fill="#EE5A2A"/>`
  };
  window.ABERTURA = Q;
  window.abertura = function (op, quem, img, frase) {
    const q = Q[quem], f = frase || q.f[Math.floor(Math.random() * q.f.length)], b = `<img class="ab-br" src="${img}" alt="">`;
    const logo = `<div class="ab-lg"><b>dichava</b>${q.s ? `<small>${q.s}</small>` : ''}</div>`, fr = `<p class="ab-fr">${f}</p>`;
    const obj = OBJ[quem] ? `<svg class="ab-ob" viewBox="0 0 200 136" aria-hidden="true">${OBJ[quem]}</svg>` : '';
    let h = '';
    if (op === 'A') h = `<svg class="ab-ceu" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="ab-sol" cx="195" cy="520" r="150" fill="${q.sol}"/><path d="M0 844V560C80 500 170 540 240 556S340 500 390 520V844Z" fill="${q.m1}"/></svg><div class="ab-cena">${b}</div>${obj}<svg class="ab-chao" viewBox="0 0 390 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 300V60C90 10 170 50 240 38S340 0 390 18V300Z" fill="${q.m2}"/></svg><div class="ab-tx">${logo}${fr}</div>`;
    if (op === 'B') h = `<svg class="ab-raio" viewBox="-500 -500 1000 1000" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<path d="M0 0L-62-720H62Z" fill="${q.raio}" transform="rotate(${i * 360 / 14})"/>`).join('')}</svg><div class="ab-tx">${logo}${fr}</div><div class="ab-cena">${b}</div>${obj}`;
    if (op === 'C') h = `<div class="ab-let" aria-label="dichava"><span>di${b}</span><span>cha</span><span>va${obj}</span></div><div class="ab-tx">${q.s ? `<small>${q.s}</small>` : ''}${fr}</div>`;
    return `<div class="ab ab-${op}${obj ? ' com' : ''}" style="--bg:${q.bg};--tx:${q.tx};--sol:${q.sol};--m1:${q.m1};--m2:${q.m2}">${h}</div>`;
  };
})();
