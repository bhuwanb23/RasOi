# Raw Research — Preserved Chat (Dec 2, 2026)

> This file preserves the original research chat verbatim, as provided by the user.
> It is the source material for all docs in `../docs/`. Do not edit — use `docs/` for cleaned-up versions.

---

## Green Shift Hacks (Devpost) — researched overview (as of **Wed, Dec 2, 2026**)

**What it is:** *Green Shift Hacks* is a **public, online student hackathon** focused on building **practical sustainability tech**—tools that make sustainable choices “easier, clearer, and more scalable.”     
**Deadline to submit:** **Thu, Dec 10, 2026 @ 5:00pm EST** (about **8 days** from today).     
**Prize:** **1 grand prize = $125 cash**.     
**Judging focus:** explicitly emphasizes **Environmental Impact** (clarity of waste/emissions/resource-use reduction).     
  
---  
  
## 1) Key facts (from the official Devpost listing)  
  
| Item | What the page says |  
|---|---|  
| Format | **Online**, **Public**  |  
| Theme / prompt | Build practical tech for sustainability; ideas include **waste reduction, conserving energy/water, lower-impact choices, repair/reuse, understanding climate info, healthier local systems**  |  
| Prize pool | **$125** total, as **cash**  |  
| Participation count | Devpost currently shows **~333 participants** (this number changes over time).  |  
| Organizer shown on page | “HackathonForEveryone” (as displayed on the hackathon page)  |  
| Judge(s) shown | “GreenShift / GreenShiftTeam”  |  
  
---  
  
## 2) Timeline / schedule (important dates & time zones)  
  
Devpost lists the schedule (timezone shown inline on the schedule page):     
  
- **Submissions open:** **Oct 18, 2026 @ 8:00pm EDT**     
- **Submissions due:** **Dec 10, 2026 @ 5:00pm EST**     
- **Winners announced:** **Dec 16, 2026 @ 5:00pm EST**     
- The schedule table shows a “Judging” row but **does not list specific judging begin/end timestamps** on the schedule page.     
  
---  
  
## 3) Eligibility + team rules (who can enter)  
  
From the hackathon page + rules page:     
  
- Must be **above the legal age of majority** in your country of residence.     
- **Students only** (the listing does not define “student,” so assume you should be able to truthfully represent enrollment status if asked).     
- **Companies / professional organizations are excluded** from participation.     
- **Teams up to 4 members**.     
- “All countries/territories, excluding standard exceptions.”     
  
### What “standard exceptions” means on Devpost  
Devpost explains that “standard exceptions” are restrictions driven by legal constraints (including U.S. OFAC considerations). Their Help Center lists excluded regions/countries such as **Brazil, Quebec, Cuba, Iran, North Korea, Crimea, Russia**, plus others designated by OFAC.     
  
---  
  
## 4) What you’re required to build + what you must submit  
  
### Build requirements (what the project should be)  
The listing asks for:     
- An **original technology project** with a **clear sustainability goal** and a **working prototype**.     
- It can focus on areas like **energy, waste, water, food, transportation, materials, ecosystems, or climate resilience**.     
  
### Submission requirements (what your Devpost entry must include)  
You need a **complete Devpost project page** that includes:     
- Project story / description    
- **All team members listed**    
- **Demo video or walkthrough**    
- **Source code OR clear build instructions**    
  
And you’re expected to explain: problem, intended users, approach, expected environmental benefit, tools used, and limitations—using only data/examples you have permission to share.     
  
### Originality / pre-existing work  
Rules state:     
- Projects must be **original work created during the event period**.    
- You **may use pre-existing open-source tools and datasets** if you **clearly credit** them.  
  
---  
  
## 5) Judging criteria (what “winning” is optimized for)  
  
The hackathon page lists **one** judging criterion category:     
  
- **Environmental Impact** — “How clearly the project reduces waste, emissions, resource use, or environmental harm.”     
  
### Practical implication  
Because the criterion is explicitly about *clarity* of reduction, your best strategy is to **make impact legible**:  
- Define a **baseline** (what happens today)  
- Define the **intervention** (what changes with your tool)  
- Quantify **delta** (even if approximate) with transparent assumptions  
- Communicate it in plain language  
  
A good “communication layer” is to convert abstract CO₂e savings into understandable equivalents. The **EPA Greenhouse Gas Equivalencies Calculator** is designed for exactly this kind of translation (with the important caveat that it’s for communication, not formal inventories).     
  
If your project touches electricity savings, using regionally appropriate grid factors is often more credible than a single national number; EPA materials commonly point people to **eGRID**-based factors for more accurate estimates.     
  
