const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const { gitBash, bashPath } = require("./git-bash.cjs");

const SCRIPT = bashPath(path.join(__dirname, "iron-ignore.sh"));

// The environment without the GIT_* a hook or a worktree leaks.
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));

// A git project, with `.iron/ignore` holding `text` when given.
function project(t, text) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "iron-ignore-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const init = spawnSync("git", ["init", "-q", dir], { env, encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  if (text !== undefined) {
    fs.mkdirSync(path.join(dir, ".iron"));
    fs.writeFileSync(path.join(dir, ".iron", "ignore"), text);
  }
  return dir;
}

// What the file holds after the script runs from `cwd`.
function run(dir, cwd = dir) {
  const r = spawnSync(gitBash(), [SCRIPT], { cwd, env, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return fs.readFileSync(path.join(dir, ".iron", "ignore"), "utf8");
}

test("creates .iron/ignore at the root of the project, and a second run changes nothing", (t) => {
  const dir = project(t);
  const sub = path.join(dir, "docs");
  fs.mkdirSync(sub);
  assert.equal(run(dir, sub), "docs/agents/\n");
  assert.ok(!fs.existsSync(path.join(sub, ".iron")));
  assert.equal(run(dir), "docs/agents/\n");
});

test("adds only the missing line to an existing file, and a second run changes nothing", (t) => {
  for (const text of ["# time\ndocs/rascunhos/\n!docs/rascunhos/a.md\n", "docs/rascunhos/", "# docs/agents/\ndocs/agents/x.md\n", ""]) {
    const dir = project(t, text);
    const expected = `${text}${text && !text.endsWith("\n") ? "\n" : ""}docs/agents/\n`;
    assert.equal(run(dir), expected);
    assert.equal(run(dir), expected);
  }
});

test("leaves a file that already ignores docs/agents/ byte for byte", (t) => {
  for (const text of ["docs/agents/\ndocs/x.md", "docs/x.md\r\ndocs/agents/\r\n", "/docs/agents/\n", "docs/agents\n"]) {
    assert.equal(run(project(t, text)), text);
  }
});
