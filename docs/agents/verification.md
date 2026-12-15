# Verificação: critério de parada

Perfil que as skills de verificação leem. Ele responde **quando a verificação
acaba** — a pergunta que nenhuma skill de revisão responde sozinha, e cuja
ausência põe revisão e trabalho em laço.

A decisão que originou este perfil é o ADR-0010 do anvil, escrito a partir de um
caso medido: doze rodadas sobre código convergiram e acharam defeito real; três
rodadas sobre um documento de contrato não convergiram, porque cada correção
virou a matéria-prima da rodada seguinte.

A seção *Quando rodar a suíte* responde a outra pergunta, a do custo: quantas
vezes a suíte roda durante o trabalho, e em que momento ela é o gate.

## Classe, decidida pela consequência

Todo achado carrega uma classe, e a classe sai do que acontece **se ninguém
corrigir**:

| classe | o que é | efeito |
|---|---|---|
| **P1** | defeito de comportamento, ou afirmação verificável falsa num contrato publicado — quem seguir o artefato constrói errado | **reprova** |
| **P2** | o artefato está certo e a prova é fraca, ou falta informação que o leitor descobre sozinho no primeiro ciclo | registra e segue |
| **P3** | precisão, forma, intervalo de citação | nota |

**O veredito é sobre P1.** P2 e P3 saem no relatório e viram linha no ticket de
acompanhamento; não seguram fechamento. No fluxo da spec, a correção da rodada 1
cobre P2 e P3 também, como diz *Onde a revisão roda*. Achado cujo corpo não consegue
nomear a decisão que muda é P3 por construção.

Quem revisa declara a classe **e a consequência na mesma frase** — "P1: um time
que leia isto liga a permissão ao papel errado". Consequência escrita é
revisável; classe solta não é.

Não conte achados. Uma mentira de contrato e um intervalo de linha errado contam
1 cada, e a contagem esconde a diferença.

## Orçamento: duas rodadas

- **Rodada 1** mede o artefato inteiro.
- **Rodada 2 em diante** mede o **diff**: remedir os achados da rodada anterior,
  ler o diff desde o commit dela, e varrer dirigido por regressão — o que a
  correção pode ter quebrado. Terreno já aprovado não volta para a mesa.
- Se a **rodada 2 não aprovar**, a verificação para de opinar sobre fechamento e
  entrega a quem conduz: o que continua P1, o que virou acompanhamento, e o que
  cada rodada custou. A terceira rodada existe — como escolha declarada, não como
  inércia.

## Onde a revisão roda: na spec ou no ticket

A revisão roda em um de dois lugares, conforme quem conduz:

- **A spec inteira, pela `anvil-implement-spec`.** Um review só, depois que
  todos os tickets estão prontos. Os tickets fecham um a um: cada um vira
  `resolved` assim que o trabalho dele entra no branch da spec, com as caixas
  conferidas por quem conduz, e o review e o gate continuam uma vez por spec,
  antes do merge. A rodada 1 mede o diff da spec inteira, com o
  fixed point no ponto em que o branch da spec saiu do branch base
  (`git merge-base <base> HEAD`). Um implementer novo corrige tudo o que ela
  levantou, P2 e P3 inclusive; só a rodada 1 sem achado nenhum dispensa a
  correção e a rodada 2. A rodada 2 mede só o diff dessa correção, com o `HEAD`
  que a rodada 1 mediu como fixed point. O ticket em que cai um P1 do review
  volta a `claimed` até a correção entrar, e então volta a `resolved`. **P1
  aberto na rodada 2 para a execução**: o ticket dele fica em `claimed`, a spec
  não fecha, e o P1 vai para quem conduz. P2 e P3 da
  rodada 2 vão para o relatório e não seguram o fechamento. **O veredito é dos
  eixos:** quem conduz não descarta nem reclassifica achado deles. Achado que
  quem conduz julga errado volta ao eixo que o levantou, com o motivo, antes da
  correção: o eixo mantém, e ele vai à correção, ou retira, e ele sai pela
  palavra do eixo. Nenhuma linha `Review:` é gravada: o que vale é o relatório da
  execução e o gate.
- **O ticket avulso, pelo `anvil-implement`.** Um review por ticket, com a
  rodada persistida no próprio ticket, como descrevem as seções *Persistência da
  rodada no ticket avulso* e *O que fazer com o resultado no ticket avulso*.

## Persistência da rodada no ticket avulso

No ticket avulso, o ticket persiste cada rodada numa linha `Review:` definida em
`docs/agents/issue-tracker.md`:

```markdown
**Review:** round=1; sha=4f2a91c; scope=full; verdict=fail; p1=open
```

