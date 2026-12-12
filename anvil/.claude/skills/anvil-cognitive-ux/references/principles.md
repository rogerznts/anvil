# Cognitive principles and decision rules

## Contents
- C01 Perceived quality and multisensory coherence
- C02 Habituation and meaningful salience
- C03 Predictability and mental models
- C04 Waiting, real latency and perceived responsiveness
- C05 Choice and cognitive load
- Supporting lenses

## C01 — Perceived quality and multisensory coherence

Cross-modal effects involve information in one sensory modality influencing another. Food-sound experiments support specific perceptual effects; they do not establish that adding sound to an app raises satisfaction or willingness to pay. Visual refinement and coherent interaction feedback are related but distinct HCI design concerns. [S1, S7]

- Match motion direction to the state transition: an opening panel should feel spatially related to its trigger. Maintain continuity and avoid moving controls while users target them.
- Prefer immediate pressed/selected/focus feedback and consistent success/error states. Make reversible local changes feel direct; persist and reconcile them transparently.
- Use design-system typography, spacing, radii, elevation, icon style, and semantic colors. Look for inconsistent alignment, text truncation, fuzzy visual hierarchy, odd easing and content shifts. A premium feeling is context-dependent; dense, disciplined tables may feel better than spacious marketing cards for professional users.
- Treat motion durations such as 100–200 ms for small transitions and 200–300 ms for larger transitions as starting points, not neuroscience thresholds. Respect existing tokens and reduced-motion preferences. Never delay availability just to finish animation.
- Use sound or haptics only if supported, relevant, optional, and appropriate to the setting. Visual/text equivalents are required; never simulate native haptics on unsupported hardware.
- Validate by observing task accuracy and perceived polish separately. A visually attractive product can still be hard to use.

## C02 — Habituation and meaningful salience

Habituation is a learned reduction in response to repeated stimulation, distinct from sensory adaptation and fatigue. Translating that mechanism into notification management is a product hypothesis. [S2]

- Classify messages: routine confirmation, informational update, actionable warning, critical interruption. Match prominence to consequence, not to business desire for attention.
- Group redundant events; preserve a recoverable notification history when appropriate. Prefer persistent actionable state over fleeting toasts for important failures.
- Avoid banners that stay permanently prominent after losing relevance. Avoid repeating the same onboarding prompt on every visit. Allow dismissal or preferences for optional notices; do not silently suppress essential notices.
- Introduce relevant content, contextual improvements and release summaries without changing established control locations. Do not optimize for novelty, compulsion, or streak pressure.
- Measure actionable alert acknowledgment, missed critical events, dismissals and notification volume. Separate novelty effects from lasting improvement.

## C03 — Predictability and mental models

Predictive processing is an influential theoretical account of perception and action, not direct evidence for every interface convention. For implementation, rely on mental models, platform conventions, and tested usability heuristics. [S3, S6]

- Make visual signifiers match behavior. A clickable item looks clickable; link navigation differs from actions that mutate data; destructive actions are identifiable.
- Use consistent action names, placement, terminology and keyboard behavior across similar surfaces. Preserve context when navigating back, including filter, selection and scroll when feasible and expected.
- Make gestures and shortcuts optional accelerators with accessible alternatives. Provide clear scope for selection and bulk actions, especially across filtered/paginated data.
- Explicitly communicate autosave, dirty states and publication/approval semantics. Never conflate sending, submitting, approving, posting and saving a draft.
- Confirm risky or irreversible actions with affected scope and consequences. Prefer undo for safe reversible actions; avoid confirmations for harmless frequent actions.
- Measure first-attempt success, wrong clicks, backtracks, recovery and learning time. Test both novices and experts.

## C04 — Waiting, real latency and perceived responsiveness

Occupied time and uncertainty influence the experience of waiting. Use status to provide genuine information or useful work rather than distraction. [S4, S5, S8]

