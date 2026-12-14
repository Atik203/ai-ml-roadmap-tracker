# Week 28 - Canary release + rollback lab report

## Question & setup
Release setup: synthetic canary windows through `canary_sim.py`; seed 42; NO terraform apply / Docker build / cloud deploy in this lab
Artifact: build-once ID/digest + scan results (image/dependency/secret scan - checklist below) or "skeleton only, not built":
Guardrail assumptions (TODO - yours): canary %, min samples/window, error ceiling-or-factor, p95 factor, breach streak, promote criteria:

## Baseline vs changed metric
Metric for this week: deploy time | change-failure rate | MTTR

| Run | Configuration | Deploy time (min) | Change-failure rate | MTTR (min) | Canary decision | Note |
|---|---|---|---|---|---|---|
| 1 | Baseline: manual deploy, no canary (synthetic history unless yours) | 12.0 demo | 0.10 demo (2/20) | 14.5 demo ([8,14,11,25]) | n/a | replace with your pipeline numbers |
| 2 | Change one variable: 5% canary, healthy windows | | | | promote | |
| 3 | Change one variable: 5% canary, 2% errors vs 0.5% baseline | | | | rollback fires | roadmap worked example |
| 4 | Repeat with fixed seed / fixed windows | | | | | |

Extra this week: splitter observed share at 5% (and sticky-request check); minimum-samples hold on a tiny window; timed rollback drill (detect/decide/restore/verify components); migration expand/contract steps + point of no return

## Canary thresholds justification (TODO - yours)
Each threshold defended (user harm protected, false-rollback cost), borderline-window sensitivity (which choice flips promote/rollback), and the failed-rollback rehearsal + fix:

## Secret-scanning + release checklist
- [ ] No secret in image/Dockerfile/Terraform defaults/committed env; artifact/context scanned before push
- [ ] Image + dependency scan passed; pinned digest; SBOM recorded
- [ ] Secrets via runtime injection; least-privilege IAM; rotation recorded
- [ ] One immutable artifact staging -> canary -> full (never rebuilt between stages)
- [ ] Smoke tests + canary guardrails live before canary traffic; auto-rollback tested once
- [ ] Migration expand first, contract deferred; rollback drill timed, in runbook
- [ ] Terraform: one environment, remote state locked, plan reviewed (apply via PR/CI only - not in this lab)

## Failure case (what broke, why, fix)

## Done-when checklist
- [ ] One artifact scanned; staging smoke tests recorded
- [ ] 5% canary released; rollback trigger fired on synthetic breach; recovery timed
- [ ] Migration expand-contract plan written; rollback drill rehearsed (incl. one failure)
- [ ] Runbook written (detect/decide/restore/verify)
- [ ] One failure explained with fix (roadmap; e.g. irreversible migration, secret in image, untested rollback)
- [ ] Fresh-clone/repro check passes (identical SUMMARY_W28 decisions on re-run)

## Next step
