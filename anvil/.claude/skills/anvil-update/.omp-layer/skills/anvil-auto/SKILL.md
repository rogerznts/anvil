---
name: anvil-auto
description: Piloto automático do anvil no omp. Recusa a largada indevida, conduz o grill sobre o plano inteiro de várias specs, escreve o roteiro em docs/specs/roadmap.md e o commita no branch base com o único sim do operador, que diz também se as specs nascem em worktrees. Depois, sem pausa, leva cada entrada do roteiro da spec ao fechamento, por merge local ou PR; com worktrees, cada spec para antes do despacho, com a pasta no relatório. A spec que não fecha fica aberta no branch dela, e a corrente segue pelo que não depende dela, com relatório em docs/specs/report.md. Chamado no branch de uma spec aberta do roteiro, retoma a spec e segue a corrente; numa worktree da spec, fecha só ela e termina.
argument-hint: "o pedido, que vai para o grill"
disable-model-invocation: true
---

# Piloto automático

O operador chamou esta skill com um pedido que pode ocupar várias specs. Você é o
piloto. Ele participa uma vez só: no grill, que cobre o plano inteiro e termina no
**roteiro** escrito em `docs/specs/roadmap.md`. A confirmação dele sobre o roteiro
escrito é o único sim da execução. Depois do sim, você conduz a **corrente** sem
pausa: cada entrada do roteiro vira uma spec, que vai da spec ao fechamento. A spec
que não fecha sozinha fica aberta no branch dela, e a corrente segue pelas entradas
que não dependem dela. A execução termina oferecendo um grill novo. Chamado no
branch de uma spec aberta, você retoma a spec e depois segue a corrente.

Junto do sim, o operador diz onde as specs da corrente nascem: cada uma na sua
**worktree da spec**, a recomendada, com o **checkout principal** no branch base,
ou no checkout atual, como descrito acima. Com worktree, a spec nasce na worktree,
recebe a spec e os tickets e para antes do despacho, com a pasta no relatório:
implementar pede uma sessão aberta na pasta, porque o omp aplica os commits dos
implementers isolados no branch da pasta da sessão. A sessão aberta na worktree
chama o piloto, que retoma a spec, fecha só ela e termina. Carregar uma skill é
lê-la com o `read` em `skill://<nome>` e segui-la.

O argumento, se veio, é o pedido.

## Largada

Comece sempre por aqui, antes de dizer qualquer coisa ao operador e antes de
escrever qualquer arquivo. Confira, nesta ordem, no diretório em que a sessão está,
que é a raiz do projeto, e rode tudo sem `cd`. A primeira recusa encerra a vez:
mostre o motivo, diga como sair dela e pare. Numa recusa, não carregue o grill, não
escreva, não commite e não se ofereça para fazer o trabalho por conta própria.

1. **Perfil do tracker.** Rode o script do planejamento, da instalação de usuário:

   ```bash
   bash ~/.omp/agent/skills/anvil-plan/stage.sh
   ```

   Com `next: refused`, a recusa é a linha `reason`, copiada como está: é o mesmo
   texto da `anvil-plan`. Senão, guarde as linhas `branch`, `base`,
   `base_refusal`, `spec` e `next` para o passo 4, e a linha `principal`, que só
   sai numa worktree da spec, para a "Retomada numa worktree".

2. **Árvore limpa.** Rode `git status --porcelain`. Com qualquer linha na saída,
   recuse: o piloto commita no branch base, e o que está fora de commit entraria
   num commit dele. Mostre o `git status --short` e diga que o operador commita ou
   guarda o que é dele e chama o piloto de novo. A árvore é do operador: você não
   roda `git stash`, `git commit`, `git checkout`, `git restore`, `git reset` nem
   `git clean`.

3. **Comando de verificação.** Rode o script do comando, da instalação de usuário,
   na operação `check`:

   ```bash
   bash ~/.omp/agent/skills/anvil-auto/verification.sh check
   ```

   O script lê o bloco `bash` da seção de título exato `## Comando de verificação`
   de `.claude/rules/anvil.md` e, saindo `0`, imprime o comando. Uma linha
   `refusal:` é recusa, com o motivo dela: o piloto só fecha uma spec com o comando
   de verificação do projeto rodado por ele saindo `0`, e sem comando nenhuma spec
   fecha. A mensagem diz onde e como declarar: em
   `.claude/rules/anvil.md`, uma seção com o título exato
   `## Comando de verificação` e, nela, um bloco `bash` com o comando que roda a
   verificação do projeto na raiz e sai `0` quando passa, assim:

   ````markdown
   ## Comando de verificação

   ```bash
   npm test
   ```
   ````

   Diga também que projeto novo ganha essa seção pelo `/anvil-boot`, e que o
   piloto é chamado de novo depois de ela existir.

4. **Branch.** Pela saída do passo 1. Com `base: none`, recuse com as linhas
   `base_refusal`, copiadas como estão: são o motivo do resolvedor, o
   `resolve-git.sh` do `anvil-docs`, e dizem como sair dela. Só a recusa do branch
   base para a largada: uma de forge ou de login, como num Gitea sem `tea` ou sem a
   seção `## Git`, não sai no `base_refusal` e só pesa no fechamento por PR. Senão,
   a linha `base` é o **branch base**, de onde a corrente parte e para onde cada
   spec volta: `<base>` nos comandos daqui em diante. Com a linha `branch` igual à
   `base`, siga para a entrada. Em outro branch, a linha `do:` do script é da
   `anvil-plan` e não vale aqui: você não propõe etapa nem termina a vez por ela.
   Decida assim:
   - com `next: none`, o branch é de uma spec arquivada, a da linha `spec`. Quando
     `git merge-base --is-ancestor HEAD <base>` sai `0`, ela já chegou ao branch
     base: recuse e aponte o branch base. Diferente de `0`, a spec está em parada
     no fechamento, arquivada no branch e ainda sem merge no branch base: retome
     pela seção "Retomada", que diz quando ela segue e quando a recusa vem;
   - com `spec: none`, retome pela seção "Retomada" quando o branch tem número,
     `{tipo}/{NNN}-{nome}`, e esse número está no `Spec:` de uma entrada do
     roteiro: a spec nasceu e ainda não tem pasta commitada. Senão, recuse, aponte
     o branch base e diga o motivo da linha `reason`;
   - nos outros casos, a spec da linha `spec` está aberta: retome pela seção
     "Retomada".

   Numa recusa, trocar de branch é escolha do operador.

## Card do Iron

Os passos que gravam um documento em `docs/` rodam, da raiz do projeto e no
momento que cada um dá, o script do card do Iron com o caminho do documento,
uma vez por arquivo. Sem `.iron/` o script não diz nada, e uma falha dele nunca
interrompe o piloto. Cada linha que ele imprimir vai para a sua mensagem final ao
operador, e nunca para o `report.md`; sem linha impressa, a mensagem não menciona
o card, o Iron nem o script. Editar um documento que já existe sem mudá-lo de
lugar não chama o script.

## Entrada

No branch base, a entrada é o `anvil-grill`, com o pedido como ponto de partida.
Sem pedido no argumento e sem nada do plano nesta conversa, peça o pedido e pare.

### O roteiro que já existe

Antes de carregar o grill, rode o script do roteiro, da instalação de usuário:

```bash
bash ~/.claude/skills/anvil-docs/scripts/roadmap.sh
```

Com `roadmap: none`, não há roteiro, e o grill parte só do pedido. Senão, leia
`docs/specs/roadmap.md` e anote as entradas **inacabadas**: as das linhas `entry:`
com `state` diferente de `closed`. Se a saída é uma recusa, sem linhas `entry:`,
toda seção `## ` do arquivo conta como inacabada.

