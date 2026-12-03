# SwiftClick pattern — Starter Prompt + External Versioned Build Specification

**Recorded:** 2026-11-29  
**Status:** Cross-project design pattern proposed by the owner, initially motivated by AI Workspace Organizer Mobile Companion. Not yet productized or proven across independent fresh ChatGPT sessions.

## Purpose

A SwiftClick product can give an end user a **short, clear starter prompt** to paste into their own fresh ChatGPT session. The prompt links to a **publicly retrievable, externally maintained and versioned build specification** (e.g., Markdown in GitHub). The user's ChatGPT reads the specification, its linked starter files, schemas, examples, and tests, and uses them as the **authoritative build context** for a user-owned instance of the product.

This deliberately separates:
- **Invocation:** a compact prompt that expresses the user's goal, points to the exact documentation, and instructs the assistant to verify access and comply with the documented contract.
- **Reusable product knowledge:** the maintained, independently versioned external instructions, examples, code starter, test fixtures, security requirements and release notes.
- **Personal inputs and permissions:** private user configuration/links/data, only supplied through an explicitly authorized channel after the generic build is ready.
- **Result:** a new user-owned Site/app/artifact, whose creation and deployment are verified in the user's environment.

**Do not** rely on an ongoing ChatGPT conversation or its memory to contain the specification. A fresh session must have enough accessible context to recreate the supported outcome.

## Recommended distribution layout (illustrative)

```text
docs/<product>/v1/
  setup.md                # canonical entry point; step-by-step orchestration
  product-contract.md     # functionality, nonfunctional goals, privacy boundaries
  starter/                # tested, generic implementation with no personal data
  schema.json             # versioned data format, if applicable
  examples/               # sanitized sample inputs and expected outputs
  tests/                  # security, compatibility, acceptance checks
  customizing.md          # editable vs protected components
  release-manifest.md     # exact starter commit, compatibility, known limitations
```

Stable entry-point URL: `https://raw.githubusercontent.com/<owner>/<repo>/main/docs/<product>/v1/setup.md` **once tested and released**, not before. The build guide should reference immutable commit identifiers for concrete starter/test assets. Nonbreaking guide corrections may keep the same stable URL; breaking protocol/architecture contracts get a new versioned guide while older versions remain available. Public guide URLs and files must contain no private user content.

## Starter prompt template for end users

> Build my personal **[product]** using the official SwiftClick build specification at **[public versioned setup.md URL]**. Start by reading the complete guide and its required linked files. Use its pinned, tested starter, schema, examples and verification checks as your build contract. If you cannot retrieve or inspect any required source, tell me exactly which one is missing; do not invent substitute behavior. Ask for any required permission before publishing or transmitting private data. First build and verify a private working version; keep the documented compatibility/security core unchanged when applying my visual preferences. Report the build version, test results, remaining limitations and how I can use it.

The prompt is intentionally short. Its job is to **direct the user's ChatGPT to the full context**, not to reproduce that context.

## Requirements to make this reliable

1. **No hidden history:** An independent fresh session must be able to retrieve the guide and linked files. Verify each link resolves and no referenced file depends on private project context.
2. **Completeness:** Specify architecture, UI behavior, edge cases, data model, storage/auth requirements, examples, tests, troubleshooting and expected output; don't outsource critical invention to the new session.
3. **Integrity/reproducibility:** Pin tested source assets by commit/hash and record compatible protocol/starter versions. The guide's mutable text must not silently introduce incompatible breaking changes.
4. **Honest capability boundaries:** A prompt cannot guarantee the user's ChatGPT has Sites, Work, network/browser access, file tools, deployment permission or a supported account. Require eligibility checks and graceful failure or an explicitly documented alternate path.
5. **Security/data minimization:** Generic build artifacts never contain owner data. Require private hosting configuration and server-side authorization; have user data enter only via authenticated synchronization or deliberate user-supplied input.
6. **Validation:** In a fresh ChatGPT session, build from only the user prompt and documented public sources, then independently test functionality, privacy, customization safety and failure paths. Test **before** wiring the guide URL into a distributed wizard.
7. **Compatibility evolution:** Separate starter implementation version from protocol version. Maintain older guides for older clients; give clear upgrade instructions and avoid silently pointing an old script at a new incompatible Site.

## Organizer Mobile Companion application

- Future desktop wizard generates the brief prompt with the **approved v1 build-guide URL**.
- Fresh ChatGPT Work/Sites session retrieves the guide, builds each user's **private, initially blank** Mobile Companion Site and verifies `Just me` access; no user's saved links are embedded in public sources or the starter.
- Starter includes the `/sync` page, signed-in snapshot API, validation/storage, negative security tests and the [Mobile Companion Customization Contract](AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_CUSTOMIZATION_CONTRACT.md).
- Only after the user's Site is validated and its own URL is configured does desktop Organizer send their actual v1 snapshot via **Sync to Mobile**.
- Current alpha.52 is a **single-user proof of concept** with the owner's Site URL hard-coded. Per-user URL/permissions and guide reproduction remain to be designed and tested.
- The pattern does **not** imply that public GitHub Markdown by itself can deploy a Site or grant access to private files.

