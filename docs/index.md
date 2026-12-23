# Índice da documentação

Last updated: 2026-12-23T00:14:58Z

## Visão geral

- **[Discovery](./discovery/)** — pesquisa, briefings, brainstorming
  - [adaptar-omp-ao-anvil.md](./discovery/adaptar-omp-ao-anvil.md) — proposta
    de integração do anvil com o omp, antes do grill
  - [bench-autonomo.md](./discovery/bench-autonomo.md) — proposta para pôr o
    bench sobre o plan e o run e torná-lo autônomo da entrevista ao relatório,
    antes do grill; histórico: o bench saiu do anvil pelo adr-0024
  - [camadas-anvil-omp.md](./discovery/camadas-anvil-omp.md) — desenho em
    mermaid das camadas, da instalação, da execução e da guarda de merge
  - [gate-sem-criterio-de-parada.md](./discovery/gate-sem-criterio-de-parada.md)
    — por que um par de gates independentes entra em laço num documento, e o que
    muda nas skills
  - [grill-spec-em-worktree.md](./discovery/grill-spec-em-worktree.md) — o
    grill da spec 023: onde a spec nasce numa worktree, quem pergunta e como a
    sessão segue
  - [piloto-automatico-decisoes-do-grill.md](./discovery/piloto-automatico-decisoes-do-grill.md)
    — handoff do grill das specs 007 e 008, com as decisões Q5–Q29 da 008 que
    não estão no ADR-0014
- **[Architecture](./architecture/)** — desenho do sistema, glossário e ADRs
- **[Project](./project/plan.md)** — plano vivo e atualizações datadas

## Roteiro

- **spec-em-worktree** — fechada — [023](./specs/archive/023-extension-spec-em-worktree/)
- **card-do-iron-em-toda-skill** — fechada — [024](./specs/archive/024-extension-card-do-iron-em-toda-skill/)
- **security-audit-vendor** — fechada — [013](./specs/archive/013-feature-security-audit-vendor/)
- **security-audit-record** — fechada — [014](./specs/archive/014-feature-security-audit-record/)
- **security-audit-record-metadata** — fechada — [015](./specs/archive/015-extension-security-audit-record-metadata/)

Relatório da execução: [report.md](./specs/report.md)

## Specs arquivadas

