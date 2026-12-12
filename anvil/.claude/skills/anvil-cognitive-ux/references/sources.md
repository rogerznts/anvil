# Research and related work

This skill is an original operational synthesis. The video transcript supplied by the user was the starting point, not proof of every design claim. The video URL could not be opened directly; its visual demonstrations and anecdotal claims were not independently verified. Research abstracts and practitioner guidance were consulted, not a systematic literature review. No third-party skill code was copied or installed.

## Research and standards

- **S0 — Original video**, supplied transcript, chapters 2–6: https://www.youtube.com/watch?v=3FVsOGv_HfA . Five themes: cross-modal perception (0:45), habituation (1:50), predictive processing (3:04), occupied/unoccupied time (4:16), Hick's law (5:30).
- **S1 — Zampini, M. & Spence, C.**, *The Role of Auditory Cues in Modulating the Perceived Crispness and Staleness of Potato Chips*, Journal of Sensory Studies, vol. 19, issue 5, DOI: https://doi.org/10.1111/j.1745-459X.2004.080403.x . Experimental evidence about manipulated eating sounds and perceived crispness/freshness; UI application is an analogy, not a tested effect in these systems.
- **S2 — Rankin et al. (2009)**, *Habituation revisited: an updated and revised description of the behavioral characteristics of habituation*. https://pmc.ncbi.nlm.nih.gov/articles/PMC2754195/ . Review and definition; notification fatigue and UX applications require context-specific validation.
- **S3 — Clark, A. (2013)**, *Whatever next? Predictive brains, situated agents, and the future of cognitive science*. https://doi.org/10.1017/S0140525X12000477 . Theoretical review of predictive processing; use alongside more direct HCI evidence.
- **S4 — Maister, D.**, *The Psychology of Waiting Lines*. https://davidmaister.com/articles/1/52/ . Service-design framework on occupied and uncertain waiting, not a universal causal estimate for digital UI.
- **S5 — Nielsen, J. (1993)**, *Response Times: The 3 Important Limits*. https://www.nngroup.com/articles/response-times-3-important-limits/ . Classic HCI response-time heuristics, useful as approximate starting points.
- **S6 — Nielsen Norman Group**, *10 Usability Heuristics for User Interface Design*. https://www.nngroup.com/articles/ten-usability-heuristics/ ; and *10 Usability Heuristics Applied to Complex Applications*, https://www.nngroup.com/articles/usability-heuristics-complex-applications/ . Practitioner guidance for feedback, consistency, user control, recognition and error handling.
- **S7 — Laws of UX**, *Aesthetic-Usability Effect*. https://lawsofux.com/aesthetic-usability-effect/ . Secondary explanation of the 1995 Kurosu/Kashimura work and limitations of aesthetic impressions.
- **S8 — web.dev**, *Optimize Interaction to Next Paint*. https://web.dev/articles/optimize-inp . Web performance field metric and target; not an API or end-to-end job duration target.
- **S9 — Laws of UX**, *Hick's Law*. https://lawsofux.com/hicks-law/ . Secondary HCI interpretation of Hick-Hyman choice reaction-time research; avoid treating as a fixed number of UI options.
- **S10 — Scheibehenne, B., Greifeneder, R. & Todd, P. M. (2010)**, *Can There Ever Be Too Many Options? A Meta-Analytic Review of Choice Overload*. https://doi.org/10.1086/651235 . Meta-analysis showing substantial context dependence; choice overload is distinct from choice reaction time.
- **S11 — W3C**, *Web Content Accessibility Guidelines (WCAG) 2.2*. https://www.w3.org/TR/WCAG22/ . Normative web accessibility criteria; apply relevant AA criteria including focus, contrast, minimum target size (with exceptions), keyboard, status messages and alternatives. Reduced motion is also a product requirement in this skill; WCAG 2.3.3 is AAA, not AA. Native apps also require platform-specific accessibility guidance.

Additional lenses catalog: https://lawsofux.com/ (practitioner summaries, not equal-strength scientific laws). The suggested microinteraction durations, severity rubric, composite score and effort classifications are author-defined workflow defaults, not validated cognitive thresholds or scientific scales.

## Related public GitHub projects inspected during research

| Repository | Relevance | Distinction |
|---|---|---|
| https://github.com/trevorgrogers/ux-designer-skills/tree/main/skills/laws-of-ux | Named UX laws and design rationale | Broader law catalog; this skill focuses on the video's five lenses and actual product evidence. |
| https://github.com/imikailoby/claude-skills/tree/main/skills/laws-of-ux | Selective cognitive lenses, design and critique | Similar philosophy; this skill adds async integrity, cross-domain interaction patterns and diagnostic coverage. |
| https://github.com/rogertinch/claude-skills/tree/main/laws-of-ux-design | Structured law-based UX audit | This skill also specifies implementation and regression validation. |
| https://github.com/kayaman/skills/tree/main/ux-design-principles | Psychology-informed UI implementation | This skill emphasizes operational workflows, perception versus measured behavior and evidence limits. |
| https://github.com/Deibler/universal-design-principles | Modular cross-agent design principles | More extensive library; this skill is a single lightweight entry point. |
| https://github.com/Trystan-SA/product-engineer-skills | Flow friction measurement, analytics, experiments | Complementary validation and adoption methods. |
| https://github.com/mblode/agent-skills/tree/main/skills/product-design | Mode-based product decision workflows | Complementary interaction semantics and product judgment. |

These are research references, not dependencies or a security/licensing endorsement. No claim is made that all their contents were reviewed.

## Agent compatibility

- OpenAI skill authoring: https://developers.openai.com/codex/skills/ ; installation paths also documented at https://developers.openai.com/api/reference/cli .
- Claude Code skills: https://code.claude.com/docs/en/skills .
- Portable specification: https://agentskills.io/specification .

Only the shared name/description frontmatter is used. No tool-specific commands, required MCPs or scripts. Agent metadata is optional for portability; the Markdown references are relative to the skill directory.
