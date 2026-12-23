# Verbo `adopt` — adotar um `docs/` existente

Traz um projeto brownfield para a organização documental do anvil.

**Isto é julgamento sobre conteúdo, não sobre nome de arquivo.** Decidir se um
`docs/notes.md` solto é discovery, PRD ou arquitetura exige **ler o arquivo**. Um
script só consegue casar nome, e é por isso que a versão em script disso carregava
uma lista fixa que nunca cobria o projeto na frente dela.

## Guardrails

Esta é a operação em que um palpite errado sai caro de desfazer.

- **Nunca sobrescreva.** Destino que já existe e difere: reporte o conflito e
  pergunte.
- **Nunca delete o original** sem dizer. O padrão é **mover**; se o usuário
  quiser os dois, copie e diga onde cada um ficou.
- **Mostre o plano inteiro antes de tocar em qualquer coisa** e espere um
  "pode ir". Não avance com um "talvez".
- **Não mova o que você não classificou com confiança.** Pergunte o destino.
- **Não aplique `promote:` automaticamente** em artefato que foi para uma spec.
  Sugira o front-matter; quem decide é o usuário.

## 1. Survey

Leia antes de propor. Enumere e reporte como tabela — *caminho · o que parece
ser · para onde iria* — sem mover nada:

- `docs/` — todo arquivo e pasta, inclusive os soltos na raiz
- a raiz do repositório — `CONTEXT.md`, `CONTEXT-MAP.md`, `GLOSSARY.md`,
  `GLOSSARY-MAP.md`, `ARCHITECTURE.md`, `ROADMAP.md` e afins
- `docs/architecture/context.md` e `context-map.md` — o glossário no layout
  anterior do anvil
- `docs/adr/`, `src/*/docs/adr/` — ADRs em layout antigo
- `.scratch/` — sinal de que o perfil de tracker local já esteve em uso
- `.claude/rules/` e `.claude/skills/` — o que já existe

Rode a checagem de duplicata **antes de propor qualquer coisa**:

```bash
bash ~/.claude/skills/anvil-docs/scripts/find-dupes.sh docs
```

Ela lista conteúdo idêntico, mesmo identificador (`US-014` numa cópia,
`US-014-exportar-csv` na outra) e mesmo título. Duplicata que já existia entra no
survey como item a resolver, não como coisa a mover duas vezes.

Classifique cada entrada como **conforme** ou **não-conforme**:

- Conforme: mora sob um domínio canônico (`discovery/`, `prd/`, `architecture/`,
  `ui/`, `qa/`, `security/`, `project/`, `specs/`, `agents/`, `layouts/` e as
  seis corporativas: `meetings/`, `processes/`, `presentations/`, `finance/`,
  `marketing/`, `people/`), ou é
  `index.md`, ou é um `README.md` de domínio. **Pasta de assunto dentro de um
  domínio é conforme**, como `discovery/cupom/`, com `cupom.md`, `index.md`,
  `README.md` ou nenhum documento principal: não a desfaça nem renomeie o que está
  nela.
- Não-conforme: tudo o mais — arquivo solto na raiz de `docs/`, monolito
  (`docs/prd.md`, `docs/architecture.md`), `docs/stories/`, `docs/epics/`, pasta
  fora dos domínios.

## 2. Scaffold

Crie **só o que falta**. Pasta que já existe não é tocada.

Garanta também o `.iron/ignore`, que entra no plano mostrado antes:

```bash
bash ~/.claude/skills/anvil-docs/scripts/iron-ignore.sh
```

Ele cria o arquivo com `docs/agents/` ou acrescenta só essa linha ao que existe.

## 3. Colocar o conteúdo

Para cada artefato, decida **lendo**:

| O que é | Para onde vai |
|---|---|
| pesquisa, entrevista, brainstorming, análise de mercado | `docs/discovery/` |
| escopo de produto, requisitos, épicos | `docs/prd/` |
| desenho do sistema, stack, integrações, decisões | `docs/architecture/` — decisões sob `adr/` |
| glossário, vocabulário ubíquo do domínio | `docs/architecture/glossary.md` |
| fluxos, wireframes, spec de front-end, design system | `docs/ui/` |
| estratégia de teste, gates, avaliação de NFR | `docs/qa/` |
| plano não-técnico, acompanhamento datado | `docs/project/` |
| qualquer coisa no escopo de uma mudança pendente | `docs/specs/{id}/<domínio>/` |

