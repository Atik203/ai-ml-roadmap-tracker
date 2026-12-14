# Week 30 - Production case study lab report

## Question & setup
Packaging setup: pure-python file/text generators in `02-production-case-study.ipynb`; seed 42; packager scans `labs/month-06|07` on this tree (placeholders when absent); no external calls
Capstone packaged (TODO - yours): repo/path, deployed demo link (sanitized), reviewer name:
Headline claims (TODO - yours): claim -> baseline + metric + n + cost + evidence path, one row per claim:

## Baseline vs changed metric
Metric for this week: evidence completeness | clarity (reviewer-scored 1-5, yours) | follow-up survival (your rehearsals)

| Run | Configuration | Evidence completeness | Clarity (1-5) | Follow-up survival | Note |
|---|---|---|---|---|---|
| 1 | Baseline: feature list with screenshots | demo checklist scored in notebook (yours: ) | | | no baseline, no failure = marketing |
| 2 | Change one variable: evidence-mapped 10-slide outline + scored completeness | | | | packager counts in SUMMARY_W30 |
| 3 | Test report + postmortem rendered (yours filed) | | | | cases counted; not-tested stated |
| 4 | 5-min and 15-min rehearsals + reviewer attack | | | attacks survived: _ / weakest slides: _ | |
| 5 | Repeat with fixed tree/seed | | | | |

Extra this week: 10-slide titles in order; test-report totals (pass/fail/blocked/not-run + pass rate) and defect list with severities; postmortem action count with owners+dates; weakest-claim slides from the packager

## Evidence checklist (roadmap kinds - path or "missing")
- [ ] baseline_metric: path/run id:
- [ ] measured_result (n + cost stated): path/run id:
- [ ] test_report (incl. not-tested + residual risk): path:
- [ ] postmortem (timeline/impact/root-cause/actions owner+date): path:
- [ ] cost_evidence: path/run id:
- [ ] latency_evidence: path/run id:
- [ ] failure_analysis (failure + fix, not a mention): path:

## Narrative rehearsal log (TODO - yours)
5-minute run: recording ref, budget adherence, follow-ups asked + survived:
15-minute run: recording ref, budget adherence, follow-ups asked + survived:
Reviewer attack notes (weakest claim, evidence shown or gap admitted, fix):

## Failure case (what broke, why, fix)
Roadmap examples: an unsupported claim, or a failure mentioned but not analysed. The incident in your postmortem, in two lines (full version filed/linked above):

## Done-when checklist
- [ ] Case study saved: baseline + one measured result, 10-slide structure, evidence paths on every claim
- [ ] Test report saved incl. what was not tested + residual risk
- [ ] Blameless postmortem saved (timeline/impact/root-cause/actions with owner + date; no person-blaming language)
- [ ] 5-minute and 15-minute versions rehearsed; follow-up survival recorded
- [ ] Reviewer attacked the weakest claim; gaps/fixes recorded
- [ ] One failure explained with fix (roadmap; e.g. unsupported claim, hidden failure, vanity metric, untraceable number)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W30 counts/budgets on re-run)

## Next step
