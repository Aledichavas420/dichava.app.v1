# dichava.app, versão nova

Reconstrução visual do app do paciente. O app em produção (`/index.html` na raiz) não foi alterado.

- `index.html`: estrutura das telas
- `css/app.css`: todo o visual (cores e tipografia no topo, modo escuro logo abaixo)
- `css/base.css`: estrutura herdada de telas internas, em camada baixa
- `js/visual.js`: ícones, rostos de humor, cena da tela inicial, capas, tutorial e imagens de compartilhar
- `js/cartas.js`: cartas ilustradas de substância (Vai misturar) e de reflexão (tarô)
- `js/motor.js`: dados, conta, regras e conteúdo. Mesmas chaves `dr_*` e mesmas tabelas do app atual
- `js/dichavaldo.js`: conversa com o Dichavaldo. O x da bolinha guarda `dr_pz_off` no aparelho; volta em Configurações, "Botão do Dichavaldo"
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

## Blog (`blog/`)

- `index.html` é a lista (busca, temas, quem escreve, avisos) e também abre um texto por `?p=slug`, como o atual. Lê as mesmas tabelas: `blog_posts`, `blog_banners`, `profissionais_pub`.
- `js/capas.js` tem uma cena desenhada por tema. Vira cartaz do tema e capa de quem não tem foto (ou se a foto falhar).
- `js/modelo.js` é o desenho das páginas. O navegador e o gerador usam o mesmo arquivo, então não há dois visuais pra manter.
- `tools/gen-blog.mjs` cria `blog/p/<slug>/`, escreve a lista dentro do `index.html` e atualiza o `sitemap.xml`. Pra testar sem banco: `node tools/gen-blog.mjs --dados textos.json --saida pasta/`.
- Endereços novos: `?tema=rd`, `?autor=Nome`, `?q=palavra`.
- Mudou em relação ao atual: os sete textos de exemplo saíram (se o banco falhar, aparece "Tentar de novo", não texto inventado); o carrossel de avisos não roda sozinho; as páginas prontas passam a contar visita; a newsletter do rodapé marca origem `blog`.

Ao lançar: o fluxo `.github/workflows/blog-static.yml` precisa incluir `blog/index.html` no `git add`, porque agora a lista também é gerada.

## Jogos da Pausa (`js/jogos.js`, `js/jogos-novos.js`)

- A estante fica logo abaixo da respiração, em três abas: Acalmar, Pensar e Agitar.
- `jogos.js` é a base (palco, toque, desenho, fim de jogo) e refaz os cinco que já existiam: Flappy Marola, bolhas, blocos, ping-pong e memória. Mesmos recordes de antes.
- `jogos-novos.js` traz os novos: Jardim de areia, Caixinha de música, Colorir, Cada tinta no seu pote e Pedra sobre pedra. O que a pessoa cria fica em `dr_jg_*` e entra na cópia da conta, menos o jardim de areia, que é uma imagem grande e fica só no aparelho.
- Pra criar outro: `JG.novo('id', { nome, conta, inicia() { JG.roda({ passo, desenha, baixo, move, solta }) } })` e um botão com `abrirJogo('id')`.
- Consertos em relação ao app atual: a velocidade não muda mais com a tela do celular (em telas de 120 Hz os jogos corriam em dobro) e a dica não some depois de jogar o Flappy.

### Ranking (`js/ranking.js`, `sql/jogos-ranking-setup.sql`)

- Vale para Pedras, Flappy, Bolhas, Ping-pong, Blocos e Tintas. Os jogos de acalmar não têm placar, de propósito, e a memória fica de fora.
- No primeiro resultado o app pergunta. "Agora não" vale pra sempre; só volta se a pessoa abrir o ranking e tocar em Participar.
- O apelido é sorteado (figura + jeito + número). Não existe campo de texto, então não há o que moderar. O banco guarda só três números, e nenhuma função devolve id, nome ou e-mail.
- Duas listas: da semana (vira na segunda, horário de Brasília) e de sempre. Sair do ranking ou excluir a conta apaga os resultados.
- Sem internet, o melhor resultado espera e sobe junto do próximo.
- Limite conhecido: a pontuação é feita no aparelho. Há um teto por jogo contra números absurdos, mas alguém com conhecimento técnico consegue forjar. Por isso, não dar prêmio com base nele.

