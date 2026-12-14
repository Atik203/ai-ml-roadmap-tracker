# Month 4 Books — Index

Bibliographic metadata only (title/author/edition/ISBN from title & copyright pages;
chapter/section headings and page numbers from PDF bookmarks and printed tables of
contents). No body text was copied.

**Page convention:** PDF pages are 1-based (first page of the file = 1).
`printedPage = pdfPage − pdfPageOffset` for every entry in `books-additions-month-04.json`.

## Edition check vs roadmap expectations (buy table p. v; chapter map p. ix)

| Book | Expected | Found on title/copyright page | ISBN | Verdict |
|---|---|---|---|---|
| AI Engineering: Building Applications with Foundation Models — Chip Huyen | 2024 (Dec 2024, ch. map p. ix) | First edition, **December 2024** (copyright ©2025) | 978-1-098-16630-4 | Match (release Dec 2024 as expected; ©2025 line on copyright page is a minor note only) |
| Evals for AI Engineers: Systematically Measuring and Improving AI Applications — Shreya Shankar & Hamel Husain | 2026 | First edition, **October 2026** (copyright ©2027) | 979-8-341-66072-4 | Match on 2026 first edition (minor note: ©2027 printed on copyright page; first release 2026-10-12 per revision history) |
| Hands-On Large Language Models: Language Understanding and Generation — Jay Alammar & Maarten Grootendorst | 2024 | First edition, **September 2024** (©2024) | 978-1-098-15096-9 | Match |
| An Illustrated Guide to AI Agents: Concepts and Code for Building Agents with LLMs, Tools, and Memory — Maarten Grootendorst & Jay Alammar | 2026 | First edition, **September 2026** (©2026) | 979-8-341-66269-8 | Match on edition/author/year — FLAG: this PDF carries **no printed folios and no printed TOC** (bookmarks only), so printed pages and the offset are unverifiable from this file; PDF pages are operative (see offsets) |

