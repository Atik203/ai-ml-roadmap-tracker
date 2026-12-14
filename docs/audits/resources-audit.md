# Resources Audit — FINAL phase

> **Superseded in part (updated 2026-12-15):** findings below were fixed in the deep-audit pass — see `docs/audits/deep-audit-2026-12-14.md` for current status.

- **Date:** 2026-12-14 (+06:00)
- **Repo:** `E:\ROADMAP\ai-ml-roadmap-tracker` (origin `Atik203/ai-ml-roadmap-tracker`, branch `main`)
- **Scope:** `content/month-*/week-*.json` → `tasks[].resources[]` (32 week files, 1,059 tasks, 430 resource references).
- **Method:** Python `urllib` HEAD, fallback GET `Range: bytes=0-1023`, Chrome UA, 15 s timeout, 8 threads; longer-timeout second pass for non-200s. Browser-grade re-checks via donsetch `web_fetch` (`must_contain`/`focus`) for bot-protected samples and all YouTube videos. `labPath` checked on disk and via authenticated GitHub MCP `get_file_contents` (`ref=refs/heads/main`). REPORT-ONLY: no content/code edited.

## Totals by status class

Denominator: 372 references carry a URL; 192 unique URLs. The remaining 58 references have `url: null` (rendered “link pending”: 27 dataset, 29 local-book/your-copy, 2 docs) and are excluded from URL status counts — they are placeholders, not dead links.

| Class | Unique URLs | % of 192 | References | Interpretation |
|---|---:|---:|---:|---|
| 200 OK | 37 | 19.3% | 83 | Live |
| 403 bot-protection | 150 | 78.1% | 165 | All 150 = LeetCode (see note); browser-verified sample resolves |
| 404 dead (confirmed) | 2 | 1.0% | 28 | IELTS PDFs — replacements below, both HEAD 200 |
| Timeout / connection-reset (urllib) | 3 | 1.6% | 96 | British Council; **browser-verified live**, not dead |
| Other (3xx–5xx, DNS/TLS err never classified dead) | 0 | 0% | 0 | — |

By kind (unique URLs): leetcode 150, docs 18, local-book 10, ielts 8, youtube 6.

## Confirmed-dead links (ONLY 404 / title-mismatch)

No title mismatches were found (YouTube 6/6 and LeetCode spot-fetch 8/8 matched). Two unique URLs are confirmed dead, plus one generated-link path (labPath) that is dead on disk and on `main`.