- [024 — Toda skill que grava ou move um documento em `docs/` chama o card do Iron](./specs/archive/024-extension-card-do-iron-em-toda-skill/spec.md) — `extension/024-card-do-iron-em-toda-skill`, 6 tickets
- [023 — A spec pode nascer numa worktree própria](./specs/archive/023-extension-spec-em-worktree/spec.md) — `extension/023-spec-em-worktree`, 5 tickets
- [022 — Verificação no app, gate com SHA verde e skills do pstack pelo manifesto](./specs/archive/022-feature-verificacao-no-app/spec.md) — `feature/022-verificacao-no-app`, 5 tickets
- [021 — O cabeçalho da rule das diretivas tem uma fonte só](./specs/archive/021-extension-directives-rule-header/spec.md) — `extension/021-directives-rule-header`, 1 ticket
- [020 — O `dev-link.sh` gera a rule das diretivas no HOME dev](./specs/archive/020-extension-dev-link-directives-rule/spec.md) — `extension/020-dev-link-directives-rule`, 1 ticket
- [019 — As skills do anvil criam o card do Iron, e o poteto abre ticket ou spec mínima](./specs/archive/019-feature-card-do-iron-nas-skills/spec.md) — `feature/019-card-do-iron-nas-skills`, 6 tickets
- [018 — O workz prepara os worktrees dos implementers, e o anvil o instala e o configura](./specs/archive/018-feature-workz-worktrees/spec.md) — `feature/018-workz-worktrees`, 5 tickets
- [017 — A `implement-spec` conduz a spec, com um review só no fim, e substitui o `anvil-run`](./specs/archive/017-feature-implement-spec-conductor/spec.md) — `feature/017-implement-spec-conductor`, 8 tickets
- [016 — O grill pergunta pela ferramenta de pergunta do harness, em blocos de 10](./specs/archive/016-extension-grill-ask-rounds/spec.md) — `extension/016-grill-ask-rounds`, 3 tickets
- [015 — O registro da auditoria aceita o metadado como a execução o grava](./specs/archive/015-extension-security-audit-record-metadata/spec.md) — `extension/015-security-audit-record-metadata`, 1 ticket
- [014 — O registro da auditoria entra versionado em `docs/security/`](./specs/archive/014-feature-security-audit-record/spec.md) — `feature/014-security-audit-record`, 2 tickets
- [013 — A auditoria de segurança da Cloudflare entra vendorizada](./specs/archive/013-feature-security-audit-vendor/spec.md) — `feature/013-security-audit-vendor`, 2 tickets
- [012 — Push só depois do login, retomada do despacho interrompido e provas da 011](./specs/archive/012-extension-push-after-login/spec.md) — `extension/012-push-after-login`, 9 tickets
- [011 — Branch base e forge neutro](./specs/archive/011-extension-branch-base-and-forge/spec.md) — `extension/011-branch-base-and-forge`, 11 tickets
- [010 — Helper de prova e sobras da 009](./specs/archive/010-extension-proof-harness/spec.md) — `extension/010-proof-harness`, 10 tickets
- [009 — Pontos em aberto do piloto automático](./specs/archive/009-extension-anvil-auto-open-points/spec.md) — `extension/009-anvil-auto-open-points`, 8 tickets
- [008 — Piloto automático: do grill ao fechamento sem pausa humana](./specs/archive/008-feature-anvil-auto/spec.md) — `feature/008-anvil-auto`, 11 tickets
- [007 — Migração lista o que está fora do git e edita o alvo de symlink no repositório](./specs/archive/007-extension-migration-out-of-git/spec.md) — `extension/007-migration-out-of-git`, 4 tickets
- [006 — Instalação por usuário, idioma no chat e cauda do `anvil-next`](./specs/archive/006-feature-user-install-language-next/spec.md) — `feature/006-user-install-language-next`, 7 tickets
- [004 — Robustez e isolamento da camada omp](./specs/archive/004-extension-omp-layer-hardening/spec.md) — `extension/004-omp-layer-hardening`, 11 tickets
- [003 — omp como harness, com camada própria](./specs/archive/003-feature-omp-harness/spec.md) — `feature/003-omp-harness`, 10 tickets
- [002 — O custo de verificar como dado do projeto](./specs/archive/002-feature-custo-de-verificacao/spec.md) — `extension/002-verification-cost-rebase`, 5 tickets
- [001 — Equipe e destilação](./specs/archive/001-feature-team-distill-sentrux/spec.md) — `feature/001-team-distill-sentrux`, 12 tickets

## Conteúdo por domínio

### Agents

- [domain.md](./agents/domain.md) — o que ler antes de explorar, e o vocabulário
  do glossário. Single-context, sob `docs/architecture/`.
- [issue-tracker.md](./agents/issue-tracker.md) — o perfil que as skills de
  fluxo leem: specs e tickets versionados em `docs/specs/{NNN}-{tipo}-{nome}/`,
  com `Blocked by` e `Status`.
- [verification.md](./agents/verification.md) — o critério de parada que as
  skills de verificação leem: classe do achado, orçamento de duas rodadas,
  escopo diff-only da segunda em diante, a régua própria da prosa, e quando a
  suíte roda como gate.

### Architecture

- [glossary.md](./architecture/glossary.md) — o glossário: curadoria, harness, git
  e forge, referências, Iron, segurança, tickets e verificação, com os termos a evitar.
- [overview.md](./architecture/overview.md) — as quatro camadas, o que o anvil
  impõe, com a árvore de `docs/` que inclui `layouts/` e as seis pastas
  corporativas, como o estado é lido do disco, os três harnesses, com a
  `anvil-implement-spec` conduzindo a spec nos três, e a camada omp, com o
  piloto automático, e a herança do mosk.
