const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const SCRIPT = path.join(__dirname, "guard-spec-merge.sh");
const GATE = path.join(__dirname, "gate.sh");
const BASH = spawnSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).stdout.trim();
const GIT = spawnSync("bash", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();

// The environment of the scripts, without the GIT_* a hook or a worktree leaks.
function cleanEnv(extra = {}) {
  const env = { ...process.env, ...extra };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
}

// What the AppImage of Iron leaks to its terminals, and broke the python3 of the guard.
const LEAKED_PYTHON = { PYTHONHOME: "/nonexistent/appimage/usr", PYTHONPATH: "/nonexistent/appimage/lib" };

function git(cwd, ...args) {
  const r = spawnSync(GIT, ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], {
    cwd, env: cleanEnv(), encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}

function commit(project, files, message) {
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
    fs.writeFileSync(path.join(project, file), text);
  }
  git(project, "add", "-A");
  git(project, "commit", "-qm", message);
  return git(project, "rev-parse", "HEAD");
}

// The suite of the project: it proves it ran by appending to `ran`, outside the
// repository, and is red in a commit that holds a RED file.
const rule = (ran) => [
  "# Configuração do anvil neste repositório",
  "",
  "## Comando de verificação",
  "",
  "```bash",
  `echo ran >> ${JSON.stringify(ran)}`,
  'if [ -f RED ]; then echo "suite: 1 test failed"; exit 1; fi',
  "```",
  "",
].join("\n");

const ticket = (status) => `# 01: A\n\n**Status:** ${status}\n\n- [${status === "resolved" ? "x" : " "}] done\n`;

// main; chore/iron-cards, green and without spec; chore/red, red; feature/062-x,
// with an open ticket; feature/063-y, resolved and archived. The checkout ends on
// `checkout`.
function sandbox(t, { section = true, checkout = "main" } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "guard-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const project = path.join(dir, "project");
  const ran = path.join(dir, "ran");
  fs.mkdirSync(project);
  git(dir, "init", "-q", "-b", "main", project);
  commit(project, {
    ".claude/rules/anvil.md": section ? rule(ran) : "# Configuração do anvil\n\n## Comunicação\n\npt-BR.\n",
    "README.md": "# X\n",
  }, "init");
  const tips = {};
  git(project, "checkout", "-q", "-b", "chore/iron-cards");
  tips.chore = commit(project, { "cards.md": "cards\n" }, "cards");
  git(project, "checkout", "-q", "-b", "chore/red", "main");
  tips.red = commit(project, { RED: "" }, "red");
  git(project, "checkout", "-q", "-b", "feature/062-x", "main");
  tips.open = commit(project, { "docs/specs/062-feature-x/issues/01-a.md": ticket("ready-for-agent") }, "spec 062");
  git(project, "checkout", "-q", "-b", "feature/063-y", "main");
  tips.done = commit(project, { "docs/specs/archive/063-feature-y/issues/01-a.md": ticket("resolved") }, "spec 063");
  git(project, "checkout", "-q", checkout);
  return { project, ran, tips };
}

const runs = (ran) => (fs.existsSync(ran) ? fs.readFileSync(ran, "utf8").split("\n").filter(Boolean).length : 0);

// The hook as the Claude Code runs it: the PreToolUse JSON on stdin, from the project.
function guard(project, command, extraEnv = {}) {
  return spawnSync(BASH, [SCRIPT], {
    cwd: project,
    input: JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command } }),
    env: cleanEnv({ CLAUDE_PROJECT_DIR: project, ...extraEnv }),
    encoding: "utf8",
  });
}

const decide = (command, extraEnv = {}) => spawnSync(BASH, [SCRIPT], {
  input: JSON.stringify({ tool_name: "Bash", tool_input: { command } }),
  env: cleanEnv({ GUARD_DECIDE_ONLY: "1", ...extraEnv }),
  encoding: "utf8",
}).stdout.trim();

const recorded = (project, sha) =>
  spawnSync(BASH, [GATE, "check", sha], { cwd: project, env: cleanEnv(), encoding: "utf8" }).status === 0;

test("a PR with --head of a branch without spec passes from the checkout of an open spec", (t) => {
  const { project, tips } = sandbox(t, { checkout: "feature/062-x" });
  for (const command of [
    "gh pr create --head chore/iron-cards --title x --body y",
    "gh pr create -H rogerznts:chore/iron-cards --fill",
    "tea pr create --head chore/iron-cards --title x",
    "gh api -X POST repos/o/r/pulls -f head=chore/iron-cards -f base=main -f title=x",
  ]) {
    const r = guard(project, command);
    assert.equal(r.status, 0, `${command}\n${r.stderr}`);
  }
  assert.ok(recorded(project, tips.chore));
});

