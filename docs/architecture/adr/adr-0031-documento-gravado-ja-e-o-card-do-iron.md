# ADR-0031 — O documento gravado já é o card do Iron; a chamada sai do anvil

- Status: aceito
- Data: 2026-12-22
- Substitui o [ADR-0026](./adr-0026-card-do-iron-sai-por-diretiva.md) — o card do Iron sai por diretiva, e as skills vendorizadas não mudam — e o [ADR-0027](./adr-0027-card-do-iron-sai-da-propria-skill.md) — o card do Iron sai da própria skill, e uma checagem guarda a chamada. A regra `minimal-spec`, que o ADR-0026 decidiu, continua valendo e passa a ser registrada aqui
- Acompanha o ADR 0019 do [Iron](https://github.com/rogerznts/iron-workspace) — os cards são lidos das pastas de `docs/` e do frontmatter, sem arquivo de card
- Exceção nomeada ao [ADR-0001](./adr-0001-skills-vendorizadas-seguem-o-padrao-original.md) — as skills vendorizadas seguem o padrão original —, só no `anvil-poteto`, pela regra `minimal-spec`

## Contexto

O Iron guardava um arquivo por card em `.iron/cards/`, e só o script dele,
`iron-card.mjs`, o criava. Por isso o ADR-0026 pôs no anvil uma costura, o
`iron-card.sh`, e uma diretiva que mandava chamá-la. O ADR-0027 levou a chamada
para o texto de cada skill que grava ou move documento, com a regra de adaptação
`iron-card` em sete skills vendorizadas e uma checagem que acusava a skill sem a
chamada.

Pelo ADR 0019 do Iron, o Workspace passa a ler a árvore de `docs/`. A categoria é
a pasta, o título é o H1, e o arquivo novo ou movido aparece sozinho. O
`iron-card.mjs` sai do Iron, e a chamada fica sem ter o que chamar.

## Decisão

**O anvil não chama nada para o card.** Gravar ou mover o documento no lugar dele
em `docs/` é o passo inteiro. Saem o `iron-card.sh` e o teste dele, a seção "Card
do Iron" das diretivas, o passo do card em cada skill autoral e da camada omp, a
regra `iron-card` do catálogo de adaptações e do manifesto, o parágrafo dela nas
sete vendorizadas, e a checagem `iron-card-check.py`, com o teste e a lista de
exceções, que saem também do comando de verificação.

**A `minimal-spec` do `anvil-poteto` fica.** O poteto propõe na primeira mensagem
um ticket na spec aberta ou uma spec mínima, e fecha a trilha depois da validação
do usuário. A primeira mensagem e o fechamento são os pontos que a skill
prescreve, e uma diretiva que pedisse outra coisa ali disputaria com o gatilho
colado na skill, e perderia. Por isso a mudança mora na skill, com o delta
declarado no `ADAPT-RULES.md`.

**A regra `iron-grill` fica.** Ela não cria card: leva as perguntas do grill ao
Workspace, pelo `iron-grill.mjs`, que o Iron continua entregando.

## Alternativas descartadas

- **Manter o `iron-card.sh` para os Irons antigos.** O script já sai em silêncio
  sem o `.iron/`, mas, com ele e sem o `iron-card.mjs`, imprime "card do Iron não
  criado" a cada documento. Ficariam o delta nas sete vendorizadas e a lista de
  exceções por causa de uma versão que vai embora.
- **Manter só a checagem, como lista de quem grava em `docs/`.** Ela existia para
  guardar a chamada. Sem a chamada, cobraria exceção para cada menção a `docs/`
  sem proteger nada.

## Consequências

**A favor.** Sete skills vendorizadas perdem o parágrafo e voltam a ter só as
outras adaptações, e o merge com o upstream fica mais barato. As skills autorais
perdem um passo, e o comando de verificação perde duas etapas. O card não depende
mais de `node` no PATH nem de o Iron já ter aberto na máquina.

**Contra.** Um Iron de antes do ADR 0019 deixa de ganhar cards das skills assim
que o anvil novo é instalado: o documento só aparece ali pelo Importar. Por isso
a pessoa decide a hora de publicar esta versão do anvil.