---  
  
## 6) Project gallery visibility (why you might not see other submissions yet)  
  
If you go looking for submitted projects and don’t see them, Devpost explains that hackathon projects typically appear in the **Project Gallery** only when the manager **turns on the gallery** (often after the deadline) and after projects are **reviewed/moderated**.     
  
So “low visible competition” during the submission window can simply mean the gallery isn’t enabled yet—not that nobody is building.     
  
---  
  
## 7) Organizer / legitimacy notes (what I can and can’t verify)  
  
**What’s verifiable from the official hackathon pages:** the rules, schedule, prize, and submission requirements are clearly stated on the Devpost hackathon + rules + dates pages.     
  
**What I could not verify in this research pass:** Devpost profile pages for the judge/organizer (e.g., “GreenShiftTeam” and “HackathonForEveryone”) were **not accessible via my web tool**, so I can’t independently confirm identity, track record, or prior payouts from those profiles. ([]())    
  
**Common-sense safety practice:** third‑party hackathon directories sometimes explicitly advise verifying details on the official organizer page before sharing sensitive personal data or paying fees (even when they list an event as “free”).     
  
Also, Devpost itself states that joining hackathons as a participant is free on their platform (in general).     
  
**Practical takeaway:** treat it like a normal Devpost hackathon, but keep your privacy hygiene:  
- Don’t pay “registration” fees that aren’t part of Devpost norms (Devpost says joining is free).     
- Don’t share sensitive IDs/docs unless the request is clearly legitimate and necessary.  
- Keep your work product (code + demo) in your own repos/accounts and just link it in Devpost.  
  
---  
  
## 8) A “high-scoring” submission template (optimized for Environmental Impact)  
  
Since the rubric is impact-centric, a strong entry is basically an *impact argument + proof it works*:  
  
**Devpost write-up structure**  
1) **Problem (specific):** “Apartment residents can’t tell which appliances are driving peak-time electricity use…”    
2) **User + decision moment:** “At the moment of choosing X, they lack Y.”    
3) **Solution (what you built):** show the workflow in 3–5 steps    
4) **Prototype proof:** short demo video + screenshots    
5) **Impact model (simple math):**    
   - baseline behavior    
   - adoption assumption    
   - reduction per action    
   - total reduction estimate    
6) **Limitations:** what you’re not claiming    
7) **Next steps:** what you’d build if you had more time  
  
To communicate impact cleanly, you can express results in CO₂e and optionally translate via EPA-style equivalencies for readability (again: communication, not formal inventory).     
  
---  
  
## 9) Concrete project ideas that naturally “score” on Environmental Impact  
  
These are framed to make impact measurable/defensible (which is the judging criterion):     
  
1) **Repair-vs-replace decision assistant** (electronics/clothing): estimate avoided embodied emissions + landfill waste    
2) **Smart “waste audit” app**: photo → categorize waste → show alternative actions + potential diversion rate    
3) **Water leak micro-monitor**: simple sensor + dashboard or anomaly detection using household meter data    
4) **Low-impact grocery swapper**: barcode scan → suggest lower-impact alternatives + track weekly delta    
5) **Community tool library matcher**: reduce new purchases by connecting borrowers/lenders; impact = avoided production    
6) **HVAC setpoint coach**: personalized nudges + savings estimate (kWh + CO₂e)    
7) **Composting logistics optimizer**: route + pickup scheduling for neighborhood compost (fuel + landfill methane reduction model)    
8) **Transit-first trip planner**: compare time/cost/emissions and push “lowest-impact viable route”    
9) **Food waste expiry planner**: meal planning around expiry dates + “use-it-up” recipes; impact = avoided food waste    
10) **Climate-risk explainer for a local system**: translate public hazard data into a decision tool (heat, flooding, wildfire smoke) with actionable steps  
  
---  
  
## 10) Submission checklist (quick “don’t get disqualified” list)  
  
Based on the Devpost listing + rules:     
  
- [ ] Team is **≤ 4** and everyone is added on the Devpost project page     
- [ ] Project is **built during the event period**; any reused open source/data is **credited**     
- [ ] Devpost page is “complete”: story + demo video/walkthrough + code/build instructions     
- [ ] Impact is stated clearly (waste/emissions/resource reduction)     
- [ ] Submit before **Dec 10, 2026 @ 5:00pm EST**     
  
---   
  
If your goal is to *maximize your odds of winning*, the single highest-leverage move (given this rubric) is to build something modest but real—and then spend time making the **impact math transparent and believable**, with assumptions you clearly label.
