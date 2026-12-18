# 06: Prova no harness real, sem a diretiva

**What to build:** a prova pelo caminho real (ADR-0017 — a prova roda pelo `/skill:` real, isolada, e sai inválida quando outro modelo responde —, `proof.sh`), num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, como a prova da spec 019. O HOME dev da prova fica **sem** a diretiva "Card do Iron", para mostrar que a chamada vem da skill. Ela mostra cada documento ganhando o card apontando para o caminho certo no `.iron/workspace.json`: o registro do grill em `docs/discovery/`, a spec da `anvil-to-spec`, o ADR da `anvil-domain-modeling` e a spec movida pelo `anvil-docs archive`. O resultado de cada prova fica em `## Comments` deste ticket. Spec: 024, Testing Decisions ("A prova no harness real") e o critério "Pronto quando" da entrada do roteiro.

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] O HOME dev da prova não tem a diretiva "Card do Iron", e a prova confere isso antes de rodar
- [ ] O grill deixa o card do registro em `docs/discovery/`
- [ ] A `anvil-to-spec` deixa o card da spec
- [ ] A `anvil-domain-modeling` deixa o card do ADR
- [ ] O `anvil-docs archive` deixa o card da spec reapontado para `docs/specs/archive/`
- [ ] Cada card aponta para o caminho certo no `.iron/workspace.json`
- [ ] Sem `.iron/`, a `anvil-to-spec` termina sem nenhuma linha do card no relatório
- [ ] Cada prova está registrada em `## Comments`, com o modelo e o veredito
