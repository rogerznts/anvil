const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const { gitBash, bashPath } = require("./git-bash.cjs");

const SCRIPT = bashPath(path.join(__dirname, "iron-card.sh"));
// On Windows, Git's bash, never WSL's; and git as a native path. Elsewhere, the
// absolute path of the PATH's bash: tests run the script with a reduced PATH.
const BASH = process.platform === "win32"
  ? gitBash()
  : spawnSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).stdout.trim();
if (!BASH) throw new Error("Git for Windows bash.exe not found: install Git for Windows or set ANVIL_BASH");
const GIT = spawnSync(BASH, ["-c", process.platform === "win32" ? 'cygpath -w "$(command -v git)"' : "command -v git"], { encoding: "utf8" }).stdout.trim();
const DOC = "docs/specs/001-feature-x/spec.md";
const CREATED = '{"result":"created","id":"x-1a2b3c4d"}';
const NOT_CREATED = /card do Iron não criado.*o Importar do Iron cobre depois/;

// The fake iron-card.mjs records its arguments in calls.json, beside itself, and
// prints the line of the contract; with exitCode 1 it fails as the real one does.
function fakeState(root, { exitCode = 0 } = {}) {
  const bin = path.join(root, "bin");
  fs.mkdirSync(bin, { recursive: true });
  const body = exitCode === 0
    ? `process.stdout.write(${JSON.stringify(CREATED + "\n")});`
    : 'process.stderr.write("iron-card: document not found\\n"); process.exit(1);';
  fs.writeFileSync(path.join(bin, "iron-card.mjs"), [
    'import { writeFileSync } from "node:fs";',
    `writeFileSync(${JSON.stringify(path.join(root, "calls.json"))}, JSON.stringify(process.argv.slice(2)));`,
    body,
    "",
  ].join("\n"));
  return root;
}

// The arguments the fake script got. On Windows, git hands the project root as
// C:/..., the same folder Node writes as C:\...
const calls = (state) => {
  const file = path.join(state, "calls.json");
  if (!fs.existsSync(file)) return null;
  const args = JSON.parse(fs.readFileSync(file, "utf8"));
  return process.platform === "win32" ? [path.win32.normalize(args[0]), ...args.slice(1)] : args;
};

function sandbox(t, { iron = true } = {}) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "iron-card-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const project = path.join(dir, "project");
  fs.mkdirSync(path.join(project, path.dirname(DOC)), { recursive: true });
  fs.writeFileSync(path.join(project, DOC), "# X\n");
  if (iron) fs.mkdirSync(path.join(project, ".iron"));
  const init = spawnSync(GIT, ["init", "-q", project], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  const home = path.join(dir, "home");
  fs.mkdirSync(home);
  return { dir, project, home };
}

function run(cwd, args, env) {
  const base = { ...process.env };
  delete base.IRON_STATE;
  return spawnSync(BASH, [SCRIPT, ...args], { cwd, env: { ...base, ...env }, encoding: "utf8" });
}

