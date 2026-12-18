# 01: A spec nasce numa worktree pelo script de spec nova

**What to build:** quem roda o script de spec nova com `--worktree` recebe a spec
numa worktree da spec ao lado do repositório, já provisionada quando o projeto
usa o workz, com o checkout principal ainda no branch base. Sem a flag, nada muda.

**Blocked by:** None (can start immediately)

**Status:** resolved
**PR:** https://github.com/rogerznts/anvil/pull/24

- [x] Com `--worktree`, o branch da spec existe numa worktree no caminho irmão `<repo>--<tipo>-<NNN>-<nome>`, a convenção do `workz done`, e o checkout principal continua no branch base
- [x] A pasta da spec, com `issues/`, nasce dentro da worktree, e não no checkout principal
- [x] A saída JSON traz o caminho absoluto da worktree num campo novo, e a saída de texto, numa linha
- [x] Com `## Worktrees` e `provisionar:` no `.claude/rules/anvil.md`, o comando roda dentro da worktree; sem a seção, nada roda
- [x] O `provisionar:` que falha deixa o repositório sem a worktree e sem o branch, com o ref de reserva no `origin`, e a mensagem diz que a spec pode ser criada no checkout atual
- [x] Os `docs/discovery/grill-*.md` não rastreados do checkout principal vão para o mesmo caminho dentro da worktree; os rastreados ficam onde estão
- [x] Sem `--worktree`, o script faz o que faz hoje: troca o checkout principal para o branch da spec
- [x] Os casos acima são cobertos por um teste `node --test` que roda o script num repositório temporário com `origin` local, e o comando de verificação do `.claude/rules/anvil.md` passa a incluir esse teste

## Comments

- Prova: `node --test anvil/.claude/skills/anvil-to-spec/scripts/new-spec.test.cjs`
  — 4 de 4 passam, num repositório temporário com `origin` bare local. Contra o
  `new-spec.sh` anterior, os 3 testes de `--worktree` falham e o sem a flag passa.
  - "--worktree creates the spec branch in the sibling worktree…": caminho
    `<repo>--feature-001-cupom`, branch nela, checkout principal em `main`,
    `issues/` só na worktree, campo `worktree` no JSON, `provisionar:` fora de
    `## Worktrees` sem rodar, grill não rastreado movido e o rastreado intocado.
  - "with ## Worktrees, provisionar runs inside the worktree…": o marcador
    `pwd -P` sai na worktree, e a saída de texto tem a linha `worktree: <caminho>`.
  - "a failing provisionar undoes…": `provisionar: false` deixa sem worktree e
    sem branch, com `refs/spec-numbers/001` no `origin` e a mensagem do checkout
    atual, sem `--worktree`.
  - "without --worktree…": JSON com as chaves de antes, checkout no branch da spec.
- O comando de verificação do `.claude/rules/anvil.md` inclui
  `anvil/.claude/skills/anvil-to-spec/scripts/*.test.cjs`.
- O teste entrou no `keep:` do `anvil-to-spec` no `anvil-skills.yaml`, ao lado do
  `new-spec.sh`: sem isso, o `vendor-sync.sh stats` o contaria "só no payload".
