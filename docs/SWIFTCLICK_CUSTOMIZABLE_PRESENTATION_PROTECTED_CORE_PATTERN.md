# SwiftClick architecture pattern — Customizable Presentation / Protected Core

**Recorded:** 2026-11-29  
**Status:** Proposed reusable **design-time** pattern, drawn from AI Workspace Organizer Mobile Companion. Not yet demonstrated across other SwiftClick products.  
**Project contract:** [Mobile Companion Customization Contract](AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_CUSTOMIZATION_CONTRACT.md).

## Principle
When a user or their AI session creates and maintains a companion app, let them adapt its look and experience **without destabilizing** source-of-truth data, security, integrations or interoperability. "Please don't break things" is not a technical design.

Three explicit surfaces:
- **Green — personalization:** palettes, themes, visuals, layout, copy and presentation. Usually safe through configuration/tokens.
- **Amber — bounded extension:** new views, filters, navigation, display adapters. Allowed if published behavioral contracts still pass.
- **Red — protected contracts:** data schemas, authentication, authorization, persistence, migrations, API formats, cross-product compatibility, privacy and original data identity. Version and test deliberate changes.

**Protected does not mean uneditable** for user-owned source code. It means separated modules, explicit interfaces, permission controls where enforceable, compatibility checks and rollback. Real access control must be enforced by the backend, not by a prompt.

## Design-phase checklist for future SwiftClick products
1. Define source-of-truth ownership and the user-controlled customization surface.
2. Inventory external contracts and risks if users or their AI sessions change them.
3. Publish green/amber/red boundaries and versioned adapter/API contracts.
4. Isolate sensitive code/data and supply sanitized fixtures plus negative tests.
5. Verify a benign restyling and run integration/security tests afterward.
6. Specify migration/version negotiation, backup/rollback and failure messages.
7. Reassess the pattern per product; it is not a mandate to use a particular sync stack.

## Potential applications (illustrative, not commitments)
- **Organizer Mobile Companion:** users change colors/layout while snapshot protocol v1, link destinations and signed-in persistence remain intact.
- **SwiftClick dashboards:** user-defined visualizations while source attribution, ingestion and account boundaries remain stable.
- **Browser userscript UIs:** user styling while extraction/storage logic and site compatibility remain isolated.

Implement this separation **at product design/build time**, not by asking an AI at runtime to guess which code is important.

**Current maturity:** architectural proposal supported by the Mobile Companion's tested manual sync workflow, but not by a released reusable blank Site starter or a fresh-session customization regression test.

## Related pattern — distributing build context to a fresh ChatGPT session

This document describes **safe modification of generated software**. A distinct, complementary design pattern describes **repeatable creation**: distribute a brief starter prompt pointing to an external, maintained, versioned Markdown build specification with generic starter files, schemas, examples and tests. This lets a fresh user-owned ChatGPT session create its own implementation without relying on the originating conversation or exposing personal data. See [Starter Prompt + External Versioned Build Specification](SWIFTCLICK_EXTERNAL_BUILD_SPECIFICATION_PATTERN.md).


## Operationalizing the protected-core boundary

The external build specification pattern determines **how to recreate a product**; this pattern determines **how the recipient may modify it safely**. They should be considered together at design time, not enforced by hoping an AI runtime guesses which code is important.

### Prefer actual isolation to warnings

Use explicit presentation components, design tokens, a stable read-only view-model adapter, and separate server/auth/sync modules when the target platform allows it. Provide a `CUSTOMIZING.md` with safe examples and a command/checklist to verify changes. Treat code marked **protected** as subject to engineering review, not as cryptographically locked against an owner editing their own Site. Only backend authorization, access policies and input validation can protect data against unauthorized users.

### Required modification workflow

1. Classify the requested change as **green**, **amber** or **red**; tell the user when it crosses the safe customization boundary.
2. Record a backup/known-good version and preserve persistent data separately from UI deployment.
3. Implement using presentation configuration when possible; do not rewrite storage or endpoints for style requests.
4. Run static/syntax checks, link-integrity tests, snapshot compatibility tests, access-control negative tests and UI accessibility/responsive checks appropriate to the tier.
5. Only then publish an approved change; verify actual runtime behavior and retain a rollback path.
6. If any test cannot be run, explicitly state what remains unverified.

### Ownership and upgrade tension

A user-owned copy may diverge from the publisher's reference implementation. Maintain a small immutable-or-versioned **protocol surface**, but make local themes and display configuration independently portable. An upgrade should reconcile core compatibility without erasing the owner's preferences. If the platform cannot separate them safely, narrow the customization promise rather than concealing upgrade risk.

### I Ching example

- **Green:** candlelit vs minimal visual theme, typography, casting animation.
- **Amber:** journaling interface, reading history navigation, prompt assembly display, optional context selection—subject to consent and correctness tests.
- **Red:** casting randomization and line/hexagram mapping, authorized context use, storage access rules, personal journal deletion, source-content rights, prompt data minimization and any API contract. A red-tier change requires explicit review and test updates.

Contrast with Organizer: its red tier includes snapshot schema, authenticated `/sync` API, exact link destinations and durable storage; its green tier includes card layout/color. The same three-tier process is transferable while the protected facts **vary by product**.

### Design review decision

Use this pattern when future users or AI agents will have meaningful editing power over their application instances. If an artifact is intentionally static or cannot expose a separately testable core, explicitly state that the pattern is not applied or is only partly applicable.
