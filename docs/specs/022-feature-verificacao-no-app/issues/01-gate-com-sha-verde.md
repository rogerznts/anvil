# 01: Gate com SHA verde

**What to build:** um script novo do `anvil-docs`, `gate.sh`, que é o único jeito de rodar o gate. O `gate.sh run` lê o bloco `bash` da seção `## Comando de verificação` do `.claude/rules/anvil.md`, roda-o da raiz e sai com o código dele. No `0`, e só com a árvore limpa, grava o SHA do `HEAD` em `$(git rev-parse --git-common-dir)/anvil-gate`, um registro local compartilhado entre os worktrees e fora do versionamento. O `gate.sh check <sha>` responde se o SHA já passou verde. Num projeto sem a seção, o `run` sai `0` sem rodar nada e avisa. O template do perfil (`verification-anvil.md`) passa a mandar rodar o gate pelo `gate.sh`, no ticket avulso e na spec, e diz que a rodada antes do merge é a da guarda, que não repete um SHA já verde. Spec: `docs/specs/022-feature-verificacao-no-app/spec.md`, seção Gate com SHA verde.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] `gate.sh run` e `gate.sh check` no `anvil-docs/scripts/`, com o registro em `git-common-dir`
- [x] `gate.test.cjs` cobre: verde grava, vermelho não grava, árvore suja não grava, `check` pelo registro, projeto sem a seção sai `0` sem rodar, registro compartilhado entre os worktrees
- [x] O template `verification-anvil.md` manda rodar o gate pelo `gate.sh` e descreve a rodada antes do merge como a da guarda, sem repetir um SHA verde
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`
