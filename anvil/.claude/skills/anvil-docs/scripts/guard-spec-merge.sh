#!/usr/bin/env bash
# guard-spec-merge.sh — hook PreToolUse/Bash que chama o validate.sh.
#
# Existe porque uma spec do mosk chegou ao branch padrão sem archive, com o
# verificador instalado, correto e nunca invocado. Uma garantia sem chamador tem
# a força de uma prosa e o custo de um programa.
#
# Bloqueia (exit 2) a INVOCAÇÃO de merge/PR quando a spec do branch tem ticket
# sem `Status: resolved`, ou quando ela ainda não foi arquivada. Cobre o PR do
# GitHub (`gh pr` e o `gh api` com POST em `repos/<o>/<r>/pulls`), o do Gitea
# (`tea pr`) e o `git merge`. Com o checkout na branch base, cobre também o `git
# rebase`, o `git reset` e o `git pull .` que levam para ela um branch de spec:
# o `git rebase {spec}` na `main` põe a spec na `main` como o merge, sem conferir
# nada. Fora da branch base esses três passam: o `git rebase main` no branch da
# spec é o jeito de atualizá-la, e o rebase de um branch sobre outro não toca a
# base. Na branch base, alvo sem número de spec também passa, sem a suíte.
#
# É instalada uma vez por usuário e roda em todo repositório da máquina: o hook
# do Claude Code fica no ~/.claude/settings.json, e o do omp em
# ~/.omp/agent/hooks/pre/. Por isso só age em projeto anvil — o que tem a rule
# de configuração .claude/rules/anvil.md que o boot escreve. Fora dele sai 0, sem
# mensagem. A raiz vem do projeto; o validate.sh, da instalação de usuário, ao
# lado deste script.
#
# "A spec do branch" é a do branch que o merge ou o PR leva, e não a do checkout:
# cada branch que o `git merge` nomeia, o `--head` do `gh pr create` e do `tea pr
# create` (o `head=` do `gh api`), ou o branch atual quando o PR não diz o
# `--head`, e no `gh pr merge` e no `tea pr merge`. Olhando o checkout, o merge
# local disparado da `main` — o jeito natural de mesclar — passava sem conferir
# nada, porque a `main` não tem número; e o PR de um branch sem spec, aberto de um
# checkout numa spec aberta, era bloqueado pela spec errada. `git merge` sem
# branch nomeado não leva branch de spec nenhum. `git cherry-pick` fica de fora de
# propósito: é como se integra trabalho com a spec ainda aberta.
#
# Liberados tickets e archive, a guarda confere a suíte do commit que entra: a
# ponta de cada alvo, pelo `gate.sh check`, ao lado deste script. SHA já verde
# passa sem a suíte rodar. SHA sem registro roda o `gate.sh run` — no checkout,
# quando o alvo é o HEAD e a árvore está limpa; num worktree temporário, no
# commit do alvo, nos outros casos — e qualquer saída que não seja 0, a suíte
# vermelha ou o bloco quebrado, bloqueia, com o fim da saída. Commit sem a seção
# do gate no `.claude/rules/anvil.md`, pelo `gate.sh has`, passa sem rodar nada.
# A suíte roda dentro do hook: por isso o hook instalado tem `timeout` de 30
# minutos, no Claude Code e no omp. No worktree temporário só existe o que é
# versionado: a suíte que precisa de dependência instalada ou de `.env` fica
# vermelha ali. O caminho é rodar o `gate.sh run` no checkout do alvo, com a
# árvore limpa, antes do merge ou do PR: o SHA registrado passa sem a suíte.
#
# As duas metades importam. Fechar os tickets e deixar a spec em `docs/specs/`
# é o caso do mosk de novo, um passo adiante: a spec chega ao branch padrão sem
# archive, e arquivar depois já não cabe no branch da spec — vira commit direto
# no branch padrão, ou um segundo PR. Por isso o `/anvil-docs archive` roda ANTES
# do merge ou do PR, no mesmo branch, e é commitado: a spec é lida do commit de
# cada branch, não do disco.
#
# --- Postura: fail-CLOSED -----------------------------------------------------
#
# A pergunta natural — "isto é uma invocação?" — produz uma blocklist, e
# blocklist erra por omissão. A security review do mosk encontrou SETE formas que
# passavam: newline separando comandos, prefixo de env, caminho absoluto,
# `command`, e três variantes de heredoc. Três delas acontecem sem nenhuma
# intenção de burlar.
#
# A pergunta foi invertida:
#
#   1. Se o comando não menciona nenhum dos verbos, ignora. Substring, barato.
#   2. Se menciona, a resposta padrão é VERIFICAR. Só ignora quando conseguir
#      PROVAR que toda ocorrência é menção — texto dentro de string, corpo de
#      heredoc, comentário ou argumento de outro comando (`echo git merge`).
#   3. Qualquer coisa que impeça a prova (sem python3, parse falhando, heredoc
#      sem fim) resulta em VERIFICAR, não em ignorar. E, sem prova de quais
#      branches o merge ou o PR leva — alvo com `$` ou crase também não é
#      prova —, confere o branch atual e todo nome no comando com cara de
#      branch de spec.
#
# O python3 roda isolado (`-I`): um PYTHONHOME ou PYTHONPATH vazado no ambiente,
# como o que o AppImage do Iron passa aos terminais, quebrava o python3, e a
# falha virava VERIFICAR para todo comando que cita os verbos — o `gh pr list`, o
# heredoc que grava um ticket.
#
# O custo é falso positivo: o que não se prova menção — `sudo echo git merge`,
# uma aspa sem par — é conferido. É barato — a mensagem diz o que falta — e é o
# lado certo para errar num controle.
#
# --- O que a guarda NÃO pega --------------------------------------------------
#
# Fail-closed vale para o parse, não para tudo o que o shell e o git fazem.
# Passam sem conferência, e ficam aqui para ninguém supor o contrário:
#
#   - comando dentro de comando: `bash -c`, `sh -c`, `eval`, backticks,
#     `"$(git merge ...)"` entre aspas e texto entregue a um shell pelo pipe ou
#     por heredoc (`echo git merge x | sh`, `bash <<EOF`). O comando ali é
#     texto, e texto é menção;
#   - branch que não está na linha: `xargs git merge` é conferido, mas o branch
#     chega pelo stdin; `git merge "$B"` confere os nomes do comando, mas o `B`
#     definido numa chamada anterior não está nele;
#   - verbo ofuscado: `git mer''ge`, `git m\erge`, `g"i"t merge`. O filtro de
#     substring não vê `merge` ali, e o shell junta as partes na execução;
#   - aspa `$'...'`, que o parse não entende: a aspa escapada dentro dela
#     desalinha as outras;
#   - merge, rebase, reset ou pull por SHA, ou por alvo que não resolve para um
#     branch de spec: sem nome de branch não há número, e sem número não há spec;
#   - PR cujo `--head` não existe no repositório local: sem o commit, não há spec
#     para ler nem suíte para rodar;
#   - o `gh pr merge <n>` e o `tea pr merge <n>` disparados de outro branch, como
#     a `main`: a guarda julga o branch atual, e não o head do PR <n>. Só a API do
#     forge diz qual é o head, e resolvê-lo poria a rede dentro do hook;
#   - o `git pull` de outro repositório que não o `.`, como `git pull origin
#     {spec}`: o commit vem do remoto, e a guarda lê só o local. E o merge, o
#     rebase, o reset e o pull por alias do git, que têm outro nome;
#   - a branch base que o `resolve-git.sh` não resolve: sem ela, o rebase, o reset
#     e o pull com alvo de spec são conferidos em qualquer checkout;
#   - o PR por outra rota da API: `gh api graphql` com a mutation
#     `createPullRequest`, `gh api -X PUT .../pulls/<n>/merge`, o `curl` direto na
#     API do GitHub ou do Gitea. Do `gh api`, só o POST que cria o PR é conferido.

