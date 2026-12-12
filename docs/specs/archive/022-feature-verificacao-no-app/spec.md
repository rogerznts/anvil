# 022 — Verificação no app, gate com SHA verde e skills do pstack pelo manifesto

**Status:** ready-for-agent
**Branch:** `feature/022-verificacao-no-app`
**Origem:** grill confirmado em 2026-12-12 no projeto Iron, `iron-workspace/docs/discovery/grill-agentes-orquestradores-de-confianca.md`, seção Confirmação, blocos "Regra do sync", "Verificação no anvil" e "Outras skills do anvil". A pesquisa que o motivou está em `iron-workspace/docs/discovery/pesquisa-agentes-orquestradores-de-confianca.md`.
**Contraparte:** spec 062 do Iron, que lê a checklist do `anvil-browser-qa` no card da spec. O formato da checklist é contrato entre as duas.

## Problem Statement

O anvil não tem um jeito de o agente verificar uma funcionalidade **no app**, operando a interface como uma pessoa. O `anvil-poteto` manda reproduzir um bug "via the control skill", mas essa skill vem de outro plugin e não existe no anvil. O `anvil-browser-qa` faz o trabalho, mas é uma skill avulsa, que só o usuário dispara (`disable-model-invocation: true`). Por isso, quem conduz uma spec não consegue chamá-la, e ela fica fora do fluxo.

A suíte roda duas vezes onde devia rodar uma. No fluxo da spec, o gate roda depois da correção do review. O perfil manda rodar a suíte "mais uma vez" antes do merge, e nada impede rodá-la de novo sobre o mesmo commit. Num projeto em que a suíte leva dois minutos, isso é tempo perdido. A guarda de merge, por sua vez, não confere a suíte: ela só confere tickets e archive.

A guarda também dá falso positivo. Ela julga a spec do branch do checkout, e não a do branch do PR. Num checkout em `feature/062-…` com tickets abertos, ela bloqueia o `gh pr create --head chore/iron-cards`, um PR sem spec, e bloqueia até `gh pr list` e `gh pr view`, que só leem.

Três peças do pstack que o próprio `anvil-poteto` cita não estão no payload:
- os playbooks `eval` (exame cego de uma skill) e `hillclimb` (laço de melhoria), cortados pela lista `strip`;
- a skill `correct`, que transforma um erro repetido em trava;
- as skills `no-comments` e `technical-writing`, que o `anvil-poteto` chama pelo nome.

Toda mudança tem uma restrição: o `anvil-to-spec`, o `anvil-to-tickets` e o `anvil-implement-spec` são vendorizados do mattpocock e não podem ganhar texto novo sem conflitar em toda ressincronização.

## Solution

**Regra do sync.** Nenhuma skill vendorizada ganha texto novo fora do catálogo de adaptações. O que muda vai para peças autorais (`anvil-browser-qa`, `anvil-docs`, `anvil-boot`, o template do perfil de verificação) ou para o manifesto `anvil-skills.yaml`.

**Verificação no app**

- A checklist do `anvil-browser-qa`, em `docs/specs/<id>/qa/browser-checklist.md`, é a **única lista de verificação da spec** e o mapa da funcionalidade. O `anvil-browser-qa` sempre escreve ali e, quando a checklist já existe, atualiza a mesma lista em vez de abrir outra. Ela vai junto quando a spec é arquivada. O `anvil-to-spec` e o `anvil-to-tickets` não mudam.
- O perfil `docs/agents/verification.md` ganha a seção **Verificação no app**. Ela diz como subir o app isolado, conferir que subiu, operar, provar e limpar. Também diz qual é o **método** de operar: o harness do próprio projeto (por exemplo, uma suíte Playwright) ou o `browser` do OMP. O `anvil-boot` escreve a seção. O método é perguntado na primeira verificação, gravado no perfil e pode ser trocado por spec, com a troca gravada na checklist da spec. A seção também orienta a leitura: para verificar ou reproduzir algo de uma spec, aberta ou arquivada, a fonte é a checklist dela.
- O passo 7 do `anvil-implement-spec` já manda rodar o gate "where that profile says the gate applies". A ordem do fim da spec é escrita só no perfil, em *Quando rodar a suíte*:
  1. review e correção;
  2. a verificação no app pelo `anvil-browser-qa`, opcional e perguntada a quem conduz, em que um caso que falha vira P1 para um implementer novo;
  3. o gate, uma vez só;
  4. o fechamento dos tickets.
