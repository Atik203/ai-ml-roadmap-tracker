# Deep Audit — 2026-12-14 (7 parallel tracks) + Fixes Applied

> A later seven-track audit wave on 2026-12-15 produced further fixes and new product features.
> See [`full-audit-2026-12-15.md`](./full-audit-2026-12-15.md) for those findings, fixes and the
> honest remaining items.

Method: seven read-only sub-agents (UI/UX, content integrity, roadmap pedagogy,
resources/books, code/security/architecture, lab notebooks, AI-native/DSA/IELTS/career),
then primary-agent verification of every load-bearing claim against the live DB,
live URLs, and source files before fixing. All fixes below are committed with this
document.

## Ratings from the audits

| Track | Rating | Headline |
|---|---|---|
| UI/UX & accessibility | ~6.5/10 | No overflow anywhere; mobile fixes landed. Drawer keyboard unsafe, toggles unnamed for SRs, AA contrast leftovers, touch targets shrink ≥640px, reduced-motion ignored. Prior "Lighthouse 100/100/100" claim was wrong for home (96 a11y, measured). |
| Content integrity | Months 7–9/10, 0 P0 | 1,059/1,059 schema-valid, IDs/days/prerequisites/labPaths resolve, DSA 159 + IELTS 160 exact. Defects were provenance staleness + labelling. |
| Roadmap pedagogy | 6.5/10 curriculum; ~4/10 vs literal "true mid-level" claim | Best: M3 transformers (8/10). Stats taught 6 weeks after eval claims depend on it; capstone spine narrative not dependency chain; slot-filling time estimates in peak weeks; classical ML/SQL/data-eng below employer bar. Honest ceiling (per source PDF p.iii): semi-mid interview-ready, mid software (from prior experience), senior-depth knowledge pockets. |
| Resources/books | 7/10, 0 dead links | 190 unique URLs all live or browser-verified bot-protected; all 32 labPaths fetch 200 unauthenticated. One wrong-document fix (IELTS), YouTube timestamps unwired, stub presentation. |
| Code/security/architecture | Architecture 6/10; security AMBER-RED on stated guarantees, GREEN on confidentiality | RLS owner isolation correct, no secret leakage, no XSS sink. But: sync inserts rejected by live DB (verified 0 rows), owner allowlist unenforced anywhere, pull-only merge, per-component sync hooks, unpaginated select, export omits notes. |
| Lab notebooks | M3/M4/M6 8/10; M1 4/10 | Locally from week folder: 32/32 runnable. Colab-from-GitHub (primary mode): 10/32 hard-fail at cell 1 on sibling imports. M1 W02–W04 stubs; W19 LoRA real path broken; torch paths never executed by author. |
| AI-native/DSA/IELTS/career | Protocol impl. 4/10, DSA 6/10, IELTS 4/10, career 5/10 | Known ungated + counted as Done; reflections post-hoc and blank-able; IELTS no target band/no examiner loop (Writing/Speaking plateau ≈ +0–0.5 band); M8 DSA mocks recycled W29–30 bit problems only. "2–3× faster" not supported as implemented. |

## Verified-before-fix highlights (primary agent)

- Live DB (`information_schema` + row counts): `task_progress.id`/`updated_at` NOT NULL
  with no defaults; **0 rows** in `task_progress` and `user_settings` — sync had never
  succeeded. (Callback-created `app_users` row existed.)
- IELTS assessment-criteria PDF: candidate URL with the `ielts-downloadable-assets`
  prefix returns HTTP 206 (verified); the URL in the corpus was the band-descriptors PDF.
