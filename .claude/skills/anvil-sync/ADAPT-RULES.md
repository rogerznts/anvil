# Catálogo de adaptações

Toda modificação numa skill vendorizada é uma destas regras, declarada no campo
`adapt:` do manifesto. **Se uma mudança não cabe em nenhuma, ela não deveria
estar sendo feita** — reveja antes de inventar uma regra nova.

O catálogo é fechado de propósito. Regra nova exige entrada aqui e um motivo.

| id | natureza | quem aplica |
|---|---|---|
| `rename` | mecânica | o script |
| `invocable` | mecânica | o script |
| `docs-remap` | julgamento | você, lendo o arquivo |
| `decursor` | julgamento | você, lendo o arquivo |
| `tracker-profile` | julgamento | você, lendo o arquivo |
| `verification-profile` | julgamento | você, lendo o arquivo |
| `ask-rounds` | julgamento | você, lendo o arquivo |
| `iron-grill` | julgamento | você, lendo o arquivo |
| `minimal-spec` | julgamento | você, lendo o arquivo |
| `iron-card` | julgamento | você, lendo o arquivo |
| `drop-promo` | julgamento | você, lendo o arquivo |
| `upstream-fix` | julgamento | você, lendo o arquivo |
| `keep` / `strip` | declarativa | o script, pelo manifesto |

---

## `rename` — mecânica

O `name:` do frontmatter passa a casar com o nome do diretório. Só isso.

```diff
-name: to-spec
+name: anvil-to-spec
```

**A `description` fica verbatim.** É ela que faz a skill disparar no momento
certo, e quem escreveu a skill sabia o que estava fazendo. Reescrever a
description é a forma mais fácil de quebrar uma skill sem perceber.

Cross-referências entre skills adotadas também mudam, porque o nome mudou:

```diff
-Call the Skill tool with "grilling".
+Call the Skill tool with "anvil-grilling".
```

O script aplica o `name:`. As cross-referências você confere — elas variam de
forma demais para automatizar com segurança.

---

## `invocable` — mecânica

Tira `disable-model-invocation: true` do frontmatter. Só isso.

```diff
 name: anvil-to-spec
 description: "..."
-disable-model-invocation: true
```

**Por que existe.** Com a trava, só o usuário dispara a skill digitando o
comando — a Skill tool recusa qualquer modelo, inclusive um subagente. É uma
decisão deliberada do upstream, e ela serve a quem trabalha sozinho. Ela impede
a orquestração: um agente coordenador não consegue despachar `grill`,
`to-spec`, `to-tickets` ou `implement`, e o fluxo inteiro volta para as mãos do
usuário. Contornar por skill-wrapper não funciona — a recusa manda
explicitamente não replicar a skill por outro caminho.

**Aplique só no que um agente precisa despachar.** A trava é também uma proteção
contra auto-invocação: sem ela, o modelo pode disparar a skill sozinho no meio de
uma conversa. As skills que ninguém orquestra continuam travadas.

**Mecânica, e reaplicada a cada merge**, como o `rename`: um conflito no
frontmatter resolvido a favor do upstream traria a trava de volta em silêncio. O
`verify` reprova skill marcada `invocable` que ainda trave.

---

## `docs-remap` — julgamento

Só para os caminhos da tabela — glossário, mapa de contextos e ADRs —, que no
anvil moram **dentro de `docs/`**, e só quando o modelo de pastas do anvil difere
do que a skill assume. Vale para o caminho que a skill escreve e para o que ela
lê, manda ler ou descreve ao usuário: skill que procura `GLOSSARY.md` na raiz não
acha o glossário do anvil, mesmo sem escrever nada.

| Upstream | Anvil |
|---|---|
| `GLOSSARY.md` na raiz | `docs/architecture/glossary.md` |
| `GLOSSARY-MAP.md` na raiz | `docs/architecture/glossary-map.md` |
| `CONTEXT.md` e `CONTEXT-MAP.md` legados, quando a skill os cita como layout anterior | `docs/architecture/context.md` e `docs/architecture/context-map.md`, o layout anterior do anvil |
| `docs/adr/` | `docs/architecture/adr/` |

**Não é para caminho que o perfil de tracker já resolve.** Antes de aplicar,
confira se a skill não delega ao `docs/agents/issue-tracker.md`. Se delega, a
adaptação já está feita — no perfil, não na skill.

Exemplos do que **não** se remapeia:

- `.scratch/<feature>/issues/` citado no `to-tickets` — está dentro de *"How
  depends on the tracker configured"*. É exemplo do perfil local padrão.
