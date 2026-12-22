<div align="center">

# PermitFlow

### Deterministic Municipal Plan-Check, Building Code Preemption & Jira Resubmittal Gate

**Verify plumbing hydraulics, yard drainage slopes, fire separation, and sheet citations deterministically inside Jira, Confluence, Rovo, and Atlassian MCP. Never guessed by an AI.**

[![Build & Test CI](https://github.com/Aarush-bigO/-Permitflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Aarush-bigO/-Permitflow/actions/workflows/ci.yml)
[![Atlassian Forge](https://img.shields.io/badge/Atlassian-Forge_nodejs24.x-0052CC?style=for-the-badge&logo=atlassian&logoColor=white)](https://developer.atlassian.com/platform/forge/)
[![Runs on Atlassian](https://img.shields.io/badge/Runs_on_Atlassian-Zero_External_Egress-1F845A?style=for-the-badge)](https://developer.atlassian.com/platform/forge/runs-on-atlassian/)
[![Rovo & MCP](https://img.shields.io/badge/Rovo-Agent_%2B_Skill_%2B_MCP-6554C0?style=for-the-badge)](https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-mcp/)
[![Vitest](https://img.shields.io/badge/Vitest-30%2F30_Passing-2EA44F?style=for-the-badge)](#quick-start--verification)
[![License: MIT](https://img.shields.io/badge/License-MIT-0F172A?style=for-the-badge)](LICENSE)

<br />

> **Built for Atlassian Codegeist 2026**  
> **Category:** Apps for Specialized Industries · **Bonus Track:** Best App with Atlassian MCP  
> **Builder:** Aarush Bharti ([@Aarush-bigO](https://github.com/Aarush-bigO))

<br />

<img src="docs/screenshots/01_Home.png" alt="PermitFlow Hero and Live ADU Plan-Check Desk" width="100%" />

</div>

---

## Live Deployments & Judge Links

| Deliverable | Platform / Runtime | Status | Link |
| :--- | :--- | :---: | :--- |
| **Live Jira Cloud App** | Atlassian Forge (`production`, `v2.0.0`) | Live | **[Open on Jira Cloud](https://aarushbharti2005-1797890735679.atlassian.net/jira/apps/e2465cb3-b3aa-4331-890e-bf8b2ffaa5b9/9eb6dd6e-71b6-4c11-9bff-f5ad8ed31824)** |
| **Forge App ID** | Atlassian Developer Console | Verified | `ari:cloud:ecosystem::app/e2465cb3-b3aa-4331-890e-bf8b2ffaa5b9` |
| **Source Repository** | GitHub (`main`) | Public | **[github.com/Aarush-bigO/-Permitflow](https://github.com/Aarush-bigO/-Permitflow)** |
| **Judge Guide** | 5-Minute Walkthrough | Ready | **[JUDGES.md](JUDGES.md)** |

---

## The Problem

Getting a small backyard Accessory Dwelling Unit (ADU) approved in California routinely takes **4 to 6 months** across 2 to 4 city review cycles. Plan-check resubmittals bounce because:
- Plumbing sheets omit Drainage Fixture Unit (DFU) capacity or water-meter sizing proof.
- Site plans miss positive foundation drainage slopes (`5%` landscape / `2%` hardscape).
- Covered patios near property lines miss 1-hour fire-rated soffit details.
- Responses cite unindexed or non-existent drawing pages, or omit design-professional stamps.

**PermitFlow** turns Atlassian Jira and Confluence into a **deterministic AEC compliance control plane** so contractors, architects, and city reviewers catch and fix every code issue before resubmitting.

---

## Live Product Showcase

### 1. Interactive Review Loop & Guided Workflow

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/02_Showcase_Loop.png" alt="PermitFlow 4-Stage Review Loop" width="100%" />
      <p align="center"><sub><b>4-Stage Review Loop:</b> Inspects 15 plan sheets, runs building code math, drafts cited findings, and locks Jira until 100/100.</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/03_How_It_Works.png" alt="How PermitFlow Works Modal" width="100%" />
      <p align="center"><sub><b>4 Simple Steps & CA Standards:</b> Built-in California ADU height, size, setback, and impact-fee exemption guide.</sub></p>
    </td>
  </tr>
</table>

### 2. Dual-Role Workspace & Live Security Shields

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/04_Select_Role.png" alt="City Reviewer and Contractor Role Selection" width="100%" />
      <p align="center"><sub><b>Dual-Role Workspace:</b> Shared live state for City Reviewers and Contractors on Permit J25-434 (1232 N Jefferson St).</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/05_Checklist.png" alt="Live Checklist with Input Shield and Sheet Blocker" width="100%" />
      <p align="center"><sub><b>Checklist & Input Shields:</b> Blocks prompt injection, rejects fake sheet citations (Z99), and normalizes sheet IDs.</sub></p>
    </td>
  </tr>
</table>

### 3. Deterministic Calculators, Tamper-Evident Ledger & Signed Proof

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/06_Calculators.png" alt="Live Plumbing, Grading and Fire Calculators" width="100%" />
      <p align="center"><sub><b>Live Code Calculators:</b> Real-time CPC Table 702.1 DFU, CRC R401.3 yard slopes, and CRC R302.1 fire soffit checks.</sub></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/07_Sheets_And_History.png" alt="15-Sheet Index and HMAC-SHA256 Audit Ledger" width="100%" />
      <p align="center"><sub><b>Sheets & Tamper-Evident History:</b> 15-sheet index, Jira Live Sync, and HMAC-SHA256 + per-event nonce audit chain.</sub></p>
    </td>
  </tr>
</table>

<div align="center">
  <img src="docs/screenshots/08_Final_Packet_Proof.png" alt="Final Packet Changes and Proof with in-toto Signed JSON" width="100%" />
  <p><sub><b>Final Packet & Signed Proof:</b> Readiness reaches 100/100, Jira approval unlocks, and PermitFlow exports a unified revision diff, policy rules, and downloadable <code>in-toto</code> Statement v1 proof JSON to Confluence.</sub></p>
</div>

---

## System Architecture

```mermaid
flowchart LR
  subgraph Core["Pure TypeScript Engine (src/engine/ - Zero LLM Math)"]
    E1["CPC 702.1 DFU & Meter Margin"]
    E2["CRC R401.3 Corner Grading Slopes"]
    E3["CRC R302.1 Fire & §66314 Rules"]
    E4["Gov. Code §§66310-66342 Preemption"]
    E5["15-Sheet Citation & HMAC-SHA256 Chain"]
    E6["Zod + json-rules-engine + jsdiff + in-toto"]
  end

  subgraph Forge["Atlassian Forge Runtime (src/forge/ - Zero External Egress)"]
    SQL["@forge/sql (MySQL + Auto Migration)"]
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

### Permit Closure & Jira Gate Flow

```mermaid
sequenceDiagram
  actor GC as Contractor / Architect
  participant UI as PermitFlow Custom UI
  participant Engine as Deterministic TS Engine
  participant SQL as Forge SQL + HMAC Ledger
  participant Jira as Jira Workflow Validator
  participant Conf as Confluence Dossier

  GC->>UI: Enter drain, slope, fire & sheet fixes
  UI->>Engine: Validate Zod schema, shields & code math
  Engine-->>UI: Readiness score + blockers (e.g. 0/100)
  UI->>SQL: Append HMAC-SHA256 + nonce event
  GC->>Jira: Attempt transition to Ready for Resubmittal
  Jira->>Engine: Run permitflow-resubmit-gate
  alt Blockers > 0
    Jira-->>GC: Transition Blocked (lists exact failing items)
  else Readiness == 100/100
    Jira-->>GC: Transition Unlocked
    GC->>Conf: Publish Response Letter, Diff & in-toto Proof
  end
```

---

## Key Capabilities & Engineering Checks

| Module / Standard | Deterministic Verification Implemented | Output & Gate Behavior |
| :--- | :--- | :--- |
| **Plumbing Hydraulics** (`plumbingHydraulic.ts`) | **CPC Table 702.1** DFU sums (`water_closet=4`, `shower=2`, `lavatory=1`, `kitchen_sink=2`, `clothes_washer=3`), `3"`/`4"`/`6"` drain capacity (`42` / `216` / `620` DFU), `>= 2%` slope, meter GPM margin, and `Gov. Code § 66324(d)/(e)` rules. | Flags capacity overflows, undersized `5/8"` meters, and missing Sheet `A1` routing/POC callouts as blockers. |
| **Grading & Drainage** (`gradingDrainage.ts`) | **CRC R401.3** vertical step-down from Finished Floor Elevation (`FFE`) to `NE/NW/SE/SW` corners over run distance, enforcing **`>= 5%` landscape** and **`>= 2%` hardscape** fall + `"FOR REFERENCE ONLY"` note. | Catches foundation ponding or shallow fall per corner deterministically. |
| **Fire Separation** (`fireSeparation.ts`) | **CRC R302.1 Table R302.1(1)** (`< 3 ft`, `3-5 ft`, `>= 5 ft`), covered patio projection distance, `5/8" Type X` 1-hr underside soffit detail, opening limits (`0%` / `<= 25%`), and `Gov. Code § 66314(d)(12)` sprinkler isolation. | Prevents misapplying sprinkler exemptions to bypass passive 1-hour fire-rating details. |
| **State Preemption Audit** (`statePreemption.ts`) | **Gov. Code §§ 66310-66342** + Placentia `Ord. O-2025-05` audit: `<= 750 sq ft` impact-fee exemption (`§ 66311.5`), `<= 800 sq ft` floor (`§ 66323`), `4 ft` setback ceiling, height limits (`16/18/20/25 ft`), owner-occupancy preemption, 15-day completeness & 60-day clocks, and `2025 CBC` cycle notices. | Surfaces statutory conflicts and municipal review SLA clocks automatically. |
| **Workflow & Citation Gate** (`closureGate.ts`, `workflowValidator.ts`) | Cross-checks all cited sheets against the active **15-sheet Placentia manifest (`CS..T-3`)**, checks **B&P Code `5536.1 / 5802 / 6735`** stamps & **ASCE 7-16 §30.11** patio bracing, and computes a **`0-100` Readiness Score**. | Native **`jira:workflowValidator`** blocks transition to `Ready for Resubmittal` while blockers > `0`. |
| **Security & Tamper Ledger** (`security.ts`, `attestation.ts`) | Scans untrusted text for instruction overrides, `<IMPORTANT>`/`<SYSTEM>` spoofing, XSS, and hidden zero-width Unicode smuggling (`SECURITY_GUARD_REFUSED`), validates inputs with **Zod** (`schemas.ts`), wraps raw quotes in `untrustedDataOnly`, and signs every event in an **HMAC-SHA256 + per-event nonce** chain plus an **`in-toto` Statement v1** attestation. | One-click **Test Tamper Shield** catches ledger forgery or nonce replay immediately. |
| **Declarative Rules & Revision Diff** (`declarativeRules.ts`, `dossierDiff.ts`) | Evaluates auditable, zero-`eval` JSON building-code rules via **`json-rules-engine`** and computes unified line-by-line review diffs via **`jsdiff`**. | Shows cities exact **Before vs After** changes and downloadable proof JSON inside `Final Packet`. |

---

## Exposed `rovo:mcp` & `rovo:agent` Tools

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
├── docs/screenshots/               # Live product screenshots for GitHub & Devpost
├── manifest.yml                    # Forge modules, scopes, sql, realtime, rovo:mcp/agent/skill
├── skills/permit-code-auditor/     # Rovo Skill + 41 CA HCD / Placentia / building-code guides
├── src/
│   ├── index.ts                    # Forge entrypoint barrel
│   ├── engine/                     # Pure deterministic TypeScript physics, preemption & gate core
│   └── forge/                      # @forge/sql, @forge/realtime, Jira/Confluence, TWG, Validator & Rovo
├── static/ui/                      # React 18 + Vite Custom UI (@forge/bridge)
├── tests/                          # Deterministic unit, 50-seed fuzz, E2E, & embedded-repo tests
├── scripts/forge.sh                # Node v24 LTS Forge CLI wrapper
├── JUDGES.md                       # < 5-minute step-by-step Codegeist judge guide
└── ATTRIBUTIONS.md                 # MIT license & third-party open-source credits
```

---

## Quick Start & Verification

Requirements: **Node.js `22.23.4+` or `24.x` LTS**.

```bash
git clone https://github.com/Aarush-bigO/-Permitflow.git
cd -Permitflow

# Install root backend/test deps and Custom UI deps
npm run setup

# Run TypeScript check, build React Custom UI, and execute all 30 Vitest specs
npm run build
```

`npm run test` executes **4 test suites (30 tests)**:
- [tests/engine.test.ts](tests/engine.test.ts): CPC DFU & meter calculations, CRC R401.3 positive/ponding slopes, CRC R302.1 fire zones, California state preemption rules, hallucinated sheet citation rejection (`Z99`), prompt-injection + zero-width Unicode defense, SHA-256 chain tamper verification, and Placentia `J25-434` lifecycle.
- [tests/endToEnd.test.ts](tests/endToEnd.test.ts): Direct/`{ payload }` action unwrapping, `jira:workflowValidator` transition blocking vs pass-through, `avi:jira:updated:issue` sub-task completion sync, Jira sub-task preservation on reconciliation, and all 6 Rovo/MCP tools with `asUser()` checks.
- [tests/fuzzAndManifest.test.ts](tests/fuzzAndManifest.test.ts): **50-seed randomized engineering fuzz sweep**, fixture monotonicity invariants, **100-event SHA-256 chain audit**, and `manifest.yml` zero-egress / Rovo limit / handler-export invariants.
- [tests/embeddedRepos.test.ts](tests/embeddedRepos.test.ts): Zod schema validation, `json-rules-engine` policy evaluation, `jsdiff` unified revision diff, `in-toto` Statement v1 attestation, and HMAC-SHA256 + per-event nonce replay protection.

---

## License & Attributions

Released under the [MIT License](LICENSE). See [ATTRIBUTIONS.md](ATTRIBUTIONS.md) for third-party open-source (`Zod`, `json-rules-engine`, `jsdiff`, `in-toto`, `CrossBeam`) and public municipal dataset credits.
