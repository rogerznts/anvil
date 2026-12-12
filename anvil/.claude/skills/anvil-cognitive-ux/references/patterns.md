# Universal product interaction patterns

Select patterns by user intent, task frequency, expertise, platform, input method, risk and context of use. Treat these as adaptable examples, not a required feature list or screen template. Apply them to consumer products, professional tools, public websites, mobile and desktop apps, games, or other interactive experiences where relevant. Do not infer a particular industry, business model, architecture or visual style.

## 1. Navigation, orientation and discovery

| Surface | Prefer | Avoid |
|---|---|---|
| Entry / home | Make the primary purpose recognizable; surface relevant next actions or content; distinguish actionable items from passive information. | Competing calls to action, unexplained metrics, compulsory onboarding before useful exploration. |
| Navigation | Keep destinations, labels and back behavior stable; indicate current location; preserve useful context on return. | Arbitrary relocation, ambiguous icons, gestures as the only way to navigate. |
| Search and discovery | Provide meaningful search, filters, categories or recommendations as appropriate; expose active constraints and recovery from no results. | Unstructured choices, unexplained ranking, filters that silently reset. |
| Collection and detail views | Keep list, grid or other representations consistent with the task; preserve selection, position and filters; make primary actions recognizable. | Replacing useful information with decorative cards, losing context on back, burying frequent actions. |
| Onboarding | Teach unfamiliar interactions in context; allow exploration and skipping when safe; preserve progress and provide help on demand. | Long compulsory tours, repeated tutorials, requiring memorization before first use. |

## 2. Decisions, input and task completion

| Surface | Prefer | Avoid |
|---|---|---|
| Action hierarchy | Give the current task a recognizable primary action; group secondary actions; keep essential actions discoverable. | Equal emphasis on every option, ambiguous labels, hiding frequent actions. |
| Forms and editors | Use visible labels, helpful constraints, timely inline validation and preserved input; communicate saved, unsaved and failed states. | Placeholder-only labels, premature errors, silent resets, confirmation before persistence. |
| Multi-step tasks | Split only when dependencies or comprehension justify it; show meaningful progress, allow safe backtracking, retain input and explain downstream changes. | Forced steps for simple tasks, hidden prerequisites, resetting progress. |
| Complex information | Group by meaning, align comparable values, offer search and adjustable density where useful; preserve shortcuts and bulk actions for repeated work. | Equating simplicity with fewer pixels, arbitrary limits on options, excessive nesting. |
| Settings and customization | Group by user goal; offer searchable controls and understandable defaults; explain scope, dependencies and effects. | Concealing consequential settings, silently changing preferences or access. |
| Consequential actions | Show the action, target and meaningful consequences before execution; provide undo when feasible or proportionate confirmation otherwise; verify the outcome. | Risky defaults, accidental destructive actions, optimistic success for irreversible operations. |

Use recognition rather than recall: show relevant context at the point of decision. A long searchable list may outperform several nested menus. Reduce cognitive effort, not necessarily visible information or the number of interactions in isolation.

## 3. Feedback, perceived quality and interaction states

- Acknowledge input promptly with appropriate pressed, selected, focus, drag or other state feedback. Match feedback intensity to the significance of the event; avoid distracting animation for routine actions.
- Keep typography, spacing, alignment, visual hierarchy, semantic color, icon weight, motion and transition behavior coherent. Prefer shared tokens and components to one-off styling. Let the product's established identity determine aesthetic choices.
- Use motion to communicate cause and effect, spatial continuity or state changes; respect reduced-motion preferences. Avoid adding delay to make an interaction feel polished. Make sound and haptics optional, appropriate to platform and context, and redundant with other cues.
- Design empty, initial, loading, partial, disabled, selected, focus, error, offline, success and stale states when applicable. Explain unavailable actions and offer recovery when possible.
- Keep errors local and actionable when possible. Preserve user work, explain what happened without exposing sensitive internals, and provide retry or alternatives. Distinguish confirmed results from pending or uncertain state.

## 4. Waiting, asynchronous work and generated content

- Optimize actual response and completion time first. Acknowledge actions immediately; show determinate progress only when measured, otherwise use truthful indeterminate feedback. Use skeletons when the final layout is reasonably known and avoid distracting layout shifts.
- Expose meaningful stages only when supported by real application state. Show real partial results when useful and mark them incomplete. Do not invent percentages, activity, countdowns or internal reasoning.
- Allow useful work during long operations when safe. Preserve input and context; support interruption, retry, reconnection and stale responses. If background processing is supported, show status on return and provide a completion destination.
- For generated or automated output, distinguish suggestion, preview and applied change. Offer review or approval proportionate to impact. Never imply that an external action has succeeded before authoritative confirmation.
- Keep feedback accessible and rate-limited; avoid repeatedly announcing small updates or individual streamed tokens.

### Example: generic long-running operation

`idle -> submitting -> queued -> running -> succeeded | failed | canceled`

Adapt this model to actual backend or local state; skip stages that do not exist.

- `submitting`: acknowledge activation; guard against duplicate side effects where relevant.
- `queued`: describe waiting accurately; expose cancellation only when supported.
- `running`: show actual progress counts if known; otherwise use honest status and, if helpful, elapsed time. Handle out-of-order updates.
- `succeeded`: confirm authoritative completion, present the result or next action.
- `failed`: explain recovery, retain relevant input and clarify retry behavior.
- `canceled`: distinguish requested cancellation from confirmed cancellation.

## 5. Attention, novelty and repeated use

- Classify interruptions by user impact. Reserve intrusive alerts for genuinely urgent, actionable events; use quieter feedback for routine updates. Group duplicate notifications and provide preferences when appropriate.
- Introduce relevant new content, improvements or discoveries without moving established controls merely to generate novelty. Do not assume every product needs a feed, recommendations or daily changes.
- Preserve learned interactions, personal preferences and useful history where appropriate. Make recurring tasks efficient without forcing new users to understand expert shortcuts.
- Avoid coercive engagement: no manufactured urgency, misleading badges, compulsory streaks, deceptive defaults or artificial obstacles to leaving.

## 6. Adapt to platform and context

- Web: prefer semantic HTML and accessible primitives; support keyboard, responsive layout, browser navigation, focus, appropriate live status and reduced motion. Test actual responsiveness where possible.
- Mobile / touch: respect safe areas, dynamic text, platform navigation, touch target size and spacing; provide alternatives to gestures and haptics. Account for interruptions and varying connectivity.
- Desktop / keyboard / pointer: use platform menus, predictable focus, shortcuts as accelerators, sensible window behavior and safe handling of unsaved work. Offer compact layouts when beneficial.
- Immersive, game or specialized interfaces: preserve the product's intended interaction model, pacing and identity. Distinguish intentional challenge or suspense from accidental usability friction. Provide accessible alternatives and clear controls where feasible.
- Across platforms: account for language, text expansion, local formats, assistive technology, device capability and environmental constraints. Use native conventions where they fit; verify rather than assume equivalence.

## 7. Design and implementation QA

Review comparable surfaces for visual and behavioral consistency. Trace the main task and relevant alternate states, including failure and recovery. Inspect actual behavior instead of inferring everything from a screenshot. Prefer root token, component or interaction fixes when issues repeat. Reuse the existing design system and architecture; introduce no dependency, decorative effect or product feature solely to satisfy a named UX principle.

Choose validation signals that match the goal: task completion, errors, time on task, successful recovery, comprehension, interaction latency, accessibility or user-reported confidence. Do not use engagement or aesthetic preference as a substitute for usability. Record constraints, tradeoffs and untested assumptions.
