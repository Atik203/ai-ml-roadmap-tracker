# Seven-track audit & fix wave — 2026-12-15

Seven independent, role-based audits (visual design, accessibility/WCAG, content integrity,
resources/links, frontend code/performance, UX/product, labs/notebooks) were run against
commit `3826488` and the live deployment, then every finding was verified against the code
or data before changes were made. This document records what was found, what was fixed in
the 2026-12-15 wave, and what remains intentionally open.

**Verdict after fixes:** the tracker is now a coherent daily-use product; remaining items are
content/lab traceability and future features, not blockers.

## Pre-fix scores (auditor snapshots)

| Track | Score | Headline |
|---|---:|---|
| Visual design | 6.0/10 | Strong editorial skin; mobile drawer P0 and text-wall week pages. |
| Accessibility | 6.0/10 | Good foundations; mobile drawer, Known modal focus, forced-colors, IELTS validation. |
| Content integrity | 7.5/10 | Structurally sound; stale budget arithmetic, W31 STAR conflict, W06 gradient math. |
| Resources/links | 8.5/10 | 0 dead learner-facing URLs; one wrong book target; honest raw-file labelling. |
| Code/performance | 4.5/10 | Sync/import not data-safe, IELTS sync column bug, heavy client baseline. |
| UX/product | 5.5/10 | Excellent curriculum, incomplete tracker: Done bypass, DSA dead end, no search/catch-up. |
| Labs | 8.0/10 | 32/32 notebooks valid and smoke-running; some JSON↔notebook coverage gaps. |

## P0/P1 fixes applied

- **Mobile navigation drawer scroll** — panel is now a bounded flex column with an
  `overscroll-contain` scroll area; weeks 9–32, account controls and footer are reachable.
- **AI-native protocol** — Done is now gated: a dialog collects the AI-off attempt and the
  verification; both are required before the status is stored (the same rule the copy
  promised). Project checklist rows still toggle directly.
- **Known semantics** — Known opens an evidence dialog every time (editable evidence),
  merges notes instead of overwriting them, hides the attempt/verification reflection, and
  clears a scheduled DSA review.
- **Progress math** — progress counts **required work only** (rest days and optional flex
  tasks excluded → 1,016 tasks); Done + Known are “complete”, with Known reported separately.
  Rings, bars, week/month cards, sidebar totals, Today and share stats all use the same rule.
- **Sync/offline** — one mutation per action; a persistent outbox replaces in-memory failed
  writes; queues are coalesced by task, dropped when a newer edit landed, retried on
  `online`/focus/interval; sign-out clears queues and all per-account stores; account
  owner guards cover progress, reviews and settings.
- **Import/export** — versioned backup now includes activity/focus logs, weekly reviews,
  book/project trackers and quiz results; import validates and stamps LWW metadata, emits
  all store events, requests a sync, and reports counts restored. Export covers the same set.
- **Date safety** — local-calendar helpers replace `toISOString()` day slicing and DST-prone
  elapsed-day math in Today, DSA reviews, pace, heatmap, quiz and weekly review.
- **DSA spaced repetition** — due cards now grade recall (Again/Hard/Good/Easy with a
  1→3→7→14→30→60→90-day ladder), update `dsa_attempts.next_review`, show intervals and
  reps, and are no longer a dead “Open” link. Initial Done still schedules +14 days.
- **IELTS** — fixed a schema mismatch by no longer sending a non-existent `updated_at`
  column; inline band validation (3–9, 0.5 steps), target chip, band trend chart vs target,
  overall-band calculator, Writing Task 2 timer/word count, confirm-before-delete, and
  local-only scores are pushed on login. Imported/cleared scores refresh the UI.
- **Auth/account UX** — sign-out confirms what is erased; Settings has an Account & sync
  card with signed-in/local-only, pending/failed/offline states; mobile gets a persistent
  `role=status` live region; OAuth callback no longer trusts arbitrary forwarded hosts.
- **Accessibility** — shared modal with focus trap/restore and scroll lock; roving-tabindex
  status group; forced-colors focus outlines; YouTube focus moves into the player; IELTS
  errors are announced; placeholders/focus/touch targets raised; 404/error pages added.
- **SEO/platform** — sitemap, robots, manifest, root + per-week Open Graph/Twitter images,
  canonical week URLs (leading-zero redirect), per-route descriptions, PWA icons/offline
  shell/service worker, `/search-index` route (static).
- **Performance/quality** — lint is clean, `typecheck`/CI added, dead settings wired into
  real UI (weekly-hours target → pace projection; IELTS target → chart/scores), print CSS
  no longer hides the week header, content-visibility on day sections, and compact/hide-done
  week views.

## New capabilities shipped

