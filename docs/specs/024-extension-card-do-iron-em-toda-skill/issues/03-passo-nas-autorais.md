# 03: Passo do card nas skills autorais: adopt, scaffold e anvil-auto

**What to build:** as skills autorais que gravam ou movem documento em `docs/` e ainda não chamam o script ganham o passo direto no texto, com o mesmo comando e a mesma regra da saída das vendorizadas. O verbo `adopt` do `anvil-docs` chama para cada documento movido ou criado, com o caminho novo, depois do move. O verbo `scaffold` chama para cada documento que cria. O piloto automático da camada omp (`anvil-auto`) chama para o roteiro e o relatório depois de cada gravação commitada, e para cada cópia de anexo em `docs/discovery/` depois de gravá-la. O `archive`, o `security`, o `anvil-distill` e o `anvil-browser-qa` já chamam e não mudam. Spec: 024, Implementation Decisions ("O passo em cada skill" e "As skills autorais").

**Blocked by:** 01

**Status:** resolved

- [x] O `adopt` chama o script para cada documento movido ou criado, com o caminho novo
- [x] O `scaffold` chama o script para cada documento que cria
- [x] O `anvil-auto` chama o script para o roteiro, o relatório e cada cópia de anexo em `docs/discovery/`
- [x] Cada passo traz a regra da saída: a linha impressa vai para o relatório final, e sem linha nada se menciona
- [x] A checagem do ticket 01, rodada sobre o payload, não acusa o `anvil-docs` nem o `anvil-auto`
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`

## Comments

- `adopt`: seção nova `## 6. Card do Iron` no `ADOPT.md`, antes da `## Saída` (e do `index`), uma chamada por arquivo movido ou criado nos passos 2 a 5, com o caminho novo, inclusive os de pasta movida inteira.
- `scaffold`: passo 2 do `SKILL.md` chama o script logo depois de criar cada `README.md`; os perfis de `docs/agents/` e o `docs/index.md` ficam fora, como na lista de exceções da checagem.
- `anvil-auto`: chamada depois de gravar cada cópia de anexo (`### Anexo`), depois do commit do roteiro (`### Com o sim`; a linha `Spec:` é edição de documento existente e não chama) e depois de cada commit do relatório (`### Relatório`). A pesquisa que o piloto grava sozinho, quando o agente do `anvil-research` não gravou, também chama, uma vez por arquivo.
- Regra da saída em cada passo; no `anvil-auto`, a linha vai para a mensagem final ao operador, não para o `report.md`.
- `python3 .claude/skills/anvil-sync/scripts/iron-card-check.py` sai `0` sem listar nada (antes acusava `ADOPT.md`, o `SKILL.md` do `anvil-docs` e o do `anvil-auto`).
- Comando de verificação: `vendor-sync.sh verify` limpo (exit 0), `node --test` do `anvil-docs` 39/39 (exit 0), `node --test` do `anvil-sync` 8/8 (exit 0).
