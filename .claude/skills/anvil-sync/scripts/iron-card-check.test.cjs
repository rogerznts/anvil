const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");

const SCRIPT = path.join(__dirname, "iron-card-check.py");
const CALL = 'bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh"';

// A temporary skill tree, manifest and exception list. `files` maps a path under
// the tree to its text; `adapt` maps a skill name to its manifest rules.
function sandbox(t, { files = {}, adapt = {}, exceptions = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iron-card-check-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const skills = path.join(dir, "skills");
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.join(skills, path.dirname(rel)), { recursive: true });
    fs.writeFileSync(path.join(skills, rel), text);
  }
  fs.mkdirSync(skills, { recursive: true });
  const manifest = path.join(dir, "anvil-skills.yaml");
  fs.writeFileSync(manifest, [
    "version: 1",
    "skills:",
    ...Object.entries(adapt).map(([name, rules]) =>
      `  - { name: ${name}, source: x, path: skills/${name}, pin: abc, state: vendored, adapt: [${rules.join(", ")}] }`),
    "",
  ].join("\n"));
  const list = path.join(dir, "exceptions.txt");
  fs.writeFileSync(list, ["# skill  caminho  motivo", "", ...exceptions, ""].join("\n"));
  return { skills, manifest, list };
}

function check({ skills, manifest, list }) {
  const r = spawnSync("python3", [SCRIPT, "--skills", skills, "--manifest", manifest, "--exceptions", list], { encoding: "utf8" });
  return { status: r.status, lines: r.stdout.split("\n").filter(Boolean), stderr: r.stderr };
}

test("every docs/ path with the call in the same file exits 0 and lists nothing", (t) => {
  const r = check(sandbox(t, {
    files: {
      "skill-a/SKILL.md": `Write \`docs/discovery/notes.md\`, then run:\n\n    ${CALL} docs/discovery/notes.md\n`,
      "skill-a/scripts/x.test.cjs": 'const DOC = "docs/specs/001-feature-x/spec.md";\n',
      "skill-b/SKILL.md": "No document here.\n",
    },
    adapt: { "skill-a": ["rename"] },
  }));
  assert.deepEqual(r, { status: 0, lines: [], stderr: "" });
});

test("a docs/ path without the call nor an exception exits 1 and lists the skill, the file and the path", (t) => {
  const r = check(sandbox(t, {
    files: { "skill-b/references/WRITE.md": "Save the report as `docs/qa/report.md`.\n" },
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, ["sem chamada: skill-b/references/WRITE.md docs/qa/report.md"]);
});

test("the call in another file of the same skill does not cover the path", (t) => {
  const r = check(sandbox(t, {
    files: {
      "skill-a/SKILL.md": `${CALL} docs/specs/archive/{id}/spec.md\n`,
      "skill-a/ADOPT.md": "Move it to `docs/architecture/glossary.md`.\n",
    },
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, ["sem chamada: skill-a/ADOPT.md docs/architecture/glossary.md"]);
});

test("a path listed as an exception of the skill is not reported, and only for that skill", (t) => {
  const r = check(sandbox(t, {
    files: {
      "skill-c/SKILL.md": "Read `docs/agents/verification.md` first.\n",
      "skill-d/SKILL.md": "Read `docs/agents/verification.md` first.\n",
    },
    exceptions: ["skill-c  docs/agents/verification.md  leitura do perfil de verificação"],
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, ["sem chamada: skill-d/SKILL.md docs/agents/verification.md"]);
});

test("an exception that matches no mention is reported with its line", (t) => {
  const r = check(sandbox(t, {
    files: { "skill-c/SKILL.md": "Read `docs/agents/verification.md` first.\n" },
    exceptions: [
      "skill-c  docs/agents/verification.md  leitura do perfil",
      "skill-c  docs/old.md  leitura que saiu do texto",
    ],
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, ["exceção sem menção: skill-c docs/old.md (linha 4)"]);
});

test("an exception without a reason is refused", (t) => {
  const r = check(sandbox(t, {
    files: { "skill-c/SKILL.md": "Read `docs/agents/verification.md` first.\n" },
    exceptions: ["skill-c  docs/agents/verification.md"],
  }));
  assert.equal(r.status, 2);
  assert.deepEqual(r.lines, []);
  assert.match(r.stderr, /linha 3/);
});

test("a skill with iron-card in the manifest's adapt is reported without the call, and passes with it", (t) => {
  const r = check(sandbox(t, {
    files: {
      "skill-e/SKILL.md": "Publish the spec to the issue tracker.\n",
      "skill-f/SKILL.md": "Publish each ticket to the issue tracker.\n",
      "skill-f/references/STEP.md": `Then run ${CALL} <ticket>.\n`,
    },
    adapt: { "skill-e": ["rename", "iron-card"], "skill-f": ["iron-card"] },
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, ["sem chamada: skill-e (iron-card no adapt: do manifesto)"]);
});

test("a skill of the omp layer is read as a skill of its own", (t) => {
  const r = check(sandbox(t, {
    files: {
      "anvil-update/SKILL.md": "Nothing written.\n",
      "anvil-update/.omp-layer/skills/anvil-auto/SKILL.md": "Write `docs/specs/report.md` and read `docs/index.md`.\n",
    },
    exceptions: ["anvil-auto  docs/index.md  docs/index.md, gerado pelo verbo index"],
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, ["sem chamada: anvil-auto/SKILL.md docs/specs/report.md"]);
});

test("an exception bound to a file exempts only the mentions of that file", (t) => {
  const r = check(sandbox(t, {
    files: {
      "skill-g/SKILL.md": `Write \`docs/architecture/adr/0001-x.md\`, then run ${CALL} <adr>.\n`,
      "skill-g/ADR-FORMAT.md": "ADRs live in `docs/architecture/adr/`.\n",
      "skill-g/NOTES.md": "Keep ADRs in `docs/architecture/adr/`.\n",
    },
    exceptions: [
      "skill-g/ADR-FORMAT.md  docs/architecture/adr/  formato: arquivo de referência que a skill só lê",
      "skill-g/OTHER.md  docs/architecture/adr/  formato: arquivo que não menciona o caminho",
    ],
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, [
    "sem chamada: skill-g/NOTES.md docs/architecture/adr/",
    "exceção sem menção: skill-g/OTHER.md docs/architecture/adr/ (linha 4)",
  ]);
});

test("an exception that only matches mentions in files with the call is reported", (t) => {
  const r = check(sandbox(t, {
    files: {
      "skill-h/SKILL.md": `Read \`docs/agents/verification.md\`, write \`docs/qa/x.md\` and run ${CALL} docs/qa/x.md.\n`,
      "skill-h/ADOPT.md": `Move \`docs/prd.md\` to \`docs/prd/index.md\`, then run ${CALL} docs/prd/index.md.\n`,
      "skill-h/INDEX.md": "Read `docs/agents/verification.md`.\n",
    },
    exceptions: [
      "skill-h  docs/agents/verification.md  docs/agents/: perfil de verificação",
      "skill-h  docs/prd.md  leitura: origem do move",
      "skill-h/ADOPT.md  docs/prd.md  leitura: origem do move",
    ],
  }));
  assert.equal(r.status, 1);
  assert.deepEqual(r.lines, [
    "exceção em arquivo com chamada: skill-h docs/prd.md (linha 4)",
    "exceção em arquivo com chamada: skill-h/ADOPT.md docs/prd.md (linha 5)",
  ]);
});