Havendo inacabada, o grill parte desse roteiro e o edita com o pedido: acrescenta,
reordena ou abandona entradas. Na primeira rodada, diga ao operador que o roteiro
existe e quais entradas estão inacabadas, com o estado de cada uma.

Abandonar uma entrada é tirá-la do arquivo, e o histórico fica no git. Só o
operador abandona, e uma entrada por vez: vale a resposta dele a uma pergunta do
grill que nomeia a entrada e pergunta se ela sai do roteiro. Um pedido de roteiro
novo, ou de esquecer o plano anterior, não abandona nenhuma entrada sozinho. A
entrada que fica guarda o nome e a linha `Spec:`, se tiver: o nome é o branch da
spec, e o `Spec:` liga a entrada à pasta dela.

### Anexo

Um arquivo que o operador passa de fora do repositório, como um PDF, uma planilha
ou um documento, entra em `docs/discovery/` antes de ser usado. Arquivo de texto,
como `.md`, `.txt` ou `.csv`, é copiado como está. Arquivo que não é texto tem o
texto extraído para `docs/discovery/<nome>.md`, que abre com uma linha dizendo de
onde veio. Daí em diante, leia e cite a cópia em `docs/discovery/`, e nunca o
caminho de fora. Nenhuma pergunta nem decisão do grill sai do anexo antes disso.

Logo depois de gravar cada cópia, rode da raiz do projeto o script do card do Iron
com o caminho dela:

```bash
bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" docs/discovery/<arquivo>
```

### O grill

Carregue o `anvil-grill` com o pedido e, havendo, o roteiro que já existe. Siga a
skill como ela é, com as rodadas, as recomendações, os ADRs e o glossário. A árvore
de decisões cobre o plano inteiro: as specs, a ordem, o que fica de fora do plano
e, para cada entrada:

- o **nome**, em kebab-case e único, que vira o `--short-name` do `new-spec.sh` e
  o nome do branch da spec;
- o `Tipo:`, um dos tipos do `new-spec.sh`: `feature`, `fix`, `hotfix`, `gmud`,
  `refactor`, `experimental` ou `extension`;
- o `Depende de:`, com os nomes das entradas que precisam fechar antes;
- o `Entra:` e o `Fica de fora:`, o escopo;
- o `Pronto quando:`, um critério que se observa.

Quando o frontier do grill esvazia, não peça a confirmação do entendimento em
abstrato. Escreva o roteiro e peça a confirmação sobre ele, como dizem as seções
seguintes. Essa é a confirmação que fecha o grill.

### Escrever e validar

Escreva `docs/specs/roadmap.md` inteiro, neste formato. Cada entrada é uma seção de
segundo nível com o nome, e as chaves são linhas `Chave: valor` no começo da linha.
A ordem das seções é a ordem do roteiro. O arquivo não tem `Status:`, e você não
escreve `Spec:` em entrada nova.

```markdown
# Roteiro

## cadastro-de-clientes

Tipo: feature
Depende de:

Entra: cadastro, busca e edição de clientes.
Fica de fora: importação de planilha.
Pronto quando: um atendente cadastra, encontra e corrige um cliente.

## pedidos

Tipo: feature
Depende de: cadastro-de-clientes

Entra: …
Fica de fora: …
Pronto quando: …
```

Depois de escrever, rode o `roadmap.sh` de novo e confira, na ordem:

1. Uma linha `refusal:` é uma recusa do roteiro. Não o mostre para confirmação:
   volte ao grill com o motivo, numa rodada com a pergunta que o resolve, como qual
   das duas entradas de um ciclo depende da outra. Com a resposta, corrija o arquivo
   e valide de novo.
2. Cada inacabada anotada antes do grill está numa linha `entry:`, ou o operador a
   abandonou de forma explícita. Faltando alguma, o roteiro substitui o anterior e
   está recusado: não o mostre. Volte ao grill com uma pergunta por entrada que
   falta, pelo nome: ela fica ou sai do roteiro?

### Mostrar e confirmar

Só o roteiro que passou nas duas conferências é mostrado. Leia o arquivo do disco e
mostre-o inteiro, como está escrito, e termine a vez com duas perguntas juntas: se
este é o roteiro que o piloto vai executar e onde as specs dele nascem. As opções
da segunda, na ordem, são:

- **cada uma numa worktree da spec**, a recomendada, como no perfil de tracker:
  cada spec recebe a spec e os tickets na sua worktree e para antes do despacho,
  com a pasta no relatório; a implementação e o fechamento de cada uma são de uma
  sessão aberta na pasta dela, que chama o piloto de novo;
- **no checkout atual**: cada spec vai da spec ao fechamento nesta execução, como o
  piloto faz sem worktree.

As perguntas são a última coisa da vez. A resposta decide:

- sim: siga para a seção seguinte. A resposta sobre onde as specs nascem vale para
  a execução inteira; um sim que não a diz vale como a recomendada, cada uma numa
  worktree da spec;
- uma correção ou uma pergunta: responda e volte ao grill no ponto que ela abriu.
  Depois, escreva, valide e mostre de novo, com as mesmas perguntas;
- não, sem correção: pare sem commitar. O que foi escrito fica na árvore, e o
  destino dele é escolha do operador.

### Com o sim

Commite no branch base, num commit só, tudo o que a entrada escreveu: o roteiro, as
cópias de anexo em `docs/discovery/`, e os ADRs e o glossário do grill. A árvore
estava limpa na largada, então tudo o que está fora de commit veio da entrada.

```bash
git add -A
git commit -m "docs(roadmap): record the roadmap confirmed by the operator"
```

Feito o commit, rode da raiz do projeto o script do card do Iron com o roteiro:

```bash
bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" docs/specs/roadmap.md
```

A linha `Spec:` que a corrente acrescenta depois é edição do roteiro que já
existe, e não chama o script.

Se a entrada não mudou nenhum arquivo, não há o que commitar: o roteiro
confirmado já está no branch base. Anote o commit dele com
`git rev-parse --short HEAD`, para o relatório, e anote também onde as specs
nascem, que o cabeçalho do relatório registra. Siga para a corrente na mesma vez,
sem esperar resposta.

## Retomada

Chamado no branch de uma spec aberta, ou de uma em parada no fechamento, você não
passa pela entrada: o roteiro foi confirmado numa execução anterior, e não há
grill nem sim. Rode o `roadmap.sh` e ache a linha `entry:` cujo `spec=` tem o
número do branch, comparado como número. Sem ela, recuse: a spec não é de uma
entrada do roteiro, e quem a conduz é a `anvil-plan` e a `anvil-implement-spec`.
Com ela, a entrada desta volta é essa: leia a seção dela no `roadmap.md` e retome
a spec do ponto que o disco indica, pela linha `next` do `stage.sh` da largada:

- `anvil-grill`, no branch com número e sem pasta, ou `anvil-to-spec`: escreva a
  spec e os tickets, como diz "Spec e tickets";
- `anvil-to-tickets`: a spec existe, e você escreve só os tickets, na segunda parte
  de "Spec e tickets";
- `end`: siga para o "Despacho". Ticket já `resolved` no disco não volta ao
  frontier e, com todo ticket `resolved`, a skill retoma do passo 7, o review;
- `anvil-wayfinder`: o `map.md` da spec tem decisão aberta, e decisão é do
  operador. A spec fica parada, como diz "Parada", com a decisão em "o que ainda
  espera decisão";
