# Month 8 Books - Index

Bibliographic metadata only (title/author/edition/ISBN from title & copyright pages;
chapter/section headings and page numbers from PDF bookmarks, the printed table of
contents, printed folios on the pages themselves, and heading-style text runs).
No body text was copied.

**Page convention:** PDF pages are 1-based (first page of the file = 1). Three books
have a constant printed→PDF offset; System Design Interview (Xu) has no printed
folios in this PDF, so every chapter/section carries `printedPageStart/End: null`
with PDF starts operative (following the `illustrated-guide-agents` precedent).

**Audit scope (per Month 8 brief):** ML System Design Interview — section detail
Ch 1-3, Ch 8, Ch 10; all chapter headings recorded. System Design Interview —
section detail Ch 1-3; chapter headings for all 16 chapters recorded from the
embedded bookmarks (section extraction beyond Ch 3 not attempted; stated scope).
Build a Reasoning Model — section detail Ch 1-2; all 8 chapter headings recorded.
Fundamentals of Software Architecture — all 27 chapter headings recorded; section
detail only for Ch 2, 4, 5, 6, 9 (the architecture-characteristics / trade-off /
styles-foundations chapters most relevant to the W31/W32 software threads — see
Support attachments below).

## Edition check vs roadmap expectations (buy table p. v)

