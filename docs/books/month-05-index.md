# Month 5 Books — Index

Bibliographic metadata only (title/author/edition/ISBN from title & copyright pages;
chapter/section headings and page numbers from PDF bookmarks and printed tables of
contents). No body text was copied.

**Page convention:** PDF pages are 1-based (first page of the file = 1).
`printedPage = pdfPage − pdfPageOffset` for every entry in `books-additions-month-05.json`.

## Edition check vs roadmap expectations (buy table p. v; chapter map p. ix)

| Book | Expected | Found on title/copyright page | ISBN | Verdict |
|---|---|---|---|---|
| Building Machine Learning Powered Applications: Going from Idea to Product — Emmanuel Ameisen | 2020, P1, Buy M5 (buy table #10, p. v) | First edition, **February 2020** (copyright ©2020 Emmanuel Ameisen; "February 2020: First Edition", revision history 2020-01-17) | 978-1-492-04511-3 | Match — author, title, year and edition all as expected |

The roadmap assigns **no Ameisen chapter in any Week 17–20 Read-and-connect list** and the
chapter map (p. ix) prints no Ameisen map. It is a Month 5 buy-table acquisition whose chapters
are used below only as **optional support** where a heading defensibly matches a week
software/lab thread; unsupported matches were left unattached (see support table and
`content/month-05/coverage-checklist.md`).

**Not audited — Domain-Specific Small Language Models (Iozzia, 2026):** buy table #21 (p. v)
lists it P2 / Buy "After M8", and the Week 19 page assigns "Domain SLMs Ch 2 — Tuning for a
domain (60 min)". There is **no PDF for this title in `Books\Buy`** (directory checked), so no
TOC audit was possible and no entry is added to `books-additions-month-05.json`. Per brief it is
**resource-only** in Week 19: no slug, `bookRef: null`, with the official Manning book page
(`https://manning.com/books/domain-specific-small-language-models`, verified by fetch
2026-12-14; publisher page lists Guglielmo Iozzia, May 2026, ISBN 9781633436701) as the
resource URL. The P2/"After M8" vs Week 19 assignment conflict is flagged in Week 19
`assumptions[]` (same treatment as Fluent Python in Week 1).

## Page offset (printed folio → PDF page)

| Book | Offset (pdf − printed) | Method | Confidence |
|---|---|---|---|
| Building Machine Learning Powered Applications | **20** | Printed TOC folios matched to PDF-bookmark pages — Ch 1 printed 3 = PDF 23, Ch 2 printed 23 = PDF 43, Ch 3 printed 45 = PDF 65, Ch 5 printed 95 = PDF 115, Ch 8 printed 171 = PDF 191, Ch 11 printed 217 = PDF 237, Index printed 231 = PDF 251 (all agree on 20; every section heading in the printed TOC was spot-/programmatically checked against bookmark−20, duplicates such as "Conclusion" resolving to their own chapter occurrences) | high |

Note: end pages below are (next chapter/major heading start − 1) in the same numbering, so a
chapter range can include its part-divider/blank pages (e.g. Ch 4 ends at printed 94, before
Part III / Ch 5 at 95; its Conclusion heading is at printed 90).
`buyMonth` is 5 and priority P1 per the roadmap buy table (p. v).

## Assigned-chapter table

**None.** No Week 17–20 page assigns an Ameisen chapter. The table below is therefore a
support/reference table, not an assignment list.

## Support/reference chapter table (all chapters; = `books-additions-month-05.json`)

| Ch | Title | Printed | PDF | Relevance | Month 5 use |
|---|---|---|---|---|---|
| 1 | From Product Goal to ML Framing | 3–22 | 23–42 | support-m5 | Scoping support (smallest useful loop / intervention framing); not attached as a bookRef |
| 2 | Create a Plan | 23–44 | 43–64 | support-m5 | Measuring-success / start-simple planning support; not attached |
| 3 | Build Your First End-to-End Pipeline | 45–54 | 65–74 | support-m5 | Pipeline-scaffolding support for W17/W18 labs; not attached |
| 4 | Acquire an Initial Dataset | 55–94 | 75–114 | support-m5 | Data-quality support for W19 curation; not attached (W19 theory 1.2 carries no bookRef) |
| 5 | Train and Evaluate Your Model | 95–126 | 115–146 | support-m5 | **Attached (optional):** W19 theory 1.5 (held-out split/judge-performance discipline) |
| 6 | Debug Your ML Problems | 127–152 | 147–172 | support-m5 | Debug-wiring/leakage support (W17 failure taxonomy, W19 leakage); not attached |
| 7 | Using Classifiers for Writing Recommendations | 153–170 | 173–190 | reference | ML-Editor-specific; no Month 5 thread — not used |
| 8 | Considerations When Deploying Models | 171–182 | 191–202 | support-m5 | **Attached (optional):** W20 theory 1.5 (Adversaries / Abuse Concerns for red-teaming) |
| 9 | Choose Your Deployment Option | 183–194 | 203–214 | reference | Deployment-option survey; not attached (too generic for a specific week thread) |
| 10 | Build Safeguards for Models | 195–216 | 215–236 | support-m5 | **Attached (optional):** W17 theory 1.4 (Input and Output Checks / fallbacks for permissions) and W18 theory 1.4 (Life-Cycle Management / DAGs for checkpoints) |
| 11 | Monitor and Update Models | 217–230 | 237–250 | support-m5 | Monitoring/abuse-monitoring support for W20 safety report; not attached |

Caution recorded for the merge: this is a **2020, pre-LLM** text. Attached uses are limited to
transferable discipline (scoping, dataset splits, debugging/leakage, safeguards, monitoring).
It is never cited for agent loops, tools, LoRA/fine-tuning or LLM evaluation mechanics, for
which the Week 17–20 assigned readings govern.

### Section headings — scoping chapters (Ch 1–2)

Ch 1 (From Product Goal to ML Framing): Estimate What Is Possible 4/24 · Models 5/25 · Data 13/33 · Framing the ML Editor 15/35 · Trying to Do It All with ML: An End-to-End Framework 16/36 · The Simplest Approach: Being the Algorithm 17/37 · Middle Ground: Learning from Our Experience 18/38 · Monica Rogati: How to Choose and Prioritize ML Projects 20/40 · Conclusion 22/42

Ch 2 (Create a Plan): Measuring Success 23/43 · Business Performance 24/44 · Model Performance 25/45 · Freshness and Distribution Shift 28/48 · Speed 30/50 · Estimate Scope and Challenges 31/51 · Leverage Domain Expertise 31/51 · Stand on the Shoulders of Giants 32/52 · ML Editor Planning 36/56 · Initial Plan for an Editor 36/56 · Always Start with a Simple Model 36/56 · To Make Regular Progress: Start Simple 37/57 · Start with a Simple Pipeline 37/57 · Pipeline for the ML Editor 39/59 · Conclusion 40/60

### Section headings — data/pipeline chapters (Ch 3–4)

Ch 3 (Build Your First End-to-End Pipeline): The Simplest Scaffolding 45/65 · Prototype of an ML Editor 47/67 · Parse and Clean Data 47/67 · Tokenizing Text 48/68 · Generating Features 48/68 · Test Your Workflow 50/70 · User Experience 50/70 · Modeling Results 51/71 · ML Editor Prototype Evaluation 52/72 · Model 53/73 · User Experience 53/73 · Conclusion 54/74

Ch 4 (Acquire an Initial Dataset): Iterate on Datasets 55/75 · Do Data Science 56/76 · Explore Your First Dataset 57/77 · Be Efficient, Start Small 57/77 · Insights Versus Products 58/78 · A Data Quality Rubric 58/78 · Label to Find Data Trends 64/84 · Summary Statistics 65/85 · Explore and Label Efficiently 67/87 · Be the Algorithm 82/102 · Data Trends 84/104 · Let Data Inform Features and Models 85/105 · Build Features Out of Patterns 85/105 · ML Editor Features 88/108 · Robert Munro: How Do You Find, Label, and Leverage Data? 89/109 · Conclusion 90/110

### Section headings — evaluation/debugging chapters (Ch 5–6)

Ch 5 (Train and Evaluate Your Model): The Simplest Appropriate Model 95/115 · Simple Models 96/116 · From Patterns to Models 98/118 · Split Your Dataset 99/119 · ML Editor Data Split 105/125 · Judge Performance 106/126 · Evaluate Your Model: Look Beyond Accuracy 109/129 · Contrast Data and Predictions 109/129 · Confusion Matrix 110/130 · ROC Curve 111/131 · Calibration Curve 114/134 · Dimensionality Reduction for Errors 116/136 · The Top-k Method 116/136 · Other Models 121/141 · Evaluate Feature Importance 121/141 · Directly from a Classifier 122/142 · Black-Box Explainers 123/143 · Conclusion 125/145

Ch 6 (Debug Your ML Problems): Software Best Practices 127/147 · ML-Specific Best Practices 128/148 · Debug Wiring: Visualizing and Testing 130/150 · Start with One Example 130/150 · Test Your ML Code 136/156 · Debug Training: Make Your Model Learn 140/160 · Task Difficulty 142/162 · Optimization Problems 144/164 · Debug Generalization: Make Your Model Useful 146/166 · Data Leakage 147/167 · Overfitting 147/167 · Consider the Task at Hand 150/170 · Conclusion 151/171

### Section headings — deployment/monitoring chapters (Ch 8, Ch 10–11; Ch 9 headings only)

Ch 8 (Considerations When Deploying Models): Data Concerns 172/192 · Data Ownership 172/192 · Data Bias 173/193 · Systemic Bias 174/194 · Modeling Concerns 175/195 · Feedback Loops 175/195 · Inclusive Model Performance 177/197 · Considering Context 177/197 · Adversaries 178/198 · Abuse Concerns and Dual-Use 179/199 · Chris Harland: Shipping Experiments 180/200 · Conclusion 182/202

Ch 10 (Build Safeguards for Models): Engineer Around Failures 195/215 · Input and Output Checks 196/216 · Model Failure Fallbacks 200/220 · Engineer for Performance 204/224 · Scale to Multiple Users 204/224 · Model and Data Life Cycle Management 207/227 · Data Processing and DAGs 210/230 · Ask for Feedback 211/231 · Chris Moody: Empowering Data Scientists to Deploy Models 214/234 · Conclusion 216/236

Ch 11 (Monitor and Update Models): Monitoring Saves Lives 217/237 · Monitoring to Inform Refresh Rate 217/237 · Monitor to Detect Abuse 218/238 · Choose What to Monitor 219/239 · Performance Metrics 219/239 · Business Metrics 222/242 · CI/CD for ML 223/243 · A/B Testing and Experimentation 224/244 · Other Approaches 227/247 · Conclusion 228/248

Ch 7 and Ch 9 section headings are recorded in `books-additions-month-05.json` (Ch 7: Extracting Recommendations from Models 154/174 … Conclusion 167/187; Ch 9: Server-Side Deployment 183/203 … Conclusion 193/213) but are reference-only and not listed here, per the audit scope (scoping/data/evaluation/deployment chapters in detail).

## Month 5 refs to pre-existing books (cross-check for the main merge; no changes made)

All Week 17–20 `bookRef` page fields are null with `TODO_VERIFY_FROM_BOOK_TOC` per brief.
Verified merge data already in `content/books.json`:

| Slug | Chapter(s) used in Month 5 | Stored heading in books.json | Printed | PDF | Cross-check vs week page |
|---|---|---|---|---|---|
| illustrated-guide-agents | Ch 5 (W17), Ch 4 + Ch 6 (W18), Ch 7 (W20) | Tool Usage, Learning, and Protocols · Memory · Planning and Reflection · Evaluating Agents | null (no folios in PDF) | 239–296 · 187–238 · 297–346 · 347–380 | **Match** — numbers/topics exactly as assigned; no mismatch to flag |
| raschka | Ch 7 (W19 assigned), App. E (W19 theory 1.4 support) | Fine-tuning to follow instructions · Parameter-efficient fine-tuning with LoRA | 204–250 · 322–336 | 226–272 · 344–358 | Match (map p. ix: Ch 7 Instruction Finetuning → W19). Map also lists Ch 6 → W19; week page assigns Ch 7 only (flagged) |
| evals-ai-engineers | Ch 8 (W20) | Evaluating Tool Use and Complex Agents | 146–163 | 146–163 | Match |
| ai-engineering | Ch 6 (W17 theory 1.1, W20 theory 1.2 support), Ch 7 (W19 theory 1.3 support) | RAG and Agents · Finetuning | 253–306 · 307–362 | 277–330 · 331–386 | Match (map p. ix: Ch 6 → W14–18, W20; Ch 7 → W19). Attached only in W17/W19/W20 per brief; the map's W18 inclusion for Ch 6 noted in the checklist |

HF Agents Course Unit 1 (W17) and OWASP LLM Top 10 (W20) are official-web resources, not
books: URLs verified by fetch on 2026-12-14 (`huggingface.co/learn/agents-course/en/unit1/introduction`;
`owasp.org/projects/top-10-for-large-language-model-applications`).
