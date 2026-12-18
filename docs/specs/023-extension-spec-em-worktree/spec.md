# 023 — A spec pode nascer numa worktree própria

**Status:** ready-for-agent

**Origem:** a entrada `spec-em-worktree` do roteiro, registrada pela spec 071 do
Iron, e o grill em `docs/discovery/grill-spec-em-worktree.md`.

Hoje toda spec nasce no checkout principal: o script de spec nova cria o branch da
spec e troca o checkout para ele. Esta spec dá à pessoa a escolha de criar a spec
numa worktree da spec, com o checkout principal no branch base.

## Problem Statement

Quem trabalha em mais de uma spec ao mesmo tempo, ou quer o checkout principal
livre para outra coisa, perde o checkout principal no momento em que a spec nasce.

- **Checkout preso na spec.** O script de spec nova faz `git checkout -b` no
  checkout principal. Enquanto a spec anda, a pessoa não tem a `main` à mão: para
  abrir outra spec, revisar um PR ou rodar algo no branch base, precisa trocar de
  branch e levar junto o que estiver sem commit.
- **Worktree à mão.** As diretivas do anvil já recomendam um worktree por spec em
  paralelo, mas ninguém o cria: a pessoa precisa saber o comando, o caminho que o
  `workz done` espera e o comando de provisionar do projeto.
- **Implementer sem a spec.** O gancho que cria o worktree de cada implementer
  parte do commit atual do checkout principal. Com a spec numa worktree, o
  checkout principal está no branch base, e no Claude Code o implementer nasceria
  sem nada da spec.
- **Sessão no lugar errado.** No omp, os implementers isolados e os subagentes
  trabalham no repositório da pasta da sessão, e o omp aplica os commits deles no
  branch dessa pasta. Uma sessão aberta no checkout principal que tentasse
  implementar uma spec numa worktree mandaria o trabalho para o branch base.

## Solution

Ao criar uma spec, a sessão pergunta sempre onde ela nasce: numa worktree nova,
a opção recomendada, ou no checkout atual, como hoje.

Escolhida a worktree, o script de spec nova cria o branch da spec numa worktree
da spec ao lado do repositório, no caminho que o `workz done` deduz do branch, e
o checkout principal continua no branch base. Com `## Worktrees` no
`.claude/rules/anvil.md`, a worktree sai provisionada pelo comando do projeto;
sem a seção, é uma worktree do git sem provisionamento. O registro do grill que
ainda não foi commitado vai junto para a worktree.

Quem escreve e implementa a spec trabalha na worktree. Escrever a spec e os
tickets cabe na sessão que criou a worktree, por caminho absoluto. Implementar
pede uma sessão aberta na pasta da worktree, e o handoff diz qual é a pasta.

A pergunta vale para todo lugar que cria spec pelo script:

- **`anvil-to-spec`**, pelo perfil de tracker: a sessão segue escrevendo a spec
  na worktree, e o `anvil-plan` segue até os tickets do mesmo jeito.
- **`anvil-poteto`**, na spec mínima: escolhida a worktree, ela cria a spec mínima
  nela e para, com o handoff para a pasta, porque ela implementa na própria sessão.
- **`anvil-auto`**: o piloto pergunta uma vez, junto do sim do roteiro. Com
  worktree, cada spec da corrente nasce na sua worktree, recebe a spec e os
  tickets e para antes do despacho, com o handoff para a pasta; a corrente segue
  pelo que não depende dela. A sessão aberta na worktree retoma a spec, fecha só
  ela e termina.

## User Stories

1. Como pessoa que abre uma spec, quero que me perguntem se ela nasce numa
   worktree nova ou no checkout atual, para manter o checkout principal no branch
   base quando eu quiser.
2. Como pessoa que abre uma spec, quero a worktree como opção recomendada, para
   que o caminho mais simples seja o que deixa o checkout principal livre.
3. Como pessoa que prefere o fluxo de hoje, quero escolher o checkout atual e ter
   exatamente o comportamento de antes, para não pagar nada por uma opção que não
   uso.
4. Como pessoa num projeto com `## Worktrees`, quero a worktree da spec
   provisionada pelo comando do projeto, para rodar a suíte nela sem reinstalar
   dependências nem copiar o `.env`.
5. Como pessoa num projeto sem `## Worktrees`, quero a mesma oferta, com uma
   worktree do git sem provisionamento, para usar o fluxo sem configurar o workz.
6. Como pessoa que usa o workz, quero a worktree da spec no caminho que o
   `workz done` deduz do branch, para removê-la com `workz done` sem script novo.
