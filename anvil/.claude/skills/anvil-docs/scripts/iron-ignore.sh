#!/usr/bin/env bash
# iron-ignore.sh — garante a linha `docs/agents/` no .iron/ignore do projeto.
#
#   iron-ignore.sh        # na raiz do git, ou no diretório corrente sem git
#
# O Workspace do Iron mostra todo .md de docs/, menos o que o .iron/ignore tira,
# na sintaxe do .gitignore. O `scaffold` e o `adopt` chamam este script. Sem o
# arquivo, ele o cria; com o arquivo, acrescenta só a linha que falta, no fim, sem
# tocar nas outras. Rodar de novo não muda nada.

set -euo pipefail

LINE='docs/agents/'
ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || ROOT="$PWD"
FILE="$ROOT/.iron/ignore"

if [ ! -e "$FILE" ]; then
    mkdir -p "$ROOT/.iron"
    printf '%s\n' "$LINE" > "$FILE"
    echo ".iron/ignore criado com $LINE"
# `/docs/agents/` e `docs/agents` tiram a mesma pasta.
elif grep -qE '^/?docs/agents/?[[:space:]]*$' "$FILE"; then
    echo ".iron/ignore já tem $LINE"
else
    # Sem quebra no fim, a linha nova grudaria na última.
    [ -z "$(tail -c 1 "$FILE")" ] || echo >> "$FILE"
    printf '%s\n' "$LINE" >> "$FILE"
    echo ".iron/ignore ganhou $LINE"
fi
