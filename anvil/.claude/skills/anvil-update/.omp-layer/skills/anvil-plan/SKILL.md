---
name: anvil-plan
description: Conduz o planejamento de uma spec do anvil no omp, na mesma janela, por grill, to-spec e to-tickets. Entre uma etapa e outra propõe a próxima ou um desvio, e só carrega com o sim do operador.
argument-hint: "o pedido inicial, que vai para o grill"
disable-model-invocation: true
---

# Condutor do planejamento

O operador chamou esta skill para ir do pedido aos tickets sem precisar saber a
ordem das etapas nem quando desviar. Você conduz. Cada etapa é uma skill do anvil,
e quem faz o trabalho dela é a própria skill, com as pausas que ela tem. Carregar
uma skill é lê-la com o `read` em `skill://<nome>` e segui-la.

Tudo acontece nesta janela, porque a etapa seguinte precisa do que a anterior
discutiu. Não abra subagente para uma etapa, não compacte e não sugira `/compact`,
`/handoff` nem sessão nova antes do fim.

## Onde o planejamento está

Comece sempre por aqui, com argumento ou sem, antes de dizer qualquer coisa ao
operador. O script é o `~/.omp/agent/skills/anvil-plan/stage.sh`, da instalação
de usuário. No diretório em que a sessão está, que é a raiz do projeto, rode sem
`cd`:

```bash
bash ~/.omp/agent/skills/anvil-plan/stage.sh
```

Se a spec desta conversa nasceu numa worktree da spec, porque o operador a
escolheu na `anvil-to-spec`, a sessão continua no checkout principal, no branch
base, e lá o script não acha a spec. Passe a ele o caminho do campo `worktree` da
saída do `new-spec.sh`, ainda sem `cd`:

```bash
bash ~/.omp/agent/skills/anvil-plan/stage.sh <worktree>
```

Toda chamada do script daqui em diante, inclusive a do fim, é essa. O script lê
a spec na worktree e sabe, pela pasta de onde foi chamado, que a sessão está em
outra.

O script lê o branch e a pasta da spec e devolve as linhas `spec`, `next`,
`reason` e `do`. A etapa não fica gravada em lugar nenhum. Ela sai do disco, pelo
script, e desta conversa. A linha `do` diz o que fazer, e ela vale sobre o que
parecer óbvio na conversa. Em detalhe, pela linha `next`:

- `next: refused`: o projeto não tem o perfil `docs/specs` do tracker, e o
  condutor não sabe onde a spec mora. Mostre ao operador a linha `reason` e pare.
  Não carregue nada, nem o grill quando veio um pedido no argumento, e não se
  ofereça para fazer o trabalho por conta própria: o fluxo segue à mão, como a
  linha diz.
- `next: end`: os tickets de implementação existem. Vá para o fim.
- `next: none`: a spec deste branch está arquivada. Diga isso ao operador e pare,
  porque um planejamento novo começa num branch sem spec.
- `next: anvil-to-tickets`, `next: anvil-to-spec` ou `next: anvil-wayfinder`: é uma
  retomada. Diga ao operador qual é a spec e o motivo, pelas linhas `spec` e
  `reason`, e proponha a skill do `next`, como na seção seguinte. Nesta vez, não
  leia a skill proposta, nem a spec, nem os tickets. A proposta termina a vez, e a
  skill só é carregada depois do sim.
- `next: anvil-grill`: não há spec no branch, e a conversa decide.
  - Se o grill já rodou nesta conversa e o operador confirmou o entendimento,
    proponha `anvil-to-spec`.
  - Se o grill começou nesta conversa e o operador ainda não confirmou o
    entendimento, siga o grill do ponto em que ele parou, sem proposta.
  - Se veio um pedido no argumento e o grill ainda não rodou nesta conversa,
    carregue `anvil-grill` já e dê a ele o pedido como ponto de partida. Chamar a
    skill com o pedido é o sim do operador para o grill.
  - Se não veio pedido e a conversa não tem nada do planejamento, peça o pedido e
    pare.