- Upsert payloads, callback, toggles, reflection code read directly (confirming the
  sub-agents' line-level claims).

## Fixes applied (this commit)

**Database / sync / security**
- Migration `20261214120200_db_defaults_updated_at.sql` (applied to production):
  `id`/`updated_at` defaults on all five cuid tables, `set_updated_at()` trigger,
  length CHECKs on `task_progress.note`/`task_id`.
- `lib/progress.ts`: deterministic `id` (`userId:taskId`) + `updated_at` on every upsert;
  paginated pull (`.range()` loop); last-write-wins merge via local edit timestamps
  (`roadmap-progress-meta-v1`); local-only/newer rows pushed on login; invalid statuses
  normalised; `countByStatus` no longer folds Known into Done (`countCompleted` = done+known,
  previously double-counted).
- `lib/settings.ts`: same `id`/`updated_at` fix; new `ieltsTarget` setting synced in `schedule`.
- Auth callback: server-side owner allowlist (`OWNER_GITHUB_LOGINS`, default `Atik203`) —
  non-allowlisted GitHub logins are signed out and refused; strict `next` validation.
- Export includes reflection notes, safe-parses storage, reports failures.
- `.gitignore`: `*.pdf`, `*.pem`, `*.key` (public repo). `@prisma/client` → devDependencies.
  Next `headers()`: X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS.
  Prisma schema defaults aligned to DB (`dbgenerated("gen_random_uuid()::text")`, `@default(now())`),
  `prisma validate` passes.

**Protocol (AI-native)**
- Known is evidence-gated: dialog requires ≥10-char evidence (stored in the note);
  rings/sidebar/week labels report Done and Known separately.
- Reflection captured on **In Progress** (attempt before AI), required (attempt+verified,
  per-type prompts) to save on Done/Known; the "(blank if AI-first)" loophole removed.
- Every non-rest task tagged `aiMode: attempt-first | full-send-verify`, rendered as a chip.

**Content (all 32 weeks, script-verified)**
- 39 stale `TODO_VERIFY_FROM_BOOK_TOC` assumptions scrubbed (32 week files + 8 checklists;
  Fluent Python exception kept explicit). Buffer 150→135 in 21 weeks; deload budgets get a
  `gate: 90` key. `optional: true` added to the 4 title-only optional DSA tasks.
  10 checkpoint-empty tasks given prompts. Duplicate Evals Ch.11 (W27) labelled re-read.
- IELTS: 16 "Assessment criteria" refs → verified distinct PDF; Write & Improve added to all
  32 Writing-T2 tasks; band-sheet template (`labs/ielts-band-sheet.md`) linked from Week 1;
  Settings gains an IELTS target-band field.
- DSA: all 9 Month-8 mocks rewritten as timed mixed-pattern mocks (2 problems from
  Months 1–7 patterns, restate→complexity→code→follow-up, honest logging).
- Pedagogy mitigations: W3 lite-stats checkpoint (paired-bootstrap CI before M4 claims),
  W13 evidence rule, capstone-repo rule appended to each month's first lab, W21 reframed as
  re-analysis of W3/W15 artifacts, W6 labelled the PyTorch twin of W4 (no re-derivation).
- Orphan `content/books-additions-month-*.json` deleted (fully merged; re-running the merge
  would have dropped `category`). `content-audit.md` errata appended.
- Re-validation after edits: 1,059 tasks, sub-step sums = planned minutes 1,059/1,059,
  `plannedTaskTotal` matches in 32/32 weeks, `aiMode` present on all non-rest tasks.

**Resources / media**
- YouTube: segment labels reformatted to unambiguous `h:mm:ss–h:mm:ss`; task cards render a
  click-to-play embedded preview (thumbnail facade → youtube-nocookie player at `startSec`),
  with a "Watch on YouTube" link; non-video pills append the source domain; hrefs https-only.
- Manning `www.` canonicalised; vLLM URL trailing-slash canonical; 3 LeetCode labels expanded
  to canonical titles; sklearn docs link filled on the Week-1 split task (URL already in corpus).
- Colab tooltip no longer says "private repo".

**UI/UX**
- Contrast: books headings/author lines → neutral-600; in-progress counts → amber-700;
  primary-button hover darkens (emerald-800); sub-step numerals → neutral-600; auth-error button fixed.
- Touch: `sm:min-h-0` traps replaced with `lg:` variants (44px through tablet); lab links ≥32px
  desktop with visible focus rings; resource pills 44px; prev/next + project links get hit areas/focus.
- Drawer: focus moves in on open, Tab trapped, Escape closes + returns focus, body scroll-lock,
  `aria-expanded`/`aria-controls`/`aria-haspopup`, non-focusable scrim, closes only on internal links.
- Status toggles named per task for screen readers (`aria-label` with task title); focus ring inset.
- Skip link to `#main-content` (id added on all pages); `role="status"` on save confirmations;
  reduced-motion media query (CSS) complements the existing JS guard; sticky day-pill offset fixed
  (69px header); sidebar bottom fade affordance; WeekRing shows known separately.
- Metadata: title template, OpenGraph/Twitter, `themeColor` viewport; custom `not-found.tsx`
  and `loading.tsx`; "Buy Month 9" now renders "After Month 8".

**Labs**
- Colab bootstrap cell (clone + cd, no-op locally) inserted into the 10 helper-import
  notebooks + README notes — Colab-from-GitHub first-run success should now match local.
- Week 01: housing-download fallback (synthetic stand-in), SQL-totals == pandas assert,
  loop-vs-vectorised timing on comparable shapes, bootstrap CI computed on the TEST split.
- Week 02: runnable sklearn done-when metrics cell. Week 03: real fit/threshold-cost/
  calibration (Brier/ECE before-after) cells replacing comment stubs.
- Week 04: forward/backward scaffolds with shapes, runnable MNIST-10k loader (fetch_openml
  with load_digits fallback), and a self-checking finite-difference gradient harness cell.
- Week 19: LoRA real-run path fixed (`datasets.Dataset.from_list` + `DataCollatorForSeq2Seq`).
- Week 14: relevance = source doc only (Recall@5 ceiling 1.0, explained in-notebook).
  Week 15: tenant indexes built once, not per query. Week 06: ACTIVATIONS ordering note.
  Week 08: executable `!pip install mlflow` comment + real dataset CSV written for DVC.
- Per-week lab-time estimates added to all 32 lab READMEs; `labs/README.md` dependency doc.
- All 32 notebooks re-validated: valid JSON, every code cell parses as Python.

## Remaining / not done in this pass (honest list)

1. ~~Singleton progress store / shared-browser bleed / sync visibility~~ — **resolved
   2026-12-15:** shared sync singleton in `lib/progress.ts` (one in-flight pull per user,
   shared session user id, failed-write retry queue flushed on next sync, sync-status events
   rendered in the sidebar footer: Syncing… / Progress saved / Sync failed—will retry);
   sign-out clears device-local progress+settings; sync discards stored progress stamped to a
   different account (owner guard). Hooks still broadcast via localStorage events by design.
2. ~~Supabase dashboard sign-up toggle~~ — **superseded by owner decision 2026-12-15:** the
   roadmap is now open to any GitHub user (public followers track their own progress; RLS
   isolates rows per user). The callback allowlist was replaced with an opt-in
   `OWNER_ONLY_LOGIN` env lock (unset = open). No dashboard change needed or wanted.
3. ~~Fluent Python pages pending~~ — **resolved 2026-12-14:** the 2nd-edition PDF was
   added to `Books/Ref` and indexed (Ch.1: printed pp.3–20 = PDF pp.33–50, offset 30
   (9/9 folio samples), 11 sections, ISBN 9781492056355 from the copyright page).
   All 78 bookRefs are now page-filled.
4. ~~GPT-attention lecture timestamps~~ — **resolved 2026-12-15:** real chapter list retrieved
   (yt-dlp); assigned slice pinned to **0:42:13–1:24:25** (2533s 'version 1: averaging' →
   5065s end of 'multi-headed self-attention'), wired into the embed (`startSec`/`endSec`),
   label, and task details. StatQuest videos are assigned whole (full-video links with titles).
5. ~~Torch execution unverified~~ — **resolved 2026-12-14:** torch 2.15.0+cpu installed and
   15 notebooks executed top-to-bottom (W01–W12 incl. all Month-2 torch notebooks and Month-3
   torch branches, plus re-runs of edited W14/W15/W19) and W19's real LoRA training cell
   executed on CPU (SmolLM2-135M subset): all pass. One real bug found and fixed
   (W03 calibration used the removed sklearn `cv="prefit"` API → `FrozenEstimator` with legacy
   fallback; threshold/calibration now use the best-on-validation model). Combined with the
   pre-audit executions of Months 4–8, all 32 notebooks have now been run end-to-end at least
   once. W19's real LoRA path additionally smoke-run 2026-12-15 on CPU (SmolLM2-135M, 16 pairs,
   1 epoch): found and fixed a missing-`pad_token` crash; training completes. Full GPU runs
   remain the learner's opt-in.
