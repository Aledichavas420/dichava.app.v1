# Carrosséis

- `rua/`: carrossel contínuo do carnaval (Kit do bloco). Uma rua de papel em 3D, 8 fatias de 1080 x 1350 que se encaixam. O dia anda da manhã para a noite.
  - `mundo.js` é o cenário, `letreiros.js` são os oito textos, `gente.js` é a multidão, `fim.js` é luz e câmera.
  - Precisa de `three.module.min.js` (0.170) na pasta e de um atalho `novo` para a pasta do app. `junta.sh` monta o `rua.js` e `pano.sh 0.5 8` faz uma prova.
  - Quatro versões, pela variável `V`: `mix` (Vai misturar?, um carro alegórico por mistura), `kit` (Kit do bloco), `amigo` (Seu amigo passou mal, toda à noite) e `desfile` (Quem vem no bloco, um trio por ala).
  - O último slide é o trio elétrico dos parceiros. Os logos entram pela variável `P`: `P='[{"logo":"acaflor.png"},{"nome":"Coletivo X"},{}]'`. Item vazio vira "seu logo aqui"; lista vazia vira o convite. Só o slide 9 precisa ser refeito (`68`).
  - `lugares.js`: a campanha "vou ali e volto bem". Quatro lugares novos: `calor` (praia), `prev` (chuva que abre em arco-íris), `quim` (terraço à noite) e `nao` (salão de baile). Também tem as capas dos sete temas e os oito stories com enquete (`ENQ=1`, telas 12 e 28).
  - **O que é igual em tudo:** o layout da capa (vou ali / verbo / e volto bem / faixa do tema), as letras, as pessoas e o trio no fim. **O que muda:** o lugar, o objeto que segura o texto e as cores do fundo.
  - **Padrão do desenho:** papel recortado, cor chapada com uma dobra mais escura, sem contorno, sem rosto, luz da esquerda. Cores: as seis das alas, creme, roxo escuro e o verde do Dichavaldo.
  - `tudo.sh` faz as telas altas (1200 x 1920) em `alto/`. `exporta.py` recorta carrossel, stories e imagens da página (ajuste os caminhos no alto do arquivo). `video.py tema` faz o vídeo de 1080 x 1920 (precisa de opencv e das músicas de `../../reel/marchinha.py`; a versão calma usa os canais `3,4,2,8,9`).
  - **Vídeos do boneco gigante** (substituem os vídeos de `video.py`, que só passeavam pelos carrosséis). Um boneco de Olinda com o peito aberto: surdo é o coração, sanfonas são os pulmões, luzes do chapéu são a cabeça. Sete roteiros: `figado`, `bala`, `brigadeiro`, `lolo`, `doce`, `acelera` e `dicas`.
    - `roteiros.json` tem os textos, a câmera, a hora do dia, o ritmo do coração (`vel`), a respiração (`resp`) e os efeitos. `boneco.js` é o boneco, `temas.js` é o que muda em cada vídeo.
    - `som.py tema` faz a trilha: a marchinha de `../../reel/marchinha.py` acelera, abafa, balança ou para junto com o coração (precisa de scipy, mido e fluidsynth).
    - Como fazer: `python3 junta-bon.py`, `node prova-b.js figado .5 pasta 3 10 20` para ver quadros soltos, `python3 som.py figado` e `bash tudo-bon.sh figado` para o vídeo final (1080 x 1920, 30 quadros por segundo). Precisa de `papel.js` em `../pop/`, dos logos e do `three.module.min.js` na pasta.
    - O cartão final tem três espaços de logo. Revisar os textos com profissional de saúde antes de postar.
  - `feriado.js`: os quatro lembretes do feriado ("Vou ali beber água e já volto", um lugar e uma hora do dia para cada) e a quarta de cinzas ("Como você tá?", post e stories). Entram pela variável `LEM` (`agua`, `comida`, `turma`, `descanso`, `cinzas`, `cinzasp`); `feriado.sh` faz as seis telas altas em `fer/`. O post de `cinzasp` é o recorte de 1080 x 1350 a partir de y = 470.
  - `final.sh` renderiza as três em tamanho final (uns 8 minutos).
- `bloco/`: logo e identidade do bloco Unidos do Dichava. `logo.py` gera os vetores (precisa de fonttools e brotli).
- `car-dados.js` e `car.html`: primeira versão, um objeto e um cartão por slide. O layout foi recusado; os textos servem de base.
- `papel.js`: objetos de papel com fundo transparente.

