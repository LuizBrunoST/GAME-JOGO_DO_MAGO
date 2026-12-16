# Jogo do Mago 🧙‍♂️

Jogo de plataforma e aventura em pixel art, desenvolvido em HTML, CSS e JavaScript, parte dos projetos **TheTapejara**.

## Recursos

- Quatro fases: **Ruínas do Mago**, **Bosque das Brasas**, **Cavernas do Eclipse** e **Fortaleza dos Prismas**.
- Combate com criaturas em pixel art, moedas e minimapa.
- Menu inicial, pausa, seleção de fases, configurações e manual interativo.
- Loja de vida, mana e melhorias do mago.
- Salvamento local para continuar a aventura.

## Como executar

Clone ou baixe este repositório e sirva a pasta do projeto em um servidor HTTP local. Por exemplo, com Python 3:

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000` no navegador.

## Controles

- **← / →:** movimentar.
- **↑:** pular.
- **Espaço:** atacar.
- **Esc** ou **P:** pausar.

Em dispositivos com tela sensível ao toque, utilize os controles exibidos no jogo. Consulte a opção **Manual** no menu para mais instruções.

## Progresso e dados

O jogo salva o progresso no armazenamento local do navegador (`localStorage`). Os dados são locais ao navegador e à origem utilizada; limpar os dados do site pode apagar o progresso. Consulte [o formato de salvamento](docs/SAVE_FORMAT.md).

## Desenvolvimento e testes

Os testes e páginas auxiliares de verificação estão na pasta [`tests/`](tests/). Os detalhes das mudanças estão em [`CHANGELOG.md`](CHANGELOG.md).

## Licença

Distribuído sob a [licença MIT](LICENSE). Copyright © 2021–2026 TheTapejara.