**Dois ou mais documentos do mesmo assunto** no mesmo domínio vão juntos para
`<domínio>/<assunto>/`, com `<assunto>.md` como principal, pela seção "Assunto com
mais de um documento" do [SKILL.md](SKILL.md). Um documento só fica solto. Que dois
documentos são do mesmo assunto se decide lendo, e o grupo entra no plano como
qualquer outro destino. ADRs não se agrupam: cada um fica solto em `adr/`, e só o
composto ou com complementares tem pasta própria.

**Monolito só é fatiado se for genuinamente vários documentos grampeados.** Um
`prd.md` coeso continua sendo um arquivo. Não se fatia por fatiar.

**Nome de arquivo vai em ASCII, sem acento.** Nome de arquivo é código, e a regra
de idioma vale: `relatórios.md` vira `relatorios.md`. Fatiar um monolito em
português produz nome acentuado se você derivar do título sem slugificar — e o
acento quebra em sistema de arquivos que normaliza diferente, além de virar
`%C3%B3` em qualquer URL.

**`docs/stories/` global** vai para o `issues/` da spec que o possui. Ticket sem
spec dona é **reportado, não adivinhado** — o usuário decide se cria uma spec
para ele ou se ele morreu.

**A mesma story costuma existir em dois lugares.** O layout antigo permitia uma
cópia global em `docs/stories/` e outra local em `docs/specs/{id}/stories/`. O
`find-dupes.sh` do passo 1 já listou esses pares — não confie em reparar sozinho
enquanto move dezenas de arquivos. Para cada par:

- conteúdo igual → mova **uma** e descarte a outra, dizendo qual descartou
- conteúdo diferente → a local costuma ser a mais recente. **Mostre as duas e
  pergunte**; não escolha sozinho, e não crie dois tickets para a mesma coisa

Dois tickets para a mesma story é pior que nenhum: o segundo passa na revisão
como trabalho pendente que já foi feito.

**`CONTEXT.md` ou `GLOSSARY.md` na raiz** e o **`docs/architecture/context.md`**
do layout anterior do anvil vão para `docs/architecture/glossary.md`;
`CONTEXT-MAP.md`, `GLOSSARY-MAP.md` e `docs/architecture/context-map.md` para
`docs/architecture/glossary-map.md`; `docs/adr/` para `docs/architecture/adr/`.
Mova com `git mv`. Depois de mover, avise que quem referenciava os caminhos
antigos precisa ser atualizado — e liste quem eram, inclusive
`docs/agents/domain.md`.

## 4. Retrofit das specs

Para cada pasta de spec encontrada em layout antigo:

- Renomeie para `{NNN}-{tipo}-{nome}` se estiver noutro formato. Se não der para
  inferir o tipo, pergunte.
- Converta a lista de tarefas para um arquivo por ticket em `issues/`, com
  `Blocked by:` e `Status:`. Tarefa já concluída vira `Status: resolved`.
- Remova `spec-meta.yaml`, `tasks.md` e `gate.yaml` **depois** de extrair deles o
  que for necessário, e diga o que foi extraído.
- Spec concluída vai para `specs/archive/`.

## 5. Resíduo

O que sobrou sem classificação confiável vira pergunta, com um destino proposto e
uma linha dizendo por que aquele destino.

## Saída

Três condições, e a terceira é a que se esquece:

1. `docs/` só tem entradas conformes, ou **toda** não-conforme tem destino
   explicitamente aprovado.

2. **Nenhuma duplicata introduzida.** Rode de novo:

   ```bash
   bash ~/.claude/skills/anvil-docs/scripts/validate.sh docs-paths
   bash ~/.claude/skills/anvil-docs/scripts/find-dupes.sh docs
   ```

   Os dois precisam sair limpos. Se o `find-dupes` acusar algo que não acusava no
   passo 1, **foi o adopt que criou** — mover em vez de copiar, fatiar sem apagar
   a origem, ou tratar as duas cópias da mesma story como coisas diferentes.
   Resolva antes de declarar pronto.

3. Reporte o que ficou sem resolver, por nome.

Ao final, rode o verbo `index`.
