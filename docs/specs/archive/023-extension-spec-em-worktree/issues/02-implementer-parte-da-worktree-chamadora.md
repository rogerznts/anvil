# 02: O implementer parte do commit da worktree de onde é chamado

**What to build:** quem implementa uma spec numa worktree da spec pelo Claude
Code recebe o worktree de cada implementer nascido do commit atual dessa worktree,
com a spec e o trabalho já integrado. Chamado do checkout principal, o gancho
faz o que faz hoje.

**Blocked by:** None (can start immediately)

**Status:** resolved
**PR:** https://github.com/rogerznts/anvil/pull/24

- [x] Chamado de dentro de uma worktree da spec, o `create` do gancho de worktree cria o worktree do implementer a partir do commit atual dessa worktree
- [x] Chamado do checkout principal, o worktree do implementer nasce do commit atual do checkout principal, como hoje
- [x] O caminho do worktree do implementer e o `remove` continuam ancorados no checkout principal
- [x] Os dois casos são cobertos por um teste `node --test` que roda o gancho num repositório temporário, com o `workz` substituído por um executável falso no `PATH`

## Comments

- O `create` de `anvil/.claude/skills/anvil-docs/scripts/workz-worktree.sh` passa
  ao `git worktree add` o commit de `git rev-parse HEAD` no diretório atual, em vez
  do `HEAD` do checkout principal. O caminho continua `<pai do principal>/<repo>--worktree-<nome>`
  e o `remove` não mudou. O comentário de cabeçalho e o trecho das diretivas em
  `anvil/.claude/skills/anvil-boot/claude_boot.md` dizem a nova origem.
- Prova: `node --test anvil/.claude/skills/anvil-docs/scripts/workz-worktree.test.cjs`
  — 2 passam. O teste monta um repositório temporário com `## Worktrees` e
  `provisionar: true`, um `workz` falso no `PATH` e uma worktree da spec com um
  commit a mais que o principal. Chamado da worktree da spec, o worktree do
  implementer sai em `project--worktree-impl-023-t01`, ao lado do principal, no
  commit da spec, e o `remove` dele apaga o worktree e o branch. Chamado do
  principal, sai no `HEAD` do principal. Antes da mudança, o primeiro caso falhava
  (o worktree nascia no `HEAD` do principal).
