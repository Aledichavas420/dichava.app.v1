/* dichava.app — camada visual.
   Fica por cima do motor.js: ícones, rostos de humor, cena da tela inicial,
   capas e os renderizadores que mudaram de forma. Não toca em dados. */

/* ─── ÍCONES ─── */
function ic(n, cls) {
  const d = IC[n];
  return d ? `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${d}</svg>` : '';
}
const TROCA = {
  'pf-online': 'video-camera', 'pf-local': 'map-pin', 'pf-valor': 'tag', 'pf-duracao': 'clock', 'pf-disp': 'calendar-blank',
  'pf-camera': 'camera', 'pf-chat': 'chat-circle', 'pf-clinica': 'first-aid-kit', 'pf-lock': 'lock-key', 'pf-verificado': 'seal-check',
  'pf-star': 'star', 'pf-agenda': 'calendar-check', 'pw-eye': 'eye', 'pw-eyeoff': 'eye-slash', 'cq-fire': 'fire', 'cq-bolt': 'lightning',
  'cq-medal': 'medal', 'tool-slider': 'sliders-horizontal', 'tool-lungs': 'wind', 'zen-tree': 'tree', 'zen-stop': 'stop',
  'noise-white': 'wave-sine', 'noise-brown': 'wave-sine', 'freq-note': 'music-note', 'freq-notes': 'music-notes', 'freq-binaural': 'headphones',
  'mix-18': 'identification-card', 'mix-flag': 'flag', 'ref-crystal': 'cards-three', 'ref-shuffle': 'shuffle', 'ref-eye': 'eye',
  'dia-notebook': 'notebook', 'dia-mic': 'microphone', 'dia-trash': 'trash', 'dia-tempo': 'hourglass', 'prog-star': 'star', 'prog-empty': 'notebook',
  'prog-money': 'wallet', 'cfg-metas': 'target', 'cfg-pin': 'lock-key', 'cfg-notif': 'bell', 'cfg-tema': 'moon', 'cfg-plano': 'shield-check',
  'cfg-backup': 'download-simple', 'cfg-restore': 'upload-simple', 'cfg-exportar': 'share-network', 'cfg-pacientes': 'users-three', 'cfg-sair': 'sign-out',
  'crise-sos': 'lifebuoy', 'crise-ambulancia': 'ambulance', 'crise-cvv': 'phone', 'crise-mapa': 'hand-palm', 'jogo-abelha': 'bird', 'jogo-blocos': 'puzzle-piece',
  'jogo-pingpong': 'game-controller', 'jogo-bolhas': 'circles-three', 'jogo-respiracao': 'wind', 'inicio': 'house', 'jogos': 'moon-stars', 'registrar': 'plus-b',
  'reguso': 'note-pencil', 'regcompra': 'shopping-bag', 'fin-gasto': 'trend-up', 'fin-eco': 'trend-down', 'financas': 'wallet', 'agenda': 'calendar-blank',
  'progresso': 'chart-bar', 'reflexoes': 'notebook', 'config': 'gear-six', 'perfil': 'user-circle', 'usuario': 'user', 'profissional': 'stethoscope',
  'emergencia': 'lifebuoy', 'misturar': 'flask', 'duvidas': 'question', 'pausa-mente': 'moon-stars', 'son-chuva': 'cloud-rain', 'son-oceano': 'waves',
  'son-noite': 'moon-stars', 'son-riacho': 'drop', 'son-vento': 'wind', 'son-floresta': 'tree', 'son-lua': 'moon', 'risco-baixo': 'check-circle',
  'risco-cautela': 'warning-circle', 'risco-inseguro': 'warning', 'risco-perigoso': 'warning-octagon', 'risco-semdados': 'question', 'risco-sinergia': 'trend-up',
  'sec-artigos': 'books', 'sec-atividade': 'chart-bar', 'sec-cartas': 'envelope-simple', 'sec-conquistas': 'trophy', 'sec-insights': 'lightbulb',
  'sec-meta': 'target', 'sec-pergunta': 'chat-circle-dots', 'resistencia': 'hand-fist'
};
for (const k in TROCA) if (IC[TROCA[k]]) ICONS[k] = ic(TROCA[k]);

/* ─── ROSTOS DE HUMOR ───
   Cada humor tem forma e cor próprias; o traço é o mesmo do Dichavaldo. */
const CARAS = {
  //            lobos  onda  cor       olhos    boca
  tranquilo:  [0, 0, '#8ED69B', 'fech', 'sorr'],
  bem:        [9, .055, '#FFC93C', 'feliz', 'sorrg'],
  aliviado:   [3, .05, '#9FE0D0', 'ponto', 'sorr'],
  animado:    [12, .075, '#FFA24A', 'ponto', 'aberto'],
  neutro:     [4, .045, '#CFC8DB', 'ponto', 'reto'],
  cansado:    [2, .075, '#A8B7EC', 'fech', 'o'],
  ansioso:    [7, .07, '#FFB59E', 'larg', 'onda'],
  irritado:   [14, .07, '#FF7A5C', 'bravo', 'reto'],
  intenso:    [10, .13, '#C4A1FA', 'x', 'onda'],
  triste:     [2, .1, '#86B9F5', 'lid', 'triste'],
  baixo:      [3, .07, '#93A4C8', 'fech', 'triste'],
  confuso:    [5, .06, '#EBCB74', 'torto', 'torta'],
  afeto:      [6, .07, '#F9A3C4', 'feliz', 'sorrg']
};
const EMO_CARA = {
  '😌': 'tranquilo', '😊': 'bem', '🙂': 'aliviado', '😃': 'animado', '😄': 'animado', '🤩': 'animado', '😎': 'bem', '😐': 'neutro', '😶': 'neutro',
  '😴': 'cansado', '🥱': 'cansado', '😰': 'ansioso', '😨': 'ansioso', '😣': 'irritado', '😤': 'irritado', '😠': 'irritado', '😵': 'intenso',
  '😔': 'triste', '😢': 'triste', '😞': 'baixo', '🤕': 'baixo', '😕': 'confuso', '🤔': 'confuso', '🥰': 'afeto', '😍': 'afeto', '🤗': 'afeto'
};
const _cc = {};
function cara(k) {
  if (_cc[k]) return _cc[k];
  const [n, a, cor, ol, bo] = CARAS[k] || CARAS.neutro, T = '#2A1540';
  let d = '';
  for (let i = 0; i < 90; i++) {
    const t = i / 90 * Math.PI * 2, r = (45 - 45 * a) * (1 + a * Math.cos(n * t + Math.PI / 2 * (n % 2 ? 1 : 0)));
    d += (i ? 'L' : 'M') + (50 + r * Math.cos(t)).toFixed(1) + ' ' + (50 + r * Math.sin(t)).toFixed(1);
  }
  const L = `fill="none" stroke="${T}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"`;
  const O = {
    fech: `<path d="M27 46q6.500 6 13 0M60 46q6.500 6 13 0" ${L}/>`,
    feliz: `<path d="M27 47q6.500-9 13 0M60 47q6.500-9 13 0" ${L}/>`,
    ponto: `<circle cx="34" cy="44" r="4.600" fill="${T}"/><circle cx="66" cy="44" r="4.600" fill="${T}"/>`,
    larg: `<circle cx="34" cy="43" r="9" fill="#fff" stroke="${T}" stroke-width="4"/><circle cx="66" cy="43" r="9" fill="#fff" stroke="${T}" stroke-width="4"/><circle cx="34" cy="43" r="2.800" fill="${T}"/><circle cx="66" cy="43" r="2.800" fill="${T}"/>`,
    lid: `<circle cx="34" cy="48" r="4.400" fill="${T}"/><circle cx="66" cy="48" r="4.400" fill="${T}"/><path d="M26 42l13-5M74 42l-13-5" ${L}/>`,
    bravo: `<circle cx="35" cy="48" r="4.400" fill="${T}"/><circle cx="65" cy="48" r="4.400" fill="${T}"/><path d="M27 37l13 5M73 37l-13 5" ${L}/>`,
    x: `<path d="M29 39l10 10M39 39l-10 10M61 39l10 10M71 39l-10 10" ${L}/>`,
    torto: `<circle cx="34" cy="46" r="4.400" fill="${T}"/><circle cx="66" cy="42" r="6.800" fill="#fff" stroke="${T}" stroke-width="4"/><circle cx="66" cy="42" r="2" fill="${T}"/>`
  }[ol];
  const B = {
    sorr: `<path d="M40 62q10 9 20 0" ${L}/>`, sorrg: `<path d="M34 60q16 17 32 0" ${L}/>`, reto: `<path d="M40 65h20" ${L}/>`,
    triste: `<path d="M39 69q11-10 22 0" ${L}/>`, onda: `<path d="M34 66q5.500-7 10.700 0t10.700 0t10.700 0" ${L}/>`,
    aberto: `<path d="M35 59h30a15 15 0 0 1-30 0Z" fill="${T}"/>`, o: `<ellipse cx="50" cy="65" rx="5" ry="6" fill="${T}"/>`, torta: `<path d="M38 68q9-1 24-7" ${L}/>`
  }[bo];
  return _cc[k] = `<svg class="cara" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}Z" fill="${cor}"/>${O}${B}</svg>`;
}

