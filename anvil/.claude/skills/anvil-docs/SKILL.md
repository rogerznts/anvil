---
name: anvil-docs
description: "Organização documental do anvil: onde cada documento mora, como a spec se chama, e o que acontece com ela quando fecha. Use para montar a árvore docs/ num projeto novo, adotar um docs/ existente e bagunçado, regenerar o índice, arquivar uma spec promovendo o que virou canônico, ou gravar o registro de uma execução da auditoria de segurança."
---

# Organização documental

Esta skill responde três perguntas: **onde o documento mora**, **como ele se
chama** e **o que acontece com ele quando a spec fecha**.

Ela cobre só o que as skills de fluxo não cobrem. O **conteúdo** de `spec.md` e
dos tickets é integralmente das skills originais — o anvil define a pasta, não o
que vai dentro dela.

## Verbos

| verbo | quando | onde está |
|---|---|---|
| `scaffold` | projeto sem gatilho do `adopt` | aqui embaixo |
| `adopt` | projeto com gatilho do `adopt` | [ADOPT.md](ADOPT.md) |
| `index` | depois de criar, mudar ou arquivar spec, ou de gravar um registro da auditoria | [INDEX.md](INDEX.md) |
| `archive` | spec fechada | [ARCHIVE.md](ARCHIVE.md) |
| `security` | depois de uma execução da `anvil-security-audit` | [SECURITY.md](SECURITY.md) |

**Gatilho do `adopt`** — basta um dos dois:

- `docs/` com conteúdo fora dos domínios canônicos;
- a checagem do layout antigo imprime alguma linha:

  ```bash
  ls -d CONTEXT.md CONTEXT-MAP.md GLOSSARY.md GLOSSARY-MAP.md docs/architecture/context.md docs/architecture/context-map.md 2>/dev/null; find docs/adr -type f 2>/dev/null
  ```

  Sem glob: no zsh, um `docs/adr/*` que não casa aborta o comando inteiro e
  esconde o glossário.

O glossário e os ADRs do layout antigo moram fora de `docs/`, e contam **mesmo
com `docs/` ausente ou só com os README de domínio**. O perfil de domínio que o
`anvil-setup` grava, `docs/agents/domain.md`, procura esses arquivos no layout do
anvil e manda seguir em silêncio se não os acha: sem o `adopt`, ficam esquecidos.

Sem verbo explícito: com gatilho do `adopt`, é `adopt`; sem, é `scaffold`. Nunca
presuma que dá para só criar por cima.

## A árvore canônica

```
docs/
├── index.md                    gerado pelo verbo `index`
├── agents/issue-tracker.md     ●  o perfil que as skills de fluxo leem
├── agents/verification.md      ●  o critério de parada e a cadência da suíte que as skills de verificação leem
├── architecture/               ●  desenho do sistema
│   ├── glossary.md                glossário ubíquo (anvil-domain-modeling)
│   ├── glossary-map.md            só em repositório multi-contexto
│   └── adr/                       decisões, lado a lado
│       ├── {NNNN}-{slug}.md          uma por arquivo, solta
│       └── {NNNN}-{slug}/            só a composta ou com complementares
│           ├── {NNNN}-{slug}.md         a decisão
│           └── {documento}.md …         os complementares dela
├── discovery/                  ●  pesquisa e notas (anvil-grill, anvil-research, anvil-distill)
│   ├── {documento}.md             assunto com um documento só: solto
│   └── {assunto}/                 assunto com mais de um: pai+pasta
│       ├── {assunto}.md              o documento principal
│       └── grill-{slug}.md …         os complementares
├── specs/                      ●
│   ├── {NNN}-{tipo}-{nome}/
│   │   ├── spec.md                anvil-to-spec — inclui as User Stories
│   │   ├── issues/NN-slug.md      anvil-to-tickets, um arquivo por ticket
│   │   ├── map.md                 anvil-wayfinder, quando usado
│   │   ├── ui/                    fluxos e comportamento desta mudança
│   │   ├── architecture/          ADRs e modelos desta mudança
│   │   ├── discovery/             pesquisa desta mudança, sempre plana
│   │   └── qa/                    checklist e evidências (anvil-browser-qa)
│   └── archive/                   specs concluídas
│
├── prd/                        ○  escopo de produto
├── ui/                         ○  design system e fluxos duráveis
├── qa/                         ◆  checklist e evidências (anvil-browser-qa)
├── security/                   ◆  registros das auditorias de segurança (verbo `security`)
├── project/                    ○  plano e atualizações datadas
├── layouts/                    ○  catálogo visual do Iron: componentes e telas, cada item com preview
│
├── meetings/                   ○  atas, pautas e notas de reunião
├── processes/                  ○  processos e manuais de operação
├── presentations/              ○  apresentações e roteiros de slides
├── finance/                    ○  orçamento, custos, fluxo de caixa e fechamentos
├── marketing/                  ○  campanhas, conteúdo e materiais de marca
└── people/                     ○  equipe, papéis, contratação e desenvolvimento
```

