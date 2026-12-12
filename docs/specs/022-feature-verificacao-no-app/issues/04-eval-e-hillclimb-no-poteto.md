# 04: eval e hillclimb no anvil-poteto

**What to build:** o `anvil-poteto` traz do upstream os playbooks `eval` (exame cego de uma skill) e `hillclimb` (laço de melhoria). Tirar `"playbooks/eval.md"` e `"playbooks/hillclimb.md"` do `strip` da entrada no `anvil-skills.yaml` e rodar `vendor-sync.sh update anvil-poteto`. A regra `decursor`, já declarada, troca o caminho dos transcripts do Cursor no `eval.md`, e a `rename` troca as referências a `arena` por `anvil-arena`. A lista de playbooks e a nota de adaptação do `SKILL.md` passam de 6 para 8.

A "control skill" citada no `bug-fix.md` e no `refactoring.md` passa a apontar para o `anvil-browser-qa`, pela linha da `decursor` "skill de outro plugin → apontar para a equivalente do anvil". Nenhum texto novo do anvil entra nos playbooks. Spec: `docs/specs/022-feature-verificacao-no-app/spec.md`, seção Skills do pstack.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] `eval.md` e `hillclimb.md` fora do `strip` e copiados do upstream pelo `update`, com `decursor` e `rename` aplicadas
- [x] O `SKILL.md` do `anvil-poteto` lista os 8 playbooks, e a nota de adaptação diz 8
- [x] A control skill aponta para o `anvil-browser-qa` no `bug-fix.md` e no `refactoring.md`
- [x] `vendor-sync.sh verify` e `lock` em dia; o comando de verificação do `.claude/rules/anvil.md` sai `0`