/* ─── TIPOGRAFIA LIMPA ───
   O motor ainda guarda emoji nos dados (contas antigas dependem disso).
   Na tela eles viram ícone ou rosto; no meio de frase, somem. */
const EMO_IC = {
  '🌧️': 'cloud-rain', '🌊': 'waves', '🏞️': 'mountains', '🍃': 'wind', '🌲': 'tree', '⚪': 'wave-sine', '🟤': 'wave-sine', '🎶': 'music-notes', '🎵': 'music-note', '🌌': 'headphones', '🎧': 'headphones',
  '🦋': 'headphones', '🪷': 'flower-lotus', '🧘': 'flower-lotus', '🌙': 'moon', '💧': 'drop', '🦗': 'moon-stars', '⚡': 'lightning', '🔥': 'fire', '⚠️': 'warning', '📊': 'chart-bar', '💡': 'lightbulb', '🎯': 'target',
  '🏆': 'trophy', '🎉': 'medal', '🌱': 'plant', '🌿': 'leaf', '💚': 'heart', '💜': 'heart', '💛': 'heart', '💗': 'heart', '💪': 'hand-fist', '✍️': 'pencil-line', '✏️': 'pencil-simple', '📓': 'notebook', '📔': 'notebook', '📖': 'book-open',
  '🎡': 'smiley', '🧭': 'compass', '🛡️': 'shield-check', '🔍': 'magnifying-glass', '👁️': 'eye', '🙈': 'eye-slash', '👑': 'crown-simple', '✨': 'sparkle', '⭐': 'star', '🌟': 'star', '💬': 'chat-circle', '💭': 'chat-circle-dots',
  '☀️': 'sun', '📅': 'calendar-blank', '🗓️': 'calendar-blank', '⏳': 'hourglass', '⏱️': 'clock', '⏱': 'clock', '⏰': 'clock', '🕐': 'clock', '📲': 'device-mobile', '📱': 'device-mobile', '🔔': 'bell', '🔕': 'bell', '🔄': 'arrows-clockwise',
  '🩺': 'stethoscope', '⚕️': 'stethoscope', '👥': 'users-three', '🫂': 'users-three', '🤝': 'handshake', '💻': 'video-camera', '📍': 'map-pin', '🔒': 'lock-key', '🔐': 'lock-key', '🔓': 'lock-simple-open', '🔑': 'key', '📧': 'envelope-simple', '📩': 'envelope-simple', '✉️': 'envelope-simple',
  '🧹': 'broom', '🧠': 'brain', '🫀': 'heartbeat', '💰': 'wallet', '💳': 'wallet', '🛒': 'shopping-bag', '🕊️': 'bird', '🔁': 'arrows-clockwise', '📉': 'trend-down', '📈': 'trend-up', '🎬': 'film-strip', '🕶️': 'eyeglasses', '🎨': 'palette',
  '🗑️': 'trash', '🎙️': 'microphone', '📋': 'file-text', '📄': 'file-text', '📝': 'note-pencil', '🎓': 'graduation-cap', '☕': 'coffee', '🍽️': 'fork-knife', '🚗': 'steering-wheel', '🛑': 'hand-palm', '🧴': 'first-aid', '📏': 'sliders-horizontal', '🐢': 'footprints',
  '🏃': 'person-simple-run', '🏡': 'house-line', '📞': 'phone-call', '🧪': 'test-tube', '🏥': 'first-aid-kit', '🪞': 'user', '💣': 'warning-octagon', '📥': 'download-simple', '📤': 'upload-simple', '💾': 'download-simple', '🎮': 'game-controller', '🎁': 'gift', '⛰️': 'mountains',
  '🥗': 'fork-knife', '🌤️': 'sun-horizon', '🌅': 'sun-horizon', '🏅': 'medal', '🥇': 'medal', '🛠️': 'gear-six', '⚙️': 'gear-six', '🙌': 'hands-clapping', '📚': 'books', '🫁': 'wind', '🗺️': 'map-trifold', '🧰': 'briefcase', '🧩': 'puzzle-piece', '🔮': 'cards-three', '🌡️': 'chart-bar',
  '🔋': 'lightning', '💤': 'moon', '🔗': 'link-simple', '🖨️': 'file-pdf', '🚨': 'warning-octagon', '🐝': 'bug-beetle', '🌈': 'rainbow', '🦁': 'hand-fist', '🌉': 'arrows-clockwise', '🕯️': 'campfire', '🤲': 'hand-heart', '🤍': 'heart', '✊': 'hand-fist', '⚖️': 'scales', '🔬': 'test-tube',
  '⚗️': 'flask', '🖼️': 'image', '✅': 'check-circle', '⬜': 'square-o', '➕': 'plus-b', '⏸': 'pause', '❤️': 'heart', '🔹': 'info', '👤': 'user', '🚪': 'sign-out', '🎒': 'backpack', '🍺': 'beer-stein', '🚬': 'cigarette', '🤐': 'lock-key', '↩️': 'arrow-u-up-left-b', '👍': 'hands-clapping', '📣': 'megaphone', '🌐': 'globe-hemisphere-west', '👋': 'hand-waving', '👂': 'ear', '👃': 'wind', '👅': 'drop', '✋': 'hand-palm', '〰️': 'wave-sine', '💫': 'sparkle', '⬛': 'square-o',
  '🔴': 'risco', '🟠': 'risco', '🟡': 'risco', '🟢': 'risco', '🟣': 'risco'
};
const GLIFO = { '✕': 'x-b', '×': 'x-b', '←': 'arrow-left-b', '→': 'arrow-right-b', '›': 'caret-right-b', '‹': 'caret-left-b', '⋯': 'dots-three-b', '▾': 'caret-down-b', '▼': 'caret-down-b', '✓': 'check-b', '✔': 'check-b', '★': 'star', '☆': 'star', '♥': 'heart', '♡': 'heart-r', '⌫': 'backspace-b', '✦': 'sparkle', '☾': 'moon', '∞': 'infinity', 'ⓘ': 'info-b', '↗': 'arrow-square-out-b', '↺': 'arrow-u-up-left-b', '＋': 'plus-b' };
const RX_EMO = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}][\uFE0F\u200D\u{1F3FB}-\u{1F3FF}\p{Extended_Pictographic}]*/gu;
const RX_SEP = /[✦✧✶✷☉☾★✓✔▾▼♥♡←]/g;
const LIVRE = 'script,style,textarea,[data-livre],.pz-bub,.rcard-tx,.cbub,.msg-b,.artbody code,.viz-medal-t,.viz-flash-t,.carta.ok .cartax';
const ehEmo = c => { const cp = c.codePointAt(0); return cp !== 0xA9 && cp !== 0xAE && cp !== 0x2122; };
function semEmoji(t) {
  return t.replace(RX_EMO, m => ehEmo(m) ? '\u0001' : m).replace(RX_SEP, '\u0001')
    .replace(/[ \u00A0]*\u0001+(?=[ \u00A0]*([.,!?:;)]|$))/g, '').replace(/\u0001+[ \u00A0]*/g, '')
    .replace(/[ \u00A0]+→[ \u00A0]*$/, '')
    .replace(/\b([A-Z]{3,4}) — (?=\d)/g, '$1 ').replace(/([.!?]) — /g, '$1 ').replace(/ — /g, ', ').replace(/ —$/, ',').replace(/^— /, '');
}
function limpaNo(n) {
  const p = n.parentElement; if (!p) return;
  const t = n.nodeValue; if (!t || !/[^\x00-\x7FÀ-ÿ]/.test(t)) return;
  if (p.closest(LIVRE)) return;
  const s = t.trim(); if (!s) return;
  if (p.tagName === 'text' && EMO_CARA[s.replace(/[\uFE0F]|\u200D💫/gu, '')]) { // rosto dentro de um desenho
    const x = +p.getAttribute('x'), y = +p.getAttribute('y') - 9, k = EMO_CARA[s.replace(/[\uFE0F]|\u200D💫/gu, '')], g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = cara(k).replace('<svg class="cara"', `<svg x="${x - 23}" y="${y - 23}" width="46" height="46" pointer-events="none"`); p.previousElementSibling && p.previousElementSibling.setAttribute('fill', 'transparent'); p.replaceWith(g); return;
  }
  const opt = p.tagName === 'OPTION' || p.tagName === 'TITLE' || p.namespaceURI !== 'http://www.w3.org/1999/xhtml';
  if (!opt) {
    const so = s.match(RX_EMO), base = s.replace(/[\uFE0F]/g, '');
    let sv = '';
    if (GLIFO[base]) sv = ic(GLIFO[base]);
    else if (so && so.length === 1 && so[0] === s && ehEmo(s)) {
      const k = EMO_CARA[base];
      if (k) sv = cara(k);
      else { const nm = EMO_IC[s] || EMO_IC[base] || EMO_IC[base + '\uFE0F']; sv = nm === 'square-o' ? '<i class="cxv"></i>' : nm === 'risco' ? '' : nm ? ic(nm) : ic('leaf'); }
      // enfeite no fim de uma frase não vira ícone
      if (p.childNodes.length > 1 && [...p.childNodes].some(x => x !== n && x.nodeType === 3 && x.nodeValue.trim())) sv = '';
    }
    if (sv) { const w = document.createElement('template'); w.innerHTML = sv; n.replaceWith(w.content.firstChild); return; }
    if (s === '—') { n.nodeValue = '-'; return; }
  }
  const r = semEmoji(t); if (r !== t) n.nodeValue = r;
}
function limpaArvore(el) {
  if (el.nodeType === 3) { limpaNo(el); return; }
  if (el.nodeType !== 1 || el.matches('script,style')) return;
  const w = document.createTreeWalker(el, 4), l = []; while (w.nextNode()) l.push(w.currentNode);
  l.forEach(limpaNo);
  (el.querySelectorAll ? [el, ...el.querySelectorAll('[placeholder],[title]')] : []).forEach(x => {
    ['placeholder', 'title'].forEach(a => { const v = x.getAttribute && x.getAttribute(a); if (v && /[^\x00-\x7FÀ-ÿ]/.test(v)) { const r = semEmoji(v).trim(); if (r !== v) x.setAttribute(a, r); } });
  });
  el.querySelectorAll('[data-ic]:not([data-ok])').forEach(poeIc); if (el.matches('[data-ic]:not([data-ok])')) poeIc(el);
  el.querySelectorAll('[data-cara]:not([data-ok])').forEach(poeIc);
}
function poeIc(e) { e.dataset.ok = 1; e.insertAdjacentHTML('afterbegin', e.dataset.cara ? cara(e.dataset.cara) : ic(e.dataset.ic)); }
const _obsTxt = new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.isConnected) limpaArvore(n); });

