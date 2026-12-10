const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const SCRIPT = path.join(__dirname, "validate.sh");
const BASH = spawnSync("bash", ["-c", "command -v bash"], { encoding: "utf8" }).stdout.trim();
const GIT = spawnSync("bash", ["-c", "command -v git"], { encoding: "utf8" }).stdout.trim();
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
