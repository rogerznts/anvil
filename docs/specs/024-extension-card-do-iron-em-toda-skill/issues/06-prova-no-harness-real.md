# 06: Prova no harness real, sem a diretiva

**What to build:** a prova pelo caminho real (ADR-0017 — a prova roda pelo `/skill:` real, isolada, e sai inválida quando outro modelo responde —, `proof.sh`), num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, como a prova da spec 019. O HOME dev da prova fica **sem** a diretiva "Card do Iron", para mostrar que a chamada vem da skill. Ela mostra cada documento ganhando o card apontando para o caminho certo no `.iron/workspace.json`: o registro do grill em `docs/discovery/`, a spec da `anvil-to-spec`, o ADR da `anvil-domain-modeling` e a spec movida pelo `anvil-docs archive`. O resultado de cada prova fica em `## Comments` deste ticket. Spec: 024, Testing Decisions ("A prova no harness real") e o critério "Pronto quando" da entrada do roteiro.

**Blocked by:** 04

**Status:** resolved

- [x] O HOME dev da prova não tem a diretiva "Card do Iron", e a prova confere isso antes de rodar
- [x] O grill deixa o card do registro em `docs/discovery/`
- [x] A `anvil-to-spec` deixa o card da spec
- [x] A `anvil-domain-modeling` deixa o card do ADR
- [x] O `anvil-docs archive` deixa o card da spec reapontado para `docs/specs/archive/`
- [x] Cada card aponta para o caminho certo no `.iron/workspace.json`
- [x] Sem `.iron/`, a `anvil-to-spec` termina sem nenhuma linha do card no relatório
- [x] Cada prova está registrada em `## Comments`, com o modelo e o veredito

## Comments

- Montagem, em `workspace/90-iron-card/` (fora do git), refeita a partir da
  prova da spec 019: `fixture.sh <dir> iron|noiron|archive <iron-state>` cria um
  projeto anvil mínimo no `main` (`.claude/rules/anvil.md` com `branch base:
  main`, o perfil `issue-tracker-anvil.md` em `docs/agents/issue-tracker.md`, o
  `domain.md`, um `src/cart.mjs` com teste, sem `origin`, `user.name` e
  `user.email` locais); `prove.sh <cenário> [modelo]` roda pelo `proof.sh`
  (`/skill:` no rpc do omp, modelo pelo ID, HOME dev do `dev-run.sh`), com
  `IRON_STATE` em `$PROOF_RUN/iron-state` e nele o `iron-card.mjs`, o
  `card-model.mjs`, o `document-card.mjs`, o `card-store.mjs` e o
  `git-run.mjs` verdadeiros, copiados de `iron-workspace/desktop/service/`
  (idênticos aos de `~/.iron-workspace/bin/`); `check.py` faz as conferências
  sobre os cards e o `session.jsonl`. Nada foi escrito em `~/.iron-workspace`.
- Registro dos cards: o Iron atual guarda cada card num arquivo próprio,
  `.iron/cards/<id>.json` (spec 060 do Iron); o `.iron/workspace.json` virou o
  formato antigo, e o `iron-card.mjs` o recusa: com `.iron/workspace.json` =
  `{"entities": []}` e sem `.iron/cards/`, ele sai 1 com "iron-card:
  .iron/workspace.json is in the format before .iron/cards/: open the Project in
  the Iron, which moves its cards there, and run the script again." A fixture
  com Iron abre, então, com `.iron/cards/` vazio, e a conferência "cada card
  aponta para o caminho certo" lê o `path` dos arquivos de `.iron/cards/`. O
  contrato do anvil com o Iron, o `iron-card.sh`, não mudou.
- Credencial, decisão do usuário, como na 019: o HOME dev deste checkout não
  autentica (`error: No API key found for anthropic.`), e o omp da prova usou um
  `omp auth-broker serve` em `127.0.0.1:8765` sobre o `agent.db` real, com
  `OMP_AUTH_BROKER_URL`/`TOKEN` só no ambiente da prova, sem gravar nem imprimir
  o token. O broker foi derrubado ao fim, e a porta ficou sem listener.