7. Como pessoa que criou a spec numa worktree, quero o checkout principal ainda no
   branch base, sem nenhuma mudança minha mexida, para seguir trabalhando nele.
8. Como pessoa que fez o grill antes da spec, quero o registro do grill ainda sem
   commit levado para o mesmo caminho dentro da worktree, para que ele entre no
   branch da spec como entraria no checkout atual.
9. Como pessoa cujo provisionamento falhou, quero a worktree e o branch desfeitos
   e a oferta de criar a spec no checkout atual, para não ficar com meia worktree
   no disco.
10. Como pessoa cujo provisionamento falhou, quero saber que o número da spec
    ficou reservado e não será reusado, para não estranhar o salto na numeração.
11. Como sessão que conduz a `anvil-to-spec`, quero a saída do script de spec nova
    com o caminho da worktree, para escrever a spec no lugar certo sem adivinhar.
12. Como sessão que conduz o `anvil-plan`, quero conferir a etapa do planejamento
    de dentro da worktree, para propor os tickets da spec que acabou de nascer, e
    não um grill novo por estar no branch base.
13. Como pessoa que termina o planejamento, quero o handoff dizendo a pasta da
    worktree onde abrir a próxima sessão, para implementar no lugar certo.
14. Como pessoa que recebe o prompt do `anvil-next`, quero a pasta da worktree no
    prompt quando a spec mora numa, para não abrir a sessão no checkout principal.
15. Como pessoa usando a `anvil-poteto`, quero escolher a worktree para a spec
    mínima e receber o handoff para a pasta, para que o trabalho e os subagentes
    rodem na worktree e não no checkout principal.
16. Como operador do `anvil-auto`, quero responder uma vez, junto do sim do
    roteiro, se as specs da corrente nascem em worktrees, para não ser
    interrompido a cada spec.
17. Como operador do `anvil-auto` que escolheu worktrees, quero cada spec com a
    spec e os tickets prontos na sua worktree e parada antes do despacho, com o
    handoff no relatório, para implementar cada uma numa sessão aberta na pasta.
18. Como operador do `anvil-auto`, quero a corrente seguindo pelas entradas que
    não dependem de uma spec parada para implementação, para que o piloto não
    pare inteiro por causa de uma spec.
19. Como operador que abre a sessão na worktree de uma spec do piloto, quero que
    a retomada feche só aquela spec e termine, para que a corrente continue
    quando eu chamar o piloto de novo no checkout principal.
20. Como operador que fecha por merge local uma spec numa worktree, quero o merge
    feito no checkout principal, para que o fechamento funcione mesmo com o branch
    base fora do alcance da worktree.
21. Como pessoa que implementa uma spec numa worktree pelo Claude Code, quero o
    worktree de cada implementer nascendo do commit atual da worktree da spec,
    para que o implementer tenha a spec e o trabalho já integrado.
22. Como pessoa que implementa uma spec no checkout principal, quero o worktree
    de cada implementer nascendo do commit atual do checkout principal, como hoje.
23. Como mantenedor do anvil, quero a pergunta no perfil de tracker e não na
    `anvil-to-spec` vendorizada, para que a skill continue sincronizável com o
    upstream sem regra nova de adaptação.
24. Como pessoa num projeto já configurado, quero ver que o perfil de tracker
    mudou, para trazer a pergunta pelo `/anvil-boot`.

## Implementation Decisions

- **Script de spec nova.** Ganha a flag `--worktree`. Com ela, em vez de trocar o
  checkout, cria o branch da spec numa worktree nova a partir do branch base, no
  caminho irmão do repositório `<repo>--<tipo>-<NNN>-<nome>`, que é o branch com
  a barra trocada por hífen, a convenção do `workz done`. A pasta da spec nasce
  dentro da worktree. A reserva do número e a exigência de estar no branch base
  não mudam. A saída JSON ganha o campo com o caminho absoluto da worktree, e a
  saída de texto, a linha correspondente. Sem a flag, o script faz o que faz hoje.
- **Provisionamento.** Com a seção `## Worktrees` e a linha `provisionar:`, o
  script roda o comando dentro da worktree, como o gancho do implementer já faz.
  Sem a seção, não provisiona. Se o comando falha, o script desfaz a worktree e o
  branch, deixa o ref de reserva no `origin`, sai com erro e diz que a spec pode
  ser criada no checkout atual.
- **Registro do grill.** O script move para o mesmo caminho dentro da worktree os
  arquivos `docs/discovery/grill-*.md` do checkout principal que o git não
  rastreia. Os rastreados ficam onde estão, porque já estão no branch base.