- `docs/agents/issue-tracker.md` no `code-review` — é o arquivo que a gente
  escreve, e mantemos o nome.
- O temp do SO no `handoff` — não é caminho em `docs/`, é decisão de desenho do
  autor (*"not the current workspace"*). Fora do escopo da exceção.

Quem declara a regra está no manifesto. Hoje são cinco: o `anvil-domain-modeling`,
que escreve esses arquivos, e o `anvil-setup`, o `anvil-diagnose`, o `anvil-tdd` e o
`anvil-wait-what`, que os leem ou apontam para eles.

---

## `decursor` — julgamento

Só para skills do `pstack`, que são escritas para o Cursor.

| Upstream | Anvil |
|---|---|
| `~/.cursor/rules/*.mdc` | `.claude/rules/*.md`, ou a config do próprio anvil |
| `~/.cursor/projects/*/agent-transcripts` | `~/.claude/projects/<slug>/` |
| `.cursor/worktrees/` | worktree do git, sem caminho fixo |
| `AskQuestion` | `AskUserQuestion` |
| frontmatter `mode` · `icon` · `color` · `reminder` | **descartar** — não existem no Claude Code |
| slugs `gpt-5.6-sol-max`, `grok-4.6-fast-xhigh`, `claude-fable-5-thinking-max` | variantes Claude |
| `subagent_type: generalPurpose` | `subagent_type: general-purpose` |
| `subagent_type` de agente do plugin (`comment-sicko`) | `subagent_type: general-purpose`, com o arquivo do agente, trazido pelo `extra` para `references/` da skill, como brief |
| `environment: "cloud"` · `cloud_base_branch` | **descartar** — agente na nuvem do Cursor; no Claude Code o subagente roda local, e a isolação é worktree |
| skill de outro plugin (`cursor-team-kit`) | remover a referência, ou apontar para a equivalente do anvil |

**O agente do plugin.** O pstack define subagentes em `agents/`, fora da árvore
da skill, e o Cursor os carrega pelo plugin. No anvil, o arquivo entra pelo
`extra` como referência da própria skill, e o despacho passa a ser um subagente
geral que o lê como brief. Assim a skill funciona em qualquer harness que
despache subagente geral, sem instalar agente, e o arquivo continua no merge
3-way. Hoje só o `anvil-no-comments` usa, com o `comment-sicko`.

**Skill do pstack fora do payload.** Uma referência a skill do próprio pstack que
o anvil não vendoriza, como o `/why`, tem o tratamento da skill de outro plugin:
aponta para a equivalente do anvil ou sai.

`disable-model-invocation: true` **é suportado** pelo Claude Code, e o
`decursor` não o descarta. Quem o tira é a regra `invocable`, e só nas skills
que o anvil precisa despachar por agente.

**A armadilha do `arena`.** Ele pressupõe candidatos de famílias de modelo
diferentes. O Claude Code só endereça modelos Claude, então a premissa degrada
para N candidatos do mesmo modelo. Ao adaptar, deixe explícito no arquivo que o
valor migrou de *diversidade de modelo* para *cross-judge* — senão quem ler
depois vai achar que está funcionando como o autor pensou.

---

## `tracker-profile` — julgamento

Só na skill de setup, e só para **oferecer o perfil de tracker do `anvil-docs`**.
São três linhas: a postura padrão do upstream — propor GitHub ou GitLab conforme o
`git remote` — é **substituída** por propor o perfil do anvil primeiro; a opção
entra na lista como recomendada; e o passo de escrita manda buscar o perfil no
`anvil-docs`.

```diff
-Default posture: these skills were designed for GitHub. If a `git remote` points at GitHub, propose that. If a `git remote` points at GitLab (`gitlab.com` or a self-hosted host), propose GitLab. Otherwise (or if the user prefers), offer:
+Default posture in anvil: propose **anvil docs/specs** first. It is the layout the rest of the toolkit assumes, and the only one where specs are versioned with the code. Propose another only if the user tracks work elsewhere and wants to keep doing so.
+- **anvil docs/specs** (recommended): specs and tickets live under `docs/specs/{NNN}-{type}-{name}/`, versioned in the repo. Call the Skill tool with "anvil-docs" and use the profile it provides at `templates/issue-tracker-anvil.md`
+- **anvil docs/specs**: the profile is owned by the `anvil-docs` skill, not duplicated here. Call the Skill tool with "anvil-docs" to get it
```

