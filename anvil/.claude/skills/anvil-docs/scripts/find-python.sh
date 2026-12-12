# find-python.sh — acha o Python 3 que de fato executa. Carregado com `.` pelos
# scripts do anvil-docs e do anvil-update; não roda sozinho.
#
# `command -v python3` não basta: no Windows, o atalho da Microsoft Store em
# WindowsApps\python3.exe está no PATH, e executá-lo só imprime "Python was not
# found" e sai 49. Um intérprete só conta se rodar o teste abaixo e sair 0. A
# ordem é python3, python e o launcher oficial do Windows, `py -3`.
#
# acha_python grava no array PY o comando escolhido — array porque `py -3` são
# duas palavras e há script que roda com IFS só de newline — e sai 1 sem nenhum.
# roda_python <args> roda o PY escolhido. No Windows, o Python escreve \r\n no
# stdout, e o bash do Git só tira o \r do fim da substituição de comando: numa
# saída de várias linhas, a primeira linha da guarda virava "verifica\r", que não
# casa com nada, e a guarda deixava passar. Ali a saída perde o \r, com a saída
# do Python preservada; fora do Windows, o Python roda direto.
# Os dois rodam o Python isolado (-I): um PYTHONHOME ou PYTHONPATH vazado no
# ambiente, como o que o AppImage do Iron passa aos terminais, faz o python3 do
# sistema falhar antes de rodar qualquer linha, e a guarda passaria a verificar
# tudo, ou o teste daria o intérprete por ausente.
# dica_python imprime, no Windows, o complemento da mensagem de "sem Python",
# começando por " — "; fora dele, nada, e a mensagem fica como era.

python_executa() {
    "$@" -I -c 'import json, sys; sys.exit(0 if sys.version_info[0] == 3 else 1)' >/dev/null 2>&1
}

acha_python() {
    if python_executa python3; then PY=(python3)
    elif python_executa python; then PY=(python)
    elif python_executa py -3; then PY=(py -3)
    else return 1; fi
}

python_no_windows() {
    case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) return 0 ;; *) return 1 ;; esac
}

roda_python() {
    if python_no_windows; then
        ( set -o pipefail; "${PY[@]}" -I "$@" | tr -d '\r' )
    else
        "${PY[@]}" -I "$@"
    fi
}

dica_python() {
    if python_no_windows; then
        printf '%s' " — no Windows, instale com \`winget install Python.Python.3.12\`; com o Python já instalado, desligue os atalhos python.exe e python3.exe da Microsoft Store em Configurações > Aplicativos > Configurações avançadas de aplicativos > Aliases de execução de aplicativo"
    fi
}
