# PermitFlow — Codegeist 2026 Judge Testing Guide (< 5 Minutes)

## Site Prerequisites
- An Atlassian Cloud site with **Jira Cloud** and **Rovo** enabled (Confluence Cloud optional — if absent, PermitFlow renders full Markdown resubmittal packets directly inside the app).
- **Zero API keys, zero external servers, zero paid `@forge/llm` billing** (`Runs on Atlassian`).

## 60-Second End-to-End Walkthrough

1. **Open PermitFlow Immediately (No Setup Required):**
   - Go to **Jira → Apps → PermitFlow Plan-Check Desk** (Global Page) *or* open any Jira issue and click **PermitFlow Compliance Gate** (Issue Panel).
   - It auto-loads a real public municipal plan-check scenario (**1232 N Jefferson St, Placentia CA — Permit J25-434, 2nd Review**).

2. **Observe Initial Blocked State (`Readiness Score < 30/100`):**
   - Review the failing deterministic engineering gates:
     - **CPC Table 702.1:** 3" drain line & missing utility routing on Sheet A1.
     - **CRC R401.3:** Corner elevations (`SE` ponding / shallow `NE` fall) & missing `"FOR REFERENCE ONLY"`.
     - **CRC R302.1:** Unrated covered landing patio soffit (`< 5 ft` property line) despite `Gov. Code § 66314(d)(12)` sprinkler exemption.
     - **B&P Code 5536.1 / ASCE 7-16 §30.11:** Missing patio brace/wind calcs & stamps.

3. **Test Live Calculators & Security Guards:**
   - Open **Engineering Calculators** tab and tweak drain size (`3"` vs `4"`) or corner elevations to verify deterministic math.
   - Open **Sheet Manifest & Audit Chain** tab and click:
     - **Test Prompt-Injection Attack** → observes `SECURITY_GUARD_REFUSED` written cleanly into the SHA-256 chain.
     - **Run SHA-256 Tamper Detection** → mutates event #1 in memory and catches tampering at sequence `#1`.
   - Try saving a resolution citing a fake sheet (`Z99`) → **Sheet Citation Guard** blocks it cleanly.

4. **Reconcile & Export Resubmittal Package:**
   - Click **Apply Verified Field Package** (or **Spawn Jira Tasks**, mark sub-tasks Done, and watch `issueUpdatedTrigger` + `@forge/realtime` update automatically!).
   - Watch **Readiness Score jump to `100/100`** (`READY TO RESUBMIT`).
   - Open **Confluence Dossier & MCP** tab and click **Generate & Publish Draft to Confluence**.
   - *(Optional Jira Workflow Validator test: in Project Settings → Workflows → Edit workflow, attach `PermitFlow Engineering & Citation Gate` to a transition on the bound Jira issue to observe Jira block transitions automatically until Readiness reaches `100/100`.)*

5. **Test Rovo Agent & Atlassian MCP (`rovo:mcp` + `rovo:skill`):**
   - **In Rovo Chat:** Open **PermitFlow Plan-Check Co-Pilot** and ask:
     - *"Audit permit J25-434 and list active gate blockers"*
     - *"Verify if a 4-inch drain handles 22 existing DFU plus a 12 DFU ADU"*
   - **External MCP Clients (Cursor / Claude Code / Antigravity / Rovo Studio):**
     1. Go to **Atlassian Administration → Apps → Sites → `<your-site>` → Connected apps**.
     2. Select **PermitFlow** (the Jira row) and click **Enable tools / Expose tools to MCP-compatible apps**.
     3. Connect to `https://mcp.atlassian.com/forge/<appId>` via OAuth 2.1.