- `none`, com a spec em parada no fechamento: o `PASS` e o archive já estão
  commitados no branch, e ela volta à decisão de "Fechamento", sem refazer o
  archive. Rode o resolvedor e decida na mesma ordem. Com merge local, recuse: o
  merge que a guarda bloqueou ou que o conflito ou a conferência abortou pede a
  decisão do operador, e o piloto não o refaz. Com PR, quando um ticket da spec já
  tem a linha `PR:`, o PR está aberto, e o merge dele é do operador: recuse, com a
  URL. Sem ela, siga o "PR" de "Fechamento", na ordem de lá: o resolvedor com
  `--pr`, o `git push -u` e o `anvil-open-pr`.

O que o disco já tem não se refaz: a spec, os tickets resolvidos e os commits do
branch ficam como estão. Daí em diante, a spec segue os passos da corrente como
qualquer outra, até fechar ou parar, e o relatório dela é o primeiro desta
execução. Depois, o laço volta ao passo 1, no branch base.

### Retomada numa worktree

A sessão está numa worktree da spec quando o `stage.sh` da largada deu a linha
`principal`: o script a dá só fora do checkout principal, e o caminho dela é o
`<principal>` daqui em diante.
Numa worktree, a retomada conduz só esta spec, e muda em três pontos:

1. **O branch base fica no checkout principal.** O `git checkout <base>` falha
   numa worktree, porque o branch base está no checkout principal. Nenhum passo
   desta execução troca de branch: o que vai ao branch base, o merge local e o
   relatório, roda no checkout principal por `git -C <principal>`, como dizem
   "Merge local" e "Relatório". O PR segue como sem worktree, da própria
   worktree.
2. **O checkout principal pronto.** Antes de cada escrita nele, e uma vez antes do
   archive, confira que ele está no branch base e sem nada fora de commit:

   ```bash
   git -C <principal> branch --show-current
   git -C <principal> status --porcelain
   ```

   Pronto é a primeira saída igual a `<base>` e a segunda vazia. Antes do archive,
   sem ele pronto, a spec não fecha nesta vez: não faça o archive, e termine a vez
   dizendo ao operador que o checkout principal precisa estar no branch base, sem
   nada fora de commit, e que ele chama o piloto de novo nesta pasta, que retoma
   do review. Antes do merge local ou do relatório, sem ele pronto, a execução
   para, como diz "Fora do caminho feliz". Em nenhum caso mexa no checkout
   principal para aprontá-lo: ele é do operador.
3. **A execução termina na spec.** Fechada ou parada a spec, e gravado o
   relatório, não volte ao passo 1: termine a vez como diz "O fim", na retomada
   numa worktree. O `roadmap.md` da worktree é o do corte do branch, sem o `Spec:`
   das specs abertas depois, e o `next` do `roadmap.sh` rodado nela não vale. A
   corrente segue quando o operador chama o piloto de novo no checkout principal.

## Corrente

Do sim, ou da largada de uma retomada, até o fim, conduza sem pausa: não pergunte
nada ao operador e não termine a vez entre uma spec e outra. O estado é o disco,
relido a cada passo, e não esta conversa. Dentro desta execução, quem decide o
próximo passo é você: quando uma skill de etapa termina, siga a corrente, sem ler o
`anvil-next`.

Guarde na conversa, para o relatório, o que cada spec deixar: as pausas que você
respondeu, as rodadas do review da spec, a saída do comando de verificação, as
pesquisas e, quando ela para, o motivo.

O laço, a partir do branch base:

1. Rode o `roadmap.sh`, com as entradas puladas nesta execução no `--skip`, se
   houver alguma:

   ```bash
   bash ~/.claude/skills/anvil-docs/scripts/roadmap.sh [--skip "nome nome"]
   ```

   Com `next: none`, vá para o fim. Senão, a entrada desta volta é a da linha
   `next`: leia a seção dela no `roadmap.md`.
2. Confira a entrada contra o código.
3. Abra a spec.
4. Escreva a spec e os tickets.
5. Implemente a spec pela `anvil-implement-spec`.
6. Confira o `PASS`.
7. Feche a spec.
8. Escreva o relatório no branch base, commite e volte ao passo 1.

A spec que não chega ao fim do passo 7 fica parada no branch dela, como diz
"Parada", e o laço segue do passo 8. Com worktree, toda spec para depois do passo
4, antes do despacho, como diz "Parada", e o laço segue do passo 8: os passos 5 a
7 são da sessão aberta na worktree dela. Só o `roadmap.sh` escolhe a próxima entrada:
uma entrada que depende, direta ou indiretamente, de outra que não está `closed`
nunca sai no `next`, e você não a começa por conta própria. Os poucos passos que
param a execução inteira estão em "Fora do caminho feliz".

### Conferir a entrada

Antes de abrir a spec, no branch base, confira a entrada contra o código atual.
Leia o `Entra:`, o `Fica de fora:` e o `Pronto quando:`, e o código que eles
citam, como arquivos, comandos e telas, como está no branch base. A pergunta é
uma só: o `Pronto quando:` ainda se cumpre fazendo o que o `Entra:` diz, sem o
que o `Fica de fora:` exclui, sobre o código que existe?

- Cumpre-se, mesmo pedindo um ajuste de detalhe: siga para abrir a spec. O ajuste
  vai para a spec, e para o relatório como "decidido sem humano".
- Não se cumpre, porque o critério pede o que o código não tem e a entrada não
  deixa fazer, ou o código já faz de outro jeito que a entrada não deixa mudar: a
  entrada para antes de nascer. Não rode o `new-spec.sh`, não escreva `Spec:` e
  não crie branch. Acrescente o nome dela à lista do `--skip` desta execução,
  escreva o relatório no branch base com a entrada, o que o critério pede, o que o
  código tem e a pergunta que o operador responde, commite-o como diz "Relatório"
  e volte ao passo 1.

Em nenhum dos casos a entrada muda: `Entra:`, `Fica de fora:` e `Pronto quando:`
são do operador, e só um grill novo os altera.

### Abrir a spec

No branch base, rode o script de spec nova, da instalação de usuário, com o
`Tipo:` e o nome da entrada. Com worktree, siga "Com worktree", abaixo, no lugar
dos passos desta seção:

```bash
bash ~/.claude/skills/anvil-to-spec/scripts/new-spec.sh --type <Tipo> --short-name <nome> --json
```

O JSON da saída dá o número, em `number`, e o branch, em `branch`, e vale sobre
qualquer previsão. O script deixa o checkout no branch novo, ainda sem commit.
Então, nesta ordem, cada passo depois do anterior, nunca em chamadas paralelas:

1. Volte ao branch base com `git checkout <base>`.
2. No `roadmap.md`, acrescente a linha `Spec: <number>` à seção da entrada, junto
   das outras chaves: logo abaixo de `Depende de:` ou, sem ela, de `Tipo:`. É a
   única mudança no roteiro.
3. Commite só o roteiro e leve o branch da spec até esse commit, voltando a ele,
   num comando só:

   ```bash
   git add docs/specs/roadmap.md && git commit -m "docs(roadmap): record spec <number> for <nome>" && git checkout -B <branch> <base>
   ```

   Em duas chamadas paralelas, o checkout pode vir antes do commit, e o `Spec:`
   cai no branch da spec, e não no branch base. O branch acabou de nascer e não tem
   commit próprio, então o `-B` só o avança. Assim o `Spec:` está no branch base
   antes de qualquer commit da spec, e o branch o contém.

#### Com worktree

Rode o mesmo script com `--worktree`:

```bash
bash ~/.claude/skills/anvil-to-spec/scripts/new-spec.sh --type <Tipo> --short-name <nome> --worktree --json
```

