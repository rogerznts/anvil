// git-bash.cjs — o bash que roda os scripts do anvil a partir de Node ou Bun.
//
// Fora do Windows, é o `bash` do PATH, como sempre foi. No Windows, o `bash` do
// PATH costuma ser o System32\bash.exe do WSL: ele roda no Linux, com outro HOME,
// e não acha o C:\Users\... do script, e a guarda de merge nunca bloquearia nada.
// Ali vale o bash.exe do Git for Windows, nesta ordem:
//   1. a variável ANVIL_BASH, depois a CLAUDE_CODE_GIT_BASH_PATH do Claude Code;
//   2. `git --exec-path`, que devolve <raiz>/<mingw64|ucrt64>/libexec/git-core,
//      e daí <raiz>/bin/bash.exe;
//   3. %ProgramFiles%\Git\bin\bash.exe.
// Sem nenhum, gitBash() devolve null, e quem chama avisa: nunca passagem
// silenciosa.
//
// Usado pelo hook da guarda de merge do omp e pelos testes .cjs ao lado.
"use strict";
const { spawnSync } = require("node:child_process");
const { existsSync } = require("node:fs");
const path = require("node:path");

let resolvido;

function gitBash() {
  if (resolvido === undefined) resolvido = process.platform === "win32" ? bashDoGit() : "bash";
  return resolvido;
}

function bashDoGit() {
  for (const v of [process.env.ANVIL_BASH, process.env.CLAUDE_CODE_GIT_BASH_PATH]) {
    if (v && existsSync(v)) return v;
  }
  const git = spawnSync("git", ["--exec-path"], { encoding: "utf8" });
  if (git.status === 0) {
    const bash = path.resolve(git.stdout.trim(), "..", "..", "..", "bin", "bash.exe");
    if (existsSync(bash)) return bash;
  }
  if (process.env.ProgramFiles) {
    const bash = path.join(process.env.ProgramFiles, "Git", "bin", "bash.exe");
    if (existsSync(bash)) return bash;
  }
  return null;
}

// O caminho de um script como argumento do Git Bash: no Windows, com barra normal,
// que ele aceita sem conversão. A barra invertida depende de quem a interpreta: o
// bash.exe do WSL, por exemplo, a come, e C:\Users\u\x.sh chega como C:Usersux.sh.
function bashPath(p) {
  return process.platform === "win32" ? p.replace(/\\/g, "/") : p;
}

module.exports = { gitBash, bashPath };
