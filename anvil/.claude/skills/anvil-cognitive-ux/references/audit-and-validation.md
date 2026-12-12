# Audit, prioritization and validation

## Evidence and coverage

Define scope, roles, main journeys, tested states and viewports. Identify evidence type per finding: **observed** (rendered or reproduced), **static** (verified in code, not rendered), **inferred** (plausible hypothesis) or **unverified** (insufficient evidence). A screenshot can establish layout, not actual input latency or functionality. Record observed results, not imagined user behavior. Use representative task data without exposing personal or confidential details.

For each main journey: discover entry, identify target, perform action, inspect feedback, verify persisted result, recover from errors and return to prior context. Where relevant, check empty, loading, partial, stale, permission denied, slow network, retry, cancellation, keyboard and reduced-motion states. Record untested states explicitly.

## Severity and prioritization

- P0 Critical: inability to complete a core task, risk of significant harm/data loss, misleading confirmation or critical accessibility barrier. Address before release when verified; distinguish suspected blockers.
- P1 High: substantial friction, recurring mistakes, blocked important path with workaround, meaningful accessibility problem, or serious loss of confidence.
- P2 Medium: noticeable but recoverable confusion, excess effort or inconsistent behavior.
- P3 Low: minor presentation, refinement or localized polish issues without material workflow impact.

Assess impact, frequency (measured or estimated and labeled), recoverability, affected roles and confidence. Avoid made-up quantitative impact. Effort: S = localized existing component; M = multiple components/states or tests; L = architectural, API, workflow or design-system dependency. These are relative estimates, not delivery commitments. Sort first by severity and evidence; then reach, effort and dependencies. Record confidence high/medium/low separately; a hypothesis may deserve investigation before implementation.

## Optional diagnostic scorecard

Use only for broad audits or requested scoring. Rate the five core lenses independently:

| Rating | Meaning |
|---|---|
| 0 | Verified systemic failure on assessed journeys |
| 1 | Major problems or widespread friction |
| 2 | Mixed quality with important gaps |
| 3 | Generally good with localized issues |
| 4 | Strong, consistent behavior across sampled states |
| N/A | Not relevant to this scope |
| N/E | Not enough evidence |

Default equal weighting. If a composite is needed, calculate 100 * sum(scores) / (4 * count(scored lenses)); report coverage (e.g. 3/5), rounded to nearest integer, and omit a composite if fewer than three lenses can be rated. Explain any alternative weights before scoring; do not compare different scope or weights as a trend. Scores are expert heuristics, not scientific measurements, user satisfaction predictions or certification. Independently report accessibility, integrity, control and performance gates as pass within tested scope, fail or unverified. A failed critical gate overrides a favorable score; do not recommend release solely from a score.

## Output: audit

- Executive verdict: core outcome, largest friction, strongest existing pattern, scope and limitations.
- Optional scorecard: lens | score | evidence | confidence.
- Prioritized findings table: ID | severity | lens | location/evidence | impact | recommendation | effort | confidence.
- Expand important findings with concrete acceptance criteria, dependencies, and exact paths/lines or screenshot references if available.
- End with a sequenced backlog: quick wins, structural changes, validation and unanswered questions. Do not modify code in audit mode.

Example (illustrative only):

> UX-01 / P1 / C03, C04 / Observed: clicking Save on the quote form leaves the button enabled during a slow response. A second click starts another submission. Risk: duplicate quote and unclear confirmation. Fix: acknowledge immediately, disable only the submit action while pending, reconcile server response, enforce server-side idempotency if duplicate creation is possible. Acceptance: simulate double activation and 3 s response; exactly one quote is persisted and the user receives a confirmed result or recoverable error. Effort M, confidence high for reproduced behavior; frequency unknown.

## Output: design or implementation

Specify outcome, user role, constraints and relevant lenses; proposed flow and decision tradeoffs; state contract; acceptance tests; measurements; existing components or paths; dependencies. For implemented changes report actual modified files, actual test results and remaining verification gaps. Avoid presenting proposed changes as implemented.

State contract fields: initial state, trigger, immediate acknowledgement, pending/loading, success (source of truth), failure (preserved inputs and retry semantics), cancellation (if supported), keyboard/focus, announcements, permissions and edge cases.

## Measurement plan

Select metrics connected to the task rather than generic engagement:

| Lens | Candidate measures |
|---|---|
| C01 | Perceived quality rating after task, consistency defects, mistaken interaction, task success |
| C02 | Relevant alert acknowledgment, missed actionable events, duplicate alerts, dismissals |
| C03 | First-attempt success, wrong actions, backtracks, recoverability, learning time |
| C04 | Input-to-feedback latency, time to first useful result, total time, p50/p95, perceived wait, abandoned jobs |
| C05 | Correct choice rate, time to decision, task completion, errors, expert throughput |

Establish baseline, success target, guardrails, role/device segments and method before claiming improvement. Use usability tasks with representative users, field telemetry or controlled comparisons as appropriate. For experiments, define primary metric, sample size/power, duration, decision rule and safety guardrails; avoid causal claims from uncontrolled before/after comparisons. Do not collect sensitive inputs in telemetry. Measure user experience independently of aesthetic ratings. For repeated workflows, check long-term efficiency and notification fatigue; first-use novelty can distort results.

Example validation: compare old/new quote creation using identical fixtures, novice and expert scenarios, and slow/failing requests. Verify correctness and accessibility before comparing task time. Report actual values only if measured.
