---
name: anvil-boot
description: "Bootstrap: prepara um projeto para o anvil — garante a instalação de usuário do toolkit, migra o projeto instalado do jeito antigo, gera .claude/rules/, monta ou adota a árvore docs/, escreve o perfil do issue tracker, propõe a rule da stack detectada e confere a guarda de merge. Rode uma vez por projeto, e de novo quando a estrutura mudar bastante."
---

# Boot

Prepara um projeto para o anvil. Roda uma vez; repetir é seguro, porque cada
passo é idempotente e nada é sobrescrito sem aviso.

O toolkit não é copiado para o projeto: ele mora na instalação de usuário, que
vale para todos os projetos da máquina e que o passo 2 garante, com a guarda de
merge inclusive. O projeto recebe o que é dele: `.claude/rules/`, os perfis em
`docs/agents/`, a árvore de `docs/` e o `.iron/ignore`. Um projeto instalado do
jeito antigo, com cópia do toolkit nele, é migrado no mesmo passo 2.

**Nada é escrito sem aprovação**, exceto a árvore vazia de `docs/` e a linha
`docs/agents/` do `.iron/ignore`. Todo o resto — instalação de usuário, migração,
rules, perfil de tracker, rule de stack, `.gitattributes` — é proposto e espera
confirmação.

## 1. Vindo do mosk?

<!-- anvil-verify: allow-mosk-ops — a seção de migração precisa nomear os
     caminhos e marcadores do mosk; é o que o boot vai procurar no disco. -->

Se o projeto tem `.claude/mosk/` ou `.claude/agents/mosk-*.md`, ele roda o
antecessor. **Mostre o plano de migração e espere aprovação antes de apagar
qualquer coisa.**

Sai, porque não existe mais equivalente e ficar no disco só faz o agente
encontrar e tentar usar:

| O quê | Por quê |
|---|---|
| `.claude/agents/mosk-*.md` | as doze personas. Só elas: o diretório fica |
| `.claude/mosk/` | o core: tasks, templates, checklists, scripts, schemas |
| `.claude/skills/mosk-*` | os wrappers de agente e as skills soltas |
| `.claude/skills/tea-*` | as cópias do mosk das skills de git. As do anvil se chamam `anvil-commit`, `anvil-open-pr`, `anvil-open-fast-pr` e `anvil-prune-branches` e vêm da instalação de usuário; a cópia do mosk deixaria no projeto o nome antigo, com o comportamento antigo |
| `.claude/hooks/guard-spec-merge.sh` | a guarda do mosk. A do anvil vem da instalação de usuário |
| em `.claude/settings.json`, só a entrada do hook que chama `.claude/hooks/guard-spec-merge.sh` | chamaria um script apagado a cada comando. O resto do arquivo, hooks do projeto inclusive, fica |

Fica, sem ser tocado:

| O quê | Por quê |
|---|---|
| `.claude/agents/`, fora as personas | os agentes que o projeto escreveu |
| `.claude/rules/` | é do projeto, não do toolkit. Só o `project.md` é revisado no passo 4, porque cita caminhos do mosk |
| `docs/` | é o trabalho. O passo 5 chama o `anvil-docs`, que escolhe entre `scaffold` e `adopt` |

**No `CLAUDE.md`**, o bloco entre `<!-- MOSK:DIRECTIVES:START -->` e `END` sai
inteiro, e nada entra no lugar: as diretivas do anvil chegam pela instalação de
usuário do passo 2, não pelo `CLAUDE.md` do projeto. Não deixe o bloco do mosk,
porque as regras de idioma são diferentes — o mosk mandava escrever artefato em
inglês, o anvil manda em pt-BR.

Diga quantos arquivos serão removidos, listando os diretórios, e **espere o
"pode ir"**.

## 2. Instalação de usuário

O toolkit — skills, agentes, lock, o espelho `~/.agents/skills`, a camada omp e as
diretivas — mora no diretório do usuário. O boot garante que ele está lá:

```bash
if [ -f ~/.claude/anvil.lock ]; then
    echo "instalação de usuário presente; para trocar de versão, rode /anvil-update"
else
    TMP="$(mktemp -d)"
    npx degit rogerznts/anvil/anvil "$TMP"
    bash "$TMP/.claude/skills/anvil-update/scripts/reset-install.sh" --dry-run --from "$TMP"
fi
```

