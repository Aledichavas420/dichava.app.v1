# dichava.app, versão nova

Reconstrução visual do app do paciente. O app em produção (`/index.html` na raiz) não foi alterado.

- `index.html`: estrutura das telas
- `css/app.css`: todo o visual (cores e tipografia no topo, modo escuro logo abaixo)
- `css/base.css`: estrutura herdada de telas internas, em camada baixa
- `js/visual.js`: ícones, rostos de humor, cena da tela inicial, capas, tutorial e imagens de compartilhar
- `js/cartas.js`: cartas ilustradas de substância (Vai misturar) e de reflexão (tarô)
- `js/motor.js`: dados, conta, regras e conteúdo. Mesmas chaves `dr_*` e mesmas tabelas do app atual
- `js/dichavaldo.js`: conversa com o Dichavaldo
- `js/icones.js`: Phosphor Icons (MIT)
- `fontes/`: Gabarito, Figtree e Bagel Fat One (OFL)

Para testar sem conta: `/novo/?demo=1`

Os dados ainda guardam emoji (contas antigas dependem disso). Quem transforma em ícone ou rosto na tela é o `visual.js`.
