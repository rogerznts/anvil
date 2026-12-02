# 03: A diretiva "Card do Iron" e o passo no distill e no browser-qa

**What to build:** As diretivas do anvil ganham a seção "Card do Iron", no molde da "Cauda de roteamento": a lista das skills que gravam documento e o momento em que cada uma roda o script do ticket 01. A lista é: `anvil-to-spec` depois do `spec.md`; o grill (`anvil-grilling`) depois do primeiro bloco gravado; `anvil-domain-modeling` depois de cada ADR e na primeira gravação do glossário; `anvil-research` e `anvil-distill` quando o subagente devolve o caminho; `anvil-browser-qa` depois do checklist; `anvil-docs` nos verbos `security` e `archive`; `anvil-poteto` depois de criar a spec mínima. A seção diz que quem roda é a sessão principal, que a linha impressa vai ao relatório final só quando existir, que o `anvil-to-tickets` fica de fora porque o Iron lê `issues/`, e que a lista é o único lugar a editar. A `anvil-distill` e a `anvil-browser-qa`, autorais, ganham o passo no próprio texto. O bloco das diretivas no `CLAUDE.md` deste repositório acompanha a fonte.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] O `claude_boot.md` tem a seção "Card do Iron" com a lista, o momento de cada skill, quem roda e a exceção do `anvil-to-tickets`
- [x] O bloco `ANVIL:DIRECTIVES` do `CLAUDE.md` deste repositório tem a seção nova, igual à fonte
- [x] A `anvil-distill` roda o script quando o subagente devolve o caminho, e a `anvil-browser-qa` depois de gravar o checklist
- [x] Nenhuma skill vendorizada muda
- [x] `bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify` sai 0
