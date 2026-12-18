# 04: Checagem no comando de verificação e diretiva "Card do Iron" encolhida

**What to build:** com toda skill já chamando o script, a checagem do ticket 01 passa a rodar sobre as skills do payload no comando de verificação do `.claude/rules/anvil.md`, que é o CI do anvil, e sai 0 nele. A seção "Card do Iron" das diretivas (`claude_boot.md`) perde a lista de skills e momentos e o parágrafo do `anvil-to-tickets` fora da lista. Ela fica só com quem chama (a sessão principal, ou ela ao receber o caminho de um subagente) e com a regra da linha impressa, e aponta que cada skill traz a própria chamada, guardada pela checagem. Spec: 024, Implementation Decisions ("A checagem", "O CI do anvil" e "A diretiva 'Card do Iron' encolhe").

**Blocked by:** 02, 03

**Status:** ready-for-agent

- [ ] A checagem sobre as skills do payload sai `0`
- [ ] A checagem entra no comando de verificação do `.claude/rules/anvil.md`, com o custo medido no mesmo commit
- [ ] A seção "Card do Iron" do `claude_boot.md` não tem mais a lista de skills nem o parágrafo do `anvil-to-tickets`, e mantém quem chama e a regra da linha impressa
- [ ] A seção aponta que cada skill traz a própria chamada e que a checagem a guarda
- [ ] O comando de verificação do `.claude/rules/anvil.md` sai `0`