Roadmap chapter-number cross-check: AI Engineering chapters 1–10 in this copy match the
chapter map (p. ix) numbering/short titles (Ch 6 "RAG and Agents"; Ch 3 "Evaluation
Methodology"; Ch 4 "Evaluate AI Systems"). The roadmap prints no chapter maps for the
evals/hands-on/illustrated titles, so no numbering expectation exists to mismatch there.

## Page offsets (printed folio → PDF page)

| Book | Offset (pdf − printed) | Method | Confidence |
|---|---|---|---|
| AI Engineering | **24** | Printed TOC folios matched to PDF-bookmark pages — Ch 1 printed 1 = PDF 25, Ch 2 printed 49 = PDF 73, Ch 4 printed 159 = PDF 183, Ch 10 printed 449 = PDF 473 (all agree on 24) | high |
| Evals for AI Engineers | **0** | Printed TOC folios equal bookmark pages (Preface printed 9 = PDF 9; Ch 1 printed 16 = PDF 16; Ch 5 printed 91 = PDF 91; Ch 12 printed 205 = PDF 205) | high |
| Hands-On Large Language Models | **22** | Printed TOC folios matched to bookmarks — Ch 1 printed 3 = PDF 25, Ch 2 printed 37 = PDF 59, Ch 7 printed 199 = PDF 221, Ch 10 printed 289 = PDF 311 (all agree on 22) | high |
| An Illustrated Guide to AI Agents | **null** | No printed TOC and no extractable folios in this PDF (chapter-opening pages show no page numbers); offset cannot be computed — `printedPage*` fields are null and PDF ranges from bookmarks are operative | low |

Note: end pages below are (next chapter/major heading start − 1) in the same numbering.
`buyMonth` is 4 for all four per the roadmap buy table (p. v); priorities: AI Engineering P0,
the other three P1.

## Assigned-chapter tables (printed + PDF ranges)

### AI Engineering — Ch 1–6 (sections detail), Ch 7–10 (headings only)

| Ch | Title | Printed | PDF |
|---|---|---|---|
| 1 | Introduction to Building AI Applications with Foundation Models | 1–48 | 25–72 |
| 2 | Understanding Foundation Models | 49–112 | 73–136 |
| 3 | Evaluation Methodology | 113–158 | 137–182 |
| 4 | Evaluate AI Systems | 159–210 | 183–234 |
| 5 | Prompt Engineering | 211–252 | 235–276 |
| 6 | RAG and Agents | 253–306 | 277–330 |
| 7 | Finetuning | 307–362 | 331–386 |
| 8 | Dataset Engineering | 363–404 | 387–428 |
| 9 | Inference Optimization | 405–448 | 429–472 |
| 10 | AI Engineering Architecture and User Feedback | 449–494 | 473–518 |

Ch 1 (Introduction to Building AI Applications with Foundation Models): The Rise of AI Engineering 2/26 · From Language Models to Large Language Models 2/26 · From Large Language Models to Foundation Models 8/32 · From Foundation Models to AI Engineering 12/36 · Foundation Model Use Cases 16/40 · Coding 20/44 · Image and Video Production 22/46 · Writing 22/46 · Education 24/48 · Conversational Bots 26/50 · Information Aggregation 26/50 · Data Organization 27/51 · Workflow Automation 28/52 · Planning AI Applications 28/52 · Use Case Evaluation 29/53 · Setting Expectations 32/56 · Milestone Planning 33/57 · Maintenance 34/58 · The AI Engineering Stack 35/59 · Three Layers of the AI Stack 37/61 · AI Engineering Versus ML Engineering 39/63 · AI Engineering Versus Full-Stack Engineering 46/70 · Summary 47/71

Ch 2 (Understanding Foundation Models): Training Data 50/74 · Multilingual Models 51/75 · Domain-Specific Models 56/80 · Modeling 58/82 · Model Architecture 58/82 · Model Size 67/91 · Post-Training 78/102 · Supervised Finetuning 80/104 · Preference Finetuning 83/107 · Sampling 88/112 · Sampling Fundamentals 88/112 · Sampling Strategies 90/114 · Test Time Compute 96/120 · Structured Outputs 99/123 · The Probabilistic Nature of AI 105/129 · Summary 111/135

Ch 3 (Evaluation Methodology): Challenges of Evaluating Foundation Models 114/138 · Understanding Language Modeling Metrics 118/142 · Entropy 119/143 · Cross Entropy 120/144 · Bits-per-Character and Bits-per-Byte 121/145 · Perplexity 121/145 · Perplexity Interpretation and Use Cases 122/146 · Exact Evaluation 125/149 · Functional Correctness 126/150 · Similarity Measurements Against Reference Data 127/151 · Introduction to Embedding 134/158 · AI as a Judge 136/160 · Why AI as a Judge? 137/161 · How to Use AI as a Judge 138/162 · Limitations of AI as a Judge 141/165 · What Models Can Act as Judges? 145/169 · Ranking Models with Comparative Evaluation 148/172 · Challenges of Comparative Evaluation 152/176 · The Future of Comparative Evaluation 155/179 · Summary 156/180

Ch 4 (Evaluate AI Systems): Evaluation Criteria 160/184 · Domain-Specific Capability 161/185 · Generation Capability 163/187 · Instruction-Following Capability 172/196 · Cost and Latency 177/201 · Model Selection 179/203 · Model Selection Workflow 179/203 · Model Build Versus Buy 181/205 · Navigate Public Benchmarks 191/215 · Design Your Evaluation Pipeline 200/224 · Step 1. Evaluate All Components in a System 200/224 · Step 2. Create an Evaluation Guideline 202/226 · Step 3. Define Evaluation Methods and Data 204/228 · Summary 208/232

Ch 5 (Prompt Engineering): Introduction to Prompting 212/236 · In-Context Learning: Zero-Shot and Few-Shot 213/237 · System Prompt and User Prompt 215/239 · Context Length and Context Efficiency 218/242 · Prompt Engineering Best Practices 220/244 · Write Clear and Explicit Instructions 220/244 · Provide Sufficient Context 223/247 · Break Complex Tasks into Simpler Subtasks 224/248 · Give the Model Time to Think 227/251 · Iterate on Your Prompts 229/253 · Evaluate Prompt Engineering Tools 230/254 · Organize and Version Prompts 233/257 · Defensive Prompt Engineering 235/259 · Proprietary Prompts and Reverse Prompt Engineering 236/260 · Jailbreaking and Prompt Injection 238/262 · Information Extraction 243/267 · Defenses Against Prompt Attacks 248/272 · Summary 251/275

Ch 6 (RAG and Agents): RAG 253/277 · RAG Architecture 256/280 · Retrieval Algorithms 257/281 · Retrieval Optimization 267/291 · RAG Beyond Texts 273/297 · Agents 275/299 · Agent Overview 276/300 · Tools 278/302 · Planning 281/305 · Agent Failure Modes and Evaluation 298/322 · Memory 300/324 · Summary 305/329

### Evals for AI Engineers — all chapters (headings), Ch 5/Ch 7 (sections detail)

| Ch | Title | Printed | PDF |
|---|---|---|---|
| 1 | Introduction | 16–28 | 16–28 |
| 2 | LLMs and Evaluation Basics | 29–51 | 29–51 |
| 3 | Error Analysis | 52–68 | 52–68 |
| 4 | Collaborative Evaluation Practices | 69–90 | 69–90 |
| 5 | Implementing Automated Evaluators | 91–116 | 91–116 |
| 6 | Evaluating Multi-Turn Conversations | 117–127 | 117–127 |
| 7 | Evaluating Retrieval-Augmented Generation | 128–145 | 128–145 |
| 8 | Evaluating Tool Use and Complex Agents | 146–163 | 146–163 |
| 9 | Continuous Integration and Deployment for LLM Agents | 164–177 | 164–177 |
| 10 | Interfaces for Human Review | 178–197 | 178–197 |
| 11 | Data Analysis for Traces | 198–204 | 198–204 |
| 12 | Improving LLM Agents | 205–223 | 205–223 |

Ch 5 (Implementing Automated Evaluators): Defining the Right Metrics (What to Measure) 91/91 · Implementing Metrics (How to Measure) 95/95 · Writing LLM-as-Judge Prompts 96/96 · Data Splits for Designing and Validating LLM-as-Judge 100/100 · Iterative Prompt Refinement for the LLM-as-Judge 101/101 · When to Stop Refining 102/102 · If Alignment Stalls 102/102 · Estimating True Success Rates with Imperfect Judges 103/103 · Step 1: Measure Judge Accuracy 104/104 · Step 2: Observe Raw Success Rate 104/104 · Step 3: Correct the Observed Success Rate 104/104 · Step 4: Quantify Uncertainty with a Bootstrap 105/105 · Python Code for Estimating Success Rates 107/107 · Optional: Group-wise Metrics for Evaluating Multiple Outputs 112/112 · Common Pitfalls 113/113 · Putting It Together 115/115

Ch 7 (Evaluating Retrieval-Augmented Generation): Overview 129/129 · Synthetically Generating Query-Answer Pairs 131/131 · Creating Harder Synthetic Queries 133/133 · Filtering Synthetic Questions 134/134 · Metrics for Retrieval Quality 135/135 · Precision@k and Recall@k 135/135 · Mean Reciprocal Rank 136/136 · Normalized Discounted Cumulative Gain (NDCG@k) 137/137 · Evaluating and Optimizing Chunking Strategies 139/139 · Tuning Chunk Size and Overlap 140/140 · Other Chunking Approaches 141/141 · Evaluating Generation Quality 142/142 · Common Pitfalls 143/143 · Putting It Together 144/144

### Hands-On Large Language Models — chapter headings only

| Ch | Title | Printed | PDF |
|---|---|---|---|
| 1 | An Introduction to Large Language Models | 3–36 | 25–58 |
| 2 | Tokens and Embeddings | 37–72 | 59–94 |
| 3 | Looking Inside Large Language Models | 73–110 | 95–132 |
| 4 | Text Classification | 111–136 | 133–158 |
| 5 | Text Clustering and Topic Modeling | 137–166 | 159–188 |
| 6 | Prompt Engineering | 167–198 | 189–220 |
| 7 | Advanced Text Generation Techniques and Tools | 199–224 | 221–246 |
| 8 | Semantic Search and Retrieval-Augmented Generation | 225–258 | 247–280 |
| 9 | Multimodal Large Language Models | 259–288 | 281–310 |
| 10 | Creating Text Embedding Models | 289–322 | 311–344 |
| 11 | Fine-Tuning Representation Models for Classification | 323–354 | 345–376 |
| 12 | Fine-Tuning Generation Models | 355–390 | 377–412 |

### An Illustrated Guide to AI Agents — chapter headings only (printed = null; no folios in PDF)

| Ch | Title | Printed | PDF |
|---|---|---|---|
| 1 | Introduction | null (no folio in PDF) | 15–49 |
| 2 | Large Language Models | null (no folio in PDF) | 50–121 |
| 3 | Reasoning Large Language Models | null (no folio in PDF) | 122–186 |
| 4 | Memory | null (no folio in PDF) | 187–238 |
| 5 | Tool Usage, Learning, and Protocols | null (no folio in PDF) | 239–296 |
| 6 | Planning and Reflection | null (no folio in PDF) | 297–346 |
| 7 | Evaluating Agents | null (no folio in PDF) | 347–380 |
| 8 | Multi-Agent Systems | null (no folio in PDF) | 381–425 |
| 9 | Multi-Modal Understanding | null (no folio in PDF) | 426–500 |
| 10 | Code Agents and Code LLMs | null (no folio in PDF) | 501–547 |

Chapter-number note for the Illustrated Guide: PDF bookmarks number the chapters 1–10 with
part dividers I (PDF 14) and II (PDF 380) counted separately; chapter PDF starts below are
bookmark pages (Ch 1 PDF 15 … Ch 10 PDF 501).
