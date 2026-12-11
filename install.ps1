# install.ps1 - instala o anvil no Windows, a partir do PowerShell, sem Node.
#
#   irm https://raw.githubusercontent.com/rogerznts/anvil/main/install.ps1 | iex
#
# E um wrapper fino. Quem instala e o reset-install.sh do payload, rodado pelo
# bash do Git for Windows; este script so:
#   1. acha o Git Bash: ANVIL_BASH, o InstallPath do registro do Git for Windows,
#      `git --exec-path` e %ProgramFiles%\Git\bin\bash.exe. Sem ele, para: as
#      skills do anvil sao scripts bash;
#   2. confere o Python 3, executando python3, python e py -3, e avisa que sem ele
#      a guarda de merge do Claude Code fica de fora;
#   3. baixa o payload pelo tarball do GitHub, com o tar.exe do Windows;
#   4. roda o reset-install.sh --dry-run, mostra a saida e pede confirmacao;
#   5. roda o reset-install.sh.
# A logica do reset nao e portada para ca: duas implementacoes divergem.
#
# Install-Anvil -From <payload> pula o download e instala de uma copia local do
# payload, o diretorio anvil/ de um clone.
#
# As mensagens vao sem acento: o Windows PowerShell 5.1 le um .ps1 sem BOM como
# ANSI.

function Find-AnvilGitBash {
    $candidatos = @()
    if ($env:ANVIL_BASH) { $candidatos += $env:ANVIL_BASH }
    foreach ($chave in 'HKLM:\SOFTWARE\GitForWindows', 'HKCU:\SOFTWARE\GitForWindows') {
        $raiz = (Get-ItemProperty -Path $chave -Name InstallPath -ErrorAction SilentlyContinue).InstallPath
        if ($raiz) { $candidatos += Join-Path $raiz 'bin\bash.exe' }
    }
    if (Get-Command git -ErrorAction SilentlyContinue) {
        $exec = git --exec-path
        if ($LASTEXITCODE -eq 0 -and $exec) { $candidatos += Join-Path $exec '..\..\..\bin\bash.exe' }
    }
    if ($env:ProgramFiles) { $candidatos += Join-Path $env:ProgramFiles 'Git\bin\bash.exe' }
    foreach ($c in $candidatos) {
        if (Test-Path -LiteralPath $c -PathType Leaf) { return (Resolve-Path -LiteralPath $c).Path }
    }
    return $null
}

# A mesma regra do find-python.sh: so conta o interprete que executa. O atalho da
# Microsoft Store em WindowsApps esta no PATH e sai 49.
function Find-AnvilPython {
    foreach ($c in @(@('python3'), @('python'), @('py', '-3'))) {
        if (-not (Get-Command $c[0] -ErrorAction SilentlyContinue)) { continue }
        $argumentos = @($c | Select-Object -Skip 1) + @('-c', 'import json, sys; sys.exit(0 if sys.version_info[0] == 3 else 1)')
        & $c[0] @argumentos *> $null
        if ($LASTEXITCODE -eq 0) { return ($c -join ' ') }
    }
    return $null
}

function Install-Anvil {
    param([string]$From)

    $bash = Find-AnvilGitBash
    if (-not $bash) {
        Write-Host 'anvil: bash.exe do Git for Windows nao encontrado. As skills do anvil sao scripts bash.' -ForegroundColor Red
        Write-Host '  Instale o Git for Windows (winget install Git.Git) e rode de novo, ou aponte ANVIL_BASH para o bash.exe dele.'
        return
    }
    Write-Host "anvil: Git Bash em $bash"

    $python = Find-AnvilPython
    if ($python) {
        Write-Host "anvil: Python 3 em '$python'"
    } else {
        Write-Host 'anvil: ATENCAO, sem Python 3 que execute (o atalho da Microsoft Store nao conta).' -ForegroundColor Yellow
        Write-Host '  Sem ele, a guarda de merge nao entra no ~/.claude/settings.json, e o relatorio diz o JSON para registra-la a mao.'
        Write-Host '  Para ativa-la: winget install Python.Python.3.12, e rode este instalador de novo.'
    }

    $stage = $null
    $codificacao = [Console]::OutputEncoding
    try {
        if ($From) {
            $payload = (Resolve-Path -LiteralPath $From).Path
        } else {
            $stage = Join-Path ([IO.Path]::GetTempPath()) ('anvil-' + [guid]::NewGuid().ToString('N'))
            New-Item -ItemType Directory -Path $stage | Out-Null
            $tgz = Join-Path $stage 'anvil.tar.gz'
            Write-Host 'anvil: baixando o payload de github.com/rogerznts/anvil'
            Invoke-WebRequest -UseBasicParsing -Uri 'https://codeload.github.com/rogerznts/anvil/tar.gz/HEAD' -OutFile $tgz -ErrorAction Stop
            & (Join-Path $env:SystemRoot 'System32\tar.exe') -xzf $tgz -C $stage
            if ($LASTEXITCODE -ne 0) { Write-Host 'anvil: o tar.exe nao extraiu o payload.' -ForegroundColor Red; return }
            $payload = Get-ChildItem -LiteralPath $stage -Directory |
                ForEach-Object { Join-Path $_.FullName 'anvil' } | Select-Object -First 1
        }
        if (-not $payload -or -not (Test-Path -LiteralPath (Join-Path $payload '.claude\skills'))) {
            Write-Host "anvil: $payload nao parece um payload do anvil." -ForegroundColor Red
            return
        }

        # O Git Bash aceita C:/... sem conversao; a barra invertida depende de quem a le.
        $origem = $payload -replace '\\', '/'
        $reset = "$origem/.claude/skills/anvil-update/scripts/reset-install.sh"
        # A saida do reset e UTF-8 e vai direto ao console.
        [Console]::OutputEncoding = [Text.Encoding]::UTF8

        & $bash $reset --dry-run --from $origem
        if ($LASTEXITCODE -ne 0) {
            Write-Host "anvil: o dry-run saiu com $LASTEXITCODE; nada foi instalado." -ForegroundColor Red
            return
        }
        Write-Host ''
        $resposta = Read-Host 'Instalar o que o dry-run listou acima? [s/N]'
        if ($resposta -notmatch '^\s*(s|sim|y|yes)\s*$') {
            Write-Host 'anvil: nada foi instalado.'
            return
        }
        & $bash $reset --from $origem
        if ($LASTEXITCODE -ne 0) {
            Write-Host "anvil: o reset-install.sh saiu com $LASTEXITCODE." -ForegroundColor Red
            return
        }
        Write-Host ''
        Write-Host 'anvil: instalado. Em cada projeto, abra o Claude Code ou o omp e rode /anvil-boot.'
    } finally {
        [Console]::OutputEncoding = $codificacao
        if ($stage) { Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue }
    }
}

Install-Anvil