test("a PR that carries the open spec, by --head or by the checkout, is blocked by it", (t) => {
  for (const [checkout, command] of [
    ["feature/062-x", "gh pr create --title x"],
    ["feature/062-x", "gh pr merge 3 --squash"],
    ["main", "gh pr create --head feature/062-x --title x"],
    ["main", "git merge --no-ff feature/062-x"],
  ]) {
    const { project, ran } = sandbox(t, { checkout });
    const r = guard(project, command);
    assert.equal(r.status, 2, `${checkout}: ${command}\n${r.stderr}`);
    assert.match(r.stderr, /062-feature-x/);
    assert.equal(runs(ran), 0);
  }
});

test("an archived spec with a ticket outside resolved, or resolved with an open box, blocks the merge without the suite", (t) => {
  for (const [name, body, reason] of [
    ["claimed", ticket("claimed"), /0 de 1 tickets resolvidos/],
    ["open box", "# 01: A\n\n**Status:** resolved\n\n- [ ] done\n", /caixa de critério aberta/],
  ]) {
    const { project, ran } = sandbox(t);
    git(project, "checkout", "-q", "-b", "feature/064-z", "main");
    commit(project, { "docs/specs/archive/064-feature-z/issues/01-a.md": body }, "spec 064");
    git(project, "checkout", "-q", "main");
    const r = guard(project, "git merge --no-ff feature/064-z");
    assert.equal(r.status, 2, `${name}\n${r.stderr}`);
    assert.match(r.stderr, reason);
    assert.equal(runs(ran), 0);
  }
});

test("on the base branch, rebase, reset and pull . of the open spec are blocked; of the archived spec they pass", (t) => {
  for (const command of [
    "git rebase feature/062-x",
    "git rebase -i --onto feature/062-x HEAD~1",
    "git rebase feature/062-x main",
    "git reset --hard feature/062-x",
    "git pull . feature/062-x",
    "git pull --no-rebase . +feature/062-x:tmp",
  ]) {
    const { project, ran } = sandbox(t);
    const r = guard(project, command);
    assert.equal(r.status, 2, `${command}\n${r.stderr}`);
    assert.match(r.stderr, /062-feature-x/);
    assert.equal(runs(ran), 0);
  }
  for (const command of ["git rebase feature/063-y", "git reset --hard feature/063-y", "git pull . feature/063-y"]) {
    const { project, ran, tips } = sandbox(t);
    const r = guard(project, command);
    assert.equal(r.status, 0, `${command}\n${r.stderr}`);
    assert.equal(runs(ran), 1);
    assert.ok(recorded(project, tips.done));
  }
});

test("rebase, reset and pull off the base branch, or of a branch without spec on it, are not checked", (t) => {
  for (const [checkout, commands] of [
    ["feature/062-x", ["git rebase main", "git rebase -i HEAD~1", "git pull . main", "git reset --hard main"]],
    ["chore/iron-cards", ["git rebase feature/062-x", "git reset --hard feature/062-x", "git pull . feature/062-x"]],
    ["main", ["git rebase main feature/062-x", "git rebase chore/red", "git reset --hard chore/red", "git pull . chore/red",
      "git reset feature/062-x -- README.md", "git pull origin feature/062-x"]],
  ]) {
    const { project, ran } = sandbox(t, { checkout });
    for (const command of commands) {
      const r = guard(project, command);
      assert.equal(r.status, 0, `${checkout}: ${command}\n${r.stderr}`);
      assert.equal(r.stderr, "");
    }
    assert.equal(runs(ran), 0);
  }
});

test("read-only gh commands pass without checking anything, even with the python of the AppImage leaked", (t) => {
  const { project, ran } = sandbox(t, { checkout: "feature/062-x" });
  for (const extraEnv of [{}, LEAKED_PYTHON]) {
    for (const command of [
      "gh pr list --head chore/iron-cards --state all",
      "gh pr view 12 --json state",
      "gh pr checks 12",
      "gh pr diff 12",
      "gh pr status",
      "gh api 'repos/o/r/pulls?state=all'",
      "gh api repos/o/r/pulls/12",
    ]) {
      const r = guard(project, command, extraEnv);
      assert.equal(r.status, 0, `${command}\n${r.stderr}`);
      assert.equal(r.stderr, "");
    }
  }
  assert.equal(runs(ran), 0);
});