- Sem `Review:`, a próxima revisão é `round=1`, mede o artefato inteiro e usa o
  fixed point que o usuário passou.
- Com uma linha, a próxima é `round=2`: o `sha` da última rodada vira o fixed
  point, e o escopo é `diff:<sha-anterior>..<HEAD>`.
- Com duas linhas, **pare antes de abrir outra**. Uma terceira rodada exige
  escolha explícita de quem responde pelo trabalho.
- Ao terminar, a revisão devolve uma linha pronta com o `HEAD` que mediu. Quem
  conduz a grava no ticket; achados P2/P3 ficam por extenso em `## Comments`,
  sempre com classe e consequência.

## Prosa não é código

Num documento de contrato, briefing ou runbook, o que se mede são **afirmações
verificáveis** — rota, campo, código de status, nome de erro, citação —, uma a
uma: confere / mente / não verificável aqui. Completude, ordem, proporção e
didática são opinião útil: entram como P3 e nunca bloqueiam.

É nesse artefato que o laço aparece, porque **cada correção reescreve a
superfície que a rodada seguinte lê**.

## Reconhecer o laço ainda dentro dele

Dois destes bastam para parar:

- a rodada N+1 acha o que a rodada N criou;
- a classe dos achados desce em vez de subir;
- nenhum achado nomeia uma decisão que muda;
- mesmo custo por rodada, achado menor.

## O que fazer com o resultado no ticket avulso

- **P1** volta para o trabalho: grave a linha da rodada com `verdict=fail`, mude
  o `Status:` do ticket de `resolved` para `claimed`, e corrija. A rodada seguinte
  mede o diff da correção.
- **Sem P1**, grave `verdict=pass` e mantenha `Status: resolved`.
- **P2 e P3** ficam por extenso em `## Comments`, pelo perfil em
  `docs/agents/issue-tracker.md`. Não se abre rodada de verificação para limpar
  P2.

## Quando rodar a suíte

Vale para o projeto cujo `.claude/rules/anvil.md` tem a seção
`## Comando de verificação`.

O custo da verificação é dado do projeto, não estimativa: está medido e datado
nessa seção do `anvil.md`, e é esse número que decide quantas vezes se roda. O
perfil não repete número nenhum. Quem medir diferente corrige o `anvil.md` no
mesmo commit.

**O gate é o bloco `bash` da seção: a suíte inteira, mais o typecheck quando o
projeto tem um. No ticket avulso, pelo `anvil-implement`, ele libera o commit que
fecha o ticket, uma vez por ticket.** Validar por spec parece mais barato em CPU.
Mas quando a suíte fecha vermelha, você não tem um defeito: tem uma bissecção com
N tickets candidatos, sobre commits já entrelaçados, e cada tentativa custa uma
suíte inteira. O verde por ticket é o que faz do commit uma âncora confiável.

**O gate roda pelo `gate.sh`, no ticket avulso e na spec:**

```bash
bash ~/.claude/skills/anvil-docs/scripts/gate.sh run
```

Ele roda o bloco da raiz do repositório e sai com o código dele. No verde, e só
com a árvore limpa, registra o SHA do `HEAD` num registro local do repositório,
fora do versionamento e compartilhado entre os worktrees. `gate.sh check <sha>`
responde se aquele commit já passou verde, ou se herda o verde: commit cujo
ancestral registrado mais próximo difere dele só em `docs/` herda. A herança supõe
que a suíte não lê `docs/`; num projeto cuja suíte lê — um teste dos links da
documentação, um gerador do site —, ela não se desliga: rode o `gate.sh run` de
novo depois do commit de documento, antes do merge, porque a guarda não o roda. O
bloco rodado à mão não registra nada, e a guarda de merge roda a suíte de novo.

**No fluxo da spec, pela `anvil-implement-spec`, o gate roda uma vez, sobre o
branch da spec inteiro, depois da correção do review e antes do merge.** Os
tickets já fecharam um a um, ao entrar no branch da spec; fechar cedo não
dispensa o review nem o gate. O fim da spec segue esta ordem:

1. **Review e correção**, como diz *Onde a revisão roda*.
2. **A verificação no app, opcional.** Quem conduz pergunta ao usuário se ela
   roda e, com sim, chama o `anvil-browser-qa` com a spec, como diz a seção
   *Verificação no app*. Cada caso que falha vira P1 e vai a um implementer
   novo, que o corrige; a verificação roda de novo os casos que falharam antes
   do gate.
3. **O gate, uma vez só**, pelo `gate.sh`. Vermelho, a spec não fecha, e a
   guarda de merge recusa o merge.
4. **A conferência dos tickets**: todo ticket está `resolved`.

Os commits de cada implementer seguem a regra dos commits do meio, abaixo. A
bissecção volta a ser possível, e é o custo aceito para pagar um review e um gate
por spec, e não um por ticket.

