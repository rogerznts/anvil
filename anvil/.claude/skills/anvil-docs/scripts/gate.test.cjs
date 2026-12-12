const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const SCRIPT = path.join(__dirname, "gate.sh");
const BASH = spawnSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).stdout.trim();
const GIT = spawnSync("bash", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();

// The environment of the scripts, without the GIT_* a hook or a worktree leaks.
function cleanEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  return env;
}

function git(cwd, ...args) {
  const r = spawnSync(GIT, ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], {
    cwd, env: cleanEnv(), encoding: "utf8",
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
}

// The rule of a project whose verification command is `command`.
const rule = (command) => [
  "# Configuração do anvil neste repositório",
  "",
  "## Comando de verificação",
  "",
  "```bash",
  command,
  "```",
  "",
  "## Modelos por papel",
  "",
].join("\n");

// A git project with one commit holding `.claude/rules/anvil.md` with `ruleText`,
// unless `ruleText` is null. The gate command proves it ran by appending to `ran`,
// outside the repository so the run never dirties the tree.
function sandbox(t, { gate = "exit 0", ruleText } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "gate-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const project = path.join(dir, "project");
  const ran = path.join(dir, "ran");
  fs.mkdirSync(path.join(project, ".claude", "rules"), { recursive: true });
  const text = ruleText === undefined ? rule(`echo ran >> ${JSON.stringify(ran)}\n${gate}`) : ruleText;
  if (text !== null) fs.writeFileSync(path.join(project, ".claude", "rules", "anvil.md"), text);
  fs.writeFileSync(path.join(project, "README.md"), "# X\n");
  git(dir, "init", "-q", project);
  git(project, "add", "-A");
  git(project, "commit", "-qm", "init");
  return { dir, project, ran, sha: git(project, "rev-parse", "HEAD") };
}

const runs = (ran) => (fs.existsSync(ran) ? fs.readFileSync(ran, "utf8").split("\n").filter(Boolean).length : 0);
const gate = (cwd, ...args) => spawnSync(BASH, [SCRIPT, ...args], { cwd, env: cleanEnv(), encoding: "utf8" });

test("a green run exits 0 and records HEAD in the git common dir", (t) => {
  const { project, ran, sha } = sandbox(t);
  const r = gate(project, "run");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(runs(ran), 1);
  assert.equal(fs.readFileSync(path.join(project, ".git", "anvil-gate"), "utf8"), `${sha}\n`);
  assert.equal(gate(project, "check", sha).status, 0);
});

test("a red run exits with the suite's code and records nothing", (t) => {
  const { project, ran, sha } = sandbox(t, { gate: "exit 3" });
  const r = gate(project, "run");
  assert.equal(r.status, 3);
  assert.equal(runs(ran), 1);
  assert.equal(fs.existsSync(path.join(project, ".git", "anvil-gate")), false);
  assert.equal(gate(project, "check", sha).status, 1);
});

test("a green run on a dirty tree runs the suite but records nothing", (t) => {
  for (const dirty of [
    (project) => fs.appendFileSync(path.join(project, "README.md"), "changed\n"),
    (project) => fs.writeFileSync(path.join(project, "new.txt"), "untracked\n"),
  ]) {
    const { project, ran, sha } = sandbox(t);
    dirty(project);
    const r = gate(project, "run");
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(runs(ran), 1);
    assert.match(r.stdout, /árvore/);
    assert.equal(gate(project, "check", sha).status, 1);
  }
});

test("check answers from the record: a recorded SHA by any name is 0, another commit is 1", (t) => {
  const { project, sha } = sandbox(t);
  assert.equal(gate(project, "run").status, 0);
  assert.equal(gate(project, "check", sha.slice(0, 10)).status, 0);
  assert.equal(gate(project, "check", "HEAD").status, 0);
  fs.writeFileSync(path.join(project, "next.txt"), "next\n");
  git(project, "add", "-A");
  git(project, "commit", "-qm", "next");
  assert.equal(gate(project, "check", "HEAD").status, 1);
  assert.equal(gate(project, "check", sha).status, 0);
});

test("check inherits the green across commits that touch only docs/, and a file outside docs/ breaks it", (t) => {
  const commit = (project, file, text) => {
    fs.mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
    fs.writeFileSync(path.join(project, file), text);
    git(project, "add", "-A");
    git(project, "commit", "-qm", file);
  };
  const docs = sandbox(t);
  assert.equal(gate(docs.project, "run").status, 0);
  commit(docs.project, "docs/specs/archive/001-feature-x/spec.md", "# X\n");
  commit(docs.project, "docs/index.md", "# Docs\n");
  assert.equal(gate(docs.project, "check", "HEAD").status, 0);
  // A file of the green commit moved into docs/ leaves its old path changed.
  git(docs.project, "mv", "README.md", "docs/README.md");
  git(docs.project, "commit", "-qm", "move");
  assert.equal(gate(docs.project, "check", "HEAD").status, 1);
  commit(docs.project, "docs/later.md", "# Later\n");
  assert.equal(gate(docs.project, "check", "HEAD").status, 1);
  assert.equal(runs(docs.ran), 1);

  const code = sandbox(t);
  assert.equal(gate(code.project, "run").status, 0);
  commit(code.project, "src/app.js", "1\n");
  assert.equal(gate(code.project, "check", "HEAD").status, 1);
});

test("check of something that is not a commit exits 2", (t) => {
  const { project } = sandbox(t);
  const r = gate(project, "check", "no-such-ref");
  assert.equal(r.status, 2);
  assert.match(r.stdout, /no-such-ref/);
});

test("has answers from the rule of the commit, not of the disk", (t) => {
  const { project, sha, ran } = sandbox(t);
  assert.equal(gate(project, "has", sha).status, 0);
  const file = path.join(project, ".claude", "rules", "anvil.md");
  fs.writeFileSync(file, "# Configuração do anvil\n");
  assert.equal(gate(project, "has", "HEAD").status, 0);
  git(project, "commit", "-qam", "drop the section");
  assert.equal(gate(project, "has", "HEAD").status, 1);
  assert.equal(gate(project, "has", sha).status, 0);
  fs.rmSync(file);
  git(project, "commit", "-qam", "drop the rule");
  assert.equal(gate(project, "has", "HEAD").status, 1);
  assert.equal(gate(project, "has", "no-such-ref").status, 2);
  assert.equal(runs(ran), 0);
});

test("a project without the verification section exits 0 with a notice, runs nothing and records nothing", (t) => {
  for (const ruleText of [null, "# Configuração do anvil\n\n## Comunicação\n\npt-BR.\n"]) {
    const { project, sha } = sandbox(t, { ruleText });
    const r = gate(project, "run");
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /Comando de verificação/);
    assert.equal(gate(project, "check", sha).status, 1);
  }
});