- **Com instalação** → não toque nela e siga para "Projeto instalado do jeito
  antigo", logo abaixo. Diga que a versão instalada fica como está e que quem
  troca de versão é o `/anvil-update`.
- **Instalação de desenvolvimento** → o dry-run recusa e não escreve nada: as
  skills em `~/.claude/` são symlinks do `dev-link` para o payload fonte, na
  máquina de desenvolvimento do anvil. Elas são a instalação de usuário dessa
  máquina. Não instale nem desfaça a ligação; diga isso e siga para "Projeto
  instalado do jeito antigo", logo abaixo.
- **Sem instalação** → o dry-run lista por nome o que entra em `~/.claude/`,
  `~/.agents/skills/` e `~/.omp/agent/`, o que já estava lá e fica, e as
  colisões: skill ou agente seu com o nome de um do payload, que **será
  sobrescrito**. Diga isso numa frase, nomeando as colisões, e **espere
  aprovação**. Então instale:

```bash
bash "$TMP/.claude/skills/anvil-update/scripts/reset-install.sh" --from "$TMP"
rm -rf "$TMP"
```

A instalação põe as diretivas no `~/.claude/CLAUDE.md`, entre os marcadores
`ANVIL:DIRECTIVES`, sem tocar o que está fora deles, e, com a camada omp, na rule
`~/.omp/agent/rules/anvil-directives.md`. **O `CLAUDE.md` do projeto não recebe
bloco**: o que o projeto já tinha nele fica como estava.

Ela também registra a guarda de merge no `~/.claude/settings.json`, como uma
entrada a mais em `hooks.PreToolUse`, sem tocar o resto do arquivo. O passo 8
confere que ela dispara.

**No Windows**, os scripts rodam no bash do Git for Windows. Antes do primeiro
bloco, rode `uname -s; command -v bash`: fora do Git Bash (`MINGW64_NT-…` com
`/usr/bin/bash`), o `bash` do `PATH` costuma ser o `System32\bash.exe` do WSL, que
instala no HOME do Linux. Nesse caso, troque cada `bash` desta seção por
`"$GITBASH"`, com `GITBASH="$(git --exec-path)/../../../bin/bash.exe"`. Sem `npx`,
baixe o payload pelo tarball, no lugar do `npx degit`:

```bash
STAGE="$(mktemp -d)"
curl -fsSL https://codeload.github.com/rogerznts/anvil/tar.gz/HEAD | tar -xz -C "$STAGE"
cp -a "$STAGE"/*/anvil/. "$TMP"/ && rm -rf "$STAGE"
```

No dry-run, o espelho sai por symlink nativo, com o Modo de Desenvolvedor, ou por
junction, sem ele, e a guarda de merge pede um Python 3 que execute: o atalho da
Microsoft Store não conta, e o `ATENÇÃO` diz o `winget install` e o JSON para
registrar o hook à mão. Repasse as duas linhas ao usuário.

### Projeto instalado do jeito antigo

A instalação antiga copiava o toolkit para o projeto: skills, agentes, lock,
espelho, camada omp, a guarda com o hook nas settings e o bloco de diretivas no
`CLAUDE.md`. Uma cópia velha fica inerte no Claude Code, onde a skill de usuário
vence, mas no omp a camada do projeto pode vencer a de usuário; por isso ela sai.
É a mesma migração do `/anvil-update`, do mesmo script, e só deste projeto. Da
raiz dele:

```bash
bash ~/.claude/skills/anvil-update/scripts/migrate-project.sh --dry-run
```

- **Nada a migrar** → siga para o passo 3.
- **Árvore suja** → o script para sem tocar em nada. Peça commit ou stash, para o
  diff da migração mostrar só a remoção, e rode o dry-run de novo. A migração do
  mosk do passo 1, se houve, também precisa estar commitada antes.
- **Com `.claude/anvil.lock` no projeto** → o dry-run lista por nome o que sai,
  guiado pelo lock, e o que fica: skill, agente e arquivo de `.omp/` fora do lock,
  rules, `docs/`, o resto do settings e do `CLAUDE.md`. Diga isso numa frase e
  **espere aprovação**.
- **Sem lock** → o script sai com código 3 e lista as skills e os agentes do
  projeto sem apagar nada, com uma marca nos que têm conteúdo fora do git: se o
  item sair, esse conteúdo não volta pelo git. Mostre a lista com as marcas e
  **pergunte quais não vieram do anvil**; rode o dry-run de novo com a resposta, e
  espere aprovação:

  ```bash
  bash ~/.claude/skills/anvil-update/scripts/migrate-project.sh --dry-run \
       --keep-skills "minha-skill outra-skill" --keep-agents "meu-agente"
  ```

