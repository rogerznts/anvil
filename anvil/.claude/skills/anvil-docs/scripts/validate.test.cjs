const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const { gitBash, bashPath } = require("./git-bash.cjs");

const SCRIPT = bashPath(path.join(__dirname, "validate.sh"));
// On Windows, Git's bash, never WSL's; and git as a native path. Elsewhere, the
// absolute path of the PATH's bash: tests run the script with a reduced PATH.
const BASH = process.platform === "win32"
  ? gitBash()
  : spawnSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).stdout.trim();
if (!BASH) throw new Error("Git for Windows bash.exe not found: install Git for Windows or set ANVIL_BASH");
const GIT = spawnSync(BASH, ["-c", process.platform === "win32" ? 'cygpath -w "$(command -v git)"' : "command -v git"], { encoding: "utf8" }).stdout.trim();
const CORPORATE = ["meetings", "processes", "presentations", "finance", "marketing", "people"];
// Corporate folders the anvil accepted in v0.25.0 and Iron dropped as card categories.
const RETIRED = ["proposals", "reports", "planning"];
const OUTSIDE = /pasta fora dos domínios/;

// A git project whose docs/ holds each relative path given, as a one-line Markdown.
function project(t, files) {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "validate-")));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const init = spawnSync(GIT, ["init", "-q", dir], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  for (const file of files) {
    const full = path.join(dir, "docs", file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, "# X\n");
  }
  return dir;
}

const docsPaths = (cwd) => spawnSync(BASH, [SCRIPT, "docs-paths"], { cwd, encoding: "utf8" });

const catalogAndCorporate = [
  "layouts/components/x/index.md",
  ...CORPORATE.map((name) => `${name}/x.md`),
];

test("docs-paths accepts the visual catalog and the six corporate folders", (t) => {
  const r = docsPaths(project(t, catalogAndCorporate));
  assert.doesNotMatch(r.stdout, OUTSIDE);
  assert.equal(r.status, 0, r.stdout);
});

test("docs-paths and index-coverage accept a subject folder, whatever its main document, and an ADR in a folder", (t) => {
  const files = [
    "discovery/solto.md",
    "discovery/cupom/cupom.md", "discovery/cupom/grill-cupom.md",
    "discovery/frete/index.md", "discovery/frete/grill-frete.md",
    "discovery/estoque/README.md", "discovery/estoque/grill-estoque.md",
    "discovery/preco/grill-preco.md", "discovery/preco/distill-erp.md",
    "architecture/adr/0001-stack.md", "architecture/adr/0002-fila/0002-fila.md", "architecture/adr/0002-fila/medicao.md",
  ];
  const links = files.filter((file) => !file.endsWith("README.md")).map((file) => `- [x](./${file})\n`).join("");
  const dir = indexed(t, files, links);
  for (const r of [docsPaths(dir), indexCoverage(dir)]) {
    assert.equal(r.stdout, "");
    assert.equal(r.status, 0);
  }
});

test("docs-paths still warns about a folder outside the domains", (t) => {
  const r = docsPaths(project(t, [...catalogAndCorporate, "stories/x.md"]));
  assert.match(r.stdout, /pasta fora dos domínios: docs\/stories\//);
  assert.doesNotMatch(r.stdout, /docs\/(layouts|meetings|people)\//);
  assert.equal(r.status, 1);
});

test("docs-paths warns about proposals, reports and planning, no longer domains", (t) => {
  for (const name of RETIRED) {
    const r = docsPaths(project(t, [...catalogAndCorporate, `${name}/x.md`]));
    assert.match(r.stdout, new RegExp(`pasta fora dos domínios: docs/${name}/`), name);
    assert.equal(r.status, 1, name);
  }
});

// A project with the given domain files and a docs/index.md holding `index`.
function indexed(t, files, index) {
  const dir = project(t, files);
  fs.writeFileSync(path.join(dir, "docs", "index.md"), index);
  return dir;
}

const indexCoverage = (cwd) => spawnSync(BASH, [SCRIPT, "index-coverage"], { cwd, encoding: "utf8" });

const subplans = ["project/plan.md", "project/subplans/plan-001.md", "project/subplans/plan-002.md"];

test("index-coverage lists a subfolder document the index does not link", (t) => {
  const r = indexCoverage(indexed(t, subplans, "- [Plano](./project/plan.md)\n- [Um](./project/subplans/plan-001.md)\n"));
  assert.equal(r.stdout, "docs/project/subplans/plan-002.md\n");
  assert.equal(r.status, 1);
});

test("index-coverage is clean when the index links every domain document", (t) => {
  const index = "- [Plano](./project/plan.md)\n- [Um](./project/subplans/plan-001.md)\n\n[dois]: ./project/subplans/plan-002.md\n";
  const r = indexCoverage(indexed(t, subplans, index));
  assert.equal(r.stdout, "");
  assert.equal(r.status, 0);
});

test("index-coverage does not take a folder link for its files", (t) => {
  const r = indexCoverage(indexed(t, subplans, "- [Plano](./project/plan.md)\n- [Subplanos por spec](./project/subplans/)\n"));
  assert.equal(r.stdout, "docs/project/subplans/plan-001.md\ndocs/project/subplans/plan-002.md\n");
  assert.equal(r.status, 1);
});

test("index-coverage leaves out README.md, specs/ and agents/", (t) => {
  const files = ["project/README.md", "project/subplans/README.md", "specs/001-feature-x/spec.md", "agents/issue-tracker.md"];
  const r = indexCoverage(indexed(t, files, "# Índice\n"));
  assert.equal(r.stdout, "");
  assert.equal(r.status, 0);
});