| # | Current URL / path (dead) | Task id(s) | Correct replacement | Evidence |
|---|---|---|---|---|
| 1 | `https://ielts.org/cdn/Guides/ielts-writing-band-descriptors.pdf` (HTTP 404) | 14 refs: `m2-w5-d4-ielts-writing-t2`, `m2-w7-d4-ielts-writing-t2`, `m3-w9-d4-ielts-writing-t2`, `m3-w11-d4-ielts-writing-t2`, `m4-w13-d4-ielts-writing-t2`, `m4-w15-d4-ielts-writing-t2`, `m5-w17-d4-ielts-writing-t2`, `m5-w19-d4-ielts-writing-t2`, `m6-w21-d4-ielts-writing-t2`, `m6-w23-d4-ielts-writing-t2`, `m7-w25-d4-ielts-writing-t2`, `m7-w27-d4-ielts-writing-t2`, `m8-w29-d4-ielts-writing-t2`, `m8-w31-d4-ielts-writing-t2` | `https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-writing-band-descriptors.pdf` | urllib HEAD → 404 for current, **HEAD 200** for replacement (2026-12-14 re-check). Replacement is already live in-corpus (4 refs, e.g. Month 1). Web search (`site:ielts.org …`, 2023-05-03) ranks it #1 titled “IELTS Writing band descriptors”. Official `ielts.org` domain. |
| 2 | `https://ielts.org/cdn/Guides/ielts-writing-key-assessment-criteria.pdf` (HTTP 404) | 14 refs: `m2-w6-d4-ielts-writing-t2`, `m2-w8-d4-ielts-writing-t2`, `m3-w10-d4-ielts-writing-t2`, `m3-w12-d4-ielts-writing-t2`, `m4-w14-d4-ielts-writing-t2`, `m4-w16-d4-ielts-writing-t2`, `m5-w18-d4-ielts-writing-t2`, `m5-w20-d4-ielts-writing-t2`, `m6-w22-d4-ielts-writing-t2`, `m6-w24-d4-ielts-writing-t2`, `m7-w26-d4-ielts-writing-t2`, `m7-w28-d4-ielts-writing-t2`, `m8-w30-d4-ielts-writing-t2`, `m8-w32-d4-ielts-writing-t2` | `https://ielts.org/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-writing-key-assessment-criteria.pdf` | urllib HEAD → 404 for current, **HEAD 200** for replacement. Web search (`site:ielts.org …`) ranks replacement #1 titled “IELTS Writing key assessment criteria” (2023-05-03, “Page 1 of 4 … IELTS.org”). Official `ielts.org` domain. |
| 3 | Generated notebook link path `labs/month-01/week-04/04-numpy-mlp.ipynb` (does not exist) | 4 refs: `m1-w4-d1-lab-step1-forward-ce-backward`, `m1-w4-d2-lab-step2-gradient-check`, `m1-w4-d3-lab-step3-train-mnist-plot`, `m1-w4-d4-lab-step4-pytorch-reproduction-report` (`content/month-01/week-04.json`) | `labs/month-01/week-04/01-numpy-mlp.ipynb` | Content `labPath` ≠ disk (see §4). Authenticated GitHub MCP on `main`: `04-numpy-mlp.ipynb` → rejected “does not exist”; `01-numpy-mlp.ipynb` → downloaded OK (SHA `356a68f9…`). That path feeds all three links in `components/TaskCard.tsx` (GitHub blob L94, Colab L103, raw `.ipynb` L112), so all three are broken for these 4 tasks until fixed. |

Fix shape for #1–#2 is identical: replace the `/cdn/Guides/` prefix with `/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/` (old path segment retired; filename unchanged).

## Bot-protection note (403s and timeouts are NOT dead)

- **LeetCode — 150/150 unique URLs returned uniform 403 to `urllib`** (even canonical `two-sum/`), i.e. bot filtering, not per-slug 404s. Browser-grade `web_fetch` re-check of a sample of 8 (including the 3 tricky slugs in §3) returned `ok:true` with the exact expected problem title for 8/8. Classified **403 bot-protection, presumed live**. Residual risk: a 403 alone cannot prove every one of the remaining 142 slugs exists (a bogus slug would also be masked); slug-pattern script (§3) gives 147/150 exact-kebab + 3 explained canonical forms, so expected error count is ~0. No URL changes recommended from the 403 class.
- **British Council IELTS — 3 unique URLs (96 refs) timed out / `WinError 10054` under `urllib`** on both passes, but `web_fetch` returned `ok:true` with matching titles: “Free IELTS Practice and Sample Tests | British Council IELTS” (hub), “Free IELTS Academic Reading Practice Tests & Sample Tasks”, “Free IELTS Academic Speaking Practice – Mock Speaking Tests”. Classified **urllib-unreachable / bot-slow, browser-live — explicitly not dead**. No change.
- **Private-repo 404s:** unauthenticated fetches of `github.com/Atik203/ai-ml-roadmap-tracker` blob URLs would 404 for a private repo regardless of file existence. Those were **not** counted as dead; `main` existence was judged only via authenticated GitHub MCP (§4), which cleanly separates the one genuinely missing path from private-repo masking.

## YouTube resources (check 2)

6 unique watch URLs, 7 references, all HTTP 200 under `urllib`. Actual title + channel verified via `web_fetch` (`must_contain`) — **6/6 match their labels** (no title-mismatch dead links).