**Por que existe.** O `adr-0002` — a organização documental do anvil é um perfil
de issue tracker — decide que `docs/specs/` chega aos projetos como um quarto
perfil, e não reescrevendo as skills de fluxo. O setup do upstream é quem
apresenta os perfis, então é nele que o perfil do anvil precisa aparecer.

**A perda é deliberada.** Sem a postura do upstream, o setup deixa de sugerir
GitHub ou GitLab pelo remote. As duas opções continuam na lista. Num merge em que
o upstream mexa nessa postura, a versão do anvil ganha.

**Por que não é `docs-remap`.** O `docs-remap` exclui de propósito o que o perfil
de tracker resolve. Esta regra é justamente a entrada desse perfil.

**Estreita.** O perfil mora no `anvil-docs` e não é copiado para o setup, e as
opções GitHub, GitLab, local e outro ficam verbatim. Hoje só o `anvil-setup` usa.

---

## `verification-profile` — julgamento

Aponta a skill para `docs/agents/verification.md`, o perfil de **parada** que o
`anvil-docs` fornece em `templates/verification-anvil.md` e o `/anvil-boot`
escreve no projeto. É a mesma forma do `tracker-profile`: um documento do
projeto, lido pela skill, em vez de conteúdo copiado para dentro dela.

O delta fica restrito aos seams do processo — descoberta da rodada, brief dos
subagentes, agregação e entrega ao caller:

```diff
 The issue tracker should have been provided to you. …
+Read `docs/agents/verification.md` too …

-If they didn't specify [a fixed point], ask for it.
+Without one, read the latest `Review:`: none is round 1; round 1 supplies the
+fixed point for round 2; round 2 stops before a third.

 - The brief: "Report … Skip anything tooling enforces.
+  Classify each finding P1/P2/P3 per `docs/agents/verification.md` and state, in
+  the same sentence, what breaks if it stays."

-End with a one-line summary: total findings per axis …
+End with a verdict per axis and a ready-to-paste `Review:` line.

 Once done, use /anvil-code-review …
+Append its `Review:` line; P1 sets `Status: claimed`; actionable P2/P3 become
+comments with class and consequence.
```

Na `anvil-implement-spec`, o fechamento único exige separar a fronteira de
implementação do `resolved` do tracker. Preservar na sincronização a retomada
por evidência, o avanço pelo que já foi integrado e verificado, o inventário
por ticket antes de declarar bloqueio global e a cauda só ao fim da execução.
Sem essa distinção, o passo 6 espera status que só o passo 8 pode gravar.
O passo de review mantém este delta:

```diff
-7. Once all tickets are complete, call the Skill tool with `anvil-code-review` on the integration branch. Fix all issues …
+7. … on the integration branch, with the point where it left the base branch
+(`git merge-base <base> HEAD`) as the fixed point. Fix all issues … : every
+finding, P1, P2 and P3 alike; only a round with no finding at all skips the fix
+and round 2. Then call `anvil-code-review` again as round 2, with the tip the
+first review measured as the fixed point and its findings to remeasure, so it
+reads only the fix's diff; a fix that changed nothing leaves round 1's P1 open.
+The verdict is the axes': never drop or reclassify a finding they raised. A
+finding you judge wrong goes back to the axis that raised it, with your reason,
+before the fix: if the axis keeps it, it goes to the fix; if the axis withdraws
+it, it leaves on the axis's word. Per
+`docs/agents/verification.md`, a P1 still open after round 2 stops the run
+before step 8: leave the tickets unresolved and report it. Then, where that
+profile says the gate applies, run it once on the integration branch; a red
+gate stops the run before step 8 too. Write no `Review:` line.
```

**Por que existe.** O `adr-0010` — a verificação tem critério de parada, e ele é
ausência de P1 — decide que a régua de parada chega às skills como perfil do
projeto. A skill do upstream sabe **como achar** e não diz **quando parar**;
sem essa linha, o padrão que se instala é "nenhum achado aberto", que termina em
código e não termina em prosa.

**Por que não fica só no `claude_boot.md`.** A diretiva está lá também, mas quem
decide o formato do achado é o brief colado no subagente. Diretiva que o brief
contradiz perde: o subagente devolve o que o prompt pediu.