set -u
INPUT="$(cat)"

# --- 0. só em projeto anvil ---------------------------------------------------
# Antes de tudo, para que nada seja dito fora dele. O modo de teste decide mesmo
# assim: ele confere o parse, não o projeto.
ROOT="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
if [ "${GUARD_DECIDE_ONLY:-0}" != "1" ]; then
    [ -n "$ROOT" ] && [ -f "$ROOT/.claude/rules/anvil.md" ] || exit 0
fi

# --- 1. filtro barato ---------------------------------------------------------
# `|| exit 0` seria fail-open: grep ausente devolve 127, indistinguível de "não
# encontrou" (1). Só o 1 significa ausência; qualquer outro código verifica.
# Os verbos: `gh pr`, `gh api`, `tea pr`/`tea pulls` e `git … merge`, `rebase`,
# `reset` ou `pull`. Entre `git` e o verbo não há limite: `git -C <caminho>
# merge` põe ali um caminho de qualquer tamanho.
printf '%s' "$INPUT" | grep -qE '(gh|tea)[^"]{0,4}(pr|pull)|gh[^"]{0,4}api|git.*(merge|rebase|reset|pull)'
GREP_RC=$?
if [ "$GREP_RC" -eq 1 ]; then
    [ "${GUARD_DECIDE_ONLY:-0}" = "1" ] && echo "ignora"
    exit 0
