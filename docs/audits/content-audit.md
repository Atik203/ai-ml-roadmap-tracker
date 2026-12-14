# Content audit — FINAL (report-only)

**Repo:** `E:\ROADMAP\ai-ml-roadmap-tracker` · **Scope:** all 32 week files
(`content/month-*/week-*.json`), `content/books.json`, `labs/**` labPaths and
notebook helpers, `content/month-*/coverage-checklist.md`,
`docs/books/*-index.md`, spot-checks vs `E:\ROADMAP\AI_ML_Roadmap.pdf` (91 pp.).
**Method:** Python scripts run from
`C:\Users\atiku\AppData\Local\Temp\opencode\` (`audit_content.py` →
`audit_summary.txt` (526 lines) + `audit_results.json`; `audit_followup.py`,
`audit_followup3.py` for PDF/helper verification). No repo content/code was
edited; this file is the only repo write.

**Headline numbers (script-verified):** 32/32 week files parse; **1,059 tasks**;
**1,059 distinct task IDs, 0 duplicates**; subStep sums match `plannedMinutes`
for **1,059/1,059** tasks; all prerequisites and interviewFocus taskIds resolve
in-week; DSA = 20/month in Months 1–7 and Month 8 = 10 new + 9 mock;
IELTS = 20/month × 8; gate task present in all 8 deload weeks with D6–D7
rest-only; **65 week/type minute deviations >5%** vs the prescribed budget
constants (60 vs the files' own `weekBudgetMinutes`); bookRefs = 78, of which
71 both-filled, 6 PDF-only (explained), 1 unfilled (Fluent Python, expected);
labPaths = 158 tasks / 32 distinct paths, **1 distinct path missing**
(Week 4, 4 tasks); coverage checklists 8/8, books indexes 6/6; PDF spot-checks
**20/20 content-matched** (14 verbatim-exact, 6 lab paraphrases).

**P0: none found.** **P1: 2 issues** (Week-4 labPath; `weekBudgetMinutes`
lines systematically ≠ planned task minutes). **P2: 6 issues** (optional-task
accounting, string chapters, Fluent Python TODO, `prerequisites` type drift,
10 checkpoint-empty anomalies, CI-template script filenames).

---

## 1. Schema (check 1)

Template = `content/month-01/week-01.json` (19 top-level keys; 15 task keys).

| Check | Result |
|---|---|
| Top-level keys vs template | **32/32 identical**, 0 missing/extra |
| `weekBudgetMinutes` keys vs template | **32/32 identical** (10 keys) |
| Task required fields (15) | Present in 1,059/1,059; extra key `optional` on 6 tasks only (P2-1) |
| Field types (id/week/day/order/type/title/details/plannedMinutes/subSteps/resources/doneWhen/checkpoint/prerequisites/labPath) | 0 violations |
| `subSteps` sum == `plannedMinutes` | **1,059/1,059 match** (0 mismatches) |
| Unique IDs globally | **1,059 distinct / 1,059, 0 duplicates** |
| `prerequisites` resolve (same week) | **0 unresolved**, 0 self-prerequisites |
| `interviewFocus.taskIds` resolve (same week) | **0 unresolved** across 158 focus items (Week 1: 3; Weeks 2–32: 5 each) |
| `day` values | All 1–7 (D1 206, D2 221, D3 188, D4 183, D5 149, D6 80, D7 32) |
| `type` allowed set | 11 observed, all allowed: reading 75, theory 163, math 32, lab 158, software 96, core-cs 96, dsa 159, ielts 160, review 72, gate 8, rest 40 (= 1,059). All 11 have styles in `components/TaskCard.tsx` `TYPE_STYLES` |
| `order` per day | Contiguous 1..n in every week/day group, 0 violations |
| `resources[]` shape (kind/label/url/startSec/endSec) | 0 type/key violations |
| `week`/`month` fields vs filename (month = ceil(week/4)) | 32/32 match |
| `bookRef` keys | Single variant (6 keys) on all 78 refs; `chapter` is `int` on 70, `str` on 8 (P2-2) |

`checkpoint: []` occurs on 241 tasks, but this is the Week-01 template pattern
(core-cs 96/96 empty, software 95/96, rest 40/40; the one non-empty software
checkpoint is Week 1's own `m1-w1-d5-software-readme-first-test-calendar`).
Anomalies vs that pattern are P2-5.

## 2. Counts (check 2)

Tasks/week range 32–37 (32 in all 8 gate weeks; max 37 in Week 3). Per month:

| Month | Tasks | Reading | Theory | Math | Lab | Software | Core-CS | DSA | IELTS | Review | Gate | Rest |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 136 | 12 | 23 | 4 | 18 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 2 | 132 | 9 | 20 | 4 | 20 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 3 | 132 | 9 | 20 | 4 | 20 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 4 | 131 | 8 | 20 | 4 | 20 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 5 | 133 | 10 | 20 | 4 | 20 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 6 | 131 | 8 | 20 | 4 | 20 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 7 | 132 | 9 | 20 | 4 | 20 | 12 | 12 | 20 | 20 | 9 | 1 | 5 |
| 8 | 132 | 10 | 20 | 4 | 20 | 12 | 12 | **19** | 20 | 9 | 1 | 5 |
| **Total** | **1,059** | 75 | 163 | 32 | 158 | 96 | 96 | 159 | 160 | 72 | 8 | 40 |

(Month 1 theory 23 and lab 18 are the Month-1 layout: Weeks 2–4 carry
6 theory + 1 math, Week 2/4 carry 4 labs.)

- **DSA new problems:** Months 1–7 = **20 type-dsa tasks/month** (19 required +
  1 gate-day `(optional)` in Weeks 4/8/12/16/20/24/28). **Month 8 = 10 new**
  (Week 29: Multiply Strings, Detect Squares, Single Number, Number of 1 Bits,
  Counting Bits; Week 30: Reverse Bits, Missing Number, Sum of Two Integers,
  Reverse Integer, Power of Two) **+ 9 mock type-dsa** (Week 31: 5, Week 32: 4;
  every mock title contains "mock" and "no new problem", 9/9) **+ 3 review
  re-solves** (Weeks 29/30/31 Day 6 `*-review-dsa-resolve`; Week 32 is deload,
  so none). No mock-titled DSA exists outside Weeks 31–32.
- **IELTS:** **20/month × 8 = 160** — exact everywhere.
- **Gate task:** exactly 1 `type: gate` task (90 min, Day 5) in each of Weeks
  4, 8, 12, 16, 20, 24, 28, 32; 0 elsewhere. IDs `m*-w*-d5-gate-month*-review`.
- **Deload pattern:** all 8 weeks verified — Day 5 = gate 90 + IELTS speaking
  30 (+ optional DSA 45 in Weeks 4–28; Week 32 Day 5 has no DSA), Day 6 and
  Day 7 are rest-only (single `rest` task, 0 min, each day). Non-deload weeks
  likewise have rest-only Day 7 (24/24).

## 3. Minutes (check 3)

Prescribed constants (prompt/PDF normal week): read 150, lab 300, dsa 225,
ielts 210, software 90, core 90, review 120 (sum 1,185; buffer untasked;
theory+math and gate are unbudgeted types). PDF-verified: Week 13/21/29 budget
lines read "read 2.5 · lab 5 · DSA 3.75 · IELTS 3.5 · software 1.5 · core 1.5 ·
review 2 · buffer 2.25" (= 150/300/225/210/90/90/120/135). Month-1 PDF budgets
differ and the files match them (W1 read 2.25h=135, buffer 150; W3 23h read
120/lab 330/buffer 195; W4 23h read 135/lab 330/buffer 180) — the 5
prompt-constant deviations in Weeks 1/3/4 reading/lab are **correct vs PDF**,
not defects.

Per month (actual planned minutes; % vs 4× prescribed line where ≠ 0):

| Month | Total | Reading (600) | Lab (1200) | DSA (900) | IELTS (840) | Software (360) | Core (360) | Review (480) | Theory+Math | Gate |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5,305 | 535 (−10.8%) | 1,260 (+5.0%) | 900 | 900 (+7.1%) | 360 | 360 | 360 (−25%) | 540 | 90 |
| 2 | 5,050 | 415 (−30.8%) | 1,200 | 900 | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |
| 3 | 5,210 | 575 (−4.2%) | 1,200 | 900 | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |
| 4 | 5,070 | 435 (−27.5%) | 1,200 | 900 | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |
| 5 | 5,135 | 500 (−16.7%) | 1,200 | 900 | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |
| 6 | 4,925 | 290 (−51.7%) | 1,200 | 900 | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |
| 7 | 5,040 | 405 (−32.5%) | 1,200 | 900 | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |
| 8 | 5,070 | 480 (−20.0%) | 1,200 | 855 (−5.0%) | 885 (+5.4%) | 360 | 360 | 360 (−25%) | 480 | 90 |

Grand total of all task minutes = **40,805**; sum of `plannedTaskTotal` =
**40,735** (difference = the 3 optional-reading weeks, P2-1). Theory+Math
actual equals the file's `theoryMathPlanned` in 32/32 weeks (120 normally;
140 in Weeks 2–4; Month 1 gets 540 vs 480 elsewhere). Software and Core-CS
match their lines in 32/32 weeks; Lab and DSA match in 30/32 weeks (exceptions
below).

**Deviations >5% vs prescribed constants — 65 rows** (expected in header;
full per-week list is the evidence for P1-2):

- **reading** (exp 150) — 29 weeks: W01 135 (−10.0%), W03 115 (−23.3%),
  W04 135 (−10.0%), W05 120 (−20.0%), W06 135 (−10.0%), W07 105 (−30.0%),
  W08 55 (−63.3%), W11 135 (−10.0%), W12 135 (−10.0%), W13 120 (−20.0%),
  W14 105 (−30.0%), W15 105 (−30.0%), W16 105 (−30.0%), W17 105 (−30.0%),
  W18 90 (−40.0%), W19 170 (+13.3%), W20 135 (−10.0%), W21 75 (−50.0%),
  W22 75 (−50.0%), W23 65 (−56.7%), W24 75 (−50.0%), W25 165 (+10.0%),
  W26 90 (−40.0%), W27 75 (−50.0%), W28 75 (−50.0%), W29 75 (−50.0%),
  W30 90 (−40.0%), W31 180 (+20.0%), W32 135 (−10.0%).
- **ielts** (exp 210) — 25 weeks at 225 (+7.1%): W01–W07, W09–W11, W13–W15,
  W17–W19, W21–W23, W25–W27, W29–W31 (all non-deload weeks plus Week 4).
  The other 7 deload weeks are exactly 210.
- **lab** (exp 300) — W03 330 (+10.0%), W04 330 (+10.0%) — both match the
  PDF/file Month-1 23h budgets.
- **review** (exp 120) — W04, W08, W12, W16, W20, W24, W28, W32 actual 0
  (−100%; realised as the 90-min `gate` task instead).
- **dsa** (exp 225) — W32 180 (−20.0%; 4 mock tasks, no gate-day 5th problem).

Vs the files' **own** `weekBudgetMinutes` there are **60 deviations >5%** —
identical to the above minus the 5 Month-1 rows that match their file/PDF
budgets (W01 reading, W03 reading, W03 lab, W04 reading, W04 lab). Per-week
actual total equals `plannedTaskTotal` in 29/32 weeks; mismatches are exactly
W05 (+30), W09 (+20), W19 (+20) — the optional readings (P2-1). Per-week
totals are tabulated in Appendix A.

## 4. bookRefs (check 4)

78 non-null refs; `content/books.json` has **16 books**; every book is
referenced at least once. "Both" = `pagePrinted` and `pagePdf` both filled.

| bookSlug | Refs | Both | Printed-only | PDF-only | Neither |
|---|---|---|---|---|---|
| geron | 11 | 11 | 0 | 0 | 0 |
| beck | 1 | 1 | 0 | 0 | 0 |
| nield | 3 | 3 | 0 | 0 | 0 |
| bruce | 5 | 5 | 0 | 0 | 0 |
| raschka | 9 | 9 | 0 | 0 | 0 |
| ai-engineering | 14 | 14 | 0 | 0 | 0 |
| evals-ai-engineers | 9 | 9 | 0 | 0 | 0 |
| hands-on-llms | 2 | 2 | 0 | 0 | 0 |
| illustrated-guide-agents | 5 | 0 | 0 | 5 | 0 |
| building-ml-apps | 4 | 4 | 0 | 0 | 0 |
| ddia | 2 | 2 | 0 | 0 | 0 |
| release-it | 5 | 5 | 0 | 0 | 0 |
| fundamentals-software-architecture | 2 | 2 | 0 | 0 | 0 |
| ml-system-design-interview | 3 | 3 | 0 | 0 | 0 |
| system-design-interview | 1 | 0 | 0 | 1 | 0 |
| building-reasoning-model | 1 | 1 | 0 | 0 | 0 |
| fluent-python-2e-ramalho (**not in books.json**) | 1 | 0 | 0 | 0 | 1 |
| **Total** | **78** | **71** | **0** | **6** | **1** |

Every ref with a missing printed **or** PDF page (7 refs):

| Week | Task | Slug / chapter | pagePrinted | pagePdf | Disposition |
|---|---|---|---|---|---|
| 1 | m1-w1-d4-read-fluent-python-ch1 | fluent-python-2e-ramalho / 1 | null | null | **Only truly unfilled ref** (note `TODO_VERIFY_FROM_BOOK_TOC`); slug absent from the 16-book `books.json` — expected per brief, P2-3 |
| 17 | m5-w17-d1-read-illustrated-ch5 | illustrated-guide-agents / 5 | null | pp. 239–296 | PDF-only by design: note says PDF has no printed folios; `books.json` printed ranges are null for every chapter of this book |
| 18 | m5-w18-d1-read-illustrated-ch4 | illustrated-guide-agents / 4 | null | pp. 187–238 | same |
| 18 | m5-w18-d2-read-illustrated-ch6 | illustrated-guide-agents / 6 | null | pp. 297–346 | same |
| 20 | m5-w20-d2-read-illustrated-ch7 | illustrated-guide-agents / 7 | null | pp. 347–380 | same |
| 31 | m8-w31-d2-read-sdi-ch1-3 | system-design-interview / "1-3" | null | pp. 5–50 | PDF-only by design (no printed folios; books.json printed ranges null) |
| 31 | m8-w31-d3-read-agents-ch8 | illustrated-guide-agents / 8 | null | pp. 381–425 | same as above |

**No unfilled ref exists outside Fluent Python except these 6 explained
PDF-only refs** — the brief's expectation holds once "printed null because the
PDF has no folios" is distinguished from "TODO".

Slug validity: 77/78 refs use a valid `books.json` slug; the sole invalid slug
is the Fluent Python ref. Chapter existence: all 70 integer chapters exist in
`books.json`; the 6 range chapters (`1-2` ×2, `3-4` ×2, `1-3` ×2) have all
component chapters present and their page spans exactly cover first-chapter
start → last-chapter end; the 2 appendix chapters (`raschka` "A" pp. 251–288/
273–310, "E" pp. 322–336/344–358) exist verbatim in `books.json`. Extra check:
for all 133 page fields on integer-chapter refs, the first page number lies
inside the `books.json` chapter range (0 violations). The 8 string chapters
are a type deviation only (P2-2).

## 5. labPaths and notebook helpers (check 5)

158 lab tasks carry a non-null `labPath`; 32 distinct paths (one notebook per
week); every `type: lab` task has a path and no non-lab task does.

- **31/32 distinct paths exist.** Missing: `labs/month-01/week-04/04-numpy-mlp.ipynb`
  referenced by 4 Week-4 tasks (`m1-w4-d1-lab-step1-forward-ce-backward`,
  `m1-w4-d2-lab-step2-gradient-check`, `m1-w4-d3-lab-step3-train-mnist-plot`,
  `m1-w4-d4-lab-step4-pytorch-reproduction-report`). The actual file is
  `labs/month-01/week-04/01-numpy-mlp.ipynb`. This is P1-1 (TaskCard renders
  GitHub/Colab/download links straight from `labPath`).
- **Notebook helpers:** 12 `.py` files under `labs/**`; 9 are imported by their
  same-directory notebook (`gradient_check`, `agent_tools`, `orch_state`,
  `app_stub`, `queue_worker`, `observability`, `canary_sim`, `load_harness`,
  `question_bank` — all resolve same-dir, 9/9) and 3 are referenced explicitly
  (`make_orders.py` W01 notebook; `tests/test_training.py` W08 notebook;
  `tests/test_contracts.py` W16 notebook). Every helper is referenced; 0 orphan
  helpers. Regex hits `matplotlib.py` in 3 notebooks are false positives from
  `matplotlib.pyplot` imports. Two further hits are intentional CI-template
  commands, not shipped helpers (P2-6): `gate.py` (W16 notebook cell 8, YAML
  marked "TODO exercise … not executed here"; the real gate function is in the
  following code cell) and `eval_run.py` (W27 notebook cell 13, "markdown
  skeleton, not run here"; real logic is `observability.eval_gate`). The W08
  notebook's prose path `week-08/tests/test_training.py` is shorthand; the
  commands it gives use correct repo-root paths and the file exists.

## 6. Coverage checklists and books indexes (check 6)

All present and non-trivial:

| File | Exists | Bytes | Lines |
|---|---|---|---|
| content/month-01/coverage-checklist.md | yes | 28,247 | 279 |
| content/month-02/coverage-checklist.md | yes | 29,652 | 301 |
| content/month-03/coverage-checklist.md | yes | 33,884 | 326 |
| content/month-04/coverage-checklist.md | yes | 37,730 | 367 |
| content/month-05/coverage-checklist.md | yes | 39,904 | 393 |
| content/month-06/coverage-checklist.md | yes | 38,889 | 378 |
| content/month-07/coverage-checklist.md | yes | 41,900 | 408 |
| content/month-08/coverage-checklist.md | yes | 36,523 | 305 |
| docs/books/month-04-index.md | yes | 12,290 | 121 |
| docs/books/month-05-index.md | yes | 11,960 | 111 |
| docs/books/month-06-index.md | yes | 10,444 | 102 |
| docs/books/month-07-index.md | yes | 12,590 | 153 |
| docs/books/month-08-index.md | yes | 20,746 | 212 |
| docs/books/first-five-index.md | yes | 6,087 | 93 |

## 7. PDF spot-checks (check 7) — Weeks 1, 13, 21, 29 × 5 items

Method: PDF text extracted with PyMuPDF; week spreads located by `WEEK NN`
headers (W1 pp. 11–12, W13 pp. 41–42, W21 pp. 61–62, W29 pp. 81–82). Theory and
lab items were checked on the week spread; DSA names and IELTS tasks live on
the month practice sheet / IELTS ladder pages (M1 pp. 19–20, M4 pp. 49–50,
M6 pp. 69–70, M8 pp. 89–90) — searching only the week spread falsely reports
them missing, so the practice pages are the correct source. Selection per week:
theory-1, lab-1, lab-last, dsa-1, ielts-1. Verdict "exact" = phrase verbatim
(normalised) in the cited PDF location; "match (paraphrase)" = all content
words present in the cited PDF step, wording differs slightly.

| Week | Item (task id) | PDF evidence | Verdict |
|---|---|---|---|
| 1 | theory `m1-w1-d1-theory-1-1-python-numpy-pandas` "Python, NumPy, pandas" | p. 11 theory list "1.1 Python NumPy pandas" | exact |
| 1 | lab-1 `m1-w1-d1-lab-step1-load-clean-inspect` | p. 12 step 1 "Generate the orders CSV (…); inspect both datasets" | match (paraphrase) |
| 1 | lab-last `m1-w1-d5-lab-step5-capstone-brief-report` | p. 12 step 5 "Capstone brief lists scope and three skill gaps; reports/week01.md…" | match (paraphrase) |
| 1 | dsa-1 `m1-w1-d1-dsa-contains-duplicate` | p. 19 practice sheet "Contains Duplicate" | exact |
| 1 | ielts-1 `m1-w1-d1-ielts-writing-t1` "diagnostic bar chart" | p. 20 ladder, Week 01 Writing T1 row | exact |
| 13 | theory `m4-w13-d1-theory-1-1-model-selection` | p. 41 "Model selection" | exact |
| 13 | lab-1 `m4-w13-d1-lab-step1-eval-set` | p. 42 step 1 verbatim | exact |
| 13 | lab-last `m4-w13-d5-lab-step5-failure-taxonomy-writeup` | p. 42 step 5 "Log and classify every failure into a short taxonomy" (JSON adds "; lab write-up") | match (suffix added) |
| 13 | dsa-1 `m4-w13-d1-dsa-design-add-and-search-words-data-structure` | p. 49 practice sheet, verbatim | exact |
| 13 | ielts-1 `m4-w13-d1-ielts-writing-t1` "map" | p. 50 ladder, Week 13 Writing T1 = "map" | exact |
| 21 | theory `m6-w21-d1-theory-1.1-confusion-matrix` | p. 61 "1.1 Confusion matrix" | exact |
| 21 | lab-1 `m6-w21-d1-lab-step1-confusion-thresholds` | p. 62 step 1 verbatim | exact |
| 21 | lab-last `m6-w21-d5-lab-step5-threshold-cost-writeup` | p. 62 step 5 "Pick the threshold from the cost matrix and report expected cost" (JSON adds "; lab write-up") | match (suffix added) |
| 21 | dsa-1 `m6-w21-d1-dsa-house-robber-ii` | p. 69 practice sheet "House Robber II" | exact |
| 21 | ielts-1 `m6-w21-d1-ielts-writing-t1` "mixed charts" | p. 70 ladder, Week 21 Writing T1 = "mixed charts" | exact |
| 29 | theory `m8-w29-d1-theory-1.1-load-testing` | p. 81 "1.1 Load testing" | exact |
| 29 | lab-1 `m8-w29-d1-lab-step1-load-test-knee` | p. 82 step 1 "Load test to the knee and record throughput and p95" (JSON: "and"→"–") | match (paraphrase) |
| 29 | lab-last `m8-w29-d5-lab-step5-registry-decision` | p. 82 step 5 "Promote or roll back a registry version with evidence" (JSON adds "– report and write-up") | match (paraphrase) |
| 29 | dsa-1 `m8-w29-d1-dsa-multiply-strings` | p. 89 practice sheet "Multiply Strings" | exact |
| 29 | ielts-1 `m8-w29-d1-ielts-writing-t1` "bar chart" | p. 90 ladder, Week 29 Writing T1 = "bar chart" | exact |

**Result: 20/20 sampled items content-match the PDF** (14 verbatim-exact;
6 lab-title paraphrases, all with 100% significant-word coverage on the week
spread — no content defects).

---

## Prioritised issue list

### P0 — none

No parse failures, no duplicate IDs, no unresolved references, no missing
week files; the app renders all 11 task types. Nothing blocks loading content.

### P1

| # | Issue | Evidence | Suggested fix | Files |
|---|---|---|---|---|
| P1-1 | Week-4 `labPath` filename does not exist (404 notebook links) | 4 tasks point to `labs/month-01/week-04/04-numpy-mlp.ipynb`; actual file is `01-numpy-mlp.ipynb` (31/32 distinct paths exist; this is the only missing one). `components/TaskCard.tsx` builds GitHub/Colab/download links directly from `labPath`, so all 4 links 404 | Change the 4 `labPath` values to `labs/month-01/week-04/01-numpy-mlp.ipynb` | `content/month-01/week-04.json` (tasks `m1-w4-d1-lab-step1-forward-ce-backward`, `m1-w4-d2-lab-step2-gradient-check`, `m1-w4-d3-lab-step3-train-mnist-plot`, `m1-w4-d4-lab-step4-pytorch-reproduction-report`) |
| P1-2 | `weekBudgetMinutes` lines systematically contradict planned task minutes | Vs the files' own budget lines, 60 week/type deviations >5%: (a) **reading** under the 150 line in 26 weeks, −63.3% (W08: 55) to +20.0% (W31: 180), Month 6 total 290 vs 600 (−51.7%); (b) **review** line 120 vs actual 0 in all 8 deload weeks (realised as 90-min gate task); (c) **ielts** 225 vs 210 line (+7.1%) in 25 weeks (slot-fill); (d) W32 dsa 180 vs 225 (−20%). Weeks' `budgetReconciliation` texts explain the deltas (PDF reading rows sum below the line; gate replaces review; IELTS slot-fill), but the structured budget fields were never updated, so any UI/summary reading `weekBudgetMinutes` misstates the week | Either task the flex time (extra reading/review minutes to meet the lines) or correct the structured fields to the planned reality: `read` = PDF-row sum per week, deload weeks `review` 0 with an explicit gate line (90) or gate counted in review, `ielts` 225 in slot-fill weeks; keep the reconciliation text. (W01/W03/W04 reading/lab lines already match their PDF budgets — leave those.) | Reading: `content/month-02/week-05.json`, `week-06`, `week-07`, `week-08`, `content/month-03/week-11.json`, `week-12`, `content/month-04/week-13.json`–`week-16`, `content/month-05/week-17.json`–`week-20`, `content/month-06/week-21.json`–`week-24`, `content/month-07/week-25.json`–`week-28`, `content/month-08/week-29.json`–`week-32`; review/gate: weeks 4, 8, 12, 16, 20, 24, 28, 32 files; ielts: the 25 weeks listed in §3 |

### P2

| # | Issue | Evidence | Suggested fix | Files |
|---|---|---|---|---|
| P2-1 | `optional` semantics inconsistent; `plannedTaskTotal` excludes optional readings but includes optional DSA | `optional: true` on only 6/10 optional tasks (readings W05/W09/W19, DSA W16/W20/W24); the other 4 optional DSA (W04 Sliding Window Maximum, W08 Add Two Numbers, W12 Implement Trie, W28 Pow(x, n)) say "(optional)" in the title only. `plannedTaskTotal` = actual total minus optional minutes in W05 (1,260 vs 1,290), W09 (1,305 vs 1,325), W19 (1,320 vs 1,340), but **includes** the 45-min optional DSA in W16/W20/W24. `lib/content.ts` `Task` type has no `optional` field and the UI ignores it | Pick one rule (include or exclude), add `optional: true` to the 4 title-only DSA tasks, recompute `plannedTaskTotal` uniformly, and add `optional?: boolean` to the `Task` type if the UI should treat them differently | `content/month-01/week-04.json`, `content/month-02/week-05.json`, `week-08`, `content/month-03/week-09.json`, `week-12`, `content/month-04/week-16.json`, `content/month-05/week-19.json`, `week-20`, `content/month-06/week-24.json`, `content/month-07/week-28.json`; `lib/content.ts` |
| P2-2 | 8 `bookRef.chapter` values are strings, template/`lib` type say `number` | `chapter: "A"` (W05 Raschka App. A), `"E"` (W19 Raschka App. E theory), `"1-2"` (W13 ai-engineering, W26 ddia), `"3-4"` (W15/W16 ai-engineering), `"1-3"` (W31 ml-sdi, W31 sdi). All verified real: components exist in `books.json`, Raschka appendices A/E are genuine `books.json` chapter ids, page spans exact (see §4). Runtime renders fine (`TaskCard.tsx` prints `Ch. {ref.chapter}`), but `BookRef.chapter: number` (`lib/content.ts` :14) is wrong and any numeric chapter lookup would fail on these 8 | Widen `BookRef.chapter` to `number \| string` (mirroring `books.json`, whose Raschka chapter numbers already mix ints and "A"–"E"), or split range refs into one ref per chapter | `content/month-02/week-05.json`, `content/month-04/week-13.json`, `week-15`, `week-16`, `content/month-05/week-19.json`, `content/month-07/week-26.json`, `content/month-08/week-31.json`; `lib/content.ts` |
| P2-3 | Fluent Python ref is the sole unfilled ref **and** its slug is not in `books.json` (expected/known) | W01 `m1-w1-d4-read-fluent-python-ch1`: slug `fluent-python-2e-ramalho` ∉ 16-book `books.json`, `pagePrinted`/`pagePdf` null, note `TODO_VERIFY_FROM_BOOK_TOC`; Week-1 `assumptions` already flags the buy-list conflict, and the UI shows "pages pending book audit" (`TaskCard.tsx` :70). No other book has any unfilled ref (the 6 PDF-only refs in §4 are explained no-folio cases) | When the purchased copy is verified: add the book to `books.json` (or accept a documented exception) and fill both page fields; until then keep the TODO flag — no other action | `content/month-01/week-01.json`; `content/books.json` |
| P2-4 | `prerequisites` exists on all 1,059 tasks (and all resolve) but is absent from the `lib` Task type and unused by the UI | Content verified correct (§1: 0 unresolved same-week). `lib/content.ts` `Task` (lines 20–35) omits `prerequisites`; grep finds no `prerequisites` use in `app/` or `components/` — code/type drift, not a content defect | Add `prerequisites: string[]` to the `Task` type; either render/use the ordering data or explicitly accept it as stored-only | `lib/content.ts` (content files need no change) |
| P2-5 | 10 tasks break the template's checkpoint pattern (all other empties match Week-01 pattern) | `checkpoint: []` on exactly 1 lab (`m2-w8-d2-lab-step2-checkpoint-reload`, W08) out of 158 labs, and 9 reviews: `m3-w9/w10/w11-d6-review-mock-checkpoint`, `m7-w25/w26/w27-d6-review-writing-speaking`, `m8-w29/w30/w31-d6-review-writing-speaking`. By contrast core-cs 96/96, software 95/96 (the 1 non-empty is Week 1's own template task), rest 40/40 empty is template-consistent | Add a checkpoint prompt to these 10 tasks (or confirm the week-level `checkpointQuestions` intentionally covers them and align the remaining reviews) | `content/month-02/week-08.json`, `content/month-03/week-09.json`–`week-11`, `content/month-07/week-25.json`–`week-27`, `content/month-08/week-29.json`–`week-31` |
| P2-6 | Notebook CI templates name absent scripts (`gate.py`, `eval_run.py`) without saying "create this file" | W16 notebook cell 8 YAML: `python gate.py baseline.json report.json` inside a block marked "(TODO exercise: add this job to YOUR repo; not executed here)" — no `gate.py` exists under `labs/month-04/week-16/` (the real comparator is the next code cell). W27 notebook cell 13 YAML: `python eval_run.py …` in a "markdown skeleton, not run here" block (real logic `observability.eval_gate`). Clear intent, but a learner following literally hits "No such file". Related minor: W08 notebook prose cites `week-08/tests/test_training.py` shorthand (the commands given are correct repo-root paths; file exists) | Add one line in each YAML block ("create `gate.py` / `eval_run.py` in your repo root implementing …") or ship the two tiny wrapper scripts; no helper is missing for the notebooks themselves ( §5) | `labs/month-04/week-16/04-rag-eval-contract.ipynb`, `labs/month-07/week-27/03-observability-slo.ipynb`, `labs/month-02/week-08/04-reproducibility.ipynb` |

---

## Appendix A — per-week minute totals

Actual = sum of all task `plannedMinutes`. `plannedTaskTotal` is the file's
field; Δ = actual − plannedTaskTotal (non-zero only in W05/W09/W19, P2-1).

| Week | Actual | plannedTaskTotal | Δ | | Week | Actual | plannedTaskTotal | Δ |
|---|---|---|---|---|---|---|---|---|
| 1 | 1305 | 1305 | 0 | | 17 | 1275 | 1275 | 0 |
| 2 | 1340 | 1340 | 0 | | 18 | 1260 | 1260 | 0 |
| 3 | 1335 | 1335 | 0 | | 19 | 1340 | 1320 | +20 |
| 4 | 1325 | 1325 | 0 | | 20 | 1260 | 1260 | 0 |
| 5 | 1290 | 1260 | +30 | | 21 | 1245 | 1245 | 0 |
| 6 | 1305 | 1305 | 0 | | 22 | 1245 | 1245 | 0 |
| 7 | 1275 | 1275 | 0 | | 23 | 1235 | 1235 | 0 |
| 8 | 1180 | 1180 | 0 | | 24 | 1200 | 1200 | 0 |
| 9 | 1325 | 1305 | +20 | | 25 | 1335 | 1335 | 0 |
| 10 | 1320 | 1320 | 0 | | 26 | 1260 | 1260 | 0 |
| 11 | 1305 | 1305 | 0 | | 27 | 1245 | 1245 | 0 |
| 12 | 1260 | 1260 | 0 | | 28 | 1200 | 1200 | 0 |
| 13 | 1290 | 1290 | 0 | | 29 | 1245 | 1245 | 0 |
| 14 | 1275 | 1275 | 0 | | 30 | 1260 | 1260 | 0 |
| 15 | 1275 | 1275 | 0 | | 31 | 1350 | 1350 | 0 |
| 16 | 1230 | 1230 | 0 | | 32 | 1215 | 1215 | 0 |

Typical week composition (actual minutes by type, non-deload Weeks 5–31
pattern): reading varies (see §3), theory 100, math 20, lab 300, software 90,
core-cs 90, dsa 225, ielts 225, review 120, rest 0. Deload weeks: gate 90
replaces review, ielts 210, reading as listed in §3.


---

## Errata (2026-12-14 deep audit)

This audit's headline counts (1,059 tasks / DSA 159 / IELTS 160 / 77-of-78 bookRefs PDF-filled)
still hold. The following sub-claims are superseded:

- Books: 40 entries = 17 indexed (chapters>0, all referenced by tasks) + 23 catalogue stubs
  (never referenced). Slug validity is now 78/78 (Fluent Python stub added).
- Week-4 labPath P1-1 is fixed (`01-numpy-mlp.ipynb`).
- `plannedTaskTotal` mismatches (W05/W09/W19) are fixed; own-file budget deviations are now
  only the 8 deload review/gate lines.
- Stale `TODO_VERIFY_FROM_BOOK_TOC` assumption strings have been scrubbed from all 32 week
  files and coverage-checklist headers (Fluent Python exception retained).
- Full findings: `docs/audits/deep-audit-2026-12-14.md`.