| Book | Expected | Found on title/copyright page | ISBN | Verdict |
|---|---|---|---|---|
| Machine Learning System Design Interview — Aminian & Xu | 2023, P1, Buy M8 (buy table #14, p. v) | Title page PDF p.2 "Machine Learning System Design Interview / Ali Aminian · Alex Xu"; contents PDF p.4; **no copyright page, edition statement, or ISBN anywhere in the PDF** (full-text search for 978/ISBN/Copyright: no hits); PDF metadata author "Ali Aminian, Alex Xu". Roadmap chapter-map note (p. ix) dates the checked edition 2023 | null (none printed) | **Match on author/year-source** (2023 via p. ix note); ISBN/edition unverifiable from this PDF — flagged, `isbn: null` in the additions JSON rather than invented |
| System Design Interview: An Insider's Guide — Xu | Vol. 1, 2020, P2, Buy M8 (buy table #16, p. v) | Title/copyright page PDF p.2 "All rights reserved… About the author: Alex Xu… systemdesigninsider@gmail.com"; **no edition or ISBN statement in front matter** (full-text search: no hits); embedded PDF metadata title says "…Second Edition: Step by Step Guide, Tips and 15 System Design Interview Questions…", creator calibre 3.9.0, created 2020-10-16 | null (none printed) | **Year/author match; edition label flagged** — metadata "Second Edition" (2020) vs buy-table "Vol. 1 (2020)": treated as the 2020 Vol. 1 per buy table, mismatch recorded in `editionFound` |
| Build a Reasoning Model (From Scratch) — Raschka | 2026, P2, Buy **After M8** (buy table #19, p. v) | Title page PDF p.4; copyright page PDF p.5 "© 2026 Manning Publications Co." + "ISBN 9781633434677"; no explicit "First Edition" line extracted | 9781633434677 (as printed, copyright page) | **Match** — author, year (2026), buy timing (P2 / After M8 → `buyMonth: 9` per brief) all as expected; sequel to Build an LLM (#4) as the buy table states |
| Fundamentals of Software Architecture — Richards & Ford | 2e 2025, P2, Buy M8 (buy table #15, p. v) | Title page PDF p.5 "SECOND EDITION"; copyright page PDF p.6 "Copyright © 2025 Mark Richards and Neal Ford"; back cover PDF p.2 ISBN block | 978-1-098-17551-1 (copyright + cover pages) | **Match** — author, 2e, year (2025) and buy timing (P2 / M8) all as expected. Subtitle on title page: "A Modern Engineering Approach" (recorded in the JSON title) |

## Page offsets (printed folio → PDF page)

| Book | Offset (pdf − printed) | Method | Confidence |
|---|---|---|---|
| Machine Learning System Design Interview (2023) | **5** | (1) Printed contents PDF p.4 lists chapter starts (Ch 1 p.1, Ch 2 p.31, Ch 3 p.53 … Ch 10 p.211, Ch 11 p.231) against embedded-bookmark PDF starts (6, 36, 58 … 216, 236) — uniformly −5; (2) printed folios sampled on chapter-opening pages: Ch 1 PDF 6 = printed 1, Ch 8 PDF 176 = printed 171, Ch 10 PDF 216 = printed 211, Ch 11 PDF 236 = printed 231 | **high** |
| System Design Interview (Xu, 2020) | **null** | Sampled pages (PDF 5, 6, 34, 42, 51) carry **no printed folio numbers** (calibre reflow PDF); chapter starts come from the embedded bookmark TOC only (Ch 1 PDF 5 … Ch 16 PDF 264). No printed numbering exists to offset against | **low** (`pdfPageOffset: null`, printed fields null, PDF operative — `illustrated-guide-agents` precedent) |
| Build a Reasoning Model (From Scratch) (2026) | **25** | (1) Printed brief-contents PDF p.8 / contents PDF p.10-14 (Ch 1 p.1, Ch 2 p.18, Ch 3 p.57 …) against embedded-bookmark PDF starts (26, 43, 82 …) — uniformly −25; (2) folios on opening pages: Ch 1 PDF 26 = printed 1, Ch 2 PDF 43 = printed 18, Ch 3 PDF 82 = printed 57. Note: the Ch 3 bookmark title is truncated ("Evaluating"); the printed contents/title page give "Evaluating reasoning models", used in the JSON | **high** |
| Fundamentals of Software Architecture (2e 2025) | **24** | (1) Printed TOC (PDF p.7-17) numerals zipped against the 406-entry embedded bookmark TOC; (2) folios sampled across the book: Ch 1 PDF 25 = printed 1, Ch 2 PDF 41 = printed 17, Ch 4 PDF 79 = printed 55, Ch 6 PDF 105 = printed 81, Ch 9 PDF 155 = printed 131, Ch 21 PDF 411 = printed 387 | **high** |

Chapter end pages in the JSON are (next chapter start − 1) in the same numbering.
Merge caveat for the main agent: for System Design Interview the merge note should
read "PDF pages operative (this PDF has no printed folios)" — accurate here, unlike
the Release It! case. For the other three, printed = PDF − offset as tabled.

## Not audited (no PDF in the Buy folder)

Verified by listing `E:\ROADMAP\Books\Buy\` on 2026-12-14 (16 PDFs present). The
following buy-table titles have **no PDF there and were not audited**:

| Buy # | Title | Buy-table timing | Month 8 use |
|---|---|---|---|
| #21 | Domain-Specific Small Language Models — Iozzia, 2026 | P2 / After M8 | W29 reading (Ch 4 Running inference, 45 min), resource-only: Manning page `https://www.manning.com/books/domain-specific-small-language-models` (fetched 2026-12-14, official domain). Ch 6 was W25 resource-only; neither chapter is in the additions JSON |
| #12 | Designing Machine Learning Systems — Huyen, 2022 | P1 / M7 | Not assigned by any Week 29-32 page; not tasked in Month 8 |
| #15 (free shelf) | Acing the System Design Interview — Tan, 2024 (Manning digital) | M8 (p. vii) | Not assigned by any Week 29-32 card; not tasked (recorded in the W32 checklist ¶P13) |

## Assigned chapter tables (= `content/books-additions-month-08.json`)

### Machine Learning System Design Interview (offset 5; P1, buyMonth 8)

| Ch | Title | Printed | PDF | Relevance |
|---|---|---|---|---|
| 1 | Introduction and Overview | 1-30 | 6-35 | required-m8 |
| 2 | Visual Search System | 31-52 | 36-57 | required-m8 |
| 3 | Google Street View Blurring System | 53-70 | 58-75 | required-m8 |
| 4 | YouTube Video Search | 71-92 | 76-97 | reference |
| 5 | Harmful Content Detection | 93-114 | 98-119 | reference |
| 6 | Video Recommendation System | 115-144 | 120-149 | reference |
| 7 | Event Recommendation System | 145-170 | 150-175 | reference |
| 8 | Ad Click Prediction on Social Platforms | 171-194 | 176-199 | required-m8 |
| 9 | Similar Listings on Vacation Rental Platforms | 195-210 | 200-215 | reference |
| 10 | Personalized News Feed | 211-230 | 216-235 | required-m8 |
| 11 | People You May Know | 231-250 | 236-255 | reference |

### System Design Interview (Xu) (no printed folios; P2, buyMonth 8)

| Ch | Title | PDF | Relevance |
|---|---|---|---|
| 1 | Scale from Zero to Millions of Users | 5-33 | required-m8 |
| 2 | Back-of-the-Envelope Estimation | 34-41 | required-m8 |
| 3 | A Framework for System Design Interviews | 42-50 | required-m8 |
| 4 | Design a Rate Limiter | 51-70 | reference |
| 5 | Design Consistent Hashing | 71-86 | reference |
| 6 | Design a Key-Value Store | 87-109 | reference |
| 7 | Design a Unique ID Generator in Distributed Systems | 110-118 | reference |
| 8 | Design a URL Shortener | 119-131 | reference |
| 9 | Design a Web Crawler | 132-150 | reference |
| 10 | Design a Notification System | 151-165 | reference |
| 11 | Design a News Feed System | 166-177 | reference |
| 12 | Design a Chat System | 178-199 | reference |
| 13 | Design a Search Autocomplete System | 200-219 | reference |
| 14 | Design YouTube | 220-243 | reference |
| 15 | Design Google Drive | 244-263 | reference |
| 16 | The Learning Continues | 264-268 | reference |

### Build a Reasoning Model (From Scratch) (offset 25; P2, buyMonth 9)

| Ch | Title | Printed | PDF | Relevance |
|---|---|---|---|---|
| 1 | Understanding reasoning models | 1-17 | 26-42 | required-m8 |
| 2 | Generating text with a pretrained LLM | 18-56 | 43-81 | reference (W12 resource-only; not retasked) |
| 3 | Evaluating reasoning models | 57-93 | 82-118 | reference |
| 4 | Improving reasoning with inference-time scaling | 94-135 | 119-160 | reference |
| 5 | Inference-time scaling via self-refinement | 136-178 | 161-203 | reference |
| 6 | Training reasoning models with reinforcement learning | 179-224 | 204-249 | reference |
| 7 | Improving GRPO for reinforcement learning | 225-266 | 250-291 | reference |
| 8 | Distilling reasoning models for efficient reasoning | 267-304 | 292-329 | reference |

### Fundamentals of Software Architecture (offset 24; P2, buyMonth 8)

| Ch | Title | Printed | PDF | Relevance |
|---|---|---|---|---|
| 1 | Introduction | 1-16 | 25-40 | reference |
| 2 | Architectural Thinking | 17-36 | 41-60 | support-m8 |
| 3 | Modularity | 37-54 | 61-78 | reference |
| 4 | Architectural Characteristics Defined | 55-66 | 79-90 | support-m8 |
| 5 | Identifying Architectural Characteristics | 67-80 | 91-104 | support-m8 |
| 6 | Measuring and Governing Architecture Characteristics | 81-94 | 105-118 | support-m8 |
| 7 | The Scope of Architectural Characteristics | 95-106 | 119-130 | reference |
| 8 | Component-Based Thinking | 107-130 | 131-154 | reference |
| 9 | Foundations | 131-152 | 155-176 | support-m8 |
| 10 | Layered Architecture Style | 153-164 | 177-188 | reference |
| 11 | The Modular Monolith Architecture Style | 165-180 | 189-204 | reference |
| 12 | Pipeline Architecture Style | 181-192 | 205-216 | reference |
| 13 | Microkernel Architecture Style | 193-208 | 217-232 | reference |
| 14 | Service-Based Architecture Style | 209-226 | 233-250 | reference |
| 15 | Event-Driven Architecture Style | 227-282 | 251-306 | reference |
| 16 | Space-Based Architecture Style | 283-314 | 307-338 | reference |
| 17 | Orchestration-Driven Service-Oriented Architecture | 315-328 | 339-352 | reference |
| 18 | Microservices Architecture | 329-358 | 353-382 | reference |
| 19 | Choosing the Appropriate Architecture Style | 359-370 | 383-394 | reference |
| 20 | Architectural Patterns | 371-386 | 395-410 | reference |
| 21 | Architectural Decisions | 387-404 | 411-428 | reference |
| 22 | Analyzing Architecture Risk | 405-422 | 429-446 | reference |
| 23 | Diagramming Architecture | 423-432 | 447-456 | reference |
| 24 | Making Teams Effective | 433-452 | 457-476 | reference |
| 25 | Negotiation and Leadership Skills | 453-468 | 477-492 | reference |
| 26 | Architectural Intersections | 469-486 | 493-510 | reference |
| 27 | The Laws of Software Architecture, Revisited | 487-496 | 511-520 | reference |

## Section detail (headings only; printed/PDF)

### ML System Design Interview — Ch 1-3, 8, 10 (heading runs ≥10.2pt bold; chapter title/number lines excluded)

Ch 1 Introduction and Overview: Clarifying Requirements 2/7 · Frame the Problem as an ML Task 3/8 · Data Preparation 6/11 · Model Development 14/19 · Evaluation 19/24 · Deployment and Serving 21/26 · Monitoring 26/31 · Infrastructure 27/32 · Summary 27/32 · References 27/32

Ch 2 Visual Search System: Clarifying Requirements 31/36 · Frame the Problem as an ML Task 32/37 · Data Preparation 35/40 · Model Development 36/41 · Evaluation 41/46 · Serving 46/51 · Other Talking Points 51/56 · References 51/56

Ch 3 Google Street View Blurring System: Clarifying Requirements 53/58 · Frame the Problem as an ML Task 54/59 · Data Preparation 56/61 · Model Development 60/65 · Evaluation 62/67 · Serving 66/71 · Other Talking Points 68/73 · References 68/73

Ch 8 Ad Click Prediction on Social Platforms: Introduction 171/176 · Clarifying Requirements 171/176 · Frame the Problem as an ML Task 172/177 · Defining the ML objective 172/177 · Specifying the system's input and output 173/178 · Choosing the right ML category 173/178 · Data Preparation 174/179 · Data engineering 174/179 · Feature engineering 175/180 · Model Development 178/183 · Model selection 178/183 · Model training 186/191 · Evaluation 187/192 · Offline metrics 187/192 · Online metrics 189/194 · Serving 190/195 · Data preparation pipeline 191/196 · Continual learning pipeline 192/197 · Prediction pipeline 192/197 · Other Talking Points 192/197 · References 193/198

Ch 10 Personalized News Feed: Introduction 211/216 · Clarifying Requirements 211/216 · Frame the problem as an ML task 212/217 · Data Preparation 215/220 · Model Development 222/227 · Evaluation 226/231 · Serving 227/232 · Other Talking Points 228/233 · References 229/234

### System Design Interview (Xu) — Ch 1-3 (heading runs 13.8pt bold; no printed folios)

Ch 1 Scale from Zero to Millions of Users (PDF): Single server setup 6 · Database 8 · Which databases to use? 8 · Vertical scaling vs horizontal scaling 9 · Load balancer 10 · Database replication 12 · Cache 15 · Cache tier 15 · Considerations for using cache 15 · Content delivery network (CDN) 17 · Considerations of using a CDN 18 · Stateless web tier 20 · Stateful architecture 20 · Stateless architecture 20 · Data centers 23 · Message queue 25 · Logging, metrics, automation 26 · Database scaling 28 · Vertical scaling 28 · Horizontal scaling 28 · Millions of users and beyond 32

Ch 2 Back-of-the-Envelope Estimation (PDF): Power of two 35 · Latency numbers every programmer should know 36 · Availability numbers 38 · Example: Estimate Twitter QPS and storage requirements 39 · Tips 40

Ch 3 A Framework for System Design Interviews (PDF): A 4-step process for effective system design interview 43 · Step 1 - Understand the problem and establish design scope 43 · Step 2 - Propose high-level design and get buy-in 44 · Step 3 - Design deep dive 46 · Step 4 - Wrap up 49 · Time allocation on each step 50

### Build a Reasoning Model — Ch 1-2 (embedded bookmarks; numbers kept, following the `raschka` slug convention)

Ch 1 Understanding reasoning models: 1.1 Defining reasoning in the context of LLMs 2/27 · 1.2 Understanding the standard LLM training pipeline 5/30 · 1.3 Improving LLM reasoning with training and inference techniques 7/32 · 1.4 Pattern matching vs. logical reasoning 10/35 · 1.5 Simulating reasoning without explicit rules 11/36 · 1.6 Why build reasoning models from scratch? 13/38 · 1.7 A road map to building reasoning models from scratch 15/40

Ch 2 Generating text with a pretrained LLM: 2.1 Introducing LLMs for text generation 19/44 · 2.2 Setting up the coding environment 20/45 · 2.3 Understanding hardware needs and recommendations 23/48 · 2.4 Preparing input texts for LLMs 25/50 · 2.5 Loading pretrained models 29/54 · 2.6 Understanding the sequential LLM text generation process 34/59 · 2.7 Coding a minimal text generation function 40/65 · 2.8 Faster inference via KV caching 46/71 · 2.9 Faster inference via PyTorch model compilation 50/75

### Fundamentals of Software Architecture — Ch 2, 4, 5, 6, 9 (embedded bookmarks, all levels flattened)

Ch 2 Architectural Thinking: Architecture Versus Design 17/41 · Strategic Versus Tactical Decisions 18/42 · Level of Effort 19/43 · The Significance of Trade-Offs 19/43 · Technical Breadth 20/44 · The 20-Minute Rule 24/48 · Developing a Personal Radar 25/49 · Analyzing Trade-Offs 30/54 · Understanding Business Drivers 33/57 · Balancing Architecture and Hands-On Coding 33/57 · There's More to Architectural Thinking 36/60

Ch 4 Architectural Characteristics Defined: Architectural Characteristics and System Design 56/80 · Architectural Characteristics (Partially) Listed 59/83 · Operational Architectural Characteristics 59/83 · Structural Architectural Characteristics 60/84 · Cloud Characteristics 60/84 · Cross-Cutting Architectural Characteristics 61/85 · Trade-Offs and Least Worst Architecture 64/88

Ch 5 Identifying Architectural Characteristics: Extracting Architectural Characteristics from Domain Concerns 67/91 · Composite Architectural Characteristics 68/92 · Extracting Architectural Characteristics 69/93 · Working with Katas 70/94 · Kata: Silicon Sandwiches 71/95 · Explicit Characteristics 72/96 · Implicit Characteristics 75/99 · Limiting and Prioritizing Architectural Characteristics 77/101

Ch 6 Measuring and Governing Architecture Characteristics: Measuring Architecture Characteristics 81/105 · Operational Measures 82/106 · Structural Measures 83/107 · Process Measures 86/110 · Governance and Fitness Functions 86/110 · Governing Architecture Characteristics 86/110 · Fitness Functions 87/111

Ch 9 Foundations: Styles Versus Patterns 131/155 · Fundamental Patterns 133/157 · Big Ball of Mud 133/157 · Unitary Architecture 134/158 · Client/Server 135/159 · Architecture Partitioning 137/161 · Kata: Silicon Sandwiches—Partitioning 140/164 · Monolithic Versus Distributed Architectures 143/167 · Fallacy #1: The Network Is Reliable 144/168 · Fallacy #2: Latency Is Zero 144/168 · Fallacy #3: Bandwidth Is Infinite 145/169 · Fallacy #4: The Network Is Secure 146/170 · Fallacy #5: The Topology Never Changes 147/171 · Fallacy #6: There Is Only One Administrator 148/172 · Fallacy #7: Transport Cost Is Zero 148/172 · Fallacy #8: The Network Is Homogeneous 149/173 · The Other Fallacies 149/173 · Team Topologies and Architecture 151/175 · On to Specific Styles 152/176

## Support attachments (Fundamentals, optional per brief — headings defensibly matching W31/W32 threads)

Detail chapters chosen for W31/W32 relevance: **Ch 2** (trade-off analysis for defending decisions),
**Ch 4-6** (characteristics: defining/identifying/measuring — stating design characteristics and
trade-offs aloud in mocks), **Ch 9** (styles vs patterns, monolithic-vs-distributed fallacies for
system-design follow-ups). Attached in week files (pages null pending merge):

| Week task | Thread | Fundamentals section | Printed/PDF |
|---|---|---|---|
| `m8-w31-d3-theory-1.2-ml-system-design` | ML system design framing (assumptions + trade-offs aloud) | Ch 4 "Architectural Characteristics and System Design" | 56/80 |
| `m8-w32-d1-theory-1.1-capstone-review` | Capstone defence (decisions defended with evidence) | Ch 2 "Analyzing Trade-Offs" | 30/54 |

Deliberately **not** attached: Ch 5/6/9 headings in W31/W32 week files (examined; one support ref
per task, and the two above are the precise heading matches), and all style chapters 10-20
(no defensible W31/W32 thread beyond the mock-orals already covered by the two attachments above).
Ch 5-6 and Ch 9 section detail is recorded in the JSON above for later months' use.

## Month 8 refs to pre-existing books (cross-check for the main merge; no changes made)

Assigned `bookRef`s in Weeks 29-32 (pages null with `TODO_VERIFY_FROM_BOOK_TOC` per
brief). Verified merge data already in `content/books.json`:

| Slug | Chapter used in Month 8 | Stored heading in books.json | Printed | PDF | Cross-check vs week page / chapter map |
|---|---|---|---|---|---|
| evals-ai-engineers | Ch 12 (W30 assigned) | Improving LLM Agents | 205-223 | 205-223 (offset 0) | **Match** (week page p.73 "Improving LLM agents") |
| illustrated-guide-agents | Ch 8 (W31 assigned) | Multi-Agent Systems | null | 381-425 (offset null/low) | **Match** (week page p.75 "Multi-agent systems"; map p. ix maps the book to Month 5 — W31 assignment tasked as assigned) |

Official-web readings (no bookRef), URLs verified by fetch on 2026-12-14 on their
official domains: Evidently data-drift explainer (`docs.evidentlyai.com`, W29), Software
Engineering at Google Ch 11 Testing Overview + Ch 9 Code Review (`abseil.io`, W30).
Resource-only book reading (verified official publisher URL, no slug): Domain-Specific
Small Language Models Ch 4 via Manning (W29) — see the not-audited table above.
