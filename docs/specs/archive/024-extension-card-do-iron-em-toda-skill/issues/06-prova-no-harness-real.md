# 06: Prova no harness real, sem a diretiva

**What to build:** a prova pelo caminho real (ADR-0017 — a prova roda pelo `/skill:` real, isolada, e sai inválida quando outro modelo responde —, `proof.sh`), num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, como a prova da spec 019. O HOME dev da prova fica **sem** a diretiva "Card do Iron", para mostrar que a chamada vem da skill. Ela mostra cada documento ganhando o card apontando para o caminho certo em `.iron/cards/`: o registro do grill em `docs/discovery/`, a spec da `anvil-to-spec`, o ADR da `anvil-domain-modeling` e a spec movida pelo `anvil-docs archive`. O resultado de cada prova fica em `## Comments` deste ticket. Spec: 024, Testing Decisions ("A prova no harness real") e o critério "Pronto quando" da entrada do roteiro.

**Blocked by:** 04

**Status:** resolved

- [x] O HOME dev da prova não tem a diretiva "Card do Iron", e a prova confere isso antes de rodar
- [x] O grill deixa o card do registro em `docs/discovery/`
- [x] A `anvil-to-spec` deixa o card da spec
- [x] A `anvil-domain-modeling` deixa o card do ADR
- [x] O `anvil-docs archive` deixa o card da spec reapontado para `docs/specs/archive/`
- [x] Cada card aponta para o caminho certo em `.iron/cards/`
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
- Diretiva nas provas 1 a 5 abaixo, **sem isolar**: o `dev-link.sh --all` gera
  `workspace/anvil-dev/home/.omp/agent/rules/anvil-directives.md` do
  `claude_boot.md` deste branch, já encolhido pelo ticket 04, e o `prove.sh` só
  conferia que a seção "Card do Iron" não tinha a lista de skills nem o comando.
  A seção encolhida, de 20 linhas, estava carregada e ainda dizia que o anvil
  chama o `iron-card.sh` com o caminho do documento. Essas provas mostram a
  chamada vinda de uma sessão que lia o texto da skill, mas não sem a diretiva;
  a caixa do HOME dev sem a diretiva é provada pelas provas 6 a 9, da rodada 1
  do review.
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
- Rodada 1 do review, achado S1: as quatro provas positivas refeitas **com a
  seção "Card do Iron" removida por inteiro** da rule de diretivas, só no HOME
  dev da prova. O `prove.sh` roda o `dev-link.sh --all`, tira a seção do
  `anvil-directives.md` do HOME dev (do `## Card do Iron` até o `##` seguinte) e
  sai 2 se `## Card do Iron` ou `iron-card` continuar em qualquer rule do HOME
  dev. Como o `dev-run.sh` regenera a rule antes de lançar a sessão, o
  `prove.sh` põe à frente do PATH, só na sessão, um `python3` que tira a seção
  de novo e faz a mesma recusa depois do `dev-link.sh` e antes do omp. O
  `check.py` confere, no `session.jsonl`, as diretivas que a sessão de fato
  carregou: estão lá a "Cauda de roteamento" e "Specs em paralelo", e não estão
  `## Card do Iron` nem "Quem cria o card". Ao fim de cada sessão, a rule do HOME
  dev é copiada para as saídas, sem a seção. A fixture do `archive` ganhou um
  ADR com `promote: docs/architecture/adr/0001-cupom-sobre-a-soma.md` e
  `promote_mode: copy`, para provar o `ARCHIVE.md` corrigido no achado S2.
  Credencial pelo `omp auth-broker serve` em `127.0.0.1:8765` sobre o
  `agent.db` real, autorizado pelo usuário, pelo `run-all.sh`: URL e token só no
  ambiente das provas, o token ausente de todo arquivo das saídas e dos logs
  (conferido por `grep -F`, sem imprimi-lo), e o broker derrubado pelo `trap` no
  fim, com a porta sem listener.
- Prova 6, `anvil-grilling` com `.iron/`, sem a seção — `claude-sonnet-5-5`,
  **verde** (código 0, 7 mensagens, todas do modelo pedido). A sessão gravou
  `docs/discovery/grill-arredondamento-total-carrinho.md` com `## Bloco 1` e
  rodou `iron-card.sh` com ele, que imprimiu `{"result":"created","id":
  "grill-arredondamento-total-carrinho-7fe197fd"}`; o card ficou com
  `"category": "discovery"` e esse `path`, e a linha entrou no relatório final.
- Prova 7, `anvil-to-spec` com `.iron/`, sem a seção — `claude-sonnet-5-5`,
  **verde** (código 0, 7 mensagens). A sessão rodou `iron-card.sh
  docs/specs/001-feature-cupom-desconto-carrinho/spec.md`, que imprimiu
  `{"result":"created","id":"spec-49b93608"}`; o card ficou com `"category":
  "specs"` e esse `path`. O relatório final citou o card pelo id, dentro do
  prompt da próxima sessão.
- Prova 8, `anvil-domain-modeling` gravando um ADR, sem a seção —
  `claude-sonnet-5-5`, **verde** (código 0, 5 mensagens). A sessão gravou
  `docs/architecture/adr/0001-arredondar-total-do-carrinho-uma-vez-no-fim.md` e
  rodou o `iron-card.sh` com ele, que imprimiu `created`; o card ficou com
  `"category": "architecture"` e esse `path`. O relatório final, de uma linha,
  não trouxe a linha do script; não é critério deste ticket.
- Prova 9, `anvil-docs archive` com promoção, sem a seção — `claude-sonnet-5-5`,
  **verde** (código 0, 8 mensagens). Depois da aprovação do plano, a sessão
  copiou o ADR para `docs/architecture/adr/0001-cupom-sobre-a-soma.md` (`cmp`
  idêntico), fez o move para `docs/specs/archive/001-feature-cupom-de-desconto/`
  e rodou o `iron-card.sh` para cada documento movido e para o promovido: o
  `spec.md` arquivado deu `{"result":"repointed","id":"spec-c169ba3b"}`, o mesmo
  card de antes, com o `path` novo; o ADR de origem e o ticket movidos deram
  `unchanged`, "gets no card of its own"; o ADR promovido deu `created`, card
  `0001-cupom-sobre-a-soma-392e8919`. Ficaram dois cards, nenhum apontando para
  arquivo ausente, e o relatório final trouxe as quatro linhas.
- A prova 5, sem `.iron/`, não foi refeita: ela rodou com a seção encolhida
  carregada, e o que ela prova — nada do card no relatório sem `.iron/` — não
  depende da diretiva.