**Estreita.** Os perfis moram no `anvil-docs`, não são copiados para dentro das
skills, e o resto de cada arquivo fica verbatim — inclusive a linha de base de
smells e os dois eixos. As trocas substantivas são só duas: fixed point e rodada
passam a vir do histórico `Review:`, e o resumo final deixa de ser contagem para
virar veredito por P1. Na `anvil-implement-spec` o review é um só, da spec
inteira, e não deixa registro: o delta é a rodada 2, o fixed point das duas
rodadas, que a skill dá em vez do histórico, a correção de todo achado da rodada
1 com o veredito dos eixos intocado, e o gate da spec, que roda onde o perfil diz
que se aplica. A fronteira de implementação não dispensa nenhum aceite.
Os worktrees e o merge ficam como o upstream escreveu.
Quem decide isso é o `adr-0023` — a
`implement-spec` conduz a spec com um review só no fim. Num merge em que o
upstream mexa nesses seams, a versão do anvil ganha.

---

## `ask-rounds` — julgamento

Só no `anvil-grilling`. Troca o formato da rodada: em vez de um bloco de texto
com todas as perguntas da frontier, o grill pergunta pela ferramenta de pergunta
do harness, em blocos de até 10, e grava as decisões de cada bloco num arquivo de
discovery.

O delta fica restrito ao parágrafo "Work the tree in rounds…" e ao bloco "Format
a round like so":

```diff
-Ask the whole frontier in one round: number each question and give your
-recommended answer. Then wait for the user's answers before the next round.
+Before the first block, announce the estimated number of questions; announce
+the new estimate when the tree grows. Ask the frontier in blocks of at most 10
+with the `AskUserQuestion` tool (`request_user_input` in Codex), split into as
+many calls as the harness limit requires. Every question: short title, the
+recommended option first with a one-line why, and a custom option. After each
+block, append the decisions to the discovery file and summarise them in chat,
+one line each.

-Format a round like so:
-❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs…>
-➡️ <your recommended answer>
+Without the tool, fall back to one line per question:
+N. <title> — a) … b) … x) write your own  ➡️ <recommended letter>: <why>
+and read answers like `1a 2c 3b` or `3x: <text>`.
+When the frontier is empty, the confirmation the upstream asks for is one last
+prompt with every decision: confirm (recommended), adjust, or custom.
```

**Por que existe.** O `adr-0021` — o grill pergunta pela ferramenta de pergunta
do harness — decide que a rodada sai em blocos clicáveis, com estimativa e
registro em disco. A skill do upstream prescreve o formato de texto
literalmente, com modelo de saída. Uma rule do projeto que mande outro formato
contradiz o modelo colado na skill, e diretiva que a skill contradiz perde: é o
mesmo argumento do `verification-profile` sobre o brief do subagente.

**Por que não é `decursor`.** O `decursor` traduz vocabulário do Cursor para o
do Claude Code e só vale para skills do `pstack`. Aqui o upstream não nomeia
ferramenta nenhuma; a mudança é de formato, não de vocabulário.

**Estreita.** Árvore de decisões, frontier, fatos buscados por subagente e
critério de término ficam verbatim, e o resto do arquivo também. O `anvil-grill`
e o `anvil-grill-me` só chamam o `anvil-grilling` e não declaram a regra. Num
merge em que o upstream mexa nesse seam, a versão do anvil ganha. Se o upstream
adotar a mudança, a regra sai do manifesto no sync seguinte.

---

## `iron-grill` — julgamento

Só no `anvil-grilling`, por cima do `ask-rounds`. Num Chat do Iron (`IRON_CHAT_ID`
no ambiente e o `iron-grill.mjs` em `${IRON_STATE:-$HOME/.iron-workspace}/bin/`),
cada bloco e a confirmação vão pelo script do Iron para o `.md` do grill, a
pessoa responde no editor Markdown do Workspace, e a skill lê as respostas do
arquivo quando o Chat recebe o aviso do Iron. Sem o script, ou com ele falhando,
vale o `ask-rounds`.

O delta é uma frase antes do parágrafo do fallback, apontando para a seção, e a
seção "In a Chat of Iron" no fim do arquivo, com a chamada do script, o JSON do
bloco e da confirmação, a espera pelo aviso, a leitura das respostas e a volta
ao `ask-rounds`.

**Por que existe.** O ADR 0010 do Iron — o Iron entrega o script do grill, e as
skills de grill do anvil só o chamam — fixa o contrato: o caminho do script, os
argumentos, o JSON, a linha de aviso e a regra de voltar ao Chat. Sem a regra, o
botão Grill do Iron roda o grill pelo `AskUserQuestion` e o Workspace nunca
recebe as perguntas.

**Estreita.** O `ask-rounds` continua inteiro fora do Iron, e a árvore, a
frontier, o formato das linhas de decisão e o término ficam verbatim. Num merge
em que o upstream mexa nesse seam, a versão do anvil ganha.

---

## `minimal-spec` — julgamento