- O `anvil-browser-qa` deixa de ter `disable-model-invocation`, para quem conduz poder chamá-lo.

**Gate com SHA verde**

- Um script novo do `anvil-docs`, `gate.sh`, roda o bloco `bash` da seção `## Comando de verificação` do `.claude/rules/anvil.md`. No verde, grava o SHA do `HEAD` num registro local do repositório, fora do versionamento. Ele também responde se um SHA já passou verde, ou se herda o verde por ser um commit só de `docs/` depois de um SHA verde.
- O perfil passa a mandar rodar o gate pelo `gate.sh`, no ticket avulso e na spec.
- A guarda de merge, depois de liberar tickets e archive, confere o SHA do que vai entrar: a ponta do branch mesclado no `git merge`, ou o `--head` do PR. SHA já verde passa. SHA sem registro roda o `gate.sh`, e o vermelho bloqueia. Projeto sem a seção `## Comando de verificação` passa sem rodar nada.
- A frase do perfil "Antes do merge, a suíte inteira roda mais uma vez" passa a dizer que essa rodada é a da guarda, e que ela não roda de novo sobre um SHA já verde.

**Correção da guarda**

- A guarda julga a spec do branch que o PR leva (`--head`, ou o branch atual sem `--head`), e não a do checkout.
- `gh pr list`, `gh pr view`, `gh pr checks`, `gh pr diff` e `gh api` sem `POST` em `pulls` passam: só leem.
- Texto que só cita um desses comandos sem executá-lo, como um heredoc que grava um ticket, passa. A postura fail-closed continua fechando as sete formas de burla conhecidas.

**Skills do pstack, pelo manifesto**

- Tirar `"playbooks/eval.md"` e `"playbooks/hillclimb.md"` do `strip` do `anvil-poteto`. O `vendor-sync.sh update anvil-poteto` copia os dois do upstream. A regra `decursor`, já declarada, troca o caminho dos transcripts do Cursor no `eval.md`, e a `rename` troca as referências a `arena`. A lista de playbooks e a nota de adaptação do `SKILL.md` passam de 6 para 8. Nenhum texto novo sai do anvil: são arquivos do próprio upstream, que a próxima ressincronização atualiza como os outros 6.
- Vendorizar `correct`, `no-comments` e `technical-writing` do pstack como `anvil-correct`, `anvil-no-comments` e `anvil-technical-writing`, com `rename`, `decursor` onde há o que trocar do Cursor e, onde o `anvil-poteto` as despacha, `invocable`. O subagente `comment-sicko` do `no-comments` entra pelo `extra`, como arquivo de referência da própria skill. A `decursor` troca o `subagent_type: "comment-sicko"` por um subagente geral com esse arquivo como brief.
- A "control skill" citada no `anvil-poteto` (`bug-fix.md` e `refactoring.md`) passa a apontar para o `anvil-browser-qa`, pela linha da `decursor` "skill de outro plugin → apontar para a equivalente do anvil". As referências a `no-comments` e `technical-writing` passam a ser `anvil-no-comments` e `anvil-technical-writing`, pela `rename`.

## User Stories