/* ─── CORES DA MARCA NOS DADOS DO MOTOR ─── */
AVATARES.verde.n = 'Verde';
const TINTA = '#2A1540';
[['conversa', '#1F8A46'], ['emoção', '#D6437F'], ['trilha', '#7A4FD0'], ['intenção', '#B57A00'], ['reflexão', '#2F6FC2']].forEach(([k, c]) => { if (REF_TAGS[k]) REF_TAGS[k].c = c; });

/* ─── CAPAS DOS ARTIGOS ─── */
const CAPA_COR = { mente: ['#C9B6F7', '#7A4FD0'], subs: ['#FFC93C', '#EE7D1B'], pol: ['#9CC9FF', '#2F6FC2'], mov: ['#FF9C80', '#D9421F'], mito: ['#FFE08A', '#C98A00'], rd: ['#9BDDA8', '#1F8A46'], todos: ['#E4DDF0', '#2A1540'] };
const CAPA_IC = { fissura: 'waves', sono: 'bed', settsetting: 'compass', rdconceito: 'shield-check', gatilhos: 'lightning', recaida: 'arrows-clockwise', dependencia: 'link-simple', cannabis: 'leaf', alcool: 'beer-stein', ansiedade: 'spiral', leidrogas: 'gavel', porteuso: 'scales', rdpolitica: 'first-aid-kit', guerradrogas: 'bird', estimulantes: 'heartbeat', mdma: 'pill', psicodelicos: 'flower-lotus', opioides: 'syringe', misturas: 'flask', tabaco: 'cigarette', testagem: 'test-tube', kitrd: 'backpack', usomenosrisco: 'compass', mitosmaconha: 'leaf', mitodependencia: 'link-simple', mitoagua: 'drop', funcionalproblema: 'scales', pausacanabica: 'plant', tbreakeficacia: 'test-tube', exerciciosubstancias: 'person-simple-run', esperancar: 'hand-fist', feminismoanti: 'megaphone', corrapabraco: 'hand-heart', educacaopares: 'users-three', olievencontro: 'puzzle-piece', olievenfelizes: 'campfire' };
function capaArt(a, i) {
  const [c1, c2] = CAPA_COR[artCat(a)] || CAPA_COR.rd, v = i % 4;
  const f = [
    `<circle cx="250" cy="150" r="130" fill="${c2}"/>`,
    `<path d="M0 118C60 70 110 150 180 108S280 80 320 96V200H0Z" fill="${c2}"/>`,
    `<path d="M150 200A110 110 0 0 1 320 60V200Z" fill="${c2}"/>`,
    `<path d="M0 0H130Q210 90 120 200H0Z" fill="${c2}"/>`
  ][v];
  const p = [[186, 62, 112], [188, 66, 112], [196, 76, 108], [18, 46, 104]][v];
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><rect width="320" height="200" fill="${c1}"/>${f}<svg x="${p[0]}" y="${p[1]}" width="${p[2]}" height="${p[2]}" viewBox="0 0 256 256" fill="${v === 3 || true ? '#fff' : c1}">${IC[CAPA_IC[a.id]] || IC['book-open']}</svg></svg>`;
}
ARTS.forEach((a, i) => { a.svg = capaArt(a, i); a.bg = 'transparent'; a.ti = semEmoji(a.ti); });
ARTCATS.forEach(c => { const [a, b] = CAPA_COR[c.k] || CAPA_COR.rd; c.col = b; c.tint = a; });

/* ─── CAPAS DOS SONS ─── */
function capaSom(k) {
  const C = {
    rain: ['#3D6FD1', () => Array.from({ length: 24 }, (_, i) => `<path d="M${12 + (i % 6) * 27 + (i / 6 | 0) % 2 * 13} ${-8 + (i / 6 | 0) * 44 + (i * 7) % 5 * 4}l-8 22" stroke="${i % 3 ? '#8FB6FF' : '#fff'}" stroke-width="5" stroke-linecap="round"/>`).join('')],
    ocean: ['#0F8C9A', () => [0, 1, 2, 3].map(i => `<path d="M-20 ${66 + i * 26}q20-20 40 0t40 0t40 0t40 0t40 0V170H-20Z" fill="${['#54C7CF', '#36AAB6', '#1E93A1', '#0B6F7C'][i]}"/>`).join('') + '<circle cx="112" cy="38" r="18" fill="#FFE08A"/>'],
    night: ['#2A1C57', () => '<path d="M104 26a34 34 0 1 0 22 58a40 40 0 0 1-22-58Z" fill="#FFE08A"/>' + [[22, 30], [48, 62], [30, 96], [70, 24], [66, 100], [124, 116]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.600" fill="#fff"/>`).join('') + '<path d="M0 150V126q40-26 80-6t70-4v34Z" fill="#160E33"/>'],
    stream: ['#CFEBC8', () => '<path d="M0 0h60q-24 40 14 74t10 76H0Z" fill="#4DA963"/><path d="M150 0h-46q-18 40 16 74t4 76h26Z" fill="#2F8B4B"/><path d="M60 0h44q-18 40 16 74t4 76H84q28-42-10-76T60 0Z" fill="#7CC6F2"/><path d="M82 22q-8 26 12 46M100 92q12 22 4 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>'],
    wind: ['#F6C7A6', () => '<g fill="none" stroke="#C4532B" stroke-width="7" stroke-linecap="round"><path d="M14 54h78a17 17 0 1 0-17-17"/><path d="M14 78h104"/><path d="M14 102h64a17 17 0 1 1-17 17"/></g>'],
    forest: ['#1C6B3F', () => [[34, 118, 34, '#3FA45F'], [84, 112, 42, '#2E8B50'], [126, 124, 30, '#58BC75']].map(t => `<path d="M${t[0]} ${t[1] - t[2] * 2}l${t[2]} ${t[2] * 1.700}h${-t[2] * 2}Z" fill="${t[3]}"/><rect x="${t[0] - 4}" y="${t[1] - 12}" width="8" height="40" fill="#0E3D23"/>`).join('') + '<rect y="132" width="150" height="20" fill="#0E3D23"/>'],
    f528r: ['#FFC93C', () => [58, 42, 26, 10].map((r, i) => `<circle cx="75" cy="75" r="${r}" fill="${['#FFD968', '#FF9F43', '#F26B3A', '#fff'][i]}"/>`).join('')],
    aguas: ['#BFE3FF', () => [60, 46, 32, 18].map((r, i) => `<ellipse cx="75" cy="86" rx="${r * 1.100}" ry="${r * .55}" fill="none" stroke="#2F6FC2" stroke-width="5" opacity="${.35 + i * .2}"/>`).join('') + '<path d="M75 20c10 16 15 22 15 31a15 15 0 0 1-30 0c0-9 5-15 15-31Z" fill="#2F6FC2"/>'],
    luz: ['#FF9C80', () => '<path d="M75 150V20" stroke="none"/>' + Array.from({ length: 12 }, (_, i) => `<path d="M75 82L${75 + 120 * Math.cos(i * Math.PI / 6 - .13)} ${82 + 120 * Math.sin(i * Math.PI / 6 - .13)}L${75 + 120 * Math.cos(i * Math.PI / 6 + .13)} ${82 + 120 * Math.sin(i * Math.PI / 6 + .13)}Z" fill="#FFD0BF"/>`).join('') + '<circle cx="75" cy="82" r="30" fill="#fff"/>'],
    yoga: ['#7A4FD0', () => '<g fill="#C9B6F7"><path d="M75 34q24 34 0 72q-24-38 0-72Z"/><path d="M38 52q38 14 37 54q-40-10-37-54Z" fill="#A98BEB"/><path d="M112 52q-38 14-37 54q40-10 37-54Z" fill="#A98BEB"/><path d="M14 84q40-4 61 24q-40 14-61-24ZM136 84q-40-4-61 24q40 14 61-24Z" fill="#E4DAFF"/></g>'],
    cura: ['#D6437F', () => [20, 44, 68, 92, 116].map((x, i) => `<rect x="${x - 4}" y="${75 - [22, 44, 58, 36, 18][i]}" width="16" height="${[44, 88, 116, 72, 36][i]}" rx="8" fill="${i % 2 ? '#fff' : '#FFB8D2'}"/>`).join('')],
    branco: ['#ECE8F2', () => Array.from({ length: 64 }, (_, i) => `<circle cx="${12 + (i % 8) * 18}" cy="${12 + (i >> 3) * 18}" r="${2 + ((i * 7) % 5)}" fill="#2A1540"/>`).join('')],
    marrom: ['#5B3420', () => Array.from({ length: 64 }, (_, i) => `<circle cx="${12 + (i % 8) * 18}" cy="${12 + (i >> 3) * 18}" r="${2 + ((i * 5) % 6)}" fill="#D9A26B"/>`).join('')],
    deriva: ['#2F6FC2', () => '<circle cx="54" cy="75" r="40" fill="#8FC1FF"/><circle cx="96" cy="75" r="40" fill="#fff" fill-opacity=".55"/>'],
    serenidade: ['#1F8A6B', () => '<circle cx="54" cy="75" r="40" fill="#8FE0C2"/><circle cx="96" cy="75" r="40" fill="#FFE08A" fill-opacity=".8"/>'],
    ceuazul: ['#6DB7FF', () => '<g fill="#fff"><circle cx="52" cy="88" r="22"/><circle cx="82" cy="74" r="30"/><circle cx="110" cy="92" r="18"/><rect x="40" y="90" width="82" height="20" rx="10"/></g>'],
    sono: ['#160E33', () => '<g fill="none" stroke="#8D79D6" stroke-width="6" stroke-linecap="round"><path d="M-6 60q20-26 40 0t40 0t40 0t50 0"/><path d="M-6 86q20-16 40 0t40 0t40 0t50 0" opacity=".7"/><path d="M-6 108q20-8 40 0t40 0t40 0t50 0" opacity=".45"/></g><circle cx="112" cy="30" r="12" fill="#FFE08A"/>']
  }[k];
  return C ? `<svg viewBox="0 0 150 150" aria-hidden="true"><rect width="150" height="150" fill="${C[0]}"/>${C[1]()}</svg>` : '';
}

