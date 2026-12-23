const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { gitBash, bashPath } = require("../../anvil-docs/scripts/git-bash.cjs");

const SCRIPT = path.join(__dirname, "new-spec.sh");
const GIT = spawnSync("bash", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();

// The environment of the script, without the GIT_* a hook or a worktree leaks.
function cleanEnv(extra = {}) {
  const env = { ...process.env, ...extra };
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

function write(project, files) {
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
    fs.writeFileSync(path.join(project, file), text);
  }
}

// The rules of the project. `provisionar` under `## Worktrees` is the workz
// project; the same line under another section is a project without workz.
const rule = ({ provisionar, section = true }) => [
  "# Configuração do anvil neste repositório",
  "",
  "## Git",
  "",
  "branch base: main",
  "",
  section ? "## Worktrees" : "## Outra",
  "",
  `provisionar: ${provisionar}`,
  "",
].join("\n");

// A project on main, pushed to a bare `origin` beside it, with a tracked grill
// record committed and an untracked one beside it, or with a docs/ that has no
// discovery/. A failing `workz` comes first in the PATH, so the undo is the git's
// on every machine.
function sandbox(t, rules, { discovery = true } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "new-spec-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const origin = path.join(dir, "origin.git");
  const project = path.join(dir, "project");
  const bin = path.join(dir, "bin");
  write(bin, { workz: "#!/bin/sh\nexit 1\n" });
  fs.chmodSync(path.join(bin, "workz"), 0o755);
  git(dir, "init", "-q", "--bare", "-b", "main", origin);
  git(dir, "init", "-q", "-b", "main", project);
  write(project, { ".claude/rules/anvil.md": rules, "docs/agents/issue-tracker.md": "# Issue tracker\n" });
  if (discovery) write(project, { "docs/discovery/grill-tracked.md": "tracked\n" });
  git(project, "add", "-A");
  git(project, "commit", "-qm", "init");
  git(project, "remote", "add", "origin", origin);
  git(project, "push", "-q", "origin", "main");
  if (discovery) write(project, { "docs/discovery/grill-cupom.md": "untracked grill\n", "docs/discovery/frete/grill-frete.md": "grill in a folder\n" });
  return { dir, origin, project, env: cleanEnv({ PATH: `${bin}${path.delimiter}${process.env.PATH}` }) };
}

function newSpec({ project, env }, ...args) {
  return spawnSync(gitBash(), [bashPath(SCRIPT), "--type", "feature", "cupom", ...args], {
    cwd: project, env, encoding: "utf8",
  });
}

const branches = (project) => git(project, "branch", "--format=%(refname:short)").split("\n");
const worktrees = (project) =>
  git(project, "worktree", "list", "--porcelain").split("\n").filter((l) => l.startsWith("worktree ")).map((l) => l.slice(9));
const reservation = (origin) => git(origin, "ls-remote", origin, "refs/spec-numbers/001");

test("--worktree creates the spec branch in the sibling worktree and leaves the checkout on main", (t) => {
  const box = sandbox(t, rule({ provisionar: "touch provisioned", section: false }));
  const r = newSpec(box, "--worktree", "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  const wt = path.join(box.dir, "project--feature-001-cupom");

  assert.equal(out.worktree, wt);
  assert.equal(out.branch, "feature/001-cupom");
  assert.equal(out.reserved, true);
  assert.deepEqual(worktrees(box.project), [box.project, wt]);
  assert.equal(git(wt, "branch", "--show-current"), "feature/001-cupom");
  assert.equal(git(box.project, "branch", "--show-current"), "main");

  assert.ok(fs.statSync(path.join(wt, out.issues_dir)).isDirectory());
  assert.ok(!fs.existsSync(path.join(box.project, "docs/specs")));

  // `provisionar:` outside `## Worktrees` runs nowhere.
  assert.ok(!fs.existsSync(path.join(wt, "provisioned")));
  assert.ok(!fs.existsSync(path.join(box.project, "provisioned")));

  // The untracked grill records move, loose or in a subject's folder; the tracked one stays.
  assert.equal(fs.readFileSync(path.join(wt, "docs/discovery/frete/grill-frete.md"), "utf8"), "grill in a folder\n");
  assert.equal(fs.readFileSync(path.join(wt, "docs/discovery/grill-cupom.md"), "utf8"), "untracked grill\n");
  assert.ok(!fs.existsSync(path.join(box.project, "docs/discovery/grill-cupom.md")));
  assert.equal(fs.readFileSync(path.join(box.project, "docs/discovery/grill-tracked.md"), "utf8"), "tracked\n");
  assert.equal(git(box.project, "status", "--porcelain"), "");
});

test("with ## Worktrees, provisionar runs inside the worktree, and the text output names it", (t) => {
  const box = sandbox(t, rule({ provisionar: "pwd -P > provisioned" }));
  const r = newSpec(box, "--worktree");
  assert.equal(r.status, 0, r.stderr);
  const wt = path.join(box.dir, "project--feature-001-cupom");

  assert.equal(fs.readFileSync(path.join(wt, "provisioned"), "utf8").trim(), wt);
  assert.ok(!fs.existsSync(path.join(box.project, "provisioned")));
  assert.ok(r.stdout.split("\n").some((line) => line.trim() === `worktree: ${wt}`), r.stdout);
});

test("--worktree in a project without docs/discovery/ creates the spec and warns nothing", (t) => {
  const box = sandbox(t, rule({ provisionar: "true" }), { discovery: false });
  const r = newSpec(box, "--worktree", "--json");
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.statSync(path.join(JSON.parse(r.stdout).worktree, "docs/specs/001-feature-cupom/issues")).isDirectory());
  assert.equal(r.stderr, "");
});

test("a failing provisionar undoes worktree and branch, keeps the reservation, and points to the current checkout", (t) => {
  const box = sandbox(t, rule({ provisionar: "false" }));
  const r = newSpec(box, "--worktree", "--json");
  assert.notEqual(r.status, 0);
  assert.equal(r.stdout, "");
  assert.match(r.stderr, /checkout atual/);
  assert.match(r.stderr, /sem --worktree/);

  assert.ok(!fs.existsSync(path.join(box.dir, "project--feature-001-cupom")));
  assert.deepEqual(worktrees(box.project), [box.project]);
  assert.deepEqual(branches(box.project), ["main"]);
  assert.equal(git(box.project, "branch", "--show-current"), "main");
  assert.notEqual(reservation(box.origin), "");
  assert.ok(fs.existsSync(path.join(box.project, "docs/discovery/grill-cupom.md")));
});

test("without --worktree, the checkout switches to the spec branch, as before", (t) => {
  const box = sandbox(t, rule({ provisionar: "touch provisioned" }));
  const r = newSpec(box, "--json");
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);

  assert.deepEqual(Object.keys(out), ["number", "type", "slug", "branch", "spec_dir", "spec_file", "issues_dir", "reserved"]);
  assert.equal(git(box.project, "branch", "--show-current"), "feature/001-cupom");
  assert.ok(fs.statSync(path.join(box.project, out.issues_dir)).isDirectory());
  assert.deepEqual(worktrees(box.project), [box.project]);
  assert.ok(!fs.existsSync(path.join(box.project, "provisioned")));
  assert.ok(fs.existsSync(path.join(box.project, "docs/discovery/grill-cupom.md")));
  assert.notEqual(reservation(box.origin), "");
});
