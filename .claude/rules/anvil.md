# Configuração do anvil neste repositório

## Comunicação

pt-BR.

## Comando de verificação

A verificação é a conferência do payload e os testes `node --test` dos scripts
do `anvil-docs`, hoje os do script do card do Iron, `iron-card.sh`, do gate,
`gate.sh`, da guarda de merge, `guard-spec-merge.sh`, do validador,
`validate.sh`, e do gancho de worktree do implementer, `workz-worktree.sh`, e o
do script de spec nova do `anvil-to-spec`, `new-spec.sh`:

```bash
bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify
node --test anvil/.claude/skills/anvil-docs/scripts/*.test.cjs anvil/.claude/skills/anvil-to-spec/scripts/*.test.cjs
```

Custo medido: 30s o `vendor-sync.sh verify` e 6s o `node --test`, em
2026-12-12, numa máquina Linux de 14 CPUs.

Quem medir diferente corrige este arquivo no mesmo commit. O critério de quando
rodar a verificação está em `docs/agents/verification.md`.

## Modelos por papel

Lidos por `anvil-arena`, `anvil-swarm`, `anvil-interrogate` e `anvil-poteto`.

- `runners`: `opus`, `fable`, `sonnet`
- `cross-judge`: `opus`, `fable`, `sonnet`
- `swarm workers`: `sonnet`
- `interrogate reviewers`: `opus`, `sonnet`

## Git

branch base: main
forge: github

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
