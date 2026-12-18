# 02: O implementer parte do commit da worktree de onde é chamado

**What to build:** quem implementa uma spec numa worktree da spec pelo Claude
Code recebe o worktree de cada implementer nascido do commit atual dessa worktree,
com a spec e o trabalho já integrado. Chamado do checkout principal, o gancho
faz o que faz hoje.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Chamado de dentro de uma worktree da spec, o `create` do gancho de worktree cria o worktree do implementer a partir do commit atual dessa worktree
- [ ] Chamado do checkout principal, o worktree do implementer nasce do commit atual do checkout principal, como hoje
- [ ] O caminho do worktree do implementer e o `remove` continuam ancorados no checkout principal
- [ ] Os dois casos são cobertos por um teste `node --test` que roda o gancho num repositório temporário, com o `workz` substituído por um executável falso no `PATH`