Search (`⌘/Ctrl K` palette + `/#book-…`, `#task-…` anchors), real Today task list with
inline status, current-week spotlight, jump-to-today, activity heatmap + streaks, pace
projection, focus logging, catch-up planner, share card (PNG + summary), weekly review
journal, timed checkpoint quiz, book chapter trackers with shelf filters, project milestone
checklists + artifact links, IELTS trend/calculator/writing drill, richer day cards
(completion ring, planned-time-by-type bar, next task, widened Today card), JSON/Markdown/.ics
exports, PWA install/offline, dark theme, compact/hide-completed week views, a month-chapter
curriculum map with a 4-up week grid and current month/week spotlight, and sonner toasts
(success/error/loading) for exports, saves and local-course actions.

## Content/resource corrections

- W31 standardised on **four STAR stories** (BE-01..BE-05) across JSON, checklist, README,
  report and notebook; W31/W32 mock assumptions now list the actual cross-paired problems.
- W06 gradient worked example corrected under `L = (wx − y)²` (dL/dw = 2, w → 1.8 at lr 0.1).
- W16 judge-validation moved after its prerequisites; week budget map totals fixed for
  W1/16/17/18; stale reconciliation day totals corrected for W2/5/8/16/17/18/20/23/24/28.
- Book targets: System Design Interview → ByteByteGo course page; SWE at Google → book
  landing; Manning URL canonicalised; Reasoning Model buy month aligned to its W12 use;
  Fluent Python W1 assumption refreshed.
- scikit-learn split resource corrected; JSON-schema docs URL added; micrograd/GPT segment
  labels made honest; `.ipynb` link relabelled “Raw .ipynb”; playlist-only YouTube URLs now
  render an external fallback instead of disappearing; YouTube parser supports embed/shorts/live.
- Labs quick fixes: W14 30→50 queries, W16 README backticks/judge row, labs README opt-in
  dependency list, month README “data README where present”, removed `__pycache__`.
- README/ARCHITECTURE/audit links and counts updated; deleted `books-additions` references
  and stale “pages null” claims cleaned from checklists/book indexes.

## YouTube coverage

A month-by-month verification pass (8 parallel agents) found the curriculum had only a
small set of embedded videos (Karpathy micrograd + GPT segments and a handful of others).
Every proposed addition was required to pass watch/oEmbed verification and to match a
specific task; **33 verified video resources (32 unique videos) were added across all eight
months**, and existing segments were retained/corrected rather than duplicated. Every URL
returned HTTP 200 and a matching oEmbed title/channel; timestamp ranges were checked against
the page duration, and proposed clip boundaries came from official chapters/descriptions.

## Optional local IELTS course

The owner's private **IELTS Advantage VIP 2.0** download (`X:\IELTS Advantage`, 1,978 files,
~110 GB) is integrated as an **off-by-default, owner-only** layer: a searchable local index
generator (`scripts/build_local_ielts_index.py`), VLC playlists, folder/index `.url` shortcuts,
a Settings card, and an owner-only “IELTS Advantage · local” chip on IELTS task cards. A
downloadable loopback bridge launcher makes module/lesson/index links open in a browser (the
hosted page cannot open `file://` itself). The
repo contains no course media/inventory; other users see only the optional card and can
enable it for their own copy. The generated index lives inside the local course folder and
links all 1,208 media files + 770 documents; `.ts` playback is documented via VLC/playlist
because browsers do not natively play MPEG-TS.

## Remaining / intentionally open

- **Labs traceability gaps (P2):** W17’s JSON requires an MCP `tools/list`/`tools/call`
  demonstration (helpers exist, notebook demo absent); W18 re-plan stub/linear baseline;
  W19 retrieval arm + manifest/reload; W22 fairness slice. These are curriculum/lab edits,
  not app bugs; documented so they are not mistaken for completed coverage.
- **Notebook outputs:** all 32 notebooks are valid and smoke-run; stored outputs are
  intentionally stripped. W30/W32 scan an in-tree clone and have no Colab bootstrap cell.
- **Full-data LoRA:** not feasible on this CPU (~12 h, killed); the notebook’s GPU/Colab
  opt-in path is the intended route and the subset path is verified.
- **25 book titles intentionally unlinked** (no verifiable publisher URL from repo evidence);
  do not guess URLs.
- **Email/push reminders** are not implemented (no mail provider configured); `.ics` export
  gives calendar reminders instead.
- **Local IELTS course integrity:** all 1,978 files are indexed and all file paths resolve;
  a full codec-level sweep of 1,208 media files was not performed in this pass (the course
  stays local; `.ts` playback uses VLC playlists).
- **Adaptive re-planning engine**, a full note/journal workspace, automated sync tests and a
  rich CI test suite remain future work. The new CI runs typecheck, lint and build.
- Week pages are still long; Compact/Hide-completed and content-visibility mitigate, but a
  one-day “focus cockpit” remains a possible redesign.
