# 05: correct, no-comments e technical-writing

**What to build:** três skills do pstack entram no payload pelo manifesto, como `vendored`:

- `anvil-correct` (`skills/correct`), com `rename` e `decursor`;
- `anvil-no-comments` (`skills/no-comments`), com `rename`, `decursor` e `invocable`, e `extra: ["agents/comment-sicko.md::references/comment-sicko.md"]`;
- `anvil-technical-writing` (`skills/technical-writing`), com `rename`, `decursor` e `invocable`.

No `no-comments`, a `decursor` troca o `subagent_type: "comment-sicko"` por um subagente geral, que recebe o arquivo de referência como brief. Se isso não couber na `decursor` como o `ADAPT-RULES.md` a descreve, a regra ganha a linha no catálogo, com o motivo. As referências do `anvil-poteto` a `no-comments` e `technical-writing` passam a `anvil-no-comments` e `anvil-technical-writing`, pela `rename`. O `CLAUDE.md` e o `README.md` listam as skills novas, e o `anvil.lock` é regenerado. Spec: `docs/specs/022-feature-verificacao-no-app/spec.md`, seção Skills do pstack.

**Blocked by:** 04

**Status:** ready-for-agent

- [x] As três entradas no `anvil-skills.yaml`, vendorizadas pelo `vendor-sync.sh vendor`, com as regras de julgamento aplicadas
- [x] O `comment-sicko` entra pelo `extra` e é despachado como subagente geral; o catálogo ganha a linha, se precisar
- [x] O `anvil-poteto` chama `anvil-no-comments` e `anvil-technical-writing` pelo nome novo
- [x] `CLAUDE.md` e `README.md` listam as skills; `anvil.lock` regenerado; `vendor-sync.sh verify` sai `0`
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`
