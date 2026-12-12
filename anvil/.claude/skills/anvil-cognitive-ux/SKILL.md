---
name: anvil-cognitive-ux
description: Apply cognitive psychology and evidence-informed UX to design, implement, critique, or audit digital product experiences. Use for UI/UX reviews, interaction design, perceived quality, microinteractions, navigation, forms, dashboards, tables, onboarding, loading and async workflows, notification fatigue, cognitive overload, redesigns, and design QA in digital products across industries, audiences, devices and interaction models. Evaluate whether interfaces feel intuitive, responsive, trustworthy, coherent and easy to operate; identify concrete improvements with evidence and testable acceptance criteria. Also trigger on requests to make an app feel premium, polished, less chaotic, faster, or easier to use. Do not use for unrelated backend-only work.
---

# Cognitive UX Design

Optimize for **effortless, trustworthy task completion**, not decoration or engagement at any cost. Translate cognitive principles into observable behavior and measurable product outcomes. Treat principles as lenses, not universal laws of interface design.

## 1. Choose the mode

- **Audit**: Review a screenshot, route, prototype, codebase, or workflow. Read-only by default; do not modify files, data, or settings. Report findings and improvements.
- **Design**: Define the experience for a new or revised feature. Produce an interaction specification, state model, and acceptance criteria; optionally build a prototype when requested.
- **Implement**: Apply requested improvements in the existing stack and design system. Make targeted changes, test them, and report results.
- **Validate**: Re-evaluate a change against a baseline, acceptance criteria, or previous audit. Compare evidence, not just appearance.

Infer mode from the user's verb. A screenshot, URL, or file alone does not authorize edits. Scope a broad request to representative critical journeys; disclose sampling. Ask only for missing context that materially changes decisions, otherwise state assumptions and proceed.

## 2. Understand before judging

1. Identify the product, platform, user roles, main job, frequency of use, expertise, device/input, and consequences of errors. Distinguish first-time and experienced users.
2. Locate existing design-system tokens, shared components, conventions, accessible primitives, routing, state handling, and tests. Read project instructions first. Reuse assets and patterns; avoid parallel component libraries or arbitrary redesigns.
3. Inspect the actual experience: render the app or use available screenshots; trace the main task, alternate paths and relevant states. If only code is available, label findings static; if only a screenshot, do not infer behavior, latency, keyboard support, or retention.
4. Capture evidence: route, screen, step, component/file/line, viewport, user role, and exact observed issue. Mark each item observed, inferred, or unverified. Use sanitized fixtures and read-only access unless mutation is authorized; never use real payments or destructive production actions to test.
5. Select the relevant lenses below. Examine all five core lenses for comprehensive audits; mark irrelevant or unobservable items rather than inventing deficiencies.

## 3. Five core lenses

| ID / principle | Apply | Detect and avoid |
|---|---|---|
| C01 Multisensory coherence / perceived quality | Ensure visual, temporal, and optional audio/haptic feedback agree with the actual action. Use consistent typography, alignment, motion, spacing and feedback. Prioritize meaningful state changes and tactile-feeling controls. | Decorative motion, contradictory cues, inconsistent hover/pressed/focus states, layout jumps, unnecessary sounds, cheap-looking irregularities. Do not equate polish with usability or assume haptics exist on every device. |
| C02 Habituation / signal salience | Keep the interaction grammar stable. Reserve high-salience alerts for meaningful events. Deduplicate, group, prioritize and expire stale signals appropriately. Surface genuinely useful changes in context. | Repeated toasts, noisy badges, modal fatigue, permanently urgent colors, stale content, forced novelty and gratuitous rearrangement. Do not change navigation merely to feel fresh. |
| C03 Predictability / mental models | Match platform and product conventions; make actions and consequences understandable before commitment. Maintain stable layout, terminology, focus, selection, and back behavior. Prefer recognition to recall. | Unexpected navigation, inconsistent controls, icon-only ambiguity, unlabelled gestures, lost filters, hidden autosave behavior, inconsistent dialog semantics, unpredictable sorting or destructive actions. |
| C04 Perceived time / system status | Acknowledge interaction promptly; use truthful status, useful intermediate output, real progress or indeterminate feedback, recovery and background execution when appropriate. Improve actual latency first. | Silent waits, fake percent progress, rotating invented AI status text, spinners that never resolve, layout shifts, duplicate submissions, stale responses, blocked work during long jobs. |
| C05 Decision complexity / Hick-Hyman | Make the next relevant action evident, group related choices, use search/filtering and progressive disclosure, show safe defaults and preserve expert accelerators. | Equal emphasis on competing actions, massive unstructured menus, options without explanations, irrelevant fields, forced multistep flows, hidden frequent actions. No universal maximum number of options. |