test("a section without a closed, non-empty bash block exits 2 without running", (t) => {
  for (const ruleText of [
    "## Comando de verificação\n\nsem bloco\n",
    "## Comando de verificação\n\n```bash\ntrue\n",
    "## Comando de verificação\n\n```bash\n\n```\n",
  ]) {
    const { project, sha } = sandbox(t, { ruleText });
    const r = gate(project, "run");
    assert.equal(r.status, 2, ruleText);
    assert.equal(gate(project, "check", sha).status, 1);
  }
});

test("the record is shared between the worktrees of the repository", (t) => {
  const { dir, project, ran, sha } = sandbox(t);
  const other = path.join(dir, "other");
  git(project, "worktree", "add", "-q", "-b", "other", other);
  const r = gate(other, "run");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(runs(ran), 1);
  assert.equal(gate(project, "check", sha).status, 0);
  fs.writeFileSync(path.join(other, "other.txt"), "other\n");
  git(other, "add", "-A");
  git(other, "commit", "-qm", "on other");
  const tip = git(other, "rev-parse", "HEAD");
  assert.equal(gate(project, "run").status, 0);
  assert.equal(gate(other, "check", tip).status, 1);
  assert.equal(gate(other, "check", sha).status, 0);
});

test("run from a subfolder runs the suite from the root", (t) => {
  const { dir, project, sha } = sandbox(t, { gate: "pwd > ../cwd" });
  fs.mkdirSync(path.join(project, "sub"));
  fs.writeFileSync(path.join(project, "sub", ".keep"), "");
  git(project, "add", "-A");
  git(project, "commit", "-qm", "sub");
  const r = gate(path.join(project, "sub"), "run");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(fs.readFileSync(path.join(dir, "cwd"), "utf8").trim(), project);
  assert.equal(gate(project, "check", "HEAD").status, 0);
  assert.equal(gate(project, "check", sha).status, 1);
});
