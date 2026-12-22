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

## Admin (`novo/admin/`)

- `js/motor.js`: dados, conta, 2 etapas e ações, cópia do admin atual (mesmas funções do Supabase)
- `js/telas.js`: desenho das telas. Troca só as funções que desenham; as ações continuam no motor
- `index.html`: estrutura e formulários em gaveta (os campos mantêm os ids que o motor lê)
- Menu: Hoje, Pessoas, Rede, Publicar, Acompanhar
- As mensagens prontas não citam mais o lançamento de agosto. A receita do mês não conta quem está em teste
- Não existe modo demonstração aqui de propósito: o admin só abre com login e 2 etapas

## Landing (`novo/landing/`)

- `index.html`, `css/landing.css`, `js/landing.js` (mistura, carta, modo discreto, instalação)
- `profissionais.html`, `css/profissionais.css`, `js/profissionais.js` (um dia no painel, ensaio do perfil, planos e dúvidas)
- `js/base.js`: menu e Dichavaldo, usado pelas duas páginas
- `js/rede.js`: lista de e-mails e contagem de visita, mesmas chamadas da landing atual
- `js/dados.js`: cópia da tabela "Vai misturar?" e das cartas do app. Se mudar no app, gerar de novo
- `telas/`: capturas do app novo em modo demonstração
- As outras páginas (rede, termos, privacidade, segurança, assinatura, base científica, imprensa) ainda são as atuais, por isso os links vão para `/landing/...`

Ao trocar as pastas atuais por estas, conferir os caminhos `../js`, `../img` e `../fontes`.

## Abertura e ícones

- `js/abertura.js` e `css/abertura.css`: tela de abertura dos três (app, painel, área do paciente). São três versões (A, B e C) que se revezam a cada vez que abre. Para fixar uma: `?abertura=A`, `B` ou `C` na URL
- `js/icone.js`: escolha do ícone da tela inicial, em Configurações. Padrão: o d com a folha (`2`). Outras: o Dichavaldo (`1`) e o Dichavaldo de perto (`3`). Fica guardado em `dichava_icone_app`, `dichava_icone_painel` e `dichava_icone_paciente`
- `icones/` e `manifest-1/2/3.webmanifest`: um conjunto para cada escolha
- Modo discreto: nome "Diário", abertura e ícone neutros (`manifest-discreto.webmanifest`)
- O celular só troca o ícone de quem já instalou se a pessoa adicionar de novo à tela inicial