- **Gancho do implementer.** O `create` do gancho de worktree cria o worktree do
  implementer a partir do commit atual da pasta de onde é chamado. Chamado no
  checkout principal, o resultado é o de hoje. O caminho do worktree e a remoção
  continuam ancorados no checkout principal.
- **Perfil de tracker.** O template do perfil, em "publish to the issue tracker",
  manda perguntar sempre antes de rodar o script, com a worktree recomendada e o
  checkout atual como alternativa, e rodar com `--worktree` quando a pessoa a
  escolhe. Com a worktree, a sessão escreve a spec e os tickets nela, por caminho
  absoluto, e os commits saem de dentro dela.
- **`anvil-plan`.** Com a spec numa worktree, o condutor passa a worktree ao
  script de etapa, e a linha de handoff do fim diz a pasta onde abrir a sessão da
  `anvil-implement-spec` quando ela não é a pasta da sessão.
- **`anvil-next`.** Quando a spec do próximo passo mora numa worktree diferente
  da pasta da sessão, o prompt diz a pasta onde abrir a sessão nova.
- **`anvil-poteto`.** Na spec mínima, segue o perfil de tracker. Escolhida a
  worktree, cria a spec mínima e o ticket nela e para, com o handoff para a pasta.
  A mudança na skill vendorizada entra como extensão da adaptação `minimal-spec`
  já registrada.
- **`anvil-auto`.** A pergunta da worktree entra junto do sim do roteiro e vale
  para a execução inteira. Com worktree, em "Abrir a spec", o script cria a
  worktree, porque o número só existe depois dele; o `Spec:` do roteiro é
  commitado no branch base e o branch da worktree avança até ele antes de
  qualquer commit da spec; a spec e os tickets são escritos e commitados na
  worktree; a spec para antes do despacho, como parada, com a pasta no
  relatório; e a corrente segue pelas entradas que não dependem dela. A retomada
  numa worktree fecha só aquela spec: o merge local roda no checkout principal
  por `git -C`, o PR não muda, e a execução termina sem seguir a corrente.
- **Glossário.** *Checkout principal* e *Worktree da spec* entraram no glossário
  no grill.

## Testing Decisions

- Um bom teste aqui chama o script como a sessão chama, num repositório git
  temporário com um `origin` local, e confere o que a pessoa vê: branches,
  worktrees, arquivos e a saída. Nada de simular o git nem ler o texto do script.
- **Script de spec nova**, em `node --test`: com `--worktree`, o branch da spec
  na worktree do caminho combinado, o checkout principal no branch base, a pasta
  da spec dentro da worktree e o caminho na saída JSON; com `## Worktrees`, o
  `provisionar:` rodando dentro da worktree, e sem a seção, nada rodando; o
  `provisionar:` que falha, deixando sem worktree e sem branch, com o ref de
  reserva no `origin`; o registro do grill não rastreado movido, e o rastreado
  intocado; sem a flag, o comportamento de hoje.
- **Gancho do implementer**, em `node --test`: chamado de dentro de uma worktree
  da spec, o worktree do implementer nasce do commit dela; chamado do checkout
  principal, nasce do commit dele. O `workz` entra por um executável falso no
  `PATH`.
- Prior art: os testes `node --test` do `anvil-docs`, como o do gate e o da guarda
  de merge, que montam repositórios temporários e rodam os scripts.
- O texto das skills (perfil de tracker, `anvil-plan`, `anvil-next`,
  `anvil-poteto`, `anvil-auto`) não tem teste automático. A prova é uma execução
  real num projeto descartável em `workspace/`, com e sem `## Worktrees`: a spec
  nasce na worktree, o checkout principal fica no branch base e o handoff aponta
  a pasta.

## Out of Scope

- Mover para uma worktree uma spec que já existe.
- Remover a worktree da spec no fim da spec.
- O piloto despachar implementers de uma spec numa worktree na mesma sessão.
- Abrir a sessão nova na worktree por conta própria: o handoff só diz a pasta.

## Further Notes

- O omp aplica os commits dos implementers isolados no branch da pasta da sessão.
  Por isso toda implementação de uma spec numa worktree acontece numa sessão
  aberta na pasta dela, e as skills que implementam param com o handoff em vez de
  seguir.
- Projetos já configurados recebem a pergunta quando o `/anvil-boot` atualiza o
  perfil de tracker; o `/anvil-update` acusa o perfil divergente do template.