1. Como quem conduz uma spec, quero que a verificação no app seja oferecida depois do review, para provar a funcionalidade antes de fechar os tickets.
2. Como quem conduz, quero poder dispensar a verificação no app numa spec, para não pagar por ela quando a spec não tem interface.
3. Como quem conduz, quero que um caso da checklist que falha vire P1 para um implementer novo, como um achado do review.
4. Como quem conduz, quero que o gate rode uma vez só no fim da spec, depois de todas as correções, para não pagar a suíte duas vezes.
5. Como pessoa, quero que a checklist da spec seja uma lista só, sempre no mesmo lugar, para o Iron e os agentes a acharem sem procurar.
6. Como pessoa, quero que uma segunda execução do `anvil-browser-qa` atualize a checklist existente, para não ter duas listas da mesma coisa.
7. Como pessoa, quero escolher na primeira verificação se o agente opera o app pelo harness do projeto ou pelo browser do OMP, e que a escolha fique gravada.
8. Como pessoa, quero trocar o método numa spec específica sem mudar o padrão do projeto.
9. Como pessoa, quero que o perfil diga como subir, conferir, operar, provar e limpar o app, para qualquer agente verificar sem me perguntar.
10. Como agente que reproduz um bug, quero que o perfil me mande à checklist da spec da funcionalidade, aberta ou arquivada, para saber como chegar até ela.
11. Como pessoa, quero que o `anvil-boot`, rodado de novo num projeto já instalado, acrescente as seções novas do perfil sem sobrescrever as minhas.
12. Como pessoa, quero que a guarda de merge bloqueie um merge com a suíte vermelha, em qualquer linguagem, porque o comando é o do projeto.
13. Como pessoa, quero que a guarda não rode a suíte de novo sobre um commit que o gate já viu verde.
14. Como pessoa, quero que um projeto sem comando de verificação não seja bloqueado pela guarda por causa da suíte.
15. Como pessoa, quero abrir um PR de um branch sem spec a partir de um checkout num branch de spec aberta, sem a guarda bloquear.
16. Como pessoa, quero que `gh pr list` e `gh pr view` passem pela guarda, porque não mudam nada.
17. Como pessoa, quero que o `anvil-poteto` traga os playbooks `eval` e `hillclimb`, para examinar uma skill às cegas e melhorá-la em laço.
18. Como mantenedor do anvil, quero que os playbooks novos venham do upstream pelo manifesto, para a ressincronização os manter.
19. Como pessoa, quero a skill `anvil-correct`, para transformar um erro repetido do agente em trava.
20. Como pessoa, quero que o `anvil-poteto` chame `anvil-no-comments` e `anvil-technical-writing` e encontre as skills, em vez de pular o passo sem saber.
21. Como pessoa, quero que o bug-fix do `anvil-poteto` mande reproduzir pelo `anvil-browser-qa`, que existe, e não por uma skill de outro plugin.
22. Como mantenedor, quero que o `vendor-sync.sh verify` continue verde depois das entradas novas e da mudança no `strip`.
23. Como o Iron, quero que o formato da checklist (`**Status:**`, `### <id> — <título>`, `- **Resultado:**`) não mude, porque o card da spec o lê.

## Implementation Decisions

**`anvil-browser-qa`** (autoral)

- Sai o `disable-model-invocation: true`.
- Antes de escrever, procura `docs/specs/<id>/qa/browser-checklist.md`. Se ela existe, a execução a atualiza: acrescenta os casos que faltam e zera o `Resultado` e a `Evidência` dos casos a rodar de novo.
- O passo de execução autônoma passa a ler o método da seção **Verificação no app** do perfil. Sem método gravado, pergunta, oferecendo harness do projeto e `browser` do OMP, e grava a resposta no perfil. Sem a seção, a cria, com o que descobriu de como subir o app.
- Antes do perfil, lê a linha de cabeçalho `**Método:**` da checklist, que nasce `do perfil`. Quem conduz pede outro método para uma spec → ela o grava nessa linha, e as execuções seguintes da spec o usam sem mudar o perfil. É assim que a troca por spec (história 8) dura além de uma execução.
- Chamada por quem conduz a spec, ela assume os testes (modo autônomo) e devolve a lista de casos que falharam, com a evidência, para virarem P1.
- Chamada por quem conduz, a cauda de roteamento do `anvil-next` não dispara: ela devolve os casos a quem conduz, que segue para o gate. As diretivas (`claude_boot.md` e o bloco do `CLAUDE.md`) registram a exceção; chamada direto pelo usuário, a cauda dispara como antes.
- O formato da checklist não muda: é contrato com a spec 062 do Iron. A linha `**Método:**` é só mais uma do cabeçalho: `**Status:**`, `## Casos`, `### <id> — <título>` e `- **Resultado:**` ficam como estão.

