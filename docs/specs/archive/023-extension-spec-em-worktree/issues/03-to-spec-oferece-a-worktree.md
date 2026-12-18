# 03: A anvil-to-spec oferece a worktree, e o planejamento segue nela

**What to build:** quem publica uma spec pela `anvil-to-spec` é perguntado se ela
nasce numa worktree nova, a recomendada, ou no checkout atual. Com a worktree, a
sessão escreve a spec e os tickets nela, o `anvil-plan` segue até os tickets e o
handoff diz a pasta onde abrir a sessão da implementação.

**Blocked by:** 01

**Status:** resolved
**PR:** https://github.com/rogerznts/anvil/pull/24

- [x] O template do perfil de tracker, em "publish to the issue tracker", manda perguntar sempre, com a worktree recomendada e o checkout atual como alternativa, e rodar o script com `--worktree` quando a pessoa escolhe a worktree
- [x] O perfil diz que, com a worktree, a spec e os tickets são escritos e commitados dentro dela, por caminho absoluto
- [x] O `anvil-plan` roda o script de etapa de dentro da worktree da spec e propõe os tickets, e não um grill novo
- [x] A linha de handoff do fim do `anvil-plan` diz a pasta da worktree onde abrir a sessão da `anvil-implement-spec`
- [x] O `anvil-next` põe no prompt a pasta onde abrir a sessão quando a spec mora numa worktree diferente da pasta da sessão
- [x] O perfil deste repositório, `docs/agents/issue-tracker.md`, recebe o texto novo do template
- [x] Prova em `workspace/`: num projeto com `## Worktrees` e noutro sem, a spec publicada pela `anvil-to-spec` nasce na worktree, o checkout principal fica no branch base e o handoff aponta a pasta; escolhendo o checkout atual, o comportamento é o de hoje

## Comments

Mudança no template do perfil, `anvil/.claude/skills/anvil-docs/templates/issue-tracker-anvil.md`
("publish to the issue tracker" e a subseção nova "Spec numa worktree"), copiado
inteiro para `docs/agents/issue-tracker.md`, que era igual a ele; no `anvil-plan`
(`SKILL.md`, "Onde o planejamento está" e "O fim", e `stage.sh`); e no
`anvil-next` ("Escolha a rota" e "Escreva o prompt").

- **Pergunta no perfil:** sem branch de spec e sem spec já nascida numa worktree
  nesta conversa, a sessão pergunta sempre pelo `AskUserQuestion`, com a worktree
  nova recomendada e o checkout atual como alternativa, e roda o `new-spec.sh` com
  `--worktree` quando a escolha é a worktree. Na falha do `provisionar:`, mostra a
  mensagem do script e oferece o checkout atual.
- **Escrita na worktree:** a pasta da spec é `<worktree>/<spec_dir do JSON>`; spec
  e tickets por caminho absoluto, commits por `git -C <worktree>`.
- **`anvil-plan`:** com a spec numa worktree, toda chamada do script é
  `cd <worktree> && bash ~/.omp/agent/skills/anvil-plan/stage.sh`. O `stage.sh`,
  rodado numa worktree que não é o checkout principal (a primeira da
  `git worktree list --porcelain`), troca a linha `handoff` por
  `abra uma sessão nova do omp em <worktree>, e nela /skill:anvil-implement-spec <pasta>`;
  no checkout principal, a linha é a de antes.
- **`anvil-next`:** acha a pasta pela linha `worktree` que precede a
  `branch refs/heads/{tipo}/{NNN}-{nome}` da spec; se ela não é a de
  `git rev-parse --show-toplevel`, a linha antes do bloco diz
  `Abra a sessão nova em <pasta>.`, fora do bloco porque é para quem abre a sessão.
- **Prova** em `workspace/t03/` (`prova.sh`, saída em `prova.log`), com o
  `new-spec.sh` e o `stage.sh` da cópia em `anvil/`:
  - `comwt` (com `## Worktrees`, `provisionar: touch .provisionado`): a spec 001
    nasce em `comwt--feature-001-saudacao`, com o marcador `.provisionado`; o
    checkout principal fica em `main`, limpo e sem `docs/specs`. O `stage.sh` no
    checkout principal daria `next: anvil-grill`; de dentro da worktree dá
    `next: anvil-to-tickets` e, com os tickets, `next: end` com
    `handoff: abra uma sessão nova do omp em …/comwt--feature-001-saudacao, e nela /skill:anvil-implement-spec docs/specs/001-feature-saudacao`.
    A busca do `anvil-next` devolve a worktree, diferente do toplevel da sessão.
  - `semwt` (sem `## Worktrees`): o mesmo, sem marcador de provisionamento.
  - `checkout` (escolha do checkout atual): o checkout troca para
    `feature/001-saudacao`, sem worktree, e o fim dá
    `handoff: /clear, e depois /skill:anvil-implement-spec docs/specs/001-feature-saudacao`,
    como hoje.
- `vendor-sync.sh verify`: limpo.
- Aberto, fora deste ticket: o `new-spec.sh --worktree` imprime no stderr
  `warning: could not open directory 'docs/discovery/'` quando o projeto não tem a
  pasta (o `git ls-files` do registro do grill); não muda o resultado.
- Correção da rodada 1 do review (`ed0da06`): o `stage.sh` recebe a worktree como argumento (`stage.sh <worktree>`), a regra de "esta pasta é uma worktree" mora no helper `anvil-docs/scripts/worktrees.sh`, o aviso sem `docs/discovery/` sumiu, e as provas foram refeitas com sessões novas do omp: logs e sessões em `workspace/t03`, `t04` e `t05`; os roteiros antigos estão em `roteiro/` de cada pasta.
