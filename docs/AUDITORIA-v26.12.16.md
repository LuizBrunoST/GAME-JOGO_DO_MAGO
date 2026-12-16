# Auditoria técnica inicial — v26.12.16

Fonte: `index.html`, `css/estilo.css` e `js/ScriptJavaScript.js` da branch develop. Inspeção estática, sem execução no navegador.

## Identidade real do jogo
O código implementa um jogo de plataforma lateral: gravidade, salto, pulo duplo, salto na parede, movimentação horizontal, projéteis e câmera/mapa. O planejamento da campanha deve respeitar essa perspectiva. A proposta anterior de aventura top-down foi descartada.

## Achados verificáveis
1. **Teclado:** o keydown ativa `up_key_down`, mas o keyup não o desativa (linhas 2251–2263). Pode manter o comando de pulo pressionado logicamente.
2. **Canvas:** `clear()` usa `c.width = c.width` a cada frame (linhas 123–125), redefinindo o estado do contexto e o bitmap. Substituição candidata: `ctx.clearRect(0,0,c.width,c.height)` com limpeza adequada do cenário.
3. **Carregamento de imagem:** `Sprite()` cria `Image` e define `src` sem evento explícito de carregamento (linhas 695–700); verificar a renderização no primeiro frame.
4. **Pausa:** `pause()` apenas altera a flag `paused` (linhas 1899–1905), enquanto o loop continua chamando `update()` e `draw()` (linhas 114–120). Verificar quais entidades continuam atualizando.
5. **Derrota:** `update_stats()` reinicia somente com `health < 0`; avaliar regra desejada para `health === 0`.
6. **Animações:** `Sprite.set_cycle()` instancia um novo `Interval` ao trocar o ciclo; inspecionar custo e ciclo de vida dos intervalos.
7. **Controles e tela:** uso de `keyCode` legado e resize adiado em 500 ms; revisar comportamento em dispositivos móveis.

## Plano de correção incremental
- [ ] Reproduzir o jogo no navegador, registrar console e screenshots.
- [ ] Corrigir liberação da tecla de pulo e testar pulo simples/duplo/parede.
- [ ] Trocar limpeza do canvas e comparar renderização/desempenho.
- [ ] Introduzir preload explícito de sprites e tratamento de falha.
- [ ] Revisar pausa de física, inimigos, tiros e animações.
- [ ] Validar regra de morte com vida zerada.
- [ ] Revisar intervalos de animação e transição de níveis.

## Critérios de aceite
Jogo inicializa sem erro, controles não ficam presos, animações aparecem, colisões funcionam, pausa é consistente e transições não perdem estado. Todos os itens exigem teste real antes de serem marcados concluídos.