Ele cria o branch da spec numa worktree nova, saída do branch base, e deixa o
checkout principal no branch base. Além do `number` e do `branch`, o JSON dá o
caminho absoluto da worktree, em `worktree`: é o `<worktree>` daqui em diante, e
vale para esta spec. O script que falha, inclusive pelo `provisionar:` do projeto,
é o `new-spec.sh` que falha de "Fora do caminho feliz": a execução para, e a spec
não nasce no checkout atual por conta própria. Então, nesta ordem, cada passo
depois do anterior, nunca em chamadas paralelas:

1. No `roadmap.md` do checkout principal, acrescente a linha `Spec: <number>` à
   seção da entrada, como no passo 2 acima.
2. Commite só o roteiro no branch base e leve o branch da worktree até esse
   commit, num comando só:

   ```bash
   git add docs/specs/roadmap.md && git commit -m "docs(roadmap): record spec <number> for <nome>" && git -C <worktree> checkout -B <branch> <base>
   ```

   O número só existe depois do script, então a worktree nasce antes do `Spec:`.
   O branch dela ainda não tem commit próprio, e o `-B` só o avança até o commit
   do roteiro, sem tocar na pasta da spec nem no registro do grill que o script
   levou, que estão fora de commit. Assim a worktree parte do branch base já com o
   `Spec:`, antes de qualquer commit da spec, e o checkout principal não troca de
   branch.

### Spec e tickets

No branch da spec, carregue o `anvil-to-spec` com a entrada do roteiro como
contexto: o `Entra:` e o `Fica de fora:` são o escopo da spec, o `Pronto quando:`
é o critério de pronto dela, e o que o grill decidiu sobre a entrada também vale.
A spec cita o `Pronto quando:` como está, com os nomes de comando, arquivo ou tela
que ele traz, mesmo onde a skill evita caminho de arquivo: é por ele que a entrada
se mede, e um nome que some da spec some dos tickets. A skill publica na pasta do
branch, como o perfil do tracker manda para quem já está num branch de spec. Com a
spec escrita, commite no branch:

```bash
git add -A
git commit -m "docs(spec): add spec <number>"
```

Depois carregue o `anvil-to-tickets` sobre a spec, com o `Pronto quando:` como
critério de aceite de algum ticket, e commite os tickets do mesmo jeito, com
`docs(spec): add the tickets of spec <number>`.

Com worktree, a sessão continua no checkout principal, no branch base, e a spec
mora na worktree. A pasta da spec é `<worktree>/<spec_dir do JSON>`: as duas
skills escrevem nela, por caminho absoluto, sem rodar o `new-spec.sh` de novo e
sem a pergunta de onde a spec nasce, porque ela já nasceu. Os commits saem de
dentro da worktree, nunca do checkout principal:

```bash
git -C <worktree> add -A
git -C <worktree> commit -m "docs(spec): add spec <number>"
```

E os tickets, do mesmo jeito, com `docs(spec): add the tickets of spec <number>`.
Com os tickets commitados, a spec para antes do despacho, como diz "Parada".

As duas skills param para perguntar ao operador, como na checagem dos seams do
`anvil-to-spec` e na da granularidade do `anvil-to-tickets`. Na corrente, quem
responde é você, na mesma vez: escolha a opção que a skill recomenda ou, sem
recomendação, a mais conservadora, que mantém o que a skill propôs e não amplia o
escopo da entrada. Guarde a skill, a pergunta, a resposta e se ela era a
recomendada ou a mais conservadora. A mesma regra vale para as pausas da
`anvil-implement-spec` e das skills que ela chama, no despacho, e para as do
`archive` e do `anvil-open-pr`, no fechamento.

Se, ao escrever a spec ou os tickets, o código contradiz a entrada, siga
"Contradição com o roteiro".

### Despacho

No branch da spec, carregue a `anvil-implement-spec` e siga-a sobre a spec, como
ela é, com o mapeamento do worktree e do merger que a rule de harness da camada
omp dá. Quem conduz a execução é você: despache os subagentes que a skill manda
despachar, e não implemente, não corrija nem commite código no lugar deles. Sob o
piloto, a skill muda em quatro pontos:

1. **O branch de integração** é o branch da spec, que já existe e está no
   checkout. O passo 3 não cria outro branch nem abre PR de rascunho: o merge
   local ou o PR é do "Fechamento". O ticket que já está `resolved` no disco não
   entra no frontier; com todos `resolved`, a skill retoma do passo 7, porque o
   `resolved` de cada ticket sai antes do review e do gate da spec.
2. **O brief** de cada subagente leva a pasta da spec, o branch e a linha com o
   idioma de saída, além dos ponteiros que a skill manda passar.
3. **O gate do passo 7** roda pelo script, como diz o `PASS`, e nunca por comando
   digitado por você. Anote o `HEAD` em que ele rodou. Saindo `0`, siga para o
   passo 8. Diferente de `0`, a spec não fecha: pule o passo 8.
4. **O passo 8** confere que cada ticket de `issues/` está `Status: resolved`.
   Os tickets fecham um a um durante a execução, como dizem as diretivas, sem
   linha `Review:`, cada mudança de `Status:` commitada por você no branch da
   spec.

O passo 9, a limpeza, roda sempre, também quando a execução para antes do passo
8. Guarde para o relatório cada rodada do review como a `anvil-code-review` a
devolveu, com o fixed point e os achados, os commits da correção e o branch
`omp/task/*` de trabalho não integrado que a rule de harness manda nomear.

**Nada se decide com implementer rodando.** A skill despacha implementers em
segundo plano. Antes de qualquer decisão — esta lista, uma contradição, uma
parada, o gate ou o passo 8 —, espere com `wait` até todo implementer despachado
devolver o resultado, inclusive o que mandou mensagem no meio dizendo que está
bloqueado. Enquanto houver um vivo, não rode `git checkout`, `git restore`,
`git reset`, `git stash` nem `git clean`, não commite e não grave relatório: o
trabalho dele estaria em disco e seria perdido ou misturado. Uma mensagem de
implementer no meio da execução é informação, não resultado.

Com a skill terminada, decida pelo que a execução e o disco mostram, nesta ordem:

- **P1 aberto na rodada 2**: siga "Pesquisa antes de travar".
- **Gate saindo diferente de `0`**: siga "Pesquisa antes de travar".
- **Ticket que não fechou**: o implementer dele parou sem terminar, com erro ou
  cancelado, ou o ticket ficou sem `Status: resolved` depois do passo 8. Leia o
  que o implementer devolveu e o `## Comments` do ticket. Uma afirmação de que o
  pedido é impossível pelo comportamento de uma ferramenta, biblioteca, API ou
  formato é pergunta de fato, e segue "Pesquisa antes de travar" antes de qualquer
  contradição. Uma contradição entre o código e a entrada que não depende de fato
  público segue "Contradição com o roteiro"; o resto para a spec, como diz
  "Parada".
- **Todo ticket `resolved`**: siga para o `PASS`.

### `PASS`

A spec só fecha com `PASS`, que é, tudo junto:

- todo ticket de `issues/` com `Status: resolved`, lido do disco;
- o bloco de `## Comando de verificação`, rodado pelo script na
  operação `run`, saindo `0`. O script roda o bloco da raiz do projeto, imprime a
  saída do comando e, por último, a linha `exit:` com o código dele. Antes, a
  operação `check` imprime o comando que vai para o relatório:

  ```bash
  bash ~/.omp/agent/skills/anvil-auto/verification.sh check
  bash ~/.omp/agent/skills/anvil-auto/verification.sh run
  ```

  Rode o bloco só pelo script, e nunca um comando digitado por você. Uma linha
  `refusal:` no lugar da linha `exit:` conta como o comando saindo diferente de
  `0`. Vale o gate do "Despacho" quando, desde o `HEAD` em que ele rodou, só
  mudou a pasta `issues/` da spec, o que `git diff --name-only <HEAD do gate> HEAD`
  mostra; senão, e na retomada que chega aqui sem gate desta execução, rode o
  script aqui.

