# PermitFlow — Zero-Egress AEC Plan-Check, Building Code Preemption & Resubmittal Gate for Atlassian Forge

Built for **Atlassian Codegeist 2026** (`Apps for Specialized Industries` + `Best App with Atlassian MCP` + `Best Agents` + `Best Teamwork Graph Integration`).

> **Deadlines, hydraulics, slopes, fire separation, and workflow locks verified deterministically in TypeScript — never guessed by an LLM.**

---

## Architecture (`Runs on Atlassian` — Zero External Egress, `$0` LLM Fees)

- **Deterministic Domain Core (`src/engine/`):**
  - `plumbingHydraulic.ts`: California Plumbing Code (**CPC Table 702.1**) DFU capacity, sewer slope (`>= 2%`), meter flow margins, and `Gov. Code § 66324(d)/(e)` rules.
  - `gradingDrainage.ts`: California Residential Code (**CRC R401.3**) corner elevations and slope checks (`>= 5%` landscape / `>= 2%` hardscape).
  - `fireSeparation.ts`: **CRC R302.1 Table R302.1(1)** `< 3 ft` / `3–5 ft` exterior wall & patio projection 1-hour fire rating + `Gov. Code § 66314(d)(12)` sprinkler rule.
  - `statePreemption.ts`: California ADU **Gov. Code §§ 66310–66342** + local Placentia (`Ord. O-2025-05`) preemption & 15-business-day / 60-day clock checks.
  - `closureGate.ts` & `security.ts`: 15-sheet manifest citation guard (refusing hallucinated sheet IDs), FIPS 180-4 SHA-256 tamper-evident audit chain, prompt-injection firewall (`SECURITY_GUARD_REFUSED`), and workflow gate score (`0–100`).
- **Native Forge Capabilities (`manifest.yml` & `src/forge/`):**
  - `@forge/sql` (`sql` + idempotent `migrationRunner` triggered on install queue + lazy init)
  - `@forge/realtime` (`publishGlobal` + `signRealtimeToken` scoped per project)
  - `jira:globalPage` + `jira:issuePanel` (React 18 + Vite Custom UI syncing Jira Light/Dark theme)
  - `jira:workflowValidator` (blocks transition to `Ready for Resubmittal` while engineering or stamp gates fail)
  - Bidirectional `avi:jira:updated:issue` trigger (auto-verifying correction items when spawned Jira discipline sub-tasks reach `Done`)
  - `rovo:agent` + `rovo:skill` (41 statutory reference markdown files in `skills/permit-code-auditor/references/`) + `rovo:mcp` (6 deterministic tools) + Teamwork Graph (`asUser()`)

---

## Local Verification & Forge Deployment

```bash
# 1. Install, typecheck, run deterministic + 50-seed fuzz + manifest tests, and build Custom UI
npm install
npm run build

# 2. Authenticate Forge CLI (uses bundled Node v24 LTS via ./scripts/forge.sh)
./scripts/forge.sh login
./scripts/forge.sh developer-spaces list
./scripts/forge.sh register
./scripts/forge.sh site provision
./scripts/forge.sh lint
./scripts/forge.sh deploy
./scripts/forge.sh install
```

See [JUDGES.md](JUDGES.md) for the `< 5 minute` walkthrough and [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for `MIT` license and public municipal dataset attributions.
