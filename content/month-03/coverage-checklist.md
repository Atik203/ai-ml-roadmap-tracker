# Month 3 coverage checklist — Weeks 9–12

Proves every Theory item, Reading, Lab step, Setup, Baseline/Metric/Failure, Run table, Done-When item,
Checkpoint question, Software/Core thread, DSA problem, IELTS task, Interview-focus item and artifact from
PDF Weeks 9–12 (printed pp. 21–28) and the Month 3 practice sheets (DSA p. 29, IELTS p. 30) maps to ≥1 task
in `week-09.json` … `week-12.json`. Front matter used: Day 1–7 template (p. ii), deload rule (p. iv),
book chapter map (p. ix), Month 3 gate (p. 81).

## Allocation rules applied (assumptions)

- **Normal weeks (9–11):** Day 1 deep/free, Day 2 class, Day 3 class, Day 4 deep/free, Day 5 class,
  Day 6 review 2 h (DSA re-solve/error-log 45 + writing/speaking review 45 + mock/checkpoint 30),
  Day 7 rest (0 min). Focus-day blocks per p. ii: AI/ML 150, Software 30, Core 30, DSA 45,
  Writing/English 45. Unfilled block time = flex/buffer, **not tasked**. Software/Core are tasked
  3×/week (90 min each line) as in Months 1–2; the remaining block occurrences stay flex.
  Flagged AI/ML sub-block overruns: Day 1 = 170 (+20) every week (90-min main reading + theory + lab),
  W10 Day 2 = 160 (+10), W12 Day 3 = 160 (+10); every day total stays ≤ the 300-min ceiling
  (max 290; W12 Days 290/265/280/260).
- **Week 12 DELOAD (explicit assumption, p. iv):** Days 1–4 focus, **Day 5 = 2 h Month-3 gate/review**
  (gate task 90 + IELTS Speaking 30 = 120), Days 6–7 rest. No Day 6 review day in Week 12.
  DSA #5 sits on gate Day 5 as an **optional** 45-min task outside the 120-min gate block.
  IELTS Speaking sits inside the gate block at 30 min (timed 12 + review 18).
- **DSA:** exactly 1/focus day in PDF order, 5/week = 20. Every DSA task embeds the practice-sheet
  daily method in its `subSteps` (5 restate invariant/edge cases · 30 solve · 5 complexity aloud ·
  5 compare + log failure). Per-problem invariant/complexity are derived (sheet p. 29 states only the
  generic “state the invariant before coding / derive from the optimal solution”; see §P8).
- **IELTS:** 1/focus day in slot order (Writing T1 D1 · Listening D2 · Reading D3 · Writing T2 D4 ·
  Speaking D5), official minutes + review to fill the 45-min slot (Week 12 Speaking = 30 in gate block).
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
  (per brief; verified pages to be merged from `books.json` by the main agent). Assigned refs:
  raschka Ch 2 (W9), Ch 3 (W10), Ch 4 (W11), Ch 5 (W12); geron Ch 15 (W11). No nield/beck/bruce refs are
  tasked this month (no defensible assignment in the brief; theory/math `bookRef`s are null otherwise).
  Raschka Appendix A (Introduction to PyTorch) is mapped to W5, not Month 3, and is not tasked here (§P9).
- **External URLs verified by web search/fetch 2026-12-14:** Raschka Ch 2 Manning LiveBook (search,
  exact title “2 Working with text data”), Ch 3/4/5 Manning LiveBook (fetch, exact chapter titles);
  HF LLM Course Ch 1 `huggingface.co/learn/llm-course/en/chapter1/1` (fetch — “In this chapter you will
  learn … About the Transformer architecture”); Karpathy “Let’s build GPT: from scratch, in code, spelled
  out.” (`youtube.com/watch?v=kCc8FmEb1nY`, Andrej Karpathy, 1:56:20; **no segment timestamps tasked —
  the week page assigns none**, §P7); Reasoning Model Ch 2 (fetch, exact title “2 Generating text with a
  pretrained LLM”, Manning LiveBook). Geron Ch 15 reuses the O’Reilly book URL used in Months 1–2.
  LeetCode URLs use `https://leetcode.com/problems/<slug>/`.
- **Week-budget reconciliation:** `weekBudgetMinutes` uses the prescribed Month 3 set
  (read 150 · lab 300 · DSA 225 · IELTS 210 · software 90 · core 90 · review 120 · **buffer 150**), which
  sums to 1335 min (22.25 h) — 15 min over the PDF 22 h line, whose buffer is 135 (flagged in every week's
  `assumptions[]`/`budgetReconciliation[]`; set buffer to 135 for a strict 22 h sum). Planned tasks match
  the PDF `lab`/`dsa`/`software`/`core` lines exactly and the `review` line (W12: gate 90 inside the
  Day-5 block). Reading tasks sum to the PDF reading rows (W9 135, W10 150, W11 135, W12 135) and fall
  short of the uniform 150 line in W9/W11/W12 — the gap is flex/buffer, not tasked (§P2). IELTS slot-fill
  = 225 vs 210 line (+15) in W9–11; W12 IELTS = 210 exactly. `theory`+`math` = 120/wk are AI/ML-block
  study not itemised in the budget lines. Buffer is never a task. Per-week arithmetic is in each file's
  `budgetReconciliation`.

