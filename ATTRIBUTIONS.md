# Third-Party Open-Source & Public Dataset Attributions

**PermitFlow** is an original Atlassian Forge TypeScript application built for Atlassian Codegeist 2026.

## Embedded Open-Source Libraries & Standards

PermitFlow embeds the following battle-tested, permissively licensed open-source packages and specifications while remaining **100% zero-egress** inside Atlassian Forge (`Runs on Atlassian`):

1. **CrossBeam Permits** (`mikeOnBreeze/cc-crossbeam`, ⭐303, MIT)
   - Repository: https://github.com/mikeOnBreeze/cc-crossbeam
   - Usage: Municipal ADU regulatory skill references (`skills/permit-code-auditor/references/`), Placentia `J25-434` public test fixture patterns (`src/engine/seedPlacentia.ts`), and daylight architectural UI design tokens/illustrations (`static/ui/`).
   - Copyright (c) 2026 Michael Brown.

2. **Zod** (`colinhacks/zod`, ⭐44,639, MIT)
   - Repository: https://github.com/colinhacks/zod
   - Usage: Runtime TypeScript schema validation for resolver inputs, plumbing/grading/fire specifications, and correction updates (`src/engine/schemas.ts`).

3. **json-rules-engine** (`CacheControl/json-rules-engine`, ⭐3,154, ISC)
   - Repository: https://github.com/CacheControl/json-rules-engine
   - Usage: Declarative, zero-`eval` JSON building-code and California ADU state preemption policy engine (`src/engine/declarativeRules.ts`).

4. **jsdiff** (`kpdecker/jsdiff`, ⭐9,236, BSD-3-Clause)
   - Repository: https://github.com/kpdecker/jsdiff
   - Usage: Unified line-by-line revision diffing between permit review cycles (`src/engine/dossierDiff.ts`).

5. **in-toto Attestation Framework** (`in-toto/attestation`, ⭐409, ITE-6 Statement v1)
   - Repository: https://github.com/in-toto/attestation
   - Usage: Standard `https://in-toto.io/Statement/v1` compliance attestation envelope bound to the permit's SHA-256 + HMAC-SHA256 audit chain head (`src/engine/attestation.ts`).

*(Additional cryptographic pattern inspiration: continuous HMAC-SHA256 + per-event nonce audit chaining and canonical reference normalization adapted from `Aarush-bigO/ReconIQ`.)*

## Public Government Sources Referenced

- California Department of Housing and Community Development (HCD), *Accessory Dwelling Unit Handbook* (Jan 2025 & Jan 2026 Addendum) & California Government Code §§ 66310–66342.
- City of Placentia Building Division, public ADU Submittal Requirements & 2nd-Review Plan Check Corrections (`1232 N Jefferson St`, public correspondence included in CrossBeam's MIT test-assets).