Só no `anvil-poteto`. Dá trilha ao trabalho rápido: a primeira mensagem, além de
reformular o objetivo, propõe onde o trabalho fica registrado e segue sem
esperar. Cada critério entregue e verificado ganha sua marca e evidência no
ticket. O aceite do usuário libera o fechamento, não a marcação dos critérios.
A proposta é o primeiro texto da resposta, antes de qualquer chamada de ferramenta,
inclusive a que lê o branch; o branch lido depois só a corrige, antes de a trilha
nascer. A spec mínima segue o perfil de tracker inteiro, inclusive a pergunta de
onde a spec nasce. Nascida numa worktree da spec, o poteto escreve a spec mínima
e o ticket nela por caminho absoluto, commita por `git -C` e para, sem implementar
nem abrir subagente, com o handoff para a pasta; a sessão aberta nela chama o
poteto de novo, que acha o ticket aberto da spec mínima do branch e segue nele.

O delta são três gatilhos novos na lista "The remaining triggers live only
here", dois logo depois do gatilho da primeira mensagem e um logo antes do
"Landing a green stack". As linhas do upstream ficam como estão:

```diff
 - First message → restate the user's goal and the smallest change that meets it, then proceed. …
+- First message, also → propose where the work leaves its trail, then proceed
+  without waiting. The proposal is the first text you write, before your first
+  tool call — before reading the branch, the code or a playbook: one line naming
+  the destination and, for a minimal spec, its type, like "Trail: minimal spec,
+  type `fix`.", in the language you report in. Not knowing the branch yet,
+  propose as if it were no spec's; if the branch you then read is an open spec's,
+  correct the proposal to a ticket before creating anything. On an open spec's
+  branch (`{type}/{NNN}-…`), propose a new ticket in that spec, unless it is a
+  minimal spec — one ticket, a `spec.md` with `## Why` — whose ticket is still
+  open and records the goal you were given: then the trail is that ticket. That
+  is how a minimal spec born in a worktree resumes in the session opened in its
+  folder, called there with the same goal; any other goal gets its new ticket.
+  On any other branch, propose a minimal spec, with the type you suggest among
+  `new-spec.sh`'s.
+  The user may correct the destination or the type, or decline the trail;
+  declined, work with no spec and no ticket. A minimal
+  spec is born through `new-spec.sh`, as `docs/agents/issue-tracker.md` says,
+  including its question of where the spec is born, the one wait of the trail,
+  with one ticket and a `spec.md` holding the `## Why` and the decision trail,
+  kept as you go. No **anvil-to-tickets**, no **anvil-implement**.
+- Minimal spec born in a worktree → you and your subagents work in this
+  session's folder, and the worktree is another one. Write the `spec.md` and the
+  ticket in the worktree by absolute path, commit them from inside it with
+  `git -C <worktree>`, and stop: implement nothing in this session and start no
+  subagent. The handoff names the folder: open a new session in `<worktree>` and
+  call `/anvil-poteto` there with the same goal; it finds the branch's open
+  ticket. Born in the current checkout, go on as before.
 …
 - A number you measured → **anvil-benchmark-checklist**.
+- Working on a ticket → as soon as you deliver and verify each criterion, tick
+  its box and record the evidence in the ticket. Keep `Status: claimed` until
+  all criteria are accounted for and the user validates the work. Only then set
+  `Status: resolved`. On a minimal spec, then run `/anvil-docs archive` on the
+  same branch, before the PR.
 - Landing a green stack → the **Shipping** playbook (the **anvil-open-pr** skill).
