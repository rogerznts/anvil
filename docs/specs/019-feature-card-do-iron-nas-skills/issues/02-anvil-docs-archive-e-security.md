# 02: O `anvil-docs archive` reaponta o card e o `security` cria o do registro

**What to build:** Num projeto aberto no Iron, o `anvil-docs archive` move a spec para `docs/specs/archive/` e, logo depois do move e antes do `index`, roda o script do ticket 01 com o `spec.md` arquivado: o card da spec passa a apontar para o arquivo do Workspace. O verbo `security`, depois de gravar o registro da auditoria, roda o script com o caminho da linha `record:`, ao lado do `index`. Nos dois, a linha que o script imprimir entra no relatório final, e sem `.iron/` nada muda no que o verbo faz ou diz.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] O `ARCHIVE.md` manda rodar o script com o `spec.md` arquivado entre o move e o `index`, e levar a linha impressa ao relatório
- [x] O `SECURITY.md` manda rodar o script com o caminho da linha `record:` depois de gravar o registro, e levar a linha impressa ao relatório
- [x] Os dois deixam claro que sem `.iron/` o script não diz nada e que uma falha não interrompe o verbo
- [x] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai 0
