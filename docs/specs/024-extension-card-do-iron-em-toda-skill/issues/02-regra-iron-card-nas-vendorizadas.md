# 02: Regra `iron-card` aplicada às skills vendorizadas

**What to build:** a regra nova `iron-card` do catálogo de adaptações, de julgamento, no molde do `ask-rounds`: a seção no `ADAPT-RULES.md` (o que faz, por que existe, por que não é outra regra, estreita) e a linha na tabela do catálogo; `iron-card` no `adapt:` do `anvil-skills.yaml` de `anvil-to-spec`, `anvil-to-tickets`, `anvil-wayfinder`, `anvil-grilling`, `anvil-domain-modeling`, `anvil-research` e `anvil-poteto`; e, em cada uma, o parágrafo no ponto em que ela grava o documento, com o comando `bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <documento>` e a regra da saída (a linha impressa vai para o relatório final; sem linha, o relatório não menciona card, Iron nem script). Os momentos são os da spec: spec e spec mínima depois do `spec.md`; ticket e mapa depois de cada arquivo; registro do grill depois do primeiro bloco; ADR depois de cada um e glossário só na primeira gravação; pesquisa quando o subagente devolve o caminho. A seção da `minimal-spec` deixa de dizer que o card da spec mínima sai pela diretiva. Spec: 024, Implementation Decisions ("O passo em cada skill" e "As vendorizadas, pela regra nova `iron-card`").

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] O `ADAPT-RULES.md` tem a seção `iron-card` e a linha na tabela do catálogo
- [ ] As sete vendorizadas declaram `iron-card` no `adapt:` do manifesto
- [ ] Cada uma traz o parágrafo com o comando e a regra da saída, no ponto da gravação e no momento da spec, e nada mais muda nelas
- [ ] No `anvil-grilling`, o parágrafo convive com o `ask-rounds` e o `iron-grill`; no `anvil-poteto`, com a `minimal-spec`
- [ ] A seção `minimal-spec` não diz mais que o card da spec mínima sai pela diretiva
- [ ] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai `0`
- [ ] A checagem do ticket 01, rodada sobre o payload, não acusa nenhuma das sete
