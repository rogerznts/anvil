# 05: O anvil-auto com specs em worktrees

**What to build:** o operador do `anvil-auto` responde uma vez, junto do sim do
roteiro, se as specs da corrente nascem em worktrees. Com worktree, cada spec
recebe a spec e os tickets na sua worktree e para antes do despacho, com o
handoff no relatório, e a corrente segue pelo que não depende dela. A sessão
aberta na worktree retoma a spec, fecha só ela e termina.

**Blocked by:** 01

**Status:** resolved
**PR:** https://github.com/rogerznts/anvil/pull/24

- [x] A pergunta da worktree vem junto da pergunta do sim do roteiro e vale para a execução inteira
- [x] Com worktree, o `Spec:` do roteiro é commitado no branch base antes de criar a worktree, e a worktree já nasce com ele
- [x] Com worktree, a spec e os tickets são escritos e commitados na worktree, e a spec para antes do despacho, como parada, com a pasta no relatório
- [x] A corrente segue pelas entradas que não dependem da spec parada
- [x] Na retomada dentro de uma worktree, o merge local roda no checkout principal por `git -C`, o PR segue como hoje, e a execução termina sem seguir a corrente
- [x] Sem worktree, o piloto segue como hoje
- [x] O manual `anvil-omp` descreve a pergunta e a parada antes do despacho
- [x] Prova em `workspace/`: um roteiro de duas entradas independentes deixa cada spec na sua worktree, parada antes do despacho; a sessão aberta numa delas retoma, fecha por merge local e termina

## Comments

Mudança em `anvil/.claude/skills/anvil-update/.omp-layer/skills/anvil-auto/SKILL.md`
("Mostrar e confirmar", "Com o sim", "Retomada numa worktree", "Corrente", "Abrir a
spec" › "Com worktree", "Spec e tickets", "Fechamento", "Merge local", "PR",
"Contradição", "Parada", "Relatório", "O fim" › "Na retomada numa worktree", "Fora
do caminho feliz", "Nunca") e no manual `anvil-omp` ("Specs em worktree", "O que
ele faz sozinho", "Uma execução por vez").

- **Pergunta junto do sim:** "Mostrar e confirmar" termina com as duas perguntas;
  a resposta vale para a execução inteira, um sim que não a diz vale como o
  checkout atual, e o cabeçalho do relatório ganha a linha `Specs:`.
- **`Spec:` antes da spec:** o número só existe depois do `new-spec.sh --worktree`,
  que já cria a worktree; por isso a worktree nasce antes do commit do `Spec:`.
  A sequência commita o `Spec:` no branch base e, no mesmo comando,
  `git -C <worktree> checkout -B <branch> <base>` avança o branch da worktree,
  ainda sem commit próprio, até ele: a worktree parte do base com o `Spec:`
  antes de qualquer commit da spec, e o checkout principal não troca de branch.
  Na prova, `main` e a worktree ficaram no mesmo `dd7d93a docs(roadmap): record
  spec 001 for saudacao`, com a pasta da spec intacta, fora de commit.
- **Prova em `workspace/t05/`** (fora do git; log em `workspace/t05/prova.log`),
  `forge: nenhum`, scripts da cópia em `anvil/`. Roteiro de duas entradas
  independentes, `saudacao` e `despedida`, resposta "worktree":
  - cada spec nasceu pelo `new-spec.sh --worktree` em
    `proj--feature-001-saudacao` e `proj--feature-002-despedida`; spec e ticket
    escritos por caminho absoluto e commitados por `git -C <worktree>`; o checkout
    principal ficou em `main`, limpo, o tempo todo;
  - depois de parar a 001 antes do despacho, o `roadmap.sh` deu
    `saudacao state=open … ticket a despachar` e `next: despedida`: a corrente
    seguiu; no fim, `frontier: -`, `next: none`, e o relatório com as duas
    pastas e o handoff;
  - sessão aberta na worktree 001: `stage.sh` deu `next: end`; o checkout
    principal veio de `git worktree list --porcelain`; despacho simulado
    (`hello.sh` + ticket `resolved`), `verification.sh run` com `exit: 0`,
    archive à mão; `resolve-git.sh` deu `forge: nenhum`; com o checkout
    principal conferido (`main`, limpo), `git -C <principal> rev-list --count`
    deu `3`, `git -C <principal> merge --no-ff --no-commit`, conferência com
    `(cd <principal> && verification.sh run)` em `exit: 0`,
    `git -C <principal> commit --no-edit`; o relatório do principal ganhou só a
    seção da 001 e as duas últimas, por `git -C`; a vez terminou sem voltar ao
    passo 1. No principal, o `roadmap.sh` deu `saudacao state=closed`.
  - a guarda de merge da cópia em `anvil/`, chamada como o hook a chama da sessão
    da worktree, deixou passar o `git -C <principal> merge` da 001 arquivada e
    bloqueou o mesmo comando para a 002 aberta (`0 de 1 tickets resolvidos`).
  - na worktree, o `roadmap.sh` deu `next: despedida`, pelo roteiro do corte do
    branch: o texto diz que esse `next` não vale ali.
- **Sem worktree:** as linhas removidas do diff são só reescritas que
  acrescentam o caso da worktree; a contraprova em `workspace/t05/sw/` rodou a
  sequência de hoje (`new-spec.sh` sem a flag, `git checkout main`, commit do
  `Spec:`, `git checkout -B`) e deu o branch da spec no checkout, sem worktree.
- Correção da rodada 1 do review (`ed0da06`): o `stage.sh` recebe a worktree como argumento (`stage.sh <worktree>`), a regra de "esta pasta é uma worktree" mora no helper `anvil-docs/scripts/worktrees.sh`, o aviso sem `docs/discovery/` sumiu, e as provas foram refeitas com sessões novas do omp: logs e sessões em `workspace/t03`, `t04` e `t05`; os roteiros antigos estão em `roteiro/` de cada pasta.
- Na mesma correção, o piloto passou a recomendar a worktree, e um sim sem escolha vale como worktree. A caixa do `Spec:` cumpre na ordem real, que a spec agora descreve: o script cria a worktree, o `Spec:` é commitado no base e o branch da worktree avança até ele antes de qualquer commit da spec.