Com `next` diferente de `anvil-grill`, um pedido no argumento que não é a spec que
o script achou é um pedido novo. Diga isso ao operador e pare. Um pedido novo
começa num branch sem spec, e trocar de branch é escolha dele.

## A proposta

Uma etapa acaba quando a pausa final dela fecha:

- `anvil-grill`, quando o operador confirma que chegaram a um entendimento comum;
- `anvil-to-spec`, quando a spec está publicada;
- `anvil-to-tickets`, quando os tickets estão publicados.

As pausas do meio, como a rodada de perguntas do grill, a checagem dos seams do
to-spec e a da granularidade do to-tickets, são da skill carregada. Espere o
operador e siga a skill, sem proposta.

Quando uma etapa acaba, termine a sua vez com a proposta:

1. A próxima etapa, na ordem `anvil-grill`, `anvil-to-spec`, `anvil-to-tickets`,
   com uma frase sobre o que ela faz.
2. Um desvio, se um sinal da tabela abaixo apareceu, com o sinal que você viu.
3. A pergunta: pode carregar?

A proposta é a última coisa da sua vez. Não carregue a skill proposta, não rode o
script dela e não comece o trabalho dela antes da resposta. A resposta decide:

- sim: carregue a skill e siga;
- não: pare sem carregar nada, e diga que `/skill:anvil-plan` de novo retoma de onde
  o planejamento está;
- outra coisa, como uma pergunta ou uma correção: responda, e a proposta continua
  aberta.

## Desvios

| Sinal | Desvio |
|---|---|
| um fato que ninguém na conversa sabe e que o repositório não responde, como uma API de terceiro ou uma norma | `anvil-research` |
| uma pergunta que só se responde vendo rodar, como um modelo de estado ou o comportamento de uma tela | `anvil-prototype` |
| uma decisão que depende de alguém que não está na conversa | `anvil-to-questionnaire` |
| trabalho grande demais para uma spec, com decisões que dependem umas das outras em cadeia | `anvil-wayfinder` |
| uma tela no pedido sem o fluxo ou o método de design decidido | `anvil-ui` |
| a forma dos módulos em aberto: tipos, assinaturas, fronteiras | `anvil-architect` |

Um sinal que aparece no meio do grill trava uma pergunta. Proponha o desvio no fim
da rodada, ao lado das perguntas que não dependem dele. O desvio só é carregado com
o sim, como uma etapa.

O sinal nunca é o sim, nem quando o operador diz que só decide vendo rodar,
pesquisando ou perguntando a alguém. A fala dele descreve a necessidade. Quem
nomeia o desvio é a proposta, e só a resposta a ela carrega a skill.

Quando o desvio termina, proponha voltar à etapa de onde saiu, pelo nome dela. Com
o sim, siga a skill dessa etapa do ponto em que ela parou.

## O fim

Com os tickets publicados, rode o script de novo. Com `next: end`, o planejamento
acabou. Mostre ao operador a linha `handoff` do script, que diz `/clear` e depois
`/skill:anvil-implement-spec` com a pasta da spec, sem executar nenhum dos dois. O
`/clear` vem antes porque a `anvil-implement-spec` lê a spec e os tickets do disco,
e esta conversa só ocuparia a janela de quem conduz a execução.

Com a spec numa worktree que não é a pasta desta sessão, a linha `handoff` diz,
no lugar do `/clear`, a pasta da worktree onde abrir uma sessão nova do omp para
chamar a `anvil-implement-spec`. A implementação não cabe nesta sessão: o omp
aplica os commits dos implementers no branch da pasta da sessão, e esta está no
branch base. A sessão já aberta na worktree recebe o `/clear`, como sem worktree.
Mostre a linha como ela sai, sem abrir a sessão por conta própria.

## Nunca

- Carregar uma etapa ou um desvio sem o sim do operador, fora o grill da primeira
  chamada.
- Escrever, editar ou publicar spec ou ticket por conta própria. Isso é das skills
  `anvil-to-spec` e `anvil-to-tickets`.
- Gravar a etapa em arquivo, campo ou ticket.
- Responder a uma pausa no lugar do operador.
- Trocar de branch por conta própria, ou rodar a `anvil-implement-spec`.
