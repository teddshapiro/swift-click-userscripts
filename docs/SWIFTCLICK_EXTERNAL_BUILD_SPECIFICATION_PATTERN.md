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
