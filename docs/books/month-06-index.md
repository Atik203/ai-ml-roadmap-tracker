# Month 6 Books — Index

Bibliographic metadata only (title/author/edition/ISBN from title & copyright pages;
chapter/section headings and page numbers from PDF bookmarks, the printed table of
contents, and printed folios on the pages themselves). No body text was copied.

**Page convention:** PDF pages are 1-based (first page of the file = 1).
`printedPage = pdfPage − pdfPageOffset` for every entry in `books-additions-month-06.json`.

## Edition check vs roadmap expectations (buy table p. v; chapter map p. ix)

| Book | Expected | Found on title/copyright page | ISBN | Verdict |
|---|---|---|---|---|
| Designing Data-Intensive Applications — Kleppmann & Riccomini | 2e 2026, P1, Buy M6 (buy table #11, p. v: "Storage, replication, partitioning and consistency. Read selectively.") | **Second Edition, February 2026** (copyright ©2026 Martin Kleppmann and Chris Riccomini; revision history "February 2026: Second Edition", first release 2026-02-18; PDF metadata author "Martin Kleppmann;Chris Riccomini;", created 2026-02-17) | 978-1-098-11906-5 | **Match** — authors, edition, year and ISBN all as expected. This is **not** the 2017 first edition; no edition mismatch to flag |

The roadmap buy table (p. v) is the DDIA assignment source for Month 6: P1 / Buy M6, "read
selectively". No DDIA chapter is assigned by any Week 21–24 Read-and-connect list, and the
chapter map (p. ix) prints no DDIA map. Its Month 6 role is therefore: (a) buy-table
acquisition audited here, (b) Ch 1–2 prepared in detail for **Month 7** (production AI &
MLOps: deploying services, queues, observability, releases — where storage/replication/
partitioning/consistency and nonfunctional requirements govern), and (c) one optional
support attachment in Week 21 (see support table). All other Week 21–24 software/core
threads were examined and deliberately left without a DDIA ref (see
`content/month-06/coverage-checklist.md` §P9).

## Page offset (printed folio → PDF page)

| Book | Offset (pdf − printed) | Method | Confidence |
|---|---|---|---|
| Designing Data-Intensive Applications (2e) | **24** | Three-way agreement: (1) printed TOC folios matched to PDF-bookmark pages — Ch 1 printed 1 = PDF 25, Ch 2 printed 33 = PDF 57, Ch 3 printed 65 = PDF 89, Ch 5 printed 161 = PDF 185, Ch 8 printed 277 = PDF 301, Ch 11 printed 451 = PDF 475, Ch 14 printed 585 = PDF 609, Glossary printed 603 = PDF 627, Index printed 609 = PDF 633; (2) the printed folio on every chapter-opening page (14/14 chapters agree on 24); (3) the printed folio on every section-start page in the bookmark TOC (216/216 chapter sections agree on 24; the only bookmark pages without an arabic folio are the roman-numbered Preface pages, where the offset does not apply) | high |

Note: chapter end pages below are (next chapter/major heading start − 1) in the same
numbering, so a chapter range can include end matter between its Summary heading and the
next chapter (e.g. Ch 1 Summary is at printed 25 but Ch 1 runs to printed 32, before Ch 2
at 33). `buyMonth` is 6 and priority P1 per the roadmap buy table (p. v).

## Assigned-chapter table

**None for Weeks 21–24.** No Week 21–24 page assigns a DDIA chapter. The table below is
therefore a Month-7-prep and support/reference table, not an assignment list.

## Support/reference chapter table (all chapters; = `books-additions-month-06.json`)

| Ch | Title | Printed | PDF | Relevance | Month 6 use / Month 7 prep |
|---|---|---|---|---|---|
| 1 | Trade-Offs in Data Systems Architecture | 1–32 | 25–56 | required-later | **Month 7 prep (detail below).** Attached (optional) once in Month 6: W21 Day 2 core task (systems of record vs derived data framing for immutable artifacts/results table) |
| 2 | Defining Nonfunctional Requirements | 33–64 | 57–88 | required-later | **Month 7 prep (detail below):** latency/percentiles, reliability, scalability, maintainability — the vocabulary Weeks 25–28 (deploy, async reliability, SLOs/observability, canary) will use. Not attached in Month 6 |
| 3 | Data Models and Query Languages | 65–114 | 89–138 | reference | Month 7+ reference (schema choice for services); not attached in Month 6 |
| 4 | Storage and Retrieval | 115–160 | 139–184 | reference | Month 7 reference (storage/indexing under the deployed service); not attached |
| 5 | Encoding and Evolution | 161–196 | 185–220 | reference | Versioning/ev evolution is adjacent to W22/W24 versioning threads, but the week software/core lines govern there; not attached in Month 6 (Month-7-governing) |
| 6 | Replication | 197–250 | 221–274 | reference | Month 7+ reference |
| 7 | Sharding | 251–276 | 275–300 | reference | Month 7+ reference |
| 8 | Transactions | 277–344 | 301–368 | reference | Month 7+ reference |
| 9 | The Trouble with Distributed Systems | 345–400 | 369–424 | reference | Month 7 reliability reference (faults, clocks, partial failure) |
| 10 | Consistency and Consensus | 401–450 | 425–474 | reference | Month 7+ reference |
| 11 | Batch Processing | 451–486 | 475–510 | reference | Reference (batch/ML use cases); not attached |
| 12 | Stream Processing | 487–538 | 511–562 | reference | Month 7 async/queue reference |
| 13 | A Philosophy of Streaming Systems | 539–584 | 563–608 | reference | Month 7+ reference |
| 14 | Doing the Right Thing | 585–602 | 609–626 | reference | Reference (bias, privacy, accountability ethics); not attached in Month 6 |

### Section headings — Ch 1 (Trade-Offs in Data Systems Architecture), printed/PDF

Operational Versus Analytical Systems 3/27 · Characterizing Transaction Processing and Analytics 5/29 · Data Warehousing 7/31 · Systems of Record and Derived Data 10/34 · Cloud Versus Self-Hosting 12/36 · Pros and Cons of Cloud Services 13/37 · Cloud Native System Architecture 14/38 · Operations in the Cloud Era 17/41 · Distributed Versus Single-Node Systems 19/43 · Problems with Distributed Systems 20/44 · Microservices and Serverless 21/45 · Cloud Computing Versus Supercomputing 23/47 · Data Systems, Law, and Society 24/48 · Summary 25/49

Month 7 prep note (headings only): Ch 1 frames the architecture trade-offs Weeks 25–28
deploy into — operational vs analytical split, systems of record vs derived data (the
deployed service's derived/cached state), cloud vs self-hosting, and distributed-systems
problems. The single Month 6 attachment (W21 core) uses only the derived-data framing.

### Section headings — Ch 2 (Defining Nonfunctional Requirements), printed/PDF

Case Study: Social Network Home Timelines 34/58 · Representing Users, Posts, and Follows 34/58 · Materializing and Updating Timelines 35/59 · Describing Performance 37/61 · Latency and Response Time 38/62 · Average, Median, and Percentiles 40/64 · Use of Response Time Metrics 41/65 · Reliability and Fault Tolerance 43/67 · Fault Tolerance 43/67 · Hardware and Software Faults 44/68 · Humans and Reliability 47/71 · Scalability 49/73 · Understanding Load 50/74 · Shared-Memory, Shared-Disk, and Shared-Nothing Architectures 51/75 · Principles for Scalability 52/76 · Maintainability 52/76 · Operability: Making Life Easy for Operations 53/77 · Simplicity: Managing Complexity 54/78 · Evolvability: Making Change Easy 55/79 · Summary 56/80

Month 7 prep note (headings only): Ch 2 supplies the requirements vocabulary for
Weeks 25–28 — response-time percentiles (SLOs/alerts, W27), fault tolerance (async
reliability/DLQ, W26), load/scalability (load testing, canary), and maintainability traded
against operability/simplicity/evolvability. Section starts above were cross-checked
against the printed TOC (e.g. Describing Performance printed 37, Reliability printed 43,
Scalability printed 49) and agree at offset 24.

### Section headings — Ch 3–14 (recorded in the additions JSON)

All Ch 3–14 section headings with printed/PDF starts are in `books-additions-month-06.json`
(216 sections total across Ch 1–14, every one folio-verified at offset 24) and are not
repeated here beyond the chapter table, per the audit scope (Ch 1–2 in detail for
Month 7 prep, all-chapter headings above).

## Month 6 refs to pre-existing books (cross-check for the main merge; no changes made)

All Week 21–24 `bookRef` page fields are null with `TODO_VERIFY_FROM_BOOK_TOC` per brief.
Verified merge data already in `content/books.json`:

| Slug | Chapter(s) used in Month 6 | Stored heading in books.json | Printed | PDF | Cross-check vs week page / chapter map |
|---|---|---|---|---|---|
| evals-ai-engineers | Ch 2 (W21 assigned), Ch 11 (W22 assigned), Ch 3 (W23 assigned), Ch 9 (W24 assigned) | LLMs and Evaluation Basics · Data Analysis for Traces · Error Analysis · Continuous Integration and Deployment for LLM Agents | 29–51 · 198–204 · 52–68 · 164–177 | same (offset 0) | **Match** on all four — numbers/topics exactly as assigned on the week pages (pp. 51, 53, 55, 57) |
| ai-engineering | Ch 3 (W21 theory 1.1, W23 theory 1.4 support), Ch 4 (W22 theory 1.3, W24 theory 1.1 support) | Evaluation Methodology · Evaluate AI Systems | 113–158 · 159–210 | 137–182 · 183–234 (offset 24) | Match (map p. ix: Ch 3 → W15–16, W21–24; Ch 4 → W16, W20–24). Attached only where a heading defensibly matches (metric choice, judge agreement, evaluation criteria, component evaluation); LLM-context caution recorded in the attaching tasks |
| bruce | Ch 5 (W21 theory 1.2), Ch 2 (W21 theory 1.5, W23 theory 1.3, W24 theory 1.2), Ch 3 (W22 theory 1.1) | Classification · Data and Sampling Distributions · Statistical Experiments and Significance Testing | 195–236 · 47–86 · 87–140 | 213–254 · 65–104 · 105–158 (offset 18) | Heading-checked before attaching: Ch 5 contains Evaluating Classification Models/ROC/AUC, Ch 2 contains Central Limit Theorem/Standard Error/The Bootstrap/Confidence Intervals, Ch 3 contains A/B Testing/Hypothesis Tests/p-Values/Multiple Testing/Power and Sample Size. Ch 4 (Regression and Prediction) and Ch 1/6/7 examined and deliberately not attached — no matching Month 6 thread |

Official-web readings (no bookRef): scikit-learn metrics page (W21) and Cohen kappa page
(W23), SciPy `scipy.stats` reference (W22), Made With ML evaluation lesson (W24) — URLs
verified by fetch on 2026-12-14 on their official domains
(`scikit-learn.org`, `docs.scipy.org`, `madewithml.com`).
