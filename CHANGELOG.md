# Changelog — Jogo do Mago

Todas as alterações verificadas devem ser registradas aqui por versão. Padrão: vAA.MM.DD; usar sufixo .N para revisões no mesmo dia.

## [v26.12.16.5] — Manual do Jogador

- Adicionado manual interativo em português aos menus inicial e de pausa e à ajuda do HUD.
- Organizadas sete categorias com controles, interface, fases, criaturas, loja, salvamento e dicas.
- Incluídas navegação por teclado, ilustrações dos inimigos e apresentação responsiva.
- Preços e limites da loja são consultados nas regras do jogo.
- Verificados no Chrome a pausa, o retorno aos menus e o layout móvel emulado.

## [v26.12.16.4] — Salvamento completo e Loja 2.0

- Salvamento periódico e por eventos com posição, direção, recursos e entidades da fase.
- Restauração segura, migração de saves v1 e proteção contra gravações de abas desatualizadas.
- Loja responsiva com consumíveis e melhorias permanentes de vitalidade, energia e poder.
- HUD com capacidades variáveis e documentação do formato v2.
- Testes de regras, restauração e homologação automatizada no Chrome.

## [v26.12.16.3] — Expedições e progresso

- Adicionados menu inicial, seleção de fases, pausa, configurações e créditos.
- Implementados checkpoints locais versionados e validados, com confirmação de novo jogo.
- Adicionadas três fases com cenários próprios e portais de progressão.
- Minimapa ajustado para enquadrar o mapa inteiro, atualizar marcadores e limitar o zoom.
- Mago e criaturas preservados nas novas fases. Documentado o formato em `docs/SAVE_FORMAT.md`.
- Verificadas transições com posição de teste no Chrome e executados testes automatizados.

## [v26.12.16.2] — Inimigos em pixel art

- Criadas quatro criaturas originais em RGBA, com quadros de repouso e patrulha.
- A renderização usa a folha local de 128 × 128 com fallback para o sprite legado.
- Preservados tamanho, geração, movimento, dano por contato e remoção por projétil.
- Adicionadas galeria visual, geração reproduzível da arte e verificações automatizadas.
- Verificados no Chrome a galeria, o jogo e o contato com inimigos. Os ciclos do mago continuam disponíveis na galeria.

## [v26.12.16.1] — Correção dos sprites

- Substituído o recorte em grade por limites medidos na folha de 1254 × 1254.
- Mapeadas as poses aos ciclos existentes, com escala proporcional, apoio estável e transparência.
- Mantido o sprite legado como fallback quando a folha não estiver disponível.
- Adicionada galeria de inspeção dos quadros e ciclos em `tests/mage-sprites.html`.
- Inspecionadas poses, ciclos, espelhamento e movimento no Chrome local.

## [v26.12.16] — Em desenvolvimento
### Adicionado
- Branch de desenvolvimento `develop` para preservar a `master`.
- Documentação inicial de roadmap, changelog e checklist.

### Integração da nova folha de sprites
- Carregamento de `img/Folha de Sprites de Magos Pixel Art.png` na primeira fase.
- Mapeamento das poses pelo índice original, preservando os ciclos existentes e fallback para o sprite legado.
- Remoção do fundo preto por transparência em canvas auxiliar.
- Pendente: homologação visual das coordenadas e enquadramento de cada pose no navegador.

### Correção das animações do mago
- Revertido o desenho procedural que ocultava as poses originais na fase 1.
- Restaurado `Mage.draw()` com `this.blit()` e spritesheet original para todas as fases.
- Auditoria estática: ciclos `idle`, `walk`, `jump`, `fall`, `fast_fall`, `wall` e `shoot` permanecem configurados.
- Teste de execução no navegador pendente.

### Mago 2.0
- Tentativa de visual procedural em Pixel Art para o mago na fase 1 (revertida por não preservar todas as poses).
- Pequena variação de caminhada e efeito de conjuração, mantendo física e colisões originais.
- Spritesheet completo e animações refinadas continuam pendentes; teste visual no navegador pendente.

### HUD 2.0
- Estilo responsivo para vida, mana, moedas, ajuda e minimapa em `css/hud.css`.
- Molduras de fantasia, sombras e reposicionamento no celular, mantendo os sprites e eventos originais.
- Pendente: validação visual e funcional em navegador desktop e mobile.

### Bricks
- Blocos sólidos de ID 1 da primeira fase receberam terra, pedras, musgo e cobertura de grama quando expostos.
- Renderização visual determinística, sem alterar IDs, colisões ou blocos especiais.
- Pendente: teste visual e de desempenho no navegador.

### Cenário
- Adicionado fundo de floresta em Pixel Art desenhado por Canvas, com três camadas de relevo e árvores com parallax na fase 1.
- Mapa original, colisões e posições preservados. A fase 2 mantém o fundo legado.
- Renderização ainda precisa de teste visual no navegador.

### Corrigido
- A derrota agora é acionada quando a vida chega a zero (`health <= 0`).

### Verificado
- O evento `keyup` já libera a tecla de pulo; não foi necessário alterar esse trecho.

### Em análise
- Motor HTML5 Canvas, sprites, mapa, minimapa, combate, loja e controles.

### Não realizado
- Correção aplicada ao código, ainda sem validação de execução no navegador.