fi
if [ "$GREP_RC" -ne 0 ]; then
    echo "guard-spec-merge: grep indisponivel (rc=$GREP_RC) — verificando por precaucao." >&2
fi

# --- 2. tentar provar que é apenas menção -------------------------------------
DECISAO="verifica"
# Os branches que o merge ou o PR leva, um por linha. Até o Python provar quais
# são, vale o branch atual e todo nome com cara de branch de spec: o falso
# positivo é uma spec a mais conferida. `\n` e `\t` do JSON viram espaço para não
# grudarem no nome.
LARGA="$(printf '%s' "$INPUT" | sed 's/\\[nt]/ /g' |
    grep -oE '([A-Za-z0-9._-]+/)*[a-z]+/[0-9]{3}-[A-Za-z0-9._/-]*')"
ALVOS="$(echo HEAD; printf '%s\n' "$LARGA")"
# O Python 3 que de fato executa, pela regra única do find-python.sh, ao lado.
# Carregado só aqui, depois do filtro barato: o teste custa um processo.
. "$(dirname "${BASH_SOURCE[0]}")/find-python.sh"
if acha_python; then
    # shellcheck disable=SC2016  # as aspas simples sao deliberadas: o shell nao
    # deve expandir nada dentro do codigo Python.
    SAIDA="$(printf '%s' "$INPUT" | roda_python -c '
import json, re, shlex, sys

def bail():
    # Na dúvida, verifica. Nunca ignora por falta de prova.
    print("verifica"); sys.exit(0)

try:
    cmd = json.load(sys.stdin).get("tool_input", {}).get("command", "")
except Exception:
    bail()

if not cmd:
    print("ignora"); sys.exit(0)

# Uma passada que conhece aspas tira o que o shell não executa e o shlex não sabe
# ver: comentário, corpo de heredoc e continuação de linha. O comentário do
# shlex começa em qualquer `#` e engole o newline, e `echo a#b; git merge x`
# virava comentário inteiro.
#
# Heredoc só conta fora de aspas, e o corpo vai da linha seguinte até a do
# delimitador. O resto da linha do `<<` fica: `<<\x27EOF\x27 > f` e `<<EOF | tee f`
# são as formas comuns, e procurar o delimitador só no fim da linha as perdia.
# Heredoc sem fim não prova nada.
#
# `(` e `$(` abrem um nível novo, sem aspa: o `-m "$(cat <<\x27EOF\x27 ...)"` de
# todo commit tem o heredoc dentro das aspas duplas, e uma aspa no corpo dele não
# pode fechar a de fora.
#
# O `$(` fora de aspas é parte da palavra, e não separa comando: em `git -C
# $(pwd) merge x`, separar no `(` deixava `merge x` sem `git`. A palavra fica
# com `$_` no lugar, e o conteúdo vai para o fim do texto como comando à parte —
# `echo $(git merge x)` continua conferido. `$((` e `((` são aritmética: `<<` ali
# é deslocamento, não heredoc.
APOSTROFO, ASPAS = "\x27", "\""
HEREDOC = re.compile(r"<<(-?)[ \t]*((?:[^\s;&|<>()\x27\"\\]|\x27[^\x27\n]*\x27|\"[^\"\n]*\"|\\.)+)")

