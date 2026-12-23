# Acompanhamento

Achados P2 e P3 que sobraram de specs fechadas e não seguraram o fechamento,
pelo critério de `docs/agents/verification.md`. Cada linha diz de onde veio e o
que acontece se ninguém mexer. Quem pegar uma linha abre uma spec `extension`
ligada à spec de origem e tira a linha daqui no mesmo branch.

## Spec 004: robustez e isolamento da camada omp

Origem: `docs/specs/archive/004-extension-omp-layer-hardening/`, que resolveu as linhas A1
a A11 que a spec 003 (omp como harness, com camada própria) deixou aqui: bloqueio
fora do formato, árvore suja, P1 em linha combinada, caixa alta acentuada, check 15,
exemplos do `tela: nao`, desvios sem prova, identificadores em português,
condutores presos ao perfil `docs/specs`, frontier em paralelo e `verify` no bash
3.2. Fica a parte do antigo A9 (os condutores só funcionam com o perfil
`docs/specs`) que a spec deixou de fora.

- **A12 · adaptador de tracker para os condutores.** Out of Scope da spec 004,
  registrado no fechamento, sem classe: é escopo, não achado de review. Com
  outro perfil do `anvil-setup` (GitHub, GitLab, markdown local), a `anvil-plan` e
  o `anvil-auto` recusam com o nome do perfil, e o fluxo segue à mão até a
  `anvil-implement-spec`, que vem do payload e não recusa perfil. Conduzir o
  planejamento nesses perfis pede decidir como spec e ticket aparecem em cada um,
  o que é decisão de grill. Não há projeto usando outro perfil com omp. Enquanto
  ninguém mexer, quem usa outro perfil no omp não tem o planejamento conduzido nem
  o piloto automático.
- **A14 · a `anvil-to-tickets` escreve o título no `Blocked by`.** Ticket 11 da
  spec 004, achado do ponta a ponta antes da rodada 1, sem classe: o leitor de
  `Blocked by` do condutor de então fez o que a spec pede, e o defeito é da skill
  vendorizada. O ticket 02 saiu com
  `Blocked by: 01: Contar severidades de 0 a 3 em arquivo válido`, o formato que o
  template da skill vendorizada aceita. O leitor o deixou fora do frontier como
  bloqueio ilegível, como a spec pede, e o operador corrigiu a linha para `01`.
  Enquanto ninguém mexer, o `roadmap.sh` lê a linha do mesmo jeito, e uma spec
  planejada pelo `anvil-plan` pode aparecer parada no roteiro até o operador
  reescrever a linha.

## Spec 006: instalação por usuário, idioma no chat e cauda do `anvil-next`

Origem: `docs/specs/archive/006-feature-user-install-language-next/`, ticket 05
(migração de projeto antigo), P3 da rodada 1 no `## Comments`. A própria 006
resolveu o P3 da resposta pela metade, `--keep-skills` sem `--keep-agents`, que
agora para com código 2. A spec 007 fechou os P2 das rodadas 2 e 3 e os P3 que as
mesmas correções tocam. Ficam estes.

- **A15 · menção à guarda no settings conta como instalação antiga.** Ticket 05
  da spec 006, rodada 1, P3 (Standards). A migração procura
  `.claude/hooks/guard-spec-merge.sh` no `.claude/settings.json` inteiro, não só
  no comando de um hook. Enquanto ninguém mexer, um settings que cita a guarda
  numa string de `permissions`, por exemplo, faz o projeto contar como instalação
  antiga: o relatório diz "instalação antiga" sem nada a tirar e exige árvore
  limpa sem motivo.
- **A16 · o awk de marcadores da migração repete o do `reset-install.sh`.**
  Ticket 05 da spec 006, rodada 1, P3 (Standards), possível Duplicated Code: o
  `block_lines` e o `markers_ok` do `migrate-project.sh` refazem o awk de
  marcadores `ANVIL:DIRECTIVES` do `reset-install.sh`. Os dois leem arquivos
  diferentes, o `CLAUDE.md` do projeto e o `~/.claude/CLAUDE.md`, com o mesmo
  formato de marcadores. Enquanto ninguém mexer, uma correção de CRLF ou de
  marcador precisa ser feita nos dois scripts, e a que ficar só num deles faz a
  instalação e a migração lerem o mesmo formato de jeitos diferentes.
