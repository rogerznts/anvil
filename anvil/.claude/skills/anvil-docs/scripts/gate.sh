#!/usr/bin/env bash
# gate.sh — o unico jeito de rodar o gate de um projeto anvil (spec 022).
#
# Uso, de dentro do repositorio, com o anvil na instalacao de usuario:
#   bash ~/.claude/skills/anvil-docs/scripts/gate.sh run
#   bash ~/.claude/skills/anvil-docs/scripts/gate.sh check <sha>
#   bash ~/.claude/skills/anvil-docs/scripts/gate.sh has <sha>
#
# O gate e o primeiro bloco bash da secao de .claude/rules/anvil.md cujo titulo e
# exatamente "## Comando de verificação", o que o anvil-boot grava: da cerca de
# abertura "```bash" ate a cerca de fechamento "```".
#
# run roda o bloco com o bash, da raiz do repositorio, e sai com o codigo dele. No
# 0, grava o SHA do HEAD no registro, mas so se a arvore estava limpa quando o
# gate comecou (git status sem nada, arquivo nao rastreado inclusive): numa arvore
# suja, o verde e o de um estado que nenhum commit guarda. O SHA e o HEAD do
# comeco, nao o do fim: um commit feito enquanto a suite roda nao herda o verde.
# A ultima linha diz o resultado e se o SHA foi registrado.
#
# check sai 0 se o commit ja passou verde, e 1 se nao passou. O commit vem por
# qualquer nome que o git resolva: SHA inteiro ou abreviado, branch, HEAD. Commit
# so de documento herda o verde: o check sai 0 tambem quando o ancestral
# registrado mais proximo, entre os ultimos 1000 do git rev-list do commit, difere
# dele so em arquivos sob docs/. E o caso do archive depois do gate da spec e da
# linha PR: depois do PR, que nao rodam a suite. Um arquivo fora de docs/ no
# caminho, rename inclusive, desfaz a heranca.
#
# has sai 0 se o .claude/rules/anvil.md do commit tem a secao, e 1 se nao tem: e
# como a guarda de merge sabe, sem repetir o titulo, que o commit tem gate a
# rodar.
#
# O registro e $(git rev-parse --git-common-dir)/anvil-gate, um SHA por linha. Fica
# dentro do .git, fora do versionamento, e e o mesmo em todos os worktrees do
# repositorio: o verde visto num worktree vale para o mesmo commit em outro.
#
# Projeto sem .claude/rules/anvil.md ou sem a secao: run avisa e sai 0, sem rodar
# nem registrar nada. Secao sem bloco bash, com o bloco sem a cerca de
# fechamento ou vazio, fora de um repositorio git, ou operacao desconhecida: sai
# 2, com uma linha "gate:" e o motivo, sem rodar nada.
set -u

refuse() { echo "gate: $1"; exit 2; }

case "${1:-}" in
    run|check|has) op="$1" ;;
    *) refuse "a operação é run, check ou has, e veio '${1:-}'" ;;
esac

root="$(git rev-parse --show-toplevel 2>/dev/null)" || refuse "fora de um repositório git"
cd "$root" || refuse "sem acesso à raiz $root"
record="$(git rev-parse --path-format=absolute --git-common-dir)/anvil-gate"
rule=.claude/rules/anvil.md
title='## Comando de verificação'

if [ "$op" != run ]; then
    sha="$(git rev-parse --verify --quiet "${2:-}^{commit}")" || refuse "'${2:-}' não é um commit"
fi

if [ "$op" = has ]; then
    git show "$sha:$rule" 2>/dev/null | grep -qxF "$title"
    exit
fi

if [ "$op" = check ]; then
    [ -f "$record" ] || exit 1
    green="$(git rev-list --max-count=1000 "$sha" | grep -m1 -xFf "$record")" || exit 1
    [ "$green" = "$sha" ] && exit 0
    git diff --no-renames --name-only "$green" "$sha" | grep -qv '^docs/' && exit 1
    exit 0
fi

no_section() { echo "gate: sem a seção '$title' em $rule, nada a rodar"; exit 0; }
[ -f "$rule" ] || no_section

# awk sai com 3 sem a secao, com 4 sem bloco bash nela, com 5 sem a cerca de
# fechamento do bloco. Dentro do bloco, uma linha "## " e comentario do bash, e nao
# titulo.
command="$(awk -v title="$title" '
    $0 == title { section = 1; next }
    section && !block && /^## / { exit }
    section && $0 == "```bash" { block = 1; next }
    block && $0 == "```" { closed = 1; exit }
    block { print }
    END { if (!section) exit 3; if (!block) exit 4; if (!closed) exit 5 }
' "$rule")"
case $? in
    0) ;;
    3) no_section ;;
    4) refuse "a seção '$title' de $rule não tem bloco bash" ;;
    5) refuse "o bloco bash da seção '$title' de $rule não tem a cerca de fechamento \`\`\`" ;;
    *) refuse "$rule não pôde ser lido" ;;
esac
case "$command" in
    *[![:space:]]*) ;;
    *) refuse "o bloco bash da seção '$title' de $rule está vazio" ;;
esac

sha="$(git rev-parse --verify --quiet HEAD)" || sha=""
clean=0
[ -n "$sha" ] && [ -z "$(git status --porcelain)" ] && clean=1

bash -c "$command"
code=$?

if [ "$code" -ne 0 ]; then
    echo "gate: vermelho, saiu com $code"
elif [ "$clean" -eq 0 ]; then
    echo "gate: verde, não registrado: a árvore não estava limpa no commit ${sha:-sem HEAD}"
else
    grep -qxF "$sha" "$record" 2>/dev/null || echo "$sha" >>"$record"
    echo "gate: verde, $sha registrado"
fi
exit "$code"
