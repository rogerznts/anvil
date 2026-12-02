# 01: O `dev-link.sh` gera a rule das diretivas no HOME dev

**What to build:** O `dev-link.sh` gera `workspace/anvil-dev/home/.omp/agent/rules/anvil-directives.md` a partir do `claude_boot.md`, com o mesmo cabeçalho do `regra_diretivas` do `reset-install.sh`. Regrava só quando o conteúdo difere, recusa colisão com arquivo não gerenciado e lista a geração no `--dry-run`. A linha A40 sai de `docs/project/acompanhamento.md`.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] Com a rule ausente ou velha, o `dev-link.sh --dry-run` lista `geraria` com o caminho dela e não escreve nada
- [x] Rodado sem `--dry-run`, a rule gerada é igual, byte a byte, à saída do `regra_diretivas` do `reset-install.sh`; rodado de novo, o `--dry-run` não lista nada
- [x] Um arquivo no caminho da rule sem o cabeçalho faz o script sair 2 sem tocar nele
- [x] A linha A40 saiu de `docs/project/acompanhamento.md`
- [x] `vendor-sync.sh verify` e o `node --test` do comando de verificação passam

## Comments

- Verificação em 2026-12-02, no checkout do anvil: antes da mudança, o
  `--dry-run` não citava a rule. Depois dela, o `--dry-run` sobre a rule velha,
  gerada à mão pela prova da spec 019, listou `geraria`. A execução real gerou
  uma rule igual, pelo `cmp`, à saída do `regra_diretivas` do `reset-install.sh`,
  e o `--dry-run` seguinte não listou nada. Com a rule apagada, o `--dry-run` a
  listou sem escrevê-la, e a execução a recriou igual. Com `minha rule` no lugar
  dela, o script saiu 2 com "destino nao gerenciado" e deixou o arquivo intacto.
