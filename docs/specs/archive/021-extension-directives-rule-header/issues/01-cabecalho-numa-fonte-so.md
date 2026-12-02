# 01: O cabeçalho da rule das diretivas sai de um arquivo só

**What to build:** O frontmatter da rule `rules/anvil-directives.md` passa a morar em `anvil/.claude/skills/anvil-update/scripts/directives-rule-header.txt`. O `regra_diretivas` do `reset-install.sh` e o do `dev-link.sh` leem esse arquivo, e nenhum dos dois repete o texto. A linha A41 sai de `docs/project/acompanhamento.md`.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Nenhum dos dois scripts traz o texto do cabeçalho; os dois leem `directives-rule-header.txt`
- [x] A rule que o `reset-install.sh` instala é byte a byte igual à de antes da mudança
- [x] A rule gerada pelo `dev-link.sh` bate por `cmp` com a do `reset-install.sh`
- [x] Um arquivo no caminho da rule sem o cabeçalho continua fazendo o `dev-link.sh` sair 2
- [x] A linha A41 saiu de `docs/project/acompanhamento.md`
- [x] `vendor-sync.sh verify` e o `node --test` do comando de verificação passam

## Comments

- Verificação em 2026-12-02, no checkout do anvil. Antes da mudança, a saída do
  `regra_diretivas` do `reset-install.sh` foi guardada como referência. Depois
  dela, um `reset-install.sh --from anvil` num HOME temporário, com `.omp/`,
  instalou uma rule igual à referência pelo `cmp`. O `dev-link.sh --all --dry-run`
  não listou nada sobre a rule já existente; com a rule apagada, o `dev-link.sh
  --all` a recriou, igual pelo `cmp` à do `reset-install.sh`. Com `minha rule` no
  lugar, o `--dry-run` saiu 2 com "destino nao gerenciado".
