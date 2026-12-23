---
name: anvil-grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the frontier in **blocks** of at most 10 questions. A frontier of 10 or fewer is one block, never padded with questions whose prerequisites are still open. If the caller asks for one question at a time, every block holds one question. Before the first block, count the known decisions in the tree and announce "about N questions"; when an answer opens new branches and the count rises, announce the new estimate at the start of the next block. Then wait for the user's answers before the next block.

Ask each block with the `AskUserQuestion` tool (`request_user_input` in Codex), in as many consecutive calls as the harness limit requires: in Claude Code, at most 4 questions per call and 2 to 4 options per question; where the tool takes the whole block, one call. Never shrink a block to fit one call. Shape every question like so:

```
header:   <title, at most 12 characters>
question: <one or two sentences>
options:
  1. <recommended answer>, marked recommended — description: <one line of why>
  2. <alternative>
  3. <alternative>
  custom: the tool's own free-text option when it has one ("Other");
          otherwise an explicit "Write my own answer" option
```

Every question carries both, exactly once:

- **The recommended option**, listed first. Mark it the way the tool does: its `recommended` field when it has one, otherwise " (Recommended)" at the end of the label, never both. With no opinion of your own, recommend the most conservative option and say so in the why.
- **The custom option**, for the user to write their own answer. Use the tool's native one when it offers it, and don't add a second. When you add it yourself, it takes one of the option slots: under a limit of 4 options, at most 3 alternatives remain.

An open question, such as a name or a number, becomes your suggested value as the recommended option, plus the custom option.

In a Chat of Iron, every block and the confirmation go to Iron's Workspace instead of the tool or the fallback: see **In a Chat of Iron** below.

Without the tool, or when the call fails because the harness mode doesn't offer it, send the block as compact text, one line per question:

```
1. <title> — a) <option> b) <option> x) write your own  ➡️ a: <why>
2. <title> — a) <option> b) <option> c) <option> x) write your own  ➡️ b: <why>
```

The user answers `1a 2c 3b`, or `3x: <text>` for a custom answer. Anything that matches no letter is the custom answer to that question.

After each block, record its decisions on disk, then show them in chat, one line per decision. The record is `grill-<slug>.md`, where `<slug>` is kebab-case from the grill's subject. On a spec branch, `{type}/{NNN}-{name}`, it goes in the `discovery/` folder of the spec whose folder under `docs/specs/` starts with that `{NNN}`; anywhere else, in `docs/discovery/` or in the subject's folder there, as below. Create the folder with the first record. The file is append-only: each block adds a `## Bloco N` section with one line per question, giving its title, the decision (a custom answer is the decision as the user wrote it), and whether your recommendation was accepted (only picking the recommended option counts as accepted). Write the file; never commit it. When a record for the same subject already exists and the conversation doesn't hold its decisions, as in a new session or after compaction, read it before the next block: a recorded question is settled and is not asked again, and the next section continues its numbering.

Under `docs/discovery/`, the documents of one subject live together in `docs/discovery/<subject>/`. Before the first block, look there for another document on the grill's subject. With its folder already there, the record goes in it. With a loose document, create the folder, named after that document without its `grill-` or `distill-` prefix, and move the document in with `git mv` (`mv` when git doesn't track it): a plain document becomes the main one, `<subject>/<subject>.md`, and a `grill-` or `distill-` file keeps its name. Then fix the relative links inside the moved document and every link in the repo that points to it. An open grill, one without a confirmed `## Confirmação`, never moves, this one included: with nothing else to group with, the record stays loose, and after "confirm" you look again and group it with what the subject gained meanwhile. The record is always named `grill-<slug>.md`, in a folder or not, and a spec's `discovery/` stays flat, with no subject folder.

When the frontier is empty, the confirmation of a shared understanding is one last prompt, through the same tool or the fallback: a summary of every decision, with the options "confirm" (recommended), "adjust", and the custom option. "Adjust" asks which decision to reopen and goes back to that branch. That question, and any other you ask on the way, is shaped like a block question: one option marked recommended, the way the tool marks it, plus the custom option. "Confirm" appends a `## Confirmação` section with the confirmed summary to the record.
Word each question so "yes" accepts your recommended answer.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent with a fresh context window to find it; don't ask the user for anything you could look up yourself. The _decisions_ are the user's: put each to them and wait.

The session is done when the frontier is empty: every branch of the design tree visited, every fact looked up, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.

## In a Chat of Iron

A Chat of Iron has `IRON_CHAT_ID` in its environment, and Iron installs its grill script at `${IRON_STATE:-$HOME/.iron-workspace}/bin/iron-grill.mjs`. When both are there, the person answers each block in the record's Markdown in Iron's Workspace, not in the Chat:

1. **Write the block with the script**, from the project root, with the record's path as above:

   ```bash
   node "${IRON_STATE:-$HOME/.iron-workspace}/bin/iron-grill.mjs" "$PWD" <record path> <<'JSON'
   {"questions":[{"title":"<title>","text":"<question and the one-line why of the recommendation>","options":["<recommended>","<alternative>"],"recommended":0}]}
   JSON
   ```

   The confirmation is `{"summary":"<every decision, Markdown>","options":["Confirmar","Ajustar"],"recommended":0}`. List only real options: Iron adds the free-text option (`Outro:`) and a `**Resposta**` line to each question, and marks the recommended option with 📌. A title and each option are one line; a text or summary has no `#`, `##` or `### N.` heading, no `**Resposta**` line and no code fence left open. The script writes the `## Bloco N` or `## Confirmação` section itself, so don't write the record by hand before it.
2. **Stop the turn.** Tell the person in one line that block N is in the Workspace, and wait. Iron opens the block; the person checks the boxes, writes below `**Resposta**` or after `Outro:`, and sends it.
3. **Read the answers from the record** when the Chat receives `Grill block N answered in <path>; read the answers and continue.` (or `Grill confirmation answered in <path>; …`). A question's answer is its checked boxes, the text after a checked `Outro:` and the text below its `**Resposta**` (older grills use `#### Resposta`); the written text wins over a box when they disagree. Then append the decision lines below the block's last question, in the format above, and show them in chat.
4. **Confirmation.** A checked `Confirmar` closes the grill: the `## Confirmação` the script wrote is the confirmed summary. `Ajustar`, or text asking for a change, reopens that branch, and the next confirmation goes through the script again.

The script refuses a new block while the last one has no `Enviado:` line: wait for the notice. When it exits non-zero, give its reason in one line and ask that block, and every later one, with the tool or the fallback, as outside Iron.
