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

## Painel da clínica (`novo/clinica/`)

- `index.html`, `css/base.css` (estrutura herdada), `css/app.css` (visual)
- `js/motor.js`: dados, conta, regras e conteúdo, com as mesmas chaves e tabelas do painel atual
- `js/telas.js`: desenho das telas (visão geral, agenda em calendário, pacientes, prontuários, caixa, documentos)
- `js/visual.js`: ícones e ilustrações
- Ver sem conta: `/novo/clinica/?demo=1`

## Área do paciente (`novo/portal/`)

- `js/motor.js`: login, chamadas `portal_*` e regras, iguais às do portal atual
- `js/telas.js`: desenho das telas; `js/demo.js`: dados fictícios
- Ver sem código: `/novo/portal/?demo=1`

Ao trocar as pastas atuais por estas, conferir os caminhos `../js`, `../img` e `../fontes`.

## Abertura e ícones

- `js/abertura.js` e `css/abertura.css`: tela de abertura dos três (app, painel, área do paciente), com cor, objeto e frases de cada um
- Trocar a versão: `?abertura=A`, `B` (padrão) ou `C` na URL, ou o `'B'` no trecho de abertura de cada `index.html`
- `icones/`: ícone da tela inicial de cada um