```

**Por que existe.** A spec 019 — as skills do anvil criam o card do Iron, e o
poteto abre ticket ou spec mínima — decide que o hotfix, o bugfix e a tarefa
curta feitos pelo poteto deixam trilha em `docs/specs/`, com um custo à altura do
trabalho: o "Why", a trilha de decisões e um ticket, sem `anvil-to-tickets` nem
`anvil-implement`. O `adr-0026` — o card do Iron sai por diretiva, e as skills
vendorizadas não mudam — registra por que o poteto ganha regra própria: ele muda
de fluxo justo na primeira mensagem e no fechamento, que a skill prescreve. Uma
diretiva que pedisse outra coisa nesses dois pontos disputaria com o gatilho
colado na skill, e diretiva que a skill contradiz perde: é o argumento do
`verification-profile` e do `ask-rounds`. O passo do card nas skills que gravam
documento, o poteto inclusive, não é desta regra: desde o `adr-0027` — o card do
Iron sai da própria skill, e uma checagem guarda a chamada —, ele vem da regra
`iron-card`.

A spec 023 — a spec pode nascer numa worktree própria — estende a regra. O
perfil de tracker passa a perguntar onde a spec nasce, e o poteto, que já segue o
perfil, recebe a pergunta dele; o gatilho só a nomeia, porque ela é a única
espera de uma trilha que segue sem esperar. O que o perfil não cobre é o que só o
poteto faz: ele implementa na própria sessão e despacha subagentes, e tanto a
sessão quanto os subagentes trabalham na pasta da sessão. Com a spec numa
worktree, seguir dali mandaria o trabalho para o checkout principal; por isso o
poteto para depois de criar a trilha, e a sessão aberta na worktree, chamada com
o mesmo objetivo, retoma pelo ticket aberto, em vez de propor um ticket novo na
spec que já é dela. A retomada vale só para o objetivo que o ticket aberto
registra: no branch de uma spec mínima, outro objetivo continua ganhando o seu
ticket novo, como antes.

A parada no meio do fluxo é um terceiro ponto, além dos dois que o `adr-0026`
nomeia, a primeira mensagem e o fechamento. O argumento é o mesmo: o poteto
segue para implementar depois de criar a trilha, e uma diretiva que mandasse
parar ali disputaria com a skill. A spec 023 não abriu ADR para isso; o registro
do terceiro ponto é este parágrafo.

**Por que não é `tracker-profile`.** O `tracker-profile` só faz o setup oferecer
o perfil de tracker do anvil. Aqui o poteto passa a **usar** o perfil, sem
copiá-lo: o `new-spec.sh`, a pasta, o formato do ticket e o fechamento da spec
continuam no `docs/agents/issue-tracker.md` e no `anvil-docs`.

**Estreita no texto, não no efeito.** Os três gatilhos são o delta inteiro: os
outros gatilhos, os princípios, a autonomia, os subagentes e os playbooks ficam
verbatim, e o resto do arquivo também. O efeito vai além do texto num caso: com
a spec mínima numa worktree, o gatilho "Minimal spec born in a worktree" suspende
a autonomia e os subagentes da sessão, que não implementa nada e para. Quem
recusa a trilha usa o poteto como o upstream escreveu. O gatilho do card do Iron,
logo depois do "First message, also", é da regra `iron-card`, não desta. Num
merge em que o upstream mexa nesse trecho, a versão do anvil ganha.

---

## `iron-card` — julgamento

Nas skills vendorizadas que gravam um documento: `anvil-to-spec`,
`anvil-to-tickets`, `anvil-wayfinder`, `anvil-grilling`, `anvil-domain-modeling`,
`anvil-research` e `anvil-poteto`. Cada uma ganha, no ponto em que grava o
documento, a chamada do script do card do Iron com o caminho do documento e a
regra da linha que ele imprime.

O delta é um parágrafo por skill, e só ele. O texto exato de cada um vem
abaixo; no arquivo, cada parágrafo é uma linha só, e a linha de contexto, sem
`+`, é a que fica logo acima dele na skill já adaptada: a do upstream, menos no
`anvil-poteto`, em que é o gatilho "First message, also" da `minimal-spec`:

`anvil-to-spec`:

```diff
 3. Write the spec using the template below, …
 
+When publishing writes the spec as a file in the repo, run, right after
+writing it and from the project root, `bash
+"$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <spec file>`. A line it
+prints goes into your final report; when it prints nothing, the report doesn't
+mention the card, Iron or the script.
+
```

`anvil-to-tickets`:

```diff
 - **A real issue tracker (GitHub, Linear, …)** …
 
+When publishing writes the tickets as files in the repo, run, right after
+writing each file and from the project root, `bash
+"$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <ticket file>`. A line
+it prints goes into your final report; when it prints nothing, the report
+doesn't mention the card, Iron or the script.
+
```

`anvil-wayfinder`:

```diff
 Two modes. Either way, **never resolve more than …
 
+Either way, whenever the tracker keeps the map or a ticket as a file in the
+repo, run, right after creating that file and from the project root, `bash
+"$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <file>`. A line it
+prints goes into your final report; when it prints nothing, the report doesn't
+mention the card, Iron or the script.
+
```

`anvil-grilling`:

```diff
 After each block, record its decisions on disk, …
 
+Right after a record's first block is written, by you or by Iron's grill
+script, run, from the project root, `bash
+"$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <record path>`, once
+per record. A line it prints goes into your final report; when it prints
+nothing, the report doesn't mention the card, Iron or the script.
+
```

`anvil-domain-modeling`:

```diff
 Create files lazily: only when you have something …
 
