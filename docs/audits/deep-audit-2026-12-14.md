# Deep Audit — 2026-12-14 (7 parallel tracks) + Fixes Applied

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

1. **Singleton progress store** — per-component `useTaskProgress()` hooks still mount many
   sync instances; merge/dedup logic is fixed, but a context/`useSyncExternalStore` store is
   the structural cleanup. Same for per-user storage keys + clear-on-sign-out (shared-browser
   bleed) and a visible sync-status/retry queue.
2. **Supabase dashboard**: disable public sign-up / Auth Hook so the allowlist also holds at
   the provider layer (callback enforcement landed; provider toggle is a dashboard step).
3. ~~Fluent Python pages pending~~ — **resolved 2026-12-14:** the 2nd-edition PDF was
   added to `Books/Ref` and indexed (Ch.1: printed pp.3–20 = PDF pp.33–50, offset 30
   (9/9 folio samples), 11 sections, ISBN 9781492056355 from the copyright page).
   All 78 bookRefs are now page-filled.
4. **GPT-attention lecture timestamps** still author-to-pin (chapter-marker note added).
5. ~~Torch execution unverified~~ — **resolved 2026-12-14:** torch 2.15.0+cpu installed and
   15 notebooks executed top-to-bottom (W01–W12 incl. all Month-2 torch notebooks and Month-3
   torch branches, plus re-runs of edited W14/W15/W19): all pass. One real bug found and fixed
   (W03 calibration used the removed sklearn `cv="prefit"` API → `FrozenEstimator` with legacy
   fallback; threshold/calibration now use the best-on-validation model). Combined with the
   pre-audit executions of Months 4–8, all 32 notebooks have now been run end-to-end at least
   once. (W19's real LoRA training path remains guarded/opt-in by design — no GPU/model run.)
6. **Curriculum v2 restructures** (not text appends): fully moving lite-stats teaching into
   W3/pre-W13, rewiring every month's lab onto the frozen capstone corpus, splitting W25/W28
   peak weeks, adding GBDT/feature-engineering + SQL-depth blocks, distributing scored mocks
   from M4, flexing IELTS in peak weeks, and wiring `IeltsScore`/`nextReview` (SRS) into the UI.
   The `aiMode` tags + appends in this pass are the mitigation layer, not the restructure.
7. **Books library external links** — partially resolved 2026-12-14: 12/40 titles now link
   (7 corpus-verified publisher/O'Reilly/Manning URLs + 5 free-edition URLs, each HTTP-verified
   before adding). The remaining 28 intentionally carry no URL rather than guessed links;
   "Buy Month 9" presentation is fixed.
8. Known-evidence is a recorded phrase, not a diagnostic pass-gate per topic; a Week-1
   diagnostic that unlocks Known per-pattern remains future work.
