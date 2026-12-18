# 05: ADR que revê em parte o ADR-0026, na parte do card

**What to build:** um ADR novo, "O card do Iron sai da própria skill, e uma checagem guarda a chamada". Ele registra por que a diretiva não bastou (a consequência "contra" do ADR-0026 — o card do Iron sai por diretiva, e as skills vendorizadas não mudam), a regra `iron-card` como exceção nomeada ao ADR-0001 — as skills vendorizadas seguem o padrão original —, e a checagem como a lista de quem chama, com as alternativas descartadas. O ADR-0026 mantém `Status: aceito` e ganha a linha `- Revisto em parte pelo` ADR novo, na forma do ADR-0003 e do ADR-0010, e continua valendo na parte da `minimal-spec`; o ADR novo traz `- Revê em parte o` ADR-0026. O `docs/index.md` é regenerado pelo verbo `index` do `anvil-docs`. O glossário não muda. Spec: 024, Implementation Decisions ("ADR novo" e "Glossário") e Further Notes ("Contradiz o ADR-0026, de propósito").

**Blocked by:** 02

**Status:** resolved

- [x] O ADR novo existe em `docs/architecture/adr/`, no formato dos ADRs do repositório, com contexto, decisão, alternativas descartadas e consequências
- [x] O ADR-0026 diz que foi revisto em parte pelo ADR novo, na parte do card, e que a parte da `minimal-spec` continua valendo
- [x] A seção `iron-card` do `ADAPT-RULES.md` cita o ADR novo no "Por que existe"
- [x] O `docs/index.md`, regenerado, lista o ADR novo e marca o ADR-0026 e o ADR-0001 com a relação nova
- [x] `validate.sh index-coverage` sai `0`

## Comments

- ADR novo: `adr-0027-card-do-iron-sai-da-propria-skill.md`, com cabeçalho
  (status, data, origem, revê em parte o ADR-0026 na parte do card, exceção nomeada
  ao ADR-0001), contexto, decisão, alternativas descartadas e consequências. A
  diretiva encolhida (ticket 04) entra como decisão.
- ADR-0026: `Status: substituído na parte do card pelo ADR-0027`, com a parte da
  `minimal-spec` do poteto valendo. ADR-0001: linha nova de exceção nomeada no
  ADR-0027, pela regra `iron-card`.
- `ADAPT-RULES.md`, seção `iron-card`, "Por que existe": cita o `adr-0027`.
- `docs/index.md` regenerado pelo verbo `index`: ADR-0027 listado, ADR-0001 com
  "exceção nomeada no adr-0021, no adr-0026 e no adr-0027", ADR-0026 com
  "substituído na parte do card pelo adr-0027"; spec 024 em 3/6 lida do disco;
  roteiro pelo `roadmap.sh` (a 023 agora sai `parada`); bloco custom preservado.
- 2026-12-18: `validate.sh index-coverage` sai 0, `docs-paths --quiet` sai 0.
  `iron-card.sh` sobre o ADR imprimiu `{"result":"created",...}`; o card entra no
  commit. Verificação: `vendor-sync.sh verify` limpo, `node --test` do
  `anvil-docs` 39/39, o do `anvil-sync` 8/8.
- Rodada 1 do review, achado T1: o "substituído" não é a forma do repositório
  para revisão parcial. O ADR-0026 volta a `Status: aceito` e ganha
  `- Revisto em parte pelo [ADR-0027](...)`, e o ADR-0027 traz
  `- Revê em parte o [ADR-0026](...)`, como o ADR-0003, o 0005, o 0006 e o 0010;
  a spec e este ticket deixam de pedir "substituído". O `docs/index.md` foi
  regenerado com a relação nova; `validate.sh index-coverage` e `docs-paths
  --quiet` saem 0.