Antes de lançar: rodar `sql/jogos-ranking-setup.sql` no Supabase e citar o ranking na Política de Privacidade.

## Gente do outro lado (`js/junto.js`, `sql/rede-junto-setup.sql`)

Ninguém escreve nada, então não há moderação. As telas só recebem contagens.

- **Respirar junto:** quem está respirando vira uma luz em volta do círculo. O exercício continua 4-7-8 e começa na hora; com mais gente, a saída do ar varia até 2 segundos por volta, até todos ficarem no mesmo compasso. Sozinho, mostra quantas pessoas respiraram ali na semana.
- **Mandar força:** depois de registrar uma fissura, o app pergunta "Quer receber força?". Dois "agora não" seguidos e ele para de perguntar; na Pausa há um atalho pra pedir quando quiser. Quem pediu vira um cartão "Tem gente segurando firme agora" na tela inicial dos outros. Um toque manda uma luz, sempre pra quem recebeu menos.
- O pedido guarda só a conta e a hora, e some em 24 horas. Não guarda substância nem motivo.
- Sem o SQL, sem internet ou sem conta, as telas funcionam como antes. Na demonstração os números são de exemplo e a tela diz isso.

Antes de lançar: rodar `sql/rede-junto-setup.sql` e citar os dois recursos na Política de Privacidade.

## A rede (`js/rede.js`, `js/brasil.js`, `sql/rede-viva-setup.sql`)

Quatro coisas coletivas, todas sem texto digitado:

- **O que ajudou:** uma linha embaixo do humor do dia, na tela inicial, e na tela A rede. Mostra porcentagem dos últimos 30 dias, só a partir de 5 pessoas.
- **Floresta (`js/campo.js`):** o campo começa vazio na segunda. Cada pessoa que se cuida na semana planta uma árvore; a dela, amarela, cresce a cada cuidado (humor, registro, fissura segurada, pausa, diário; cada um vale uma vez por dia). Ao abrir, a semana passa em poucos segundos, de segunda até hoje. O banco guarda só a quantidade de cuidados, nunca quais. Desenha até 260 árvores; o número na tela é sempre o real.
- **Mapa de luzes:** dentro de A rede. A pessoa escolhe o estado; o app não lê localização. A tela recebe a força da luz em 3 níveis, nunca o número. O mapa é CC BY 4.0 e pede o crédito que está na tela.
- **Dupla de pausa:** dentro da Pausa de Tolerância, com quem começou até 3 dias antes ou depois. Seis sinais prontos. "Hoje tá difícil" abre atalhos de apoio pra quem mandou e destaca "Força" pra quem recebeu. O apelido é sorteado de novo a cada dupla e não é o do ranking.

### Ordem de liberação (registros ou dias de uso, o que vier antes)

| Quando | O que abre |
|---|---|
| Cadastro | Humor, registros, Ajuda agora, Respirar junto (pela crise) e receber força depois de uma fissura |
| 1 registro ou 1 dia | O que ajudou |
| 2 ou 2 | Mandar força |
| 3 ou 3 | Progresso |
| 4 ou 4 | A rede, com a Floresta |
| 6 ou 5 | Diário |
| 9 ou 9 | Mapa de luzes |
| 10 ou 7 | Pausa, com jogos e ranking |
| 16 ou 14 | Pausa de Tolerância, com a Dupla |

Nada de apoio imediato fica trancado. Quem já usa o app recebe de uma vez tudo a que tem direito, só com o selo "Novo".

