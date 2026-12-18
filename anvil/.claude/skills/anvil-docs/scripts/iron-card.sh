#!/usr/bin/env bash
# O card do Iron de um documento de docs/ (spec 019). O anvil nao escreve card:
# chama o iron-card.mjs que o Iron entrega, pelo contrato do ADR 0009 do Iron, e
# repassa o que ele diz. A regra do card, o que ganha card, o reapontamento da
# spec arquivada e o "nao duplica" sao todos do script do Iron.
#
# Uso, da raiz do projeto, com o anvil na instalacao de usuario:
#   bash ~/.claude/skills/anvil-docs/scripts/iron-card.sh <documento>
#
# O documento e relativo a raiz do projeto, que e a raiz do git do diretorio
# corrente, ou absoluto. Absoluto, o projeto e a raiz do git da pasta dele, e
# nao a do diretorio corrente: a spec que nasce numa worktree tem o card na
# worktree, de onde quer que a sessao rode. O caminho segue para o Iron relativo
# a essa raiz, ja sem os links simbolicos do caminho.
#
# Saida, no maximo uma linha, para o relatorio final da skill:
#   - projeto sem .iron/: nada, e o script do Iron nao e chamado;
#   - com .iron/: a linha JSON do iron-card.mjs, achado em $IRON_STATE/bin/,
#     senao em ~/.iron-workspace/bin/, e rodado pelo node do PATH. Como no Iron,
#     um ~ no inicio do $IRON_STATE e o HOME, e um caminho relativo vale a partir
#     do diretorio corrente;
#   - sem o documento, sem o iron-card.mjs, sem node ou com erro do script: uma
#     linha "card do Iron nao criado (<motivo>); o Importar do Iron cobre depois".
# Sai 0 em todos os casos: o documento e o produto, e o card nunca falha a skill.
set -u

not_created() {  # <motivo>
    echo "card do Iron não criado ($1); o Importar do Iron cobre depois"
    exit 0
}

doc="${1:-}"
dir="$PWD"
case "$doc" in
    /*) dir="$(cd "$(dirname "$doc")" 2>/dev/null && pwd -P)" || dir="$PWD" ;;
esac
root="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)" || root="$dir"
[ -d "$root/.iron" ] || exit 0

[ -n "$doc" ] || not_created "faltou o caminho do documento"
case "$doc" in
    /*) case "$dir/" in "$root/"*) doc="${dir#"$root"}/${doc##*/}"; doc="${doc#/}" ;; esac ;;
esac
state="${IRON_STATE:-$HOME/.iron-workspace}"
case "$state" in "~" | "~/"*) state="$HOME${state#\~}" ;; esac
script="$state/bin/iron-card.mjs"
[ -f "$script" ] || not_created "sem $script (o Iron ainda não abriu nesta máquina?)"
command -v node >/dev/null 2>&1 || not_created "sem node no PATH"

errors="$(mktemp)" || not_created "sem arquivo temporário para o erro do script"
line="$(node "$script" "$root" "$doc" 2>"$errors")"
status=$?
reason=""
while IFS= read -r l; do
    case "$l" in iron-card:*) reason="$l"; break ;; esac
done <"$errors"
rm -f "$errors"
[ "$status" -eq 0 ] || not_created "${reason:-o iron-card.mjs saiu com $status}"
[ -z "$line" ] || echo "$line"
exit 0