- **ADRs**
  - [adr-0001](./architecture/adr/adr-0001-skills-vendorizadas-seguem-o-padrao-original.md)
    — skills vendorizadas seguem o padrão original; o anvil impõe só o caminho em `docs/`; **exceção nomeada no adr-0021, no adr-0028, no adr-0031 e no adr-0032**
  - [adr-0002](./architecture/adr/adr-0002-organizacao-documental-e-um-perfil-de-tracker.md)
    — a organização documental é um perfil de issue tracker
  - [adr-0003](./architecture/adr/adr-0003-sem-maquina-de-fases.md)
    — sem máquina de fases: o artefato é o estado; **revisto em parte pelo adr-0024**
  - [adr-0004](./architecture/adr/adr-0004-sync-por-merge-3-way-sem-cache.md)
    — sync por merge 3-way, com o pin do submodule como base
  - [adr-0005](./architecture/adr/adr-0005-ui-com-roteador.md)
    — a camada de UI tem roteador: hallmark e taste são métodos rivais; **revisto em parte pelo adr-0022**
  - [adr-0006](./architecture/adr/adr-0006-stack-como-camada-propria.md)
    — stack é camada própria, com contrato de seis capacidades; **revisto em parte pelo adr-0024**
  - [adr-0007](./architecture/adr/adr-0007-equipe-por-papel-sobre-agent-teams.md)
    — equipe por papel, coordenada por agent teams; **substituído pelo adr-0008**
  - [adr-0008](./architecture/adr/adr-0008-equipe-sai-do-toolkit.md)
    — a equipe por papel sai do toolkit; a máquina de agentes fica
  - [adr-0009](./architecture/adr/adr-0009-toolkit-instalado-fica-versionado.md)
    — o toolkit instalado fica versionado; o boot não escreve no `.gitignore`; **revogado pelo adr-0013**
  - [adr-0010](./architecture/adr/adr-0010-verificacao-tem-criterio-de-parada.md)
    — a verificação tem critério de parada, e ele é ausência de P1; **revisto em parte pelo adr-0023**
  - [adr-0011](./architecture/adr/adr-0011-omp-como-harness-com-camada-propria.md)
    — o omp é harness de primeira classe, com camada própria; a orquestração volta só nela; **emendado pelo adr-0013**; **revisto em parte pelo adr-0023**
  - [adr-0012](./architecture/adr/adr-0012-frontier-em-paralelo-com-isolacao-do-omp.md)
    — o frontier roda em paralelo sob pedido, só com a isolação do omp no modo branch; **revisto em parte pelo adr-0023**
  - [adr-0013](./architecture/adr/adr-0013-toolkit-instalado-por-usuario.md)
    — o toolkit é instalado uma vez por usuário; o projeto fica só com rules e `docs/`; **revisto em parte pelo adr-0025**
  - [adr-0014](./architecture/adr/adr-0014-piloto-automatico-fecha-sem-humano.md)
    — o piloto automático leva o roteiro ao fechamento sem humano; revê em parte o adr-0010 e o adr-0011; **revisto em parte pelo adr-0015, pelo adr-0023 e pelo adr-0024**
  - [adr-0015](./architecture/adr/adr-0015-branch-base-declarado-ou-detectado.md)
    — um branch base só, declarado nas rules ou detectado, de onde todo trabalho sai e para onde volta
  - [adr-0016](./architecture/adr/adr-0016-skills-de-git-servem-gitea-e-github.md)
    — as skills `tea-*` viram `anvil-*` e servem Gitea e GitHub, com remoto ssh ou https
  - [adr-0017](./architecture/adr/adr-0017-prova-pelo-caminho-real-com-resultado-invalido.md)
    — a prova roda pelo `/skill:` real, isolada, e sai inválida quando outro modelo responde; **revisto em parte pelo adr-0024**
  - [adr-0018](./architecture/adr/adr-0018-dev-home-isolado-por-checkout.md)
    — o modo dev usa HOME privado por checkout, sem substituir a instalação publicada dos outros projetos
  - [adr-0019](./architecture/adr/adr-0019-auditoria-de-seguranca-vendorizada-da-cloudflare.md)
    — a auditoria de segurança é a skill da Cloudflare, vendorizada; o versionado é só o registro da auditoria
  - [adr-0020](./architecture/adr/adr-0020-gate-por-ticket-no-commit-que-fecha.md)
    — o gate roda por ticket, no commit que o fecha; commit do meio roda o laço curto se mudar código; **revisto em parte pelo adr-0023**
  - [adr-0021](./architecture/adr/adr-0021-grill-pergunta-pela-ferramenta-do-harness.md)
    — o grill pergunta pela ferramenta de pergunta do harness, em blocos de até 10; exceção nomeada ao adr-0001, pela regra `ask-rounds`; **revisto em parte pelo adr-0024**
  - [adr-0022](./architecture/adr/adr-0022-ui-so-com-hallmark-e-taste.md)
    — a camada de UI fica com dois métodos, hallmark e taste; o redesign e os quatro presets saem com o upstream; revê em parte o adr-0005
  - [adr-0023](./architecture/adr/adr-0023-implement-spec-conduz-a-spec-com-review-unico.md)
    — a `implement-spec` conduz a spec nos três harnesses, com um review só no fim e rodada 2 sobre a correção; o `PASS` não lê `Review:`; revê em parte os adr-0010, adr-0011, adr-0012, adr-0014 e adr-0020; **revisto em parte pelo adr-0024**
  - [adr-0024](./architecture/adr/adr-0024-bench-sai-do-anvil.md)
    — o bench sai do anvil, com o material de terceiro dele, o starter e os scripts do `anvil-stack-payload`, o modo bench do piloto e o `--infra` da prova; revê em parte os adr-0003, adr-0006, adr-0014, adr-0017, adr-0021 e adr-0023
  - [adr-0025](./architecture/adr/adr-0025-gancho-de-worktree-por-projeto.md)
    — o gancho de worktree do workz fica no `.claude/settings.json` do projeto, só no projeto que usa o workz; revê em parte o adr-0013
  - [adr-0026](./architecture/adr/adr-0026-card-do-iron-sai-por-diretiva.md)
    — o card do Iron sai por uma diretiva e pela costura única do `iron-card.sh`; as skills vendorizadas não mudam, e só o poteto, que muda de fluxo, ganha a regra `minimal-spec`; exceção nomeada ao adr-0001; **substituído pelo adr-0031**, que mantém a `minimal-spec`
  - [adr-0027](./architecture/adr/adr-0027-card-do-iron-sai-da-propria-skill.md)
    — o card do Iron sai da própria skill, no ponto da gravação, e a checagem `iron-card-check.py` guarda a chamada no comando de verificação; as vendorizadas ganham a regra `iron-card`, exceção nomeada ao adr-0001; revê em parte o adr-0026, na parte do card; **substituído pelo adr-0031**
  - [adr-0028](./architecture/adr/adr-0028-motion-design-vendorizada-com-correcoes.md)
    — a motion-design da LottieFiles entra vendorizada, sem o Creator MCP e com três correções, pelas regras `drop-promo` e `upstream-fix`, exceção nomeada ao adr-0001; o roteador manda para ela só movimento em interface existente; revê em parte o adr-0022
  - [adr-0029](./architecture/adr/adr-0029-gsap-skills-como-camada-de-codigo-do-motion.md)
    — as oito skills oficiais do GSAP entram como `anvil-gsap-*`, só com o `rename`, ao lado da motion-design: ela decide o movimento, elas escrevem o código quando a animação é em GSAP; complementa o adr-0028
  - [adr-0030](./architecture/adr/adr-0030-slides-vendorizada-do-bento.md)
    — a skill de apresentação é a `bento-slides` do próprio Bento, vendorizada como `anvil-slides` só com o `rename`; o deck é um `.bento.html` fora de `docs/`
  - [adr-0031](./architecture/adr/adr-0031-documento-gravado-ja-e-o-card-do-iron.md)
    — o documento gravado em `docs/` já é o card do Iron; saem o `iron-card.sh`, a diretiva, a regra `iron-card` e a checagem; a `minimal-spec` do poteto continua, exceção nomeada ao adr-0001; substitui o adr-0026 e o adr-0027
  - [adr-0032](./architecture/adr/adr-0032-documentos-do-mesmo-assunto-em-pasta.md)
    — os documentos de um mesmo assunto moram em `docs/discovery/<assunto>/`, e o boot e o adopt garantem o `.iron/ignore` com `docs/agents/`; o ADR só ganha pasta quando é composto ou tem complementares; o grill, a pesquisa e o formato de ADR ganham a regra `document-folder`, exceção nomeada ao adr-0001

### Project

- [acompanhamento.md](./project/acompanhamento.md) — achados P2/P3 de specs
  fechadas que viraram linha de acompanhamento, com origem e consequência.
- [plan.md](./project/plan.md) — o roster de skills, as fases, a verificação e o
  corte do core do mosk.

<!-- custom -->
<!-- /custom -->
