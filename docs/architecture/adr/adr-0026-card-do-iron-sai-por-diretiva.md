# ADR-0026 — O card do Iron sai por diretiva; as skills vendorizadas não mudam

- Status: substituído pelo [ADR-0031](./adr-0031-documento-gravado-ja-e-o-card-do-iron.md) em 2026-12-22 — o documento gravado já é o card do Iron; a parte da `minimal-spec` do `anvil-poteto` continua valendo, registrada nele
- Data: 2026-12-02
- Origem: [spec 019](../../specs/archive/019-feature-card-do-iron-nas-skills/spec.md), as skills do anvil criam o card do Iron, e o poteto abre ticket ou spec mínima
- Consome o ADR 0009 do [Iron](https://github.com/rogerznts/iron-workspace) — o Iron entrega o script do card, e as skills do anvil só o chamam —, sem reimplementar nada dele
- Exceção nomeada ao [ADR-0001](./adr-0001-skills-vendorizadas-seguem-o-padrao-original.md) — as skills vendorizadas seguem o padrão original —, só no `anvil-poteto`, pela regra `minimal-spec`
- Revisto em parte pelo [ADR-0027](./adr-0027-card-do-iron-sai-da-propria-skill.md): o card do Iron sai da própria skill, e uma checagem guarda a chamada; a parte da `minimal-spec` do `anvil-poteto` continua valendo

## Contexto

O Iron mostra os documentos de `docs/` de um projeto como cards num Workspace.
Pelo ADR 0009 dele, o Iron entrega um script, `iron-card.mjs`, que copia para
`<estado>/bin/` a cada abertura — o estado é `$IRON_STATE`, senão
`~/.iron-workspace` — e que cria o card de um documento sem o app aberto. O script
decide sozinho o que ganha card, o título, a categoria, o id, o "não duplica" e o
reapontamento da spec arquivada. O contrato entre os dois repositórios é o
caminho do script, os argumentos, a linha JSON da saída e a regra de não bloquear
quem chama; o anvil não conhece o formato do registro.

O grill do Iron pôs a chamada "em cada skill" que grava documento. Das que
gravam, cinco são vendorizadas — `anvil-to-spec`, `anvil-grilling`,
`anvil-domain-modeling`, `anvil-research` e `anvil-poteto` — e só mudam por uma
regra do catálogo fechado de adaptações, sob o
[ADR-0001](./adr-0001-skills-vendorizadas-seguem-o-padrao-original.md). As
outras — o `anvil-docs`, nos verbos `archive` e `security`, o `anvil-distill` e o
`anvil-browser-qa` — são autorais e se editam direto no payload.

## Decisão

**Uma costura só, no `anvil-docs`.** O script autoral
`anvil-docs/scripts/iron-card.sh` recebe o caminho do documento, acha o
`iron-card.mjs` pela ordem do contrato, roda-o quando o projeto tem `.iron/` e
devolve no máximo uma linha para o relatório da skill. Ele sai 0 em todos os
casos: sem Iron, sem o script, sem `node` ou com erro, a skill segue, e o
Importar do Iron cobre depois. É o único lugar do anvil que conhece o contrato.

**Quem chama, uma diretiva diz.** A seção "Card do Iron" das diretivas do anvil,
no `claude_boot.md`, lista as skills que gravam documento e o momento da chamada,
no molde da "Cauda de roteamento", e chega a todo projeto no próximo
`/anvil-update`, nos três harnesses. As skills vendorizadas recebem o passo só
por ela, e nenhuma regra de catálogo é criada para o card. As autorais ganham o
passo também no próprio texto, no ponto em que gravam o documento: o comando e o
momento ficam nelas, e o que fazer com a saída do script fica só na diretiva.
Acrescentar ou tirar uma vendorizada é editar só a lista; tirar uma autoral é
editar a lista e apagar o passo do texto dela.

**O poteto ganha regra própria, `minimal-spec`.** Ele não ganha só um passo a
mais: muda de fluxo, propondo na primeira mensagem um ticket na spec aberta ou
uma spec mínima, e fechando a trilha depois da validação do usuário. A primeira
mensagem e o fechamento são justo os pontos que a skill prescreve, e uma diretiva
que pedisse outra coisa ali disputaria com o gatilho colado na skill. Diretiva que
a skill contradiz perde: é o argumento do
[ADR-0010](./adr-0010-verificacao-tem-criterio-de-parada.md) — a verificação
tem critério de parada, e ele é ausência de P1 —, para a regra
`verification-profile`, e do
[ADR-0021](./adr-0021-grill-pergunta-pela-ferramenta-do-harness.md) — o grill
pergunta pela ferramenta de pergunta do harness, em blocos de até 10 —, para a
`ask-rounds`. O card da spec mínima continua saindo pela diretiva, não pela regra.

**O ADR-0001 não é revogado.** As quatro outras vendorizadas ficam como o
upstream. A `minimal-spec` é uma exceção nomeada, com o delta declarado no
`ADAPT-RULES.md`, como a do `ask-rounds`.

## Alternativas descartadas

- **Uma regra de catálogo por skill vendorizada, que cole a chamada no arquivo.**
  Daria delta permanente a cinco skills por um passo que não contradiz nada do
  que elas prescrevem, e cada merge com o upstream pediria julgamento nesses
  trechos. A lista de quem chama ficaria espalhada em cinco arquivos.
- **A chamada no perfil de tracker** (`issue-tracker-anvil.md`). O perfil não
  chega aos projetos já instalados, e só as skills de fluxo o leem: o
  `anvil-domain-modeling`, o `anvil-research` e o grill ficariam de fora.
- **O script do anvil reimplementando as regras do card.** É a alternativa que o
  ADR 0009 do Iron descarta: uma segunda cópia do modelo de card, que diverge em
  silêncio quando o Iron muda.
- **Mandar o agente editar o `.iron/workspace.json`.** O resultado dependeria de
  o modelo acertar o formato e não duplicar o card, e o anvil passaria a conhecer
  o registro do Iron.

## Consequências

**A favor.** As skills vendorizadas não ganham diff de adaptação pelo card, e o
sync com o upstream segue barato. Acrescentar uma vendorizada à lista é editar
só a diretiva. Quem usa o anvil sem o Iron não vê diferença: sem `.iron/`, o script
não faz nada e não diz nada. Uma mudança no contrato do Iron mexe só no
`iron-card.sh` e no teste dele.

**Contra.** A chamada nas vendorizadas depende de o modelo seguir a diretiva, que
não fica colada na skill: um card que falte é coberto pelo Importar do Iron, não
por um erro. O `anvil-poteto` ganha delta permanente na primeira mensagem e no
fechamento, e cada merge nesses trechos pede julgamento à mão. O card só nasce
depois de o Iron abrir ao menos uma vez na máquina, com `node` no PATH.
