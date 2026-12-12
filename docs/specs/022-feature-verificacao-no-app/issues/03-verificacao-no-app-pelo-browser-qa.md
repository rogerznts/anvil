# 03: Verificação no app pelo anvil-browser-qa

**What to build:** a checklist do `anvil-browser-qa`, em `docs/specs/<id>/qa/browser-checklist.md`, passa a ser a única lista de verificação da spec. A skill perde o `disable-model-invocation`, para quem conduz a spec poder chamá-la. Quando a checklist já existe, ela atualiza a mesma: acrescenta os casos que faltam e zera o `Resultado` e a `Evidência` dos que vão rodar de novo. O formato não muda, porque é contrato com o card da spec no Iron (spec 062 do Iron).

A execução autônoma lê o método da seção nova **Verificação no app** do perfil: `harness` (o do projeto) ou `browser-omp`. Sem método, pergunta e grava a resposta. Sem a seção, a cria com o que descobriu. Chamada por quem conduz, a skill assume os testes e devolve os casos que falharam, com evidência, para virarem P1.

O template do perfil ganha a seção: como subir, conferir, operar, provar e limpar; o campo `método:`; e a checklist como fonte de verificação e de reprodução, para spec aberta ou arquivada. *Quando rodar a suíte* ganha a ordem do fim da spec: review e correção; depois a verificação no app, opcional, em que a falha vira P1 para um implementer novo; depois o gate, uma vez; depois fechar os tickets. O `anvil-boot` escreve a seção e, num projeto que já tem o perfil, acrescenta as seções que faltam pelo título, sem tocar nas que existem. Spec: `docs/specs/022-feature-verificacao-no-app/spec.md`, seção Verificação no app.

**Blocked by:** 01

**Status:** ready-for-agent

- [x] `anvil-browser-qa` sem `disable-model-invocation`, com lista única (atualiza a existente), método lido do perfil, perguntado e gravado quando falta, e retorno dos casos que falharam
- [x] O template do perfil com a seção Verificação no app e a ordem do fim da spec em *Quando rodar a suíte*
- [x] O `anvil-boot` escreve a seção e acrescenta as seções que faltam num perfil existente, sem sobrescrever
- [x] ~~Prova no harness (`workspace/`, pelo `proof.sh`): numa spec de fixture com a checklist, o `anvil-browser-qa` chamado por quem conduz atualiza a mesma checklist~~ — ambiente: o script da prova está em `workspace/91-browser-qa/` (`fixture.sh`, `prove.sh`), mas o HOME dev não tem login nem API key, e não há auth broker nesta máquina; o omp recusou o turno 1 com "No API key found for anthropic", e o `proof.sh` não copia credencial pessoal. Rodar `bash workspace/91-browser-qa/prove.sh` numa máquina com o login do HOME dev
- [x] O comando de verificação do `.claude/rules/anvil.md` sai `0`
