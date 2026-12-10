# AI Workspace Organizer Mobile Companion — Customization Contract (proposed v1)

**Recorded:** 2026-11-29  
**Status:** Approved design direction for future public ChatGPT Sites starter and setup wizard; **not yet implemented, tested or shipped**.

## Goal
Allow the owner of an OpenAI-hosted Mobile Companion Site to ask their own ChatGPT to change appearance or navigation without accidentally breaking their synchronized Organizer profiles, categories, Quick Links, exact saved URLs, privacy or persistence. The Site is user-owned and editable: **protected** means separated, documented, tested and deliberately versioned, not impossible to modify.

The desktop Tampermonkey Organizer is the source of truth for the current **one-way snapshot protocol v1**. The mobile Site is principally a read-only navigation companion. Mobile → desktop editing remains low priority.

## Three modification tiers

| Tier | User rule | Examples | Gate |
| --- | --- | --- | --- |
| **Green — freely customizable presentation** | Freely restyle and personalize. | Colors, typography, dark/light themes, icons, spacing, cards, backgrounds, animation, welcome text, branding, mobile layout. | Visual/accessibility checks plus data/link integrity. |
| **Amber — customizable with contract checks** | Change behavior only if functionality is preserved. | Search/filter, sorting, alternate category navigation, grouping, mobile-only display preferences, how links open. | Navigation/view-model tests, complete data coverage, and exact destination fidelity. |
| **Red — protected core** | Not for ordinary style edits; requires an intentional engineering/protocol change and review. | Auth/access, server validation and storage, snapshot schema, `/sync` and `POST /api/organizer/snapshot`, version/freshness rules, stale-upload rejection, per-user Site identity, exact saved-link data, success response semantics. | Security, contract, rollback, migration and Tampermonkey compatibility tests. |

**Enforcement caveat:** User-owned Site code cannot be made literally uneditable. Server-side authorization and validation are actual controls; instructions to the AI alone are not security boundaries.

## Proposed separation in the future starter

1. **Presentation layer:** themes and components consume a read-only Organizer view model. Store mobile display preferences separately; never mutate the canonical synchronized snapshot just to change appearance.
2. **Stable data interface:** a versioned adapter maps validated snapshots to read-only profile/category/item/Quick Link views. Keep ordering, membership, identifiers and destination URLs intact.
3. **Protected core:** signed-in `/sync` flow, same-origin authenticated `POST /api/organizer/snapshot`, authorized reads/writes, strict v1 validation, stale rejection, durable atomic replacement, error preservation, no snapshot data in URL.
4. **Per-user configuration:** public starter and guide contain **no personal links, credentials, tokens or user's Site address**. General-user wizard must configure and verify each user's Site and compatible protocol. The alpha.52 hard-coded owner's URL must never become the public default recipient.
5. **Explicit customization instructions:** ship `CUSTOMIZING.md` (or similar) in each generated Site, distinguishing safe modifications, contract-sensitive surfaces, and post-edit tests. Example safe request: "Change my Site to a warm light theme. Preserve the original link URLs, authenticated storage, snapshot v1 contract, /sync and API endpoints. Run the compatibility tests before publishing."

Prefer isolated modules and configuration/tokens rather than relying on prose only, to reduce unintended changes by a later AI coding session.

## Required acceptance tests after Site creation or customization
- A valid v1 snapshot persists and replaces the former one; malformed, unauthorized and stale uploads do **not** overwrite the last known good data.
- Signed-out clients cannot read **or** write protected snapshot data, including direct API requests; sharing remains **Just me**.
- All ChatGPT project/chat destinations and Quick Links remain byte-for-byte faithful to validated source data. Keep iOS routing regressions distinct from data corruption; owner retest passed December 3.
- Default and active profile, all categories, membership/order, and Quick Link headings render correctly.
- Only authenticated HTTP **200** with JSON `ok:true` counts as Synced; failures retain pending update and previous Site data.
- No private snapshot, real URLs, authorization material or secrets leak into public source control, starter fixtures, guide or logs.
- Mobile touch layout, legibility, keyboard accessibility and focus behavior remain usable.
- Demonstrate a complete installation in a **fresh ChatGPT Work/Sites session**, then a green-tier style change, rerun checks, and verify no sync regression. Record the immutable starter commit used.

## Versioning, rollback and change management
- Version **Site starter/build** independently from **snapshot/sync protocol**; visual redesigns should not require protocol changes.
- Proposed public guide is `docs/mobile-site/v1/setup.md` after a genuinely tested starter exists. Nonbreaking corrections stay at its stable URL; breaking protocol updates use new paths and retain old versions.
- Maintain an earlier known-good deployment and recovery procedure so users can roll back appearance changes without losing stored snapshots.
- Treat a red-tier change as a separate feature/protocol effort with documented compatibility and migration, not a casual customization.

## Current state
**Confirmed:** Owner tested alpha.52 one-click manual Sync to Mobile against private ChatGPT Site v2 on November 29, 2026; a newly added desktop chat appeared on Site afterward.

**Not yet built:** Blank public starter, setup wizard, green/amber/red modular separation, customization test suite, fresh-session reproducibility testing, optional automatic sync or reverse mobile-to-desktop sync. iPhone project deep links work again on the owner's device as of December 3; wider compatibility is not guaranteed.

