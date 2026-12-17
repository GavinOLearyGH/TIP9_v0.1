# TIP9 v0.3 — 2027 brand alignment

**Nine balls. One purpose.**

TIP9 — Swing & Skill — belongs to **TIPOS · Build the Player.** It is the Quick Practice companion to TIP7. The golfer selects the practice context that is available right now, TIP9 recommends a focused practice that is valid for that context, and the work happens in three blocks of three.

## v0.2 product test

- Context-first front door with five practice contexts:
  - **Range** — full flight, targets and turf.
  - **Hitting Bay** — net, simulator or launch monitor.
  - **Putting Green** — start line, speed and scoring.
  - **Short Game** — chip, pitch and bunker work.
  - **No Ball** — rehearsals, motion and feel.
- Practices can be eligible for more than one context instead of being assigned to a single location.
- No Ball uses **9 reps**, not 9 balls, and only recommends rehearsal-compatible Swing work.
- 26 programmed practice families:
  - 8 Swing practices.
  - 18 Skill practices.
- Recommendation-led experience with `Another practice` and Browse available for deliberate prototype testing.
- Ball-based TIP9s are exactly nine balls and require only three phone check-ins.
- Clear `WHAT TO DO` language states setup/action plus an explicit `SUCCESS` condition.
- Swing is adaptive between three-ball or three-rep blocks:
  - 0/3 → Reset and simplify.
  - 1/3 → Reinforce the same support.
  - 2–3/3 → Progress toward a more normal golf shot.
- Swing completion uses `Felt Good / Keep Working` rather than foregrounding an overall 0–9 score.
- Skill remains a scored execution challenge; 7/9 currently unlocks the next level.
- Three levels per practice: Find/Learn → Control → Perform.
- Reset prototype progress remains available for repeated testing.
- No badges, XP, daily streak, or forced schedule.

## Earlier product architecture hypothesis (superseded by the 2027 product positioning)

TIP7 = 7-minute body work (Stretch + Strength)

TIP9 = 9-ball practice / 9-rep No Ball work (Swing + Skill)

TIPPED = the single front door that contains both quick-hit products.

TIP OS = Smart Journal / Digital Coach. The lightweight coaching loop we are testing is: golfer tells TIP what happened → TIP remembers → TIP prescribes a specific TIP7 or TIP9 action. Larger multi-session Plans remain a deeper coaching layer rather than the required unit of every recommendation.

## Files

- `index.html` — mobile prototype and interaction logic.
- `tip9_data.js` — practice library, context eligibility, level progression, setup language and success conditions.

The current programming source is `TIP9_Programming_Master_v2_Context_Model.xlsx` from the design process.

## Phase 1 release record — 17 December 2026

- **Theme:** TIPOS / Development · TIP Design System 1.0.0. The shared CSS is copied verbatim from TIP7 (blob `5c534aa935cfa78fd908856d346747dc75643317`). The crest is the exact approved TIP7 outline in performance lime #D7F171, not a modified master crest or verification badge. App typography, cards, tabs, actions, review notice and 48px controls adopt TIP7 conventions.
- **Interface:** cohesive welcome and context selection; recommendation and practice library; eligible-context buttons and first-block preview at setup; three grouped progress indicators; prominent success criteria and check-ins; separate Swing and Skill completion treatments; confirmed early exits; focus-on-navigation and text-labelled state. The all-practice library no longer inherits an incompatible context from a previous selection. Swing completion shows completed blocks rather than individual success/miss marks; original score data is preserved.
- **Preserved:** unchanged `tip9_data.js` (26 practice families, 8 Swing / 18 Skill, 4 No Ball variants), five context pools, original block instructions, original adaptive response text, three-block recording, original 7/9 Skill progression, all levels, `tip9StateV2` storage key and schema. Existing prototype feedback options and confirmed reset remain. No new backend, dependencies or modifications to other products.
- **Verification:** 15 simulated DOM QA groups passed; 423 drill/context/level/outcome paths compared against the baseline for task definitions, adaptive feedback, completion totals, saved results and unlock parity. Existing saved state and reload, all contexts and filters, context switching, exit/reset confirmation and duplicate-completion guard checked. Shared CSS and crest exact match; JS syntax, unique element IDs and required references checked. Re-run from a clone using `node tests/phase1.cjs` (no package installation). This is source-level verification, not a browser/device or full accessibility audit.
- **Desktop Pages smoke test:** live cloud Chrome at 1363 × 936 CSS px displayed the new crest, home, recommendation, setup, three-block progress and completion. Skill test 3+2+2 = 7/9 unlocked Level 2; No Ball Swing recorded 0/3 then 1/3 (Reset/Reinforce responses), completed 9 reps and selected Felt Good. Fixed a selected-button hover contrast conflict seen in the test. Main active-practice targets measured 48px tall.
- **Preview limitations:** local Chromium executable was unavailable, and the cloud browser exposes no mobile viewport resizing. Actual mobile device layout, zoom, screen reader and field testing remain to be validated. The original programming has not received teaching-professional approval. Media, review provenance, drill-specific progression/measurement rules, context-specific content suitability, the definition of nine attempts for Up & Down, and broader TIPOS integration remain deferred. No production or professional approval implied.
- **Rollback:** original baseline commit `ec9b97eba4ba6d5ed307a05ecc3bf0de2e251708`. Revert the Phase 1 commit if necessary; no persistence migration.