def limpa(text):
    # Cada nível é [aspa, saída, tipo]. Só o `$(` sem aspas tem saída própria.
    raiz, extraidos, pendentes, i, n = [], [], [], 0, len(text)
    pilha = [["", raiz, ""]]
    while i < n:
        c, aspa, out = text[i], pilha[-1][0], pilha[-1][1]
        m = None
        if c == "<" and not aspa and all(t != "$((" for _, _, t in pilha):
            m = HEREDOC.match(text, i)
        if aspa == APOSTROFO:
            pilha[-1][0] = "" if c == APOSTROFO else aspa
            out.append(c); i += 1
        elif c == "\\":
            if not text.startswith("\\\n", i):
                out.append(text[i:i + 2])
            i += 2
        elif text.startswith("$((", i) or (text.startswith("((", i) and not aspa):
            pilha.append(["", out, "$(("])
            k = 3 if c == "$" else 2
            out.append(text[i:i + k]); i += k
        elif text.startswith("$(", i) and not aspa:
            pilha.append(["", [], "$_"])
            i += 2
        elif text.startswith("$(", i) or (c == "(" and not aspa):
            pilha.append(["", out, "("])
            k = 2 if c == "$" else 1
            out.append(text[i:i + k]); i += k
        elif aspa == ASPAS:
            pilha[-1][0] = "" if c == ASPAS else aspa
            out.append(c); i += 1
        elif c == ")" and len(pilha) > 1:
            _, dentro, tipo = pilha.pop()
            if tipo == "$_":
                extraidos.append("".join(dentro))
                pilha[-1][1].append("$_"); i += 1
            elif tipo == "$((" and text.startswith("))", i):
                out.append("))"); i += 2
            else:
                out.append(c); i += 1
        elif c in (APOSTROFO, ASPAS):
            pilha[-1][0] = c; out.append(c); i += 1
        elif c == "#" and (not out or out[-1][-1] in " \t\n;&|()"):
            while i < n and text[i] != "\n":
                i += 1
        elif text.startswith("<<<", i):
            out.append("<<<"); i += 3
        elif m:
            pendentes.append((m.group(1), re.sub(r"[\x27\"\\]", "", m.group(2))))
            out.append(m.group(0)); i = m.end()
        elif c == "\n" and pendentes:
            out.append(c); i += 1
            # Dentro de `$(`, o bash aceita o `)` colado no delimitador: `EOF)"`.
            colado = False
            for tabs, delim in pendentes:
                while not colado:
                    fim = text.find("\n", i)
                    linha = text[i:] if fim < 0 else text[i:fim]
                    recuo = len(linha) - len(linha.lstrip("\t")) if tabs else 0
                    if linha[recuo:] == delim:
                        i = n if fim < 0 else fim + 1
                        break
                    if len(pilha) > 1 and linha[recuo:].startswith(delim + ")"):
                        i += recuo + len(delim); colado = True
                    elif fim < 0:
                        raise ValueError("heredoc sem fim")
                    else:
                        i = fim + 1
            pendentes = []
        else:
            out.append(c); i += 1
    while len(pilha) > 1:
        _, dentro, tipo = pilha.pop()
        if tipo == "$_":
            extraidos.append("".join(dentro))
    return "\n".join(["".join(raiz)] + extraidos)

# O newline vira pontuação, e não espaço: ele separa comandos como o `;`.
try:
    lexer = shlex.shlex(limpa(cmd), posix=True, punctuation_chars=";&|()<>\n")
    lexer.whitespace = " \t\r"
    lexer.commenters = ""
    lexer.whitespace_split = True
    tokens = list(lexer)
except Exception:
    bail()

# posix=True desempacota strings: `echo "gh pr merge"` vira UM token com espaços
# dentro, que nunca casa uma sequência de tokens adjacentes. É isso que separa
# menção de invocação, sem precisar saber onde a string começou.
def nome(tok):
    return tok.rsplit("/", 1)[-1]   # /usr/bin/gh e gh são o mesmo comando

# Conjuntos, não tuplas fixas: `tea` aceita pulls|pull|pr para o mesmo comando e
# create|c / merge|m como ações, o que daria doze tuplas só para ele. Enumerar
# tupla a tupla é como o guardrail do mosk perdeu `tea pr create` inteiro.
FERRAMENTAS = {"gh", "tea"}
SUB_PR = {"pr", "pulls", "pull"}
ACOES = {"create", "c", "merge", "m"}