O que sai fica em duas partes. O que o git conhece aparece no `git status` depois
da execução. O que está fora do git sai junto e aparece só no relatório, arquivo
por arquivo, no grupo **"sai junto, fora do git, sem volta pelo git"**: o item sem
nada versionado, como o toolkit que um `.gitignore` antigo, o `.git/info/exclude`
ou o excludes global ignora, e o arquivo ignorado dentro de item versionado, como
um `.DS_Store` ou um `__pycache__/`. Ao pedir a aprovação, nomeie esse grupo: o
que está nele não volta com `git checkout`. A regra de ignore não faz a migração
parar, venha de onde vier; o bloco `ANVIL:INSTALLED` do `.gitignore`, se houver,
fica para o passo 9.

O `CLAUDE.md` e o `.claude/settings.json` que são symlink com o alvo dentro do
repositório, como o comum `CLAUDE.md → AGENTS.md`, têm o alvo editado pelas
mesmas regras, e a mudança aparece no `git status`. O grupo **"passa por
symlink"** lista o que ficou intocado: o item cujo caminho passa por diretório
symlink e o `CLAUDE.md` ou o settings com o alvo fora do repositório. Diga ao
usuário que o item ficou porque a migração não escreve fora do projeto. Se o
alvo é do próprio projeto, ele tira à mão o bloco `ANVIL:DIRECTIVES` ou a entrada
do hook da guarda; se é da instalação de usuário (`~/.claude/CLAUDE.md`,
`~/.claude/settings.json`), deixa como está.

Aprovado, execute, com os mesmos `--keep-*` quando houve a pergunta:

```bash
bash ~/.claude/skills/anvil-update/scripts/migrate-project.sh
```

A remoção do que era versionado fica no `git status` para o usuário revisar e
commitar; o boot não commita.

O dry-run também acusa com `BOOT PENDENTE` o perfil de `docs/agents/` que cita
script pelo caminho da instalação por projeto, como
`.claude/skills/anvil-to-spec/scripts/new-spec.sh`, migrado o projeto ou não. Esse
caminho não existe mais; o passo 6 propõe o perfil do template no lugar.

## 3. Varrer o projeto

Escopo: se o usuário tem uma mudança em vista, varra em volta dela. Senão, mapeie
o projeto inteiro em profundidade representativa.

- estrutura de diretórios até 3 níveis, fora dependência e VCS
- `README.md`, manifestos de pacote, configuração principal, `.env` de exemplo
- amostra de código de cada camada que existir: entrypoint ou rotas, serviços ou
  casos de uso, modelos ou repositórios, componentes de frontend, testes

O que você quer capturar: stack, entrypoints, camadas, comandos, integrações,
convenções, testes, dívida técnica e as pegadinhas operacionais. **Com caminho
verificado** — caminho citado de memória e errado é pior que ausente.

Num projeto com app — tela, servidor ou API que se opera rodando —, capture
também o que os campos da seção `## Verificação no app` do template
`~/.claude/skills/anvil-docs/templates/verification-anvil.md` pedem, para a seção
*Issue tracker* abaixo. Procure em script de dev ou de preview, compose, porta
configurável, healthcheck e no harness de ponta a ponta que o projeto já tem
(Playwright, Cypress).

### Arquivo gerado fora do diff

A revisão lê `git diff`. Arquivo gerado e versionado entra nele inteiro, sem uma
linha revisável: snapshot de migration, saída de codegen, lockfile. Num projeto
com migrations, cada snapshot tem o tamanho do schema inteiro, e o seguinte é
maior que o anterior. Ele cresce a cada spec e ocupa o que a revisão deveria
gastar no código.

Procure os gerados versionados por convenção (diretório de snapshot de
migration, arquivo de tipos gerado, `*.generated.*`, `__generated__/`) e por
marca no próprio arquivo (`@generated`, `DO NOT EDIT`). Meça o peso de cada um no
histórico recente:

```bash
git log -n 50 --numstat --format= | awk '$1 != "-" {
  l[$3] += $1 + $2; t += $1 + $2 }
  END { for (f in l) printf "%d\t%.0f%%\t%s\n", l[f], 100 * l[f] / t, f }' |
  sort -rn | head -20
```

