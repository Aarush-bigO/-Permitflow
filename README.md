# PermitFlow — Municipal Plan-Check, Building Code Preemption & Resubmittal Gate for Atlassian Forge

**Zero-egress AEC permit governance natively inside Jira, Confluence, Rovo, Atlassian MCP, and Teamwork Graph: plumbing hydraulics, grading slopes, fire separation, state preemption, and workflow locks calculated deterministically in TypeScript—never guessed by an LLM.**

[![Build & Test CI](https://github.com/Aarush-bigO/-Permitflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Aarush-bigO/-Permitflow/actions/workflows/ci.yml)
[![Atlassian Forge](https://img.shields.io/badge/Atlassian-Forge_nodejs24.x-0052CC?logo=atlassian&logoColor=white)](https://developer.atlassian.com/platform/forge/)
[![Runs on Atlassian](https://img.shields.io/badge/Runs_on_Atlassian-Zero_External_Egress-1F845A)](https://developer.atlassian.com/platform/forge/runs-on-atlassian/)
[![Rovo & MCP](https://img.shields.io/badge/Rovo-Agent_%2B_Skill_%2B_MCP-6554C0)](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/)
[![Tests](https://img.shields.io/badge/Vitest-30_Passing-2EA44F)](#quick-start--verification-1-minute-local-build)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Built for **Atlassian Codegeist 2026** (**Apps for Specialized Industries** + **Best App with Atlassian MCP**, **Best Agents**, and **Best Teamwork Graph Integration**).

---

## Why PermitFlow Exists

Municipal building permits—especially California Accessory Dwelling Units (ADUs)—routinely bounce across 2–4 review cycles because plan-check responses lack code citations, site plans omit utility DFU proof or positive foundation drainage, patio covers inside the 5 ft fire-separation zone miss 1-hour assemblies, or designers cite unindexed sheet callouts.

**PermitFlow** turns Jira and Confluence into a **deterministic AEC compliance control plane**:

```mermaid
flowchart LR
  subgraph Core["Pure TypeScript Engine (src/engine/ — Zero LLM Math)"]
    E1["CPC 702.1 DFU & Meter Margin"]
    E2["CRC R401.3 Corner Grading Slopes"]
    E3["CRC R302.1 Fire & §66314 Rules"]
    E4["Gov. Code §§66310–66342 Preemption"]
    E5["15-Sheet Citation & SHA-256 Chain"]
  end

  subgraph Forge["Atlassian Forge Runtime (src/forge/ — Zero External Egress)"]
    SQL["@forge/sql (MEDIUMTEXT + Auto Migration)"]
    RT["@forge/realtime (Signed Global Channel)"]
    VAL["jira:workflowValidator (Transition Lock)"]
    TRG["avi:jira:updated:issue (Auto-Verify Subtasks)"]
    TWG["Teamwork Graph (asUser Curated Query + JQL)"]
    CONF["Confluence REST v2 Dossier Publisher"]
  end

  subgraph Surface["Human & AI Surfaces"]
    UI["Custom UI (jira:globalPage + jira:issuePanel)"]
    ROVO["rovo:agent + rovo:skill (41 Code Guides)"]
    MCP["rovo:mcp (6 Verified MCP Tools)"]
  end

  Core --> Forge
  Forge --> UI
  Core --> ROVO
  Core --> MCP
```

---

## Key Capabilities & Engineering Checks

| Module / Standard | Deterministic Verification Implemented | Output & Gate Behavior |
| :--- | :--- | :--- |
| **Plumbing Hydraulics** (`plumbingHydraulic.ts`) | **CPC Table 702.1** DFU sums (`water_closet=4`, `shower=2`, `lavatory=1`, `kitchen_sink=2`, `clothes_washer=3`), `3"`/`4"`/`6"` drain capacity (`42` / `216` / `620` DFU), `>= 2%` slope, meter GPM margin, and `Gov. Code § 66324(d)/(e)` rules. | Flags capacity overflows, undersized `5/8"` meters, and missing Sheet `A1` routing/POC callouts as blockers. |
| **Grading & Drainage** (`gradingDrainage.ts`) | **CRC R401.3** vertical step-down from Finished Floor Elevation (`FFE`) to `NE/NW/SE/SW` corners over run distance, enforcing **`>= 5%` landscape** and **`>= 2%` hardscape** fall + `"FOR REFERENCE ONLY"` note. | Catches foundation ponding or shallow fall per corner deterministically. |
| **Fire Separation** (`fireSeparation.ts`) | **CRC R302.1 Table R302.1(1)** (`< 3 ft`, `3–5 ft`, `>= 5 ft`), covered patio projection distance, `5/8" Type X` 1-hr underside soffit detail, opening limits (`0%` / `<= 25%`), and `Gov. Code § 66314(d)(12)` sprinkler isolation. | Prevents misapplying sprinkler exemptions to bypass passive 1-hour fire-rating details. |
| **State Preemption Audit** (`statePreemption.ts`) | **Gov. Code §§ 66310–66342** + Placentia `Ord. O-2025-05` audit: `<= 750 sq ft` impact-fee exemption (`§ 66311.5`), `<= 800 sq ft` floor (`§ 66323`), `4 ft` setback ceiling, height limits (`16/18/20/25 ft`), owner-occupancy preemption, 15-day completeness & 60-day clocks, and `2025 CBC` cycle notices. | Surfaces statutory conflicts and municipal review SLA clocks automatically. |
| **Workflow & Citation Gate** (`closureGate.ts`, `workflowValidator.ts`) | Cross-checks all cited sheets against the active **15-sheet Placentia manifest (`CS..T-3`)**, checks **B&P Code `5536.1 / 5802 / 6735`** stamps & **ASCE 7-16 §30.11** patio bracing, and computes a **`0–100` Readiness Score**. | Native **`jira:workflowValidator`** blocks transition to `Ready for Resubmittal` while blockers > `0`. |
| **Security & Tamper Ledger** (`security.ts`, `attestation.ts`) | Scans untrusted text for instruction overrides, `<IMPORTANT>`/`<SYSTEM>` spoofing, XSS, and hidden zero-width Unicode smuggling (`SECURITY_GUARD_REFUSED`), validates inputs with **Zod** (`schemas.ts`), wraps raw quotes in `untrustedDataOnly`, and signs every event in an **HMAC-SHA256 + per-event nonce** SHA-256 chain plus an **`in-toto` Statement v1** attestation. | One-click **Change Protection Test** catches ledger forgery or nonce replay immediately. |
| **Declarative Rules & Revision Diff** (`declarativeRules.ts`, `dossierDiff.ts`) | Evaluates auditable, zero-`eval` JSON building-code rules via **`json-rules-engine`** and computes unified line-by-line review diffs via **`jsdiff`**. | Shows cities exact **Before vs After** changes and downloadable proof JSON inside `Final Packet`. |

---

## How PermitFlow Targets the Codegeist 2026 Criteria & Bonuses

- **Technological Implementation (#1 Tie-Breaker):** Combines **11 Forge capabilities** inside one cohesive app (`jira:globalPage`, `jira:issuePanel`, `jira:workflowValidator`, `@forge/sql` with `migrationRunner` install queue + lazy init, `@forge/realtime` signed `publishGlobal`/`subscribeGlobal`, `avi:jira:updated:issue` bidirectional trigger, `rovo:agent`, `rovo:skill`, `rovo:mcp`, Teamwork Graph `asUser()`, and Confluence v2 API)—with **`0` external egress (`Runs on Atlassian`)** and **`$0` `@forge/llm` token billing**.
- **Design (#2 Tie-Breaker):** One unified React 18 + Vite Custom UI syncing Jira Light/Dark theme (`view.theme.enable()`), pre-seeded out of the box with a **60-second Placentia Permit `J25-434` walkthrough** (zero manual setup), 1-click Jira parent/discipline task spawning, live `@forge/realtime` updates, and 1-click Confluence Dossier export.
- **Atlassian MCP (`rovo:mcp`) + Rovo Agent & Skill:** Exposes the exact 6 deterministic actions over `https://mcp.atlassian.com/forge/<appId>` alongside **41 bundled California ADU & Placentia regulatory guides** in `skills/permit-code-auditor/references/`.

### Exposed `rovo:mcp` & `rovo:agent` Tools

| Tool Key | Verb | Purpose |
| :--- | :---: | :--- |
| `audit-permit-cycle` | `GET` | Returns readiness score, active gate blockers, valid plan sheets, SHA-256 chain status, and `untrustedDataOnly` correction wording. |
| `verify-plumbing-dfu` | `GET` | Reads saved project plumbing specs (or overrides) and computes CPC Table 702.1 DFU & water-meter margins. |
| `verify-grading-drainage` | `GET` | Computes CRC R401.3 corner elevation drops and landscape/hardscape slope percentages. |
| `verify-fire-separation` | `GET` | Evaluates CRC R302.1 fire-separation distances, opening caps, and Gov. Code § 66314(d)(12) sprinkler rules. |
| `resolve-correction-item` | `UPDATE` | Verifies cited sheet IDs against the 15-sheet manifest, screens against prompt injection, updates Forge SQL, and broadcasts over `@forge/realtime`. |
| `generate-resubmittal-dossier` | `GET` | Composes the full citation-backed Response Letter, Design Professional Scope Matrix, and Compliance Report in Markdown. |

---

## Repository Structure

```text
├── .github/workflows/ci.yml        # Automated Node 24 CI (typecheck, UI build, 30 tests)
├── manifest.yml                    # Forge modules, scopes, sql, realtime, rovo:mcp/agent/skill
├── skills/permit-code-auditor/     # Rovo Skill + 41 CA HCD / Placentia / building-code guides
├── src/
│   ├── index.ts                    # Forge entrypoint barrel
│   ├── engine/                     # Pure deterministic TypeScript physics, preemption & gate core
│   └── forge/                      # @forge/sql, @forge/realtime, Jira/Confluence, TWG, Validator & Rovo
├── static/ui/                      # React 18 + Vite Custom UI (@forge/bridge)
├── tests/                          # Deterministic unit, 50-seed fuzz, E2E handler & manifest tests
├── scripts/forge.sh                # Node v24 LTS Forge CLI wrapper
├── JUDGES.md                       # < 5-minute step-by-step Codegeist judge guide
└── ATTRIBUTIONS.md                 # MIT license & public municipal dataset credits
```

---

## Quick Start & Verification (`< 1 Minute` Local Build)

Requirements: **Node.js `22.23.4+` or `24.x` LTS**.

```bash
git clone https://github.com/Aarush-bigO/-Permitflow.git
cd -Permitflow

# Install root backend/test deps and Custom UI deps
npm run setup

# Run TypeScript check, build React Custom UI, and execute all 30 Vitest specs
npm run build
```

### Verification & Tests

`npm run test` executes **3 test suites (24 tests)**:
- [tests/engine.test.ts](tests/engine.test.ts) (`13` tests): CPC DFU & meter calculations, CRC R401.3 positive/ponding slopes, CRC R302.1 fire zones, California state preemption rules, hallucinated sheet citation rejection (`Z99`), prompt-injection + zero-width Unicode defense, SHA-256 chain tamper verification, and Placentia `J25-434` lifecycle.
- [tests/endToEnd.test.ts](tests/endToEnd.test.ts) (`5` tests): Direct/`{ payload }` action unwrapping, `jira:workflowValidator` transition blocking vs pass-through, `avi:jira:updated:issue` sub-task completion sync, Jira sub-task preservation on reconciliation, and all 6 Rovo/MCP tools with `asUser()` checks.
- [tests/fuzzAndManifest.test.ts](tests/fuzzAndManifest.test.ts) (`6` tests): **50-seed randomized engineering fuzz sweep**, fixture monotonicity invariants, **100-event SHA-256 chain audit**, and `manifest.yml` zero-egress / Rovo limit / handler-export invariants.

---

## Deploy to Atlassian Cloud (Free 90-Day Rovo Demo Site)

```bash
# Authenticate once with Atlassian API token (uses bundled Node 24 wrapper if available, or `forge` directly)
./scripts/forge.sh login
./scripts/forge.sh register
./scripts/forge.sh site provision
./scripts/forge.sh lint
./scripts/forge.sh deploy
./scripts/forge.sh install
```

For full interactive testing steps inside Jira, Rovo, Confluence, and external MCP clients (including enabling tools under **Atlassian Administration → Apps → Sites → Connected apps**), see [JUDGES.md](JUDGES.md).

---

## License & Attributions

Released under the [MIT License](LICENSE). See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for third-party open-source and public municipal dataset notices.
