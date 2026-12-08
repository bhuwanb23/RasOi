# RasOi — The Kitchen Ledger

<!-- Direction contract
THESIS: The phone is a kitchen tally slate, not a dashboard of same-size cards. The first screen owns the decision "cook this now" with a ticket-like recipe panel and a compact urgency rail; the category-default card grid is refused.
OWN-WORLD: Deep herb green #103B22 panels, warm paper #F6F3EA, turmeric #E39B18 action, ink #17231B, chalk #FFFFFF. Tabular numerals, tight label caps, 8-point rhythm, tonal depth with real offset+blur. Solid day-count pills, torn-ticket recipe panel, ruled ledger rows. No emoji as interface.
STORY: The user sees what expires first, recognises one dinner that uses it, and acts in one tap. Estimates stay visibly labelled; nothing claims savings.
FIRST VIEWPORT: Deep-green masthead with the time-of-decision line; below it, a wide "USE FIRST" rail of day pills; then the large cook-ticket with a filled turmeric action; a thin three-number ledger strip sits at the fold. Add is the single FAB.
FORM: Operate mode, Material 3 structure (bottom nav on compact, rail on expanded), brand expressed through Material theming. Chosen direction 1 of 7 candidate systems (kitchen tally slate); staging: full-surface mobile ledger.
-->

## Durable rules

- **Platform:** Android first; Material 3 components and system Back. Web is a parity surface, not a separate identity.
- **Color roles:** `ink` #17231B, `paper` #F6F3EA, `forest` #103B22, `forestSoft` #1C4A31, `turmeric` #E39B18, `chalk` #FFFFFF, `muted` #5E6B61, `rule` #D8D6CB. Urgency is a solid pill: critical #C44436, warning #B26A00, safe #2E7D32, frozen #2D6FA3. Tossed stays neutral grey #9E9E9E — never red.
- **Type:** Roboto/Material scale only. Headlines 28–34/700, titles 18–20/600, body 14–16/400, labels 11–12/600 with slight tracking. Numbers use tabular figures. No serif display, no gradient text.
- **Shape & depth:** panels radius 16–20, ticket radius 20 with a subtle ruled tear line. Elevation is tonal plus a real offset shadow (`0 4 12`); no colored halos.
- **Hierarchy:** one primary action per screen, filled turmeric; secondary actions text-only in forest. Never stack same-size cards as the page structure. More space above a heading than below it.
- **Density:** tight groups (8), generous section gaps (24–32). Sections use one named kicker, not an uppercase label on every block.
- **Motion:** one authored moment — the ticket lifts on first appearance; reduced motion cuts instantly. Snackbars, not modals, for transient feedback.
- **Honesty (unchanged product truth):** exact counts or `(est.)` on every number; 0.0 CO₂e low bound; denominators and exclusions visible; "When in doubt, discard."; Tamil hidden; no guilt copy; offline path intact.
- **Responsive:** compact width = bottom navigation; ≥600 dp = navigation rail, two-column ledger with max content width 720 dp; safe-area and IME insets respected; touch targets ≥48 dp.
