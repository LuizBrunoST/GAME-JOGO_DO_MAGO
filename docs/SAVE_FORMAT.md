# Salvamento local e Loja 2.0

A chave `jogo-do-mago.progress` de `localStorage` contém o JSON da versão 2.

```json
{
  "version": 2,
  "rev": 12,
  "current": 2,
  "completed": 1,
  "coins": 35,
  "health": 10,
  "mana": 7,
  "upgrades": {"vitality": 1, "energy": 0, "power": 0},
  "world": {
    "level": 2, "x": 112, "y": 480, "mirror": false,
    "coins": [[5, 12]], "enemies": [{"x": 250, "y": 480, "mirror": true, "species": 1}]
  },
  "settings": {"volume": 0, "reduceMotion": false}
}
```

- `current` é a fase atual, e `completed` indica a maior fase concluída em sequência. As fases disponíveis vão de 1 até `min(completed + 1, 4)`.
- `x` e `y` são coordenadas centrais em pixels do mapa. `mirror` guarda a direção. As moedas do mundo usam coordenadas de tiles, e os inimigos usam pixels e espécie. A carteira inclui as moedas já recebidas. Um `world: null` inicia a fase no ponto de entrada.
- O jogo grava a cada 10 segundos durante a partida e ao pausar, abrir a loja, voltar ao menu, ocultar ou fechar a página. Compras são gravadas imediatamente antes de alterar os valores em jogo.
- A fase é reconstruída antes da restauração das entidades. Projéteis e velocidade não são restaurados. A posição é verificada contra os limites e os tiles. Se o local estiver inseguro durante a gravação, usa-se a última posição segura disponível ou a entrada da fase, com o indicador opcional `relocated`. Uma posição inválida na restauração também volta à entrada, com aviso.
- Saves v1 migram carteira, recursos, fase e configurações. Como não contêm posição ou entidades, retomam na entrada da fase. Um snapshot corrompido pode ser descartado mantendo os demais dados válidos. Versões futuras são preservadas até a confirmação de novo jogo.
- `rev` impede que uma aba desatualizada sobrescreva compras de outra. Se o armazenamento falhar ou houver conflito, a compra é recusada e o jogo informa a falha. Novo jogo confirmado substitui o registro e zera melhorias.

## Loja

As regras e preços estão em `js/game-rules.js`. Vida custa 10 moedas por ponto, e mana custa 1. A quantidade escolhida deve caber na capacidade disponível.

Vitalidade e Energia Arcana aumentam a capacidade em 2 por nível e concedem os pontos adicionais na compra. Poder Mágico acrescenta uma unidade de dano por nível. Como os inimigos existentes são derrotados com um acerto, o dano restante permite atingir outros inimigos com o mesmo projétil. Cada melhoria tem três níveis e preços progressivos configurados no módulo.

O progresso e as melhorias são locais ao navegador e à origem. Limpar os dados do site remove o save.