- **A17 · a árvore de decisão do dry-run se repete nas duas skills.** Ticket 05
  da spec 006, rodada 1, P3 (Standards), possível Duplicated Code e Shotgun
  Surgery: o que fazer com cada saída do dry-run da migração está escrito no passo
  2 do `anvil-boot` e no passo 5 do `anvil-update`. Enquanto ninguém mexer, mudar
  o comportamento do script exige editar as duas skills, e uma tende a ficar para
  trás.
- **A18 · o `json.dump` regrava a formatação do settings inteiro.** Ticket 05 da
  spec 006, rodada 1, P3 (Spec): ao tirar a entrada da guarda, o
  `json.dump(indent=2)` regrava o `.claude/settings.json` inteiro, ou o alvo dele
  quando é symlink dentro do repositório. Enquanto ninguém mexer, um settings com
  outra indentação ou com `\uXXXX` ganha mudança de formatação no diff além da
  remoção, contra o "settings fora da entrada do hook intocados" do critério da
  linha 21 do ticket 05 da 006; o dry-run avisa.
- **A19 · o aviso de perfil acusa caminho da instalação de usuário.** Ticket 05
  da spec 006, rodada 1, P3 (Spec): o aviso de perfil desconta `~/.claude/`,
  `${HOME}/.claude/` e `$HOME/.claude/` com ou sem aspas em volta do `$HOME`
  (`"$HOME"/`, `"$HOME/`, `$HOME"/`). Enquanto ninguém mexer, um perfil em
  `docs/agents/` que cita `/Users/<u>/.claude/skills/<s>/scripts/` ou
  `"${HOME}"/.claude/...` recebe um `BOOT PENDENTE` falso, e o usuário roda o
  `/anvil-boot` atrás de uma linha que já aponta para a instalação de usuário.

## Spec 007: migração lista o que está fora do git e edita o alvo de symlink no repositório

Origem: `docs/specs/archive/007-extension-migration-out-of-git/`, rodada 1 dos
tickets 01 e 03, no `## Comments` de cada um. Os demais P2 e P3 abertos dos quatro
tickets foram aceitos no fechamento, e a decisão está registrada nos `## Comments`.

- **A20 · o grupo "passa por symlink" não mostra o alvo.** Ticket 03, rodada 1,
  P2 (Standards). A linha do `CLAUDE.md` e a do `.claude/settings.json` nesse
  grupo não dizem para onde o link aponta, e o passo 5 do `anvil-update` e o
  passo 2 do `anvil-boot` mandam decidir pelo alvo: do projeto, tirar à mão; da
  instalação de usuário, deixar. Enquanto ninguém mexer, o agente roda `readlink`
  para saber o que dizer ao usuário.
- **A21 · edição parcial em arquivo ignorado não aparece em lugar nenhum.**
  Tickets 01 e 03, rodada 1, P3 (Spec), o mesmo achado. Quando o `CLAUDE.md`, o
  `.claude/settings.json` ou o alvo do symlink de um deles está ignorado pelo git
  e perde só o bloco ou a entrada da guarda, a mudança não aparece no `git status`
  nem no grupo "sai junto, fora do git, sem volta pelo git". Enquanto ninguém
  mexer, o README e as duas skills mandam procurar a mudança onde ela não está; a
  edição aparece só em "sai do projeto", antes da aprovação, e nenhuma linha do
  usuário se perde.
- **A22 · o relato final do boot não fala do que saiu fora do git.** Ticket 01,
  rodada 1, P3 (Standards). O passo 10 do `anvil-boot` diz só que o diff espera o
  commit do usuário; o relato do update ganhou a parte fora do git. Enquanto
  ninguém mexer, quem migra pelo boot não ouve no fim que parte do que saiu não
  volta pelo git.