**Achado relevante** é quando os gerados somam uma fatia que a revisão sentiria:
algo como 20% das linhas mudadas, ou um arquivo que cresce a cada migration. O
número é arbitrário; o ponto é a evidência. Sem achado relevante, não proponha
nada.

Com achado, mostre a lista (arquivo, linhas no histórico, proporção) e proponha
uma linha por padrão:

```gitattributes
src/migrations/*.json -diff linguist-generated=true
```

- **Espere aprovação.** Um `.gitattributes` que já existe se **mescla**: só
  entram as linhas que faltam, e as do projeto não se tocam.
- **Diga que é apresentação, não conteúdo.** O arquivo continua versionado e no
  `git add`, e o que depende dele segue funcionando. Para vê-lo:
  `git diff --text -- <arquivo>`.
- **O arquivo escrito à mão ao lado do gerado continua no diff.** O padrão pega o
  snapshot, não a migration que a pessoa escreveu. Confira isso antes de propor.
- **Lockfile é proposta separada.** Tirá-lo do diff esconde troca de dependência,
  e isso é decisão do projeto, não do boot.

Nada muda no `anvil-code-review`: o `git diff` que ele captura já respeita o
atributo.

## 4. Rules

`.claude/rules/` é do projeto: o `/anvil-update` **nunca** toca nele. Markdown
puro, sem frontmatter.

- **`project.md`** — sempre. Propósito do sistema, stack, padrão de arquitetura e
  camadas, convenções de pasta, como rodar os testes, fluxos comuns, e as regras
  que o agente deve seguir neste projeto.
- **`anvil.md`** — sempre. A configuração resolvida: idioma de comunicação
  (default pt-BR), o comando de verificação com o custo medido, a seção Git, a
  lista de modelos por papel que o `anvil-arena`, o `anvil-how` e o
  `anvil-architect` leem, a seção de instalação, para quem clona o projeto, e,
  quando o projeto usa o workz, a seção de worktrees.
- **`frontend.md`** — só se houver código de frontend.

A seção de verificação do `anvil.md` é contrato com o piloto automático, a skill
`anvil-auto`. Ele procura este título na largada e recusa o projeto que não o
tem; depois, roda o bloco na raiz do projeto para provar uma spec antes de
fechá-la, e só a saída `0` vale como prova:

````markdown
## Comando de verificação

```bash
npm test
```
````

- O título é este, exato, e debaixo dele vai **um** bloco `bash`, com o comando
  que roda a suíte inteira a partir da raiz do projeto, sem pedir nada no
  terminal. Quando a varredura achou um typecheck — um script `typecheck` no
  manifesto, `tsc --noEmit`, `mypy`, `cargo check` —, ele entra no mesmo bloco,
  depois da suíte, com `&&`: o bloco é o gate do perfil de verificação. Uma linha
  de prosa antes do bloco pode dizer o que ele cobre.
- O comando sai da varredura do passo 3, com caminho verificado: o script de
  teste do manifesto de pacote, o alvo do `Makefile`, o que o README ou o CI
  rodam. Um comando que o projeto não tem sai diferente de `0`, e nenhuma spec
  fecha.
- Projeto sem suíte declara o que faz as vezes dela — um lint, um build, uma
  checagem de sintaxe — e diz isso na linha de prosa: "Não há suíte de teste. O
  que faz as vezes:".
- **Sem comando conhecido**, pergunte ao usuário qual comando prova o projeto,
  junto com o resto da proposta, e espere a resposta. Não grave a seção vazia,
  nem com um comando inventado: sem resposta, ela fica de fora, e o relatório do
  passo 10 a lista como pendente, porque sem ela o piloto recusa o projeto.

A seção Git do `anvil.md` declara o branch base — de onde o trabalho sai e para
onde volta — e o forge (`gitea`, `github` ou `nenhum`). Da raiz do projeto:

```bash
bash ~/.claude/skills/anvil-docs/scripts/resolve-git.sh
```

O resolvedor dá os valores que resolveu e uma linha `refusal: <campo>: <motivo>`
por recusa, com o campo `base` ou `forge`.

- **Saída `0`:** mostre ao usuário o branch base de `base:` e o forge de `forge:`,
  e peça confirmação ou correção dos dois antes de escrever.
- **Saída `2`:** mostre o motivo de cada linha `refusal:` e pergunte os dois
  valores, branch base e forge. Espere a resposta; não grave a seção com valores
  presumidos.

