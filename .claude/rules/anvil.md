# Configuração do anvil neste repositório

## Comunicação

pt-BR.

## Comando de verificação

A verificação é a conferência do payload e os testes `node --test` dos scripts
do `anvil-docs`, hoje os do script do card do Iron, `iron-card.sh`, do gate,
`gate.sh`, e da guarda de merge, `guard-spec-merge.sh`:

```bash
bash .claude/skills/anvil-sync/scripts/vendor-sync.sh verify
node --test anvil/.claude/skills/anvil-docs/scripts/*.test.cjs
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
