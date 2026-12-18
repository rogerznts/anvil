# 01: Checagem do card do Iron e o teste dela

**What to build:** um script do repositório, no `anvil-sync` (não vai no degit), que lê a árvore de skills do payload, incluindo as da camada omp, e lista cada caminho que uma skill grava ou move em `docs/` sem chamar o `iron-card.sh`. Gravação é a união de duas fontes: toda menção a um caminho sob `docs/` no texto de uma skill, menos as da lista de exceções ao lado do script (uma por linha, com a skill, o caminho e o motivo: leitura, `docs/agents/`, `docs/index.md` ou edição de documento existente); e toda skill com `iron-card` no `adapt:` do `anvil-skills.yaml`. Sai 0 quando toda gravação tem a chamada na mesma skill; senão, sai 1 e lista skill, arquivo e caminho, um por linha. Exceção que não casa com nenhuma menção também é acusada. O teste do script entra no comando de verificação do `.claude/rules/anvil.md`; a checagem sobre as skills reais entra só no ticket 04. Spec: 024, seções Solution, Implementation Decisions ("A checagem") e Testing Decisions.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] O script recebe a árvore de skills e o manifesto, e lê também as skills da camada omp
- [ ] A lista de exceções existe ao lado do script, com skill, caminho e motivo por linha, e já cobre as menções de leitura do payload atual
- [ ] O teste `node --test` roda o script como CLI sobre árvores e manifestos temporários e cobre: tudo chamado sai 0 sem listar; caminho sob `docs/` sem chamada nem exceção sai 1 com skill, arquivo e caminho; exceção não é acusada; exceção que não casa é acusada; skill com `iron-card` no manifesto sem chamada é acusada; skill da camada omp é lida
- [ ] O teste entra no comando de verificação do `.claude/rules/anvil.md`, com o custo medido no mesmo commit
- [ ] O comando de verificação do `.claude/rules/anvil.md` sai `0`