Com a resposta, escreva a seção com os valores confirmados ou corrigidos, neste
formato (os valores abaixo são exemplo, não defaults):

```markdown
## Git

branch base: main
forge: nenhum
```

Nas linhas de valor vai só o nome do branch e um dos três valores de forge, sem
explicação junto. Depois de escrever, rode o resolvedor de novo: se ainda recusar
— por exemplo, branch inexistente ou forge que não se resolve —, mostre o motivo e
registre a pendência no relatório do passo 10, sem trocar a escolha do usuário.

A seção de modelos do `anvil.md`:

```markdown
## Modelos por papel

Lidos por `anvil-arena`, `anvil-swarm`, `anvil-interrogate` e `anvil-poteto`.

- `runners`: `opus`, `fable`, `sonnet`
- `cross-judge`: `opus`, `fable`, `sonnet`
- `swarm workers`: `sonnet`
- `interrogate reviewers`: `opus`, `sonnet`
```

A seção de instalação do `anvil.md`. O toolkit não vem no clone, e quem clona sem
ter o anvil na máquina precisa saber disso antes de achar que o projeto está
quebrado:

```markdown
## Instalação do anvil

O toolkit do anvil não vem no clone. Ele é instalado uma vez por usuário — em
`~/.claude/`, `~/.agents/skills/` e `~/.omp/agent/` — e vale para todos os
projetos da máquina; o projeto guarda só `.claude/rules/` e `docs/`. Sem a
instalação, as skills e as diretivas do anvil não existem na sessão. Para
instalar, de qualquer diretório:

    TMP="$(mktemp -d)" && npx degit rogerznts/anvil/anvil "$TMP"
    bash "$TMP/.claude/skills/anvil-update/scripts/reset-install.sh" --dry-run --from "$TMP"
    bash "$TMP/.claude/skills/anvil-update/scripts/reset-install.sh" --from "$TMP"

O segundo comando mostra o que entra e o que fica; o terceiro instala. Para
trocar de versão depois, rode `/anvil-update`. No Windows, rode-os no Git Bash,
ou instale do PowerShell com
`irm https://raw.githubusercontent.com/rogerznts/anvil/main/install.ps1 | iex`.
```

A seção de worktrees do `anvil.md` liga o [workz](https://github.com/rohansx/workz)
aos worktrees que a `anvil-implement-spec` cria, um por implementer. É opcional:
pergunte se o projeto usa o workz, junto com o resto da proposta, e ofereça os dois
comandos:

- `workz sync --quiet` — o econômico, proposto: dependências ligadas ao checkout
  principal e `.env` copiado, sem porta, banco nem container;
- `workz sync --isolated --quiet` — para o projeto cujos testes precisam de porta
  ou banco próprios: acrescenta o bloco gerenciado no `.env.local`.

Com não, a seção fica de fora e nada do resto deste trecho roda. Com sim, e com
`command -v workz` achando o binário, grave a seção com o comando escolhido, sem
prosa na linha de valor:

```markdown
## Worktrees