# O comando simples vai do começo, ou de `;`, `&&`, `|`, `(`, newline, até o
# próximo desses, e a cabeça dele é o primeiro token depois do prefixo de env e
# dos redirecionamentos.
# Cabeça `git`, `gh` ou `tea` é conferida pelo subcomando. Qualquer outra pode
# executar o resto — `command`, `sudo`, `timeout 60`, `if`, `{` —, e aí vale
# qualquer `git` do comando simples. Só a cabeça que nunca executa os argumentos
# prova menção: em `echo git merge x`, o `git` é texto. Lista curta de
# propósito: cabeça fora dela é conferida.
PONTUACAO = set(";&|()<>\n")
SEPARA = set(";&|()\n")
MENCAO = {"echo", "printf", "grep", "egrep", "fgrep", "rg"}
ENV = re.compile(r"[A-Za-z_][A-Za-z0-9_]*=")
# Opção global do git que leva o valor no token seguinte: `git -C . merge x` é
# um merge, e o subcomando é o primeiro token depois das opções.
GIT_VALOR = {"-C", "-c", "--git-dir", "--work-tree", "--namespace",
             "--super-prefix", "--config-env", "--attr-source"}

def pontuacao(tok):
    return tok != "" and set(tok) <= PONTUACAO

# `>&` e `&>` têm `&`, mas redirecionam: separar ali partia `git merge 2>&1 x`
# em dois comandos e fazia `>&2` virar a cabeça de `>&2 echo git merge x`.
# Conjunto fechado: `&&>`, colado, continua separando.
REDIRECAO = {"<", ">", ">>", "<>", "<&", ">&", "&>", "&>>", ">|", "<<", "<<<"}

def redireciona(tok):
    return tok in REDIRECAO

# `gh api` abre o PR com POST em `repos/<o>/<r>/pulls`. O método é o do `-X` ou do
# `--method`; sem eles, o `gh` manda POST quando há parâmetro (`-f`, `-F`,
# `--input`) e GET quando não há. O endpoint é o primeiro argumento que não é
# opção nem valor de opção. Método ou endpoint com `$` ou crase só se sabe na
# execução: sem prova de que não é POST em pulls, vale como se fosse.
#
# Devolve se abre o PR e o branch que ele leva: o campo `head=`, sem o dono de
# `dono:branch`, ou o atual sem ele. Com `--input`, o campo está num arquivo, e o
# branch é None: sem prova.
GH_API_VALOR = {"-X", "--method", "-f", "--raw-field", "-F", "--field",
                "--input", "-H", "--header", "-q", "--jq", "-t", "--template",
                "--hostname", "--cache", "-p", "--preview"}
GH_API_PARAMETRO = {"-f", "--raw-field", "-F", "--field", "--input"}
PULLS = re.compile(r"(^|/)repos/[^/]+/[^/]+/pulls/?($|\?)")

def incognita(tok):
    return "$" in tok or "`" in tok

def gh_api_abre_pr(args):
    metodo, endpoint, parametro, cabeca, entrada = None, None, False, None, False
    args = iter(args)
    for arg in args:
        if redireciona(arg):
            next(args, None)
            continue
        if arg.startswith("--") and "=" in arg:
            opcao, valor = arg.split("=", 1)
        elif arg[:2] in GH_API_VALOR and len(arg) > 2:
            # `-XPOST` e `-X=POST`: a opção curta com o valor colado.
            opcao, valor = arg[:2], arg[2:]
            valor = valor[1:] if valor.startswith("=") else valor
        elif arg in GH_API_VALOR:
            opcao, valor = arg, next(args, "")
        elif arg.startswith("-"):
            continue
        else:
            endpoint = arg if endpoint is None else endpoint
            continue
        if opcao in ("-X", "--method"):
            metodo = valor
        elif opcao == "--input":
            entrada = True
        elif opcao in GH_API_PARAMETRO and valor.startswith("head="):
            cabeca = valor[5:].rsplit(":", 1)[-1]
        parametro = parametro or opcao in GH_API_PARAMETRO
    if endpoint is None:
        return False, None
    post = parametro if metodo is None else metodo.upper() == "POST" or incognita(metodo)
    abre = post and (PULLS.search(endpoint) is not None or incognita(endpoint))
    return abre, cabeca or (None if entrada else "HEAD")

# O branch que o `gh pr create` ou o `tea pr create` leva: o do `--head`, sem o
# dono de `dono:branch`, ou o atual sem ele.
def cabeca_do_pr(args):
    args = iter(args)
    for arg in args:
        if redireciona(arg):
            next(args, None)
        elif arg in ("-H", "--head"):
            return next(args, "HEAD").rsplit(":", 1)[-1]
        elif arg.startswith("--head="):
            return arg[7:].rsplit(":", 1)[-1]
        elif arg.startswith("-H"):
            # `-Hbranch` e `-H=branch`: a opção curta com o valor colado.
            return arg[2:].lstrip("=").rsplit(":", 1)[-1]
    return "HEAD"

