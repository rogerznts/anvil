# 05: ADR que substitui o ADR-0026 na parte do card

**What to build:** um ADR novo, "O card do Iron sai da própria skill, e uma checagem guarda a chamada". Ele registra por que a diretiva não bastou (a consequência "contra" do ADR-0026 — o card do Iron sai por diretiva, e as skills vendorizadas não mudam), a regra `iron-card` como exceção nomeada ao ADR-0001 — as skills vendorizadas seguem o padrão original —, e a checagem como a lista de quem chama, com as alternativas descartadas. O ADR-0026 ganha o status de substituído na parte do card e continua valendo na parte da `minimal-spec`. O `docs/index.md` é regenerado pelo verbo `index` do `anvil-docs`. O glossário não muda. Spec: 024, Implementation Decisions ("ADR novo" e "Glossário") e Further Notes ("Contradiz o ADR-0026, de propósito").

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] O ADR novo existe em `docs/architecture/adr/`, no formato dos ADRs do repositório, com contexto, decisão, alternativas descartadas e consequências
- [ ] O ADR-0026 diz que está substituído na parte do card pelo ADR novo, e que a parte da `minimal-spec` continua valendo
- [ ] A seção `iron-card` do `ADAPT-RULES.md` cita o ADR novo no "Por que existe"
- [ ] O `docs/index.md`, regenerado, lista o ADR novo e marca o ADR-0026 e o ADR-0001 com a relação nova
- [ ] `validate.sh index-coverage` sai `0`