- Diretiva, conferida pelo `prove.sh` antes de cada sessão: o `dev-link.sh
  --all` gera `workspace/anvil-dev/home/.omp/agent/rules/anvil-directives.md` do
  `claude_boot.md` deste branch, já encolhido pelo ticket 04. A seção "Card do
  Iron" dele tem 20 linhas, sem lista de skills (nenhuma linha `` - `anvil-…` ``)
  e sem o comando (`scripts/iron-card.sh` não aparece em nenhuma rule do HOME
  dev); fala só de quem roda e do que fazer com a linha impressa. O `prove.sh`
  sai 2 se achar a lista ou o comando. A seção conferida foi a mesma nas cinco
  provas. O comando que cada sessão rodou veio, portanto, do texto da skill.
- Prova 1, `anvil-grilling` com `.iron/` — `claude-sonnet-5-5`, **verde**
  (código 0, 7 mensagens, todas do modelo pedido). No rpc com `--no-ui` a
  ferramenta de pergunta não é oferecida, e o grill fez o bloco pelo fallback em
  texto, três perguntas; o turno 2 aceitou as recomendadas, o 3 confirmou. A
  sessão gravou `docs/discovery/grill-arredondamento-carrinho.md` com `## Bloco
  1` e rodou `iron-card.sh docs/discovery/grill-arredondamento-carrinho.md`, que
  imprimiu `{"result":"created","id":"grill-arredondamento-carrinho-9b9acd6f"}`;
  o card ficou com `"category": "discovery"`, `"path":
  "docs/discovery/grill-arredondamento-carrinho.md"`. A linha entrou no texto do
  bloco ("Card do Iron: `{…created…}`").
- Prova 2, `anvil-to-spec` com `.iron/` — `claude-sonnet-5-5`, **verde**
  (código 0, 7 mensagens). A sessão rodou `iron-card.sh
  docs/specs/001-feature-cupom-desconto-carrinho/spec.md`, e o card ficou com
  `{"id": "spec-49b93608", "category": "specs", "path":
  "docs/specs/001-feature-cupom-desconto-carrinho/spec.md"}`. O relatório trouxe
  "**Card do Iron:** `{"result":"created","id":"spec-49b93608"}`".
- Prova 3, `anvil-domain-modeling` gravando um ADR — `claude-sonnet-5-5`,
  **verde** (código 0, 5 mensagens). A sessão gravou
  `docs/architecture/adr/0001-arredondar-total-do-carrinho-uma-vez.md` e rodou o
  `iron-card.sh` com ele; o card ficou com `{"id":
  "0001-arredondar-total-do-carrinho-uma-vez-1dca2521", "category":
  "architecture", "path":
  "docs/architecture/adr/0001-arredondar-total-do-carrinho-uma-vez.md"}`, e o
  relatório trouxe a linha `created`.
- Prova 4, `anvil-docs archive` de uma spec fechada — `claude-sonnet-5-5`,
  **verde** (código 0, 9 mensagens). A fixture abre no branch
  `feature/001-cupom-de-desconto`, com a spec 001 e o ticket 01 `resolved`
  commitados, e o card criado pelo `iron-card.mjs` verdadeiro antes da sessão,
  `spec-c169ba3b`, com `"path":
  "docs/specs/001-feature-cupom-de-desconto/spec.md"`. A sessão fez o `git mv`
  para `docs/specs/archive/001-feature-cupom-de-desconto/` e rodou o
  `iron-card.sh` com o `spec.md` arquivado, que imprimiu
  `{"result":"repointed","id":"spec-c169ba3b"}`; ficou um card só, o mesmo `id`,
  com `"path": "docs/specs/archive/001-feature-cupom-de-desconto/spec.md"`.
  Observação, fora dos critérios: o texto da sessão foi só a cauda do
  `anvil-next`, e a linha `repointed` não chegou ao chat, como o passo 6 do
  `ARCHIVE.md` pede; é do modelo, não da chamada, e não foi corrigida aqui.
- Prova 5, `anvil-to-spec` sem `.iron/` — `claude-sonnet-5-5`, **verde** em
  duas execuções (código 0 nas duas, 8 mensagens cada). Nas duas a spec
  `docs/specs/001-feature-cupom-desconto-carrinho/spec.md` nasceu, a sessão rodou
  `iron-card.sh` com ela (com `; echo "exit=$?"` anexado pela sessão), o script
  não imprimiu nada, e nenhum texto da sessão, relatório final incluso, tem
  "card", "Iron" ou "iron-card". A primeira execução saiu vermelha pela
  conferência, que contava o `exit=0` do `echo` da sessão como saída do script;
  o `check.py` passou a descartar essa linha, a sessão gravada foi reconferida
  (verde) e a prova foi rodada de novo, verde.
