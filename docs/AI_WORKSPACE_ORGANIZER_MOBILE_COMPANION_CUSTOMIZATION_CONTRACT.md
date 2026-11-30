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
- All ChatGPT project/chat destinations and Quick Links remain byte-for-byte faithful to validated source data. Keep the unresolved iOS project Universal Link issue distinct from data corruption.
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

**Not yet built:** Blank public starter, setup wizard, green/amber/red modular separation, customization test suite, fresh-session reproducibility testing, optional automatic sync or reverse mobile-to-desktop sync. iPhone project deep-link behavior remains open.

See [cross-product design pattern](SWIFTCLICK_CUSTOMIZABLE_PRESENTATION_PROTECTED_CORE_PATTERN.md).