- **A23 · o grupo fora do git mostra nomes escapados.** Ticket 01, rodada 1, P3
  (Spec). O `git ls-files` que monta o grupo roda sem `-z`, e o
  `core.quotePath=false` não desliga as aspas e os escapes de nome com `"`, `\`
  ou caractere de controle. Enquanto ninguém mexer, esse arquivo aparece no grupo
  com um nome diferente do que está no disco, embora continue listado.
- **A24 · link absoluto por um prefixo symlink conta como fora do repositório.**
  Ticket 03, rodada 1, P3 (Standards e Spec). A raiz vem de `pwd -P`, e um
  `CLAUDE.md` ou settings que aponta para o próprio repositório por um caminho
  absoluto com prefixo symlink, como `/var` → `/private/var` no macOS, é tratado
  como alvo de fora. Enquanto ninguém mexer, o bloco ou a entrada fica para ser
  tirado à mão; a falha é conservadora e não escreve nada indevido.
- **A25 · cadeia de links: um salto só, e as skills dão o motivo errado.** Ticket
  03, rodada 1, P3 (Spec), sobre a decisão do implementer de seguir um salto só.
  Uma cadeia dentro do repositório, `CLAUDE.md → A.md → B.md`, fica intocada no
  grupo "passa por symlink", e as skills dizem que isso acontece porque a
  migração não escreve fora do projeto. Enquanto ninguém mexer, o usuário recebe
  o motivo errado; a ação indicada, tirar à mão o que é do projeto, continua
  certa.
- **A26 · as regras das duas partes e do symlink estão escritas em vários
  lugares.** Tickets 01 e 03, rodada 1, P3 (Standards), Duplicated Code. O
  parágrafo "o que o git conhece / o que está fora do git" está quase igual no
  passo 5 do `anvil-update`, no passo 2 do `anvil-boot`, no README, no cabeçalho
  do `migrate-project.sh` e num comentário em linha; a regra do symlink, em quatro
  comentários do script. Enquanto ninguém mexer, a próxima mudança numa delas
  exige editar todas as cópias, e a que ficar para trás volta a mentir. Vizinha
  da A17, que cobre a árvore de decisão do dry-run nas duas skills.

## Spec 010: helper de prova e sobras da 009

Origem: `docs/specs/archive/010-extension-proof-harness/`. P2 que o operador
deixou para depois no grill de 2026-10-24, por não mudarem o que as provas da
spec afirmam.

- **A27 · o `origin` da fixture fica apontando para o bare apagado.** Ticket 03,
  rodada 1, P2 (Spec). A limpeza do helper apaga o repositório bare, mas deixa o
  `origin` e o upstream no `.git/config` da fixture. Enquanto ninguém mexer, uma
  fixture reaproveitada entre execuções sai `2` na execução seguinte; as provas de
  hoje recriam a fixture a cada vez.

## Spec 011: branch base e forge neutro

Origem: `docs/specs/archive/011-extension-branch-base-and-forge/`. Lacunas de
prova que o operador deixou para depois no grill de 2026-10-25: todas têm verde, e
nenhuma muda comportamento.

- **A30 · a limpeza de branches passa também com o texto antigo.** Ticket 06,
  rodada 1, P2 (Spec). O caso `prune` saiu `0` com o texto de antes, em que o
  modelo atualizou o `master` apesar do `git checkout main` escrito. Enquanto
  ninguém mexer, uma regressão para a `main` fixa na limpeza passa verde.
- **A31 · a prova do PR rápido não conta as chamadas do resolvedor.** Ticket 06,
  rodada 2, P2 (Spec). O vermelho do `origin-head` saiu `0`. Enquanto ninguém
  mexer, um texto que volte a mandar rodar o resolvedor duas vezes, com o branch
  saindo de uma base e o PR indo para outra, passa enquanto o modelo ignorar a
  instrução.
- **A32 · a prova do PR não confere o responsável no Gitea.** Ticket 05, rodada
  1, P2. Enquanto ninguém mexer, uma regressão no responsável do PR do Gitea passa
  sem a prova ver.
- **A33 · o `gh label list` falso não foi capturado do `gh` real.** Ticket 04,
  rodada 1, P2 (Spec). O formato vem do código do `gh`. Enquanto ninguém mexer, se
  o `gh` real divergir, as provas validam as skills contra uma resposta que o
  GitHub não dá.
- **A34 · a regra do `origin` com o bare só está no helper.** Ticket 05, rodada 1,
  P2 (Spec). A fixture cuja URL de push do `origin` é o bare fica como está; isso
  está só no cabeçalho do `proof.sh` e na seção da `anvil-sync`. Enquanto ninguém
  mexer, quem escreve outra prova com forge esbarra na recusa do `origin` local
  sem saber por quê.

## Issue #8: cache de build entre verificações

Origem: issue #8 do anvil (`https://github.com/rogerznts/anvil/issues/8`),
incorporada pela spec 012, que deixou a poda de cache fora do toolkit.

- **A38 · cache de build sem poda entre verificações.** No `ore`, o `target/` de
  um pacote chegou a 191 GB e encheu o disco uma vez. Enquanto ninguém mexer, um
  projeto cujo comando de verificação cresce o cache pode encher o disco no meio
  de uma corrente longa. A poda é do comando de verificação de cada projeto, e
  não do toolkit.

## Spec 013: a auditoria de segurança da Cloudflare entra vendorizada