/* ─── CENA DA TELA INICIAL ───
   O céu acompanha a hora de verdade; o Dichavaldo mora no morro. */
function horaCena() { const h = new Date().getHours(); return h < 5 || h >= 19 ? 'noite' : h < 8 ? 'manha' : h < 17 ? 'dia' : 'tarde'; }
function montaCena() {
  const c = document.getElementById('cena'); if (!c) return;
  const f = window.__hora || horaCena(); if (c.dataset.f === f) return; c.dataset.f = f;
  document.getElementById('p-home').dataset.f = f;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  const p = f === 'noite' ? .5 : Math.min(1, Math.max(0, (h - 5) / 14));           // posição do sol no arco
  const x = 60 + 270 * p, y = f === 'noite' ? 92 : 150 - Math.sin(Math.PI * Math.min(.96, Math.max(.12, p))) * 78;
  const est = f !== 'noite' ? '' : Array.from({ length: 60 }, (_, i) => [(i * 137.5) % 390, 60 + (i * 47.3) % 170, i]).filter(e => e[0] > 205 || e[1] < 72).map(([a, b, i]) => `<circle class="es" style="animation-delay:${((i * .37) % 3).toFixed(1)}s" cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="${i % 4 ? 1.3 : 2.1}"/>`).join('');
  const nuv = f === 'noite' ? '' : `<g class="nv n1"><path d="M0 26a13 13 0 0 1 13-13a18 18 0 0 1 34-4a14 14 0 0 1 20 17Z"/></g><g class="nv n2"><path d="M0 20a10 10 0 0 1 10-10a14 14 0 0 1 26-3a11 11 0 0 1 15 13Z"/></g>`;
  const planta = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="fo"><path d="M0 0C-3-16-2-30 0-46" stroke="var(--c-haste)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0-22C-18-22-24-36-24-46C-8-46 0-36 0-22Z" fill="var(--c-f1)"/><path d="M0-32C16-32 22-46 22-56C8-56 0-46 0-32Z" fill="var(--c-f2)"/></g></g>`;
  c.innerHTML = `<svg viewBox="0 0 390 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${est}<circle class="astro" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="30"/>${f === 'noite' ? `<circle cx="${x - 13}" cy="${y - 8}" r="26" fill="var(--ceu)"/>` : ''}${nuv}
    <path d="M0 268C60 214 120 236 182 252S318 214 390 246V400H0Z" fill="var(--c-m1)"/>
    <path d="M0 312C90 262 170 296 232 290S340 254 390 272V400H0Z" fill="var(--c-m2)"/>
    ${planta(28, 318, .8, -6)}${planta(60, 322, .56, 8)}
  </svg><button class="morador" onclick="cutucaDichavaldo()" aria-label="Conversar com o Dichavaldo">${brotoVivo()}</button>
  <svg class="frente" viewBox="0 0 390 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 366C70 330 150 352 220 342S330 312 390 330V400H0Z" fill="var(--c-m3)"/>${planta(368, 352, .9, 7)}${planta(344, 350, .55, -10)}</svg>`;
}
function brotoVivo() {
  // pálpebras separadas pra ele piscar
  return brotoColorSVG(gAvatar()).replace('class="avbroto"', 'class="avbroto vivo"').replace(/<\/g><\/svg>$/, '<g class="pisca"><ellipse cx="158.200" cy="185" rx="38" ry="38" fill="#46b85e" stroke="#3a2063" stroke-width="12"/><ellipse cx="248.200" cy="185" rx="38" ry="38" fill="#46b85e" stroke="#3a2063" stroke-width="12"/><path d="M126 178q32-16 64 0M216 178q32-16 64 0" fill="none" stroke="#3a2063" stroke-width="10" stroke-linecap="round"/></g></g></svg>');
}
let _cut = 0;
function cutucaDichavaldo() {
  const m = document.querySelector('.morador'); if (m) { m.classList.remove('pula'); void m.offsetWidth; m.classList.add('pula'); }
  try { vib(8); } catch (e) { }
  setTimeout(abrirDichavaldo, 320);
}
function abrirDichavaldo() { if (window.pzOpen) window.pzOpen(); }

/* ─── TELA INICIAL ─── */
renderHero = function (st, mp, d) {
  d = d || metaDestaque(gR()); montaCena();
  const v = d.marco, msg = document.getElementById('hero-msg');
  if (msg) {
    if (d.tipo === 'semuso') msg.textContent = v >= 30 ? 'Um mês inteiro. Olha o tamanho disso.' : v >= 14 ? 'Duas semanas já ficaram pra trás.' : v >= 7 ? 'Uma semana inteira. Que passo.' : v >= 3 ? 'Firme. Cada dia conta.' : v >= 1 ? 'Um dia já é vitória.' : 'Recomeçar faz parte.';
    else if (d.tipo === 'usos') { const f = (d.ant || 0) - d.num; msg.textContent = d.num === 0 ? 'Nenhum uso registrado até aqui.' : f > 0 ? 'Menos que na semana passada.' : f < 0 ? 'Semana mais puxada. Sem culpa, no seu ritmo.' : 'Igual à semana passada.'; }
    else msg.textContent = v >= 30 ? 'Que jornada. Um mês de presença.' : v >= 14 ? 'Duas semanas cuidando de você.' : v >= 7 ? 'Uma semana inteira por aqui.' : v >= 3 ? 'Pegando o ritmo.' : v >= 1 ? 'Começou. Um dia de cada vez.' : 'Todo recomeço é válido.';
  }
  try {
    if (d.tipo !== 'usos' && [3, 7, 14, 30, 60, 100].includes(v)) {
      const k = 'dr_marco_' + d.tipo + '_' + uid() + '_' + v;
      if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); setTimeout(() => { try { confete(); vib([20, 40, 20]); toast(v + ' ' + d.unit); } catch (e) { } }, 700); }
    }
  } catch (e) { }
  renderXP();
};
renderXP = function () {
  const el = document.getElementById('hero-rank'); if (!el) return;
  const p = gPlayer(), { cur, nxt } = nivelDe(p.xp || 0), pr = nxt ? Math.round((p.xp - cur.xp) / (nxt.xp - cur.xp) * 100) : 100;
  el.innerHTML = `<span class="lin-ic">${ic({ 'Observador(a)': 'eye', 'Aprendiz': 'plant', 'Praticante': 'compass', 'Analista': 'magnifying-glass', 'Guardião(ã)': 'shield-check', 'Mestre de Si': 'trophy' }[cur.t] || 'compass')}</span><span class="lin-tx"><b>${esc(cur.t)}</b><span class="trilho"><i style="width:${Math.max(2, pr)}%"></i></span></span><small class="lin-v">${nxt ? (p.xp || 0) + ' de ' + nxt.xp + ' XP' : 'Topo da jornada'}</small>`;
};
renderDiaHoje = function () {
  const c = document.getElementById('h-missao'); if (!c) return;
  const steps = diaSteps(), feitos = steps.filter(s => s.done).length, total = steps.length, ok = feitos === total;
  const st = streak(gR()), risco = !ok && st >= 2 && !steps[0].done && !steps[1].done;
  if (ok) { const k = 'dr_dia_' + uid() + '_' + hoje(); if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); try { addXP(15, 'dia'); } catch (e) { } setTimeout(() => { try { confete(); } catch (e) { } }, 250); } }
  const I = ['smiley', 'note-pencil', 'wind'], S = ['Como você chegou', 'Uso, vontade ou diário', 'Dois minutos pra respirar'];
  c.innerHTML = `<div class="tit"><h2>${ok ? 'Dia completo' : 'Seu dia'}</h2><span>${feitos} de ${total}</span></div><div class="dia">${steps.map((s, i) => `<button class="dia-p${s.done ? ' done' : ''}" onclick="diaGo(${i})"><span class="dia-m">${s.done ? ic('check-b') : ic(I[i])}</span><span><b>${s.l}</b><small>${s.done ? 'Feito' : S[i]}</small></span></button>`).join('')}</div>${ok ? '<p class="nota">Mais 15 XP pra sua jornada.</p>' : risco ? `<p class="nota">Seus ${st} dias de cuidado seguem com um check-in, uma reflexão ou um registro.</p>` : ''}`;
};
renderQuick = function () {
  const c = document.getElementById('h-quick'); if (!c) return;
  const regs = gR(); if (!regs.length) { c.innerHTML = ''; return; }
  const u = regs[regs.length - 1];
  c.innerHTML = `<button class="lin quick" onclick="registroRapido()"><span class="lin-ic">${nemSvg(u.substancia)}</span><span class="lin-tx"><b>Repetir último registro</b><small>${esc([u.substancia, u.qtd].filter(Boolean).join(', ') || 'Sem substância')}</small></span><span class="lin-mais">${ic('plus-b')}</span></button>`;
};
renderTempo = function () {
  const c = document.getElementById('h-tempo'); if (!c) return;
  const regs = gR(), subs = (gO()?.subs || []).map(x => x.replace(/^[^\wÀ-ú]+ /, '')).filter(x => x !== 'Outra');
  const hj = new Date(); hj.setHours(12, 0, 0, 0); let h = '';
  subs.slice(0, 5).forEach(sb => {
    const rs = regs.filter(r => regSubsArr(r).includes(sb)); if (!rs.length) return;
    const d = Math.round((hj - new Date(rs.map(r => r.data).sort().pop() + 'T12:00:00')) / 864e5);
    h += `<div class="desde"><span>${nemSvg(sb)}${esc(sb)}</span><b>${d === 0 ? 'hoje' : d}</b><small>${d === 0 ? 'último uso' : d === 1 ? 'dia desde o último uso' : 'dias desde o último uso'}</small></div>`;
  });
  c.innerHTML = h ? `<div class="tit"><h2>Tempo desde o último uso</h2></div><div class="fila">${h}</div>` : '';
};
renderWds = function (regs) {
  const c = document.getElementById('h-wds'); if (!c) return;
  const hj = new Date(); hj.setHours(12, 0, 0, 0); const D = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], lim = gC().limD || 3; let h = '';
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hj); d.setDate(hj.getDate() - i); const iso = d.toISOString().split('T')[0], n = regs.filter(r => r.data === iso).length;
    h += `<button class="sem-d${i ? '' : ' hj'}" onclick="_calSel='${iso}';goPg('p-agenda')" aria-label="${n} registros no dia ${d.getDate()}"><span class="sem-c"><i class="${n >= lim ? 'alto' : ''}" style="height:${n ? Math.min(100, 22 + n / Math.max(lim, 1) * 78) : 0}%"></i></span><small>${D[d.getDay()]}</small></button>`;
  }
  c.innerHTML = h;
};

/* habilidades da Pausa: já nascem liberadas, então o XP entra sem festa nem aviso */
renderHabilidades = function () {
  HABS.forEach(s => { if (s.prog && habUnlocked(s)) { const k = 'dr_hab_' + uid() + '_' + s.id; if (!localStorage.getItem(k)) { localStorage.setItem(k, '1'); try { addXP(20, 'habilidade'); } catch (e) { } } } });
  [['zen-sons', 'sons'], ['zen-freq', 'freq']].forEach(([el, id]) => { const e = document.getElementById(el); if (e) e.style.display = habUnlocked(HABS.find(h => h.id === id)) ? '' : 'none'; });
};

/* ─── REGISTROS ─── */
renderGraf = function () {
  const el = document.getElementById('graf'); if (!el) return;
  const regs = gR(), hj = new Date(); hj.setHours(12, 0, 0, 0); const L = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hj); d.setDate(hj.getDate() - i * 7); const s = semISO(d.toISOString().slice(0, 10)), f = new Date(s + 'T12:00:00'); f.setDate(f.getDate() + 6);
    const fi = f.toISOString().slice(0, 10), p = s.split('-'); L.push([i ? p[2] + '/' + p[1] : 'agora', regs.filter(r => r.data >= s && r.data <= fi).length]);
  }
  const mx = Math.max(1, ...L.map(x => x[1]));
  el.innerHTML = L.map(([l, n], i) => `<div class="bar${i === 6 ? ' on' : ''}"><b>${n || ''}</b><i style="height:${n ? Math.max(6, n / mx * 100) : 2}%"></i><small>${l}</small></div>`).join('');
};
renderHumorChart = function () {
  const c = document.getElementById('humor-week'); if (!c) return;
  const regs = gR(), ck = gCK(), hj = new Date(); hj.setHours(12, 0, 0, 0); const D = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']; let r = '', n = 0;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hj); d.setDate(hj.getDate() - i); const iso = d.toISOString().split('T')[0], rd = regs.filter(x => x.data === iso);
    const e = rd.length ? rd[rd.length - 1].emocao : (ck && ck.data === iso ? ck.emoji : ''); if (e) n++;
    r += `<div class="hum-d${i ? '' : ' hj'}">${e ? cara(EMO_CARA[e] || 'neutro') : '<i></i>'}<small>${D[d.getDay()]}</small></div>`;
  }
  c.innerHTML = `<div class="hum">${r}</div><p class="nota">${n ? `Humor registrado em ${n} ${n === 1 ? 'dia' : 'dias'} desta semana.` : 'Seu humor aparece aqui conforme você registra.'}</p>`;
};

/* histórico longo abre aos poucos */
const _hist0 = renderHist; let _histTudo = false;
renderHist = function () {
  _hist0(); const c = document.getElementById('hist-l'), it = [...c.querySelectorAll(':scope > .hi')];
  if (_histTudo || it.length <= 8) return;
  it.slice(6).forEach(x => { x.hidden = true; });
  c.insertAdjacentHTML('beforeend', `<button class="btn bout bsm bfull ver-tudo" onclick="_histTudo=true;renderHist()">Ver os ${it.length} registros</button>`);
};

/* ─── PASSEIO DE BOAS-VINDAS ─── */
tutRender = function () {
  const s = TUTORIAL[_tutI], el = document.getElementById('tut-slide'); if (!el) return;
  const mini = k => cara(k).replace('<svg class="cara"', '<svg');
  const A = {
    welcome: ['#FFC93C', '#2A1540', brotoSVG('avbroto')],
    registrar: ['#8ED69B', '#0E3D23', `<svg viewBox="0 0 270 210">${['bem', 'afeto', 'ansioso', 'triste', 'animado', 'intenso'].map((k, i) => `<g transform="translate(${8 + (i % 3) * 88} ${10 + (i > 2) * 98}) scale(.8)">${mini(k).replace('<svg', '<svg width="100" height="100"')}</g>`).join('')}</svg>`],
    pausa: ['#5A41A8', '#fff', '<svg viewBox="0 0 270 230"><circle cx="135" cy="115" r="112" fill="#7257C4"/><circle cx="135" cy="115" r="76" fill="#A58BEB"/><circle cx="135" cy="115" r="38" fill="#FFC93C"/></svg>'],
    padroes: ['#8FC8FF', '#0C2A56', `<svg viewBox="0 0 270 200">${[70, 120, 96, 160, 128, 80, 44].map((h, i) => `<rect x="${i * 39}" y="${190 - h}" width="28" height="${h}" rx="9" fill="${i === 6 ? '#0C2A56' : '#fff'}"/>`).join('')}</svg>`],
    cuidar: ['#FF9C80', '#43180A', '<svg viewBox="0 0 270 210"><g transform="rotate(-6 100 110)"><rect x="24" y="14" width="150" height="186" rx="20" fill="#fff"/><path d="M50 58h98M50 86h98M50 114h72" stroke="#FFC4B1" stroke-width="9" stroke-linecap="round"/></g><g transform="rotate(9 196 130)"><rect x="138" y="86" width="124" height="88" rx="18" fill="#43180A"/><path d="M138 122l62 32l62-32" stroke="#FF9C80" stroke-width="7" fill="none"/></g></svg>'],
    trilha: ['#0F3B27', '#fff', `<svg viewBox="0 0 270 210"><path d="M20 190C70 190 40 120 100 120S140 50 200 50" stroke="#1B5438" stroke-width="20" fill="none" stroke-linecap="round"/>${[[20, 190, '#8ED69B'], [78, 124, '#8ED69B'], [150, 88, '#FFC93C'], [206, 48, '#2A6A49']].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="24" fill="${c[2]}"/>`).join('')}</svg>`],
    final: ['#FFC93C', '#2A1540', brotoSVG('avbroto')]
  }[s.id];
  const v = document.getElementById('vtutorial'); v.style.background = A[0]; v.style.color = A[1]; v.style.setProperty('--barra', A[0]); corDaBarra();
  const T = { trilha: 'Tudo no seu ritmo. O app começa enxuto e vai <b>liberando ferramentas aos poucos</b>, conforme você registra ou conforme os dias passam. Quando algo abre, a gente te mostra como funciona.', final: 'Registro, ajuda na crise, respiração e informação <b>nunca custam nada</b>. Pra ver todas as ferramentas de uma vez, ligue <b>Mostrar todas as ferramentas</b> em Configurações.', pausa: 'Na aba <b>Pausa</b> tem respiração, sons e jogos pra acalmar. E o botão <b>Ajuda agora</b> está sempre na tela inicial.', cuidar: 'No <b>Diário</b> você escreve, tira uma carta e guarda recados pro futuro. E em <b>Finanças</b> vê o que gasta e economiza.' };
  el.innerHTML = `<div class="tut-visual">${A[2]}</div><div class="tut-t">${s.id === 'welcome' ? 'Que bom te ver aqui' : s.t}</div><div class="tut-x">${T[s.id] || (s.id === 'welcome' ? 'Em 30 segundos eu te mostro as ferramentas, e o que é <b>grátis pra sempre</b>.' : s.x)}</div>`;
  document.getElementById('tut-prog').innerHTML = TUTORIAL.map((_, i) => `<span class="tut-seg${i <= _tutI ? ' on' : ''}"></span>`).join('');
  document.getElementById('tut-back').style.display = _tutI > 0 ? '' : 'none';
  document.getElementById('tut-next').textContent = _tutI === TUTORIAL.length - 1 ? 'Começar' : 'Próximo';
  document.getElementById('tut-skip').style.display = _tutI === TUTORIAL.length - 1 ? 'none' : '';
};