provisionar: workz sync --quiet
```

Depois, da raiz do projeto:

1. Sem `.workz.toml`, rode `workz init -y`. Com ele, deixe-o como está: o
   `post_start` dele é do `workz start` humano, e o `sync` do implementer não o
   roda.
2. Grave no `.claude/settings.json` do projeto os ganchos `WorktreeCreate` e
   `WorktreeRemove` do Claude Code, com estes comandos exatos:

   ```json
   {
     "hooks": {
       "WorktreeCreate": [
         { "hooks": [ { "type": "command", "command": "bash \"$HOME/.claude/skills/anvil-docs/scripts/workz-worktree.sh\" create" } ] }
       ],
       "WorktreeRemove": [
         { "hooks": [ { "type": "command", "command": "bash \"$HOME/.claude/skills/anvil-docs/scripts/workz-worktree.sh\" remove" } ] }
       ]
     }
   }
   ```

   Mescle com o que o arquivo tem: ache a entrada pelo comando exato e
   acrescente só a que falta; nunca sobrescreva o arquivo nem outro gancho. O
   `WorktreeCreate` substitui a criação de worktree inteira do Claude Code, e por
   isso mora no projeto e não no usuário — o ADR-0025 do anvil registra a exceção.
3. Confirme que dispara. Da raiz:

   ```bash
   p="$(printf '{"name":"anvil-boot-check"}' | bash "$HOME/.claude/skills/anvil-docs/scripts/workz-worktree.sh" create)" &&
       test -d "$p" && echo "gancho: cria $p" &&
       bash "$HOME/.claude/skills/anvil-docs/scripts/workz-worktree.sh" remove "$p" &&
       test ! -e "$p" && echo "gancho: remove"
   ```

   As duas linhas de saída provam o gancho. Sem elas, mostre o erro do script e
   registre a pendência no relatório do passo 10.

Sem `workz` no `PATH`, não grave a seção nem os ganchos: diga que o `/anvil-update`
instala o workz e registre a pendência no relatório.

Num `anvil.md` que já existe sem a seção de verificação, sem a seção Git, sem a
lista de modelos, sem a seção de instalação ou sem a de worktrees, proponha
acrescentar só o que falta, sem mexer no resto. Para a seção Git ausente, siga a
detecção e confirmação acima; valor já configurado não se troca. O comando de
teste que um boot antigo gravou sob outro título é o que a seção de verificação
leva.

### O custo da verificação

O comando de verificação vai no `anvil.md` **com o custo medido**. É esse número que
decide quantas vezes a suíte roda durante um ticket. Um número errado faz rodar a
suíte inteira a cada conferida, *porque é rápida*, ou pular a verificação,
*porque é lenta*. Os dois erros vêm do dado, não da disciplina.

**Meça, não estime.** Peça para rodar o comando uma vez: rodar a suíte pode levar
minutos e mexer em banco de teste. Rode em background e cronometre. Só a rodada
que sai `0` vira custo. Com o tempo em mãos, a seção fica assim:

~~~markdown
## Comando de verificação

```bash
pnpm test && pnpm typecheck
```

Custo medido: 3min12s, em 2026-09-23, numa máquina Linux de 16 CPUs.

Quem medir diferente corrige este arquivo no mesmo commit. O critério de quando
rodar a suíte está em `docs/agents/verification.md`.
~~~

- **O comando sai diferente de `0`** → grave o comando sem custo, com uma linha
  que diga a saída e a data, como "Sem custo: saiu 1 em 2026-09-23.", e mostre a
  falha ao usuário. O tempo de uma rodada vermelha não é o custo da suíte.
- **O comando não roda** (falta banco, dependência ou serviço) → grave o comando
  sem custo, com o motivo numa linha. Número estimado não se grava: é o defeito
  que esta seção existe para evitar.
- **Recusado** → grave o comando sem custo e diga que ele ficou sem medição.

**O custo mora só aqui.** O `project.md` diz *como* rodar os testes; quando falar
de custo, aponta para o `anvil.md`. Número repetido em dois arquivos diverge no
primeiro que alguém atualizar e esquecer o outro.

O boot não propõe o laço curto; quando e por que adotá-lo está no perfil de
verificação. Num projeto que já o adotou, a seção fica assim, e cada comando tem
o seu custo:

~~~markdown
## Comando de verificação

```bash
pnpm test && pnpm typecheck
```

- gate: o bloco acima. Custo medido: 16min, em 2026-09-23, numa máquina Linux
  de 16 CPUs.
- `laço curto`: `pnpm test:ticket`. Custo medido: 1min10s, em 2026-09-23, na
  mesma máquina.

Quem medir diferente corrige este arquivo no mesmo commit. O critério de quando
rodar cada um está em `docs/agents/verification.md`.
~~~

Meça os dois do mesmo jeito: só a rodada que sai `0` vira custo.

**Num `anvil.md` que já existe**, o comando configurado não se troca.

- **Sem custo** → proponha medir e acrescentar, e espere aprovação.
- **Com custo, e o medido difere** → mostre os dois, com a data de cada um, e
  espere aprovação para trocar.
- **Sem o typecheck que a varredura achou** → proponha acrescentá-lo ao bloco,
  depois da suíte, com `&&`, e espere aprovação. O resto do comando fica.
- **Custo repetido fora do `anvil.md`** → procure tempo de teste em `CLAUDE.md` e
  nas outras rules. Aponte cada ocorrência, com arquivo e linha, e proponha
  trocá-la por um ponteiro para o `anvil.md`. Não edite sozinho: fora do bloco
  delimitado, o `CLAUDE.md` é do projeto.

Depois, **sugira** rules adicionais, cada uma com uma linha de evidência do
código que a justifica, e **espere aprovação**: `coding-standards.md`,
`testing.md`, `migrations.md`, `permissions.md`, `deploy.md`, `api.md`.

Rule sem evidência não se sugere. Uma lista de seis sugestões genéricas ensina o
usuário a aprovar sem ler.

## 5. Documentação

Chame a Skill tool com **anvil-docs**, sem verbo. Quem escolhe entre `scaffold` e
`adopt` é a regra "Sem verbo explícito" dele, que olha também o glossário e os
ADRs do layout antigo, fora de `docs/`.

Os dois verbos deixam o `.iron/ignore` na raiz do projeto com a linha
`docs/agents/`, que tira os perfis das skills do Workspace do Iron: criam o arquivo
quando ele falta e, quando existe, acrescentam só essa linha. O arquivo é
versionado e entra no relatório do passo 10.

As rules do passo 4 foram escritas antes da movimentação do `adopt`. Se ele moveu
glossário ou ADR, as rules que citam o caminho antigo entram na lista de
referências que ele avisa: proponha trocar pelo caminho novo e espere aprovação.

## 6. Issue tracker

Chame a Skill tool com **anvil-setup**. Ele escreve `docs/agents/issue-tracker.md`
a partir do perfil que o `anvil-docs` fornece.

**É esse arquivo que faz o fluxo funcionar.** O `anvil-to-spec`, o
`anvil-to-tickets`, o `anvil-code-review` e o `anvil-wayfinder` publicam em
`docs/specs/` sem conhecer esse caminho por dentro — eles leem o perfil. Sem ele,
publicam no lugar errado e não reclamam.

Confirme o `docs/agents/verification.md` contra
`~/.claude/skills/anvil-docs/templates/verification-anvil.md`, da instalação de
usuário. É dele que o `anvil-code-review` tira classe, orçamento e escopo
diff-only; sem ele, o critério que se instala sozinho é "nenhum achado aberto".

- **Ausente** → copie o template e escreva a seção `## Verificação no app`,
  abaixo.