A linha `Review:` não entra no `PASS`: o review da spec não deixa registro em
disco, e o que vale dele é o resultado da execução. Guarde o comando, a saída e a
linha `exit:` para o relatório. O `PASS` é o que o disco e a execução mostram, e
não o que um implementer disse. Com os tickets em ordem e o comando saindo
diferente de `0`, siga "Pesquisa antes de travar". Nos outros casos, sem `PASS`,
a spec fica parada, como diz "Parada".

### Fechamento

Com `PASS`, no branch da spec, carregue o `anvil-docs` no verbo `archive` e
commite o que ele moveu e escreveu. Na retomada numa worktree, confira antes o
checkout principal, como diz "Retomada numa worktree":

```bash
git add -A
git commit -m "docs(spec): archive spec <number>"
```

Antes de toda volta ao branch base no fechamento, confira a árvore: no merge
local, logo depois do commit do archive; no PR, depois do push da linha `PR:`.
Rode `git status --porcelain`. Com qualquer linha na saída, a execução para, como
diz "Fora do caminho feliz", com os arquivos no motivo: não volte ao branch base,
não faça o merge e não mexa nesses arquivos. O que o archive ou o `anvil-open-pr`
deixou fora de commit iria para o branch base com você. Numa worktree não há volta
ao branch base, e a árvore conferida nos mesmos pontos é a da worktree.

O fechamento segue as rules e o forge do projeto. Rode o resolvedor, da instalação
de usuário, o mesmo que deu o branch base na largada:

```bash
bash ~/.claude/skills/anvil-docs/scripts/resolve-git.sh
```

Ele dá os valores que resolveu e uma linha `refusal: <campo>: <motivo>` por
recusa. Decida, nesta ordem, e pare na primeira que decide:

1. Com `remote: none`, o projeto não tem remoto, e a spec fecha por merge local.
2. Leia a seção de fechar a spec do perfil do tracker,
   `docs/agents/issue-tracker.md`, e cada arquivo de `.claude/rules/` inteiro, com
   o `read`, e não por busca de palavra: a rule pode dizer isso de muitos jeitos,
   num trecho sobre o fluxo git ou o fechamento. Quando uma rule diz que o projeto
   fecha sem PR, ou o perfil não tem o passo `/anvil-open-pr`, a spec fecha por
   merge local, sem consultar o forge: as linhas `forge:` e `refusal: forge:` não
   contam.
3. Senão, o forge decide. Com uma linha `refusal: forge:`, a spec fica parada, como
   diz "Parada", com essas linhas no motivo, copiadas como estão: elas dizem o que
   declarar ou corrigir. Com `forge: nenhum`, a spec fecha por merge local, mesmo
   que o perfil do tracker fale de PR: um remoto sem forge não tem onde abrir o PR.
   Com `forge: github` ou `forge: gitea`, ela fecha por PR.

A guarda de merge confere o `git merge`, o `gh pr create` e o `tea pr create` como
confere os do operador, e um bloqueio dela é recusa, não sucesso: a spec fica
parada, como diz "Parada". Ela não tem contorno: nenhum outro verbo leva o branch
para o branch base, como `git pull`, `git rebase`, `git reset` ou
`git cherry-pick`, e nada de `--no-verify`.

#### Merge local

Na retomada numa worktree, todo comando desta seção, inclusive os de "Conferir o
merge", roda no checkout principal: o `git checkout <base>` não roda, porque o
checkout principal já está no branch base, conferido antes do merge, e cada outro
comando `git` leva o `-C <principal>`, como `git -C <principal> merge --no-ff
--no-edit <branch>`. O script do comando de verificação roda da raiz do
repositório em que é chamado, então a conferência o chama de lá:
`(cd <principal> && bash ~/.omp/agent/skills/anvil-auto/verification.sh run)`, e
o mesmo para o `check`. O índice em conflito é o `<principal>/docs/index.md`.

Com a árvore limpa, vá ao branch base e confira se ele tem commits que o branch
da spec não tem:

```bash
git checkout <base>
git rev-list --count <branch>..<base>
```

Com `0`, o branch base não andou desde o corte do branch, e o `PASS` já rodou
sobre a árvore que o merge dá. Mescle sem conferir de novo:

```bash
git merge --no-ff --no-edit <branch>
```

Com mais de `0`, o branch base andou, como quando uma spec irmã fechou depois do
corte, e o `PASS` do branch não rodou sobre o código dela. Prepare o merge sem
commitá-lo e siga "Conferir o merge":

```bash
git merge --no-ff --no-commit <branch>
```

A guarda confere esse `git merge` como confere o outro, e passa, porque a spec já
está arquivada no branch. O `git commit` que conclui o merge não é verbo de merge.

Com o merge parado em conflito, liste os arquivos com
`git diff --name-only --diff-filter=U`. Se o único é `docs/index.md`, gere o
índice de novo pelo verbo `index` do `anvil-docs`. O bloco custom é o único
trecho escrito à mão, e nenhum lado o perde: leia o do branch base, em
`git show HEAD:docs/index.md`, e o do branch da spec, em
`git show MERGE_HEAD:docs/index.md`. Iguais, o bloco fica como está; com um deles
vazio, vale o outro; diferentes, o bloco novo traz o texto do branch base e, depois
dele, o do branch. Depois:

```bash
git add docs/index.md
```

No merge preparado com `--no-commit`, siga "Conferir o merge" com o índice já
resolvido; no outro, conclua o merge com `git commit --no-edit`.

Com qualquer outro arquivo na lista, o conflito não é seu: aborte o merge com
`git merge --abort`, sem resolver nada, e a spec fica parada, como diz "Parada",
com os arquivos em conflito no motivo.

##### Conferir o merge

Com o merge preparado e sem conflito aberto, no branch base, rode a verificação
sobre o estado combinado pelo script do comando, como no `PASS`, com `check` e
depois `run`. A conferência sai `0` com a linha `exit: 0`; uma linha `refusal:`
conta como diferente de `0`.

Guarde o comando, a saída e a linha `exit:` para o relatório, junto dos do `PASS`.

Saindo `0`, conclua o merge com a mensagem padrão:

```bash
git commit --no-edit
```

Saindo diferente de `0`, esta spec e o que já fechou no branch base não passam
juntos. Aborte o merge, sem corrigir nada:

```bash
git merge --abort
```

A spec fica em parada no fechamento, como diz "Parada". É parada por
decisão: sem pesquisa e sem rodada extra. Na seção dela no relatório, o `Estado:`
diz que a verificação falhou sobre o merge com o branch base, e a seção do
comando de verificação leva a saída da conferência. Em "o
que ainda espera decisão", a pergunta é qual spec cede: esta ou as que fecharam
no branch base depois do corte, as que a saída aponta.

#### PR

Antes de levar o branch ao remoto, confira o que o PR pede. Rode o resolvedor com
`--pr`, que no Gitea procura também o login do `tea`:

```bash
bash ~/.claude/skills/anvil-docs/scripts/resolve-git.sh --pr
```

Com qualquer linha `refusal:`, de branch base, forge ou login, a spec fica parada,
como diz "Parada", sem `git push` e sem `pr create`. O motivo são essas linhas,
inteiras e copiadas como estão, com o `refusal: <campo>:` do começo, porque elas
dizem o que declarar ou corrigir, como o `tea login` que falta. No relatório, elas
vão no próprio `Estado:` da spec, e não num resumo delas:

```text
- Estado: parada no branch: resolvedor com --pr, antes do push: <cada linha refusal:, como veio>
```

Sem recusa, guarde o `<base>`, o `<repo>` e, no Gitea, o `<login>` que ele deu.

Leve então o branch ao remoto, abra o PR pelo `anvil-open-pr` e pare ali, sem
merge. O remoto é o `origin`, o que o resolvedor leu:

```bash
git push -u origin <branch>
```

Numa retomada da spec parada depois do push, o branch já está no remoto, e a ordem
é a mesma: o resolvedor com `--pr`, este `git push -u`, que não muda nada no
remoto, e o `anvil-open-pr`. O `git push -u` que não sai `0` deixa a spec parada,
como diz "Parada", com a saída dele no motivo.

No branch da spec, carregue o `anvil-open-pr` e siga-o, com uma mudança: o Step 0
dele usa o `<base>`, o `<repo>` e o `<login>` que você conferiu antes do push, e
não roda o resolvedor de novo, como no Step 6 do `anvil-open-fast-pr`. Ele abre o
PR no forge do resolvedor, com o `gh` ou o `tea`. As pausas dele seguem a regra das
pausas, e a base do PR é o branch base, de onde a corrente parte.

A URL do PR é a que o `pr create` imprime saindo `0`. O `pr create` que sai
diferente de `0` não deu URL, e nenhuma URL se monta à mão. Quando a skill para
sem devolver a URL, por CLI sem autenticação, erro do `pr create` ou outra recusa
dela, o `git push -u` já saiu `0`, e o branch está no remoto sem PR. A spec fica
em parada no fechamento, como diz "Parada", e o `Estado:` dela no relatório diz
onde o branch ficou, com o passo e o motivo da skill:

```text
- Estado: parada no branch, publicado em origin sem PR: <passo e motivo>
```

Em "o que ainda espera decisão", a pergunta é se o operador corrige `<motivo>` e
abre o PR ou apaga `origin/<branch>`. A decisão é dele: não apague o branch remoto,
nem com `git push --delete`, nem com outro comando.

Depois que a skill commita a linha `PR:` nos tickets, leve esse commit ao remoto
com `git push`, e guarde a URL do PR.

Não faça o merge, nem o do PR nem um local: a revisão do PR é do operador. A
entrada fica `stopped` até o merge do PR, e as que dependem dela esperam. Confira a
árvore, como diz "Fechamento", e, limpa, volte ao branch base com
`git checkout <base>` e siga para o relatório, com o PR em "o que ainda espera
decisão". Numa worktree, siga para o relatório sem trocar de branch.

### Contradição com o roteiro

Uma contradição entre o código e a entrada pode aparecer depois que a spec nasceu:
ao escrever a spec ou os tickets, ou num ticket que não fechou, no que o
implementer dele devolveu ou registrou no `## Comments` sobre o que a
implementação mostrou de errado na spec. Ela segue a régua da conferência da
entrada:

- Com o `Pronto quando:` ainda cumprível, adapte dentro da spec: a `spec.md` e os
  tickets, nunca o roteiro. Commite a adaptação no branch, com
  `docs(spec): adapt spec <number> to <o que mudou>`, e registre em "Decidido sem
  humano" o que mudou e por quê. O ticket que não fechou por causa dela volta uma
  vez à `anvil-implement-spec`, do passo 4, como diz "Abrir a rodada" para o
  ticket que não fechou, sem pesquisa e sem a linha da rodada a mais.
- Com o critério incumprível, a spec fica parada, como diz "Parada", e a
  contradição vai para "o que ainda espera decisão". Um critério que só parece
  incumprível por uma afirmação de fato público — "a API não permite", "o formato
  não suporta" — ainda não é contradição: é o implementer bloqueado por fato
  desconhecido, e segue "Pesquisa antes de travar"; só vira contradição se a
  pesquisa a confirmar. A contradição achada antes de os tickets
  estarem completos, ao escrever a spec ou os tickets, ela deixa o rascunho fora de
  commit. Commite no branch da spec o que você escreveu na pasta dela, só essa
  pasta, e só então siga a "Parada":

  ```bash
  git add docs/specs/<pasta>
  git commit -m "docs(spec): stop spec <number> at a draft"
  ```

  Com worktree, o mesmo commit sai de dentro dela, com `git -C <worktree>` nos
  dois comandos. Sem nada novo na pasta, não há o que commitar.

### Pesquisa antes de travar

Antes de deixar uma spec parada por motivo técnico, pesquise em fontes primárias:
a parada pode ser falta de uma informação pública. São três as paradas técnicas:

- **P1 na rodada 2**: a `anvil-implement-spec` terminou com P1 aberto na rodada 2
  do review da spec;
- **verificação que falha**: o gate do "Despacho" ou o comando do `PASS` sai
  diferente de `0`;
- **implementer bloqueado por fato desconhecido**: o ticket que não fechou porque
  o implementer parou, no que devolveu ou no `## Comments` do ticket, numa
  pergunta que uma fonte pública responde, como o comportamento de uma
  ferramenta, de uma biblioteca, de uma API ou de um formato. Inclui o
  implementer que declara o pedido impossível por esse comportamento. A pergunta
  sobre o que o operador quer é decisão.

A parada por decisão não pesquisa e vai direto para "Parada": o PR aberto, a
contradição com o roteiro que não depende de fato público, a decisão aberta do
`map.md`, o merge bloqueado pela guarda,
abortado por conflito ou abortado pela conferência do merge, e o ticket que não
fechou sem pergunta de fato.

A rodada a mais é uma só por spec, em qualquer execução, e o registro dela é o
disco: a linha `- Rodada a mais: aberta` na `## Conclusão` de uma pesquisa da
spec. A spec que já tem essa linha não recebe outra rodada, e a parada seguinte
dela não pesquisa: a spec fica parada.

#### Pesquisar

O arquivo da pesquisa fica na pasta da spec, no branch dela:
`docs/specs/<pasta>/discovery/research-<parada>.md`, com `p1`, `verification` ou
`ticket-<NN>` no lugar de `<parada>`, e `-2`, `-3` no fim do nome quando o
arquivo já existe.

Carregue o `anvil-research` e siga-o. O agente que ele manda abrir é um item do
`task`, com o agente padrão, e você espera o resultado antes de seguir: a corrente
depende dele. O brief leva:

- a pergunta: o que explica a falha, e o que a corrige;
- o material da parada: do P1 na rodada 2, o P1 como a rodada 2 o devolveu, com a
  consequência, os achados da rodada 1 e os caminhos dos tickets; da verificação,
  o comando, a saída, a linha `exit:` e os caminhos dos tickets da spec; do
  implementer bloqueado, o caminho do ticket e a pergunta dele;
- as fontes: primárias e na web, como documentação oficial, código-fonte,
  especificação e API de primeira mão, cada afirmação com a URL que a sustenta;
- o caminho do arquivo, e que o agente grava só esse arquivo, sem commitar;
- que o arquivo termina nesta seção, preenchida:

  ```markdown
  ## Conclusão

  - Fonte que explica a falha: <URL> | nenhuma
  - Correção: <o que mudar, numa frase> | nenhuma
  ```

- o idioma de saída, o de comunicação das rules.

Se o agente voltou sem gravar o arquivo, grave você o que ele devolveu no mesmo
caminho, com a mesma `## Conclusão`. Commite no branch da spec:

```bash
git add docs/specs/<pasta>/discovery/<arquivo>
git commit -m "docs(spec): record the research on <the round 2 P1 | the verification | ticket NN> of spec <number>"
```

