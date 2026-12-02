# 04: A regra `minimal-spec` dá trilha ao `anvil-poteto`

**What to build:** O catálogo de adaptação ganha a regra de julgamento `minimal-spec`, só no `anvil-poteto`, no molde do `ask-rounds`, com a seção no `ADAPT-RULES.md` (o delta, por que existe, por que não cabe em outra regra, estreita) e o registro no `anvil-skills.yaml`. Com ela, a primeira mensagem do poteto, além de reformular o objetivo, propõe o destino e segue sem esperar. A proposta é o primeiro texto da resposta, antes da primeira chamada de ferramenta e antes de ler o branch, e supõe uma spec mínima, com o tipo que ele sugere entre os do `new-spec.sh`; se o branch lido depois for o de uma spec aberta (`{tipo}/{NNN}-…`), a proposta vira um ticket novo nela, antes de a trilha nascer. Quem desenvolve corrige o destino ou o tipo, ou recusa a trilha, e o poteto trabalha como hoje. A spec mínima nasce pelo `new-spec.sh` do perfil do tracker, com um `spec.md` que traz o "Why" e a trilha de decisões e um ticket só, sem `anvil-to-tickets` nem `anvil-implement`. No fim, depois da validação do usuário, o poteto marca as caixas e o `Status: resolved` do ticket e, na spec mínima, roda o `anvil-docs archive` no mesmo branch, antes do PR. O resto da skill fica verbatim.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] O `ADAPT-RULES.md` tem a seção `minimal-spec` com o delta, o motivo, por que não é outra regra e o escopo estreito
- [x] O `anvil-skills.yaml` registra a regra no `anvil-poteto`
- [x] O `anvil-poteto` do payload traz o delta na primeira mensagem e no fechamento, e o resto bate com o upstream
- [x] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai 0
