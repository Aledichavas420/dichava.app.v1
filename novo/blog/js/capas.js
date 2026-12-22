/* Uma cena por tema. Serve de cartaz do tema e de capa quando o texto não tem foto. */
(function (raiz) {
  const K = '#2A1540', S = `stroke="${K}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"`, N = `fill="none" ${S}`;
  const varios = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const CENAS = {
    /* guarda-chuva: a chuva continua, a pessoa se molha menos */
    rd: ['#A6E0B1', '#8FC8FF', () => `
      <g ${S} stroke-width="8">${[[70, 60], [150, 130], [60, 210], [560, 70], [500, 24], [590, 180], [220, 30], [410, 22], [120, 300], [540, 290], [40, 350], [600, 340]].map(([x, y]) => `<path d="M${x} ${y}l-14 34"/>`).join('')}</g>
      <path d="M0 372q160-30 320-6t320-8v42H0z" fill="#1F8A46"/>
      <path d="M322 76v232q0 38 34 38t34-34" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round"/><path d="M322 76v232q0 38 34 38t34-34" fill="none" stroke="#FFC93C" stroke-width="9" stroke-linecap="round"/>
      <path d="M322 62C200 62 124 142 112 236q36-30 70 0 34-30 70 0 35-30 70 0 35-30 70 0 36-30 70 0 34-30 70 0C520 142 444 62 322 62z" fill="#EE5A2A" ${S}/>
      <path d="M322 62c-52 34-72 96-70 174 35-30 105-30 140 0 2-78-18-140-70-174z" fill="#FFE7A6" ${S}/><path d="M322 62V42" ${S}/>
      <g transform="translate(214 300)"><path d="M0 72V26" ${N}/><path d="M0 34C-6 4-34-6-56 0c2 26 24 42 56 34zM0 26C4-8 32-22 58-16 56 14 34 32 0 26z" fill="#2E9244" ${S}/></g>`],
    /* duas poltronas viradas uma pra outra */
    clinica: ['#8FC8FF', '#C9B3FB', () => `
      <path d="M0 322h640v78H0z" fill="#5A41A8"/><path d="M236 40h168v138H236z" fill="#FFE7A6" ${S}/><path d="M320 40v138M236 106h168" ${N}/>
      ${[0, 1].map(i => `<g transform="${i ? 'translate(640) scale(-1 1)' : ''}"><path d="M92 352l-12 30M218 352l12 30" ${N}/><path d="M60 168q0-62 62-62t62 62v98H60z" fill="${i ? '#FFC93C' : '#EE5A2A'}" ${S}/><path d="M84 256h140q26 0 26 26v14H84z" fill="${i ? '#FFE08A' : '#FFB59E'}" ${S}/><path d="M38 246q0-26 27-26t27 26v50h158v32q0 28-28 28H66q-28 0-28-28z" fill="${i ? '#FFC93C' : '#EE5A2A'}" ${S}/></g>`).join('')}
      <path d="M284 300h72M320 300v72M292 376h56" ${N}/><path d="M300 262h40v18q0 16-20 16t-20-16z" fill="#fff" ${S} stroke-width="8"/><path d="M314 246q-8-12 0-22t0-22M332 246q-8-12 0-22" ${N} stroke-width="6"/>`],
    /* megafone */
    politica: ['#FFB59E', '#FFC93C', () => `
      <path d="M0 340h640v60H0z" fill="#D2451C"/>
      <path d="M190 262l34 104h52l-24-104z" fill="#5A41A8" ${S}/>
      <path d="M120 142h110v124H120q-46 0-46-62t46-62z" fill="#5A41A8" ${S}/><path d="M230 142L432 52v304L230 266z" fill="#fff" ${S}/><path d="M230 204l202 26v126L230 266z" fill="#E4DBFB"/><path d="M230 142L432 52v304L230 266z" ${N}/>
      <ellipse cx="432" cy="204" rx="34" ry="152" fill="#2A1540" ${S}/><ellipse cx="438" cy="204" rx="16" ry="92" fill="#EE5A2A"/>
      <g ${S} stroke-width="13"><path d="M502 204h92M492 118l78-52M492 290l78 52"/></g>`],
    /* a cabeça por dentro: mar e lua */
    saude: ['#C9B3FB', '#FFC2D9', () => `
      <path d="M0 356q150-34 320-8t320-10v62H0z" fill="#5A41A8"/>
      <path id="cb" d="M212 400c8-44-8-68-34-92-40-38-58-84-46-138C150 84 226 34 318 38c98 4 164 66 168 148 1 20 4 34 14 52l28 50c6 11 0 20-12 22l-30 4v32c0 26-16 40-42 38l-50-4v20z" fill="#2A1C57" ${S}/>
      <circle cx="372" cy="122" r="34" fill="#FFC93C"/><path d="M160 214c30-26 58-26 88 0s58 26 88 0 58-26 88 0c22 18 40 22 58 14l14 24c-26 12-52 6-76-14-28-24-54-24-82 0s-62 26-92 0-58-24-82 2z" fill="#8FC8FF"/><path d="M178 266c26-18 48-14 72 6 30 24 60 24 88 0s54-22 80-2c14 10 28 16 42 16" fill="none" stroke="#8BDDE6" stroke-width="16" stroke-linecap="round"/>
      <g fill="#fff"><circle cx="222" cy="112" r="6"/><circle cx="278" cy="82" r="5"/><circle cx="292" cy="150" r="5"/><circle cx="436" cy="172" r="5"/><circle cx="196" cy="166" r="4"/></g>`],
    /* duas canecas na mesma mesa */
    familia: ['#FFC2D9', '#FFE7A6', () => `
      <path d="M0 286h640v114H0z" fill="#EE5A2A"/><path d="M0 286h640" ${N}/>
      <path d="M320 146c-46-32-62-54-56-80 6-26 42-28 56 0 14-28 50-26 56 0 6 26-10 48-56 80z" fill="#fff"/><path d="M214 148q-14-18 0-38t0-40M426 148q14-18 0-38t0-40" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
      ${[0, 1].map(i => `<g transform="${i ? 'translate(640) scale(-1 1)' : ''}"><path d="M144 206q-62-6-62 42t70 44" fill="none" stroke="${K}" stroke-width="32" stroke-linecap="round"/><path d="M144 206q-62-6-62 42t70 44" fill="none" stroke="${i ? '#FFC93C' : '#8FC8FF'}" stroke-width="14" stroke-linecap="round"/><path d="M140 168h148v124q0 46-46 46h-56q-46 0-46-46z" fill="${i ? '#FFC93C' : '#8FC8FF'}" ${S}/><path d="M140 236h148v34H140z" fill="${i ? '#EE5A2A' : '#5A41A8'}"/><path d="M140 168h148v124q0 46-46 46h-56q-46 0-46-46z" ${N}/></g>`).join('')}`],
    /* frasco com a planta dentro */
    ciencia: ['#8BDDE6', '#A6E0B1', () => `
      <path d="M0 344h640v56H0z" fill="#2F6FC2"/>
      <path d="M262 52h116M280 52v96L172 322q-18 38 26 38h244q44 0 26-38L360 148V52" fill="#EAFBFD" ${S}/><path d="M236 236q42-20 84 0t84 0l58 92q10 28-20 28H198q-30 0-20-28z" fill="#FFC93C"/><path d="M262 52h116M280 52v96L172 322q-18 38 26 38h244q44 0 26-38L360 148V52" ${N}/>
      <g transform="translate(320 336)"><path d="M0 0v-70" ${N}/><path d="M0-30C-16-66-56-74-84-60c8 32 42 50 84 30zM0-44C12-86 54-98 84-84 78-48 44-28 0-44z" fill="#2E9244" ${S}/></g>
      <g fill="#fff" ${S} stroke-width="7"><circle cx="318" cy="196" r="12"/><circle cx="336" cy="158" r="8"/></g>
      <g transform="translate(536 214)"><path d="M34 40l44 60" stroke="${K}" stroke-width="30" stroke-linecap="round"/><circle r="56" fill="#FFC2D9" ${S}/><path d="M-26-14q8-20 28-22" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>
      <g transform="translate(88 156)"><path d="M-24 0h48l-6 150h-36z" fill="#C9B3FB" ${S}/><path d="M-20 66h40l-4 84h-32z" fill="#5A41A8"/><path d="M-24 0h48l-6 150h-36z" ${N}/><path d="M-32 0h64" ${N}/></g>`],
    /* caderno aberto e uma fala saindo dele */
    historias: ['#FFC93C', '#FFB59E', () => `
      <path d="M0 330q320-34 640 0v70H0z" fill="#EE5A2A"/>
      <path d="M320 178C262 142 176 138 92 156v192c84-18 170-14 228 20 58-34 144-38 228-20V156c-84-18-170-14-228 22z" fill="#fff" ${S}/><path d="M320 178v190" ${N}/>
      <g fill="none" stroke="#C9B3FB" stroke-width="13" stroke-linecap="round"><path d="M132 196q80-12 148 12M132 236q80-12 148 12M132 276q80-12 100 0M360 208q68-24 148-12M360 248q68-24 104-20"/></g>
      <path d="M210 34h176q30 0 30 30v30q0 30-30 30h-52l-34 32v-32h-90q-30 0-30-30V64q0-30 30-30z" fill="#5A41A8" ${S}/><g fill="#fff"><circle cx="258" cy="79" r="10"/><circle cx="298" cy="79" r="10"/><circle cx="338" cy="79" r="10"/></g>
      <g transform="rotate(32 520 250)"><path d="M500 130h40v170l-20 40-20-40z" fill="#8FC8FF" ${S}/><path d="M500 162h40" ${N}/></g>`]
  };
  const padrao = 'historias', cenaDe = t => CENAS[t] || CENAS[padrao];
  const semente = s => [...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  raiz.CAPAS = {
    cor: t => cenaDe(t)[0],
    /* o mesmo tema muda de fundo e de lado conforme o texto, pra lista não repetir */
    cena: (t, chave) => { const c = cenaDe(t), n = chave ? semente(chave) : 0, vira = chave && n % 3 === 1 && t !== 'saude'; return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${chave && n % 2 ? c[1] : c[0]}" d="M0 0h640v400H0z"/><g${vira ? ' transform="translate(640) scale(-1 1)"' : ''}>${c[2]().replace(/ id="cb"/, '')}</g></svg>`; },
    /* o Dichavaldo lendo; o corpo vem do desenho oficial */
    livro: `<svg class="livro" viewBox="0 0 520 210" aria-hidden="true"><path d="M260 44C200 8 110 4 22 24v160c88-20 178-16 238 20 60-36 150-40 238-20V24C410 4 320 8 260 44z" fill="#EE5A2A" stroke="${K}" stroke-width="13" stroke-linejoin="round"/><path d="M260 44v160" stroke="${K}" stroke-width="11"/><path d="M58 62q90-14 164 16M58 100q60-9 112 3" stroke="#FFC93C" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M374 72c34-34 74-22 74 10 0 30-38 46-68 62-14-28-32-46-6-72z" fill="#FFC93C"/><g fill="#46b85e" stroke="#3a2063" stroke-width="12" stroke-linejoin="round"><path d="M2 120c-8-34 14-56 44-54 14 30-6 58-44 54zM518 120c8-34-14-56-44-54-14 30 6 58 44 54z"/></g></svg>`
  };
})(typeof window === 'undefined' ? globalThis : window);
