# First Five Books — Index

Bibliographic metadata only (title/author/edition/ISBN from title & copyright pages;
chapter/section headings and page numbers from PDF bookmarks and printed tables of
contents). No body text was copied.

**Page convention:** PDF pages are 1-based (first page of the file = 1).
`printedPage = pdfPage − pdfPageOffset` for every entry in `books.json`.

## Edition check vs roadmap expectations

| Book | Expected | Found on title/copyright page | ISBN | Verdict |
|---|---|---|---|---|
| Hands-On Machine Learning with Scikit-Learn and PyTorch — Aurélien Géron | 2025 edition | First edition of the PyTorch edition, **Oct 2025** (copyright ©2026) | 979-8-341-60798-9 | ✅ Match (the 2025-release PyTorch edition; ©2026 line is on the copyright page) |
| Essential Math for Data Science — Thomas Nield | 2022 | First edition, Jun 2022 (©2022) | 978-1-098-10293-7 | ✅ Match |
| Tidy First? — Kent Beck | 2023 | First edition, **Oct 2023** (copyright ©2024) | 978-1-098-15124-9 | ⚠️ Minor: release year matches (2023); copyright year printed is 2024 |
| Build a Large Language Model (From Scratch) — Sebastian Raschka | 2024 | First edition (**©2025**, Manning) | 9781633437166 | 🚩 **MISMATCH**: found copy is the ©2025 edition, not 2024 (PDF file itself was produced Aug 2024) |
| Practical Statistics for Data Scientists — Bruce, Bruce & Gedeck | 2e 2020 | Second edition, May 2020 (©2020) | 978-1-492-07294-2 | ✅ Match |

Roadmap chapter-number cross-check: Géron chapters 1–19 are all present with the
expected numbering (Ch 10 is the PyTorch chapter "Building Neural Networks with
PyTorch"; Ch 15 is "Transformers for Natural Language Processing and Chatbots").
Raschka chapters 1–7 plus appendices A–E are all present.

## Page offsets (printed folio → PDF page)

| Book | Offset (pdf − printed) | Method | Confidence |
|---|---|---|---|
| Géron | **30** | Printed TOC folios matched to PDF-bookmark pages — 349 entries agree on 30 | high |
| Nield | **16** | Printed TOC folios matched to bookmarks — all 129 matches agree on 16 | high |
| Beck | **24** | Printed TOC chapter folios vs bookmark pages — every chapter (33/33) agrees on 24 (e.g. Ch 1 printed 3 = PDF 27; Ch 29 printed 77 = PDF 101) | high |
| Raschka | **22** | Brief-contents folios vs bookmark pages — all 12 chapter/appendix starts agree on 22 (Ch 1 printed 1 = PDF 23; App. E printed 322 = PDF 344) | high |
| Bruce | **18** | Printed TOC folios matched to bookmarks — 200 entries agree on 18 (remaining diffs are duplicate "Further Reading" headings matched to the wrong instance) | high |

Notes: Géron Ch 17 ("Speeding Up Transformers") has no sub-bookmarks in the PDF —
it spans only printed 693–694 (PDF 723–724). `buyMonth` in `books.json` reconciled
against the roadmap buy table (p. v): Géron 1, Nield 2, Beck 2, Raschka 3, Bruce 3.

## Month-1-relevant sections

### Géron — Ch 1–6, 9 (full section lists in `books.json`)

| Ch | Title | Printed | PDF |
|---|---|---|---|
| 1 | The Machine Learning Landscape | 3–40 | 33–70 |
| 2 | End-to-End Machine Learning Project | 41–106 | 71–136 |
| 3 | Classification | 107–134 | 137–164 |
| 4 | Training Models | 135–178 | 165–208 |
| 5 | Decision Trees | 179–194 | 209–224 |
| 6 | Ensemble Learning and Random Forests | 195–220 | 225–250 |
| 9 | Introduction to Artificial Neural Networks | 285–316 | 315–346 |

Ch 9 section starts (printed / PDF): From Biological to Artificial Neurons 286/316 ·
The Perceptron 290/320 · The Multilayer Perceptron and Backpropagation 294/324 ·
Building and Training MLPs with Scikit-Learn 300/330 · Hyperparameter Tuning
Guidelines 308/338.

### Essential Math (Nield) — W1–W2 math

- **Vectors / matrices (Ch 4, printed 109–146, PDF 125–162):** What Is a Vector?
  110/126 · Adding and Combining Vectors 114/130 · Scaling Vectors 116/132 · Span
  and Linear Dependence 119/135 · Linear Transformations 121/137 · Matrix Vector
  Multiplication 124/140 · Matrix Multiplication 129/145 · Determinants 131/147 ·
  Special Types of Matrices 136/152 · Eigenvectors and Eigenvalues 142/158.
- **Derivatives / gradients / optimization:** Limits 22/38 · Derivatives 24/40 ·
  Partial Derivatives 28/44 · The Chain Rule 31/47 (Ch 1); Gradient Descent
  161/177 · Stochastic Gradient Descent 169/185 (Ch 5).
- **Probability / distributions:** Ch 2 (printed 41–62, PDF 57–78) — Probability Math
  44/60, Conditional Probability and Bayes' Theorem 47/63, Binomial Distribution
  51/67, Beta Distribution 53/69; plus The Normal Distribution 78/94 and The Central
  Limit Theorem 89/105 (Ch 3).

### Tidy First? (Beck) — small tidyings, coupling, when to tidy

Part I tidyings Ch 1–15: printed 3–34 (PDF 27–58), incl. Guard Clauses (Ch 1:
3–4/27–28), Dead Code, Reading Order, Extract Helper, One Pile.
When to tidy (Part II Ch 16–21: printed 35–56, PDF 59–80): Separate Tidying
35–38/59–62 · Chaining 39–42/63–66 · Batch Sizes 43–46/67–70 · Rhythm 47–48/71–72 ·
Getting Untangled 49–50/73–74 · First, After, Later, Never 51–56/75–80.
Coupling theory: Coupling (Ch 29) printed 77–80, PDF 101–104 · Coupling Versus
Decoupling (Ch 31) printed 85–88, PDF 109–112.

### Practical Statistics (Bruce) — sampling / metrics / A-B testing

- **Sampling (Ch 2, printed 47–86, PDF 65–104):** Random Sampling and Sample Bias
  48/66 · Selection Bias 54/72 · Sampling Distribution of a Statistic 57/75 · Central
  Limit Theorem 60/78 · The Bootstrap 61/79 · Confidence Intervals 65/83.
- **A/B testing (Ch 3):** A/B Testing printed 88 (PDF 106); Hypothesis Tests 91/109.
- **Classification metrics (Ch 5):** Evaluating Classification Models printed
  219 (PDF 237) · Confusion Matrix 221/239 · Precision, Recall, and Specificity
  223/241 · ROC Curve 224/242 · AUC 226/244 · Lift 228/246.
- **Regression (Ch 4):** Simple Linear Regression printed 141 (PDF 159) · Least
  Squares 148/166 · Multiple Linear Regression 150/168.
