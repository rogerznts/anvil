# 06: A prova no harness real

**What to build:** Num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário, a prova pelo caminho real (ADR-0017, `proof.sh`) mostra o card nascendo e mudando pelas skills: a `anvil-to-spec` deixa o card da spec no `.iron/workspace.json`, o `anvil-docs archive` deixa esse card reapontado para `archive/`, e o `anvil-poteto`, fora de branch de spec, propõe a spec mínima na primeira mensagem. O resultado de cada prova fica registrado em `## Comments` deste ticket.

**Blocked by:** 02, 03, 04

**Status:** ready-for-agent

- [x] A `anvil-to-spec` deixa o card da spec no `.iron/workspace.json` do projeto de prova
- [x] O `anvil-docs archive` deixa o card reapontado para `docs/specs/archive/`
- [ ] O `anvil-poteto`, fora de branch de spec, propõe a spec mínima e o tipo na primeira mensagem
- [ ] Sem `.iron/`, a `anvil-to-spec` termina sem nenhuma linha do card no relatório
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