Fontes Sansita Swashed e Caveat Brush: licença SIL Open Font 1.1.

## Vídeos dos carnavais do Brasil

Cinco vídeos sem boneco, todos no Brasil e sem o nome do lugar na tela: `ouvido` (trio elétrico em Salvador), `mar` (barco na baía, casario no jeito de Paraty), `mascara` (papangus de Bezerros), `lente` (Sapucaí) e `nota` (Recife e Ouro Preto).

- `rua/mundos.js`: cenários e animação de cada lugar. O céu, os letreiros, os efeitos e o cartão final vêm de `boneco.js`.
- `rua/roteiros2.json`: textos, tempos, efeitos e sons.
- `rua/musicas.py`: músicas originais (samba, guitarra baiana, ciranda, marchinha e frevo).
- Prova: `python3 junta-mundos.py && node prova-m.js lente .5 pasta 2 7 12`.
- Final: `python3 som2.py lente && bash tudo-m.sh lente`.

## Peças do lançamento (11 a 15 de janeiro)

Mesma rua de papel, com telas reais do app e do painel em `rua/lan/` (nomes e valores são dados de exemplo).

- `rua/lancamento.js`: `V=app` é o carrossel "O app mudou", `V=pro` é "O seu dia inteiro numa tela" (um relógio por slide, das 7h às 20h) e `V=rua LEM=vesp ALT=1` é o story "Amanhã tem novidade".
- Final: `bash junta.sh && bash lancamento.sh`, depois `python3 corta-lancamento.py` recorta em 1080 x 1350 e 1080 x 1920.
- `rua/mesa.js`: o vídeo "O painel novo". A papelada espalhada entra no notebook e o dia passa na janela. São 34 segundos.
- Prova: `python3 junta-mesa.py && node prova-v.js x .5 pasta 2 7 12`. Final: `python3 trilha-mesa.py && bash painel.sh`. A trilha é composição própria.
- `rua/captura-telas.js` é o que tirou as telas, com o app em modo demonstração.

## Anúncio de abertura: "Vou ali e volto bem" (18 de janeiro)

Uma caminhada só, sem cortes: sai de casa, acha a turma no portal, atravessa o bloco, o app vira carro alegórico e a pessoa volta para casa ao amanhecer. Não cita substância, porque é a peça que vai ser impulsionada. Substitui o vídeo antigo de `../reel/sermao*`.

- `rua/vouali.js` é a cena (casa, caminhos, câmera, telas do app, cartão final). Textos, hora do dia e sons ficam em `roteiros2.json`, tema `vouali`. A música é a última de `musicas.py`.
- Prova: `python3 junta-mundos.py && node prova-m.js vouali .5 pasta 2 7 12`. Final: `python3 som2.py vouali && bash tudo-m.sh vouali`.

## Passou mal: o que escrever

- Regra da campanha: "Procure um posto médico".
- Pessoa que não acorda, desmaia, convulsiona ou respira devagar: "Chame o posto médico mais perto" e, em letra menor, "Sem posto por perto? 192".
- `car-dados.js` é a versão recusada e ainda tem os textos antigos. Não copie o 192 de lá.

## Foto de perfil de ano novo

`perfil.js` é a cena (Dichavaldo de camisa branca, tiara 2027, fogos de papel). Depois do `junta.sh`: `python3 junta-perfil.py && node prova-p.js 1620 32 saida.png`. Para outro ano, troque os algarismos em `T4`. Pronta em `rua/perfil-e/`.

## Portal do topo da página de parceiros

`topo.js` é a cena (portal com o logo, a faixa e o bloco passando), na mesma rua do desfile. `python3 junta-topo.py`, depois uma fatia por processo: `node prova-topo.js 1 36 tg 36`, `44` e `52`. `python3 cola-topo.py tg portal.png` junta as três para o computador; no celular vai só a fatia do meio.

## Imagens dos objetivos na página de parceiros

`landing/parceiros/img/objetivo-1.webp` a `-3.webp` são quadros da cena `vouali` sem texto (2.1, 7.6 e 28.3 s), cortados em 1080x1010. Para tirar o texto, esvazie a lista `TX` no começo de `window.quadro` em uma cópia do `mun.js`.