**Perfil de verificação** (template `verification-anvil.md` do `anvil-docs`)

- Seção nova **Verificação no app**, com:
  - os campos de como subir, conferir, operar, provar e limpar;
  - o campo `método:`, com `harness` ou `browser-omp`;
  - a orientação de que a fonte de verificação e de reprodução de uma spec é a checklist dela.
- *Quando rodar a suíte* ganha a ordem do fim da spec, com a verificação no app antes do gate, e diz que o gate roda pelo `gate.sh`.
- A frase da rodada antes do merge passa a apontar para a guarda e para o SHA verde.

**`anvil-boot`** (autoral)

- Escreve a seção **Verificação no app** com o que a varredura achou, com o método vazio.
- Rodado num projeto que já tem o perfil, acrescenta as seções que faltam pelo título, sem tocar nas que existem. É o mesmo tratamento que o boot já dá à seção de verificação do `anvil.md`.

**`gate.sh`** (novo, `anvil-docs/scripts/`)

- `gate.sh run`: lê o bloco `bash` de `## Comando de verificação` no `.claude/rules/anvil.md`, roda da raiz, sai com o código dele e, no `0`, grava o SHA do `HEAD`, só com a árvore limpa.
- `gate.sh check <sha>`: sai `0` se o SHA está no registro, ou se o ancestral registrado mais próximo, entre os últimos 1000, difere dele só em arquivos sob `docs/`. É a herança do verde: o `archive` e a linha `PR:`, commitados depois do gate da spec, não fazem a guarda rodar a suíte de novo. Arquivo fora de `docs/` no caminho, rename inclusive, desfaz a herança.
- **Limite da herança:** ela supõe que a suíte não lê `docs/`. Projeto cuja suíte lê — teste dos links da documentação, gerador do site — não tem como desligá-la; o perfil manda rodar o `gate.sh run` de novo depois do commit de documento, antes do merge.
- `gate.sh has <sha>`: sai `0` se o `.claude/rules/anvil.md` do commit tem a seção. A guarda pergunta por ele, e o título da seção fica só no `gate.sh`.
- O registro fica em `$(git rev-parse --git-common-dir)/anvil-gate`, compartilhado entre os worktrees e fora do versionamento.
- Projeto sem a seção: `run` sai `0` sem rodar nada e avisa.

**`guard-spec-merge.sh`** (autoral)

- Determina o branch alvo: os nomeados no `git merge`, o `--head` do `gh pr create` e do `tea pr create`, ou o atual na ausência deles. As specs julgadas são as desses branches.
- `gh pr` só de leitura (`list`, `view`, `checks`, `diff`, `status`) e `gh api` sem `POST` em `pulls` saem `0`.
- Depois de liberar tickets e archive, confere o SHA do alvo com `gate.sh has` e `gate.sh check`. Sem registro, roda o gate sobre aquele SHA, num worktree temporário quando o alvo não é o `HEAD`, e o vermelho bloqueia com a saída final da suíte.
- O hook do Claude Code, instalado pelo `reset-install.sh`, e o hook do omp, na camada omp, ganham um `timeout` que comporte a suíte. O padrão de 60 s do Claude Code não comporta uma suíte de dois minutos. O prazo, 1800 s, fica no hook deste repositório (`.claude/settings.json`), no `GUARDA_TIMEOUT` do `reset-install.sh` e no `TIMEOUT_MS` do hook do omp, três formatos sem fonte comum: o `vendor-sync.sh verify` confere que os três batem.

**Manifesto** (`anvil-skills.yaml`)

