# Configuração do anvil neste repositório

## Comunicação

pt-BR.

## Comando de verificação

A verificação é a conferência do payload, os testes `node --test` dos scripts
do `anvil-docs`, hoje os do script do card do Iron, `iron-card.sh`, do gate,
`gate.sh`, da guarda de merge, `guard-spec-merge.sh`, do validador,
`validate.sh`, e do gancho de worktree do implementer, `workz-worktree.sh`, o
do script de spec nova do `anvil-to-spec`, `new-spec.sh`, os dos scripts do
`anvil-sync`, hoje o da checagem do card do Iron, `iron-card-check.py`, e a
própria checagem do card do Iron sobre as skills do payload:

```bash
bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify &&
node --test anvil/.claude/skills/anvil-docs/scripts/*.test.cjs anvil/.claude/skills/anvil-to-spec/scripts/*.test.cjs &&
node --test .claude/skills/anvil-sync/scripts/*.test.cjs &&
python3 .claude/skills/anvil-sync/scripts/iron-card-check.py
```

Os comandos vão encadeados por `&&`: o `gate.sh` roda o bloco com `bash -c`, sem
`set -e`, e só o código do último comando contaria. Assim, a falha de qualquer
um deles faz o bloco sair diferente de `0`.

Custo medido: 11s o `vendor-sync.sh verify`, 25s o `node --test` do
`anvil-docs`, menos de 1s o do `anvil-sync` e menos de 1s a checagem do card,
38s o bloco inteiro, em 2026-12-18, numa máquina macOS de 12 CPUs.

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
