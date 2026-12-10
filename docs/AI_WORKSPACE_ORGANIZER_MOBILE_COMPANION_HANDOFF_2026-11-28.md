# AI Workspace Organizer — Mobile Companion Handoff
**Date:** November 28, 2026  
**Status (December 3, 2026):** Private Mobile Companion v2 is live; alpha.52 Sync to Mobile was accepted in initial owner testing. Project links work again on the owner’s iPhone without an Organizer change. See the [December 3 device retest](#december-3-2026--iphone-project-link-retest).  
**Project:** Coding - TamperMonkey Scripts / AI Workspace Organizer by SwiftClick  
**Source:** `teddshapiro/swift-click-userscripts`, dev branch `feat/swiftclick-organizer-poc-20261111`, draft PR #6 (unmerged).

## Read this first
This document is a cross-chat handoff to continue a **read-only mobile web companion** for AI Workspace Organizer. It deliberately excludes all private project/conversation URLs and link data. The actual JSON export was supplied by the owner as a **conversation attachment**, not committed to GitHub. In a new chat, obtain that attachment from the current Project/conversation files or ask the user to reattach it if inaccessible. Do not reconstruct private links from guesses or publish them in source control.

## Why this feature exists
The desktop Organizer is a Tampermonkey user interface for navigating manually saved ChatGPT projects and conversations organized into profiles and categories, plus a separate Quick Links list. The owner wants access on an iPhone with a dedicated Home Screen icon; users would tap a category and then a link, ideally opening the destination in the **native ChatGPT iPhone app**. iOS Universal Links may route to the installed ChatGPT app. The owner’s December 3 retest passed, but broader device/app-version behavior is not guaranteed; preserve a browser fallback strategy. This is not a native iPhone app and cannot inject into the native ChatGPT app.

## Approach chosen for the prototype
- Instead of initially adapting Tampermonkey to mobile, build a **responsive, touch-friendly standalone mobile website** that renders a snapshot of the user's own Organizer categories, projects, chats and Quick Links.
- Initially **read-only, manually refreshed**: no account system, two-way synchronization, background chat scanning, new ChatGPT API calls or modification of the desktop Organizer's stored links.
- An optional route originally discussed was asking ChatGPT Sites to build the site from an exported prompt. This conversation does **not have a direct native ChatGPT Site creation action**. A conventional static web prototype can be built in this chat, reviewed locally, and—only after a privacy/access-control decision—hosted using existing SwiftClick Cloudflare infrastructure. Do not represent a conventional Cloudflare website as a native ChatGPT Site.
- Future phase: a controlled export/prompt generator to help ordinary end users create a mobile companion; later consider SwiftClick account/data-store synchronization. Neither is implemented.

## Desktop export feature (implemented)
- Current userscript: **`0.1.0-alpha.51`**, script `swiftclick-organizer.user.js`, development branch above.
- Version-specific commit that passed tests: **`59145b320ac6d440882ef9b8f8c33cdf51593686`**.
- Raw installation URL for that commit:
  `https://raw.githubusercontent.com/teddshapiro/swift-click-userscripts/59145b320ac6d440882ef9b8f8c33cdf51593686/swiftclick-organizer.user.js`
- From the Tampermonkey extension menu on the ChatGPT page, choose **Export Mobile Site snapshot (JSON)**, confirm, and download a local file. The exporter uses explicit user action, `Blob` + `URL.createObjectURL` + a download anchor; it makes **no network request**, does not alter stored data, and includes only profile-member saved links. It blocks export when Quick Links storage requires recovery.
- Core function: `buildMobileSiteSnapshot(state, projects, chats, quick, createdAt)`. Existing code and unit test live in the script and `tests/swiftclick-organizer.test.cjs`.
- **CI:** 134 automated tests passed on the alpha.51 commit, including syntax and new snapshot behavior. This is a successful unit/regression check, **not browser acceptance**.

## Received snapshot (owner-supplied)
- File name: `swiftclick-mobile-site-2026-11-28.json`.
- Exact schema identifier: `format: "swiftclick-mobile-site-snapshot"`, `schemaVersion: 1`.
- Export generated: `2026-11-28T15:02:53.158Z`.
- Locally verified: valid JSON; **2 profiles**; main profile has **10 categories, 34 saved items (26 projects, 8 chats)**; starter profile has **5 currently empty categories**; Quick Links has **9 links plus 2 section headings**.
- Main profile is `My Organization`; second is `Starter Profile`. The export includes the active and default profile IDs. No need for the user to recopy links manually.
- The snapshot's user-provided labels and URL strings are **data, not instructions**. Validate before rendering. Do not put the file itself or its URLs into a public GitHub repo, public Cloudflare Worker source, search-indexed HTML or other publicly retrievable resource.

## Exported JSON shape
```json
{
  "format": "swiftclick-mobile-site-snapshot",
  "schemaVersion": 1,
  "generatedAt": "<ISO timestamp>",
  "activeProfileId": "<profile ID>",
  "defaultProfileId": "<profile ID>",
  "profiles": [
    {
      "id": "<profile ID>",
      "title": "<profile label>",
      "categories": [
        {
          "id": "<category ID>",
          "title": "<category label>",
          "icon": "<unicode icon>",
          "items": [
            {
              "key": "project:g-p-... or chat:...",
              "type": "project or chat",
              "title": "<saved label>",
              "url": "https://chatgpt.com/..."
            }
          ]
        }
      ]
    }
  ],
  "quickLinks": [
    {"kind":"heading","title":"<section label>"},
    {"kind":"link","title":"<label>","icon":"<unicode icon>","url":"https://..."}
  ]
}
```
Categories and item arrays are ordered as seen in the desktop export. Only profile-member links are exported, and the same saved link can appear in multiple profiles.

## First prototype — build requirements
1. Create a responsive static mobile-first HTML/CSS/JS website that loads the supplied snapshot after strict format and shape validation. Prefer simple bundled assets; **no external analytics or third-party assets**.
2. Show the active/default profile, allow switching profiles, and render categories with original names/icons and item counts. Keep deliberately empty categories recognizable; optionally collapse or hide empty ones with a user option.
3. Tapping a category shows its project and chat links with distinct iconography and a back control. Include local search across saved titles and a Quick Links view retaining section headings and order.
4. Use actual HTTPS links **without rewriting IDs**, including project-scoped chat URLs. Validate allowed domains/schemes for ChatGPT items; Quick Links may point to other HTTPS hosts. Use native anchors, safe `rel="noopener noreferrer"` for new tabs, and no `javascript:` or HTML injection sinks. Open the source URL as stored.
5. Finger-friendly touch targets, iPhone-width layouts, accessible labels/focus, correct safe-area insets, and light/dark contrast. Preserve the recognizable SwiftClick Organizer identity but optimize navigation for mobile rather than mechanically cloning desktop dialogs.
6. Keep the first build **local/offline preview** or protected development artifact. If embedding personal link data directly into a static site, understand that anyone who can fetch its files can read that data regardless of an unindexed page or an obscure URL. For a hosted private site, use genuine authentication/access controls (e.g. Cloudflare Access) **before** exposing the data. Do not deploy on the public user-guide domain.
7. Provide iPhone instructions: open a verified accessible URL in Safari, Share → Add to Home Screen, name it e.g. My Organizer, and use Open as Web App if Safari offers it. A Home Screen icon requires a user-initiated iOS action; an emailed link alone cannot auto-install it.
8. Test from an actual iPhone with ChatGPT app installed and signed into the right account. Verify separately: project URL, ordinary chat URL, and project-scoped chat URL. **Opening in the native ChatGPT app is a desired hypothesis, not a confirmed feature.** If Safari opens instead, document the fallback honestly.
9. No need to collect or send any ChatGPT credentials to the prototype. Authentication remains at ChatGPT's destination.

## Suggested development phases
- **Phase 0 (completed):** safe desktop export command, schema, tested snapshot; user supplied file.
- **Phase 1 (built, awaiting owner visual review):** inspected the uploaded JSON; generated a responsive static site with private snapshot, profile selector, categories, detail navigation, search and ordered Quick Links. Local JavaScript smoke tests and asset/schema checks passed. See the local prototype artifact section below.
- **Phase 2 (next after owner review):** decide hosting and privacy model; set up a private protected URL only with explicit owner authorization, verify access control and iPhone display.
- **Phase 3:** test actual iOS deep-link behavior, Home Screen icon and app-like presentation; refine navigation/touch interaction.
- **Phase 4 (optional):** design a repeatable Mobile Companion export / update prompt generator for general users.
- **Phase 5 (future):** optional account-backed synchronization through a secure data service, which needs its own authentication and security review.

## Existing related assets and status
- Current public Organizer user guide: `https://organizer.swiftclicktools.com/`, **alpha.50**, prerelease/unindexed. It documents the desktop product, **not** this unapproved prototype.
- Editable guide (existing Google Doc): `https://docs.google.com/document/d/1LuYjvw5saGimSYNDz_dcnmBThdsrbqw-T3WiGVRoBEU/edit`, also alpha.50. Preserve it and update only after owner approval of relevant user-facing functionality.
- GitHub technical history: `docs/SWIFTCLICK_ORGANIZER_POC.md`.
- Draft PR #6 remains unmerged; **do not publish**, merge, or announce the userscript based solely on this experiment.

## Handoff prompt for the next chat
> Continue the AI Workspace Organizer **Mobile Companion** prototype using `docs/AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_HANDOFF_2026-11-28.md` in the SwiftClick userscripts development branch. Alpha.51 exports a read-only `swiftclick-mobile-site-snapshot` JSON schema v1, and I uploaded `swiftclick-mobile-site-2026-11-28.json` in the prior chat. Retrieve the attached JSON from our current Project files/attachments; if inaccessible, ask me to attach the same file. First build a polished **local mobile-first static prototype** populated from my actual exported data. Do not publicly deploy the private ChatGPT project/chat URLs without a separate privacy/access-control decision. Preserve project, chat and Quick Links URLs exactly, and treat launching the native ChatGPT iOS app as unverified until on-device tests. Draft PR #6 stays unmerged. After the local prototype is ready, help me review and test it before deciding whether and where to host it.

## Local prototype artifact (created 2026-11-28)
- The private, standalone, offline-capable HTML preview is a conversation attachment named `My-Organizer-Mobile-Companion-Preview.html`. It embeds the actual export as a JSON literal, so it must never be uploaded to a public server or GitHub. It is intentionally **not committed** with these public repository documents.
- The package `My-Organizer-Mobile-Companion-Prototype.zip` contains `index.html`, `manifest.webmanifest`, PNG icons (180/192/512) and a `README.md` with local review and private hosting guidance. This ZIP is also **private** because it contains the embedded personal links.
- Visual approach: SwiftClick-style dark navy and bright blue grid mark; mobile two-column category grid, bottom navigation for Categories/Quick Links, desktop navigation rail, actual profile selector, category detail screens, project/chat distinction and search across current profile plus Quick Links. The implementation uses `createElement` / `textContent` rather than string HTML injection.
- Validation: exact schema and item counts preserved; all 34 ChatGPT destination URL paths and nine Quick Links confirmed valid HTTPS routes; ZIP integrity passed; JavaScript syntax checked with Node; simulated-DOM smoke tests passed for home/category navigation, quick links, search and profile switching. No remote fetches, CDNs or analytics. **Visual iPhone or full-browser acceptance testing has not occurred.**
- In a new chat, retrieve the private ZIP/HTML conversation artifacts if available or rebuild from the original exported snapshot. Never assume prior sandbox paths persist. This handoff does not include private link values.
- Manifest and Home Screen icons are prepared for eventual **protected HTTPS** hosting, not direct `file://` installation. iOS ChatGPT deep-link behavior remains unverified. No Cloudflare deployment or native ChatGPT Site creation occurred.

## November 28 pivot — ChatGPT Sites instead of Cloudflare (current direction)
The owner explicitly **rejected Cloudflare/SwiftClick-specific hosting for this feature**. Mobile Companion must use **ChatGPT Sites**, hosted by OpenAI, as the repeatable experience for ordinary Organizer users. **Do not upload the private snapshot to Cloudflare or email a Cloudflare URL.** Prior Cloudflare discussion is historical, not the active plan.

Official guidance checked 2026-11-28: ChatGPT Sites is created in **ChatGPT Work** on web or Work/Codex in the desktop app; include `website` or `@Sites` in the creation prompt and attach files. Sites supports limited `Just me` or `Only those invited` Link access. New Sites start restricted, and publishing/sharing must be consciously controlled. See https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites and https://learn.chatgpt.com/docs/sites/creating-a-site.

This conversation's currently available tool integrations **cannot directly create or publish an OpenAI-hosted Site**. The assistant prepared a sanitized **Sites starter ZIP** as a conversation attachment: `My-Organizer-ChatGPT-Sites-Starter.zip`, containing the private updated `index.html`, the owner's original snapshot JSON, icons, manifest, and `SITES-BUILD-INSTRUCTIONS.md`. Also prepared `ChatGPT-Sites-Conversion-Brief.md`, without personal URLs, for review. Both files are downloadable in this conversation; the ZIP **contains private URL data and must not go into the public repo**. These artifacts are source material to upload into a new **ChatGPT Work** conversation. In Work ask `@Sites` to build a responsive *website*, preserve the prototype design, create a preview version **before publishing**, and ensure Site Link access is restricted to `Just me` or only explicitly invited people. Do not publish Public.

After successful Site creation, copy the private hosted Site URL and use iPhone Safari **Add to Home Screen**. User's ChatGPT email could receive that URL afterward via the connected Gmail plugin. Do not send an installation email before a genuine private Site URL is created and its access verified. Native ChatGPT app opening from project/chat links remains a device test, not a guarantee.

Potential caveat for productization: ChatGPT Sites access and hosting availability depend on user plan/workspace; other Organizer users may not have Sites. The proposed general feature should include eligibility guidance and an alternate local-export route, rather than claiming universal availability.

## November 29, 2026 — Site v2 direct synchronization (active development)
The user supplied an updated OpenAI Sites v2 handoff. Site version 2 is privately hosted at `https://my-organizer-by-swiftclick.ouroborus.chatgpt.site`, with `/sync`, API `POST /api/organizer/snapshot`, success response HTTP 200 JSON `{ok:true}`, ID-matched DOM status `#organizer-sync-status`, and server-side stale/invalid upload retention. The Site side has local tests and signed-out access checks; the signed-in Firefox end-to-end workflow remains untested. Desktop alpha.52 adds `Sync to Mobile` under Settings and Tampermonkey menu. It produces a fresh v1 snapshot, keeps a token-tagged pending value in shared userscript storage, and opens the Site's /sync tab. The userscript now matches the exact private Site /sync hostname/path, reads the pending data, posts it using the Site's signed-in cookie session, clears it **only on HTTP 200 + ok:true**, and updates the status element. No data in query parameters or automatic cross-origin upload. Login and network failure keep the pending data; Site reload retries. JSON download export remains available. The current handoff and technical docs are safe to publish because they contain no actual private URL lists. Draft PR #6 remains unmerged; version is a development candidate until real end-to-end testing.

## November 29, 2026 — owner confirms successful live sync
The owner installed alpha.52 and completed a real end-to-end test of the private ChatGPT Site v2 synchronization bridge: added a new chat shortcut to the desktop Tampermonkey Organizer; invoked **Sync to Mobile**; the Site's `/sync` page opened and accepted the update; reopening the hosted Organizer Site in a desktop browser showed the newly added chat. This strongly confirms user-triggered, one-way desktop→Site snapshot updates are working beyond the automated tests. Do not claim automatic/background sync or mobile→desktop sync is implemented, and do not claim comprehensive retry, reauthentication, concurrent-update, or cross-device testing.

**Project link incident, as observed November 29 (see December 3 retest below):** On iPhone, chat links appear to open the intended conversation, but project links reportedly open the ChatGPT native app without reliably navigating to the specified project. The user has not yet completed the planned Notes-versus-Safari-versus-Site link comparison. At this point successful snapshot synchronization alone was not evidence that iOS project deep links worked. Follow-up should isolate iOS Universal Link/app routing, possibly preserve native chat links while opening project URLs in Safari if needed.

**Development status:** alpha.52 Sync to Mobile accepted by owner in initial practical testing; public release, PR #6 merge and wider QA are separate decisions. Site privacy remains `Just me`.

## November 29, 2026 — future Mobile Companion wizard and sync roadmap (owner-directed)

The owner explicitly wants to return to and **productize the entire Mobile Companion creation workflow**, but is postponing implementation while testing project links on iPhone later on November 29. This note is a prioritized design backlog, not a request to implement or enable unattended syncing today.

### Priority 1 — user-facing Mobile Companion setup wizard (not implemented)
- Integrate a guided **Create / Set up Mobile Organizer** flow into the desktop Tampermonkey Organizer, suitable for ordinary end users without Cloudflare, a custom domain, GitHub or developer experience.
- Guide the user through checking ChatGPT Sites eligibility, preparing a clean snapshot, creating an **OpenAI-hosted ChatGPT Site**, restricting sharing to **Just me** by default, and returning/configuring its Site URL for future synchronization. A generated Site-building prompt/package and install instructions are viable initial steps; do not claim direct Site creation API support until one is actually available.
- Explain privacy implications of exporting titles and URLs, require explicit user approval for first upload, preserve the existing manual JSON export and Sync to Mobile functionality, and support iPhone Home Screen setup after the Site is created.
- Crucial general-product constraint: the current alpha.52 Site origin is **hard-coded to the owner's personal Site**. Before distributing this wizard or synchronization to other users, design secure per-user Site URL/identity configuration and a permission boundary. Never send another user's snapshot to the owner's example Site. Validate destination host and exact API contract, and ensure success states are attributable to the user's own authenticated Site.

### Priority 2 — optional automatic desktop → Site synchronization (not implemented)
- Consider automatic syncing after a user **adds, removes, renames, recategorizes, reorders or otherwise edits** saved projects/chats, profile membership, categories/profiles or Quick Links. Only changes that affect the mobile snapshot should trigger synchronization.
- Discuss opt-in vs opt-out, when to ask for permission, how to surface active/paused/failed/last-synced state, and whether to include a manual **Sync now** button as a fallback. Default to an explicit, user-controlled policy while designing.
- Technical discovery needed: whether browser-origin constraints and the Site's authenticated session permit truly unattended uploads when Tampermonkey runs on ChatGPT. The current alpha.52 workflow **requires a Site tab** for a same-origin authenticated POST. Do not assume background sync is possible or safe without testing; a queued sync, debounced notifications, a background/hidden tab, or a different authorized API model may be alternatives. Avoid repeatedly opening tabs or silently transmitting private data.
- Handle retries, sign-in expiry, stale concurrent snapshots, offline state, and multiple desktop tabs; preserve the server's rejection of invalid/stale data and the rule that success is confirmed only on HTTP 200 with `ok:true`. Be clear that a new snapshot may supersede pending updates.

### Priority 3 — iOS project links (resolved in owner retest December 3; historical test plan)
- The owner will perform additional testing of project URLs on iPhone later on November 29, 2026. Chat deep linking appears to work but project links may launch the native ChatGPT app without selecting the requested project.
- Compare tapping the exact project URL from Apple Notes, pasting it into Safari's address bar, and opening it from the private Organizer Site. Determine whether URL construction, ChatGPT iOS Universal Link routing, or Site navigation causes the failure. Do not prematurely rewrite project URLs or change already-working chat links.
- Distinguish this navigation issue from synchronization; sync was **already user-confirmed working** in alpha.52.

### Low priority — mobile → desktop changes
- The owner is **not prioritizing** editing Organizer data on mobile or two-way synchronization. The mobile Site is principally a **read-only navigation companion**, and there is not yet an obvious experience for adding a ChatGPT conversation/project from the native ChatGPT mobile app into Organizer.
- Revisit only if a compelling, practical mobile intake workflow is identified. If explored later, it will need conflict resolution, authentication, privacy, and clear source-of-truth rules. Do **not** expand initial wizard/sync scope to include this.

### Decision boundaries and next session
- Current proven capability: desktop alpha.52 **manual Sync to Mobile** → signed-in private ChatGPT Site v2. The owner positively verified a new chat appeared after syncing.
- **No automatic synchronization, universal guided Site creation, or mobile editing has been built.**
- User did **not** authorize changing the deployed Site, enabling unattended sync, or shipping to public `main` in this planning discussion. Draft PR #6 remains unmerged.
- Resume with a wizard architecture/design pass first, then evaluate automatic sync feasibility and safety; retain iOS project-link checks as regression coverage.

## November 29, 2026 — owner-approved customization design direction

The owner wants generated Organizer Mobile Sites to be user-customizable (for example, asking their own ChatGPT to change colors), **without** allowing ordinary style work to break synchronization, saved URLs, storage or authorization. This has been specified as a future **three-tier customization contract**: green presentation freely customizable; amber behavior changes allowed when compatibility tests pass; red data/auth/sync core protected by architecture, versioning and testing (not literally impossible to edit). A future blank starter should ship isolated presentation/data/core modules, explicit instructions for fresh ChatGPT sessions, sanitized fixtures and a test suite runnable after customization. Still **planned**, not implemented in the current live Site or desktop alpha.52.

Read [Mobile Companion Customization Contract](AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_CUSTOMIZATION_CONTRACT.md) before designing the starter/setup wizard. The transferable idea is also documented as [SwiftClick Customizable Presentation / Protected Core Pattern](SWIFTCLICK_CUSTOMIZABLE_PRESENTATION_PROTECTED_CORE_PATTERN.md); possible application to future products is exploratory and decided during product design.

## November 29, 2026 — starter prompt + external specification (broader product pattern)

The owner clarified that the proposed public Mobile Companion setup guide is also an instance of a **general SwiftClick development/distribution pattern**: hand an end user a short starter prompt referencing maintained, externally hosted, versioned instructions, starter code, examples, schemas and tests. The user's **fresh ChatGPT session** should be able to retrieve the complete generic build context, create its own private product instance, and verify compatibility without project history. Personal data is supplied only through a subsequent authorized workflow. The pattern is documented independently at [Starter Prompt + External Versioned Build Specification](SWIFTCLICK_EXTERNAL_BUILD_SPECIFICATION_PATTERN.md) and complements the separate UI customization/core protection pattern. **The actual public Mobile Companion v1 setup guide and generic tested starter are not yet created; do not pretend the proposed URL is live or wire it into the desktop wizard.**

## November 29, 2026 — expanded product/architecture documentation (planning complete; implementation deferred)

The owner requested a more complete record of the **blueprint-distributed personal application** strategy and its immediate Organizer application, then paused work for the day. Three living architecture references were expanded:

1. [Starter Prompt + External Versioned Build Specification](SWIFTCLICK_EXTERNAL_BUILD_SPECIFICATION_PATTERN.md) — a cross-project distribution model: short user starter prompt → public maintained, versioned spec and pinned generic starter → fresh user-controlled AI session builds private instance. Includes operating/cost model, reproducibility and security gates, prompt-supply-chain risks, industry-adjacent approaches, a proposed I Ching proof of concept, and criteria for choosing this model instead of SaaS.
2. [Customizable Presentation / Protected Core](SWIFTCLICK_CUSTOMIZABLE_PRESENTATION_PROTECTED_CORE_PATTERN.md) — cross-project green/amber/red boundaries, physical module isolation, regression and rollback workflow, and I Ching and Organizer examples. A user's AI may restyle presentation, but core contracts need deliberate engineering and testing.
3. [Mobile Companion Customization Contract](AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_CUSTOMIZATION_CONTRACT.md) — specific Organizer wizard stages, privacy-first empty starter, v1 sync invariants, user-specific Site configuration prerequisite, failure semantics, iOS link issue, and release acceptance gates.

**Priority on return:** Build the **actual generic, non-personal starter** and proposed `docs/mobile-site/v1/setup.md` in this dev branch; copy the exact snapshot field structure from the source and tests into a machine-readable schema and fixtures; exercise a fresh ChatGPT Work session and privacy/sync/customization tests. **Only after those pass**, connect the public versioned guide to an end-user desktop setup wizard. The developer's personal Site URL in alpha.52 is not valid for general users. Auto-sync is opt-in future exploration; two-way mobile editing remains low priority.

**Status/claim discipline:** The owner confirmed one practical alpha.52 desktop→Site sync of a newly added chat. No public generic starter, clean-room rebuild, dynamic per-user host permissions, or auto-sync is validated. iPhone project navigation was subsequently owner-confirmed on December 3; vendor fix is unconfirmed. This entry documents design and acceptance criteria **without modifying working script, Site, or public `main`**.

## December 3, 2026 — iPhone project link retest

- **Initial failure:** An ordinary project URL (`https://chatgpt.com/g/<project-id>/project`) worked in Safari and could launch ChatGPT, but did not reliably navigate to the project's chat list when opened from the Mobile Companion, Apple Notes or Mail. Individual conversation links worked. This isolated the symptom from snapshot sync and pointed to iOS/ChatGPT link handling.
- **Retest:** The owner reported that both project-to-project tests from Notes using `https://chatgpt.com/app/g/<project-id>/project` succeeded. The original, unchanged Mobile Companion links also worked again on the owner's iPhone. A successful test means the target project's **chat list** opens and a conversation can be selected, not merely that the app launches or displays a folder screen.
- **Resolution:** Working on the owner's iPhone as of this check; exact cause unconfirmed. The private Site remained on v2 and no userscript, Site, sync schema, saved URL, or privacy setting changed for this incident. The [iOS App Store history](https://apps.apple.com/us/app/chatgpt/id6448311069) listed recent build `1.2026.328`, but neither its generic notes nor [OpenAI's release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) identified this fix, and the installed build on the test device was not recorded. Do not infer a vendor fix or broad acceptance from this retest.
- **If it regresses:** Record the installed ChatGPT app version and reproduce from the Home Screen Mobile Companion with one known project and one known conversation. Start in a different project, then compare the original and wrapped project URLs from Notes; observe app versus browser, exact project, and chat-list destination. Keep original links by default. The wrapped form is a tested diagnostic candidate, not a documented project API. OpenAI's [iOS link configuration](https://chatgpt.com/.well-known/apple-app-site-association) also lists `no_universal_links=1` as an opt-out if an explicit browser-only fallback is needed. Do not change project sharing or commit personal URLs, private project titles, snapshots, or device data to test this.

