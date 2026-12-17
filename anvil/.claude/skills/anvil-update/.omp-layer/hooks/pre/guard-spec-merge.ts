// Guarda de merge do anvil no omp.
//
// O omp não executa os hooks PreToolUse do settings.json do Claude Code. Este hook
// faz a ponte: intercepta o tool `bash`, entrega o comando ao guard-spec-merge.sh no
// formato do hook do Claude e bloqueia quando ele sai com 2, com a saída de erro
// como motivo. Qualquer outro código deixa passar, como o Claude Code trata o hook
// que falha sem ser 2, e a saída de erro, se houver, vira aviso. A regra continua no
// validate.sh ship-ready, numa fonte só.
//
// Só age em projeto anvil, o que tem a rule .claude/rules/anvil.md que o boot
// escreve: fora dele, deixa passar sem dizer nada. Num projeto anvil, a guarda
// ausente da instalação de usuário, o bash que não se acha ou que não roda são
// aviso, nunca passagem silenciosa.
//
// O bash vem do git-bash.cjs da instalação de usuário, ao lado da guarda: fora do
// Windows, o do PATH; no Windows, o do Git for Windows, porque o do PATH costuma
// ser o do WSL, que não acha o script e nunca bloquearia nada.
//
// Só o tool `bash` é interceptado: comando disparado pelo `eval` escapa, como
// escapa do hook do Claude o que não passa pelo Bash.
//
// A guarda roda a suíte do projeto quando o commit que entra não passou verde, e
// a suíte leva minutos. Por isso a guarda roda sem bloquear o omp, com o mesmo
// timeout de 30 minutos do hook do Claude Code. Estourado o prazo, o comando é
// bloqueado: a guarda não concluiu, e o merge ou o PR não passa sem conferência.
// O omp corta o handler antes, em extensionHandlers.toolCallTimeoutMs, 30s por
// padrão, e bloqueia também; o reset-install.sh sobe essa chave para o mesmo prazo.
//
// Instalado pelo /anvil-update em ~/.omp/agent/hooks/pre/. Não edite a cópia instalada:
// o próximo update a reescreve.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import type { HookAPI, HookContext } from "@oh-my-pi/pi-coding-agent/extensibility/hooks";

// O script da instalação de usuário e o resolvedor do bash, relativos ao HOME
const GUARDA = ".claude/skills/anvil-docs/scripts/guard-spec-merge.sh";
const GIT_BASH = ".claude/skills/anvil-docs/scripts/git-bash.cjs";
const MARCADOR = ".claude/rules/anvil.md";
// O mesmo do hook do Claude Code, que o reset-install.sh grava em segundos
const TIMEOUT_MS = 1800 * 1000;

// A guarda alimentada pelo stdin, sem prender o omp enquanto a suíte roda
function rodaGuarda(bash: string, guarda: string, raiz: string, entrada: string) {
	const { promise, resolve } = Promise.withResolvers<{ status: number | null; stderr: string; estourou: boolean; erro: string | null }>();
	const filho = spawn(bash, [guarda], {
		cwd: raiz,
		env: { ...process.env, CLAUDE_PROJECT_DIR: raiz },
		stdio: ["pipe", "ignore", "pipe"],
	});
	let stderr = "";
	let estourou = false;
	const prazo = setTimeout(() => {
		estourou = true;
		filho.kill("SIGKILL");
	}, TIMEOUT_MS);
	filho.stderr.setEncoding("utf8");
	filho.stderr.on("data", (parte: string) => {
		stderr += parte;
	});
	filho.on("error", erro => {
		clearTimeout(prazo);
		resolve({ status: null, stderr, estourou, erro: erro.message });
	});
	filho.on("close", (status, sinal) => {
		clearTimeout(prazo);
		resolve({ status, stderr, estourou, erro: status === null && !estourou ? `sinal ${sinal}` : null });
	});
	filho.stdin.end(entrada);
	return promise;
}

function avisa(ctx: HookContext, mensagem: string) {
	ctx.ui.notify(mensagem, "warning");
	return { additionalContext: `Aviso da guarda de merge do anvil, repasse ao usuário: ${mensagem}` };
}

export default function guardSpecMerge(pi: HookAPI): void {
	pi.on("tool_call", async (event, ctx) => {
		if (event.toolName !== "bash") return;
		const command = String(event.input.command ?? "");

		// A raiz do projeto, como o $CLAUDE_PROJECT_DIR do Claude Code.
		const topo = spawnSync("git", ["rev-parse", "--show-toplevel"], { cwd: ctx.cwd, encoding: "utf8" });
		const raiz = topo.status === 0 ? topo.stdout.trim() : ctx.cwd;
		if (!existsSync(join(raiz, MARCADOR))) return;

		const guarda = join(homedir(), GUARDA);
		const resolvedor = join(homedir(), GIT_BASH);
		for (const f of [guarda, resolvedor]) {
			if (!existsSync(f)) {
				return avisa(ctx, `guarda de merge desligada: ${f} não existe, e nenhum git merge nem PR do gh ou do tea deste projeto é verificado. Reinstale o anvil com /anvil-update.`);
			}
		}

		const { gitBash, bashPath } = createRequire(import.meta.url)(resolvedor);
		const bash: string | null = gitBash();
		if (!bash) {
			return avisa(ctx, "guarda de merge desligada: o bash.exe do Git for Windows não foi achado (nem por ANVIL_BASH, nem por `git --exec-path`, nem em %ProgramFiles%\\Git\\bin), e nenhum git merge nem PR do gh ou do tea deste projeto é verificado. Instale o Git for Windows, ou aponte ANVIL_BASH para o bash.exe dele.");
		}

		const r = await rodaGuarda(bash, bashPath(guarda), raiz, JSON.stringify({ tool_name: "Bash", tool_input: { command } }));
		if (r.estourou) {
			return { block: true, reason: `A guarda de merge do anvil passou de ${TIMEOUT_MS / 60000} minutos sem concluir, rodando a suíte do commit que entra. Rode o gate antes, com a árvore limpa: bash ~/.claude/skills/anvil-docs/scripts/gate.sh run` };
		}
		if (r.erro !== null) {
			return avisa(ctx, `guarda de merge não rodou (${r.erro}, com ${bash}): este comando passa sem verificação.`);
		}
		if (r.status === 2) return { block: true, reason: r.stderr.trim() };
		if (r.status !== 0 && r.stderr.trim()) return avisa(ctx, r.stderr.trim());
	});
}
