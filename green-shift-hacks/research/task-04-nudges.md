# Task 4 — Behavioral nudges for food-waste prevention

**Question:** Which types of prompt, plan or feedback have evidence, and how transferable are they?  
**Status:** Desk research, checked 4 December 2026. “Promising” below means worth testing, not established for our future product or local users.

## Evidence, including negative results

| Mechanism | Source and finding | Interpretation |
|---|---|---|
| **Behavioral vs information nudges** | A 2023 meta-analysis reported pooled standardized reductions of 0.54 SD for behaviorally oriented and 0.27 SD for cognitively oriented nudges; effects varied by setting and were stronger in public than private settings. [1](https://www.sciencedirect.com/science/article/abs/pii/S0306919223000787) | These are standardized effects, **not percentages**, not a forecast for a particular app, and not all from household settings. |
| **If–then plans** | A 2025 randomized online U.S. study of 1,494 households found some improved self-reported acquisition, date-label and leftover-use behaviors, but neither intervention significantly reduced self-reported household food waste. [2](https://doi.org/10.3390/su172310752) | User-authored plans are plausible, but the trial does not prove waste prevention. |
| **Concrete use-up action** | Use-up-day trials found short-term differences in self-reported waste, which no longer significantly differed from control eight weeks later. [3](https://www.sciencedirect.com/science/article/pii/S0921344923001222) | A feasible action plus appropriate support may help. The program's effect is not attributable to a single prompt. |
| **Practical tools** | A multi-component Ontario RCT found audited treatment household curbside waste reductions compared with baseline, greater than control. [4](https://journals.sagepub.com/doi/10.1177/0013916519875180) | Designing for ability and opportunity may matter alongside motivation; individual components were not isolated. |
| **Social norms** | WRI's trial with 250 Washington, D.C. households did not show that norms messaging outperformed education alone on weighed waste. [5](https://www.wri.org/insights/shifting-social-norms-food-waste) | Do not promise a social-proof effect. Any factual norm must be accurate, relevant, voluntary and tested locally. |
| **Points and games** | A Canadian household game audit found a game/control difference of p = 0.07, not conventionally significant. [6](https://doi.org/10.3390/su12030907) A 2026 Japanese controlled study found a significant short-term difference for a combined education and gamified self-monitoring intervention. [7](https://digital.detritusjournal.com/articles/effects-of-a-gamified-self-monitoring-app-on-household-food-waste-reduction/5732) | Findings differ by study; neither isolates the effect of game mechanics or establishes a long-term app effect. Engagement is not itself evidence of less waste; see [task 8](./task-08-gamification.md). |

## Candidate designs to test

1. **Timely, actionable and optional:** At a user-chosen moment, surface a short list the user already considers safe and ask whether they want a feasible meal idea; allow dismiss/snooze. This is a hypothesis, not a proven reminder effect.
2. **An editable implementation intention:** “If I plan dinner tonight, I will check the food I already have first.” Users choose timing and action; do not automatically recommend using or freezing uncertain food.
3. **Reduce effort:** Allow a small, incomplete list or no inventory at all; compare it with current behavior and actual competitors. A reminder without a useful feasible action may add work.
4. **Feedback that respects uncertainty:** Report actions as actions. Do not present items used as measured food saved, cash saved or emissions avoided.
5. **Autonomy over guilt:** Let people opt out; avoid punitive streaks, shaming, invented claims that “everyone does this” or messages that pressure people to eat unsafe food.

## Test and failure criteria

In short interviews ask users to complete one real planning task with their normal method and with each paper/mock-up prompt. Measure understanding, perceived intrusion, time and follow-through; watch for unsafe interpretation. For a later controlled evaluation, compare similar groups on **whole-kitchen avoidable waste**, not open rates or reported intention alone. Drop or revise a prompt if it is ignored, increases burden, causes confusion, or produces no meaningful reduction in measured avoidable waste. No such testing has yet occurred.
