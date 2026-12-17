---
name: anvil-implement-spec
description: "Implement the result of /to-spec and /to-tickets in code."
disable-model-invocation: true
---

You have been provided a spec. This spec should have tickets associated with it, describing how to implement the spec.

The issue tracker should have been provided to you. If not, tell the user to run `/anvil-setup`.

The goal is the entire spec implemented on a single **integration branch**, with every ticket resolved the way the issue tracker closes work.

The tickets form a **task graph**. The **implementation frontier** is the work you can do now, not the list of tickets you can close now. When review and closure happen once for the whole spec, use this distinction even if the tracker describes the frontier in terms of `resolved`:

- **Implemented** means the required change is integrated and verified for its intended use. It can unblock dependent work before step 8. If only some prerequisites are proven, advance only work that depends on those results. Honor explicit sequencing requirements: if the dependency itself is a sign-off, wait for it.
- **Ready for review** requires evidence for every applicable acceptance criterion, including required platforms. A missing check stays open, not waived. **Resolved** is tracker closure in step 8. These distinctions are for scheduling; don't add tracker statuses.

Delegate all hands-on work, including debugging, to subagents, each started with a fresh context window.

Communication to and from subagents should be sparse. Communicate primarily through **context pointers**: to the spec, tickets, research notes, and previous commits. Don't duplicate information already available via pointers.

**Implementer subagents** should be run in the background where possible for maximum concurrency.

## Steps

1. Read the spec, tickets and verification profile. On start or resume, reconstruct the frontier from the integration branch, acceptance criteria and recorded evidence. Reuse valid results for the same code paths, inputs and environment; rerun only missing, failed or invalidated checks and any mandatory final gate. Record what invalidated a previous result.

2. (optional) Use an **exploration subagent** to conduct any exploration required by the tickets - relevant codebase files or external documentation. Ensure the exploration subagent can save files - it should save its markdown notes in a directory outside the repo, accessible by all future subagents. This lets **implementer subagents** focus on implementation rather than exploration.

3. Create the integration branch or resume the existing one. If the issue tracker closes work through PRs, or the user asks for one, open a draft PR after the first merge in step 5 (a branch with no commits ahead of main can't open one), marked as closing the spec and tickets. Reuse an existing draft on resume.

4. Use a fresh **implementer subagent** for each ticket, each in its own worktree on its own branch. Each implementer subagent:
   - confirms its worktree is based on the integration branch before starting, and resets onto it if not;
   - calls the Skill tool with `anvil-tdd` for the remaining executable work; records evidence and outstanding blockers against the ticket, marking only criteria actually met and leaving closure to step 8;
   - merges the integration branch tip into its own branch before reporting done

5. Once an **implementer subagent** completes, merge its work to the integration branch with a **merger subagent**.

6. **Loop over the entire graph** after each integration or blocker, even when no status changed. A commit, a test batch or a local blocker is a checkpoint, not an exit.
   - For every unfinished ticket, identify the next executable action or the specific unmet prerequisite. Park only the affected work. Continue steps 4–6 for remaining work on the same ticket, independent tickets and newly unblocked dependents. Respect the user's scope and permissions.
   - If work is in flight and nothing else is runnable, wait for its result and reassess. Retry blocked work when its prerequisite changes. When all tickets are ready for review and all work is integrated, proceed to step 7.
   - Stop as **globally blocked** only if criteria remain unmet and nothing is runnable or in flight. Account for every unfinished ticket: report its remaining criteria, evidence or attempts, blocker (including dependency chains) and what would unblock it. Preserve progress for resume. Leave unfinished tickets open and skip review and closure.

   Apply the project's `anvil-next` routing only at the end of the run: after completion, a global block or a mandatory stop in step 7. A question awaiting an answer is a pause, not the end.

7. Once all tickets are ready for review, call the Skill tool with `anvil-code-review` on the integration branch, with the point where it left the base branch (`git merge-base <base> HEAD`) as the fixed point. Fix all issues raised by the code review in a single fresh **implementer subagent**: every finding, P1, P2 and P3 alike; only a round with no finding at all skips the fix and round 2. Then call `anvil-code-review` again as round 2, with the tip the first review measured as the fixed point and its findings to remeasure, so it reads only the fix's diff; a fix that changed nothing leaves round 1's P1 open. The verdict is the axes': never drop or reclassify a finding they raised. A finding you judge wrong goes back to the axis that raised it, with your reason, before the fix: if the axis keeps it, it goes to the fix; if the axis withdraws it, it leaves on the axis's word. Per `docs/agents/verification.md`, a P1 still open after round 2 stops the run before step 8: leave the tickets unresolved and report it. Then, where that profile says the gate applies, run it once on the integration branch; a red gate stops the run before step 8 too. Write no `Review:` line.

8. If a draft PR exists, rewrite its body (keeping the closing references), comment the code review's reports on it and mark it ready for review. Otherwise, resolve each ticket the way the issue tracker closes work, and report the integration branch.

9. Clean up all **implementer subagent** worktrees.