O passo do card do `anvil-research` vale também quando é você quem grava o
arquivo: uma vez por arquivo, rode da raiz do projeto
`bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" docs/specs/<pasta>/discovery/<arquivo>`.

#### Decidir a rodada

Leia a `## Conclusão`. A rodada a mais só abre com as quatro condições, conferidas
nesta ordem, e a primeira que falta é o motivo de não abrir:

1. **Correção apontada.** A conclusão traz a fonte que explica a falha e a
   correção. Sem uma das duas, não há rodada.
2. **Evidência nova.** A fonte ainda não está na spec nem nos tickets:
   `grep -lF '<URL>' docs/specs/<pasta>/spec.md docs/specs/<pasta>/issues/*.md`
   não acha nada. Fonte já citada não é nova.
3. **Sem laço.** As rodadas 1 e 2 do review da spec nesta execução não mostram
   dois dos sinais de laço de `docs/agents/verification.md`: a rodada N+1 acha o
   que a rodada N criou; a classe dos achados desce em vez de subir; nenhum achado
   nomeia uma decisão que muda; mesmo custo por rodada, achado menor. Sem as duas
   rodadas nesta execução, não há rodada com que comparar, e nenhum sinal está
   presente. Com dois sinais, a rodada não abre mesmo com evidência, e o motivo
   nomeia os dois.
4. **Uma só.** Nenhuma pesquisa da spec tem a linha da rodada aberta:
   `grep -l '^- Rodada a mais: aberta' docs/specs/<pasta>/discovery/research-*.md`
   não acha nada.

Sem rodada, a spec fica parada, como diz "Parada". O relatório leva o arquivo e o
motivo, e a pergunta de "o que ainda espera decisão" cita o arquivo.

#### Abrir a rodada

A rodada a mais é a exceção declarada ao ADR-0010 do anvil, o que fecha a
verificação em duas rodadas, e a declaração fica na pesquisa, e não no ticket:

1. Acrescente ao fim da `## Conclusão` da pesquisa:

   ```markdown
   - Rodada a mais: aberta pelo piloto: <a fonte e o que ela explica da falha>.
   ```

   Commite no branch da spec com
   `docs(spec): open the extra round of spec <number>`.
2. Volte à `anvil-implement-spec` do ponto em que ela parou, com o caminho da
   pesquisa como ponteiro no brief de cada subagente que ela abrir. O "Despacho"
   vale como está:
   - P1 na rodada 2, ou verificação que falha: do passo 7, com um implementer
     novo que corrige o que a pesquisa aponta e o P1 aberto ou a falha da
     verificação, e uma rodada 3 da `anvil-code-review` só sobre o diff dessa
     correção, com o `HEAD` de antes dela como fixed point e o P1 ou a falha a
     remedir. P1 aberto na rodada 3 para a execução, como na rodada 2. Depois vêm
     o gate e o passo 8; com os tickets já `resolved`, o passo 8 não muda nada;
   - ticket que não fechou: do passo 4, para esse ticket e os que dependem dele.
     O que a execução já integrou no branch não volta ao frontier, e a skill segue
     até o fim, com o passo 7 como ela o descreve.
3. Com a skill terminada, decida como no fim do "Despacho". Com a spec parada de
   novo, a parada não pesquisa, pela linha da rodada aberta, e a spec fica parada.

### Parada

A spec que não fecha sozinha fica aberta no branch dela, e a corrente segue. Para
aqui a spec que:

- termina a `anvil-implement-spec` com P1 aberto na rodada 2, com o gate saindo
  diferente de `0` ou com ticket que não fechou, depois da pesquisa quando a
  parada é técnica;
- não tem `PASS`, depois da pesquisa quando o que falha é o comando de
  verificação;
- esbarra numa contradição incumprível, ou numa decisão aberta do `map.md`;
- fica em parada no fechamento, já arquivada no branch e sem chegar ao branch
  base: o forge que o resolvedor recusa, a recusa do resolvedor com `--pr`, antes
  do push, a parada do `anvil-open-pr`, o merge bloqueado pela guarda, o merge
  abortado por conflito fora do `docs/index.md` ou pela conferência do merge, ou o
  PR aberto, à espera do merge do operador;
- nasceu numa worktree, com worktree na resposta do sim, e tem a spec e os tickets
  commitados nela: ela para antes do despacho.

Depois disso, não faça archive nem merge dela e não mexa no que está commitado no
branch. Confira com `git status --porcelain` que a árvore está
limpa: com linha na saída, a execução para, como diz "Fora do caminho feliz". Com a
árvore limpa, volte ao branch base com `git checkout <base>`, se ainda não está
nele, e siga para o relatório. Guarde para ele o passo em que a spec parou, o
motivo, como o P1 da última rodada do review, a saída do gate ou do comando de
verificação, e a pergunta que a destrava.

A spec que nasceu numa worktree para com o checkout principal no branch base, e a
árvore conferida é a da worktree, com `git -C <worktree> status --porcelain`: não
há volta ao branch base. Na parada antes do despacho, guarde para o relatório a
pasta da worktree e o handoff: abrir uma sessão do omp nessa pasta e chamar o
`/skill:anvil-auto`, que retoma a spec, a implementa, fecha só ela e termina. Na
retomada numa worktree, a sessão já está na worktree, e não há volta ao branch
base.

Na volta ao passo 1, o `roadmap.sh` dá a entrada como `stopped` ou `open`, e
nenhuma entrada que depende dela entra no frontier: a corrente segue pelas que não
dependem. A spec parada antes do despacho, numa worktree, sai como `open`, com
ticket a despachar.

### Relatório

Escreva `docs/specs/report.md` no branch base, a cada fronteira de spec: depois do
merge local; quando a spec fica parada ou com o PR aberto, já de volta ao branch
base; e quando uma entrada para antes de nascer, na conferência. Rode o
`roadmap.sh` e escreva o arquivo inteiro, com tudo o que a execução fez até ali,
no idioma de comunicação das rules. Há um relatório por execução: o primeiro desta
execução substitui o da anterior, que fica no git. Commite só ele:

```bash
git add docs/specs/report.md
git commit -m "docs(report): record <nome da entrada> in the autopilot report"
```

Na retomada numa worktree, o relatório é o do checkout principal,
`<principal>/docs/specs/report.md`, escrito por caminho absoluto depois de
conferido o checkout principal, como diz "Retomada numa worktree", e commitado
nele com `git -C <principal>` nos dois comandos acima. Ele não substitui o
relatório que já está lá, que guarda as pastas das outras specs paradas em
worktree: reescreva só a seção da entrada, o "Onde a corrente parou" e o "O que
ainda espera decisão", e mantenha o resto como está. Sem relatório no checkout
principal, escreva-o inteiro, como numa execução nova.

Depois de cada commit do relatório, rode da raiz do projeto o script do card do
Iron com ele; na retomada numa worktree, com o caminho absoluto do relatório do
checkout principal, `<principal>/docs/specs/report.md`, para que o card seja o do
checkout principal:

```bash
bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" docs/specs/report.md
```

O relatório tem esta forma, com uma seção de segundo nível por entrada tocada na
execução, na ordem, e as seções sem conteúdo ficam com "nenhum":

````markdown
# Relatório do piloto automático

Roteiro: `docs/specs/roadmap.md`, <confirmado no commit <commit do sim> | execução retomada no branch <branch>, na etapa <next do stage.sh>>.
Specs: <no checkout atual | cada uma na sua worktree, parada antes do despacho>.

## <nome da entrada> — spec <number>

