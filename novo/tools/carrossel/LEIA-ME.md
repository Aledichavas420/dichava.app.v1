# Carrosséis

- `rua/`: carrossel contínuo do carnaval (Kit do bloco). Uma rua de papel em 3D, 8 fatias de 1080 x 1350 que se encaixam. O dia anda da manhã para a noite.
  - `mundo.js` é o cenário, `letreiros.js` são os oito textos, `gente.js` é a multidão, `fim.js` é luz e câmera.
  - Precisa de `three.module.min.js` (0.170) na pasta e de um atalho `novo` para a pasta do app. `junta.sh` monta o `rua.js` e `pano.sh 0.5 8` faz uma prova.
- `car-dados.js` e `car.html`: primeira versão, um objeto e um cartão por slide. O layout foi recusado; os textos servem de base.
- `papel.js`: objetos de papel com fundo transparente.

Fontes Sansita Swashed e Caveat Brush: licença SIL Open Font 1.1.