+Right after creating a glossary file, and after writing each ADR, run, from
+the project root, `bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh"
+<file>`; later edits to the glossary don't run it. A line it prints goes into
+your final report; when it prints nothing, the report doesn't mention the
+card, Iron or the script.
+
```

`anvil-research`:

```diff
 3. Save it where the repo already keeps …
+
+When the agent returns the file's path, run, from the project root, `bash
+"$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <path>`. A line it
+prints goes into your final report; when it prints nothing, the report doesn't
+mention the card, Iron or the script.
```

`anvil-poteto`:

```diff
 - First message, also → propose where the …
+- Trail created → right after you write the minimal spec's `spec.md`, or a new
+  ticket in an open spec, run, from the project root, `bash
+  "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <that file>`. A line it
+  prints goes into your final report; when it prints nothing, the report doesn't
+  mention the card, Iron or the script.
```

| Skill | Onde fica o parágrafo | Quando chama |
|---|---|---|
| `anvil-to-spec` | passo 3, depois da publicação | depois de gravar a spec como arquivo |
| `anvil-to-tickets` | passo 5, depois das duas formas de publicar | depois de gravar cada ticket como arquivo |
| `anvil-wayfinder` | "Invocation", depois da frase dos dois modos | depois de criar o mapa e cada ticket como arquivo |
| `anvil-grilling` | depois do parágrafo do registro em disco | depois do primeiro bloco do registro, gravado pela skill ou pelo script do Iron |
| `anvil-domain-modeling` | `SKILL.md`, depois de "Create files lazily" | na criação do glossário e depois de cada ADR |
| `anvil-research` | depois da lista do trabalho do agente | quando o agente devolve o caminho |
| `anvil-poteto` | gatilho logo depois do "First message, also" | depois de gravar o `spec.md` da spec mínima, ou o ticket novo na spec aberta |

Onde a skill grava pelo perfil do tracker, o parágrafo condiciona a chamada a o
tracker gravar arquivo no repositório: num tracker remoto, não há documento.
Quem decide o que ganha card é o script do Iron; o anvil chama para todo
documento gravado. Editar um documento que já existe, sem mudá-lo de lugar, não
chama; a exceção é o `append` do `archive` num destino que já existe, que muda o
conteúdo que o card mostra.

**Por que existe.** A spec 024 — toda skill que grava ou move um documento em
`docs/` chama o card do Iron — paga a consequência "contra" do `adr-0026` — o
card do Iron sai por diretiva, e as skills vendorizadas não mudam —, e o
`adr-0027` — o card do Iron sai da própria skill, e uma checagem guarda a
chamada — o revê na parte do card e registra esta regra como exceção nomeada
ao `adr-0001` — as skills vendorizadas seguem o padrão original. Na diretiva, a
chamada fica longe do ponto da gravação e depende de a sessão lembrar dela: uma
sessão longa, um subagente ou um harness que corte o contexto a perdem. A skill
prescreve a gravação, e o passo do card mora ao lado dela. A checagem
`scripts/iron-card-check.py` lê o `adapt:` do manifesto e acusa a skill com
`iron-card` sem a chamada, inclusive depois de um merge com o upstream que a
apague.

**Por que não é outra regra.** O `docs-remap` muda onde o arquivo mora, e aqui o
caminho fica o mesmo. O `tracker-profile` e o `verification-profile` apontam a
skill para um perfil do projeto; um passo no perfil do tracker não chegaria ao
grill, à pesquisa nem ao glossário, que não o leem, e voltaria a depender de a
sessão ligar o perfil ao momento da gravação. A `minimal-spec` muda o fluxo do
poteto, não o que acontece depois de um documento gravado.

**Convivência.** No `anvil-grilling`, o parágrafo fica por cima do `ask-rounds` e
do `iron-grill`: vale pelos dois caminhos, porque num Chat do Iron quem grava o
bloco é o script do grill. No `anvil-poteto`, fica ao lado dos gatilhos da
`minimal-spec`, e o card da spec mínima sai por esta regra.

**Estreita.** O parágrafo é o delta inteiro: nada mais muda nas skills. No
`anvil-domain-modeling`, o `ADR-FORMAT.md` e o `GLOSSARY-FORMAT.md` descrevem o
formato e não ganham a chamada; as menções a `docs/` deles ficam na lista de
exceções da checagem, presas a cada um desses dois arquivos, porque o `SKILL.md`
grava os mesmos caminhos. Num merge em que o upstream mexa no trecho, o
parágrafo do anvil ganha. Se o upstream deixar de gravar o documento, a regra
sai da skill e do manifesto.

---

## `drop-promo` — julgamento

Só no `anvil-motion-design`. Tira a divulgação do Creator MCP, o serviço
hospedado da LottieFiles: o `strip` deixa fora o `reference/export-and-render.md`,
que só trata dele, e esta regra tira do `SKILL.md` o que aponta para esse arquivo.

São dois trechos, e só eles: a seção "Rendered File Exports (Creator MCP)"
inteira, com o `---` que a fecha, e a linha do `export-and-render.md` na "File
Reference".

**Por que existe.** A skill mandava sugerir a instalação de um servidor remoto do
autor em todo projeto que usasse o anvil. E o `strip` sozinho não basta: sem o
arquivo, os dois links do `SKILL.md` quebram, e o `verify` reprova.

**Estreita.** Só sai texto que oferece serviço hospedado do autor. Menção a Lottie
como formato ou biblioteca de animação fica. O `verify` acusa pelo link quebrado
se um merge trouxer os trechos de volta. Num merge em que o upstream mexa neles, a
versão do anvil ganha. Decidida no `adr-0028` — o anvil vendoriza a motion-design
sem o Creator MCP e com três correções.

---

## `upstream-fix` — julgamento

Só no `anvil-motion-design`. Corrige na cópia uma falha do upstream que o
operador mandou corrigir. **Cada falha é listada aqui, com o texto que muda;** sem
a entrada na lista, a correção não é adaptação e vale o "nunca" do fim deste
arquivo.

| Falha | Correção | Onde |
|---|---|---|
| O `SKILL.md` não traz a regra de `prefers-reduced-motion`, e o checklist a trata como HIGH | vira a regra 5 das CRITICAL, com link para o `context-adaptation.md`, e a falta dela sobe para CRITICAL no checklist | `SKILL.md`, `reference/quality-checklist.md` |
| O stagger "Dramatic" vai até 600ms, e o limite geral é 500ms | `<600ms` vira `<500ms` | `SKILL.md`, `reference/timing-easing-tables.md` |
| A camada ambient é obrigatória num arquivo e só MEDIUM noutro | a primary é a obrigatória, a falta da secondary é HIGH, e a ambient é opcional, só onde serve ao contexto | `SKILL.md`, `reference/quality-checklist.md`, `director/core-philosophy.md`, `director/decision-framework.md` |

**Por que existe.** As três são contradições internas: o agente recebe duas ordens
opostas conforme o arquivo que carrega, e a de acessibilidade só aparece se ele
abrir um arquivo de apoio.

**Estreita.** Nada além da tabela muda. Quando o upstream corrigir uma das falhas,
a versão dele ganha, e a linha sai da tabela; vazia a tabela, a regra sai do
manifesto. Decidida no mesmo `adr-0028`.

---

## `keep` e `strip` — declarativas

Vivem no manifesto, e o script obedece.

**`keep`** — arquivos do anvil **dentro** de uma skill vendorizada. O sync não os
mescla, não os apaga por não existirem upstream, e não reclama deles.

```yaml
keep: [RULE.md, VENDOR.md]
```

**`strip`** — arquivos do upstream deliberadamente fora. Registrados para o
update **não os re-adicionar** a cada sincronização.

```yaml
strip: [agents]                      # metadados do Codex, que não usamos
strip: [scripts, "playbooks/autonomous-run.md"]   # o que não sobreviveu do poteto-mode
```

Sem o `strip` registrado, todo update traz de volta o que você tirou, e você
tira de novo, para sempre.

---

## O que nunca é adaptação

Isto não são regras — são coisas que a gente **não faz**, e vale escrever para
não haver dúvida no calor do momento:

- **Traduzir.** As skills ficam no idioma do autor. Quem garante o pt-BR na saída
  é a regra do `claude_boot.md`, não o idioma do arquivo.
- **Enxugar.** Duplicação entre `SKILL.md` e `reference/` costuma ser desenho
  deliberado — o `SKILL.md` é a porta de entrada que evita carregar tudo.
- **Uniformizar vocabulário** entre skills adotadas. `issues/` convivendo com
  outra palavra é o preço do merge limpo.
- **Corrigir erro do upstream**, fora da lista da `upstream-fix`. Reporte lá. A
  correção volta no próximo sync e beneficia todo mundo; corrigir aqui cria
  divergência num arquivo que o autor vai consertar de qualquer jeito. Registre no
  `VENDOR.md` para quem esbarrar.
