# Agent briefs and the agent ledger (standards S9)

- **Briefs.** For multi-agent work, the lead saves each subagent's brief here as `<yyyy-mm-dd>-<job>.md` (the prompt as sent,
  then a line with the outcome and where the result went). A brief is how a later reader learns what the agent was told and
  what it was not; the conversation that sent it is not kept. When the job's work is merged or dropped, move the brief to
  `archived/` (plans rot unless pruned).
- **Agent ledger** (`agent-ledger.md`): one row per subagent job, kept short: date, job, branch / output, what the independent
  review or the lead found wrong afterwards, mutations caught. It tells the lead how much review a kind of job needs.
- Briefs never contain personal data, absolute home paths or account details beyond what CLAUDE.md already records; scratch
  paths are written as `<scratchpad>/...`.
