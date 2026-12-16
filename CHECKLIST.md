# Checklist — Jogo do Mago 2.0

## Organização
- [x] Criar branch develop.
- [x] Criar ROADMAP.md, CHANGELOG.md e CHECKLIST.md.
- [ ] Atualizar README com instalação, controles e versão.

## HUD 2.0
- [x] Adicionar estilo visual responsivo e integrar ao HTML.
- [ ] Verificar legibilidade e sobreposição no desktop.
- [ ] Verificar legibilidade e sobreposição no celular.
- [ ] Testar cliques em loja, ajuda e minimapa.

## Auditoria v26.12.16
- [ ] Verificar inicialização e carregamento de imagens.
- [ ] Verificar loop de animação e pausa.
- [ ] Verificar movimento, teclado e joystick.
- [ ] Verificar colisões com paredes, moedas, projéteis e inimigos.
- [ ] Verificar transição de fases e fim de jogo (condição health < 0).
- [ ] Testar no navegador desktop.
- [ ] Testar em navegador mobile.
- [ ] Registrar problemas e evidências dos testes.

## Regras de entrega
- Não marcar teste sem executá-lo.
- Preservar a master até homologação.
- Registrar mudanças em CHANGELOG.md e atualizar a versão a cada entrega.


## Sprites do mago v26.12.16.1
- [x] Inspecionar a folha e medir os limites das poses.
- [x] Preservar os ciclos e o fallback legado.
- [x] Conferir quadros individuais, ciclos e espelhamento na galeria do Chrome.
- [x] Testar caminhada, salto e ataque no jogo no Chrome.
- [ ] Homologar uma partida completa, incluindo parede, queda rápida e transição de fase.


## Inimigos v26.12.16.2
- [x] Auditar geração, movimento, colisões, dano e remoção.
- [x] Criar folha RGBA original com quatro criaturas.
- [x] Inspecionar quadros e patrulha no Chrome.
- [x] Verificar patrulha e contato no jogo no Chrome.
- [x] Executar testes automatizados de renderização, espelhamento, fallback, contato e derrota por projétil.
- [x] Conferir a galeria do mago no Chrome.
- [ ] Homologar partida completa e transições de fase.


## Expedições v26.12.16.3
- [x] Auditar minimapa e formato das fases.
- [x] Implementar menu, pausa, configurações e seleção.
- [x] Criar três fases com entradas, portais e inimigos.
- [x] Validar persistência, dados inválidos e desbloqueios em testes automatizados.
- [x] Conferir menu, confirmação, recarga e continuação no Chrome.
- [x] Conferir as três transições com posicionamento de teste e minimapa aberto.
- [x] Conferir derrota no navegador e testes automatizados de combate e sprites.
- [ ] Homologar uma partida completa sem posicionamento de teste.
- [ ] Homologar controles e minimapa em dispositivo móvel real.

## Salvamento completo e Loja 2.0 v26.12.16.4
- [x] Auditar persistência, loja e estado do motor.
- [x] Implementar saves v2, migração v1, validação e recuperação de posição.
- [x] Implementar compras persistentes, limites, preços e proteção contra cliques rápidos.
- [x] Adaptar HUD para capacidades variáveis.
- [x] Testar regras, progressão e reconstrução das entidades automaticamente.
- [x] Testar no Chrome compras, movimento, coleta, combate, recarga e minimapa com dados de teste.
- [x] Testar no Chrome derrota, reinício, quatro transições de conclusão e recuperação de saves.
- [ ] Homologar uma partida completa sem posicionamento de teste.
- [ ] Homologar controles e loja em dispositivo móvel real.

## Manual do Jogador v26.12.16.5
- [x] Auditar controles, HUD, fases, inimigos, loja e salvamento.
- [x] Integrar as sete categorias aos menus e à ajuda do HUD.
- [x] Implementar navegação por teclado, rolagem e layout responsivo.
- [x] Testar conteúdo e preços com testes automatizados.
- [x] Verificar no Chrome navegação, retorno e pausa da partida.
- [x] Inspecionar o layout em viewport móvel emulado.
- [ ] Homologar toque e legibilidade em dispositivo móvel real.