/* ─── IMAGENS DE COMPARTILHAR ─── */
const _bImg = new Image(); _bImg.src = brotoDataURI();
try { document.fonts.load('400 40px Bagel'); document.fonts.load('800 40px Gabarito'); document.fonts.load('500 40px Figtree'); } catch (e) { }
function telaImg(w, h, bg) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h); return [c, x]; }
function linhas(x, t, px, y, larg, lh) { let l = ''; for (const w of t.split(' ')) { if (l && x.measureText(l + ' ' + w).width > larg) { x.fillText(l, px, y); y += lh; l = w; } else l = l ? l + ' ' + w : w; } x.fillText(l, px, y); return y + lh; }
function icTela(x, n, px, py, s, cor) { x.save(); x.translate(px, py); x.scale(s / 256, s / 256); x.fillStyle = cor; for (const m of (IC[n] || '').matchAll(/ d="([^"]+)"/g)) x.fill(new Path2D(m[1])); x.restore(); }
function broto(x, px, py, w) { try { x.drawImage(_bImg, px, py, w, w * .8627); } catch (e) { } }
cartaCanvas = function (q) {
  const [c, x] = telaImg(1080, 1350, '#C4A1FA'), a = _rcArc || { n: 'A Lua', s: '🌙' };
  icTela(x, EMO_IC[a.s] || 'sparkle', 84, 96, 150, '#2A1540');
  x.fillStyle = '#2A1540'; x.textAlign = 'right'; x.font = '600 40px Figtree'; x.fillText(a.n, 996, 150); x.textAlign = 'left';
  x.font = '800 92px Gabarito'; let y = linhas(x, q, 84, 560, 900, 98);
  if (_rcSub) { x.font = '500 44px Figtree'; x.globalAlpha = .85; linhas(x, _rcSub, 84, y + 10, 880, 62); x.globalAlpha = 1; }
  x.font = '400 54px Bagel'; x.fillText('dichava.app', 84, 1266); broto(x, 822, 1140, 180); return c;
};
indicaCanvas = function () {
  const [c, x] = telaImg(1080, 1350, '#FFC93C');
  x.fillStyle = '#F4A41F'; x.beginPath(); x.moveTo(0, 820); x.bezierCurveTo(260, 660, 420, 800, 600, 830); x.bezierCurveTo(800, 860, 900, 700, 1080, 740); x.lineTo(1080, 1350); x.lineTo(0, 1350); x.fill();
  x.fillStyle = '#2F9B55'; x.beginPath(); x.moveTo(0, 1010); x.bezierCurveTo(260, 880, 460, 980, 660, 950); x.bezierCurveTo(840, 920, 940, 850, 1080, 890); x.lineTo(1080, 1350); x.lineTo(0, 1350); x.fill();
  broto(x, 300, 600, 700); x.fillStyle = '#2F9B55'; x.beginPath(); x.moveTo(0, 1190); x.bezierCurveTo(300, 1120, 700, 1200, 1080, 1110); x.lineTo(1080, 1350); x.lineTo(0, 1350); x.fill();
  x.fillStyle = '#2A1540'; x.font = '800 122px Gabarito'; linhas(x, 'Cuidar de si, sem julgamento.', 84, 230, 920, 122);
  x.fillStyle = '#fff'; x.font = '400 60px Bagel'; x.fillText('dichava.app', 84, 1280); return c;
};
tbDesenharCert = function (cb) {
  const tb = gTb(); if (!tb) { cb(null); return; }
  let f = 0; for (let d = 1; d <= tb.trilha; d++) if (tbDayDone(tb, d)) f++;
  const [c, x] = telaImg(1080, 1920, '#0F3B27');
  x.fillStyle = '#1B5438'; x.beginPath(); x.moveTo(0, 1330); x.bezierCurveTo(300, 1180, 620, 1360, 1080, 1210); x.lineTo(1080, 1920); x.lineTo(0, 1920); x.fill();
  x.fillStyle = '#FFC93C'; x.font = '400 470px Bagel'; x.fillText(String(tb.trilha), 70, 640);
  x.fillStyle = '#fff'; x.font = '800 104px Gabarito'; linhas(x, 'dias de pausa. Eu atravessei.', 84, 800, 900, 108);
  x.fillStyle = '#B9D9C5'; x.font = '500 46px Figtree'; const o = { day: '2-digit', month: 'short', year: 'numeric' };
  x.fillText(new Date(tb.inicio + 'T12:00:00').toLocaleDateString('pt-BR', o) + ' a ' + new Date().toLocaleDateString('pt-BR', o), 84, 1080);
  for (let i = 0; i < 5; i++) icTela(x, 'star', 80 + i * 78, 1130, 66, '#FFC93C');
  x.fillText(f * 3 + ' estrelas no caminho', 490, 1180); broto(x, 440, 1290, 560);
  x.fillStyle = '#fff'; x.font = '400 60px Bagel'; x.fillText('dichava.app', 84, 1820); c.toBlob(cb, 'image/png');
};

/* ─── NAVEGAÇÃO ─── */
const _goPg0 = goPg;
goPg = function (id, btn) {
  _goPg0(id, btn);
  const s = document.getElementById('shell'); s.dataset.pg = id;
  document.querySelectorAll('#bnav .ni').forEach(b => b.classList.toggle('on', b.dataset.p === (id === 'p-prog' ? 'p-agenda' : id)));
  document.querySelectorAll('.seg .ni').forEach(b => b.classList.toggle('on', b.dataset.p === id));
  const sc = document.querySelector('#' + id + ' .sc'); if (sc) sc.scrollTop = 0;
  corDaBarra();
};
/* aba que ainda não abriu fica no lugar, com cadeado, e conta como libera */
const _gates0 = aplicarGatesFuncoes;
aplicarGatesFuncoes = function () {
  _gates0();
  document.querySelectorAll('#bnav .ni').forEach(b => { const f = b.style.display === 'none'; b.classList.toggle('tranc', f); b.style.display = ''; });
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#bnav .ni.tranc'); if (!b) return;
  e.stopPropagation(); e.preventDefault(); const f = FEATURES.find(x => x.pg === b.dataset.p);
  toast(`${b.querySelector('span').textContent} abre com ${f.gate.reg} registros ou ${f.gate.dias} dias de app.`, 3600);
}, true);
/* o lembrete não atropela o passeio de boas-vindas nem a primeira visita */
const _notif0 = notif;
notif = function (i, t, s) { if (document.querySelector('#vtutorial.on,.ov.on') || !ls('dr_tut_' + uid())) return; _notif0(i, t, s); };
const _showV0 = showV;
showV = function (id) { _showV0(id); const v = document.querySelector('.V.on'); document.getElementById('shell').dataset.v = v ? v.id : ''; corDaBarra(); };
function corDaBarra() {
  const m = document.querySelector('meta[name=theme-color]'), v = document.querySelector('.V.on'); if (!m || !v) return;
  const alvo = v.id === 'vapp' ? document.getElementById(document.getElementById('shell').dataset.pg || 'p-home') : v;
  if (alvo) { const c = getComputedStyle(alvo).getPropertyValue('--barra').trim(); if (c) m.content = c; }
}
const _tema0 = applyTheme;
applyTheme = function () { _tema0(); const e = document.documentElement; e.classList.toggle('escuro', document.getElementById('shell').classList.contains('dkm')); corDaBarra(); };

/* setAvatares do motor preenche estes ids; os demais lugares usam a classe */
const _av0 = setAvatares;
setAvatares = function () { _av0(); document.querySelectorAll('.av-meu').forEach(e => { e.innerHTML = brotoColorSVG(gAvatar()); }); const m = document.querySelector('.morador'); if (m) m.innerHTML = brotoVivo(); };

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.snd[data-snd]').forEach(s => { const a = s.querySelector('.capa'); if (a) a.innerHTML = capaSom(s.dataset.snd); });
  const pb = document.getElementById('plns-broto'); if (pb) pb.innerHTML = brotoSVG();
  const mic = document.getElementById('micbtn'); if (mic) mic.innerHTML = ic('microphone');
  limpaArvore(document.body);
  _obsTxt.observe(document.body, { childList: true, subtree: true });
  setInterval(montaCena, 60000);
});

function abrirIcone() { document.getElementById('icone-op').innerHTML = ICONE.html(); openMod('micone'); }