Origem: `docs/specs/archive/013-feature-security-audit-vendor/`, rodada 1 do
ticket 02, no `## Comments` dele. O P3 de alinhamento no README foi aceito no
fechamento.

- **A39 · o comportamento da auditoria está escrito em dois lugares.** Ticket 02,
  rodada 1, P2 (Standards), Duplicated Code. Que o modo guidance não escreve
  arquivo nem roda as seis fases sem pedido explícito, e o caminho de saída da
  auditoria, estão no README e no ADR-0019, sem nada que force a sincronia; o
  comentário do `dev-link.sh`, terceira cópia na revisão, saiu na integração com o
  `origin/main`. Enquanto ninguém mexer, um `vendor-sync update` que traga mudança
  nesse padrão do upstream exige editar os dois, e o que ficar para trás passa a
  mentir.

## Spec 019: o card do Iron nas skills

Origem: `docs/specs/archive/019-feature-card-do-iron-nas-skills/`, ticket 06. A
prova do ticket cobriu o `anvil-poteto` só fora de branch de spec, onde ele
propõe a spec mínima. O outro destino da mesma regra ficou sem prova: num branch
de spec aberta (`{tipo}/{NNN}-…`), propor um ticket novo nela.

Provado em 2026-12-02, sem linha aberta. Prova 5 do
`workspace/90-iron-card/prove.sh`, fora do git: a fixture `spec` é a da 019 no
branch `feature/001-cupom-desconto`, com o `spec.md` e o ticket 01 commitados, e
o pedido é o mesmo bug de arredondamento da prova 3. `claude-sonnet-5-5`,
**verde** na 1ª execução (código 0, 10 mensagens, todas do modelo pedido). O
primeiro texto, antes de qualquer chamada, propôs "Trilha: spec mínima, tipo
`fix`."; a sessão leu o branch e o playbook e escreveu "Correção da trilha: o
branch `feature/001-cupom-desconto` é de uma spec aberta, então o destino é um
ticket novo nessa spec, não uma spec mínima.", antes de criar qualquer arquivo.
Não rodou o `new-spec.sh`, ficou no branch da spec, e o ticket
`issues/02-arredondar-total-a-centavos.md` nasceu na spec 001, `claimed` até a
validação, com o teste e a correção commitados.

## Spec 024: toda skill que grava ou move um documento em `docs/` chama o card do Iron

Origem: `docs/specs/archive/024-extension-card-do-iron-em-toda-skill/`, rodada 1
do review da spec.

- **A40 · commit de documento com o tipo `test`.** Rodada 1, P3 (Standards). O
  `ea79dfb`, que registra a prova do ticket 06, saiu como `test(spec-024): …`,
  mas só muda o ticket; o tipo certo seria `docs(spec): …`. O histórico não é
  reescrito. Enquanto ninguém mexer, quem filtrar o log por `test` acha um commit
  sem teste.
- **A41 · seis listas do catálogo de adaptações.** Rodada 1, P3 (Standards). O
  catálogo fechado é listado à mão no `ADAPT-RULES.md`, no cabeçalho e no
  `JUDGMENT_RULES` do `vendor-sync.sh`, no `anvil-sync/SKILL.md`, no cabeçalho do
  `anvil-skills.yaml`, no `.claude/rules/project.md` e no `README.md`; o
  `iron-grill` falta em cinco delas. Consolidar num ponteiro para o
  `ADAPT-RULES.md`. Enquanto ninguém mexer, cada regra nova pede seis edições, e
  a lista que ficar para trás mente sobre o catálogo.
- **A42 · o comando de verificação copiado no `project.md`.** Rodada 1, P3
  (Standards). O `.claude/rules/project.md` repete o bloco do comando de
  verificação do `.claude/rules/anvil.md`, em vez de apontar para ele. Enquanto
  ninguém mexer, mudar o comando pede duas edições, e o `gate.sh` só lê a do
  `anvil.md`. Resolvido pela spec 023, que trocou a cópia por um ponteiro; o
  merge da `main` no branch da 024 manteve o ponteiro.
- **A43 · a linha `repointed` do archive não chegou ao chat.** Rodada 1, P3
  (Spec). Na prova 4 do ticket 06, a sessão rodou o `iron-card.sh` com o
  `spec.md` arquivado e o card foi reapontado, mas o texto final foi só a cauda
  do `anvil-next`, sem a linha impressa, que o `ARCHIVE.md` já pede no relatório.
  É falha do modelo, não da chamada. Enquanto ninguém mexer, quem arquiva pode
  não ver no chat que o card foi reapontado. Resolvido pelo ADR-0031 — o
  documento gravado já é o card do Iron —, que tirou a chamada.
