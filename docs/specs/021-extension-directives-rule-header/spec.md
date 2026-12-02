# 021 — O cabeçalho da rule das diretivas tem uma fonte só

**Status:** ready-for-agent

Extensão da [spec 020](../archive/020-extension-dev-link-directives-rule/spec.md).
Resolve a linha A41 de `docs/project/acompanhamento.md`.

## Why

A spec 020 fez o `dev-link.sh` gerar a rule `rules/anvil-directives.md` no HOME
dev, e para isso copiou o frontmatter que o `regra_diretivas` do
`reset-install.sh` usa. Com o cabeçalho em dois scripts, uma mudança feita só num
deles faria o HOME dev carregar a rule de um jeito e a instalação de usuário de
outro, e o `dev-link.sh` passaria a recusar a rule antiga como destino não
gerenciado.

## Trilha de decisões

- **Um arquivo de dados no payload.** O cabeçalho mora em
  `anvil/.claude/skills/anvil-update/scripts/directives-rule-header.txt`, ao lado
  do `reset-install.sh`, que é dono da rule na instalação de usuário. Os dois
  scripts fazem `cat` dele com o `claude_boot.md`.
- **Alternativas descartadas.** O `dev-link.sh` não dá `source` no
  `reset-install.sh`, porque o script executa o reset ao ser carregado. Um modo
  novo no `reset-install.sh` só para imprimir a rule poria uma opção pública no
  payload para servir a uma ferramenta de manutenção do repositório.
- **Muda o payload instalado.** O `reset-install.sh` e o arquivo novo vão para
  `~/.claude/skills/anvil-update/` no próximo `/anvil-update`. A rule instalada
  sai byte a byte igual à de antes.
- **A colisão compara o cabeçalho inteiro.** O `dev-link.sh` reconhece a rule
  dele pelo prefixo do tamanho do arquivo de cabeçalho, em vez das quatro
  primeiras linhas.
