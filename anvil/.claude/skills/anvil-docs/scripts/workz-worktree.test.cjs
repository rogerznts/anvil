const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const SCRIPT = path.join(__dirname, "workz-worktree.sh");
const BASH = spawnSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).stdout.trim();
const GIT = spawnSync("bash", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();

// A stand-in for `workz` v0.11.0. The hook only needs it on the PATH for
// `create`; `remove` runs `workz done <branch> --force --delete-branch` from the
// main checkout, which removes the worktree at `<parent>/<repo>--<branch>` and
// deletes the branch.
const FAKE_WORKZ = `#!/usr/bin/env bash
set -e
[ "$1" = done ] || exit 2
raiz="$(pwd -P)"
git worktree remove --force "$(dirname "$raiz")/$(basename "$raiz")--$2"
git branch -D "$2"
`;

// The environment of the hook, without the GIT_* a hook or a worktree leaks, with
// the fake workz first on the PATH.
function hookEnv(bin) {
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` };
  for (const key of Object.keys(env)) if (key.startsWith("GIT_")) delete env[key];
  env.GIT_AUTHOR_NAME = env.GIT_COMMITTER_NAME = "t";
  env.GIT_AUTHOR_EMAIL = env.GIT_COMMITTER_EMAIL = "t@t";
  return env;
}

// A project whose `.claude/rules/anvil.md` uses the workz, and a spec worktree
// beside it, in the workz convention, one commit ahead of the main checkout.
function sandbox(t) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "workz-worktree-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const bin = path.join(dir, "bin");
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, "workz"), FAKE_WORKZ, { mode: 0o755 });
  const env = hookEnv(bin);
  const git = (cwd, ...args) => {
    const r = spawnSync(GIT, ["-c", "commit.gpgsign=false", ...args], { cwd, env, encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };

  const project = path.join(dir, "project");
  fs.mkdirSync(path.join(project, ".claude", "rules"), { recursive: true });
  fs.writeFileSync(
    path.join(project, ".claude", "rules", "anvil.md"),
    "# Configuração do anvil\n\n## Worktrees\n\nprovisionar: true\n",
  );
  git(dir, "init", "-q", "-b", "main", project);
  git(project, "add", "-A");
  git(project, "commit", "-qm", "init");

  const spec = path.join(dir, "project--extension-023-x");
  git(project, "worktree", "add", "-q", "-b", "extension/023-x", spec, "HEAD");
  fs.writeFileSync(path.join(spec, "spec.md"), "# 023\n");
  git(spec, "add", "-A");
  git(spec, "commit", "-qm", "spec");

  const hook = (cwd, ...args) =>
    spawnSync(BASH, [SCRIPT, ...args], { cwd, env, encoding: "utf8", input: '{"name":"impl-023-t01"}' });
  return { dir, project, spec, git, hook };
}

test("called from a spec worktree, the implementer's worktree starts at that worktree's commit", (t) => {
  const { dir, project, spec, git, hook } = sandbox(t);
  const expected = path.join(dir, "project--worktree-impl-023-t01");

  const r = hook(spec, "create");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), expected);
  assert.equal(git(expected, "rev-parse", "HEAD"), git(spec, "rev-parse", "HEAD"));
  assert.notEqual(git(expected, "rev-parse", "HEAD"), git(project, "rev-parse", "HEAD"));

  const rm = spawnSync(BASH, [SCRIPT, "remove", expected], { cwd: spec, env: hookEnv(path.join(dir, "bin")), encoding: "utf8" });
  assert.equal(rm.status, 0, rm.stderr);
  assert.equal(fs.existsSync(expected), false);
  assert.equal(spawnSync(GIT, ["show-ref", "--verify", "--quiet", "refs/heads/worktree-impl-023-t01"], { cwd: project }).status, 1);
});

test("called from the main checkout, the implementer's worktree starts at the main checkout's commit", (t) => {
  const { dir, project, git, hook } = sandbox(t);
  const expected = path.join(dir, "project--worktree-impl-023-t01");

  const r = hook(project, "create");
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), expected);
  assert.equal(git(expected, "rev-parse", "HEAD"), git(project, "rev-parse", "HEAD"));
});
