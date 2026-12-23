# anvil

Toolkit de skills para agentes de código — Claude Code, Codex e omp —, curadorizado a
partir de repositórios upstream e instalado uma vez por usuário.

## Language

### Toolkit e curadoria

**Payload**:
O conjunto de skills e agentes que o anvil publica e instala no diretório do
usuário.
_Avoid_: pacote, distribuição

**Skill vendorizada**:
Skill copiada de um upstream, com pin e adaptações registradas.
_Avoid_: skill importada, skill de terceiro

**Skill autoral**:
Skill escrita pelo próprio anvil, sem upstream e fora do sync.
_Avoid_: skill própria, skill interna

**Adaptação**:
Modificação numa skill vendorizada que pertence a uma das regras do catálogo
fechado.
_Avoid_: customização, ajuste, patch

**Trava de invocação**:
A marca que impede qualquer modelo de disparar uma skill, deixando-a só para o
usuário.
_Avoid_: lock, bloqueio

**Lock**:
O registro do que uma instalação do anvil possui, de onde saem os órfãos.
_Avoid_: manifesto, lockfile de dependência

**Instalação de usuário**:
O toolkit instalado uma vez por usuário, no diretório dele — `~/.claude/`,
`~/.agents/skills/` e `~/.omp/agent/` —, com o lock de usuário, e válido para
todos os projetos da máquina. O projeto guarda só rules e `docs/`.
_Avoid_: instalação global, instalação do sistema

**HOME de desenvolvimento**:
O ambiente privado de um checkout do anvil, usado somente nas sessões abertas
explicitamente para trabalhar na fonte. A instalação publicada dos outros
projetos permanece independente.
_Avoid_: instalação dev global, sandbox dev

**Instalação de projeto antiga**:
O toolkit copiado dentro de um projeto, como o anvil instalava antes da instalação
de usuário: skills, agentes e lock em `.claude/`, espelho em `.agents/skills`,
camada em `.omp/`, diretivas no `CLAUDE.md` e a guarda nas settings do projeto.
Sai do projeto pela migração, quando o update ou o boot roda nele.
_Avoid_: instalação local, instalação legada

### Harness

**Harness**:
O programa que executa o agente e lê o payload: Claude Code, Codex ou omp. O
Claude Code é a referência. Nos três, a `anvil-implement-spec` conduz a spec; só o
omp conduz também o planejamento e o piloto automático.
_Avoid_: runtime, executor, cliente

**Camada de harness**:
A parte do payload que só um harness lê, instalada no diretório de usuário desse
harness quando ele é detectado e mantida depois, mesmo que a máquina perca o
sinal dele.
_Avoid_: adapter, plugin, integração

**Condutor**:
Skill que encadeia as skills do fluxo por conta do operador: a `anvil-plan`, da
camada omp, no planejamento, parando em cada pausa humana, e a
`anvil-implement-spec`, do payload, na implementação da spec, nos três harnesses.
_Avoid_: orquestrador, pipeline, flow

**Piloto automático**:
Skill da camada omp que, depois do entendimento confirmado no grill ou na
entrevista, leva o roteiro do planejamento ao fechamento sem pausa humana, spec
por spec, e segue com o que não depende de uma spec que não fechou sozinha:
`anvil-auto`.
_Avoid_: modo autônomo, autopilot, condutor autônomo

**Roteiro**:
A sequência de specs combinada no grill, cada uma com escopo, critério de pronto
e dependências, que o piloto automático executa. O estado de cada entrada sai do
disco.
_Avoid_: plano, plano principal, backlog

**Parada**:
A spec que o piloto automático não fecha sozinho: fica aberta no branch dela,
com o motivo e a pergunta que a destrava no relatório, e a corrente segue pelo
que não depende dela.
_Avoid_: spec travada, spec bloqueada, spec falha

**Parada no fechamento**:
A parada de uma spec já arquivada no branch que não chega ao branch base: forge
recusado, recusa do PR, guarda, conflito, conferência do merge ou PR à espera do
operador.
_Avoid_: não fecha no fechamento, parada depois do archive, parada já arquivada

### Git e forge

**Forge**:
O serviço que hospeda o remoto do projeto e recebe o PR: hoje, Gitea ou GitHub.
_Avoid_: provedor, host, plataforma

**Branch base**:
O branch de onde todo trabalho sai e para onde volta, pelo merge local ou pelo
PR: a `main` ou a `master`, ou outro que o projeto declarar.
_Avoid_: main, branch principal, trunk, branch de integração, branch estável

**Checkout principal**:
A pasta onde o repositório foi clonado, que continua no branch base enquanto as
specs andam em worktrees da spec.
_Avoid_: árvore principal, repo principal, raiz

**Worktree da spec**:
A pasta separada, fora do checkout principal, que tem o branch de uma spec desde
que ela nasce e onde a spec é escrita e implementada.
_Avoid_: worktree do implementer, cópia, clone

### Referências

**Upstream vendorizado**:
Repositório de origem das skills, mantido como submodule com pin e versionado.
_Avoid_: referência, fonte

**Sistema de referência**:
Sistema de terceiro em `references/`, estudado para portar algo ao projeto.
Entra passageiro, fora do git, ou versionado, com pin.
_Avoid_: upstream, referência upstream

**Destilação**:
O documento que mapeia um sistema de referência para a stack corrente, com
ponteiros verificáveis, sem implementar nada.
_Avoid_: port, análise, estudo

### Iron

**Card do Iron**:
Um documento de `docs/` como o Workspace do Iron o mostra, lido direto das
pastas. O anvil só grava o documento.
_Avoid_: cartão, card do anvil

**Pasta de assunto**:
A pasta que reúne os documentos de um mesmo assunto dentro de um domínio de
`docs/`, com o documento principal de mesmo nome. Nasce no segundo documento.
_Avoid_: grupo, categoria, coleção

### Segurança

**Execução da auditoria**:
Uma passada completa da auditoria de segurança sobre um repositório, com os
artefatos gravados fora do que o git versiona.
_Avoid_: scan, pentest, run

**Registro da auditoria**:
O documento versionado que diz o que uma execução da auditoria cobriu e quantos
achados teve, por veredito e severidade, sem o caminho nem a reprodução de nenhum
achado.
_Avoid_: relatório, report, laudo

### Tickets

**Frontier**:
Os tickets cujos bloqueadores já estão todos resolvidos.
_Avoid_: fila, backlog, próximos

### Verificação

**Prova**:
A execução que mostra um comportamento do toolkit acontecendo, com o vermelho
medido antes da mudança e o verde depois.
_Avoid_: teste, smoke, cenário

**Prova inválida**:
A prova cuja sessão não foi respondida pelo modelo pedido. Não conta como verde
nem como vermelho, e se repete.
_Avoid_: prova falha, prova inconclusiva

**Gate**:
A rodada da suíte inteira de um projeto, com o typecheck quando ele tem um, que
libera o commit que fecha um ticket avulso ou, no fluxo da spec, o fechamento dos
tickets, rodada uma vez sobre o branch da spec.
_Avoid_: suíte completa, CI, e "gate" para a revisão de código

**Laço curto**:
O que um projeto roda a cada conferida durante um ticket. Enquanto a suíte
inteira cabe em ~2 min, é ela; depois disso, um comando seletivo à parte. Adia a
descoberta, nunca substitui o gate.
_Avoid_: laço (que é a revisão que não converge), teste rápido, smoke
