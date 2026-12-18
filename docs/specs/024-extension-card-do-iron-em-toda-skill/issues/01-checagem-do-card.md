# 01: Checagem do card do Iron e o teste dela

**What to build:** um script do repositório, no `anvil-sync` (não vai no degit), que lê a árvore de skills do payload, incluindo as da camada omp, e lista cada caminho que uma skill grava ou move em `docs/` sem chamar o `iron-card.sh`. Gravação é a união de duas fontes: toda menção a um caminho sob `docs/` no texto de uma skill, menos as da lista de exceções ao lado do script (uma por linha, com a skill, o caminho e o motivo: leitura, `docs/agents/`, `docs/index.md` ou edição de documento existente); e toda skill com `iron-card` no `adapt:` do `anvil-skills.yaml`. Sai 0 quando toda gravação tem a chamada na mesma skill; senão, sai 1 e lista skill, arquivo e caminho, um por linha. Exceção que não casa com nenhuma menção também é acusada. O teste do script entra no comando de verificação do `.claude/rules/anvil.md`; a checagem sobre as skills reais entra só no ticket 04. Spec: 024, seções Solution, Implementation Decisions ("A checagem") e Testing Decisions.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] O script recebe a árvore de skills e o manifesto, e lê também as skills da camada omp
- [x] A lista de exceções existe ao lado do script, com skill, caminho e motivo por linha, e já cobre as menções de leitura do payload atual
- [x] O teste `node --test` roda o script como CLI sobre árvores e manifestos temporários e cobre: tudo chamado sai 0 sem listar; caminho sob `docs/` sem chamada nem exceção sai 1 com skill, arquivo e caminho; exceção não é acusada; exceção que não casa é acusada; skill com `iron-card` no manifesto sem chamada é acusada; skill da camada omp é lida
- [x] O teste entra no comando de verificação do `.claude/rules/anvil.md`, com o custo medido no mesmo commit
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`

## Comments

- Script: `.claude/skills/anvil-sync/scripts/iron-card-check.py`. Lê só os `.md`
  de cada skill de `--skills` (padrão `anvil/.claude/skills`) e, como skills
  próprias, as de `<skills>/anvil-update/.omp-layer/skills/`; `--manifest`
  (padrão `anvil-skills.yaml`) e `--exceptions` (padrão
  `iron-card-exceptions.txt`, ao lado). Formato no cabeçalho do script.
- A chamada cobre a menção quando está no **mesmo arquivo** dela, não em
  qualquer arquivo da skill: com a chamada do `ARCHIVE.md`, a skill
  `anvil-docs` inteira passaria, e o `adopt` não seria guardado. O `iron-card`
  do manifesto vale para a skill inteira, porque não tem caminho.
- Teste: `iron-card-check.test.cjs`, 8 casos, `node --test` verde (0,4s). Os
  seis casos do critério, mais a chamada em outro arquivo da mesma skill e a
  exceção sem motivo, que sai 2.
- Exceções: 88 linhas, todas leitura, `docs/agents/`, `docs/index.md` ou edição
  de documento existente. Sobre o payload de hoje a checagem sai 1 e lista só
  gravações sem chamada, para os tickets 02 e 03: `anvil-docs/ADOPT.md` (11
  destinos do move), `anvil-docs/SKILL.md` (`docs/specs/{id}/<domínio>/`),
  `anvil-domain-modeling` (`SKILL.md`, `ADR-FORMAT.md`, `GLOSSARY-FORMAT.md`),
  `anvil-grilling/SKILL.md` e `anvil-auto/SKILL.md` (roteiro, relatório,
  anexos, pesquisa).
- Verificação de 2026-12-18 (macOS, 12 CPUs): `vendor-sync.sh verify` limpo em
  12s, `node --test` do `anvil-docs` 39/39 em 27s, o do `anvil-sync` 8/8 em
  0,4s.