# O `git rebase`, o `git reset` e o `git pull .` levam um branch para o branch em
# que agem, como o merge, e só importam quando esse branch é a base. Cada um
# devolve o branch em que age, o sujeito, e os que ele leva, e o shell confere
# os que têm número de spec quando o sujeito é a base.
#
# Os argumentos posicionais saem sem o valor das opções em `valor`, até o `--`,
# que abre o pathspec.
REBASE_VALOR = {"--onto", "-s", "--strategy", "-X", "--strategy-option", "-x", "--exec"}
PULL_VALOR = {"-s", "--strategy", "-X", "--strategy-option", "--depth", "--deepen",
              "--shallow-since", "--shallow-exclude", "-o", "--server-option",
              "--upload-pack", "--negotiation-tip", "-j", "--jobs"}

def argumentos(args, valor):
    posicionais, valores, caminhos = [], {}, False
    args = iter(args)
    for arg in args:
        if redireciona(arg):
            next(args, None)
        elif arg == "--":
            caminhos = True
            break
        elif arg.startswith("--") and "=" in arg:
            opcao, v = arg.split("=", 1)
            valores[opcao] = v
        elif arg in valor:
            valores[arg] = next(args, "")
        elif arg == "-" or not arg.startswith("-"):
            posicionais.append(arg)
    return posicionais, valores, caminhos

# `git rebase [--onto <x>] [<upstream> [<branch>]]`: com o `<branch>`, o git troca
# para ele antes, e é ele que recebe o `<x>` e o `<upstream>`.
def rebase(args):
    pos, valores, _ = argumentos(args, REBASE_VALOR)
    sujeito = pos[1] if len(pos) > 1 else "HEAD"
    return sujeito, [a for a in (valores.get("--onto"), pos[0] if pos else None) if a]

# `git reset [<modo>] <commit>` move o branch atual. Com pathspec — o `--`, ou um
# segundo posicional —, ele volta arquivos e não move nada.
def reset(args):
    pos, _, caminhos = argumentos(args, set())
    return "HEAD", ([] if caminhos or len(pos) > 1 else pos[:1])

# `git pull . <refspec>...` mescla branches do próprio repositório; de um refspec
# `+a:b`, o que entra é o `a`.
def pull(args):
    pos, _, _ = argumentos(args, PULL_VALOR)
    if pos[:1] != ["."]:
        return "HEAD", []
    return "HEAD", [r.lstrip("+").split(":", 1)[0] for r in pos[1:] if r.lstrip("+").split(":", 1)[0]]

NA_BASE = {"rebase": rebase, "reset": reset, "pull": pull}

comandos, atual = [], []
for tok in tokens:
    if pontuacao(tok) and set(tok) & SEPARA and not redireciona(tok):
        comandos.append(atual); atual = []
    else:
        atual.append(tok)
comandos.append(atual)

