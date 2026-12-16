# Salvamento local

A chave `jogo-do-mago.progress` de `localStorage` contém JSON com a versão do formato.

```json
{
  "version": 1,
  "current": 2,
  "completed": 1,
  "coins": 12,
  "health": 8,
  "mana": 6,
  "settings": {"volume": 0, "reduceMotion": false}
}
```

- `current` indica a fase de entrada e `completed` a maior fase concluída em sequência.
- As fases acessíveis vão de 1 até `min(completed + 1, 4)`.
- Moedas, vida e mana são registrados na entrada de uma fase e na conclusão. Continuar e reiniciar recriam a fase a partir desse ponto seguro.
- A posição exata, inimigos, projéteis e moedas do mapa não são serializados. Uma nova instância da fase evita duplicação de entidades.
- Configurações são gravadas ao alterá-las. Volume controla os efeitos sintetizados de moeda e disparo, com silêncio em zero.
- Dados inválidos são rejeitados. Um formato futuro é preservado até a confirmação de novo jogo. Falhas de armazenamento deixam a sessão jogável, sem garantia de persistência.
- Novo jogo com dados existentes solicita confirmação antes de substituir o registro.