- `anvil-poteto`: sem `eval.md` e `hillclimb.md` no `strip`.
- Entradas novas com `source: pstack` e o `pin` atual:
  - `anvil-correct` (`skills/correct`), com `rename`: o arquivo não tem nada do Cursor, e a `decursor` não se declara;
  - `anvil-no-comments` (`skills/no-comments`), com `rename`, `decursor` e `invocable`, e `extra: ["agents/comment-sicko.md::references/comment-sicko.md"]`;
  - `anvil-technical-writing` (`skills/technical-writing`), com `rename`, `decursor` e `invocable`.
- Se a troca do `subagent_type` não couber na `decursor` como o catálogo a descreve, a regra ganha a linha no `ADAPT-RULES.md`, com o motivo. É o que o catálogo fechado exige.
- `vendor-sync.sh lock` regenera o `anvil.lock`.

**Documentação**

- O `CLAUDE.md` e o `README.md` listam as skills novas.
- O `docs/index.md` lista a spec.

## Testing Decisions

- Um bom teste olha de fora: o código de saída e a mensagem do script, o arquivo gravado, o payload que o `verify` confere. Nunca a forma interna.
- **`gate.test.cjs`** (novo, `node --test`, num repositório git temporário):
  - `run` verde grava o SHA, e vermelho não grava;
  - árvore suja não grava;
  - `check` responde pelo registro;
  - projeto sem a seção sai `0` sem rodar;
  - o registro é compartilhado entre os worktrees.
- **`guard-spec-merge.test.cjs`** (novo, `node --test`, com o hook alimentado pelo JSON de `PreToolUse`):
  - o PR com `--head` de um branch sem spec passa mesmo num checkout de spec aberta;
  - `gh pr list` e `gh pr view` passam;
  - merge com o SHA verde passa sem rodar a suíte;
  - merge com o SHA sem registro roda a suíte, e o vermelho bloqueia;
  - projeto sem comando de verificação passa.
- Prior art: `iron-card.test.cjs`.
- **Payload**: o `vendor-sync.sh verify` sai `0` com as entradas novas, o `strip` mudado e a `invocable` do `anvil-no-comments` e do `anvil-technical-writing`.
- **Prova no harness** (`workspace/`, pelo `proof.sh`): uma spec de fixture com a checklist faz o `anvil-browser-qa`, chamado por quem conduz, atualizar a mesma checklist em vez de criar outra.
- O comando de verificação do `.claude/rules/anvil.md` sai `0`. Num terminal aberto pelo Iron AppImage, ele roda com `env -u PYTHONHOME -u PYTHONPATH`: o AppImage vaza essas duas variáveis para o ambiente, e o `python3` do sistema não acha nem a stdlib nem o PyYAML instalado.

## Out of Scope

- Mudar o texto do `anvil-to-spec`, do `anvil-to-tickets` ou do `anvil-implement-spec`.
- Seção "Como verificar" com casos V-n no `spec.md`: foi desfeita no grill pela regra do sync.
- Verificação a cada turno de um Chat: decidida fora, no fim da spec.
- Rodar o primeiro eval na `code-review` do Linus do Iron. É uso da skill, depois desta spec, no projeto Iron.
- Vendorizar o `create-verification-skill` e o `maintain-verification-skill` do pstack. O papel deles fica com o `anvil-browser-qa` e o perfil.
- Merge automático: a confirmação da pessoa entra sempre.
- Regras de linguagem específica no anvil, como banir `useEffect`.

## Further Notes

- A spec 062 do Iron lê a checklist pelo formato que o `anvil-browser-qa` escreve hoje. Qualquer mudança de formato quebra o card do Iron.
- Fechar esta spec segue o `CLAUDE.md`: `/anvil-docs archive`, merge local na `main`, tag `vX.Y.Z` minor e release.
- Os projetos instalados recebem o perfil novo no próximo `/anvil-boot`. O `/anvil-update` atualiza só as skills.
- **Limite da guarda no `gh pr merge <n>` e no `tea pr merge <n>`.** Disparados de outro branch, como a `main`, a guarda julga o `HEAD`, e não a ponta do PR `<n>`: só a API do forge diz qual é o head dele, e resolvê-lo poria a rede dentro do hook. Fica registrado no cabeçalho do `guard-spec-merge.sh`, entre o que a guarda não pega.
