# 05: O ADR da diretiva e o termo Card do Iron

**What to build:** Quem chega ao anvil acha a decisão e o vocabulário. O ADR-0026, "O card do Iron sai por diretiva; as skills vendorizadas não mudam", registra a escolha entre a diretiva e uma regra de catálogo por skill, a costura única no script do `anvil-docs`, o contrato do ADR 0009 do Iron e por que o poteto, que muda de fluxo, ganha regra própria (`minimal-spec`). O glossário ganha o termo **Card do Iron**: a entrada do Workspace do Iron para um documento de `docs/`, criada pelo script do Iron, que o anvil chama e nunca escreve.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] O ADR-0026 existe em `docs/architecture/adr/`, com as opções consideradas e as consequências
- [x] O glossário tem o termo **Card do Iron**
- [x] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai 0