- **Existente** → compare seção por seção, pelo título de cada `##`. É o mesmo
  tratamento que a seção de verificação do `anvil.md` recebe na seção *Rules*:
  - seção do template que falta no perfil → proponha acrescentá-la, na posição
    que ela tem no template, e espere aprovação; a `## Verificação no app` que
    falta se escreve como abaixo;
  - seção que existe e é igual à do template → siga sem perguntar;
  - seção que existe e diverge → mostre o diff dela e espere aprovação;
    **nunca sobrescreva** o que o projeto pode ter ajustado;
  - a `## Verificação no app` que existe é do projeto: não se compara com o
    template nem se toca.

A seção `## Verificação no app` sai do template com cada campo, menos o
`método:`, preenchido pelo que a varredura achou, com o comando ou o caminho
verificado. Campo que a varredura não achou fica com o texto do template, e o
`anvil-browser-qa` o completa na primeira verificação. O `método:` fica
**vazio**: quem o escolhe é o usuário, na primeira verificação no app. Projeto
sem app recebe a seção do template como está.

Perfil que o passo 2 acusou por citar o caminho antigo diverge do template pelo
menos nessa linha: mostre o diff contra o template da instalação de usuário,
em `~/.claude/skills/anvil-docs/templates/`, e proponha trocá-lo.

## 7. Stack

Se a varredura encontrou uma stack conhecida — hoje, um `payload.config.ts` —
**proponha** a rule dela com uma linha de justificativa, e espere aprovação:

> *Achei `payload.config.ts` com adapter Postgres. Posso escrever
> `.claude/rules/payload.md` com as quatro ciladas — Local API, transação, loop
> de hook e `--no-isolate` com o plugin multi-tenant —, mais a fronteira do que
> eu posso editar?*

A rule sai da skill `anvil-stack-payload`, arquivo `RULE.md`, com os `{{...}}`
preenchidos pelo que a varredura achou.

A linha do comando de teste é a exceção: o comando já mora na seção de
verificação do `anvil.md`, e repeti-lo na rule cria a segunda cópia que diverge.
Em vez de preencher o `{{TEST_COMMAND}}`, troque a linha inteira por:

