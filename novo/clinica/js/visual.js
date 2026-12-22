/* dichava.app, painel da clínica: ícones e desenhos. Carrega antes do motor. */
function ic(n, cls) {
  const d = IC[n];
  return d ? `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${d}</svg>` : '';
}
/* <i data-ic="nome"> vira ícone. Só mexe no próprio elemento, nunca no texto da pessoa. */
function poeIc(e) { e.dataset.ok = 1; e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)); }
function poeTodos(r) { if (r.nodeType !== 1) return; if (r.matches('[data-ic]:not([data-ok])')) poeIc(r); r.querySelectorAll('[data-ic]:not([data-ok])').forEach(poeIc); }
new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) poeTodos(n); }).observe(document.documentElement, { childList: true, subtree: true });
poeTodos(document.documentElement);

/* cor estável por pessoa */
const COR_PES = [['#FFD0BF', '#7A2410'], ['#D9CBFB', '#3E2090'], ['#BFE3FF', '#12406F'], ['#BDEAC6', '#0E4A27'], ['#FFE39A', '#5E4300'], ['#FFC7DB', '#7C1744'], ['#BDEBE6', '#0B4D50']];
const corDe = s => COR_PES[[...String(s || '')].reduce((a, c) => (a * 137 + c.charCodeAt(0)) >>> 0, 7) % COR_PES.length];
const av = (nome, cls) => { const c = corDe(nome); return `<span class="avatar${cls ? ' ' + cls : ''}" style="background:${c[0]};color:${c[1]}">${initials(nome)}</span>`; };

