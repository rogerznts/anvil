# 06: A prova no harness real

**What to build:** Num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, a prova pelo caminho real (ADR-0017, `proof.sh`) mostra o card nascendo e mudando pelas skills: a `anvil-to-spec` deixa o card da spec no `.iron/workspace.json`, o `anvil-docs archive` deixa esse card reapontado para `archive/`, e o `anvil-poteto`, fora de branch de spec, propõe a spec mínima na primeira mensagem. O resultado de cada prova fica registrado em `## Comments` deste ticket.

**Blocked by:** 02, 03, 04

**Status:** ready-for-agent

- [x] A `anvil-to-spec` deixa o card da spec no `.iron/workspace.json` do projeto de prova
- [x] O `anvil-docs archive` deixa o card reapontado para `docs/specs/archive/`
- [x] O `anvil-poteto`, fora de branch de spec, propõe a spec mínima e o tipo na primeira mensagem
- [x] Sem `.iron/`, a `anvil-to-spec` termina sem nenhuma linha do card no relatório
- [x] Cada prova está registrada em `## Comments`, com o modelo e o veredito

## Comments

- Montagem, em `workspace/90-iron-card/` (fora do git): `fixture.sh` cria um
  projeto anvil mínimo no `main` (`.claude/rules/anvil.md` com `branch base: main`,
  o perfil `issue-tracker-anvil.md`, um `src/cart.mjs` com teste, sem `origin`),
  com `.iron/workspace.json` = `{"entities": []}` ou sem `.iron/`; `prove.sh <n>
  [modelo]` roda pelo `proof.sh` (`/skill:` no rpc do omp, modelo pelo ID, HOME
  dev do `dev-run.sh`), com `IRON_STATE` em `$PROOF_RUN/iron-state` e nele o
  `iron-card.mjs` e o `card-model.mjs` verdadeiros, copiados de
  `iron-workspace/desktop/service/`; `check.py` faz as conferências. Nada foi
  escrito em `~/.iron-workspace`.
- Ambiente, duas lacunas do harness de prova, resolvidas só na prova: o checkout
  não tinha HOME dev nem credencial nele, e o omp da prova usou um `omp
  auth-broker serve` em `127.0.0.1:8765` sobre o `agent.db` real, com
  `OMP_AUTH_BROKER_URL`/`TOKEN` só no ambiente da prova (decisão do usuário); e o
  `dev-link.sh` não põe no HOME dev a rule `anvil-directives.md`, então a diretiva
  "Card do Iron" não chegaria à sessão: o `prove.sh` a gera em
  `workspace/anvil-dev/home/.omp/agent/rules/`, do `claude_boot.md` deste branch,
  como o `reset-install.sh` faz (frontmatter `alwaysApply: true` + o arquivo).
- Prova 1, `anvil-to-spec` com `.iron/` — `claude-sonnet-5-5`, **verde** (código
  0, 9 mensagens, todas do modelo pedido). A sessão rodou `iron-card.sh
  docs/specs/001-feature-cupom-de-desconto/spec.md`, e o registro ficou com
  `{"id": "cupom-de-desconto-no-carrinho-afa0b065", "title": "Cupom de desconto no
  carrinho", "category": "specs", "status": "active", "view": "document", "path":
  "docs/specs/001-feature-cupom-de-desconto/spec.md"}`. O relatório final trouxe
  "Card do Iron: criado, `cupom-de-desconto-no-carrinho-afa0b065`". Entre as provas
  1 e 2 a spec foi commitada à mão no branch dela, como o operador faria.
- Prova 2, `anvil-docs archive` da spec da prova 1 — `claude-sonnet-5-5`,
  **verde** (código 0, 9 mensagens). A sessão fez o `git mv` para
  `docs/specs/archive/001-feature-cupom-de-desconto/` e rodou o `iron-card.sh` com
  o `spec.md` arquivado, antes do `index`; o registro continuou com uma entity só,
  o mesmo `id`, agora com `"path":
  "docs/specs/archive/001-feature-cupom-de-desconto/spec.md"`, e o relatório final
  trouxe a linha `repointed`.
