# 02: Regra `iron-card` aplicada às skills vendorizadas

**What to build:** a regra nova `iron-card` do catálogo de adaptações, de julgamento, no molde do `ask-rounds`: a seção no `ADAPT-RULES.md` (o que faz, por que existe, por que não é outra regra, estreita) e a linha na tabela do catálogo; `iron-card` no `adapt:` do `anvil-skills.yaml` de `anvil-to-spec`, `anvil-to-tickets`, `anvil-wayfinder`, `anvil-grilling`, `anvil-domain-modeling`, `anvil-research` e `anvil-poteto`; e, em cada uma, o parágrafo no ponto em que ela grava o documento, com o comando `bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <documento>` e a regra da saída (a linha impressa vai para o relatório final; sem linha, o relatório não menciona card, Iron nem script). Os momentos são os da spec: spec e spec mínima depois do `spec.md`; ticket e mapa depois de cada arquivo; registro do grill depois do primeiro bloco; ADR depois de cada um e glossário só na primeira gravação; pesquisa quando o subagente devolve o caminho. A seção da `minimal-spec` deixa de dizer que o card da spec mínima sai pela diretiva. Spec: 024, Implementation Decisions ("O passo em cada skill" e "As vendorizadas, pela regra nova `iron-card`").

**Blocked by:** 01

**Status:** resolved

- [x] O `ADAPT-RULES.md` tem a seção `iron-card` e a linha na tabela do catálogo
- [x] As sete vendorizadas declaram `iron-card` no `adapt:` do manifesto
- [x] Cada uma traz o parágrafo com o comando e a regra da saída, no ponto da gravação e no momento da spec, e nada mais muda nelas
- [x] No `anvil-grilling`, o parágrafo convive com o `ask-rounds` e o `iron-grill`; no `anvil-poteto`, com a `minimal-spec`
- [x] A seção `minimal-spec` não diz mais que o card da spec mínima sai pela diretiva
- [x] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai `0`
- [x] A checagem do ticket 01, rodada sobre o payload, não acusa nenhuma das sete

## Comments

- Catálogo: seção `iron-card` no `ADAPT-RULES.md`, depois da `minimal-spec`, com
  o delta, a tabela de onde e quando por skill, por que existe, por que não é
  outra regra, convivência e escopo estreito; linha na tabela do catálogo. A
  regra entrou também onde o catálogo é listado: `JUDGMENT_RULES` e cabeçalho do
  `vendor-sync.sh`, `anvil-sync/SKILL.md`, cabeçalho do `anvil-skills.yaml`,
  `.claude/rules/project.md` e `README.md`.
- Manifesto: `iron-card` no `adapt:` de `anvil-to-spec`, `anvil-to-tickets`,
  `anvil-wayfinder`, `anvil-grilling`, `anvil-domain-modeling`, `anvil-research`
  e `anvil-poteto`.
- Delta: um parágrafo por skill (no poteto, um gatilho), com o comando e a regra
  da linha impressa. to-spec no passo 3; to-tickets no passo 5; wayfinder na
  abertura de "Invocation", para os dois modos; research depois da lista do
  agente, quando ele devolve o caminho; domain-modeling depois de "Create files
  lazily" (glossário só na criação, ADR a cada um); grilling depois do parágrafo
  do registro, valendo também quando o script do Iron grava o bloco; poteto logo
  depois do "First message, also" da `minimal-spec`. Onde a gravação é pelo
  perfil do tracker, a chamada vale quando o tracker grava arquivo no repo.
- `minimal-spec`: o "Estreita" diz que o gatilho do card é da regra `iron-card`.
- `anvil-domain-modeling`: `ADR-FORMAT.md` e `GLOSSARY-FORMAT.md` cobertos por
  duas exceções, "formato; a gravação e a chamada estão no SKILL.md".
- Verificação de 2026-12-18: `vendor-sync.sh verify` limpo (11s), `node --test`
  do `anvil-docs` 39/39, o do `anvil-sync` 8/8. A checagem sobre o payload sai 1
  só por `anvil-docs` (`ADOPT.md`, `SKILL.md`) e `anvil-auto/SKILL.md`, que são
  do ticket 03; nenhuma das sete aparece.