/* ─── CENAS ─── */
const TI = '#2A1540', TR = `stroke="${TI}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const raios = (n, cx, cy, r, cor) => Array.from({ length: n }, (_, i) => `<path d="M${cx} ${cy}L${cx - r * .09} ${cy - r}H${cx + r * .09}Z" fill="${cor}" transform="rotate(${i * 360 / n} ${cx} ${cy})"/>`).join('');
const BR = (x, y, w) => `<image href="../img/dichavaldo.svg" x="${x}" y="${y}" width="${w}" height="${w * .86}"/>`;
const CENA_TUT = [
  () => `<rect width="400" height="220" fill="#5A41A8"/>${raios(16, 200, 130, 300, '#6B52BC')}<circle cx="200" cy="128" r="84" fill="#FFC93C"/>${BR(118, 56, 164)}<path d="M0 196q100-26 200-8t200-8v50H0Z" fill="#1F8A46"/>`,
  () => `<rect width="400" height="220" fill="#BFE3FF"/><circle cx="330" cy="54" r="30" fill="#FFE08A"/><g ${TR}><rect x="92" y="42" width="216" height="150" rx="20" fill="#fff"/><path d="M92 82V62a20 20 0 0 1 20-20h176a20 20 0 0 1 20 20v20Z" fill="#F26B3A"/><path d="M140 30v24M260 30v24" fill="none" stroke-width="8"/></g><g><rect x="112" y="98" width="52" height="34" rx="9" fill="#8ED69B"/><rect x="174" y="98" width="52" height="34" rx="9" fill="#E9E4F0"/><rect x="236" y="98" width="52" height="34" rx="9" fill="#C4A1FA"/><rect x="112" y="142" width="52" height="34" rx="9" fill="#E9E4F0"/><rect x="174" y="142" width="52" height="34" rx="9" fill="#FFC93C"/><rect x="236" y="142" width="52" height="34" rx="9" fill="#8ED69B"/></g>`,
  () => `<rect width="400" height="220" fill="#FFC7DB"/><g ${TR}><rect x="150" y="34" width="150" height="150" rx="16" fill="#D9CBFB" transform="rotate(9 225 110)"/><rect x="124" y="36" width="150" height="152" rx="16" fill="#FFE39A" transform="rotate(-5 200 110)"/><rect x="118" y="44" width="160" height="150" rx="16" fill="#fff"/><circle cx="154" cy="82" r="18" fill="#8ED69B"/></g><g stroke="${TI}" stroke-width="7" stroke-linecap="round"><path d="M186 74h68M186 92h40"/><path d="M140 122h116M140 142h116M140 162h72" stroke="#CFC8DB"/></g>`,
  () => `<rect width="400" height="220" fill="#BDEAC6"/><g ${TR}><rect x="196" y="120" width="42" height="72" rx="8" fill="#C4A1FA"/><rect x="250" y="88" width="42" height="104" rx="8" fill="#FFB59E"/><rect x="304" y="48" width="42" height="144" rx="8" fill="#1F8A46"/>${[0, 1, 2, 3, 4].map(i => `<ellipse cx="112" cy="${178 - i * 20}" rx="50" ry="16" fill="${i % 2 ? '#FFC93C' : '#FFE08A'}"/>`).join('')}</g><path d="M40 194h330" ${TR}/>`,
  () => `<rect width="400" height="220" fill="#2A1C57"/>${[[60, 40], [330, 52], [104, 96], [300, 110], [44, 130], [356, 150]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff"/>`).join('')}<path d="M0 190q100-30 200-10t200-10v60H0Z" fill="#5A41A8"/><g ${TR}><path d="M200 34l62 22v50c0 40-26 66-62 80c-36-14-62-40-62-80V56Z" fill="#8ED69B"/><path d="M172 110l20 20 38-42" fill="none" stroke-width="11"/></g>`
];
/* arte do login: consultório ao entardecer, com o Dichavaldo na janela */
const arteLogin = () => `<svg viewBox="0 0 640 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="900" fill="#3A2378"/>
  <g ${TR} stroke-width="6"><rect x="120" y="110" width="400" height="430" rx="34" fill="#FFB07F"/></g>
  <clipPath id="jan"><rect x="123" y="113" width="394" height="424" rx="31"/></clipPath><g clip-path="url(#jan)">${raios(18, 320, 380, 460, '#FFC495')}<circle cx="320" cy="370" r="112" fill="#FFE08A"/><path d="M100 440q90-60 210-20t230-40v180H100Z" fill="#6B45C4"/><path d="M100 480q120-50 230-14t210-22v110H100Z" fill="#1F8A46"/>${BR(196, 250, 248)}</g>
  <g ${TR} stroke-width="6" fill="none"><rect x="120" y="110" width="400" height="430" rx="34"/><path d="M96 552h448" stroke-width="16"/></g>
  <rect y="716" width="640" height="184" fill="#2A1540"/>
  <g ${TR} stroke-width="6"><path d="M66 716v-108a30 30 0 0 1 30-30h34a30 30 0 0 1 30 30v60h150v48Z" fill="#FFC93C"/><path d="M60 716h270v52H60Z" fill="#EE9A1B"/><path d="M84 772v34M306 772v34" stroke="#FFC93C" stroke-width="14"/>
  <path d="M470 716l12 92h76l12-92Z" fill="#F26B3A"/><path d="M520 716c-4-60-50-86-86-92c4 44 34 84 86 92ZM520 716c4-70 40-104 86-116c6 56-28 104-86 116Z" fill="#8ED69B"/><path d="M520 716c-10-56-6-100 8-136c24 40 22 92-8 136Z" fill="#1F8A46"/></g></svg>`;
/* papel de cada documento, no mesmo traço dos cartazes do app */
const folhaDoc = (cor, dentro) => `<svg viewBox="0 0 180 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M44 104V20A12 12 0 0 1 56 8H112L140 36V104Z" fill="#fff"/><path d="M112 8L140 36H122A10 10 0 0 1 112 26Z" fill="${cor}"/>${dentro}</svg>`;
const lnD = (l, c = '#D9CFE6') => `<path d="${l}" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
const CARTAZ_DOC = {
  recibo: ['#A6E0B1', '#0E3D23', folhaDoc('#1F8A46', lnD('M60 38h34') + `<circle cx="92" cy="80" r="30" fill="#1F8A46"/><path d="M103 69q-5-6-12-6q-10 0-10 8t11 9t11 9t-11 8q-8 0-12-6M92 57v46" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`)],
  declaracao: ['#BFE0FF', '#0C2A56', folhaDoc('#1F5FB8', lnD('M60 38h34M60 56h62') + '<path d="M72 84l14 13 27-30" stroke="#1F5FB8" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')],
  atestado: ['#FFC2B0', '#4A1608', folhaDoc('#EE5A2A', lnD('M60 38h34') + '<path d="M82 54h20v16h16v20h-16v16H82V90H66V70h16Z" fill="#EE5A2A"/>')],
  parecer: ['#D9CBFB', '#2A1540', folhaDoc('#5A41A8', lnD('M60 38h34M60 56h62M60 74h62M60 92h36') + '<g transform="rotate(38 140 74)"><rect x="132" y="24" width="17" height="66" rx="4" fill="#FFC93C"/><path d="M132 90h17l-8.500 18Z" fill="#2A1540"/><rect x="132" y="18" width="17" height="12" rx="4" fill="#EE5A2A"/></g>')],
  encaminhamento: ['#FFDF85', '#3E2A00', folhaDoc('#C98A00', lnD('M60 38h34M60 56h40') + '<path d="M66 86h70M116 64l24 22-24 22" stroke="#2A1540" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')]
};