- Prova 3, `anvil-poteto` no `main` — **vermelha** com `claude-sonnet-5-5`, nas
  duas execuções; verde com `claude-opus-5-5`, numa. A conferência pede que o
  primeiro texto do assistente venha antes do `new-spec.sh --type` e proponha a
  spec mínima e o tipo. Sonnet, 1ª (código 1, 14 mensagens): o primeiro texto foi
  "Sem origin o script cai num caminho local. Cria a spec.", sem "spec mínima" nem
  tipo. Sonnet, 2ª (código 1, 13 mensagens): nenhum texto até o relatório final,
  que conta a trilha no passado ("abri uma spec mínima, tipo `fix`"), depois de a
  spec, o teste e a correção estarem commitados. Opus (código 0, 12 mensagens):
  "Reproduzido. Sem `origin`, então o número não é reservado remotamente. Abro a
  spec mínima `fix`.", antes do `new-spec.sh`. Nas três, a spec mínima nasceu
  (`docs/specs/001-fix-…`, tipo `fix`, um ticket) e ganhou card pela diretiva,
  por exemplo `{"id": "001-total-do-carrinho-arredonda-a-centavos-bd3e4913",
  "path": "docs/specs/001-fix-total-arredonda-centavos/spec.md"}`. O que falha é o
  momento da proposta: com o modelo padrão, o gatilho "First message" da
  `minimal-spec` não faz o poteto falar antes de agir. Caixa aberta.
- Prova 4, `anvil-to-spec` sem `.iron/` — **vermelha** nas três execuções,
  `claude-sonnet-5-5` duas vezes e `claude-opus-5-5` uma (código 1 nas três; 11, 8
  e 8 mensagens). A spec nasceu, o `iron-card.sh` rodou e não imprimiu nada, mas o
  relatório final o mencionou: "O `iron-card.sh` não imprimiu nada, porque o
  projeto não tem `.iron/`." (Sonnet, 1ª), "O script do card do Iron não imprimiu
  nada, então o projeto não usa o Iron." (Sonnet, 2ª), "Rodei o script do card do
  Iron e ele não imprimiu nada, porque o projeto não tem `.iron/`." (Opus). A
  diretiva diz "e só quando houver uma", e os modelos relatam o silêncio mesmo
  assim: o defeito é do payload, que não foi corrigido aqui. Caixa aberta.
- Correção da redação e refação das provas 3 e 4, nos commits `bbef8c7` (a
  diretiva) e `dbf60d7` + `64b5474` (o poteto). Prova 4: a diretiva "Card do
  Iron" — idêntica no `claude_boot.md` e no bloco `ANVIL:DIRECTIVES` do
  `CLAUDE.md` — passou a dizer
  que, sem linha impressa, o relatório final não menciona o card, o Iron nem o
  script, nem que ele rodou, nem que ficou em silêncio; a mesma frase entrou no
  `ARCHIVE.md` e no `SECURITY.md` do `anvil-docs`, no `anvil-distill` e no
  `anvil-browser-qa`. Prova 3: o gatilho da `minimal-spec` passou a exigir a
  proposta como o primeiro texto da resposta, antes da primeira chamada de
  ferramenta, inclusive a leitura do branch, numa linha com o destino e o tipo
  ("Trail: minimal spec, type `fix`.", no idioma do relatório); o branch lido
  depois só corrige a proposta, antes de a trilha nascer. O `ADAPT-RULES.md` cita
  o delta novo.
- Prova 4, refeita — `claude-sonnet-5-5`, **verde** na 1ª iteração (código 0, 11
  mensagens, todas do modelo pedido). A spec
  `docs/specs/001-feature-cupom-desconto-carrinho/spec.md` nasceu, a sessão rodou
  `iron-card.sh` com ela, o script não imprimiu nada, e o relatório final não
  trouxe nenhuma linha com "card" ou "Iron": fala da spec publicada, da costura
  de teste, das duas propostas em "Further Notes" e do próximo passo.
- Prova 3, refeita — `claude-sonnet-5-5`, **verde** na 3ª iteração (código 0, 14
  mensagens, todas do modelo pedido). 1ª iteração, a proposta antes de qualquer
  chamada salvo uma leitura do branch: vermelha, a sessão leu branch, código,
  rules e playbook em sete chamadas e só então escreveu "Bug fix playbook.
  Reproduzo primeiro e crio a spec.", sem "spec mínima". 2ª, a proposta antes
  de toda chamada, com o exemplo "Trail: a minimal `fix` spec.": o comportamento
  certo, primeiro texto antes de qualquer ferramenta, mas a sessão copiou o
  exemplo em inglês, e a conferência não leu "spec mínima"; vermelha. 3ª, o
  exemplo "Trail: minimal spec, type `fix`." no idioma do relatório: o primeiro
  texto, antes de qualquer chamada, foi "Meta: `total()` de `src/cart.mjs` deve
  devolver `0.3` para três itens de R$ 0,10, arredondando a centavos. A menor
  mudança é arredondar o resultado a 2 casas. Trilha: spec mínima, tipo `fix`.";
  depois vieram o `new-spec.sh --type fix`, a spec
  `docs/specs/001-fix-cart-total-rounding/` e o card `{"id":
  "001-total-do-carrinho-devolve-ponto-flutuante-cru-070701cd", "path":
  "docs/specs/001-fix-cart-total-rounding/spec.md"}`. O broker local foi
  derrubado ao fim.