Antes de lançar: rodar `sql/rede-viva-setup.sql` depois de `sql/rede-junto-setup.sql`.

## Apagar dados e excluir conta (`js/motor.js`, `sql/conta-apagar-setup.sql`)

- **Apagar meus dados:** além do backup, apaga a participação nos recursos coletivos, no ranking, no termômetro, na pausa coletiva e no Passa adiante. A conta continua.
- **Excluir minha conta:** apaga também o login. Não guarda e-mail nem motivo. Conta de profissional ou de equipe de clínica é recusada, porque nela há dados de pacientes: a exclusão é pelo painel.
- Se o banco falhar, a tela avisa e nada é apagado do aparelho.
- Recurso novo que guardar algo por pessoa precisa entrar na lista de `rede_apagar_meus_dados()`.

A Política de Privacidade do app (`js/motor.js`, item 4 "Recursos coletivos" e item 9) já descreve isso. No lançamento, levar o mesmo texto para `landing/privacidade.html` e conferir a data.

Antes de lançar: rodar `sql/conta-apagar-setup.sql` por último, depois dos outros três. Sem ele, os dois botões avisam que não conseguiram.

## Política nova e aceite (`js/motor.js`, `TERMO_V`)

- Quem já usava o app vê uma vez o aviso "Nossa política de privacidade mudou" (`mtermov`). Conta nova já aceita o texto atual no cadastro e não vê.
- "Agora não" mantém o app funcionando com os recursos coletivos desligados: `redePode()` barra os envios automáticos e, quando a pessoa toca em um deles, mostra o aviso.
- Em Configurações, Termo de consentimento, dá para sair (apaga o que estava guardado) ou voltar.
- O aceite fica em `dr_termov_*` e a recusa em `dr_termox_*`, junto do backup da conta.
- Mudou algo importante na política? Troque `TERMO_V` e a lista do aviso. Recurso novo que grave algo por pessoa entra em `REDE_AUTO` ou `REDE_TOQUE`.

## Página do anúncio (`comece/`)
Entrada para quem clica no anúncio do vídeo "Sem sermão". Uma página só, sem menu: a pergunta "Como você tá?" (a cena se aquece ao responder, nada é salvo), três recursos, uma respiração de dez segundos, quem criou, dúvidas e o botão de criar conta.
- O botão leva a `https://dichava.app/` e repassa o que vier no link do anúncio (`?utm_source=...`, `?ref=...`).
- Tem `noindex`: é para anúncio, não para busca. Não cita planta nem pausa de tolerância, por causa da revisão da Meta.
- "É de graça, sem cartão" vale enquanto `isPremium` estiver liberado para todos no app. Se voltar a cobrar, mudar o texto aqui.
- Não tem pixel nem outra medição instalada.

## Vídeos de papel (`tools/reel/`)
Fontes dos reels (Viajar com óleo, com a acaflor: `mala-meio.js` montado por `monta-mala.py`, e `trilha-mala.js`, que soma efeitos à narração original; Natal: `cena.js` e `trilha.js`; Carnaval: `monta-carnaval.py` transforma `cena.js` em `carnaval.js` (tambor, sombrinha de frevo, máscaras, confete), com marchinha original em `marchinha.py` (tocada pelo fluidsynth com a FluidR3_GM, licença MIT), efeitos em `fx-carnaval.js` e mistura em `mix-c.sh`; Lembrete com a acaflor, com o recorte de quem fala: pasta `lembrete/`, sem a gravação nem os quadros; Sem sermão: `sermao-meio.js` montado por `monta-sermao.py`, e `trilha-sermao.js`) e das imagens da página do anúncio (`still-roda.js`). Precisa de `three.module.min.js` 0.170, Playwright, ffmpeg e de um atalho `novo` para a pasta `novo/` ao lado dos arquivos. Os vídeos prontos não ficam no repositório.