```markdown
- **Comando de teste:** o bloco de `## Comando de verificação` do `.claude/rules/anvil.md`
```

## 8. Guarda de merge

Uma verificação que ninguém chama tem a força de uma prosa e o custo de um
programa. O mosk pagou por isso: uma spec dele chegou ao branch padrão ainda
aberta, com o verificador instalado, correto e nunca invocado.

A guarda vem da instalação de usuário e vale para todo projeto anvil da máquina:
o hook do Claude Code fica no `~/.claude/settings.json`, e o do omp na camada em
`~/.omp/agent/hooks/pre/`. Ela reconhece o projeto pela rule `anvil.md` do passo
4, e fora de projeto anvil não faz nada. **O boot não escreve hook nem script no
projeto**, com uma exceção: os ganchos de worktree do workz, do passo 4, que só o
projeto com a seção `## Worktrees` recebe, como registra o ADR-0025 do anvil.

**Confirme que ela dispara.** Instalar sem verificar é repetir o erro que a guarda
existe para evitar. Da raiz do projeto:

```bash
grep -qF 'anvil-docs/scripts/guard-spec-merge.sh' ~/.claude/settings.json 2>/dev/null &&
    echo "hook: registrado" || echo "hook: AUSENTE"
printf '{"tool_name":"Bash","tool_input":{"command":"git merge x"}}' |
    bash ~/.claude/skills/anvil-docs/scripts/guard-spec-merge.sh; echo "saída: $?"
```

Num branch sem número a guarda sai 0; num branch de spec com ticket aberto, ou
com a spec ainda fora de `docs/specs/archive/`, sai 2 e diz o que falta. Com o
hook ausente, a instalação de usuário é de uma versão anterior: aponte o
`/anvil-update`, que o registra.

Diga ao usuário que a guarda está ativa e o que ela bloqueia.

## 9. O `.gitignore` de uma versão antiga

**Nada é escrito no `.gitignore`.** O toolkit não mora no projeto, e o que o
projeto tem em `.claude/` — rules, settings e as skills que ele mesmo escreveu — é
versionado como o resto. Não pergunte o que ignorar.

**Num projeto bootado por uma versão antiga, o `.gitignore` ainda ignora
`.claude/skills/`**, de duas formas: um bloco `ANVIL:INSTALLED`, ou uma linha que
cobre `.claude/skills/` inteiro, com um comentário exato em cima — em duas
versões, com e sem o `--force`. Procure as três. O `awk` tira do fim de cada linha
o espaço, o tab e o `\r` de um `.gitignore` com CRLF, porque o `grep -x` não
casaria com eles:

```bash
awk '{ sub(/[ \t\r]+$/, "") } 1' .gitignore | grep -nxF -A1 \
  -e '# anvil — o toolkit se reinstala com `npx degit rogerznts/anvil/anvil . --force`' \
  -e '# anvil — o toolkit se reinstala com `npx degit rogerznts/anvil/anvil .`' \
  -e '# ANVIL:INSTALLED:START'
```

Achou alguma delas → mostre o que sairia e **espere aprovação**; é o `.gitignore`
do projeto, e tirar as linhas faz o que está em `.claude/skills/` aparecer no
`git status`.

- **O bloco.** Veja o que sai e, com a aprovação, tire:

  ```bash
  bash ~/.claude/skills/anvil-update/scripts/reset-install.sh --unignore --dry-run --to .
  bash ~/.claude/skills/anvil-update/scripts/reset-install.sh --unignore --to .
  ```

  Rodar de novo não muda nada.

- **A linha antiga**, quando o comentário do boot está em cima dela. Apague as
  duas com o comando, não à mão: cada linha mantém o fim de linha que tinha, `\r`
  inclusive, e o `.gitignore` mantém as permissões.

  ```bash
  LINE=2   # o número do comentário, que a busca mostrou antes do ":"
  awk -v n="$LINE" '
      { cr = sub(/\r$/, "") ? "\r" : "" }
      NR == n || NR == n + 1 { next }
      { print $0 cr }' .gitignore > .gitignore.anvil &&
  cat .gitignore.anvil > .gitignore && rm .gitignore.anvil
  ```

  Recusado → as duas linhas ficam. Avise que elas continuam ignorando todo o
  `.claude/skills/`, a skill do usuário inclusive.

- **Linha parecida sem esse comentário** → não toque nela. Foi o usuário que
  escreveu. Avise que ela continua ignorando a skill que ele escrever em
  `.claude/skills/`, e que tirá-la é decisão dele.

## 10. Índice e relatório

Chame o verbo `index` do `anvil-docs`.

Relate: a instalação de usuário, feita agora ou já presente; a migração do projeto
antigo, se houve, com o diff esperando o commit do usuário; o que foi criado, o
que foi proposto e aprovado, o que foi proposto e recusado, e o que ficou
pendente. Nunca commite sozinho.
