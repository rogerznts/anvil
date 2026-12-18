# 01: A spec nasce numa worktree pelo script de spec nova

**What to build:** quem roda o script de spec nova com `--worktree` recebe a spec
numa worktree da spec ao lado do repositório, já provisionada quando o projeto
usa o workz, com o checkout principal ainda no branch base. Sem a flag, nada muda.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Com `--worktree`, o branch da spec existe numa worktree no caminho irmão `<repo>--<tipo>-<NNN>-<nome>`, a convenção do `workz done`, e o checkout principal continua no branch base
- [ ] A pasta da spec, com `issues/`, nasce dentro da worktree, e não no checkout principal
- [ ] A saída JSON traz o caminho absoluto da worktree num campo novo, e a saída de texto, numa linha
- [ ] Com `## Worktrees` e `provisionar:` no `.claude/rules/anvil.md`, o comando roda dentro da worktree; sem a seção, nada roda
- [ ] O `provisionar:` que falha deixa o repositório sem a worktree e sem o branch, com o ref de reserva no `origin`, e a mensagem diz que a spec pode ser criada no checkout atual
- [ ] Os `docs/discovery/grill-*.md` não rastreados do checkout principal vão para o mesmo caminho dentro da worktree; os rastreados ficam onde estão
- [ ] Sem `--worktree`, o script faz o que faz hoje: troca o checkout principal para o branch da spec
- [ ] Os casos acima são cobertos por um teste `node --test` que roda o script num repositório temporário com `origin` local, e o comando de verificação do `.claude/rules/anvil.md` passa a incluir esse teste