**●** o `scaffold` cria · **◆** uma skill cria no primeiro uso · **○**
reconhecido, mas nasce só quando algo for escrito ali.

Os domínios com `○` não têm skill do anvil que escreva neles. Pasta vazia com
README prometendo um autor que não existe ensina quem lê a ignorar a árvore
inteira — então eles não nascem antes de ter conteúdo. Continuam canônicos: o
`validate.sh docs-paths` não reclama deles quando aparecem.

As seis pastas de `meetings/` a `people/` são as **corporativas**: uma por
categoria corporativa de card do Iron, com o nome da pasta em inglês.

Duas camadas espelhadas: **base**, que é a verdade do projeto hoje, e
**por spec**, que é o escopo de uma mudança pendente.

### Assunto com mais de um documento

O Workspace do Iron lê as pastas: dentro de um domínio, cada `.md` é um card, e
cada subpasta também. Por isso os documentos de um mesmo assunto moram juntos, em
**pai+pasta**: `docs/discovery/cupom/`, com `cupom.md` e `grill-cupom.md`.

- **A pasta nasce no segundo documento.** Um documento só fica solto na pasta do
  domínio.
- **O documento principal é `<assunto>/<assunto>.md`.** Numa pasta que já existe,
  `index.md` e, sem ele, `README.md` também valem; não os renomeie. Sem nenhum dos
  três, o card leva o nome da pasta, e isso é válido.
- **O nome da pasta** é o do documento solto que já existe, sem o prefixo `grill-`
  ou `distill-`. O documento sem prefixo vira o principal só por mudar de lugar.
  Os outros guardam o nome: o grill é sempre `grill-<slug>.md`, que é como o Iron o
  reconhece.
- **Mover é `git mv`**, ou `mv` no arquivo que o git não rastreia, e corrigir os
  links: os relativos dentro do documento movido e todos os do repositório que
  apontam para ele. Ache-os pelo nome do arquivo, com `git grep -nF --untracked`.
- **O grill aberto não se move.** Sem a `## Confirmação` confirmada, a sessão dele
  e o Iron ainda o acham pelo caminho. Se ele é o único outro documento do assunto,
  o novo fica solto, e o próprio grill agrupa os dois quando fecha.
- **A `discovery/` de uma spec continua plana**: a spec já é o grupo.

As skills que gravam em `discovery/` seguem esta forma. Nos domínios que você
escreve à mão ela também vale, menos em `specs/`, `architecture/adr/`, `agents/` e
`layouts/`, que têm forma própria.

### ADR solto ou em pasta

Cada ADR é um card do Iron, ao lado dos outros, e a pasta `adr/` não é um card. O
ADR é **um arquivo solto**, `adr/0007-slug.md`, e continua solto mesmo que trate do
mesmo assunto de outro: ADRs relacionados se ligam por link, nunca por pasta.

- **Vira `adr/0007-slug/0007-slug.md`** só quando é composto, com a decisão em
  partes, ou ganha um documento complementar, como a medição que a sustenta. Os
  complementares ficam ao lado dele, na mesma pasta.
- **Mover é `git mv`** com os links corrigidos, como em qualquer assunto.
- **O próximo número** sai dos arquivos **e das pastas** de `adr/`: a pasta
  `0007-slug/` ocupa o número 7. O índice também entra nelas.

### O `.iron/ignore`

O Iron mostra todo `.md` de `docs/`, menos o que o `.iron/ignore` tira. O arquivo
é versionado, fica na raiz do projeto e tem a sintaxe do `.gitignore`. O `scaffold`
e o `adopt` garantem nele a linha `docs/agents/`, os perfis que só as skills leem:

```bash
bash ~/.claude/skills/anvil-docs/scripts/iron-ignore.sh
```

O script cria o arquivo quando ele falta e, quando existe, acrescenta só a linha
que falta, sem tocar nas outras. Rodar de novo não muda nada.

## Quem escreve onde