## Relationship to a separate architectural pattern

The **Starter Prompt + External Build Specification** pattern addresses **repeatable creation and knowledge transfer** to a new AI session. The related [Customizable Presentation / Protected Core](SWIFTCLICK_CUSTOMIZABLE_PRESENTATION_PROTECTED_CORE_PATTERN.md) pattern addresses **safe modification after creation**. They reinforce each other but are distinct; future products may use either or both.

## Decision for future SwiftClick design reviews

When designing an AI-assisted, user-owned derivative app, consider whether a documented starter prompt and maintained public build specification can replace lengthy per-user instructions or dependence on the original chat history. Adopt only where independent retrieval, access control and reproducibility tests are practical.


## Expanded pattern: blueprint-distributed personal applications

### Product thesis and boundaries

The user articulated a broader model inspired by *Contact*: SwiftClick distributes **the knowledge and tested assets required to build an application**, rather than necessarily distributing one centrally hosted application. The recipient uses their own capable AI environment to interpret the blueprint, instantiate an application, adapt its presentation, and operate it under their own account. This is a **distribution pattern** rather than a claim of invented or exclusive technology.

Its promise is **one maintained specification → many independently built, individually configurable instances**. It is not a promise of identical outputs, perfect model adherence, absolute confidentiality or zero operating cost.

Key differences from adjacent categories:

| Adjacent model | What is distributed | Distinction |
| --- | --- | --- |
| Conventional SaaS | Access to a centrally operated application | Blueprint model moves at least some hosting/operation to the recipient |
| Traditional open source | Executable source code and build instructions | Blueprint adds AI as interpreter, installer, adapter and customization assistant |
| Low-code / AI app builder | A construction platform and prompts | Blueprint supplies a maintained **product-specific** contract, tested starter and ongoing compatibility discipline |
| Agent skills / instruction packages | Reusable AI capabilities | Blueprint targets a **new user-owned application instance** in addition to an AI workflow |
| Spec-driven development | Requirements driving software implementation | Blueprint packages those requirements for **independent end-user reproduction** |

These are overlapping families, not mutually exclusive classifications. The project should not claim a novel industry category without market evidence.

### Ownership and operating model

**SwiftClick maintains:** a starter prompt, public versioned specifications, generic tested starter code, compatibility tests, release notes and perhaps paid support/upgrades. **The user controls:** their private Site/app, visual preferences, personal inputs and publication permissions. **The user's platform provides (where supported):** AI implementation capability, execution/hosting/storage, account authentication and infrastructure. The same company may participate in more than one role in future offerings.

Do not conflate *Site private sharing* with permission to read arbitrary ChatGPT memories, files or conversations: the private app can only use data deliberately supplied or explicitly authorized and made accessible by supported product interfaces. Nor should it automatically send reading prompts to ChatGPT or scrape responses unless a supported, user-authorized integration exists.

Possible economic advantage: less SwiftClick-hosted personalized state and infrastructure. Costs and risks still exist—creator QA/support, platform availability and changes, user-side subscriptions/compute, privacy/security, failed builds, drift and complicated upgrades. Public documentation could be freely reusable; commercialization through reliable curated blueprints, enhanced content, verified updates or support is a hypothesis requiring validation.

### Product lifecycle

1. **Discover:** prospective user learns what the product does and whether their AI platform can build and host it.
2. **Bootstrap:** give a short prompt plus a versioned entry-point URL. Require retrieval of all referenced assets rather than relying on prior chat history.
3. **Instantiate:** AI builds from a pinned, generic starter, configures private user-owned storage and runs baseline tests *before personal data*.
4. **Connect/personalize:** user explicitly approves import/sync of personal context and selects aesthetic/interaction preferences.
5. **Operate:** user uses their instance; source-of-truth and update direction are documented.
6. **Maintain:** later edits preserve external compatibility contracts, run regression tests and allow rollback.
7. **Upgrade:** the user's instance can identify the blueprint/starter/protocol releases used. Migrations are explicit, version-compatible and reversible where possible.
8. **Exit:** describe how users back up, export, disconnect or delete personal information; avoid vendor lock-in where feasible.

### Release artifact minimum

A release should carry (a) canonical setup guide; (b) machine-readable manifest with blueprint/starter/protocol versions, immutable revision IDs and file hashes if feasible; (c) tested generic starter; (d) schemas and sample data; (e) privacy and customization contracts; (f) positive and negative acceptance tests; (g) known platform limitations; (h) support and recovery guidance. **Stable guide URL** is distinct from **immutable code reference**. Never silently mutate a released protocol contract; keep old versions discoverable.