| Video | Actual title (channel, duration) | Label matches? | startSec/endSec |
|---|---|---|---|
| `EuBBz3bI-aA` | Machine Learning Fundamentals: Bias and Variance (StatQuest with Josh Starmer, 6:36) | Yes | none/none — OK |
| `fSytzGwwBVw` | Machine Learning Fundamentals: Cross Validation (StatQuest with Josh Starmer, 6:04) | Yes | none/none — OK |
| `4jRBRDbJemM` | ROC and AUC, Clearly Explained! (StatQuest with Josh Starmer, 16:17) | Yes | none/none — OK |
| `VMj-3S1tku0` | The spelled-out intro to neural networks and backpropagation: building micrograd (Andrej Karpathy, 2:25:52 = 8,752 s) | Yes (micrograd) | 0→2400 and 4800→7140: end>start, both ends within duration — OK |
| `TCH_1BHY58I` | Building makemore Part 2: MLP (Andrej Karpathy, 1:15:39 = 4,539 s) | Yes | 0→3600 within duration — OK |
| `kCc8FmEb1nY` | Let's build GPT: from scratch, in code, spelled out. (Andrej Karpathy, 1:56:20 = 6,980 s) | Yes | none/none despite label “60 min assigned slice” — see P2 |

Timestamp sanity across **all** resources: 0 cases of `endSec ≤ startSec`, 0 negative values.

## LeetCode slugs (check 3)