Read [principles.md](references/principles.md) for mechanisms, limitations, additional lenses and practical patterns. Apply only those that help the actual task.

## 4. Non-negotiable quality gates

- **Accessibility**: Target WCAG 2.2 AA for web, applicable native accessibility conventions otherwise. Preserve semantic controls, keyboard paths, visible and unobscured focus, accessible names, sufficient contrast, non-color state cues, reduced motion, and accessible status announcements. Optional sound or haptics must never carry essential information alone. Do not assert conformance without testing.
- **Integrity and control**: Never fake success, progress, urgency, scarcity, or system activity. Clearly differentiate draft, pending, confirmed, failed, stale and canceled. Preserve user data and permission boundaries. Prevent duplicate side effects; provide safe recovery and appropriate confirmation for consequential actions. Avoid dark patterns and coercive engagement.
- **Performance**: Measure relevant real latency where possible; separate input response, network time and completion time. Do not add blocking animation or artificial delay to make a feature feel polished. For web, use INP <= 200 ms at p75 as a field target, not an API latency target or a guarantee. Read the timing guidance in the references.
- **Consistency and scope**: Reuse components/tokens, respect accessibility and localization, and preserve workflows, permissions and domain rules unless change is explicitly in scope. Prefer minimal high-impact improvements over restyling.

## 5. Execute the selected mode

### Audit

Read [audit-and-validation.md](references/audit-and-validation.md). Follow a real journey before commenting on aesthetics. Check happy path, empty/first use, loading, partial data, failure, retry, permissions, success, cancellation and destructive paths as applicable. Check keyboard, responsive layouts, reduced motion, slow networks and concurrency where available. Distinguish critical workflow issues from visual polish.

For each finding, provide the evidence, user impact, lens ID, severity, confidence, recommended change, effort estimate, and acceptance test. Consolidate repeated root causes; preserve successful patterns. Use the optional scorecard only for a requested or comprehensive audit. Do not fabricate metrics or code locations.

### Design

Define the intended user outcome, existing constraints, baseline pattern, hierarchy and primary/secondary actions. Specify flow, interaction contract (trigger, immediate response, pending, success, failure, retry, cancellation, focus), data/state semantics, and accessibility. For frequent or expert workflows, preserve fast access and useful information density. Compare alternatives when tradeoffs matter; explain why the chosen one fits the user rather than just naming a principle.

When creating a prototype, use the project's real tokens/components/assets, avoid duplicating them, and document behavior beyond the happy path. Avoid introducing a second design system. Keep business logic and API behavior intact unless the requested design requires changes; make dependencies explicit.

### Implement

1. Read the relevant component and its callers, styles, state, API contracts and tests. Establish a baseline; do not claim a visual baseline if no render is available.
2. Change the smallest coherent set of files. Use existing components, motion tokens, error handling and async patterns. Avoid adding dependencies without clear need.
3. Implement real state transitions and accessibility; handle stale requests, failures and repeated activation where relevant. Do not use optimistic success for irreversible or otherwise consequential operations.
4. Run relevant existing tests, lint/type checks, and build where practical. Render and verify interaction across relevant states and viewports if tools permit. Do not add fake test coverage or claim tests ran if they did not.
5. Summarize modified files, cognitive rationale, verification results, remaining risks and follow-up measurements. Do not commit, deploy or mutate production unless explicitly requested and authorized.

### Validate

Repeat the same task, role, environment and metrics where possible. Compare baseline and new behavior; explicitly note differences in conditions. Check regressions in accessibility, speed, expert productivity and recovery. Distinguish a verified fix from an expected benefit. If no baseline exists, report current observations only.

## 6. Outputs

Respond in the user's language. Lead with the highest-impact issues or decisions, not theory. Use the appropriate output format from [audit-and-validation.md](references/audit-and-validation.md). Keep small reviews compact; comprehensive audits should include coverage, scorecard (if appropriate), prioritized backlog, evidence and limitations. Use [patterns.md](references/patterns.md) for universal patterns organized by interaction need, including navigation, decisions, feedback, waiting, attention and platform adaptation. Select only patterns relevant to the product; do not assume any industry or application category.

For evidence-sensitive claims or rationale, read [sources.md](references/sources.md). The research is a basis for hypotheses, not proof of a specific product outcome. Consult external sources only if needed and permitted; this skill works offline and requires no connector, runtime, or external dependency.

## 7. Decision order

Protect accessibility, data integrity and user agency first; then task success and predictability; then actual responsiveness and useful feedback; then efficiency and cognitive load; then perceived quality and delight. Balance these priorities with the task and frequency of use. If a principle conflicts with real user evidence, explain the conflict and prefer validated user needs within the quality gates.