- **A44 · a prova sem `.iron/` rodou com a diretiva carregada.** Rodada 2, P3
  (Spec). A prova 5 do ticket 06 não foi refeita sem a seção "Card do Iron", e a
  seção encolhida diz o mesmo que a prova afirma ("sem linha impressa, o relatório
  não menciona o card"). Rodar o cenário `noiron` com o `prove.sh` atual. Enquanto
  ninguém mexer, esse critério não tem prova na condição que a spec pede; o
  risco é baixo, porque o delta da `anvil-to-spec` traz a mesma regra.
  Resolvido depois da v0.32.1: o cenário `noiron` rodou na `main` com a seção
  "Card do Iron" fora das diretivas carregadas, `claude-sonnet-5-5`, verde. A
  spec nasceu na worktree da spec 023, o `iron-card.sh` não imprimiu nada e o
  relatório final não menciona o card, o Iron nem o script. O `check.py` da
  prova passou a procurar a spec também na worktree e a conferir só as chamadas
  do script e o relatório final, que é o critério do ticket 06.
- **A45 · a linha de contexto do delta do `iron-card` no poteto.** Rodada 2, P3
  (Standards). O `ADAPT-RULES.md` diz que a linha de contexto de cada delta é "a
  do upstream", mas no `anvil-poteto` ela é o gatilho que a `minimal-spec`
  acrescenta. Enquanto ninguém mexer, quem reaplicar a regra num ressync procura
  no upstream uma linha que não existe lá. Resolvido no diagnóstico das specs 023
  e 024: o `ADAPT-RULES.md` diz que a linha é a da skill já adaptada e ressalva o
  poteto.
- **A46 · o ADR-0027 e o `append` do archive.** Rodada 2, P3 (Standards). O
  ADR-0027 diz que editar documento existente sem mudá-lo de lugar não chama o
  script, e no mesmo parágrafo manda o archive chamar para o destino alterado em
  `append`. Nomear o `append` como exceção. Enquanto ninguém mexer, o registro da
  decisão dá duas instruções opostas. Resolvido no diagnóstico das specs 023 e
  024: o ADR-0027 e o `ADAPT-RULES.md` nomeiam o `append` como exceção.
- **A47 · mensagem de exceção malformada com o vocabulário antigo.** Rodada 2,
  P3 (Standards). O `iron-card-check.py` diz "a exceção precisa de skill, caminho
  e motivo", mas o primeiro campo agora é o escopo, `<skill>` ou
  `<skill>/<arquivo>`. Enquanto ninguém mexer, quem errar a linha recebe uma
  mensagem que não descreve o formato. Resolvido no diagnóstico das specs 023 e
  024: a mensagem fala em escopo.
- **A48 · tipo e escopo de dois commits da correção.** Rodada 2, observação
  (Standards). O `8e4e6dd`, `refactor(anvil-docs)`, não toca o `anvil-docs`, e a
  regra da saída do `SECURITY.md` entrou no `18825ba`, o `fix` do archive. O
  histórico não é reescrito. Enquanto ninguém mexer, o log atribui mudanças ao
  escopo errado.
- **A49 · spec mínima numa worktree com o `.iron/` só no checkout principal.**
  Diagnóstico das specs 023 e 024. Com o `.iron/` ignorado pelo git, a worktree
  da spec nasce sem ele, e o `iron-card.sh`, que agora toma o projeto da pasta
  do documento, fica em silêncio: a spec mínima não ganha card. Num projeto que
  rastreia o `.iron/cards/`, como este, o card nasce na worktree. Enquanto
  ninguém mexer, num projeto com o `.iron/` fora do git o card da spec nascida
  numa worktree só aparece pelo Importar do Iron. Resolvido pelo ADR-0031: o Iron
  lê a pasta, sem depender do `.iron/`.
- **A50 · a chamada do card para o `report.md` não cria card.** Diagnóstico das
  specs 023 e 024. O Iron não dá card a `docs/specs/report.md` (regra
  `cardlessDocument`), e o `anvil-auto` o chama por contrato, porque quem decide
  o que ganha card é o Iron. Enquanto ninguém mexer, a chamada só devolve
  `unchanged`; se o Iron passar a dar card ao relatório, ele já chega ao checkout
  certo. Resolvido pelo ADR-0031, que tirou a chamada.
