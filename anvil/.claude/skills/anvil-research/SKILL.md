---
name: anvil-research
description: Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. Use when the user wants a topic researched, docs or API facts gathered, or reading legwork delegated to a background agent.
---

Spin up a **background agent** to do the research, so you keep working while it reads. Start it with a fresh context window.

Its job:

1. Investigate the question against **primary sources** (official docs, source code, specs, first-party APIs), not a secondary write-up of them. Follow every claim back to the source that owns it.
2. Write the findings to a single Markdown file, citing each claim's source.
3. Save it where the repo already keeps such notes; match the existing convention, and if there is none, put it somewhere sensible and say where.
4. When that place is `docs/discovery/`, the documents of one subject live together in `docs/discovery/<subject>/`. Look there for another document on the subject before saving. With its folder already there, save in it. With a loose document, create the folder, named after that document without its `grill-` or `distill-` prefix, and move the document in with `git mv` (`mv` when git doesn't track it): a plain document becomes the main one, `<subject>/<subject>.md`, and a `grill-` or `distill-` file keeps its name. Then fix the relative links inside the moved document and every link in the repo that points to it. The findings are the main document when the folder has none. An open grill, one without a confirmed `## Confirmação`, never moves: when it is the only other document, or there is none, the findings stay loose. A spec's `discovery/` stays flat, with no subject folder.