**Os commits do meio do ticket.** Commit que muda código roda o laço curto, se o
projeto tiver um; sem ele, roda o gate. Commit só de documento ou de registro,
como a linha `Review:` ou o `Status:` de um ticket da spec, não roda nada. No
ticket avulso, o commit que devolve o ticket a `resolved` depois de um P1 fecha o
ticket de novo, e roda o gate.

**O gate não prende o trabalho.** Dispare-o em background e siga com a
documentação e o registro do ticket enquanto ele roda; o commit que fecha o
ticket espera o verde. O tempo de máquina não é tempo seu. A suíte inteira
rodando bloqueante a cada commit do ticket é o custo que esta seção corta.

**Antes do merge, a suíte inteira roda mais uma vez, sobre o branch completo, e
essa rodada é a da guarda de merge.** A guarda confere o SHA do que vai entrar
pelo `gate.sh check`: um SHA já verde passa sem a suíte rodar de novo, e um SHA
sem registro roda o `gate.sh`, cujo vermelho bloqueia o merge. No ticket avulso,
não é redundante com o gate por ticket: ela pega a interação entre tickets, que
nenhum gate individual viu. No fluxo da spec, o gate da spec já é essa rodada:
rodado pelo `gate.sh` com a árvore limpa, ele deixa verde o SHA que vai entrar, e
a guarda não o repete. O commit só de documento que vem depois do gate — o
`archive`, a linha `PR:` — herda o verde pelo `gate.sh check`, e a guarda também
não roda a suíte por ele. No piloto automático, a skill `anvil-auto`, essa rodada
é a prova que ele roda antes de fechar a spec.

### O laço curto, quando a suíte começar a doer

Enquanto a suíte inteira couber em ~2 min, ela **é** o laço curto: rode-a a cada
conferida. A divisão abaixo se adota quando passar disso, e não na instalação.
Adotada cedo, vira cerimônia.

Com a divisão, a seção do `anvil.md` passa a ter dois comandos, cada um com seu
custo medido:

- **gate** — o bloco `bash`, como acima. É o que o piloto automático roda.
- **`laço curto`** — em prosa, depois do bloco. Roda a cada conferida e nos
  commits do meio que mudam código. O que é barato e transversal roda
  **inteiro**: é onde vivem as redes que pegam o que nenhuma seleção por assunto
  veria. Só o caro se seleciona pelo assunto do ticket, e numa invocação só,
  porque o custo fixo de preparar o ambiente é pago por invocação, não por
  arquivo.

A seleção do laço curto **adia** a descoberta, nunca a dispensa. A variante
perigosa é *"rodo só o selecionado e confio"*: aí ela deixa de ser otimização e
vira redução de cobertura. Seleção larga demais é o sinal de rodar o gate direto.

A decisão está no ADR-0020 do anvil — o gate roda por ticket, no commit que o
fecha —, revista no fluxo da spec pelo ADR-0023 do anvil — a `implement-spec`
conduz a spec com um review só no fim.

## Verificação no app

A verificação no app prova a spec com o app rodando, caso a caso, pela checklist
do `anvil-browser-qa`. Esta seção é do projeto: o `anvil-boot` a escreve com o
que a varredura achou, o `anvil-browser-qa` completa o que faltar na primeira
verificação, e a comparação do perfil com o template do anvil a deixa de fora.

- subir: <comando que sobe o app isolado, sem tocar no ambiente de quem trabalha>
- conferir: <como saber que subiu: URL, porta ou healthcheck>
- operar: <como os casos rodam: o comando do harness, ou a URL de entrada no navegador>
- provar: <o que vale como evidência de um caso e onde ela fica>
- limpar: <comando que derruba o app e apaga o estado da verificação>
- método:

O `método:` é `harness` — o harness do próprio projeto, como uma suíte
Playwright — ou `browser-omp` — o `browser` do OMP. Vazio, o `anvil-browser-qa`
pergunta na primeira verificação e grava a resposta aqui. Quem conduz pode pedir
outro método para uma spec: o `anvil-browser-qa` o grava na linha `**Método:**`
do cabeçalho da checklist dela, e as verificações seguintes da spec o leem ali
antes deste campo.

**A fonte é a checklist.** Para verificar ou reproduzir algo de uma spec, aberta
ou arquivada, leia a checklist dela: `docs/specs/<id>/qa/browser-checklist.md`,
ou `docs/specs/archive/<id>/qa/browser-checklist.md` depois do `archive`. É a
única lista de verificação da spec e o mapa da funcionalidade: cada verificação
atualiza a mesma lista, e o `**Resultado:**` de cada caso diz o que passou da
última vez.
