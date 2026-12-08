# Brief: apply the review triage's drafted doc lines (2026-12-08)

Sent by the lead to one general-purpose subagent, background, main checkout.

> Apply drafted documentation lines to the HSR framework's validation files. Read CLAUDE.md and AGENTS.md first (plain English;
> no blank lines inside tables; ledger rows in id order).
>
> Input: `<scratchpad>/triage-doc-lines.md` (drafted by the review-triage agent, one section per target file, each line tagged
> with a finding id); background framework/validation/review-triage-2026-12-08.md. Both review-triage branches are merged;
> Sunday's summon pull (NouSR 1f47b19) is reverted and held until the DH-IG2 clip.
>
> Apply them to assumptions.md, ledger.md, test-plan.md and the optional other files if clearly right. Skip the N1F-R2 prediction
> (already P47) and the triage summary row (already ledger 107; fold missing facts into it). New ledger rows take the next free id.
> Check every claim against the repo; fix or drop wrong ones and list them. Touch nothing under framework/nousr,
> framework/optimizer or tools/ (a detached run reads them); no builds or tests; do not commit.
> Report per file what was added or changed (by id) and what was skipped and why.

Outcome: applied and committed in 785d08e (lead added the AS2 / AS12 / ledger 106-107 fixes it flagged).
