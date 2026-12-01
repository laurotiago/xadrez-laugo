# Xadrez Clube

O GitHub Pages publica a raiz do branch `main`. Para testar localmente, rode `python -m http.server 8000` e abra `http://localhost:8000`.

## Arquivos

- `index.html` define a interface e `styles.css` cuida do layout.
- `game.js` reúne as regras do tabuleiro, as partidas locais, a revisão e a Academia.
- `engine.js` integra o Stockfish 19 Lite WASM ao adversário e à análise. O adversário pode recorrer ao motor local.
- `online.js` sincroniza as salas no Firebase.
- `sw.js` mantém os arquivos da interface em cache.

## Multiplayer

O site principal usa `roomsV22` no Realtime Database do projeto `xadrez-553f1`. O repositório de desenvolvimento usa `rooms_dev`. Para habilitar empate por acordo no site principal, compare o bloco `roomsV22` de `database.rules.json` com o bloco vigente no console do Firebase e publique apenas as mudanças desse caminho.

Depois de publicar as regras, teste com dois perfis de navegador. Proponha, recuse e aceite um empate em salas de teste. Confira se a aceitação encerra a partida, libera a revisão e permite a revanche.

## Análise

A avaliação ao vivo é opcional e está disponível nas partidas contra o computador. As partidas online podem ser analisadas depois do encerramento.
