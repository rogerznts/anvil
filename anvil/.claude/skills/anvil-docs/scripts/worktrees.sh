# worktrees.sh — as regras de worktree que o anvil segue. Carregado com `.` pelo
# workz-worktree.sh, ao lado, pelo new-spec.sh do anvil-to-spec e pelo stage.sh
# da anvil-plan, da camada omp; não roda sozinho.
#
# checkout_principal <dir>   imprime o checkout principal do repositório de
#   <dir>, físico, achado pelo diretório comum do git: de dentro de uma worktree,
#   o `--show-toplevel` daria a worktree. Sai 1 fora de um repositório git. É a
#   regra única de "esta pasta é uma worktree": é, quando o checkout principal é
#   outro que não ela.
# provisionar_de <anvil.md>  imprime o comando da linha `provisionar:` da seção
#   `## Worktrees`. Nada, sem a seção ou sem a linha: o projeto não usa o workz.
# caminho_workz <principal> <branch>   imprime o caminho que o `workz done`
#   deduz do branch: `<pai>/<repo>--<branch com / e \ trocadas por ->`, ao lado
#   do checkout principal. Outro caminho, e o `workz done` não acha o worktree.
# workz_done <principal> <branch>   roda o `workz done` da raiz, onde ele acha o
#   repositório; ele remove o worktree e o branch e libera a porta que o
#   `--isolated` alocou.
# desfaz_worktree <principal> <branch> <worktree>   desfaz o worktree que acabou
#   de nascer: pelo `workz done`, quando há workz, e pelo git, no que ele deixar.
#   Toda saída vai para stderr.

checkout_principal() {
    local comum
    comum="$(git -C "$1" rev-parse --path-format=absolute --git-common-dir 2>/dev/null)" || return 1
    (cd "$(git -C "$(dirname "$comum")" rev-parse --show-toplevel)" && pwd -P)
}

provisionar_de() {
    awk '
        /^## / { dentro = ($0 ~ /^## Worktrees[[:space:]]*$/); next }
        dentro && /^provisionar:/ { sub(/^provisionar:[[:space:]]*/, ""); print; exit }
    ' "$1" 2>/dev/null
}

caminho_workz() {
    printf '%s/%s--%s\n' "$(dirname "$1")" "$(basename "$1")" "$(printf '%s' "$2" | tr '/\\' '--')"
}

workz_done() {
    (cd "$1" && workz done "$2" --force --delete-branch)
}

desfaz_worktree() {
    if command -v workz >/dev/null 2>&1; then
        workz_done "$1" "$2" >&2
    fi
    [ ! -e "$3" ] || git -C "$1" worktree remove --force "$3" >&2
    ! git -C "$1" show-ref --verify --quiet "refs/heads/$2" || git -C "$1" branch -q -D "$2" >&2
}