See [cross-product design pattern](SWIFTCLICK_CUSTOMIZABLE_PRESENTATION_PROTECTED_CORE_PATTERN.md).


## Productization plan: blueprint-driven Site generation and safe sync

The proposed end-user experience is **not** "export your personal links to ChatGPT and hope it builds a website." Instead:

1. Desktop Organizer's future **Set up Mobile Companion** wizard explains requirements and privacy, then provides a **short starter prompt** with a public, versioned guide URL.
2. A fresh ChatGPT Work/Sites session reads a **tested blank starter and full build specification**, builds a private Site **without any user's saved links**, and verifies secure persistence, `/sync`, and `POST /api/organizer/snapshot`.
3. The user verifies **Only visible to you / Just me** Site access and records their personal Site URL in desktop Organizer.
4. Desktop-side configuration validates the Site's origin and compatible protocol. It must not route public users to the original developer's hard-coded Site. Matching site-domain execution permissions need an explicit safe design; storing a URL alone does not expand Tampermonkey `@match`.
5. The user explicitly initiates **Sync to Mobile** and verifies a new item arrives on the Site. Failed, unauthorized, invalid or stale writes must retain the last valid snapshot and pending local data.
6. After setup, users can ask their ChatGPT session for **green-tier** visual customization; changes are tested and Site storage survives redeployment.
7. Optional later opt-in auto-sync must address auth-session expiry, unattended tab constraints, debounce/retry, error state and user consent. Mobile→desktop editing remains low priority.

### Compatibility invariants for every generated Site

| Capability | Stable product requirement | Why it matters |
| --- | --- | --- |
| Snapshot envelope | `format: swiftclick-mobile-site-snapshot`, `schemaVersion: 1`, ISO `generatedAt` | Tampermonkey generates this |
| Organized data | Active/default profile IDs, ordered profiles/categories, saved project/chat links and Quick Links | Matching user's navigation state |
| Sync endpoint | Same-origin `POST /api/organizer/snapshot` from private `/sync` | Current desktop handoff pattern |
| Success | HTTP `200` and parsed JSON `ok: true` | Only then may pending sync be cleared |
| Failure | Auth/validation/network/stale failure preserves last good Site data | Avoid user data loss |
| Identity | Each user has their own validated Site destination | Prevent cross-user data misdelivery |
| Presentation | Adaptable via green/amber tiers while preserving original URL values | User customization must not corrupt links |

The full snapshot object's exact field names/nesting must be **copied from the actual v1 implementation and verified fixtures before the public guide is released**. This table is a summary, not a substitute for a machine-readable schema. No private owner's snapshot or URLs are permitted in sample code.

### Unresolved browser and mobile platform behaviors

- Alpha.52 achieves same-origin authenticated posting by running the userscript **on the owner's exact Site `/sync` page**. For arbitrary user-generated Site hostnames, inventing a generic `@match` policy without examining browser permissions would be unsafe. Treat per-user targeting as a prerequisite, not a trivial text replacement.
- A successful 200/`ok:true` demonstrates the client received a positive response; proper authorization, transactional persistence and anti-stale semantics require separate server-side checks.
- On iOS, the owner confirmed both project and chat navigation work with ordinary URLs on December 3. Preserve URLs exactly and repeat device tests if behavior regresses; do not claim universal compatibility or a verified vendor fix.
- A ChatGPT Site does not automatically inherit a user's private ChatGPT conversation data or permissions. Users approve what context to import and how it is accessed.

### Suggested end-user wizard stages (future)

**Introduction and eligibility → Private Site creation instructions → Verify access and capability → Connect this Site → Initial manual sync → Confirm item and link behavior → Optional personalization and later sync preferences.**

The wizard should record Site URL, verified protocol capability and last confirmed sync status, offer troubleshooting and a disconnect/reset action, and never quietly send snapshots to an unverified destination.

### Public release gate

Do **not** wire `docs/mobile-site/v1/setup.md` into distributed Organizer until (a) the linked starter exists, (b) all guide URLs resolve to public generic assets, (c) an independent fresh ChatGPT session reproduces a private Site, (d) signed-out read/write and malformed/stale negative tests pass, (e) per-user Site configuration actually works, (f) a signed-in end-to-end sync passes, and (g) a green-tier visual redesign does not change validated links or break syncing. Record the exact release starter commit, supported script/protocol versions, known limitations and manual recovery.

## December 3 — Dots presentation requirement

Mobile Dots requirement (approved December 3, 2026): add a fixed, general-purpose Dots shortcut (`https://chatgpt.com/dots`) to a ChatGPT Tools/features area in generated Mobile Companion Sites, near Scheduled if that tile exists. Use an ordinary HTTPS anchor and native app routing when supported; verify actual destination on-device, and permit ordinary browser behavior when native routing is unavailable. No Scout-specific URL, account ID, handoff action, or private data. Keep the static tool catalog separate from the synchronized v1 snapshot and user Quick Links; mobile display preferences may be local and must not modify desktop tool preferences or synchronized data. Do not add fields to v1 or rewrite project/chat URLs. Existing live Site requires a separate Site edit and device acceptance; this requirement is not proof of implementation.

Acceptance: Dots launches the general destination, survives refresh and snapshot sync, and does not change the v1 payload, privacy or project/chat routing.