- Estado: <fechada, com merge local no `<base>` | PR aberto, <URL>, à espera do merge | parada no branch: <passo e motivo> | parada no branch, publicado em origin sem PR: <passo e motivo> | parada antes do despacho, na worktree>
- Branch: `<branch>`
- Worktree: <`<worktree>`; para implementar, abra uma sessão do omp nessa pasta e chame `/skill:anvil-auto`, que retoma a spec, fecha só ela e termina | nenhuma>

### Pausas respondidas pelo piloto

- `anvil-to-spec` — <pergunta> Resposta: <resposta> (<recomendada pela skill | a mais conservadora>).

### Tickets

- `<caminho do ticket>` — Status: <status>

### Review da spec

- Rodada 1, fixed point `<sha>`: <cada achado com a classe e a consequência, como a `anvil-code-review` o devolveu | nenhum>
- Correção: <os commits do implementer que corrigiu | nenhuma>
- Rodada 2, fixed point `<sha>`: <cada achado com a classe e a consequência | nenhum>
- <com a rodada a mais, a correção e a rodada 3 do mesmo jeito>

### P1 aberto na última rodada

nenhum

### Branches `omp/task/*` que ficaram

nenhum

### Comando de verificação

```text
$ <comando>
<saída>
exit: 0
```

### Pesquisas

- `<caminho do arquivo>` — parada: <P1 na rodada 2 | gate ou comando de verificação saindo <exit> | ticket NN que não fechou: <a pergunta>>. Rodada a mais: <aberta, com o desfecho dela | não aberta: <sem fonte ou sem correção | sem evidência nova | sinais de laço: <os dois> | a spec já teve a rodada a mais, pela linha em <arquivo>>>

### Decidido sem humano

- <o que você decidiu sozinho, fora das pausas, e por quê>

## <nome da entrada> — parada antes da spec

- Estado: pulada nesta execução, sem `Spec:` e sem branch
- Contradição: <o que o Pronto quando pede e o que o código tem>

## Onde a corrente parou

<cada entrada que não fechou, com o estado e o motivo do roadmap.sh e, se ela parou nesta execução, a causa do `Estado:` da seção dela, como o PR aberto ou o merge abortado, porque o motivo do script não diz a causa; e as entradas que esperam por ela; depois, a entrada da linha next, que vem a seguir, ou, com next: none, que a corrente terminou sem entrada desbloqueada>

## O que ainda espera decisão

- <cada item como pergunta: o que destrava cada spec parada, cada PR aberto e cada contradição; a da parada técnica cita o arquivo da pesquisa e, havendo, o ticket; a do branch publicado em origin sem PR pergunta se o operador corrige o motivo e abre o PR ou apaga `origin/<branch>`; a da spec parada antes do despacho, numa worktree, pergunta se o operador abre a sessão do omp na pasta dela e chama `/skill:anvil-auto`>?
````

## O fim

Com `next: none` no passo 1, a corrente terminou. Diga ao operador, pelo
relatório: as specs que fecharam, cada uma com o branch e o merge no branch base;
as que ficaram com PR aberto, com a URL; as que ficaram paradas, com o branch e o
motivo; com worktree, as paradas antes do despacho, cada uma com a pasta da
worktree e o handoff para ela; as entradas paradas antes de nascer; e o caminho do
relatório e o commit dele.
Termine a vez oferecendo um grill novo, com a lista de "o que ainda espera decisão"
do relatório como pauta. A oferta é a última coisa da vez. Sem nenhuma entrada
tocada nesta execução, não há relatório novo: diga que nenhuma entrada estava
desbloqueada e ofereça o grill do mesmo jeito.

Aceita a oferta, volte à entrada, no branch base, que edita o mesmo roteiro e
começa uma execução nova. Recusada, pare.

### Na retomada numa worktree

A execução termina com o relatório da spec gravado no checkout principal, sem
voltar ao passo 1 e sem oferecer grill. Diga ao operador como a spec terminou:
fechada, com o merge local no branch base feito no checkout principal; com o PR
aberto, com a URL; ou parada, com o motivo. Diga o caminho do relatório e o commit
dele, e que a corrente segue quando ele chama o piloto de novo no checkout
principal, `<principal>`. A worktree fica no disco: removê-la é escolha do
operador. Essa é a última coisa da vez.

## Fora do caminho feliz

Poucos passos param a execução inteira, porque depois deles o estado que a
corrente leria não é confiável: uma recusa do `roadmap.sh`, o `new-spec.sh` que
falha, caminho fora de commit quando a spec para ou fecha, a volta ao branch
base que não sai e, na retomada numa worktree, o checkout principal fora do branch
base ou com algo fora de commit, antes do merge local ou do relatório. Nesse caso,
não faça archive nem merge, não contorne a guarda e não mexa no que ficou fora de
commit. Termine a vez dizendo ao operador a entrada, o passo, o motivo, o branch
em que a execução ficou e o que está commitado nele.

## Nunca

- Escrever arquivo, carregar o grill ou commitar antes de a largada passar.
- Commitar, criar branch ou rodar o `new-spec.sh` antes do sim, fora de uma
  retomada.
- Mostrar para confirmação um roteiro que o `roadmap.sh` recusa, ou que perdeu uma
  entrada inacabada sem o abandono explícito dela.
- Tirar uma entrada inacabada do roteiro sem a resposta do operador sobre ela.
- Escrever `Spec:` fora do passo que abre a spec da entrada, ou mudar o nome ou o
  `Spec:` de uma entrada que fica.
- Editar o `Entra:`, o `Fica de fora:` ou o `Pronto quando:` de uma entrada, nem
  para adaptar a uma contradição.
- Usar um anexo de fora do repositório antes de ele estar em `docs/discovery/`.
- Guardar, commitar ou descartar o que o operador deixou fora de commit na largada.
- Perguntar ao operador entre o sim, ou a largada de uma retomada, e o fim, ou ler
  o `anvil-next` dentro da execução.
- Começar uma entrada que não saiu no `next` do `roadmap.sh`.
- Fazer archive ou merge sem `PASS`, ou contornar a guarda de merge.
- Concluir o merge preparado sem a conferência do merge saindo `0`.
- Pesquisar numa parada por decisão, ou deixar uma spec parada por motivo técnico
  sem a pesquisa dela.
- Abrir rodada a mais sem fonte e correção, sem evidência nova, com dois sinais de
  laço, ou numa spec que já tem a linha `- Rodada a mais: aberta` numa pesquisa.
- Implementar, corrigir ou commitar código no lugar dos implementers da
  `anvil-implement-spec`, ou gravar linha `Review:` num ticket.
- Decidir, reverter arquivos, commitar ou gravar relatório com implementer ainda
  rodando.
- Deixar uma spec parada por "impossível" de implementer sem a "Pesquisa antes de
  travar", quando a impossibilidade é afirmação de fato público.
- Resolver conflito de merge fora do `docs/index.md`, ou fazer o merge de um PR.
- Trocar de branch fora dos passos da corrente: a volta ao branch base depois do
  `new-spec.sh`, o `git checkout -B` do branch recém-criado, ou o
  `git -C <worktree> checkout -B` dele, com worktree, a ida ao branch base para o
  merge e a volta ao branch base depois de uma parada ou do PR aberto. Numa
  worktree, nenhum desses passos troca o branch do checkout principal.
- Com worktree, despachar implementers na sessão do checkout principal, ou
  escrever e commitar a spec e os tickets fora da worktree da spec.
- Na retomada numa worktree, seguir a corrente depois do fechamento da spec, ou
  mexer no checkout principal para aprontá-lo.
- Apagar o branch remoto, com `git push --delete` ou outro comando, nem o da spec
  parada com o branch publicado em `origin` sem PR.