| domínio | quem |
|---|---|
| `architecture/glossary.md` e `adr/` | `anvil-grill` e `anvil-domain-modeling`, enquanto decidem |
| `discovery/` | `anvil-research` — ele diz *"salve onde o repositório já guarda essas notas"*, então escreve aqui se a pasta existir. `anvil-grill`, com o registro das decisões, e `anvil-distill`, que destila um sistema de referência: aqui fora de branch de spec; num branch de spec, em `specs/{id}/discovery/`. Aqui, o assunto com mais de um documento mora em pasta própria |
| `specs/{id}/spec.md` | `anvil-to-spec`. **Inclui as User Stories** — no anvil a spec é a unidade, e absorve o que num PRD seria épico e story |
| `specs/{id}/issues/` | `anvil-to-tickets` |
| `specs/{id}/ui/` | `anvil-grill`. Fluxo de usuário, comportamento de interface e wireframe são decisão que vira artefato — a mesma natureza de um ADR. Quando a pergunta só se responde vendo rodar, o `anvil-prototype` gera as variantes, você escolhe, e **a decisão volta para o documento**; o protótipo em si é descartável e vive fora da main |
| `agents/issue-tracker.md` | `anvil-setup` |
| `qa/` e `specs/{id}/qa/` | `anvil-browser-qa`, com checklist e evidências de testes no navegador |
| `security/` | o verbo `security` desta skill, com o registro de cada execução da `anvil-security-audit`. A pasta nasce no primeiro registro |
| `prd/` · `ui/` · `project/` | **ninguém.** São para o que você escrever à mão |
| `layouts/` | o Catálogo visual do Iron, com um `index.md` e um `preview.html` por componente ou tela. Nenhuma skill do anvil escreve ali |
| `meetings/` · `processes/` · `presentations/` · `finance/` · `marketing/` · `people/` | **nenhuma skill do anvil.** Os cards corporativos do Iron gravam ali, e você pode escrever à mão |

**Nenhuma skill autora PRD.** O modelo é o das skills de fluxo: a spec é a
unidade e carrega suas próprias User Stories. Se você quiser uma camada de épico
atravessando specs, ela é escrita à mão em `prd/` — e aí a pasta nasce.

**A regra de decisão:**

- Descreve o projeto **como ele é hoje** → `docs/<domínio>/`
- É **específico de uma mudança pendente** → `docs/specs/{id}/<domínio>/`
- Nasceu numa spec mas virou canônico → **fica na spec** e é **promovido** no
  arquivamento

Não há `spec-meta.yaml`, `tasks.md` nem `gate.yaml` no fluxo normal. O estado é
lido do disco: `spec.md` existe → especificado; `issues/` com `Status:` diferente
de `resolved` → em andamento; todos `resolved` → implementado; pasta sob
`archive/` → arquivado.

## Nome da spec: branch e pasta são strings diferentes

```
branch:  {tipo}/{NNN}-{nome}        →  feature/012-checkout-coupon
pasta:   docs/specs/{NNN}-{tipo}-{nome}  →  docs/specs/012-feature-checkout-coupon
```

O tipo aparece nos dois, **em posições diferentes**: no branch é um segmento de
caminho, que agrupa no `git branch`; na pasta é parte do nome, o que mantém
`docs/specs/` plano, sem um nível de diretório por tipo.

**Resolva sempre pelo prefixo numérico, nunca por igualdade de string.** Código
que assume `branch == nome da pasta` quebra. A transformação é determinística — o
segmento antes da `/` é o tipo, o resto é `{NNN}-{nome}` — mas as duas strings
nunca são iguais.

Tipos: `feature` · `fix` · `hotfix` · `gmud` · `refactor` · `experimental` ·
`extension`.

Trabalho sem spec usa `{tipo}/{nome}` **sem número** — `chore/`, `docs/`, `ci/`,
`build/`. O número é o que marca "isto tem spec"; usá-lo fora disso torna a marca
inútil.

## Promoção

Artefato dentro de `specs/{id}/` que deve virar canônico declara destino e modo
no front-matter:

```yaml
---
promote: docs/architecture/adr/adr-0007-coupon-service.md
promote_mode: copy
---
```

| modo | comportamento no arquivamento |
|---|---|
| `copy` | copia para o destino; se já existir, pergunta antes |
| `append` | anexa o corpo, sem o front-matter, ao fim do destino |
| `manual` | não aplica; imprime o arquivo e o destino sugerido para o usuário aplicar |

Sem `promote:`, o artefato congela dentro da spec arquivada e não toca a base.