test("without .iron/ exits 0 silently and never calls the Iron script", (t) => {
  const { dir, project, home } = sandbox(t, { iron: false });
  const state = fakeState(path.join(dir, "state"));
  const r = run(project, [DOC], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
  assert.equal(r.stderr, "");
  assert.equal(calls(state), null);
});

test("with .iron/ and IRON_STATE calls that state's script with the project and the document, and passes its line on", (t) => {
  const { dir, project, home } = sandbox(t);
  const state = fakeState(path.join(dir, "state"));
  fakeState(path.join(home, ".iron-workspace"));
  const r = run(project, [DOC], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, CREATED + "\n");
  assert.deepEqual(calls(state), [project, DOC]);
  assert.equal(calls(path.join(home, ".iron-workspace")), null);
});

test("run from a subfolder still passes the git root as the project", (t) => {
  const { dir, project, home } = sandbox(t);
  const state = fakeState(path.join(dir, "state"));
  const r = run(path.join(project, "docs"), [DOC], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.deepEqual(calls(state), [project, DOC]);
});

test("an absolute document in a linked worktree, run from the main checkout, passes the worktree as the project", (t) => {
  const { dir, project, home } = sandbox(t, { iron: false });
  for (const args of [["-c", "user.name=t", "-c", "user.email=t@l", "commit", "-q", "--allow-empty", "-m", "init"], ["branch", "-q", "feature/001-x"]]) {
    const r = spawnSync(GIT, ["-C", project, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
  }
  fs.mkdirSync(path.join(project, ".iron"));
  const worktree = path.join(dir, "project--001-x");
  const add = spawnSync(GIT, ["-C", project, "worktree", "add", "-q", worktree, "feature/001-x"], { encoding: "utf8" });
  assert.equal(add.status, 0, add.stderr);
  fs.mkdirSync(path.join(worktree, ".iron"));
  fs.mkdirSync(path.join(worktree, path.dirname(DOC)), { recursive: true });
  fs.writeFileSync(path.join(worktree, DOC), "# X\n");
  const state = fakeState(path.join(dir, "state"));
  const r = run(project, [path.join(worktree, DOC)], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, CREATED + "\n");
  assert.deepEqual(calls(state), [worktree, DOC]);
});

test("an absolute document of a project, run from another repository, passes that project", (t) => {
  const { dir, project, home } = sandbox(t);
  const worktree = path.join(dir, "elsewhere");
  fs.mkdirSync(worktree);
  spawnSync(GIT, ["init", "-q", worktree], { encoding: "utf8" });
  const state = fakeState(path.join(dir, "state"));
  const r = run(worktree, [path.join(project, DOC)], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.deepEqual(calls(state), [project, DOC]);
});

test("an absolute document reached through a symbolic link passes the project's own path", { skip: process.platform === "win32" }, (t) => {
  const { dir, project, home } = sandbox(t);
  const link = path.join(dir, "link");
  fs.symlinkSync(project, link);
  const state = fakeState(path.join(dir, "state"));
  const r = run(project, [path.join(link, DOC)], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.deepEqual(calls(state), [project, DOC]);
});

test("without IRON_STATE uses ~/.iron-workspace of the HOME", (t) => {
  const { project, home } = sandbox(t);
  const state = fakeState(path.join(home, ".iron-workspace"));
  const r = run(project, [DOC], { HOME: home });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, CREATED + "\n");
  assert.deepEqual(calls(state), [project, DOC]);
});

test("an IRON_STATE starting with ~ means the HOME, as the Iron reads it", (t) => {
  const { project, home } = sandbox(t);
  const state = fakeState(path.join(home, "iron-dev"));
  const r = run(project, [DOC], { HOME: home, IRON_STATE: "~/iron-dev" });
  assert.equal(r.status, 0);
  assert.equal(r.stdout, CREATED + "\n");
  assert.deepEqual(calls(state), [project, DOC]);
});

test("without the Iron script exits 0 with the not-created line", (t) => {
  const { dir, project, home } = sandbox(t);
  const r = run(project, [DOC], { HOME: home, IRON_STATE: path.join(dir, "empty") });
  assert.equal(r.status, 0);
  assert.match(r.stdout, NOT_CREATED);
  assert.equal(r.stdout.split("\n").length, 2);
});

test("without node exits 0 with the not-created line", (t) => {
  const { dir, project, home } = sandbox(t);
  const state = fakeState(path.join(dir, "state"));
  const bin = path.join(dir, "bin");
  fs.mkdirSync(bin);
  // Git's bash.exe on Windows puts its own bin folders, git included, on the PATH,
  // and a symlink there needs Developer Mode.
  if (process.platform !== "win32") fs.symlinkSync(GIT, path.join(bin, "git"));
  const r = run(project, [DOC], { HOME: home, IRON_STATE: state, PATH: bin });
  assert.equal(r.status, 0);
  assert.match(r.stdout, NOT_CREATED);
  assert.match(r.stdout, /node/);
  assert.equal(calls(state), null);
});

test("when the Iron script exits 1 exits 0 with its message", (t) => {
  const { dir, project, home } = sandbox(t);
  const state = fakeState(path.join(dir, "state"), { exitCode: 1 });
  const r = run(project, [DOC], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.match(r.stdout, NOT_CREATED);
  assert.match(r.stdout, /iron-card: document not found/);
  assert.deepEqual(calls(state), [project, DOC]);
});

test("without the document argument exits 0 with the not-created line and never calls the Iron script", (t) => {
  const { dir, project, home } = sandbox(t);
  const state = fakeState(path.join(dir, "state"));
  const r = run(project, [], { HOME: home, IRON_STATE: state });
  assert.equal(r.status, 0);
  assert.match(r.stdout, NOT_CREATED);
  assert.equal(calls(state), null);
});
