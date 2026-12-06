# Green Shift Hacks — research and project documents

> **Hackathon:** Green Shift Hacks (Devpost), based on the earlier research chat  
> **[Official submission deadline](https://green-shift-hacks.devpost.com/details/dates):** Thu 10 Dec 2026, 5:00 p.m. EST = Fri 11 Dec, 3:30 a.m. IST  
> **Current phase:** **Ideate — concept synthesized, awaiting review** (Empathize and Define accepted 4 Dec 2026)  
> **Status:** End-to-end concept synthesized ([design-thinking/03-final-concept.md](docs/design-thinking/03-final-concept.md)); recommendation proposed, not chosen; no validated audience, selected location, confirmed product gap, build, safety review or measured impact. **The user's execution plan is stored at [plans/00-execution-master-plan.md](plans/00-execution-master-plan.md) (superseding the earlier roadmap, which was removed per the user). Storing it is not authorization; Prototype and build remain not authorized.**

This folder organizes the research shared in chat. The current research documents distinguish sources and observations from hypotheses; the historical notes preserve or summarize earlier material and may contain claims since corrected. Recheck event details against the current official listing before submission.

## Start here

1. [The Final Concept](docs/design-thinking/03-final-concept.md) — current: one synthesized concept (capture → confirm → suggest → cook → close), the verified local-first stack, the impact story that can win, and the seven decisions needed from you. Read this first.
2. [Ideate: concept options and competitive reality](docs/design-thinking/03-ideate.md) — six concepts compared; corrections, Mirage test and stack review as §§0–15. Nothing here is validated; the recommendation is the user's to accept or reject.
3. [Define: problem statement, POVs, journeys and success criteria](docs/design-thinking/02-define.md) — accepted by the user 4 Dec 2026 (“locked in”).
4. [Empathize: people, barriers, personas and empathy map](docs/design-thinking/01-empathize.md) — personas and map are hypothetical.
5. [Eight-task research synthesis](research/00-synthesis.md) — competitor check, findings, safety and proposed future evaluation.
6. [Research task index](docs/00-index.md#research-8-agent-tasks) — links to all eight individual task documents.
7. [Hackathon overview](docs/01-hackathon-overview.md), [timeline](docs/02-timeline.md) and [judging criteria](docs/05-judging-criteria.md).
8. [TODO and phase status](planning/TODO.md) and [decision log](planning/decision-log.md).
9. [plans/00-execution-master-plan.md](plans/00-execution-master-plan.md) — the user's execution plan (Phases A Setup → B Screens → C Logic → D Capture intelligence — spike-gated → E Polish → F Ship), corrected only on false dates and withdrawn claims, kept fully offline-first; see the appendix for every correction.
10. **Code** lives at `/home/user/RasOi` (sibling of this folder, 6 Dec 2026): Phase A scaffold — SDK 58 + RN 0.88 + expo-sqlite + MMKV, offline, honest data; development build required (Expo Go cannot run it). Phases B–F not started.

## Folder map

```text
green-shift-hacks/
├── README.md
├── docs/                       Hackathon context, rules, ideas and submission notes
│   ├── 00-index.md
│   ├── 01-hackathon-overview.md through 10-devpost-submission-template.md
│   └── design-thinking/
│       ├── 01-empathize.md     Intention–action gap, barriers, personas, empathy map
│       ├── 02-define.md        Problem statement, POVs, journeys, success criteria
│       ├── 03-ideate.md        Concept comparison, corrected competitive reality, recommendation
│       └── 03-final-concept.md The synthesized end-to-end concept (Phase 3 output; not authorization)
├── research/                   Source-linked desk research
│   ├── 00-synthesis.md
│   ├── task-01-existing-apps.md
│   ├── task-02-date-labels.md
│   ├── task-03-meal-planning.md
│   ├── task-04-nudges.md
│   ├── task-05-carbon-data.md
│   ├── task-06-student-genz.md
│   ├── task-07-food-rescue.md
│   └── task-08-gamification.md
├── notes/
│   ├── raw-research-2026-12-02.md   Preserved earlier hackathon research chat
│   ├── raw-empathize-2026-12-04.md  Summary of chat; not a verbatim transcript
│   ├── raw-master-plan-2026-12-06.md  User-supplied roadmap, verbatim — NOT adopted
│   └── mirage-test-2026-12-04/      Hands-on Mirage test evidence (internal)
├── planning/
│   ├── TODO.md
│   └── decision-log.md
└── plans/                    The execution plan (Phases A–F), NOT authorized
    ├── README.md             What this folder is; status banner
    └── 00-execution-master-plan.md  User's final plan + inline honesty corrections + day map + gate
```

## What the research currently supports

- Food waste is a meaningful topic to investigate, but **household prevention is already an occupied market**: NoWaste, PantryAI, Remy, India-oriented My Pantry and Coimbatore-listed PantryPal advertise overlapping features; Pantrio already advertises a use/freeze/share/cook workflow. The **AI cooking-companion workflow is also contested** — Rasoi Rani, FreshBoard, KitchenMate, Fridgy, RasanAi, Grocery AI and Samsung Food+ advertise photo capture, AI suggestions, recipe memory or shopping lists. Rescue and redistribution also have established participants, including in India.
- A second verification pass (4 Dec 2026) found more AI fridge-scanner products than first listed — GastroScan, Eatvora, FridgeSmart, FridgeVis, FridgeSnap AI, What The Fridge?! — **several advertising impact dashboards and household sharing, and Saveful launched in India in March 2026** (Centurion University partnership). No uniqueness claim is available; see [Task 1](research/task-01-existing-apps.md) and [Ideate](docs/design-thinking/03-ideate.md).
- A low-effort, locally appropriate way to help people use food already on hand is **only a working hypothesis**. The target audience, geography and any difference from existing tools must be tested, not assumed. [Define](docs/design-thinking/02-define.md) records the proposal, its assumptions and kill criteria; [Ideate](docs/design-thinking/03-ideate.md) compares concepts and proposes a (not yet accepted) convergence.
- Date labels and food safety require jurisdiction- and product-specific care. Food used is not automatically waste, money or emissions saved.
- Secondary research is complete; user interviews, hands-on competitor comparisons, a qualified safety review and impact validation are not.

## Phase gate

**Empathize:** accepted by the user on 4 December 2026.  
**Define:** accepted by the user on 4 December 2026 (“locked in”).  
**Ideate:** concept synthesized 4 December 2026 ([03-final-concept.md](docs/design-thinking/03-final-concept.md)); recommendation proposed, not chosen.  
**Prototype, code, build and submission:** not authorized. Do not start them without an explicit instruction. [Planning checklist](planning/TODO.md)  
**Execution plan:** stored under [plans/](plans/00-execution-master-plan.md); it authorizes nothing by itself.
