# Month 7 Books - Index

Bibliographic metadata only (title/author/edition/ISBN from title & copyright pages;
chapter/section headings and page numbers from PDF bookmarks, the printed table of
contents, and printed folios on the pages themselves). No body text was copied.

**Page convention:** PDF pages are 1-based (first page of the file = 1). Release It!
has **no single printed-to-PDF offset** (see below): every chapter and section in
`content/books-additions-month-07.json` carries its own printed and PDF starts, and
the chapter end is (next chapter start − 1) in the same numbering.

## Edition check vs roadmap expectations (buy table p. v)

| Book | Expected | Found on title/copyright page | ISBN | Verdict |
|---|---|---|---|---|
| Release It! — Nygard | 2e 2018, P2, Buy M7 (buy table #13, p. v: "Timeouts, circuit breakers, bulkheads and stability.") | **Release It! Second Edition — Design and Deploy Production-Ready Software**, Michael T. Nygard, The Pragmatic Bookshelf (title page); "Copyright © 2018 The Pragmatic Programmers, LLC", "Book version: P1.0—January 2018" (copyright page); PDF metadata author "Michael T. Nygard", created 2018-02-19 | 978-1-68050-239-8 (ISBN-13, copyright page) | **Match** - author, edition (2e), year (2018) and buy timing (P2 / M7) all as expected. No edition mismatch to flag |

The roadmap buy table (p. v) is the Release It! assignment source for Month 7: P2 / Buy
M7, "Timeouts, circuit breakers, bulkheads and stability". No Release It! chapter is
assigned by any Week 25-28 Read-and-connect list (the chapter map, p. ix, prints no
Release It! map either); its Month 7 role is therefore **support attached in Week 26
only**, where audited headings defensibly match the reliability threads (see the
support table below). All other Week 25-28 threads were examined and deliberately
left without a Release It! ref (see `content/month-07/coverage-checklist.md` ¶P9).

## Page offset (printed folio → PDF page) — non-constant

| Book | Offset (pdf − printed) | Method | Confidence |
|---|---|---|---|
| Release It! (2e 2018) | **null (no single value)** — per-chapter offsets: Ch 1 **14**, Ch 2 **13**, Ch 3-5 **12**, Ch 6 **10**, Ch 7-9 **9**, Ch 10-11 **8**, Ch 12 **7**, Ch 13-14 **6**, Ch 15-17 **4** | Three-way agreement: (1) the 134 printed-TOC numerals (Contents pages, PDF 7-11) zipped positionally against the 134 corresponding PDF-bookmark headings (front matter through Index) — every chapter and section start agrees with its chapter's offset above (113/113 sections checked); (2) printed folios on sampled pages across the book (e.g. Ch 1 Wrapping Up PDF 20 = printed 6; Ch 3 Wrapping Up PDF 42 = printed 30; Ch 4 §Slow Responses PDF 95 = printed 83; Ch 5 §Governor PDF 135 = printed 123; Ch 11 §OWASP PDF 235 = printed 227; Ch 16 §System Architecture PDF 315 = printed 311; Bibliography PDF 342 = printed 338); (3) part-divider structure explains the steps: the PDF drops blank chapter-break/part pages that carry printed folios, so the offset falls by 1-2 at several chapter/part boundaries and never rises | **low** for a single global `pdfPageOffset` (hence `null` in the additions JSON, following the `illustrated-guide-agents` precedent); **high** for the per-chapter/per-section mapping recorded in the JSON |

`pdfPageOffset` is therefore `null` with `offsetConfidence: "low"` in
`content/books-additions-month-07.json`. **Merge caveat for the main agent:**
`scripts/merge_book_pages.py` writes the note "PDF pages operative (this PDF has no
printed folios)" whenever the offset is null — that sentence is wrong for this book
(it has folios; the offset is non-constant). The attached Week 26 refs are all Ch 5
sections, where the offset is uniformly **12** (e.g. Circuit Breaker printed 95 =
PDF 107); the merge note for those five refs should read
"printed = PDF − 12 (Ch 5); book-wide offset is non-constant — see this index".

Note: chapter end pages below are (next chapter start − 1) in the same numbering, so
a range can include a part-divider page (e.g. Ch 5 printed ends 128, before Ch 6 at
129, while its PDF range ends at the Part II divider, PDF 138) and printed pages
dropped from the PDF at chapter breaks (e.g. Ch 1 printed runs 1-8 although its last
section starts at printed 6). `buyMonth` is 7 and priority P2 per the buy table (p. v).

## Not audited (no PDF in the Buy folder)