Task counts: W9 33 · W10 33 · W11 33 · W12 32 = **131 tasks**. Types overall: theory 20 · reading 8 ·
lab 20 · math 4 · software 12 · core-cs 12 · dsa 20 · ielts 20 · review 9 · gate 1 · rest 5.
Lab tasks carry the prescribed paths (`labs/month-03/week-09/01-tokenizer-dataprep.ipynb`,
`…/week-10/02-attention.ipynb`, `…/week-11/03-transformer-block.ipynb`,
`…/week-12/04-small-gpt.ipynb`).

---

## Week 9 — Text representations (PDF pp. 21–22) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (text → tokens → IDs → embeddings (batch,time,dim); tokenizer = model contract) | Week-level `goal`/`keyModel`; `m3-w9-d1-theory-1-3-bpe`, lab steps 2–3 |
| Theory 1.1 Cleaning (normalize only what the task needs; lowercasing destroys case-sensitive entities; record the choice) | `m3-w9-d3-theory-1-1-cleaning` (+ lab step 1 applies the choice via the reading; Day 3 by lab dependency, §P4) |
| Theory 1.2 Tokenization (word brittle / character long / subword balance) | `m3-w9-d2-theory-1-2-tokenization` (+ lab step 2) |
| Theory 1.3 BPE (repeatedly merge most frequent pair; vocab-size vs sequence-length trade-off) | `m3-w9-d1-theory-1-3-bpe` (+ lab step 1; scheduled Day 1 by lab dependency, §P4) |
| Theory 1.4 Embeddings (matrix maps IDs→vectors; tied weights save params; padding rows masked) | `m3-w9-d3-theory-1-4-embeddings` (+ lab step 3) |
| Theory 1.5 Context window (truncation/padding/masks decide what the model sees; truncated label / pad=EOS corrupt training) | `m3-w9-d4-theory-1-5-context-window` (+ lab step 4) |
| Reading: Raschka Ch 2 Working with text (90) | `m3-w9-d1-read-raschka-ch2` (Manning URL verified) |
| Reading: HF course Ch 1 Transformer models (45) | `m3-w9-d2-read-hf-ch1` (verified URL) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Worked example (vocab 10,000 × dim 128 = 1.28M params; doubling vocab doubles table, shortens sequences) | `m3-w9-d2-math-vocab-coverage`; week-level `workedExample` |
| Checkpoint Q1: BPE vs word on unseen words · Q2: OOV token · Q3: padding/attention masks and the loss | `m3-w9-d1-theory-1-3-bpe` / `m3-w9-d2-theory-1-2-tokenization` / `m3-w9-d4-theory-1-5-context-window` (`checkpoint` fields) + `m3-w9-d6-review-mock-checkpoint` |
| Setup: IMDb subset or Shakespeare; 80/10/10; seed 42; one pinned tokenizer for train+eval | `m3-w9-d1-lab-step1-bpe-merge-loop` (details/resource); week-level `labSetup` |
| Lab 1: toy BPE merge loop; inspect merges | `m3-w9-d1-lab-step1-bpe-merge-loop` |
| Lab 2: tokenize corpus; compare word vs BPE sequence lengths | `m3-w9-d2-lab-step2-tokenize-compare` |
| Lab 3: embedding + classifier one epoch; nearest neighbours | `m3-w9-d3-lab-step3-embedding-classifier` |
| Lab 4: padding masks; padded positions must not affect the loss | `m3-w9-d4-lab-step4-padding-masks` |
| Lab 5: tokenizer card (corpus/vocab/special tokens/limits) (+ write-up) | `m3-w9-d5-lab-step5-tokenizer-card-writeup` |
| Baseline: TF-IDF + linear classifier · Metric: accuracy/F1, mean tokens/sequence, vocab coverage · Failure: OOV text, label loss via truncation, tokenizer mismatch train/eval (+ Learn failure modes: pad=EOS, unmasked padding embeddings) | Lab steps 3/5 (baseline trained step 3, compared step 5) `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (1 baseline · 2 change one variable · 3 repeat fixed seed) | Lab 1 (baseline posture + pinned tokenizer/seed), lab 5 (baseline-vs-changed table + fresh-clone) |
| Done 1: artifact saved · 2: baseline/changed metric · 3: one failure explained · 4: fresh-clone passes | All four in `m3-w9-d5-lab-step5-tokenizer-card-writeup` (`doneWhen`) |
| Lab write-up (one page: question/setup; baseline vs changed; one failure+fix; what at 10x) | `m3-w9-d5-lab-step5-tokenizer-card-writeup` (write-up substep) |
| Production note: version tokenizer with model, store its hash | Lab steps 2/5 (pinned version + hash substep); week-level `productionNote` |
| Software: document upload + processing API contract for a small RAG lab | `m3-w9-d1-software-upload-contract` · `m3-w9-d3-software-processing-contract` · `m3-w9-d5-software-contract-tests` |
| Core CS: HTTP lifecycle, TLS purpose, API pagination, rate-limit concepts | `m3-w9-d2-core-cs-http-lifecycle-tls` · `m3-w9-d4-core-cs-pagination` · `m3-w9-d5-core-cs-rate-limiting` |
| Interview ×5: Explain BPE · Compare word/character/subword · Debug serving tokenizer drift · Measure tokens/coverage · Design preprocessing pipeline | `m3-w9-d6-review-mock-checkpoint` (1 outline substep each; 3 full + 2 stretch) + tasks in week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 10 — Attention from first principles (PDF pp. 23–24) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (`Attention(Q,K,V)=softmax(QK^T/√dk+M)V`) | Week-level `goal`/`keyModel`; `m3-w10-d1-theory-1-1-qkv`, `m3-w10-d2-theory-1-2-scaled-dot-product` |
| Theory 1.1 Queries/keys/values (Q=XWq etc.; score matrix compares every query with every key) | `m3-w10-d1-theory-1-1-qkv` (+ lab step 1) |
| Theory 1.2 Scaled dot product (QK^T/√dk keeps softmax gradients alive) | `m3-w10-d2-theory-1-2-scaled-dot-product` (+ math, lab steps 1–2) |
| Theory 1.3 Softmax and masking (row-wise softmax; -inf before softmax) | `m3-w10-d3-theory-1-3-softmax-masking` (+ lab step 3) |
| Theory 1.4 Causal mask (position t cannot see t+1…; wrong dtype/shape leaks silently) | `m3-w10-d3-theory-1-4-causal-mask` (+ lab step 3; both Day 3 by dependency, §P4) |
| Theory 1.5 Multi-head (split dim, attend independently, concat, project Wo) | `m3-w10-d4-theory-1-5-multi-head` (+ lab step 4) |
| Reading: Raschka Ch 3 Coding attention (90) | `m3-w10-d1-read-raschka-ch3` (Manning URL verified) |
| Reading: Karpathy GPT video, attention in code (60) | `m3-w10-d2-read-karpathy-gpt-attention` (verified video URL; no timestamps tasked, §P7) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Math/worked example (3 tokens, dk=2: 3×3 scores, row softmax, ×V; causal mask ⇒ row 1 attends only to token 1) | `m3-w10-d2-math-attention-3x3`; week-level `workedExample` |
| Checkpoint Q1: why √dk · Q2: what the causal mask prevents · Q3: multiple heads vs one wider head | `m3-w10-d2-theory-1-2-scaled-dot-product` / `m3-w10-d3-theory-1-4-causal-mask` / `m3-w10-d4-theory-1-5-multi-head` (`checkpoint` fields) + `m3-w10-d6-review-mock-checkpoint` |
| Setup: synthetic sequences + tiny copy task; CPU enough; seq len 16–64; seed 42 | `m3-w10-d1-lab-step1-scaled-dot-product` (details); week-level `labSetup` |
| Lab 1: scaled dot-product attention in NumPy and PyTorch | `m3-w10-d1-lab-step1-scaled-dot-product` |
| Lab 2: verify vs `F.scaled_dot_product_attention` | `m3-w10-d2-lab-step2-verify-sdpa` |
| Lab 3: causal mask; future logits exactly zero weight | `m3-w10-d3-lab-step3-causal-mask-test` |
| Lab 4: multi-head attention; output shape = input shape | `m3-w10-d4-lab-step4-multi-head` |
| Lab 5: visualize one attention map; explain one head’s pattern (+ write-up) | `m3-w10-d5-lab-step5-visualize-writeup` |
| Baseline: mean pooling over tokens · Metric: copy-task loss, peak memory vs seq len · Failure: future leakage, NaN all-masked row (+ softmax wrong dim, mask dtype/shape, missing scaling, long-seq memory) | Lab steps 1/3/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 (mean-pooling baseline), lab 2 (reference as check), lab 5 (baseline-vs-changed + fresh-clone substep) |
| Done 1: attention notebook w/ shape annotations · 2: baseline/changed · 3: one failure · 4: fresh-clone | All four in `m3-w10-d5-lab-step5-visualize-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m3-w10-d5-lab-step5-visualize-writeup` (write-up substep) |
| Production note: cap sequence length, monitor attention memory (quadratic cost is a product decision) | Lab steps 3/5; week-level `productionNote`; `m3-w10-d2-core-cs-memory-allocation` |
| Software: typed API client + reliable loading/error states | `m3-w10-d1-software-typed-client` · `m3-w10-d3-software-loading-states` · `m3-w10-d5-software-error-states` |
| Core CS: memory allocation, concurrency hazards, synchronization review | `m3-w10-d2-core-cs-memory-allocation` · `m3-w10-d4-core-cs-concurrency-hazards` · `m3-w10-d5-core-cs-synchronization-review` |
| Interview ×5: Explain SDPA · Compare single/multi-head · Debug leaking mask · Measure memory/latency vs length · Design attention layer | `m3-w10-d6-review-mock-checkpoint` + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 11 — Transformer architecture (PDF pp. 25–26) · budget 22 h

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (pre-norm block, width preserved) | Week-level `goal`/`keyModel`; `m3-w11-d1-theory-1-2-residuals`, `m3-w11-d2-theory-1-3-layernorm` |
| Theory 1.1 Positional information (attention is permutation-invariant; sinusoidal/learned/rotary; IDs match tokenizer+padding) | `m3-w11-d3-theory-1-1-positional-info` (+ lab steps 1/3; Day 3 by dependency, §P4) |
| Theory 1.2 Residual connections (x+sublayer(x) direct gradient path; removal destabilizes deep stacks) | `m3-w11-d1-theory-1-2-residuals` (+ lab step 1; scheduled Day 1 by dependency, §P4) |
| Theory 1.3 Layer normalization (per token across features; pre-norm easier, post-norm needs warmup) | `m3-w11-d2-theory-1-3-layernorm` (+ labs 1–2/5) |
| Theory 1.4 Feed-forward layer (expand ~4d, nonlinearity, project back; most block params live here) | `m3-w11-d3-theory-1-4-feed-forward` (+ math, lab step 1) |
| Theory 1.5 Stacking (depth/width/heads trade capacity for memory; two layers suffice to learn mechanics) | `m3-w11-d4-theory-1-5-stacking` (+ labs 2/4) |
| Reading: Raschka Ch 4 Implementing a GPT (90) | `m3-w11-d1-read-raschka-ch4` (Manning URL verified) |
| Reading: Géron Ch 15 Transformers for NLP (45) | `m3-w11-d2-read-geron-ch15` (page fields null, §P9 note) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Math/worked example (d=512: ~4×512×512 attn + 2×512×2048 FF ≈ 3.1M before biases) | `m3-w11-d2-math-block-params`; week-level `workedExample` |
| Checkpoint Q1: why positional info · Q2: pre- vs post-norm · Q3: where most params live | `m3-w11-d3-theory-1-1-positional-info` / `m3-w11-d2-theory-1-3-layernorm` (+ lab step 5) / `m3-w11-d3-theory-1-4-feed-forward` (`checkpoint` fields) + `m3-w11-d6-review-mock-checkpoint` |
| Setup: Tiny Shakespeare/small char corpus; context 128; 2–4 layers; CPU or 1 GPU; seed 42 | `m3-w11-d1-lab-step1-pre-norm-block` (details); week-level `labSetup` |
| Lab 1: one pre-norm block, explicit shape checks | `m3-w11-d1-lab-step1-pre-norm-block` |
| Lab 2: stack two blocks; verify output shape at every stage | `m3-w11-d2-lab-step2-stack-two-blocks` |
| Lab 3: train character LM a few hundred steps | `m3-w11-d3-lab-step3-train-char-lm` |
| Lab 4: remove positional encoding; compare validation loss | `m3-w11-d4-lab-step4-remove-positional` |
| Lab 5: pre→post-norm switch; stability (+ diagram per lab title/artifact, + write-up) | `m3-w11-d5-lab-step5-postnorm-diagram-writeup` |
| Baseline: bigram char LM · Metric: val loss + perplexity + param count · Failure: shape drift, unstable post-norm, position IDs ignoring padding (+ missing residual, LN wrong dim, off-by-one positions, mask/padded-length mismatch) | Lab steps 2/3/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 3 (bigram baseline), lab 4 (one-variable ablation), lab 5 (post-norm change + fresh-clone) |
| Done 1: block implementation + diagram · 2: baseline/changed · 3: one failure · 4: fresh-clone | All four in `m3-w11-d5-lab-step5-postnorm-diagram-writeup` (`doneWhen`) |
| Lab write-up (one page) | `m3-w11-d5-lab-step5-postnorm-diagram-writeup` (write-up substep) |
| Production note: record context length, tokenizer, position scheme with checkpoint | Lab steps 1/5; week-level `productionNote` |
| Software: review DB migrations + server-side data fetching in Next.js | `m3-w11-d1-software-migration-review` · `m3-w11-d3-software-server-side-fetching` · `m3-w11-d5-software-migration-fetch-smoke` |
| Core CS: storage/indexing; relational vs vector indexes (high level) | `m3-w11-d2-core-cs-storage-indexing` · `m3-w11-d4-core-cs-relational-vs-vector-indexes` · `m3-w11-d5-core-cs-index-choice-applied` |
| Interview ×5: Explain block end-to-end · Compare pre/post-norm · Debug shape error in stack · Measure params/perplexity · Design small stack | `m3-w11-d6-review-mock-checkpoint` + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |

## Week 12 — Small GPT and generation (PDF pp. 27–28) · budget 22 h (DELOAD)

| Source item | Maps to task(s) |
|---|---|
| Why/Concept/Key model (`L=-(1/T)Σlog p(x_t\|x_<t)`; sample-append generation) | Week-level `goal`/`keyModel`; `m3-w12-d1-theory-1-1-next-token` |
| Theory 1.1 Next-token prediction (p(x_t\|x_<t) CE; teacher forcing ≠ autoregressive) | `m3-w12-d1-theory-1-1-next-token` (+ lab step 1) |
| Theory 1.2 Decoding (greedy repetitive; temperature sharpens/flattens; top-k/top-p cut tail) | `m3-w12-d2-theory-1-2-decoding` (+ math, lab steps 2/4) |
| Theory 1.3 KV cache (cache K/V, no prefix recompute; memory grows with context×batch) | `m3-w12-d3-theory-1-3-kv-cache` (+ lab step 3) |
| Theory 1.4 Perplexity (exp(mean CE); same-tokenizer comparisons only) | `m3-w12-d3-theory-1-4-perplexity` (+ math, lab steps 1/4) |
| Theory 1.5 Evaluation (held-out loss + sample quality + memorization check; copied text ≠ success) | `m3-w12-d4-theory-1-5-evaluation` (+ lab step 5) |
| Reading: Raschka Ch 5 Pretraining (90) | `m3-w12-d1-read-raschka-ch5` (Manning URL verified) |
| Reading: Reasoning Model Ch 2 Generating text with a pretrained LLM (45) | `m3-w12-d2-read-reasoning-ch2` (Manning URL verified; no `books.json` slug ⇒ `bookRef` null, §P9) |
| Read-with-purpose ×2 | Purpose-note substep in both reading tasks |
| Math/worked example (logits [2,1,0.5,0.1]: T=1 ≈ [0.57,0.21,0.13,0.09]; T=0.5 sharpens; top-k 2 cuts tail) | `m3-w12-d2-math-temperature-perplexity`; week-level `workedExample` |
| Checkpoint Q1: temperature effect · Q2: top-k vs top-p · Q3: KV cache contents/cost | `m3-w12-d2-math-temperature-perplexity` / `m3-w12-d2-theory-1-2-decoding` / `m3-w12-d3-theory-1-3-kv-cache` (`checkpoint` fields) + `m3-w12-d5-gate-month3-review` |
| Setup: Tiny Shakespeare char tokenizer; 2–4 layer GPT; context 128; seed 42; fixed prompts | `m3-w12-d1-lab-step1-train-small-gpt` (details/resource); week-level `labSetup` |
| Lab 1: train/load small GPT; record validation loss | `m3-w12-d1-lab-step1-train-small-gpt` |
| Lab 2: greedy / temperature / top-k / top-p decoding | `m3-w12-d2-lab-step2-decoding-strategies` |
| Lab 3: KV cache; tokens/sec with vs without | `m3-w12-d3-lab-step3-kv-cache-speed` |
| Lab 4: samples at three temperatures, same prompt (+ human rubric per Metric row) | `m3-w12-d3-lab-step4-temperature-samples` |
| Lab 5: memorization check via training prefixes (+ write-up) | `m3-w12-d4-lab-step5-memorization-writeup` |
| Baseline: bigram + greedy · Metric: val loss, perplexity, tokens/sec, human quality rubric · Failure: NaNs, repetition loops, leaked evaluation (+ train/inference mismatch, missing KV cache, over-random sampling, memorized text as quality) | Lab steps 1/3/4/5 `doneWhen`/`checkpoint`; week-level `labBaseline`/`labMetric`/`labFailure` |
| Run table (baseline/change-one/repeat-seed) | Lab 1 (bigram baseline), lab 3 (one changed variable: cache on/off), lab 5 (fresh-clone/repro) |
| Done 1: GPT experiment + generation demo + Month 3 oral/coding assessment · 2: baseline/changed · 3: one failure · 4: fresh-clone | Items 1–2/4 in `m3-w12-d4-lab-step5-memorization-writeup` (`doneWhen`); oral/coding assessment rehearsed/run in `m3-w12-d5-gate-month3-review` (assessment substep) |
| Lab write-up (one page) | `m3-w12-d4-lab-step5-memorization-writeup` (write-up substep) |
| Production note: log prompt/model version + sampling params for every response | Lab steps 2/4/5 (logging substeps); week-level `productionNote` |
| Software: Python model endpoint integrated with a small web app via a clear API boundary | `m3-w12-d1-software-endpoint-contract` · `m3-w12-d3-software-web-app-integration` · `m3-w12-d4-software-endpoint-smoke-test` |
| Core CS: sorting/searching complexity, process/thread behavior, API latency percentiles | `m3-w12-d2-core-cs-sorting-searching-complexity` · `m3-w12-d4-core-cs-process-thread-behavior` · `m3-w12-d4-core-cs-latency-percentiles` |
| Interview ×5: Explain next-token prediction · Compare top-k/top-p · Debug repetition · Measure tok/s + perplexity · Design generation endpoint | `m3-w12-d5-gate-month3-review` (outline substep + checkpoints) + week-level `interviewFocus[].taskIds` |
| Artifact / Minimum viable week | Week-level `artifact`/`minimumViableWeek` |
| Month 3 gate evidence (p. 81): attention implementation + small GPT experiment with tensor shapes, generation output, limitation note; tracker “Attention + small GPT”; pass-or-repair | `m3-w12-d5-gate-month3-review` (demo/evidence/decide substeps; tensor shapes via W10 notebook in the clean-checkout demo; limitation note via lab step 5 write-up) |
| Deload structure (p. iv): 4 focus days + 2 h gate + 2 rest days | Days 1–4 focus tasks; `m3-w12-d5-gate-month3-review` + `m3-w12-d5-ielts-speaking` (=120); `m3-w12-d6-rest`, `m3-w12-d7-rest` |

---

## Month 3 practice sheets (PDF pp. 29–30)

### DSA — 20 problems in PDF order (5/week, 1/focus day)

| Wk | # | Problem (level) | Day | Task ID |
|---|---|---|---|---|
| 9 Linked List & Trees | 1 | Linked List Cycle (Easy) | 1 | `m3-w9-d1-dsa-linked-list-cycle` |
| | 2 | Find the Duplicate Number (Medium) | 2 | `m3-w9-d2-dsa-find-the-duplicate-number` |
| | 3 | LRU Cache (Medium) | 3 | `m3-w9-d3-dsa-lru-cache` |
| | 4 | Merge k Sorted Lists (Hard) | 4 | `m3-w9-d4-dsa-merge-k-sorted-lists` |
| | 5 | Invert Binary Tree (Easy) | 5 | `m3-w9-d5-dsa-invert-binary-tree` |
| 10 Trees | 6 | Maximum Depth of Binary Tree (Easy) | 1 | `m3-w10-d1-dsa-maximum-depth-of-binary-tree` |
| | 7 | Diameter of Binary Tree (Easy) | 2 | `m3-w10-d2-dsa-diameter-of-binary-tree` |
| | 8 | Balanced Binary Tree (Easy) | 3 | `m3-w10-d3-dsa-balanced-binary-tree` |
| | 9 | Same Tree (Easy) | 4 | `m3-w10-d4-dsa-same-tree` |
| | 10 | Subtree of Another Tree (Easy) | 5 | `m3-w10-d5-dsa-subtree-of-another-tree` |
| 11 Trees | 11 | Lowest Common Ancestor of a BST (Medium) | 1 | `m3-w11-d1-dsa-lowest-common-ancestor-of-a-binary-search-tree` |
| | 12 | Binary Tree Level Order Traversal (Medium) | 2 | `m3-w11-d2-dsa-binary-tree-level-order-traversal` |
| | 13 | Binary Tree Right Side View (Medium) | 3 | `m3-w11-d3-dsa-binary-tree-right-side-view` |
| | 14 | Count Good Nodes in Binary Tree (Medium) | 4 | `m3-w11-d4-dsa-count-good-nodes-in-binary-tree` |
| | 15 | Validate Binary Search Tree (Medium) | 5 | `m3-w11-d5-dsa-validate-binary-search-tree` |
| 12 Trees & Tries | 16 | Kth Smallest Element in a BST (Medium) | 1 | `m3-w12-d1-dsa-kth-smallest-element-in-a-bst` |
| | 17 | Construct Binary Tree from Preorder and Inorder Traversal (Medium) | 2 | `m3-w12-d2-dsa-construct-binary-tree-from-preorder-and-inorder-traversal` |
| | 18 | Binary Tree Maximum Path Sum (Hard) | 3 | `m3-w12-d3-dsa-binary-tree-maximum-path-sum` |
| | 19 | Serialize and Deserialize Binary Tree (Hard) | 4 | `m3-w12-d4-dsa-serialize-and-deserialize-binary-tree` |
| | 20 | Implement Trie (Medium) | 5 gate (optional) | `m3-w12-d5-dsa-implement-trie` |

Practice-sheet method items: *before coding invariant/complexity/2 edge cases* → substep 1 of every DSA
task; *daily method 5/30/5/5 + log failure* → the 4 substeps of every DSA task; *after coding
reimplement hardest from memory* → Day 6 `m3-w9-d6-review-dsa-resolve`, `m3-w10-d6-review-dsa-resolve`,
`m3-w11-d6-review-dsa-resolve` / gate sample (W12, §P1); Day-6 writing/speaking review →
`m3-w9-d6-review-writing-speaking`, `m3-w10-d6-review-writing-speaking`, `m3-w11-d6-review-writing-speaking`;
Day-7 rest → `m3-w9-d7-rest`, `m3-w10-d7-rest`, `m3-w11-d7-rest`;
*re-solve one problem from two weeks earlier, timed, aloud* → Day 6 review (literal in M3:
W9←Reverse Linked List/W7 D5, W10←Add Two Numbers/W8 D5, W11←Invert Binary Tree/W9 D5;
W12 gate←Subtree of Another Tree/W10 D5, compressed, §P1/§P3); *20-minute pattern-tagged error log* →
Day 6 DSA-review substep 2 (20 min; W12 compressed into the gate, §P6); *DSA log row
(hardest/failure/re-solve)* → Day 6 `doneWhen` W9–W11, gate task W12. *Every-4th-week mixed set of 10* →
**partial §P1**.

### IELTS ladder — 20 tasks (official minutes; review fills the 45-min slot)

| Wk | Writing T1 (D1, 20m) | Listening (D2, 30m) | Reading (D3, 20m) | Writing T2 (D4, 40m) | Speaking (D5) |
|---|---|---|---|---|---|
| 9 | line graph → `m3-w9-d1-ielts-writing-t1` | S3 multiple choice → `m3-w9-d2-ielts-listening` | P2 matching → `m3-w9-d3-ielts-reading` | problem and solution → `m3-w9-d4-ielts-writing-t2` | Part 2 person (12m) → `m3-w9-d5-ielts-speaking` |
| 10 | pie chart → `m3-w10-d1-ielts-writing-t1` | S4 notes → `m3-w10-d2-ielts-listening` | P2 features → `m3-w10-d3-ielts-reading` | two-part question → `m3-w10-d4-ielts-writing-t2` | Part 2 place (12m) → `m3-w10-d5-ielts-speaking` |
| 11 | table → `m3-w11-d1-ielts-writing-t1` | S3 matching → `m3-w11-d2-ielts-listening` | P2 summary → `m3-w11-d3-ielts-reading` | opinion essay → `m3-w11-d4-ielts-writing-t2` | Part 2 object (12m) → `m3-w11-d5-ielts-speaking` |
| 12 | process diagram → `m3-w12-d1-ielts-writing-t1` | S4 table → `m3-w12-d2-ielts-listening` | P2 T/F/NG → `m3-w12-d3-ielts-reading` | discussion essay → `m3-w12-d4-ielts-writing-t2` | Part 2 event (12m, 30-min gate slot) → `m3-w12-d5-ielts-speaking` |

Ladder resources follow the sheet's Resource column (official samples / band descriptors /
assessment criteria / Write & Improve / four-skill mocks / reading practice / speaking mock),
reusing the Month 1–2 verified URLs. Ladder extras: *score every skill weekly on the same 1–9 band
sheet* → every IELTS task `doneWhen` + Day-6 band-sheet substep (`…-review-writing-speaking`;
Week 12: gate evidence substep, §P6); *Writing 150w/20m T1, 250w/40m T2 + writing checklist*
→ Writing tasks' review substeps/checkpoints; *rewrite one paragraph from feedback* → Day-6
rewrite substep (W9–W11; compressed in W12 gate, §P6); *speaking criteria + record 2-min long turn
weekly + fix one repeated error* → Speaking review substeps + Day-6 drill substep (W12: gate
evidence substep). Band-sheet blank template cells have no source values to map (learner-filled).

---

## Items NOT fully mapped / conflicts / partials

**U1 — Raschka Ch 1 “Understanding LLMs” (book map p. ix, W9): NOT tasked (conflict).**
The chapter map assigns Raschka Ch 1 to W9, but the Week 9 page's Read-and-connect list contains only
Raschka Ch 2 + HF Ch 1, no checkpoint implies Ch 1, and the map itself states “the week page gives the
assignment”. Followed the week page per brief; flagged in Week 9 `assumptions[]`. (Raschka Ch 2/3/4/5
and Géron Ch 15 map rows match the week pages and are tasked; all other map rows are `ref` or outside
Month 3.)

**P1 — Mixed set of 10 (every 4th week) + W12 re-solve: PARTIAL.** Sampled (10-min timed substep,
together with the two-weeks-earlier re-solve of Subtree of Another Tree) inside
`m3-w12-d5-gate-month3-review`; a full timed 10-problem set plus a full 25-min re-solve cannot fit the
2 h gate alongside the Month-3 demo/evidence/decision and oral/coding assessment, and are an optional
extension, not a tasked block (same treatment as Months 1–2 deloads).

**P2 — Reading shortfall, prescribed-buffer arithmetic, and Week 12 deload-vs-22 h tension (mapped,
flagged).** PDF reading rows sum below the uniform 150-min read line in W9/W11/W12 (135 each; W10 is
exactly 150). Two arithmetic tensions compound this: (a) the prescribed Month 3 budget set
(read 150 … buffer **150**) sums to 1335 min (22.25 h), 15 min over the PDF 22 h line whose buffer is
135 — `weekBudgetMinutes` follows the prescribed set and the discrepancy is flagged in every week's
`assumptions[]`/`budgetReconciliation[]` (set buffer to 135 for a strict 22 h sum; planned totals are
computed from tasks either way: W9 1305 · W10 1320 · W11 1305 · W12 1260); (b) Week 12's card budgets
22 h including a buffer line, while the deload cycle allows 4×5 h + 2 h = 22 h *before* buffer.
Planned tasks follow the PDF reading rows + deload structure; gaps are flex/buffer. Content coverage
is complete despite the arithmetic tensions.

**P3 — “Friday/Sunday” cadence labels: PARTIAL (label only).** Cycle days are not weekdays (p. ii).
Re-solve + 20-min error log sit on Day 6 review (the template's DSA 45 slot). The two-weeks-earlier
rule is literal throughout M3 (W9←W7 D5, W10←W8 D5, W11←W9 D5, W12 gate←W10 D5 compressed per §P1).

**P4 — Theory scheduled by lab dependency, not numeric order (mapped by content).** W9 teaches
1.3→1.2→1.1→1.4→1.5 and W11 teaches 1.2→1.3→1.1→1.4→1.5, because the same-day lab step needs that
theory first; W10 keeps numeric order but doubles Day 3 (1.3+1.4 before lab step 3); W12 keeps numeric
order (labs 3–4 share Day 3). All 20 theory items are tasked (5/week × 20 min) and prerequisites encode
the dependencies; flagged in each week's `assumptions[]`.

**P5 — AI/ML sub-block overruns (mapped, flagged).** Day 1 = 170 min (+20 over the 150-min sub-block)
in all four weeks (90-min main reading + 20-min theory + 60-min lab); W10 Day 2 = 160 (+10) and W12
Day 3 = 160 (+10, two labs + two theory tasks). Every day total stays ≤ the 300-min ceiling
(W9/W11 290/265/220/200/210 · W10 290/280/220/200/210 · W12 290/265/280/260, Day-5 gate block 120 +
optional DSA 45). Itemised in each `budgetReconciliation[]`.

**P6 — Week 12 review compression (PARTIAL).** The normal Day-6 writing-rewrite / speaking-fix /
band-sheet review has no Day 6 in a deload week; it is compressed into the gate task's evidence
substep (20 min incl. one rewritten paragraph + one speaking fix noted). Week 12 Speaking also runs
at 30 min inside the gate block (timed 12 + review 18) instead of the 45-min slot. Content (all five
IELTS tasks, band scoring) is present; the dedicated review *day* is deloaded away per p. iv.

**P7 — Karpathy segment timestamps: none tasked (source assigns none).** The Week 10 page assigns
“Let’s build GPT: attention in code (60 min)” with no segment timestamps. Per brief (timestamps only
if the task text specifies them), the resource carries `startSec`/`endSec` = null and the task directs
a 60-min attention-centred slice without inventing cue points. The video URL/title/channel/duration
were verified by web search/fetch (2026-12-14); the video's own chapter list was **not** converted
into tasked segments.

**P8 — DSA pattern/invariant table is generic in the source.** Practice sheet p. 29 lists only
“state the invariant before coding / derive [complexity] from the optimal solution” per week pattern
(Linked List & Trees; Trees; Trees; Trees & Tries). Each DSA task therefore states the correct
per-problem invariant and complexity target (derived from the optimal solution, as instructed) in
`details`/`checkpoint`. One derived choice to note: Subtree of Another Tree is targeted at the
standard O(n·m) worst-case match (serialization/KMP improves it; either is acceptable against the
sheet's “derive from the optimal solution” instruction, and the task states its target explicitly).

**P9 — Book-ref scope.** Only the assigned refs are attached (raschka Ch 2/3/4/5, geron Ch 15), all
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
Reasoning Model Ch 2 has no slug in `books.json` (slugs: geron, nield, beck, raschka, bruce), so its
`bookRef` is null and it is carried as a verified Manning LiveBook resource only. Raschka Appendix A
(Introduction to PyTorch) is mapped to W5 per p. ix and the brief — not tasked in Month 3 (belongs to
the Month 2 checklist). HF Ch 1 and the Karpathy video carry null `bookRef`s (not books in `books.json`).

No other Weeks 9-12 or Month-3 practice-sheet item was found unmapped.

**Resolution (main agent, 2026-12-14):** U1 (Raschka Ch. 1, chapter map p.ix -> W9) is now tasked
as optional task `m3-w9-d1-read-raschka-ch1` (20m skim, Day 1 total 310m = documented 10m flex
- Pages: merged from books.json (printed + PDF verified against purchased copies); sole exception Fluent Python Ch.1 pending purchased-copy audit.
`books.json` (21 of 22 refs filled; Fluent Python Ch. 1 deliberately pending). The 22h-vs-22.25h
budget-line tension is the roadmap's own rounding (buffer is untasked either way).
