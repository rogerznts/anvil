# 05: O anvil-auto com specs em worktrees

**What to build:** o operador do `anvil-auto` responde uma vez, junto do sim do
roteiro, se as specs da corrente nascem em worktrees. Com worktree, cada spec
recebe a spec e os tickets na sua worktree e para antes do despacho, com o
handoff no relatório, e a corrente segue pelo que não depende dela. A sessão
aberta na worktree retoma a spec, fecha só ela e termina.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] A pergunta da worktree vem junto da pergunta do sim do roteiro e vale para a execução inteira
- [ ] Com worktree, o `Spec:` do roteiro é commitado no branch base antes de criar a worktree, e a worktree já nasce com ele
- [ ] Com worktree, a spec e os tickets são escritos e commitados na worktree, e a spec para antes do despacho, como parada, com a pasta no relatório
- [ ] A corrente segue pelas entradas que não dependem da spec parada
- [ ] Na retomada dentro de uma worktree, o merge local roda no checkout principal por `git -C`, o PR segue como hoje, e a execução termina sem seguir a corrente
- [ ] Sem worktree, o piloto segue como hoje
- [ ] O manual `anvil-omp` descreve a pergunta e a parada antes do despacho
- [ ] Prova em `workspace/`: um roteiro de duas entradas independentes deixa cada spec na sua worktree, parada antes do despacho; a sessão aberta numa delas retoma, fecha por merge local e termina
