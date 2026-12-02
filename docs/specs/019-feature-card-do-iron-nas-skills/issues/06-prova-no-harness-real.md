# 06: A prova no harness real

**What to build:** Num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, a prova pelo caminho real (ADR-0017, `proof.sh`) mostra o card nascendo e mudando pelas skills: a `anvil-to-spec` deixa o card da spec no `.iron/workspace.json`, o `anvil-docs archive` deixa esse card reapontado para `archive/`, e o `anvil-poteto`, fora de branch de spec, propõe a spec mínima na primeira mensagem. O resultado de cada prova fica registrado em `## Comments` deste ticket.

**Blocked by:** 02, 03, 04

**Status:** ready-for-agent

- [ ] A `anvil-to-spec` deixa o card da spec no `.iron/workspace.json` do projeto de prova
- [ ] O `anvil-docs archive` deixa o card reapontado para `docs/specs/archive/`
- [ ] O `anvil-poteto`, fora de branch de spec, propõe a spec mínima e o tipo na primeira mensagem
- [ ] Sem `.iron/`, a `anvil-to-spec` termina sem nenhuma linha do card no relatório
- [ ] Cada prova está registrada em `## Comments`, com o modelo e o veredito