test("text that only quotes gh pr create passes, and the seven known bypasses are still verified", () => {
  for (const extraEnv of [{}, LEAKED_PYTHON]) {
    for (const command of [
      "cat > docs/ticket.md <<'EOF'\nO PR sai por `gh pr create --head chore/x`.\nEOF",
      "cat <<EOF | tee notes.md\nrun gh pr create and git merge feature/062-x\nEOF",
      'echo "gh pr create --title x"',
      "printf '%s\\n' 'tea pr create'",
      "grep -rn 'gh pr create' docs",
      "curl -s 'https://api.github.com/repos/o/r/pulls?state=all'",
    ]) {
      assert.equal(decide(command, extraEnv), "ignora", command);
    }
    for (const command of [
      "true\ngh pr create --title x",
      "GH_TOKEN=x gh pr create --title x",
      "/usr/bin/gh pr create --title x",
      "command gh pr create --title x",
      "cat <<EOF\nbody\nEOF\ngh pr create --title x",
      "cat <<'EOF' > f; gh pr create --title x\nbody\nEOF",
      "cat <<-EOF\n\tbody\n\tEOF\ngh pr create --title x",
    ]) {
      assert.equal(decide(command, extraEnv), "verifica", command);
    }
  }
});

test("a merge of a green SHA passes without running the suite", (t) => {
  const { project, ran, tips } = sandbox(t, { checkout: "chore/iron-cards" });
  const gate = spawnSync(BASH, [GATE, "run"], { cwd: project, env: cleanEnv(), encoding: "utf8" });
  assert.equal(gate.status, 0, gate.stdout + gate.stderr);
  assert.ok(recorded(project, tips.chore));
  git(project, "checkout", "-q", "main");
  const before = runs(ran);
  const r = guard(project, "git merge --no-ff chore/iron-cards");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(runs(ran), before);
});

test("a merge of the spec branch archived after a green gate passes without running the suite", (t) => {
  const { project, ran } = sandbox(t, { checkout: "feature/062-x" });
  commit(project, { "src/app.js": "1\n" }, "work");
  const gate = spawnSync(BASH, [GATE, "run"], { cwd: project, env: cleanEnv(), encoding: "utf8" });
  assert.equal(gate.status, 0, gate.stdout + gate.stderr);
  fs.mkdirSync(path.join(project, "docs", "specs", "archive"));
  git(project, "mv", "docs/specs/062-feature-x", "docs/specs/archive/062-feature-x");
  const archived = commit(project, { "docs/specs/archive/062-feature-x/issues/01-a.md": ticket("resolved") }, "archive");
  git(project, "checkout", "-q", "main");
  const before = runs(ran);
  const r = guard(project, "git merge --no-ff feature/062-x");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(runs(ran), before);
  assert.ok(recorded(project, archived));
});

test("a merge of an unrecorded SHA runs the suite in its commit: green passes and records, red blocks", (t) => {
  const { project, ran, tips } = sandbox(t);
  const green = guard(project, "git merge feature/063-y");
  assert.equal(green.status, 0, green.stderr);
  assert.equal(runs(ran), 1);
  assert.ok(recorded(project, tips.done));

  const red = guard(project, "git merge chore/red");
  assert.equal(red.status, 2);
  assert.equal(runs(ran), 2);
  assert.match(red.stderr, /suite: 1 test failed/);
  assert.match(red.stderr, /gate: vermelho/);
  assert.equal(recorded(project, tips.red), false);
  assert.equal(git(project, "worktree", "list").split("\n").length, 1);
});

test("a PR without --head runs the suite of the checkout, and red blocks", (t) => {
  const { project, ran } = sandbox(t, { checkout: "chore/red" });
  const r = guard(project, "gh pr create --title x");
  assert.equal(r.status, 2);
  assert.equal(runs(ran), 1);
  assert.match(r.stderr, /suite: 1 test failed/);
});

test("a project without the verification command passes without running anything", (t) => {
  const { project, ran } = sandbox(t, { section: false });
  for (const command of ["git merge chore/red", "gh pr create --head chore/red --title x"]) {
    const r = guard(project, command);
    assert.equal(r.status, 0, `${command}\n${r.stderr}`);
  }
  assert.equal(runs(ran), 0);
});
