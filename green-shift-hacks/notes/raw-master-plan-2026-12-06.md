# MASTER PLAN — user-supplied 6 December 2026 (as received)

**Status: preserved historical material, not adopted.** This is the roadmap the user supplied on 6 Dec 2026. It contains claims that were withdrawn or disproven during this project (Phase 3 “LOCKED” with invented Mirage/Gemini stack, invented impact projections, misattributed RCT claims, wrong calendar dates). **Nothing in this file authorizes work.** The corrected roadmap was removed on the user's instruction (6 Dec 2026); the user's execution master plan now lives at [`../plans/00-execution-master-plan.md`](../plans/00-execution-master-plan.md).

---

> 🏗️ MASTER PLAN: RasOi — End-to-End Hackathon Roadmap  
> From idea to submission. Every phase. Every sub-phase. Nothing missing.
>
> ✅ PHASE 1: EMPATHIZE — LOCKED  
> 1.1 Hackathon rules & judging criteria analysis ✅ Done  
> 1.2 Food waste problem research (global + India + Tamil Nadu) ✅ Done  
> 1.3 Competitor landscape audit (25+ apps reviewed) ✅ Done  
> 1.4 Academic research review (RCTs, nudge studies, abandonment data) ✅ Done  
> 1.5 User behavior patterns (why people waste, why apps fail) ✅ Done  
> 1.6 Local context mapping (Madurai climate, Indian kitchen, shared flats) ✅ Done  
>
> ✅ PHASE 2: DEFINE — LOCKED  
> 2.1 Problem statement formulation ✅ Done  
> 2.2 3 POV personas (Ravi, Priya, Karthik) ✅ Done  
> 2.3 7 “How Might We” questions ✅ Done  
> 2.4 User journey map (BUY → STORE → FORGET → DISCOVER → DISCARD) ✅ Done  
> 2.5 Success metrics definition (kg, CO₂e, ₹, retention, time-to-value) ✅ Done  
> 2.6 5 student sub-segments identified ✅ Done  
>
> ✅ PHASE 3: IDEATE — LOCKED  
> 3.1 App concept & naming (RasOi = rasoi + Oi/AI) ✅ Done  
> 3.2 7 unique differentiators defined ✅ Done  
> 3.3 7 core feature pillars designed ✅ Done  
> 3.4 MVP priority tiers (P0 / P1 / P2) ✅ Done  
> 3.5 Core engagement loop (SEE → CHOOSE → ACT → LOG → REWARD) ✅ Done  
> 3.6 Recipe matching algorithm (urgency-weighted scoring) ✅ Done  
> 3.7 Impact calculation formulas (CO₂e, ₹, km equivalents) ✅ Done  
> 3.8 Shelf-life engine logic (tropical + seasonal multipliers) ✅ Done  
> 3.9 CO₂e factor table (Poore & Nemecek, 16 categories) ✅ Done  
> 3.10 Scaling impact projections (1 → 10,000 users) ✅ Done  
> 3.11 Nudge rules (do's and don'ts, evidence-backed) ✅ Done  
> 3.12 Competitive defense kill answers ✅ Done  
> 3.13 Risk register (8 risks with mitigations) ✅ Done  
> 3.14 7 non-negotiable design principles ✅ Done  
> 3.15 Data model (6 tables) ✅ Done  
> 3.16 Tech stack finalized (RN + Expo + Mirage + Gemini + SQLite) ✅ Done  
> 3.17 Devpost submission structure (10 sections drafted) ✅ Done  
> 3.18 Market fit & validation reasoning ✅ Done  
>
> PHASE 4: PROTOTYPE — NEXT  
> 4.1 Branding & Visual Identity — app icon, logo, color palette, typography, tone of voice  
> 4.2 Information Architecture — complete screen map, tab structure, navigation hierarchy  
> 4.3 Wireframes — Dashboard, Scan, Inventory, Recipe Detail, Impact Dashboard, Outcome Logger, Settings, Onboarding, Empty/Error States  
> 4.4 Component Hierarchy — React component tree, shared components, props flow  
> 4.5 Key User Flows — Flow 1: First Launch → Onboarding → First Scan → First Value. Flow 2: Expiry Alert → Cook/Freeze → Log Outcome. Flow 3: Weekly Summary → See Impact → Share. Flow 4: Manual Add fallback  
> 4.6 Data Flow Architecture — Camera → Mirage → Parser → SQLite → UI; Gemini call; notifications; impact calculation  
> 4.7 AI Pipeline Design — Mirage input/output format, prompt engineering, confidence thresholds, fallback UX, Gemini recipe prompt template  
> 4.8 Notification Design — exact copy, timing rules, priorities, tap targets  
> 4.9 Micro-Copy & UX Writing — every string in the app  
> 4.10 Accessibility & Edge Cases — font scaling, contrast, 0/100 items, no camera permission, offline, first vs returning user  
>
> PHASE 5: TEST — AFTER PROTOTYPE  
> 5.1 Cognitive Walkthrough — walk through as Ravi, Priya, Karthik  
> 5.2 Heuristic Evaluation — Nielsen's 10 heuristics, every screen  
> 5.3 Edge Case Stress Test — 0 items? 15 at once? no matching recipe? no CO₂ factor? no storage? app killed mid-scan?  
> 5.4 Food Safety Audit — conservative shelf-life values; no screen encourages eating expired food; disclaimers present  
> 5.5 Judging Criteria Alignment Check — single criterion “How clearly the project reduces waste, emissions, resource use, or environmental harm.” Walk every Devpost section  
> 5.6 Performance Budget — bundle size, cold start, scan-to-result, SQLite query targets  
> 5.7 Accessibility Checklist — WCAG AA contrast, 48dp touch targets, screen-reader labels, font scaling  
>
> PHASE 6: BUILD — AFTER TEST  
> 6.1 Project Scaffold — Expo init, TS config, folder structure, deps, navigation skeleton, Paper theme  
> 6.2 Database & Seed Data — SQLite schema (6 tables), 50 food items with shelf-life + CO₂e + ₹, 30 recipes, factor table  
> 6.3 Camera + Mirage Integration — VisionCamera, Cactus SDK, Mirage bundling, capture → inference → parse → display  
> 6.4 Scan Results → Inventory Flow — detected items + confidence, confirm/edit/remove, auto shelf-life, write to SQLite  
> 6.5 Inventory Screen — sorted by expiry, color-coded, swipe actions, manual add fallback  
> 6.6 Shelf-Life Engine — base lookup → storage adjustment → seasonal multiplier (summer ×0.7, monsoon ×0.75)  
> 6.7 Recipe Engine — urgency-weighted scoring, “Cook This Tonight” card, recipe detail, 30 preloaded recipes, Gemini optional fallback  
> 6.8 Impact Dashboard — cumulative ₹ saved, kg CO₂e avoided, kg food saved, “= X km not driven”, weekly trend, lifetime stats  
> 6.9 1-Tap Outcome Logging — ✅ Used / 🧊 Frozen / 📦 Still have / 🗑️ Tossed → outcomes table → impact  
> 6.10 Notifications — daily 8 AM expiry check, weekly Sunday summary, background fetch  
> 6.11 Onboarding — 3-screen (problem → solution → first scan CTA), skip, never shown again  
> 6.12 UI Polish & Animations — loading states, transitions, haptics, celebration, empty states  
> 6.13 Testing & Bug Fixes — physical device testing, edge cases, crash fixes, performance  
>
> PHASE 7: SHIP — FINAL  
> 7.1 Demo Video Script — hook (5s) → problem (10s) → solution demo (60s) → impact numbers (15s) → future vision (10s); ≤2 minutes  
> 7.2 Demo Video Recording — full flow on device: onboarding → scan → inventory → recipe → cook → log → impact  
> 7.3 Demo Video Editing — titles, captions, music, transitions, 1080p export  
> 7.4 Devpost Project Story — 10 sections: Inspiration, What it does, How we built it, Challenges, What we learned, Environmental Impact, What's next + screenshots  
> 7.5 GitHub Repository — clean repo, .env.example, README with setup, architecture diagram, license (MIT or Apache 2.0)  
> 7.6 README.md — overview, screenshots, tech stack, setup, architecture, data sources cited, limitations disclosed  
> 7.7 Screenshots & Visuals — 4–6 screenshots, architecture diagram, impact infographic, before/after graphic  
> 7.8 Devpost Submission Form — title, tagline, team members, built-with tags, links, submit before Dec 10, 5 PM EST  
> 7.9 Pre-Submit Checklist — video plays? repo public? team members added? Environmental Impact section compelling? all fields? submitted before deadline?  
>
> TIMELINE MAP (Dec 6 → Dec 10)  
> “Today is December 6 (Saturday). We have 5 days to submission.”  
> Day 1 Dec 6 (Sat) Phase 4 · Day 2 Dec 7 (Sun) Phase 5 + 6.1–6.2 · Day 3 Dec 8 (Mon) Build core · Day 4 Dec 9 (Tue) Build remaining · Day 5 Dec 10 (Wed) Ship + SUBMIT  

**User note at delivery:** “see you dont need to start working yet, understand and create a plans folder with all these information storing properly, also make the workspace proper arranged, because after few works, we will start working on the project”
