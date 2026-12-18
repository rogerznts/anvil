# 03: Passo do card nas skills autorais: adopt, scaffold e anvil-auto

**What to build:** as skills autorais que gravam ou movem documento em `docs/` e ainda não chamam o script ganham o passo direto no texto, com o mesmo comando e a mesma regra da saída das vendorizadas. O verbo `adopt` do `anvil-docs` chama para cada documento movido ou criado, com o caminho novo, depois do move. O verbo `scaffold` chama para cada documento que cria. O piloto automático da camada omp (`anvil-auto`) chama para o roteiro e o relatório depois de cada gravação commitada, e para cada cópia de anexo em `docs/discovery/` depois de gravá-la. O `archive`, o `security`, o `anvil-distill` e o `anvil-browser-qa` já chamam e não mudam. Spec: 024, Implementation Decisions ("O passo em cada skill" e "As skills autorais").

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] O `adopt` chama o script para cada documento movido ou criado, com o caminho novo
- [ ] O `scaffold` chama o script para cada documento que cria
- [ ] O `anvil-auto` chama o script para o roteiro, o relatório e cada cópia de anexo em `docs/discovery/`
- [ ] Cada passo traz a regra da saída: a linha impressa vai para o relatório final, e sem linha nada se menciona
- [ ] A checagem do ticket 01, rodada sobre o payload, não acusa o `anvil-docs` nem o `anvil-auto`
- [ ] O comando de verificação do `.claude/rules/anvil.md` sai `0`
