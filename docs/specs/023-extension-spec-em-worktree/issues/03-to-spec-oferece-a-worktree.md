# 03: A anvil-to-spec oferece a worktree, e o planejamento segue nela

**What to build:** quem publica uma spec pela `anvil-to-spec` é perguntado se ela
nasce numa worktree nova, a recomendada, ou no checkout atual. Com a worktree, a
sessão escreve a spec e os tickets nela, o `anvil-plan` segue até os tickets e o
handoff diz a pasta onde abrir a sessão da implementação.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] O template do perfil de tracker, em "publish to the issue tracker", manda perguntar sempre, com a worktree recomendada e o checkout atual como alternativa, e rodar o script com `--worktree` quando a pessoa escolhe a worktree
- [ ] O perfil diz que, com a worktree, a spec e os tickets são escritos e commitados dentro dela, por caminho absoluto
- [ ] O `anvil-plan` roda o script de etapa de dentro da worktree da spec e propõe os tickets, e não um grill novo
- [ ] A linha de handoff do fim do `anvil-plan` diz a pasta da worktree onde abrir a sessão da `anvil-implement-spec`
- [ ] O `anvil-next` põe no prompt a pasta onde abrir a sessão quando a spec mora numa worktree diferente da pasta da sessão
- [ ] O perfil deste repositório, `docs/agents/issue-tracker.md`, recebe o texto novo do template
- [ ] Prova em `workspace/`: num projeto com `## Worktrees` e noutro sem, a spec publicada pela `anvil-to-spec` nasce na worktree, o checkout principal fica no branch base e o handoff aponta a pasta; escolhendo o checkout atual, o comportamento é o de hoje