6. **Curriculum v2** — text-level rewiring completed 2026-12-15: capstone-artifact rule on
   every Month 2+ lab (140 tasks), GBDT-tuning + feature-engineering depth (W3), SQL
   window/CTE depth (W2), decompression rules (W25/W28), scored viva inside W16/W20/W24 gates,
   IELTS peak-week flex (W3/W19/W25/W31), Tier-2 briefs chained to their labs (M3→W12 KV-cache,
   M7→W29 harness), IELTS scores wired into the UI (Settings tracker + `ielts_scores` sync).
   Completed 2026-12-15 (Wave 2): within-month physical day-moves applied in M7 (W25 Maximum Subarray D1→D4, Hand of Straights D5→D6 flex; W28 rollback D3→D4 + Plus One D4→D2 — 4 ID regenerations with prerequisite/focus refs updated, budgets unchanged); cross-month moves rejected per spec (cost > benefit, decompress rules instead). SRS review queue shipped device-local and DB-synced to `dsa_attempts`.
7. **Books library external links** — 15/40 titles now link (corpus-verified publisher/
   O'Reilly/Manning URLs + HTTP-verified free-edition/official pages). The remaining 25
   intentionally carry no URL rather than guessed links; "Buy Month 9" presentation is fixed.
8. Known gating — evidence-gated by design (2026-12-15 decision): Known requires recorded
   evidence and is counted separately from Done; on a public self-paced roadmap a hard
   per-topic diagnostic lock would be wrong tooling — the Week-1 diagnostic tasks are the
   proving set learners point evidence at.

---

## Wave-2 close-out (2026-12-15)

Applied month-by-month from five parallel spec agents (M1–M2, M3–M4, M5–M6, M7–M8, global),
validated centrally after each month (sub-step sums, day totals ≤310m, prerequisites/focus
resolution, labPaths, NeetCode-150 exact set):

- **Tasks:** 1,059 → **1,066** (+7 same-day splits: Theory 1-1b, TF-IDF baseline, char-LM run,
  diagram/write-up, judge-validation lab, hybrid-compare, chunking write-up). Four M7 tasks
  **moved days with regenerated IDs** (progress keys for those four tasks restart — the only
  ID changes in the wave). W16 +15m (judge validation) and W17/W18 +15m each (MCP boundary,
  memory tiers) funded from deload flex; all other weeks minute-neutral.
- **Notebooks:** Colab bootstrap `labs/labs/` path bug fixed (all 10); W08 DVC cell reordered;
  W09 BPE raised to 256 merges on train only; W14 labelled queries 30→50; W15/W21/W22/W23
  markdown+schema+guarded-cell additions; W16 judge-validation helpers; W17 capstone-retriever
  registration + MCP-shaped boundary; W18 memory tiers + quarantine filter; W19 group-split
  leakage fix, encode boundary assert, val eval, adapter saving. Re-executed clean after edits:
  W01–W12, W14–W19 (real LoRA subset: train + eval + adapter save), W21–W23. Full-data
  (3-epoch, all-pairs) LoRA on this CPU was stopped at step 21/345 (~130 s/step, ETA ~12h) —
  full training remains the learner's GPU/Colab opt-in, as the notebook itself designs.
- **Global:** DSA reviews sync to `dsa_attempts` (`problem_slug := taskId`, tombstones,
  LWW pull-merge, login push, retry queue); settings LWW + login push; export/import cover
  reviews + IELTS scores; Known clears a DSA review; roadmap open to any GitHub user
  (optional `OWNER_ONLY_LOGIN` lock). Book links now 15/40 HTTP-verified; the remaining 25
  would require guessed URLs (ebook-ISBN/slug derivation is demonstrably unreliable here).
- **Counts in this file's tables are the 2026-12-14 snapshot**; current corpus is 1,066 tasks
  (DSA 159 tasks / 150 unique problems = exact NeetCode 150 set, IELTS 160, 40 books).