O front-matter precisa começar na coluna zero. Um mapa raiz inteiramente
indentado falha antes da leitura.

**Escreva o artefato para onde ele vai morar, não para onde está.** O modo `copy`
exige que o destino fique idêntico à origem, então link relativo tem que resolver
no **destino**.

## `scaffold`

**Pré-condição**, antes do passo 1 e mesmo com o verbo `scaffold` explícito:
confira o gatilho do `adopt`, em [Verbos](#verbos). Com gatilho, **pare e use
`adopt`**.

1. Criar **só os quatro que têm escritor**: `architecture/adr/`, `discovery/`,
   `specs/archive/` e `agents/`. **Nunca sobrescrever** uma que já existe.
   `prd/`, `ui/`, `qa/`, `security/`, `project/`, `layouts/` e as seis
   corporativas não nascem agora — nascem quando alguém escrever neles.
2. Cada pasta criada recebe um `README.md` curto dizendo quem escreve ali.
3. Chamar o `anvil-setup` para escrever `docs/agents/issue-tracker.md` a partir
   do perfil em [templates/issue-tracker-anvil.md](templates/issue-tracker-anvil.md).
   É esse arquivo que faz as skills de fluxo publicarem em `docs/specs/` sem
   conhecerem esse caminho.
4. Instalar [templates/verification-anvil.md](templates/verification-anvil.md)
   como `docs/agents/verification.md`. Ausente → copiar. Existente → comparar
   seção por seção, pelo título, pela regra da seção *Issue tracker* do
   `anvil-boot`: a seção `## Verificação no app` é do projeto e fica fora da
   comparação, a que falta se propõe acrescentar e a divergente mostra o diff e
   espera aprovação; **nunca sobrescrever** um perfil que o projeto pode ter
   ajustado. É dele que `anvil-code-review` e `anvil-implement` tiram classe,
   orçamento e escopo diff-only.
5. Rodar o `iron-ignore.sh`, de [O `.iron/ignore`](#o-ironignore).
6. Rodar o verbo `index`.

## Contrato de stack

Adicionar uma stack ao anvil é preencher três lacunas conhecidas. O contrato está
em [STACK-CONTRACT.md](STACK-CONTRACT.md).

## Verificação

Os scripts vêm da instalação de usuário do anvil e leem o projeto em que rodam:
a raiz do `git`, ou o diretório corrente no caso do `find-dupes`.

- `bash ~/.claude/skills/anvil-docs/scripts/validate.sh docs-paths` — as saídas
  declaradas ficam sob os domínios canônicos. Consultivo, não bloqueia.
- `bash ~/.claude/skills/anvil-docs/scripts/validate.sh index-coverage` — cada
  `.md` de domínio, de subpasta inclusive, que nenhum link do `docs/index.md`
  alcança pelo caminho do arquivo. O verbo `index` roda no passo 9 e acrescenta
  o que ele imprime.
- `bash ~/.claude/skills/anvil-docs/scripts/validate.sh ship-ready [branch...]` —
  a spec de cada branch passado, ou a do atual sem argumento, está fechada
  (tickets `resolved`, sem caixa `- [ ]` aberta) **e arquivada**, lida do commit
  de cada um. É o que o hook de merge chama, passando o branch que o merge ou o PR
  leva — os que o `git merge` nomeia, o `--head` do PR, ou o atual —, e é o que
  impõe o `archive` antes do merge ou do PR. Liberada a spec, o hook confere a
  suíte do commit que entra pelo `gate.sh check`, e roda o gate quando ele não
  passou verde.
- `bash ~/.claude/skills/anvil-docs/scripts/gate.sh run` — o gate: roda o bloco
  `bash` da seção `## Comando de verificação` do `.claude/rules/anvil.md` e, no
  verde com a árvore limpa, registra o SHA do `HEAD` em
  `$(git rev-parse --git-common-dir)/anvil-gate`. `gate.sh check <sha>` sai `0`
  se o commit já passou verde, ou se herda o verde: o ancestral registrado mais
  próximo difere dele só em `docs/`. `gate.sh has <sha>` sai `0` se o commit tem a
  seção. Projeto sem a seção não roda nada e sai `0`.
- `bash ~/.claude/skills/anvil-docs/scripts/find-dupes.sh docs` — conteúdo
  duplicado: mesmo hash, mesmo identificador de artefato, mesmo título. O `adopt`
  roda no começo e no fim; vale rodar à mão depois de qualquer movimentação em
  massa.
