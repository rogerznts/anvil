# 019 — As skills do anvil criam o card do Iron, e o poteto abre ticket ou spec mínima

**Status:** ready-for-agent

O [Iron](https://github.com/rogerznts/iron-workspace) é um app desktop que mostra
os documentos de `docs/` de um projeto como cards num Workspace. Desde a spec 013
do Iron, ele entrega um script, `iron-card.mjs`, que cria o card de um documento
sem o app aberto. Esta spec faz as skills do anvil chamarem esse script depois de
gravar um documento, e o `anvil-docs archive` reapontar o card da spec arquivada.
Ela também dá ao `anvil-poteto` um fluxo de ticket ou de spec mínima para
trabalho rápido.

## Problem Statement

Quem usa o anvil num projeto aberto no Iron escreve specs, grills, ADRs,
pesquisas, checklists de QA e registros de auditoria num Chat, e nada disso
aparece no Workspace até alguém clicar em Importar.

- **Documento sem card.** A `anvil-to-spec` grava o `spec.md`, o grill grava o
  registro em `discovery/`, a `anvil-domain-modeling` grava o ADR e o glossário,
  e nenhum deles avisa o Iron.
- **Spec arquivada.** O `anvil-docs archive` move a pasta para
  `docs/specs/archive/`, e o card continua apontando para o caminho antigo,
  mostrando "arquivo ausente", até o próximo Importar.
- **Trabalho rápido sem trilha.** O `anvil-poteto` serve para hotfix, bugfix e
  mudança pequena, mas não deixa spec, ticket nem card: o trabalho some do
  Workspace e do `docs/specs/`.

O Iron já fez a parte dele: o script existe, é idempotente e segue as regras do
Importar (ADR 0009 do Iron). Falta o anvil chamá-lo.

## Solution

- **Uma chamada só, por um script do anvil.** O `anvil-docs` ganha um script que
  recebe o caminho de um documento. Ele acha o `iron-card.mjs` do Iron, roda o
  script quando o projeto tem `.iron/` e devolve uma linha para o relatório da
  skill. Ele nunca falha a skill: sem Iron, sem script, sem `node` ou com erro, a
  skill segue, e o Importar do Iron cobre depois.
- **Uma diretiva diz quem chama.** A seção nova "Card do Iron" das diretivas do
  anvil lista as skills que gravam documento e o momento da chamada, no molde da
  "Cauda de roteamento". É nela que se acrescenta ou tira uma skill, e ela chega
  a todos os projetos no próximo `/anvil-update`, no Claude Code, no Codex e no
  omp.
- **As skills autorais também dizem isso no próprio texto.** O `anvil-docs`
  (`archive` e `security`), o `anvil-distill` e o `anvil-browser-qa` ganham o
  passo explícito, no ponto em que o documento é gravado.
- **O archive reapontando.** Depois de mover a pasta, o `archive` chama o script
  com o `spec.md` arquivado, e o card da spec passa para o arquivo do Workspace.
- **O poteto com trilha.** Uma regra nova do catálogo de adaptação faz o
  `anvil-poteto` propor, na primeira mensagem, um ticket na spec aberta (só no
  branch dela) ou uma spec mínima do tipo que quem desenvolve escolhe. No fim,
  depois da validação do usuário, ele marca o ticket `resolved` e roda o
  `anvil-docs archive`.

Quem usa o anvil sem o Iron não vê diferença: sem `.iron/`, o script não faz
nada e não diz nada.

## User Stories

1. Como quem usa o anvil com o Iron, quero que a spec escrita pela `anvil-to-spec` vire card na hora, para acompanhá-la no Workspace desde o primeiro minuto.
2. Como quem usa o anvil com o Iron, quero que o registro do grill vire card depois do primeiro bloco gravado, para ver as decisões enquanto o grill anda.
3. Como quem usa o anvil com o Iron, quero que cada ADR gravado pela `anvil-domain-modeling` vire card, para achar as decisões no Workspace.
4. Como quem usa o anvil com o Iron, quero que o glossário vire um card só, criado na primeira gravação, para ele não se repetir a cada termo novo.
5. Como quem usa o anvil com o Iron, quero que a nota da `anvil-research` vire card quando o subagente devolve o caminho, para a pesquisa não se perder.
6. Como quem usa o anvil com o Iron, quero que a destilação da `anvil-distill` vire card, para estudar o sistema de referência pelo Workspace.
7. Como quem usa o anvil com o Iron, quero que o checklist da `anvil-browser-qa` vire card, para acompanhar a QA.
8. Como quem usa o anvil com o Iron, quero que o registro do `anvil-docs security` vire card, para ver cada execução da auditoria.
9. Como quem usa o anvil com o Iron, quero que o `anvil-docs archive` reaponte o card da spec para `archive/`, para ele nunca mostrar "arquivo ausente".
10. Como quem usa o anvil com o Iron, quero que rodar a skill de novo não crie um card repetido, para o Workspace não encher.
11. Como quem usa o anvil sem o Iron, quero que nada mude no que a skill faz nem no que ela diz, para o anvil seguir como sempre.
12. Como quem usa o anvil, quero que uma falha do script não interrompa a skill, porque o documento é o produto.
13. Como quem usa o anvil com o Iron, quero que o relatório final da skill diga quando o card não foi criado e por quê, para eu saber que o Importar vai cobrir.
14. Como quem usa um Iron de desenvolvimento, quero que o script respeite o `IRON_STATE`, para o anvil chamar o script do Iron que está rodando.
15. Como quem usa o anvil no Claude Code, no Codex ou no omp, quero o mesmo comportamento nos três, para não depender do harness.
16. Como quem mantém o anvil, quero a lista das skills que chamam o script num lugar só, para acrescentar uma skill sem caçar onde mexer.
17. Como quem mantém o anvil, quero que as skills vendorizadas não ganhem diff de adaptação para isso, para o sync com o upstream seguir barato.
18. Como quem mantém o anvil, quero que o script do anvil tenha teste automatizado, porque ele é a única costura entre os dois repositórios.
19. Como quem mantém o anvil, quero a decisão de usar uma diretiva, e não uma regra de catálogo, gravada num ADR, para ninguém refazer a discussão.
20. Como quem usa o `anvil-poteto`, quero que a primeira mensagem proponha um ticket na spec aberta ou uma spec mínima, e o tipo, para o trabalho rápido deixar trilha.
21. Como quem usa o `anvil-poteto`, quero que o ticket só entre numa spec aberta quando o branch atual é o dela, para não misturar trabalho de specs diferentes.
22. Como quem usa o `anvil-poteto`, quero escolher o tipo da spec mínima entre os tipos do anvil, porque o trabalho rápido nem sempre é um fix.
23. Como quem usa o `anvil-poteto`, quero que o poteto siga com a proposta sem esperar, e que eu corrija se quiser, para não travar o começo.
24. Como quem usa o `anvil-poteto`, quero que a spec mínima traga o "Why" e a trilha de decisões com um ticket só, sem `anvil-to-tickets` nem `anvil-implement`, para o custo ficar à altura do trabalho.
25. Como quem usa o `anvil-poteto`, quero que o ticket só vire `resolved` e a spec só seja arquivada depois da minha validação, para nada fechar sem eu ver.
26. Como quem usa o `anvil-poteto` com o Iron, quero que a spec mínima vire card, como as outras, para o trabalho rápido aparecer no Workspace.
27. Como quem usa o `anvil-poteto` sem pedir spec, quero poder recusar a proposta e trabalhar como hoje, para o poteto continuar servindo a tarefa avulsa.

## Implementation Decisions

- **O contrato com o Iron.** É o do ADR 0009 do Iron e da seção "The iron-card script" do `desktop/README.md` dele, e esta spec só o consome:
  - **Chamada:** `node <estado>/bin/iron-card.mjs <pasta do projeto> <documento>`. O estado é `$IRON_STATE`, senão `~/.iron-workspace`, e o documento é relativo à raiz do projeto ou absoluto.
  - **Saída:** uma linha JSON com `result` (`created`, `repointed` ou `unchanged`), `id` e, no `unchanged` sem card, `reason`. A saída é 0.
  - **Erro:** saída 1 com `iron-card: <motivo>` no stderr, sem escrever nada.
  - **O que o script decide sozinho:** projeto sem `.iron/` fica como está; documento que já tem card fica como está; ticket, `docs/agents/` e `docs/index.md` não ganham card; o `spec.md` arquivado reaponta o card da spec aberta. O anvil não conhece o formato do registro.
- **O script do anvil.** Fica em `anvil-docs/scripts/`, é autoral e é a única costura entre os dois repositórios.
  - **Entrada:** o caminho do documento, rodado da raiz do projeto, que é a raiz do git, como os outros scripts do `anvil-docs`.
  - **Sem Iron:** projeto sem `.iron/` sai 0 sem imprimir nada.
  - **Com Iron:** acha o `iron-card.mjs` pela ordem do contrato. Sem o script ou sem `node`, imprime uma linha dizendo que o card não foi criado e que o Importar cobre depois. Com o script, repassa a linha JSON dele ou, no erro, a mensagem dele.
  - **Nunca falha a skill:** sai 0 em todos os casos, inclusive com argumento faltando.
- **A diretiva "Card do Iron".** Uma seção nova nas diretivas do anvil (`claude_boot.md`), no molde da "Cauda de roteamento":
  - **Lista:** `anvil-to-spec`, depois de gravar o `spec.md`; o grill (`anvil-grilling`, que grava o registro), depois do primeiro bloco gravado; `anvil-domain-modeling`, depois de cada ADR e na primeira gravação do glossário; `anvil-research` e `anvil-distill`, quando o subagente devolve o caminho; `anvil-browser-qa`, depois do checklist; `anvil-docs`, nos verbos `security` e `archive`; `anvil-poteto`, depois de criar a spec mínima.
  - **Quem chama:** a sessão principal. Num documento gravado por subagente, ela chama quando recebe o caminho.
  - **O que diz:** a linha que o script imprime vai para o relatório final, e só quando houver uma.
  - **Fora da lista:** o `anvil-to-tickets`, porque o Iron lê `issues/` a cada pedido. Acrescentar ou tirar uma skill é editar a lista; numa autoral, o passo no texto dela sai junto.
- **As skills autorais.** Ganham o passo no próprio texto, apontando para o script:
  - `anvil-docs archive`: depois do move e antes do `index`, com o `spec.md` arquivado;
  - `anvil-docs security`: depois do registro gravado, com o caminho da linha `record:`, ao lado do `index`;
  - `anvil-distill`: quando o subagente devolve o caminho;
  - `anvil-browser-qa`: depois de gravar o checklist.
- **As skills vendorizadas não mudam.** `anvil-to-spec`, `anvil-grilling`, `anvil-domain-modeling` e `anvil-research` ficam como o upstream e recebem o passo só pela diretiva. Nenhuma regra de catálogo é criada para o card.
- **O poteto ganha uma regra de catálogo, `minimal-spec`.** É de julgamento, só no `anvil-poteto`, no molde do `ask-rounds`, com a seção no `ADAPT-RULES.md` e o registro no `anvil-skills.yaml`. O delta acrescenta ao gatilho da primeira mensagem e ao fechamento:
  - **Primeira mensagem:** além de reformular o objetivo, o poteto propõe o destino e segue sem esperar. A proposta é o primeiro texto da resposta, antes da primeira chamada de ferramenta e antes de ler o branch, numa linha com o destino e, na spec mínima, o tipo que ele sugere entre os do `new-spec.sh`. Sem conhecer o branch, ele propõe como fora de spec, uma spec mínima. Se o branch lido depois for o de uma spec aberta (`{tipo}/{NNN}-…`), a proposta vira um ticket novo nela, antes de a trilha nascer. Quem desenvolve corrige o destino ou o tipo, ou recusa a trilha e o poteto trabalha como hoje.
  - **Spec mínima:** nasce pelo `new-spec.sh` do perfil do tracker, com um `spec.md` que traz o "Why" e a trilha de decisões, e um ticket só. Não usa `anvil-to-tickets` nem `anvil-implement`.
  - **Fechamento:** depois da validação do usuário, o poteto marca as caixas e o `Status: resolved` do ticket e, na spec mínima, roda o `anvil-docs archive` no mesmo branch, antes do PR.
  - **Estreita:** o resto da skill fica verbatim, e num merge em que o upstream mexa nesse trecho a versão do anvil ganha.
- **ADR novo.** "O card do Iron sai por diretiva; as skills vendorizadas não mudam". Registra a escolha entre a diretiva e uma regra de catálogo por skill, e por que o poteto, que muda de fluxo, ganha regra própria.
- **Glossário.** Ganha o termo **Card do Iron**: a entrada do Workspace do Iron para um documento de `docs/`, criada pelo script do Iron, que o anvil chama e nunca escreve.

## Testing Decisions

- **O que é um bom teste.** Afirma o que a skill vê, que é a saída e a linha impressa, e o que fica no disco do projeto. Não testa a redação da diretiva.
- **O script do anvil, pelo `node --test`**, com um `iron-card.mjs` falso numa pasta de estado temporária e um projeto temporário com git. Cobre:
  - sem `.iron/`: sai 0, não imprime nada e não chama o script falso;
  - com `.iron/` e `IRON_STATE`: chama o script dessa pasta, com a pasta do projeto e o documento, e repassa a linha JSON;
  - sem `IRON_STATE`: usa `~/.iron-workspace` do HOME;
  - sem o script ou sem `node`: sai 0 com a linha de "não criado";
  - script que sai 1: sai 0 com a mensagem dele;
  - argumento faltando: sai 0.
  - **Prior art:** os `*.test.cjs` da `anvil-security-audit`, que rodam com `node --test`.
- **O gate.** O teste do script entra no comando de verificação do `.claude/rules/anvil.md`, ao lado do `vendor-sync.sh verify`, com o custo medido.
- **A diretiva e a regra do poteto, por prova no harness real** (ADR-0017, `proof.sh`), num projeto de `workspace/` com `.iron/` e o `iron-card.mjs` verdadeiro do Iron num `IRON_STATE` temporário:
  - a `anvil-to-spec` deixa o card da spec no `.iron/workspace.json`;
  - o `anvil-docs archive` deixa o card reapontado para `archive/`;
  - o `anvil-poteto`, fora de branch de spec, propõe a spec mínima como o primeiro texto da resposta, antes da primeira chamada de ferramenta.
- **O `vendor-sync.sh verify`** passa com a regra nova registrada, e o `anvil-poteto` vendorizado bate com o upstream mais o delta da `minimal-spec`.

## Out of Scope

- **O script `iron-card.mjs` e as regras do card.** Moram no Iron (spec 013 do Iron, ADR 0009); o anvil não reimplementa nada disso.
- **Mudar o formato do registro do Iron** ou escrever o `.iron/workspace.json` direto.
- **O `anvil-to-tickets` chamando o script**: as entries do card vêm de `issues/` no disco.
- **O grill no Workspace do Iron** (perguntas em blocos e botão Grill no Chat), que é outra entrada do roteiro do Iron.
- **O perfil de tracker** (`issue-tracker-anvil.md`): ele não chega aos projetos já instalados, e a diretiva cobre o mesmo caso.
- **Ligar o `index` silencioso das skills de fluxo**, que hoje só o `INDEX.md` declara.

## Further Notes

- **Origem.** O grill do Iron, `docs/discovery/grill-anvil-para-o-iron.md` (blocos 2 a 4 e a confirmação de 2026-12-02); o ADR 0009 do Iron; e as seções Out of Scope e Further Notes de `docs/specs/archive/013-feature-cards-pelas-skills-do-anvil/spec.md` do Iron, todos no repositório `rogerznts/iron-workspace`.
- **Diferença em relação ao grill.** O grill pôs a chamada "em cada skill". A pesquisa neste repositório mostrou que cinco delas são vendorizadas e só mudam por regra do catálogo fechado. Por isso o card sai pela diretiva, e só o poteto, que muda de fluxo, ganha regra própria. Decidido com o usuário em 2026-12-02.
- **O registro do grill não é commitado** (`anvil-grilling`: "never commit it"). O card dele aponta para um arquivo que existe só no checkout local, e isso basta para o Workspace, que é local.
- **Quando o card aparece.** O script do Iron só existe depois de o Iron abrir ao menos uma vez na máquina. Antes disso, o Importar do Iron cobre.
- **Versão.** Bloco com spec e regra de catálogo nova: minor, pela seção "Versão e release" do `project.md`.