# Opção (`--no-ff`, `-m`) não é branch — `-` sozinho é, o anterior; o valor dela
# entra na lista, e o validate descarta o que não é branch de spec.
#
# Redirecionamento não encerra a coleta: ele e o destino dele saem, e o que vem
# depois continua alvo — `git merge 2>&1 x` mescla o `x`. O `2` de `2>&1` entra
# na lista, e o validate o descarta.
#
# A lista só prova quais branches o merge ou o PR leva quando cada alvo é literal.
# Alvo com `$` ou crase — `"$B"`, `$(...)` — só se sabe na execução: sem prova,
# vale a lista larga. O PR leva o `--head`, ou o branch atual: `HEAD` na lista.
# No rebase, no reset e no pull, o alvo ou o sujeito incógnito vira `?`, e o shell
# decide com a base: um sujeito `?` pode ser ela, e um alvo `?` na base vale a
# lista larga.
verifica, alvos, incerto, na_base = False, [], False, []
for palavras in comandos:
    j = 0
    while j < len(palavras):
        if ENV.match(palavras[j]):
            j += 1
        elif redireciona(palavras[j]):
            j += 2
        else:
            break
    if j >= len(palavras) or nome(palavras[j]) in MENCAO:
        continue
    cabeca = nome(palavras[j])
    for k in ([j] if cabeca in FERRAMENTAS | {"git"} else range(j, len(palavras))):
        base = nome(palavras[k])
        # `$(which git) merge x`: palavra que só se resolve na execução pode ser o git.
        if base == "git" or "$" in palavras[k]:
            s = k + 1
            while s < len(palavras) and palavras[s].startswith("-"):
                s += 2 if palavras[s] in GIT_VALOR else 1
            if palavras[s : s + 1] == ["merge"]:
                verifica = True
                args = iter(palavras[s + 1 :])
                for arg in args:
                    if redireciona(arg):
                        next(args, None)
                    elif arg == "-" or not arg.startswith("-"):
                        alvos.append(arg)
                        incerto = incerto or "$" in arg or "`" in arg
            elif s < len(palavras) and palavras[s] in NA_BASE:
                sujeito, levados = NA_BASE[palavras[s]](palavras[s + 1 :])
                sujeito = "?" if incognita(sujeito) else sujeito
                for alvo in levados:
                    verifica = True
                    na_base.append("base\t%s\t%s" % (sujeito, "?" if incognita(alvo) else alvo))
        if base in FERRAMENTAS:
            resto = palavras[k + 1 : k + 3]
            if len(resto) == 2 and resto[0] in SUB_PR and resto[1] in ACOES:
                verifica = True
                alvo = cabeca_do_pr(palavras[k + 3 :]) if resto[1] in ("create", "c") else "HEAD"
                alvos.append(alvo)
                incerto = incerto or incognita(alvo)
        if (base == "gh" or "$" in palavras[k]) and palavras[k + 1 : k + 2] == ["api"]:
            abre, alvo = gh_api_abre_pr(palavras[k + 2 :])
            if abre:
                verifica = True
                if alvo is not None:
                    alvos.append(alvo)
                incerto = incerto or alvo is None or incognita(alvo)

# `alvos` na segunda linha é a prova de que a lista saiu do parse, ainda que
# vazia: `git merge` sem branch nomeado não leva spec. Sem ela, vale a lista larga
# montada pelo shell.
if verifica and not incerto:
    print("verifica"); print("alvos"); print("\n".join(alvos + na_base))
elif verifica:
    print("verifica")
else:
    print("ignora")
' 2>/dev/null)"
    DECISAO="${SAIDA%%$'\n'*}"
    case "$SAIDA" in *$'\n'alvos*) ALVOS="${SAIDA#*$'\n'alvos}" ;; esac
    [ -n "$DECISAO" ] || DECISAO="verifica"
else
    echo "guard-spec-merge: python3 indisponivel — verificando por precaucao." >&2
fi

# Modo de teste: imprime a decisão e sai, sem chamar o validate. Existe para que
# as fixtures cubram o lado que importa — o falso negativo — sem recursão.
if [ "${GUARD_DECIDE_ONLY:-0}" = "1" ]; then
    echo "$DECISAO"
    exit 0
fi

[ "$DECISAO" = "verifica" ] || exit 0

# --- 3. verificar -------------------------------------------------------------
# Exit 1, e não 0: o Claude Code mostra ao usuário a saída de erro do hook que
# falha sem ser 2, e o hook do omp a repassa como aviso. Projeto anvil sem
# validador não passa calado.
SCRIPTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VALIDATE="$SCRIPTS/validate.sh"
GATE="$SCRIPTS/gate.sh"
for script in "$VALIDATE" "$GATE"; do
    if [ ! -f "$script" ]; then
        echo "guard-spec-merge: $script nao encontrado — nem o git merge nem o PR do gh ou do tea foi verificado. Reinstale o anvil com /anvil-update." >&2
        exit 1
    fi
done
# O validate e o gate leem o repositório do diretório corrente: o do projeto.
cd "$ROOT" || exit 1

# O rebase, o reset e o pull chegam como `base<TAB>sujeito<TAB>alvo` e só entram
# quando o sujeito é a branch base, e só os alvos com número de spec: os outros
# não levam spec, e a suíte deles não é desta guarda. Sem base resolvida, todo
# sujeito conta como ela.
BASE="?"
na_base() {  # <sujeito>
    local nome
    [ "$BASE" = "?" ] && BASE="$(bash "$SCRIPTS/resolve-git.sh" 2>/dev/null | sed -n 's/^base: //p')"
    [ -n "$BASE" ] && [ "$1" != "?" ] || return 0
    if [ "$1" = HEAD ]; then
        nome="$(git symbolic-ref -q --short HEAD)"
    else
        nome="$(git rev-parse --symbolic-full-name "$1" 2>/dev/null)"
        nome="${nome#refs/heads/}"
    fi
    [ "$nome" = "$BASE" ]
}
de_spec() {  # <alvo>
    local nome ref="$1"
    [ "$ref" = "-" ] && ref="@{-1}"
    nome="$(git rev-parse --symbolic-full-name "$ref" 2>/dev/null)"
    printf '%s' "${nome:-$ref}" | grep -qE '(^|/)[a-z]+/[0-9]{3}-'
}