| Expected operation | Starting pattern |
|---|---|
| Around 100 ms | Immediate local visual/state response; usually no separate loading indicator. |
| Under about 1 s | Preserve flow; acknowledge the action and avoid flickering indicators for fast completions. |
| Around 1–10 s | Use contextual loading/status, preserve layout, prevent accidental duplicates; keep unrelated controls available when safe. |
| Over about 10 s | Show real progress if measurable, otherwise truthful stage/indeterminate status. Offer background work, cancel or resume when supported; preserve job state and notify on completion. |

These are classic HCI heuristics, not hard deadlines or a substitute for measured latency. Network variability and risk may justify earlier feedback. Never delay a fast result to show a minimum-length animation merely for aesthetics.

- Distinguish accepted/queued, executing, partially complete, complete, failed, cancellation requested and canceled. Do not label queued work completed.
- Show percentages only if the denominator and completed work are meaningfully known. Use actual milestones/counts otherwise. Avoid invented ETAs; show uncertainty and last update where helpful.
- Use skeletons for reasonably predictable layout; use a concise status for unknown or changing structure. Reserve space to avoid jumps. For refreshes, retain previous usable data and label it stale if necessary.
- For long jobs, show a durable job reference, recovery/retry path, and completion link if the backend supports them. Cancellation and retry semantics must match the underlying process.
- For optimistic updates, limit to safely reversible interactions; reconcile responses and rollback transparently. Payments, signatures, approvals and other consequential operations require authoritative confirmation.
- On web, measure interaction to next paint (INP), p75 target <= 200 ms segmented by device; measure API/job latency separately (p50/p95, first meaningful output and completion). Laboratory tests are not field INP.
- Announce meaningful state changes to assistive technologies without flooding live regions. Use reduced motion and meaningful static alternatives.

## C05 — Choice and cognitive load

Hick-Hyman relates choice reaction time to information in the alternatives under specific experimental conditions. Consumer choice overload is context-sensitive; a 2010 meta-analysis found a near-zero mean effect and substantial heterogeneity. Do not impose arbitrary limits on menus, tabs or records. [S9, S10]

- Make each decision's purpose, options and consequences clear. Remove redundant choices, group related actions, and use meaningful labels rather than internal names.
- Keep the frequent task visible; move infrequent advanced controls into discoverable secondary areas. Provide search, command palette, filtering, shortcuts and saved views for experts as appropriate.
- Offer defaults only when safe, transparent, reversible or easy to override. Never preselect a risky payment, consent, permission or irreversible operation simply to reduce friction.
- Use guided steps when tasks have dependencies or meaningful stages. Do not turn a frequent two-field operation into a wizard without evidence. Preserve context and allow backtracking.
- Reduce recall demands with inline hints, examples, prior selections, summary and comparison. Avoid hiding information needed for safe decisions.
- Measure time to correct choice, errors, backtracking and task completion. Count actions only as a diagnostic; fewer clicks are not automatically better.

## Supporting lenses (use selectively)

| ID | Lens | Product decision and boundary |
|---|---|---|
| C06 | Gestalt grouping / hierarchy | Use proximity, alignment, similarity and whitespace to make relationships apparent. Preserve readable density; avoid gratuitous cards. |
| C07 | Recognition over recall / cognitive load | Show labels, recent context and available actions when needed; avoid memory-dependent paths. Do not assume fixed working-memory capacity or a universal seven-item limit. |
| C08 | Fitts's law / target acquisition | Make targets reachable, distinguishable and appropriately sized. Follow applicable target-size criteria; do not confuse mobile recommendations with WCAG minimums. |
| C09 | Aesthetic-usability effect | Invest in coherent visual treatment, but separately test actual success, speed and errors. |
| C10 | Error prevention / recovery | Prevent invalid states, offer useful errors, preserve user input, and enable safe undo or retry. Never hide mandatory controls to look minimal. |
| C11 | Progressive disclosure / conservation of complexity | Reveal advanced options at the right time; transfer routine mechanical burden to the system, not important decisions. Avoid hiding necessary context or high-frequency actions. |

Treat these lenses as practical design heuristics. Do not imply neuroscience, behavioral economics, and HCI have identical evidential status. See sources.md for references.
