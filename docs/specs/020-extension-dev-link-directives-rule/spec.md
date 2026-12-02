# 020 — O `dev-link.sh` gera a rule das diretivas no HOME dev

**Status:** ready-for-agent

Extensão da [spec 019](../archive/019-feature-card-do-iron-nas-skills/spec.md),
que achou a lacuna na prova do ticket 06. Resolve a linha A40 de
`docs/project/acompanhamento.md`.

## Why

O `reset-install.sh` gera a rule `rules/anvil-directives.md` na camada omp, com
o frontmatter `alwaysApply: true` e o texto do `claude_boot.md`. O `dev-link.sh`,
que prepara o HOME dev de cada checkout, não gerava essa rule. Com isso, uma
sessão `dev-run.sh -- omp` rodava sem as diretivas do anvil, e uma prova que
dependesse delas media o payload sem a diretiva. A prova da spec 019 só funcionou
porque o script dela gerou a rule à mão.

## Trilha de decisões

- **Arquivo gerado, não link.** A rule precisa do frontmatter do omp na frente do
  texto do `claude_boot.md`, então não pode ser um symlink para ele, como o resto
  do HOME dev.
- **Fica em dia sem passo novo.** O `dev-run.sh` roda `dev-link.sh --all` a cada
  launch, e o `dev-link.sh` regrava a rule só quando o conteúdo difere. Uma edição
  no `claude_boot.md` chega à próxima sessão dev.
- **Mesmo texto do `reset-install.sh`.** O cabeçalho repete o do `regra_diretivas`
  dele. A verificação conferiu, byte a byte, a rule gerada contra a saída do
  `regra_diretivas` do `reset-install.sh`.
- **Colisão recusada.** Um arquivo no caminho da rule que não começa com esse
  cabeçalho, ou um symlink, é tratado como destino não gerenciado: o script sai 2
  antes de qualquer escrita, como já faz com os links.
- **`--dry-run`** lista `geraria <rule> <- <claude_boot.md>` quando a rule falta ou
  está velha, e não escreve nada.