set --
while IFS= read -r alvo; do
    case "$alvo" in
        "") ;;
        base$'\t'*)
            alvo="${alvo#base$'\t'}"
            na_base "${alvo%%$'\t'*}" || continue
            alvo="${alvo#*$'\t'}"
            if [ "$alvo" = "?" ]; then
                for alvo in $LARGA; do set -- "$@" "$alvo"; done
            elif de_spec "$alvo"; then
                set -- "$@" "$alvo"
            fi ;;
        *) set -- "$@" "$alvo" ;;
    esac
done <<EOF
$ALVOS
EOF
# A lista provada e vazia: o comando nao leva branch nenhum.
[ "$#" -gt 0 ] || exit 0

if OUT="$(bash "$VALIDATE" ship-ready "$@" 2>&1)"; then
    # --- 4. a suíte do commit que entra ---------------------------------------
    # Commit sem a seção do gate, pelo `gate.sh has`, passa antes de o gate rodar,
    # para não criar um worktree que só diria "nada a rodar".
    HEAD_SHA="$(git rev-parse -q --verify 'HEAD^{commit}')"
    VISTOS=" "
    WT=""
    remove_worktree() {
        [ -z "$WT" ] && return
        git worktree remove --force "$WT/arvore" >/dev/null 2>&1
        rm -rf "$WT"
        WT=""
    }
    trap remove_worktree EXIT
    for alvo in "$@"; do
        [ "$alvo" = "-" ] && alvo="@{-1}"
        sha="$(git rev-parse -q --verify "$alvo^{commit}")" || continue
        case "$VISTOS" in *" $sha "*) continue ;; esac
        VISTOS="$VISTOS$sha "
        bash "$GATE" has "$sha" >/dev/null 2>&1 || continue
        bash "$GATE" check "$sha" >/dev/null 2>&1 && continue
        if [ "$sha" = "$HEAD_SHA" ] && [ -z "$(git status --porcelain)" ]; then
            SUITE="$(bash "$GATE" run 2>&1)"
        else
            WT="$(mktemp -d)"
            if ! git worktree add --detach "$WT/arvore" "$sha" >/dev/null 2>&1; then
                echo "Bloqueado: a guarda não conseguiu criar o worktree temporário para rodar a suíte do commit $sha ($alvo), que o merge ou o PR leva." >&2
                exit 2
            fi
            SUITE="$(cd "$WT/arvore" && bash "$GATE" run 2>&1)"
        fi
        RC=$?
        remove_worktree
        [ "$RC" -eq 0 ] && continue
        {
            echo "Bloqueado: a suíte do projeto não passou no commit $sha ($alvo), que o"
            echo "merge ou o PR leva. O fim da saída do gate:"
            echo
            printf '%s\n' "$SUITE" | tail -n 40
            echo
            echo "Corrija, commite e rode o gate com a árvore limpa:"
            echo "bash ~/.claude/skills/anvil-docs/scripts/gate.sh run"
            echo "O SHA verde fica registrado, e a guarda o deixa passar sem rodar a suíte de novo."
        } >&2
        exit 2
    done
    exit 0
fi

cat >&2 <<'CABECALHO'
Bloqueado: a spec do branch que o merge ou o PR leva nao esta pronta. A guarda
confere o git merge e o PR do gh (gh pr, gh api) e do tea (tea pr), e, na branch
base, o git rebase, o git reset e o git pull . que levam um branch de spec.
CABECALHO
printf '\n%s\n\n' "$OUT" >&2
cat >&2 <<'RODAPE'
A ordem e: todo ticket em Status: resolved, depois /anvil-docs archive, os dois
commitados no branch da spec, depois o git merge ou o PR, pelo gh ou pelo tea. A
guarda le a spec do commit de cada branch, nao do disco: o que nao foi commitado
nao conta.
Para conferir: bash ~/.claude/skills/anvil-docs/scripts/validate.sh ship-ready [branch...]
RODAPE
exit 2