Verified by listing `E:\ROADMAP\Books\Buy\` on 2026-12-14 (16 PDFs present). The
following buy-table titles have **no PDF there and were not audited** — they appear
in Month 7 content as resource-only readings with verified official publisher URLs
and no slug/`bookRef`:

| Buy # | Title | Buy-table timing | Month 7 use |
|---|---|---|---|
| #12 | Designing Machine Learning Systems — Huyen, 2022 | P1 / M7 | Not assigned by any Week 25-28 page; not tasked in Month 7 (no reading row names it). Recorded here so the gap is explicit, not an oversight |
| #20 | Database Internals — Petrov, 2019 | P2 / After M8 | W26 reading (Ch 8-9, 45 min), resource-only: O'Reilly page `https://www.oreilly.com/library/view/database-internals/9781492040330/` (fetched 2026-12-14, official domain) |
| #21 | Domain-Specific Small Language Models — Iozzia, 2026 | P2 / After M8 | W25 reading (Ch 6 Quantization, 45 min), resource-only: Manning page `https://www.manning.com/books/domain-specific-small-language-models` (fetched 2026-12-14, official domain). Ch 4 (Running inference) is Month-8-governing (W29) and is not tasked in Month 7 |

## Support chapter table (all chapters; = `content/books-additions-month-07.json`)

| Ch | Title | Printed | PDF | Offset | Relevance |
|---|---|---|---|---|---|
| 1 | Living in Production | 1-8 | 15-21 | 14 | reference |
| 2 | Case Study: The Exception That Grounded an Airline | 9-22 | 22-34 | 13 | reference |
| 3 | Stabilize Your System | 23-30 | 35-42 | 12 | support-m7 |
| 4 | Stability Antipatterns | 31-90 | 43-102 | 12 | support-m7 |
| 5 | Stability Patterns | 91-128 | 103-138 | 12 | support-m7 |
| 6 | Case Study: Phenomenal Cosmic Powers, Itty-Bitty Living Space | 129-140 | 139-149 | 10 | reference |
| 7 | Foundations | 141-154 | 150-163 | 9 | reference |
| 8 | Processes on Machines | 155-170 | 164-179 | 9 | reference |
| 9 | Interconnect | 171-192 | 180-200 | 9 | reference |
| 10 | Control Plane | 193-214 | 201-222 | 8 | reference |
| 11 | Security | 215-236 | 223-243 | 8 | reference |
| 12 | Case Study: Waiting for Godot | 237-240 | 244-246 | 7 | reference |
| 13 | Design for Deployment | 241-262 | 247-268 | 6 | reference |
| 14 | Handling Versions | 263-276 | 269-280 | 6 | reference |
| 15 | Case Study: Trampled by Your Own Customers | 277-288 | 281-292 | 4 | reference |
| 16 | Adaptation | 289-324 | 293-328 | 4 | reference |
| 17 | Chaos Engineering | 325-336 | 329-340 | 4 | reference |

Bibliography printed 337 / PDF 341 and Index printed 339 / PDF 343 sit after Ch 17
(offset 4) and are not chapters in the JSON, following the Month 6 precedent.

## Stability chapters in detail (Part I — Create Stability, Ch 3-5)

Ch 3-5 are the Week 26 support chapters. Their section headings (printed/PDF) below
were cross-checked three ways (printed TOC numerals, PDF bookmarks, folios).

### Section headings - Ch 3 (Stabilize Your System), printed/PDF

Defining Stability 24/36 · Extending Your Life Span 25/37 · Failure Modes 26/38 · Stopping Crack Propagation 27/39 · Chain of Failure 28/40 · Wrapping Up 30/42

### Section headings - Ch 4 (Stability Antipatterns), printed/PDF

Integration Points 33/45 · Chain Reactions 46/58 · Cascading Failures 49/61 · Users 51/63 · Blocked Threads 62/74 · Self-Denial Attacks 69/81 · Scaling Effects 71/83 · Unbalanced Capacities 75/87 · Dogpile 78/90 · Force Multiplier 80/92 · Slow Responses 84/96 · Unbounded Result Sets 86/98 · Wrapping Up 90/102

### Section headings - Ch 5 (Stability Patterns), printed/PDF — Week 26 attachments

Timeouts 91/103 · Circuit Breaker 95/107 · Bulkheads 98/110 · Steady State 101/113 · Fail Fast 106/118 · Let It Crash 108/120 · Handshaking 111/123 · Test Harnesses 113/125 · Decoupling Middleware 117/129 · Shed Load 119/131 · Create Back Pressure 120/132 · Governor 123/135 · Wrapping Up 125/137

Week 26 support attachments (pages null in `week-26.json` pending the main merge;
all Ch 5 ⇒ offset 12):

