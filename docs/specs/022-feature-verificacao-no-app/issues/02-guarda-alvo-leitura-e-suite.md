# 02: Guarda — alvo certo, leitura livre e suíte

**What to build:** a guarda de merge julga a spec do branch que o merge ou o PR leva, e não a do checkout: os branches nomeados no `git merge`, o `--head` do `gh pr create` e do `tea pr create`, ou o branch atual quando não há `--head`. Também deixam de ser bloqueados:
- o `gh pr` só de leitura (`list`, `view`, `checks`, `diff`, `status`) e o `gh api` sem `POST` em `pulls`;
- texto que só cita esses comandos, como um heredoc que grava um arquivo. Hoje, o heredoc de um ticket que menciona `gh pr` é bloqueado.

Depois de liberar tickets e archive, a guarda confere o SHA do alvo com `gate.sh check`. SHA verde passa. SHA sem registro roda o gate sobre aquele SHA, num worktree temporário quando o alvo não é o `HEAD`, e o vermelho bloqueia com o fim da saída da suíte. Projeto sem a seção `## Comando de verificação` passa. O hook do Claude Code (`reset-install.sh`) e o do omp (camada omp) ganham um `timeout` que comporte uma suíte de minutos. Spec: `docs/specs/022-feature-verificacao-no-app/spec.md`, seção Correção da guarda.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] PR com `--head` de um branch sem spec passa num checkout de spec aberta; `gh pr list` e `gh pr view` passam
- [x] Heredoc ou argumento que só cita `gh pr create` sem executá-lo não é bloqueado, sem abrir as sete formas de burla que a postura fail-closed fecha
- [x] Merge e PR com SHA verde passam sem rodar a suíte; SHA sem registro roda o gate, e o vermelho bloqueia; projeto sem comando de verificação passa
- [x] `guard-spec-merge.test.cjs` cobre os casos acima, alimentando o hook com o JSON de `PreToolUse`
- [x] O hook instalado no Claude Code e o da camada omp têm `timeout` para a suíte; a `anvil-update/SKILL.md` descreve isso
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`
