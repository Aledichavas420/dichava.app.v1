# Objetos de papel 3D da página dos parceiros

Trio elétrico (seis cores), sombrinha e casa, com fundo transparente.

1. Copie estes arquivos para a mesma pasta do cenário dos carrosséis (precisa de `serv.js`, `three.module.min.js`, `f/` e `novo/`).
2. `node rodo.js trio '#E23A78' 1700 1360 36 trio-0.png` (cores, na ordem das alas: E23A78 E0A020 12A5A0 EE5A2A 2B69C4 7B4BD0), `node rodo.js sombrinha x 1100 1100 40 sombrinha.png`, `node rodo.js casa x 1000 1100 40 casa.png`.
3. `python pos.py pasta-da-pagina` recorta, suaviza a sombra nas bordas e salva em webp. Ele também mostra os quatro cantos do painel do trio, usados na página (constante `CT`) para encaixar o logo.

`obj.js` é a junção de `cab.js`, dos ajudantes de `mundo.js` e de `obj-cena.js`. Para mudar os objetos, edite `obj-cena.js`.
