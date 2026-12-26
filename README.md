# TIP9 v0.4.1 — Daily Touch Integration · Design System 1.1.0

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


## V1.1 release — 17 December 2026

- **Product Preview**: TIP9 — Swing & Skill, TIPOS Development. Design System **1.1.0**.
- Reference: TIP7 commit `e4867caa547a927e6fc972c89438ffb65907eb04`; TIPCoach live V1.1 header. Shared CSS, shell CSS and disclosure JS are copied byte-for-byte into `design-v1.1/`, locally maintained. Product-specific styles and shell glue are separate.
- Normal header matches the 64/36/20/12/16/8/48/560/24 contract; the original outline path and lime accent are unchanged. Master original crest is used for browser identity. Product-specific social preview uses original crest; no new PWA or shared runtime dependencies.
- During play, transition and completion/reflection, the discovery header is hidden and the existing end/ready/score/feedback/local home actions remain available. Normal header and local home return on finishing or cancelling.
- Practice engine inline script and `tip9_data.js` are byte-for-byte unchanged from baseline `4f7b7f1dc1349422699c286c292386601aae4eef`. Existing `tip9StateV2` state (completion, level, best, last, feedback and recent recommendations) is preserved; no storage migration. Existing unfinished session behavior is unchanged (not persisted across reload).
- Run source tests with `node tests/phase1.cjs`; run browser checks with Playwright 1.51.1 (`npm install --no-save --no-package-lock playwright@1.51.1 && npx playwright install chromium && node tests/browser.mjs`). The validation workflow runs on the candidate branch before updating Pages.
- Test and compliance record: [V1.1 checklist](docs/V1.1-compliance.md). Professional review of instructions remains pending. This is a Pages review, not a production release.

## Phase 2A — The Practice Experience

- Start a TIP9 directly from the home screen, choose a setting, accept a suggested practice or choose a focus.
- Practice Library and My Practice are available from home. My Practice summarizes existing recorded results, unlock levels and reflection (not a reconstructed session history).
- Your next nine offers a repeat or another compatible practice. Repeating opens setup and uses the existing earned level rather than resetting it; no practice starts implicitly.
- The last real completed practice is recorded separately under `tip9PracticeExperienceV1`. Existing `tip9StateV2` is unchanged, including existing progress and recommendations. No historical last practice is inferred; the repeat shortcut appears after an actual completion. A confirmed progress reset removes both keys.
- All 26 practice families, instructional text, three-block logic, progression and TIPCoach deep links remain unchanged. Professional content review remains pending.
- Verification: `node tests/phase1.cjs`, `node tests/phase2a.mjs`, `node tests/browser.mjs`, `node tests/coach-handoff.mjs`, `node tests/phase5-universal-menu.mjs`. Playwright browser checks run in the dedicated Phase 2A validation workflow, including eight viewport sizes and saved-data fixtures. Pages verification checks exact deployed bytes.

## Phase 2A.1 — The First-Time Golfer Experience

- Fresh golfers see the nine-ball structure and a plain-language product introduction; after an actual completion, the home screen prioritizes Your Last Nine. No new onboarding gate.
- Practice setting labels are clearer. A setting-specific suggestion and the other eligible practice choices (grouped Swing/Skill) appear on the same screen. Select any choice to open preparation, or ask for another suggestion; existing recommendation and full filterable-library functionality retained.
- Preparation presents the existing purpose, equipment, context, earned level, first-block task and success criteria. A three-block overview and pacing/recording explanation are derived from the existing rules and context; no new drill instructions or professional claims. Begin practice remains explicit. The original context selector and Coach note/return actions are preserved. Direct-choice back restores the same suggestion and original setting even after exploring a different compatible setting.
- Completion says Finish practice, not Finish for today. No change to practice availability or rules.
- Original inline engine, existing 26 families and instructions, recommendation behavior, progression, `tip9StateV2`, `tip9PracticeExperienceV1`, TIPCoach, TIPCore 0.1.4 focus and local product menu unchanged. No additional storage keys; browsing/preparation cannot award a completion. Current recommendation-history and seen metadata behavior retained.
- The Phase 2A.1 workflow verifies eight viewports, all five setting pools, direct and suggested practice entry, preparation and context switching, no unintended completion or progress mutations, returning users, 200% text, WebKit and Chromium focus and the earlier regression suites. Pages verification compares deployed assets. Physical-device and professional-content sign-off remain pending.


## v0.4.1 — Daily Touch Integration

- TIPTraining — Build the Player. The standalone practice experience is unchanged.
- Daily Touch Contract 1.1.0 and generated Registry 2.0.0 are independently vendored from TIPCore 0.6.0 at `90742ca6af1aefd2ae278f22c191b10de22aaaf1`; all previous component pins remain unchanged. TIPClubhouse V0.5.2 reader deployment precedes this producer.
- One genuine three-block session, successfully saved and read back, qualifies in any of the five contexts, including zero success and no-ball rehearsals. Only trusted Begin and score actions qualify; no launch, incomplete session, feelings, historical records or reloads qualify.
- The opaque identity is held only during the session; completion time is captured after the existing saved state validates. Optional asynchronous IndexedDB bookkeeping never delays or blocks the existing practice flow. No data migration, backfill, UI changes, external requests, accounts or cross-context sync.
- Tests: `tests/daily-touch-pin.mjs`, `tests/daily-touch-browser.mjs` and existing regression suites. Browser tests use isolated synthetic records and the pinned TIPClubhouse checkout, including independent storage partitions. Physical mobile and installed Home Screen verification remain owner testing, not implied by automated WebKit.
