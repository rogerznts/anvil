# ADR-0032 — Os documentos de um mesmo assunto moram em pai+pasta

- Status: aceito
- Data: 2026-12-22
- Acompanha o ADR 0019 do [Iron](https://github.com/rogerznts/iron-workspace) — os cards são lidos das pastas de `docs/` e do frontmatter, sem arquivo de card
- Complementa o [ADR-0031](./adr-0031-documento-gravado-ja-e-o-card-do-iron.md) — o documento gravado já é o card do Iron
- Exceção nomeada ao [ADR-0001](./adr-0001-skills-vendorizadas-seguem-o-padrao-original.md) — as skills vendorizadas seguem o padrão original —, só no `anvil-grilling`, no `anvil-research` e no `anvil-domain-modeling`, pela regra `document-folder`

## Contexto

O Workspace do Iron agrupava documentos por um campo no arquivo do card. Sem esse
arquivo, ele agrupa pelas pastas: dentro de um domínio de `docs/`, cada `.md` é um
card, e cada subpasta também, com `<pasta>/<pasta>.md`, `index.md` ou `README.md`
como documento principal. O anvil gravava a pesquisa, o grill e a destilação de um
mesmo assunto soltos em `docs/discovery/`, e cada um viraria um card separado.

O Iron também mostra todo `.md` de `docs/`, menos o que o `.iron/ignore`,
versionado, tira.

## Decisão

**O assunto com mais de um documento mora em `docs/discovery/<assunto>/`**, com
`<assunto>.md` como principal. Um documento só continua solto: a pasta nasce no
segundo, e quem o grava move o primeiro com `git mv` e corrige os links. A forma
inteira está na seção "Assunto com mais de um documento" do `anvil-docs`.

- **O grill continua `grill-<slug>.md`**, na pasta ou não: é pelo nome que o Iron o
  reconhece. O grill aberto não se move, porque a sessão dele e o Iron o acham pelo
  caminho; ele agrupa o que houver quando fecha.
- **A `discovery/` de uma spec continua plana.** A spec já é o grupo.
- **O ADR é um arquivo solto**, lado a lado com os outros, e o Iron mostra cada um
  como um card. Só o composto ou com documentos complementares vira
  `adr/NNNN-slug/NNNN-slug.md`; ADR nunca entra na pasta de outro. A busca do próximo
  número e o índice contam essas pastas. Decidido em 2026-12-23, depois que a migração
  de um projeto real juntou 20 ADRs na pasta do primeiro.
- **O grill, a pesquisa e o `ADR-FORMAT.md` do `anvil-domain-modeling` ganham a regra
  `document-folder`.** São eles que escolhem o caminho ao gravar. A destilação é
  autoral e muda sem regra.
- **O `scaffold` e o `adopt`, e por eles o boot, garantem o `.iron/ignore`** com
  `docs/agents/`, pelo `iron-ignore.sh`. É um script porque a operação é mecânica e
  o arquivo é do time: acrescenta uma linha e não toca nas outras.

## Alternativas descartadas

- **Criar a pasta já no primeiro documento.** Todo documento teria um nível a mais,
  e a maioria dos assuntos nunca tem o segundo.
- **Só a diretiva ou o `anvil-docs`, sem mexer nas vendorizadas.** O grill prescreve
  `docs/discovery/` no próprio texto, e a pesquisa sai de um subagente que recebe só
  a lista da skill. A regra contrária fora dali perderia.
- **Renomear o grill para `<assunto>.md` quando ele for o único da pasta.** O Iron
  deixaria de reconhecê-lo.

## Consequências

**A favor.** Quem abre o repositório sem o Iron vê o mesmo grupo. O validador e o
índice não mudam: a pasta de assunto já fica sob um domínio canônico.

**Contra.** Gravar o segundo documento move o primeiro, e link de fora do
repositório para ele quebra. Três skills vendorizadas ganham um delta permanente. O
projeto que não usa o Iron também recebe o `.iron/ignore`, que ali não faz nada.
