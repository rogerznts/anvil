# 04: A anvil-poteto oferece a worktree na spec mínima

**What to build:** quem usa a `anvil-poteto` fora de uma spec aberta recebe a
mesma pergunta ao criar a spec mínima. Escolhida a worktree, a poteto cria a spec
mínima e o ticket nela e para, com o handoff para a pasta, porque ela e os
subagentes trabalham na pasta da sessão.

**Blocked by:** 01, 03

**Status:** resolved
**PR:** https://github.com/rogerznts/anvil/pull/24

- [x] Na spec mínima, a `anvil-poteto` faz a pergunta do perfil de tracker
- [x] Escolhida a worktree, a spec mínima e o ticket nascem e são commitados na worktree, e a poteto para com o handoff para a pasta, sem implementar nesta sessão
- [x] Escolhido o checkout atual, a poteto segue como hoje
- [x] A mudança está registrada como extensão da adaptação `minimal-spec` no catálogo e no manifesto, e o `vendor-sync.sh verify` sai 0
- [x] Prova em `workspace/`: a spec mínima nasce na worktree e a poteto para com a pasta no handoff

## Comments

- `anvil/.claude/skills/anvil-poteto/SKILL.md`: o gatilho "First message, also"
  manda seguir o perfil de tracker inclusive na pergunta de onde a spec nasce, a
  única espera da trilha; no branch de uma spec mínima (um ticket, `spec.md` com
  `## Why`) com o ticket aberto, a trilha é esse ticket. O gatilho novo "Minimal
  spec born in a worktree" escreve spec e ticket na worktree por caminho
  absoluto, commita com `git -C <worktree>` e para, sem implementar nem abrir
  subagente, com o handoff: abrir sessão nova em `<worktree>` e chamar
  `/anvil-poteto` lá, que acha o ticket aberto do branch. No checkout atual, segue
  como antes.
- `minimal-spec` estendida: descrição, diff dos três gatilhos e o porquê (spec
  023) em `.claude/skills/anvil-sync/ADAPT-RULES.md`; comentário da regra em
  `anvil-skills.yaml`. O `vendor-sync.sh` só sinaliza a regra pelo nome, sem
  mudança.
- Prova `workspace/t04/prova.sh` (log em `prova.log`), seguindo o texto com o
  `new-spec.sh` do payload, num projeto com `## Worktrees` e noutro sem:
  - worktree: `new-spec.sh --worktree` sai 0 com o campo `worktree`; spec e
    ticket commitados nela (`git ls-files` lista os dois, `status` limpo); com
    `## Worktrees` ela sai provisionada, sem a seção não; o `hello.sh` fica
    intocado; o checkout principal fica em `main`, limpo e sem `docs/specs`; o
    handoff diz a pasta, que existe; na pasta, o branch `fix/001-hello-tchau` dá
    como trilha o ticket aberto `01-tchau.md`, não um ticket novo;
  - checkout atual: o checkout troca para `fix/001-hello-tchau`, sem worktree, e
    a implementação segue na mesma sessão, como hoje.
- `vendor-sync.sh verify`: limpo.
- Correção da rodada 1 do review (`ed0da06`): o `stage.sh` recebe a worktree como argumento (`stage.sh <worktree>`), a regra de "esta pasta é uma worktree" mora no helper `anvil-docs/scripts/worktrees.sh`, o aviso sem `docs/discovery/` sumiu, e as provas foram refeitas com sessões novas do omp: logs e sessões em `workspace/t03`, `t04` e `t05`; os roteiros antigos estão em `roteiro/` de cada pasta.
