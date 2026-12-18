---
name: anvil-domain-modeling
description: Build and sharpen a project's domain model. Use when discussing codebase terminology, writing or editing a GLOSSARY.md, or recording or editing an ADR.
---

# Domain Modeling

Actively build and sharpen the project's domain model as you design. This is the *active* discipline: challenging terms, inventing edge-case scenarios, and writing the glossary and decisions down the moment they crystallise. (Merely *reading* `docs/architecture/glossary.md` for vocabulary is not this skill: that's a one-line habit any skill can do. This skill is for when you're changing the model, not just consuming it.)

## File structure

Most repos have a single [bounded context](https://martinfowler.com/bliki/BoundedContext.html), in the DDD sense:

```
/
├── docs/
│   └── architecture/
│       ├── glossary.md
│       └── adr/
│           ├── 0001-event-sourced-orders.md
│           └── 0002-postgres-for-write-model.md
└── src/
```

If `docs/architecture/glossary-map.md` exists, the repo has multiple contexts. The map points to where each one lives:

```
/
├── docs/
│   └── architecture/
│       ├── glossary-map.md
│       └── adr/                      ← system-wide decisions
├── src/
│   ├── ordering/
│   │   ├── GLOSSARY.md
│   │   └── docs/adr/                 ← context-specific decisions
│   └── billing/
│       ├── GLOSSARY.md
│       └── docs/adr/
```

Create files lazily: only when you have something to write. If no `docs/architecture/glossary.md` exists, create one when the first term is resolved. If no `docs/architecture/adr/` exists, create it when the first ADR is needed.

Right after creating a glossary file, and after writing each ADR, run, from the project root, `bash "$HOME/.claude/skills/anvil-docs/scripts/iron-card.sh" <file>`; later edits to the glossary don't run it. A line it prints goes into your final report; when it prints nothing, the report doesn't mention the card, Iron or the script.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with the existing language in `docs/architecture/glossary.md`, call it out immediately. "Your glossary defines 'cancellation' as X, but you seem to mean Y. Which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term. "You're saying 'account': do you mean the Customer or the User? Those are different things."

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific scenarios. Invent scenarios that probe edge cases and force the user to be precise about the boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees. If you find a contradiction, surface it: "Your code cancels entire Orders, but you just said partial cancellation is possible. Which is right?"

### Update GLOSSARY.md inline

When a term is resolved, update `docs/architecture/glossary.md` right there. Don't batch these up: capture them as they happen. Use the format in [GLOSSARY-FORMAT.md](./GLOSSARY-FORMAT.md).

`docs/architecture/glossary.md` should be totally devoid of implementation details. Do not treat `docs/architecture/glossary.md` as a spec, a scratch pad, or a repository for implementation decisions. It is a glossary and nothing else.

### Offer ADRs sparingly

Only offer to create an ADR when all three are true:

1. **Hard to reverse**: the cost of changing your mind later is meaningful
2. **Surprising without context**: a future reader will wonder "why did they do it this way?"
3. **The result of a real trade-off**: there were genuine alternatives and you picked one for specific reasons

If any of the three is missing, skip the ADR. Use the format in [ADR-FORMAT.md](./ADR-FORMAT.md).