## December 3 — alpha.53 acceptance and creation-path update

Mobile Dots requirement (approved December 3, 2026): add a fixed, general-purpose Dots shortcut (`https://chatgpt.com/dots`) to a ChatGPT Tools/features area in generated Mobile Companion Sites, near Scheduled if that tile exists. Use an ordinary HTTPS anchor and native app routing when supported; verify actual destination on-device, and permit ordinary browser behavior when native routing is unavailable. No Scout-specific URL, account ID, handoff action, or private data. Keep the static tool catalog separate from the synchronized v1 snapshot and user Quick Links; mobile display preferences may be local and must not modify desktop tool preferences or synchronized data. Do not add fields to v1 or rewrite project/chat URLs. Existing live Site requires a separate Site edit and device acceptance; this requirement is not proof of implementation.

Owner confirmed desktop Dots works in Firefox and reconfirmed ordinary project links from the Mobile Companion open the native ChatGPT project. No link rewriting required. Retain existing Site privacy and sync protocol. Prioritize generic starter and setup wizard rather than further speculative deep-link experiments.

## December 3 — generic starter implementation candidate

A portable starter and draft clean-room build specification now live in `docs/mobile-site/v1/`. ChatGPT Sites is the first target; alternate local/cloud storage adapters remain possible. Includes source modules, schema, fictional fixture, conditional D1 adapter, private API handler, mobile views, manual import and automated checks. Actual Sites platform authorization/binding adapter and private deployment must be completed and verified in a fresh Work session. Current desktop alpha.53 and original Site are unchanged. Do not wire into distributed wizard until clean-room deployment, per-user destination configuration and privacy gates pass.