| W26 task | Thread | Release It! section (Ch 5) | Printed/PDF |
|---|---|---|---|
| `m7-w26-d1-theory-1.1-queues` | Queues (producer/worker decoupling) | Decoupling Middleware | 117/129 |
| `m7-w26-d2-theory-1.2-backoff-jitter` | Backoff cap + total elapsed-time budget | Timeouts | 91/103 |
| `m7-w26-d4-theory-1.5-circuit-breaker` | Circuit breaker (fail fast, half-open probe) | Circuit Breaker | 95/107 |
| `m7-w26-d4-core-cs-backpressure-pools` | Backpressure + bounded connection pools | Create Back Pressure | 120/132 |
| `m7-w26-d5-software-circuit-breaker-smoke` | Breaker probe + bulkheaded worker pools | Bulkheads | 98/110 |

Deliberately **not** attached: theory 1.3 (Idempotency) and theory 1.4 (DLQ) — no
audited Ch 5 heading defensibly matches either; Ch 3 (failure modes / chain of
failure framing) and Ch 4 (antipatterns: Blocked Threads, Slow Responses,
Unbounded Result Sets, Chain Reactions, Cascading Failures) are recorded here as
relevant background for the Week 26 failure modes (retry storm, duplicate charge,
poison loop) but carry no `bookRef`, per the brief's support-only-where-defensible
rule. Ch 5's remaining headings (Steady State, Fail Fast, Let It Crash,
Handshaking, Test Harnesses, Shed Load, Governor) were likewise examined; Fail
Fast overlaps theory 1.5's "fail fast" wording but Circuit Breaker is the precise
heading and is the one attached (one ref per task).

## Section headings - Ch 1-2, 6-17 (recorded in the additions JSON)

All section headings with printed/PDF starts for Ch 1, 2 and 6-17 (94 sections) are
in `content/books-additions-month-07.json` alongside the 19 sections of Ch 3-5 above
(113 total), each folio/TOC-verified at its chapter offset. Notable unattached
relevances recorded for later months (examined, deliberately not attached in
Month 7): Ch 7 §Physical Hosts, Virtual Machines, and Containers 146/155 (containers
thread, W25 core); Ch 11 §The Principle of Least Privilege 231/239 and
§Configured Passwords 232/240 (security thread, W28); Ch 13 §Phases of Deployment
248/254 and §Continuous Deployment 246/252 (release thread, W28); Ch 15 §Load
Testing 281/285 and Ch 17 (Chaos Engineering, whole chapter) — Month-8-governing
(W29 load/drift/cost week), `reference` here.

## Month 7 refs to pre-existing books (cross-check for the main merge; no changes made)

Assigned `bookRef`s in Weeks 25-28 (pages null with `TODO_VERIFY_FROM_BOOK_TOC` per
brief). Verified merge data already in `content/books.json`:

| Slug | Chapter(s) used in Month 7 | Stored heading in books.json | Printed | PDF | Cross-check vs week page / chapter map |
|---|---|---|---|---|---|
| ai-engineering | Ch 9 (W25 assigned), Ch 10 (W28 assigned) | Inference Optimization · AI Engineering Architecture and User Feedback | 405-448 · 449-494 | 429-472 · 473-518 (offset 24) | Ch 9 **match** (week page p.61 "Inference optimization"; map p. ix Ch 9 → W25, W29). Ch 10 **label mismatch**: week page p.67 reads "Guardrails and gateways", stored heading is "AI Engineering Architecture and User Feedback" (map p. ix agrees with stored heading, Ch 10 → W26-30). Numeric assignment tasked as assigned; mismatch flagged in the W28 reading task + checklist ¶P9 |
| ddia | Ch "1-2" range (W26 assigned) | Trade-Offs in Data Systems Architecture · Defining Nonfunctional Requirements | 1-64 | 25-88 (offset 24) | Numeric range **match** (week page p.63 "DDIA Ch 1-2"); its gloss "Reliable data systems" is a descriptive label, not a stored heading — flagged in the W26 reading task. Range refs merge via the script's range handling |
| evals-ai-engineers | Ch 11 (W27 assigned) | Data Analysis for Traces | 198-204 | same (offset 0) | **Match** (week page p.65 "Data Analysis for Traces") |

Official-web readings (no bookRef), URLs verified by fetch on 2026-12-14 on their
official domains: vLLM OpenAI-compatible API page (`docs.vllm.ai`), OpenTelemetry
Python docs (`opentelemetry.io`), Terraform tutorials
(`developer.hashicorp.com`). Resource-only book readings (verified official
publisher URLs, no slug): Domain-Specific Small Language Models Ch 6 via Manning
(W25), Database Internals Ch 8-9 via O'Reilly (W26) — see the not-audited table above.