- 165 references, 150 unique slugs. Script check (slug = kebab of the “LeetCode - \<problem\>” label): 147/150 exact. The 3 apparent mismatches are **correct canonical LeetCode slugs with abbreviated labels**, all browser-verified:
  - `two-sum-ii-input-array-is-sorted/` (`m1-w3-d1-dsa-two-sum-ii-input-array-is-sorted`) — full title “Two Sum II - Input Array Is Sorted” (#167).
  - `lowest-common-ancestor-of-a-binary-search-tree/` (`m3-w11-d1-dsa-lowest-common-ancestor-of-a-binary-search-tree`) — label abbreviates “BST”.
  - `powx-n/` (`m7-w28-d5-dsa-powx-n-optional`) — canonical slug drops punctuation; full title “Pow(x, n)” (#50).
- Spot-fetch (required 5, done 8): `contains-duplicate`, `two-sum`, `valid-anagram`, `median-of-two-sorted-arrays`, `powx-n`, `lowest-common-ancestor-of-a-binary-search-tree`, `two-sum-ii-input-array-is-sorted`, `encode-and-decode-strings` — each returned the exact problem title. **True slug errors: 0.** Optional P2: expand the 3 abbreviated labels to the full canonical titles so a naive kebab check passes.

## labPath integrity (check 4)

- 158 task references → 32 unique `labPath` values; **31/32 exist on disk**, 1 missing = `labs/month-01/week-04/04-numpy-mlp.ipynb` (4 tasks; replacement `01-numpy-mlp.ipynb` exists on disk and is currently the sole orphan notebook — 32 `.ipynb` on disk, exactly one unreferenced, the correct file for the broken path).
- Link generation (`components/TaskCard.tsx`, `lib/content.ts` `GITHUB_REPO=https://github.com/Atik203/ai-ml-roadmap-tracker`): GitHub `…/blob/main/<labPath>` (L94), Colab `https://colab.research.google.com/github/Atik203/ai-ml-roadmap-tracker/blob/main/<labPath>` (L103), raw download `…<labPath>?raw=true` (L112). Pattern is consistent; only the one wrong path propagates.
- GitHub MCP authenticated sample on `main` (`get_file_contents`, 6 required + 2 controls) — all 6 exist and downloaded: `labs/month-01/week-01/01-diagnostic.ipynb` (`2508bce6…`), `labs/month-02/week-05/01-tensor-dataloader.ipynb` (`3557f1e8…`), `labs/month-03/week-09/01-tokenizer-dataprep.ipynb` (`6e91f21e…`), `labs/month-04/week-13/01-prompt-model-comparison.ipynb` (`b25ff036…`), `labs/month-07/week-25/01-containerized-serving.ipynb` (`454bb142…`), `labs/month-08/week-32/04-final-review.ipynb` (`5b238aa7…`). Negative control `04-numpy-mlp.ipynb` rejected as nonexistent; positive control `01-numpy-mlp.ipynb` downloaded (`356a68f9…`).

## Books (check 5)

- **O’Reilly:** 3 unique library URLs, **all 200** (13 refs): Geron *Hands-On ML* `9798341607972` (11 refs), *Fluent Python 2nd* `9781492056348`, *Database Internals* `9781492040330`.
- **Manning:** 7 unique URLs, **all 200** (8 refs): 5 `livebook.manning.com` chapter URLs (Raschka LLM-from-scratch Ch2–5, Reasoning Ch2) + *Domain-Specific Small Language Models* book page under both `manning.com` (1 ref) and `www.manning.com` (2 refs) — same target, duplicate host spelling (P2 canonicalisation only; both live).
- All other non-LeetCode live domains verified 200 in-corpus include `pytorch.org`, `scikit-learn.org`, `scipy.org`, `opentelemetry.io`, `owasp.org`, `huggingface.co`, `terraform` (HashiCorp Developer), `writeandimprove.com`, `britishcouncil.org` (browser, §note), Abseil SWE book, MLflow, vLLM, Evidently, pgvector (GitHub), Made With ML.

## Prioritized fix list

### P0 — confirmed dead, fix now (2 URL strings + 1 path string)

1. Replace `https://ielts.org/cdn/Guides/ielts-writing-band-descriptors.pdf` → `…/cdn/ielts-downloadable-assets/ielts-guidance-and-support/ielts-guides/ielts-writing-band-descriptors.pdf` (14 tasks, Months 2–8 odd weeks).
2. Replace `https://ielts.org/cdn/Guides/ielts-writing-key-assessment-criteria.pdf` → same new prefix (14 tasks, Months 2–8 even weeks). Both replacements HEAD-200 verified.
3. Change `labPath` in `content/month-01/week-04.json` (tasks `m1-w4-d1…d4-lab-step*`): `labs/month-01/week-04/04-numpy-mlp.ipynb` → `labs/month-01/week-04/01-numpy-mlp.ipynb`. One string fixes GitHub, Colab and download links for 4 tasks; no file rename/move needed.

### P1 — none

No other confirmed-dead or title-mismatch URLs. The 403/timeout classes are bot-protection with browser confirmation; changing them would be churn.

### P2 — polish / residual assurance (no dead links)

1. Expand 3 abbreviated LeetCode labels to canonical full titles (Two Sum II …, Lowest Common Ancestor of a Binary Search Tree, Pow(x, n) is already correct) so slug↔label checks are mechanical. URLs unchanged.
2. YouTube label clarity: micrograd segments are written `0:00-0:40` / `1:20-1:59` but encode 0–2400 s / 4800–7140 s (i.e. 0:00–40:00 and 1:20:00–1:59:00) — rewrite labels in full `h:mm:ss` to avoid a mm:ss misreading. Add `startSec/endSec` for the GPT “60 min assigned slice” (`kCc8FmEb1nY`), currently null.
3. Canonicalise the Manning duplicate: pick `www.manning.com/books/domain-specific-small-language-models` (or bare host) for all 3 refs.
4. Optional assurance: browser-fetch the remaining 142 LeetCode slugs (sample was 8/8) if a full existence proof is ever required; `urllib` 403s can never provide it.
5. Optional: the 58 `url:null` “link pending” chips (datasets generated in-lab, “your copy” local books) are intentional offline placeholders — leave, or hide the chip where no link will ever exist.
