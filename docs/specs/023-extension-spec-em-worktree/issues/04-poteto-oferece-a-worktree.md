# 04: A anvil-poteto oferece a worktree na spec mínima

**What to build:** quem usa a `anvil-poteto` fora de uma spec aberta recebe a
mesma pergunta ao criar a spec mínima. Escolhida a worktree, a poteto cria a spec
mínima e o ticket nela e para, com o handoff para a pasta, porque ela e os
subagentes trabalham na pasta da sessão.

**Blocked by:** 01, 03

**Status:** ready-for-agent

- [ ] Na spec mínima, a `anvil-poteto` faz a pergunta do perfil de tracker
- [ ] Escolhida a worktree, a spec mínima e o ticket nascem e são commitados na worktree, e a poteto para com o handoff para a pasta, sem implementar nesta sessão
- [ ] Escolhido o checkout atual, a poteto segue como hoje
- [ ] A mudança está registrada como extensão da adaptação `minimal-spec` no catálogo e no manifesto, e o `vendor-sync.sh verify` sai 0
- [ ] Prova em `workspace/`: a spec mínima nasce na worktree e a poteto para com a pasta no handoff