### Threats and reliability risks

- **Retrieval gap:** a fresh AI session cannot access the documentation, misses linked files or summarizes away essential instructions. *Mitigation:* explicit source inventory, exact paths and stop-on-missing-source requirement.
- **Prompt injection / supply chain:** external instructions or dependencies could change unexpectedly or introduce malicious instructions. *Mitigation:* trusted public repository, pinned source IDs, review, no hidden network destinations and no copying user secrets into untrusted prompts.
- **Build variance / hallucinated behavior:** AI improvises endpoints or skips security rules. *Mitigation:* tested starter files, executable acceptance tests and evidence of actual execution—not model assurances.
- **Privacy mistake:** deploys public by default or embeds private links in public source. *Mitigation:* private-first deployment, access verification from a signed-out session, no personal fixtures.
- **Instance drift:** user customizations break compatibility. *Mitigation:* green/amber/red tiers, explicit versioning and post-change regression suite.
- **Platform lock-in / capability mismatch:** the user's AI environment cannot perform required hosting or integration. *Mitigation:* eligibility gate and truthful fallback; don't pretend a prompt grants missing capabilities.
- **Updates and support:** independent instances do not auto-update like centrally hosted software. *Mitigation:* release manifest, compatibility check, guided upgrade and recovery steps.

### Evidence gates before describing the pattern as proven

- From a **new account/session without developer history**, retrieve every public asset from the starter prompt.
- Successfully build and privately host the application; record exact versions, prompts, timestamps and observable test results.
- Verify signed-out access is denied, malformed data is rejected, and legitimate personal data arrives only after explicit authorization.
- Make a safe user-requested style change without breaking the original integration contract.
- Re-run the build with a second session or environment to assess reproducibility and identify the amount of human intervention needed.
- Document failure cases and support burden, not just the happy path. Do not equate one successful owner test with reliable public distribution.

### I Ching illustrative second use case (not implemented)

A SwiftClick I Ching blueprint could distribute a **generic reading methodology**, rights-cleared or public-domain hexagram/reference content, an interface starter, deterministic casting logic with test fixtures, prompt-building templates and a customization/security contract. A user creates a private Site and may enter or select their own question, previous readings and opt-in personal context. The Site creates a transparent, editable prompt with the cast hexagram and only authorized context; the user initiates transfer to ChatGPT for interpretation.

For the first prototype, prefer **explicit copy/open/send** over promises that a Site can automatically control the native ChatGPT app or access the user's entire account. Separate deterministic calculation (hexagram casting), curated interpretive content, user-supplied context, and model-generated interpretation. Label interpretation as reflective rather than factual prediction. If a reading journal is stored, design private authenticated reads/writes, deletion/export and ownership checks. This demonstrates more than navigation but avoids needing a SwiftClick-run AI gateway.

**Success criterion:** a clean-session user can build a private, functional I Ching front end from public generic assets, select/contextualize a reading, and generate a prompt for their own ChatGPT without exposing their personal history to SwiftClick infrastructure.

### Strategic decision rule

Adopt blueprint distribution when per-user customization/privacy and minimizing centralized operations provide meaningful value **and** the user has the platform access and competence needed for the build. Prefer a conventional hosted app or packaged executable when reproducibility, strong centralized security controls, low-friction onboarding, universal accessibility or automatic updates matter more.

See the [Mobile Companion Customization Contract](AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_CUSTOMIZATION_CONTRACT.md) and [Customizable Presentation / Protected Core](SWIFTCLICK_CUSTOMIZABLE_PRESENTATION_PROTECTED_CORE_PATTERN.md) for how to make independent user instances safe to customize.

## Organizer-specific blueprint update (December 3, 2026)

Mobile Dots requirement (approved December 3, 2026): add a fixed, general-purpose Dots shortcut (`https://chatgpt.com/dots`) to a ChatGPT Tools/features area in generated Mobile Companion Sites, near Scheduled if that tile exists. Use an ordinary HTTPS anchor and native app routing when supported; verify actual destination on-device, and permit ordinary browser behavior when native routing is unavailable. No Scout-specific URL, account ID, handoff action, or private data. Keep the static tool catalog separate from the synchronized v1 snapshot and user Quick Links; mobile display preferences may be local and must not modify desktop tool preferences or synchronized data. Do not add fields to v1 or rewrite project/chat URLs. Existing live Site requires a separate Site edit and device acceptance; this requirement is not proof of implementation.

The owner confirmed the original iPhone project URLs work again; keep native routing as preferred, ordinary URLs unchanged, and retain on-device acceptance. The generic starter and proposed versioned setup guide are still not built or validated; do not advertise a working setup URL.
