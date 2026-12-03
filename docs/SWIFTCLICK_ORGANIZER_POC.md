# AI Workspace Organizer — Technical Proof of Concept

> **Current alpha.53 development candidate (alpha.44 owner-approved on November 16, 2026):** The latest section below and actual development-branch code supersede the [alpha.34 handoff](SWIFTCLICK_ORGANIZER_HANDOFF_2026-11-14.md) on startup/storage behavior. Alpha.35 removes pre-V2 migration and legacy-mode writes while preserving Stage 1.5 explicit membership. Earlier alpha narratives remain historical. This build is experimental and has not been merged to `main`.

**Cross-project standards derived from this PoC:** [Design Patterns — Organizer, Shortcut & Collection Tools (v0.1)](https://docs.google.com/document/d/1qmOF-Se8by2fFnUIFbx1e9QmpuGJ-H2605hagWHTUoE/edit?usp=drivesdk) in Google Drive → Web App Development Standards → 02 - Human-Centered Design. This is the reusable design checklist for similar products (including non-userscript products); the chronological sections here remain the implementation record. The checklist should be considered at the start of future collection/shortcut-organizer design discussions, not blindly applied.

Status: experimental / development branch only  
Tracking: [Issue #5](https://github.com/teddshapiro/swift-click-userscripts/issues/5)  
Script: root-level `swiftclick-organizer.user.js` (0.1.0-alpha.53)  
Branch: `feat/swiftclick-organizer-poc-20261111`

## Intent

Provide a category-first **front door** to ChatGPT, not a permanent replacement sidebar. On an initial visit to the ChatGPT home route, the organizer opens. After choosing a native project or chat link it gets out of the way. On direct/deep links to a chat or project, it does **not** auto-open. A compact header-adjacent launcher (with a safe right-edge fallback) reopens it; the launcher remains outside ChatGPT's React-managed header and sidebar.

This is *not* yet an account-wide conversation database or final visual design.

## What currently works in the PoC

- Standalone Tampermonkey script limited to ChatGPT domains.
- Flat category-first opening screen: Family; My Health; Finances; Home; SwiftClick Business; Generative AI; Hobbies & Interests; Uncategorized. Each category contains **only ChatGPT projects and conversations**, with no subcategories.
- Clickable flat virtual categories and global title search. The Cinema Decoder **project** is a normal item inside Hobbies & Interests—not another SwiftClick category.
- **Manual-only collection:** no automatic inventory discovery from the ChatGPT sidebar, current URL, or project/chats on page load. Only explicitly saved shortcuts are listed. The script still observes a native **Project home** menu when the user deliberately invokes its add action; it does not index that menu until the user confirms Save.
- Per-item category picker. Category assignments persist via Tampermonkey values, keyed to the link identifier.
- **Add project** manual shortcut form: enter a project name, paste its existing ChatGPT project URL, choose a virtual category. Saved manual project shortcuts reappear after refresh even when ChatGPT has not loaded them into its sidebar.
- Saved project shortcuts can be removed from SwiftClick without affecting ChatGPT.
- Saved **Project** and **Chat** rows are the only inventory. Any link explicitly saved in an earlier alpha version remains; links that were only transiently observed in old versions are no longer shown until added manually.
- Category pickers offer the locally configured flat top-level categories; the nested options no longer exist. Category names, display order, creation, and deletion are user-managed in **Manage categories**.
- Native ChatGPT links remain intact; regular click closes the organizer, modified/middle clicks preserve their browser behavior.
- Close button, Escape, click-outside dismissal, Tampermonkey menu command, and a fixed floating launcher outside ChatGPT-owned navigation.
- Shadow DOM, constructed stylesheets with fallback, explicit DOM element creation; broken-CSS detection closes the overlay.

## Deliberate limitations

1. **A curated inventory, not an account-wide inventory.** SwiftClick intentionally lists only projects and chats explicitly saved through its controls. Opening or expanding ChatGPT's sidebar by itself does not add anything.
2. Existing **saved** project/chat shortcuts, categories, and manually arranged order survive this update. Old **category-only** chat assignments without a stored URL/title are retained as metadata but cannot appear until the user manually adds that chat. Account/workspace isolation is still absent: use one ChatGPT account per browser profile. Only explicitly saved titles and URLs—not message bodies—are stored in Tampermonkey.
3. The PoC does not infer that a chat belongs to a project, so project assignment **does not automatically assign its conversations** yet. The hierarchy is virtual.
4. Top-level categories can be **created, renamed, deleted, and reordered** using Manage categories; their internal IDs remain stable on rename. Saved projects and chats can be reordered by drag-and-drop and keyboard in each category. The Uncategorized inbox is always retained.
5. During a **user-triggered project intake**, SwiftClick tries to read the selected sidebar project title before ChatGPT navigates, or finds the selected project's link by ID. If it cannot verify a title, the input remains editable and may be blank; no other open project's title should be substituted. No hidden ChatGPT APIs or message-body scraping.
6. Does not move, delete or rename ChatGPT content, alter project instructions, call external APIs, or use AI.
7. Earlier versions have been visually checked in a logged-in Firefox session; **alpha.8's manual-only behavior and project-name autofill still require user acceptance** before release.

## Manual Firefox + Tampermonkey test procedure

1. Visit [the branch's raw script](https://raw.githubusercontent.com/teddshapiro/swift-click-userscripts/feat/swiftclick-organizer-poc-20261111/swiftclick-organizer.user.js). Install it in Tampermonkey, or create a new userscript and paste the full source. **Do not replace an existing production userscript.**
2. Confirm Tampermonkey displays **AI Workspace Organizer (Technical PoC)** version `0.1.0-alpha.10`. The development script deliberately has **no** production `@updateURL` or `@downloadURL`; reinstall from this branch for new PoC revisions.
3. Open `https://chatgpt.com/` in a **fresh tab**. Verify the front door appears automatically, is styled, and shows the expected category cards.
4. Click Family. It should show projects/chats directly and a **← Categories** button; there should be no Henry/Bradley folder tiles. Return to Categories; enter Hobbies & Interests. **Cinema Decoder** should appear as a project row—not as a subcategory card.
5. Expand/collapse native ChatGPT sidebar sections and reopen SwiftClick. **Nothing new should appear** unless you explicitly saved it; only previously saved shortcuts are listed.
6. Add an existing project through the native three-dot menu's **Add to AI Workspace Organizer** companion control. Verify the selected project's **name and URL** are prefilled, then choose Family and Save. Reopen and refresh to confirm persistence.
7. Use **+ Add project** to paste a project URL manually as a fallback. Use **+ Add chat** while viewing a chat to prefill its current URL and title when available; alternatively paste a chat URL and name manually. Confirm saving and persistence in a selected category.
8. With Organizer dismissed, hover over multiple native ChatGPT project rows and confirm the three-dot action menu and New Chat icon appear and are clickable. Verify their behavior with the userscript enabled. The launcher must remain outside the sidebar (right edge of viewport).
9. Click a saved chat/project. Verify ordinary ChatGPT navigation occurs and the organizer disappears. Refresh a deep chat URL: it must **not** auto-open. Click the launcher to open manually.
10. Test Ctrl-click/middle-click a destination, Escape, outside-click, narrow windows, and both light/dark ChatGPT settings. Verify the original ChatGPT UI stays functional.
11. Confirm the browser's Network panel shows **no SwiftClick or third-party HTTP requests** made by this script; verify the PoC does not access conversation message bodies.
12. Check the browser console for `[AI Workspace Organizer]` warnings. Report a screenshot of a missing launcher, unstyled overlay, or missing visible link along with the route and browser version.

### Return evidence before release

- Firefox/Tampermonkey versions and whether the script was installed from the branch.
- Screenshot of the home modal and launcher placement.
- Count of saved projects/chats and whether a deliberately opened project prefilled the right name/URL.
- Pass/fail for auto-open, native click + dismiss, persistence, direct-link bypass, Esc, project hover controls (three-dot/New Chat), and light/dark styles.
- Any console errors.

## Automated checks

Run locally from repository root:

```bash
node --check swiftclick-organizer.user.js
node --test tests/swiftclick-organizer.test.cjs
```

CI workflow for the development branch/PR is `.github/workflows/swiftclick-organizer-poc.yml`. Tests cover route guards, link parsing, flat-category migration, saved chat/project URL validation, and static privacy/HTML-injection regression checks. They **cannot** replace logged-in Firefox/Tampermonkey acceptance.

## Post-PoC MVP decisions

- Identify a privacy-safe stable account/workspace scope before retaining a persistent link inventory.
- Do **not** reintroduce automatic sidebar indexing or export-driven bulk discovery without a new user decision; manual intake is the deliberate default.
- Improve manual intake when ChatGPT changes its native menu or project-row structure; preserve the fallback to editable name and pasted URL.
- Add editable/reorderable categories, then optional favorites and recent items.
- Detect and validate real project→chat relationships instead of guessing from sidebar proximity.
- Consider dashboard-wide CSP testing and more robust launch placement/accessibility.
- Only after approval: promote a stable filename on main, add canonical raw-main update/download metadata, and bump to a release version.

## Alpha.3 regression: ChatGPT native project hover controls (2026-11-11)

A user observed that the native sidebar project hover actions (three-dot menu and New Chat button) disappeared while the alpha.2 userscript was active. Code inspection identified a plausible source: `positionLauncher()` inserted the SwiftClick launcher as the first child of the detected ChatGPT `nav`/sidebar element, changing React-owned navigation DOM and potentially its hover/layout selectors. This was a risky DOM mutation and should never have been done.

**Change:** Remove all sidebar launcher insertion/repositioning logic. Mount the launcher only as a top-level `document.body` child with fixed positioning on the right edge of the viewport. Keep discovery read-only (querySelectorAll) and the organizer overlay in its own Shadow DOM. The new regression test rejects the prior `sidebar.insertBefore` behavior.

**Status:** Strong code-level fix, but not yet verified in the logged-in ChatGPT sidebar. Compare project hover controls in Firefox with alpha.3 enabled vs disabled and report any remaining difference. No ChatGPT projects or existing SwiftClick assignments are altered.


## Alpha.4 contextual menu intake prototype (2026-11-11)

**Goal:** Add an existing project to SwiftClick from its native ChatGPT three-dot menu without asking the user to copy the Project Home URL manually.

**Behavior:**

1. In ChatGPT's sidebar, open the three-dot menu for an existing project.
2. When that native menu contains an explicit **Project home** command, a separate small **＋ Add to AI Workspace Organizer** companion action appears near the menu.
3. Clicking that companion action either reads a validated project URL already on the native Project home link or invokes the native Project home command and waits for a newly observed project route.
4. SwiftClick opens its intake screen showing the detected project URL, a name field, and a category picker. Confirm/save to store a local shortcut. The project itself is untouched.

**DOM safety:** The script does **not** insert a child into React-owned native ChatGPT menus or the native project sidebar. It only observes visible native menu structure, temporarily mounts a separate fixed-position Shadow DOM action in document.body, and uses native Project home navigation when needed. The companion is visually adjacent to (not literally inside) the native menu. This is intentional: editing React-owned menus previously caused sidebar regressions.

**Safety boundary:** It must not use the currently open project as an identifier for an unrelated sidebar project's menu. If no native Project home menu item is available, the companion action will not appear; retain the manual **+ Add project** fallback. If the native Home navigation fails to yield a new valid project route, SwiftClick shows a short error and does not store a guessed project.

**Historical Firefox/Tampermonkey manual acceptance checklist for alpha.4:**

- [ ] Hover a project row and open its three-dot menu. Its native controls and options still work.
- [ ] Companion **＋ Add to AI Workspace Organizer** appears beside the native menu (the native menu items remain unchanged).
- [ ] Click the companion from a project **different from the currently open project**. The resulting intake must show the *selected* project, never the project already on-screen.
- [ ] Name and URL are correct (or a name field is left editable when the menu's link lacks title metadata).
- [ ] Choose Family → Henry or Hobbies & Interests → Cinema Decoder, then save. Verify saved shortcut under that category after refresh.
- [ ] The existing manually added project is updated by identifier rather than duplicated.
- [ ] Escape/cancel without saving does not create a shortcut.
- [ ] The companion does not show for a chat's three-dot menu or generic site menus.
- [ ] If the companion does not appear, inspect whether the native menu has role=menu and a **Project home** menuitem. Capture a safe screenshot/DOM sample without conversation text for selector adjustment.
- [ ] Verify Firefox both light/dark ChatGPT themes, project menu near viewport bottom, and original three-dot/New Chat controls.

**Not yet verified:** We cannot execute an authenticated Firefox session against the user's ChatGPT UI from the GitHub CI environment. The current implementation and selector assumptions are based on the user-supplied screenshot and browser-compatible DOM conventions; manual acceptance is required. Keep PR #6 draft and do not merge into main.


## Alpha.5: navigation intake + project model consolidation (2026-11-11)

### User feedback
- The menu-adjacent action appeared and opened SwiftClick intake, but the modal disappeared almost immediately.
- The organizer showed **Saved project** and **Project** badges for different project-link acquisition methods, leading to confusion.
- A discovered project could have a saved category assignment but disappear from SwiftClick after reload because only its identifier-to-category mapping was stored.

### Root cause and fix
- The ordinary 1-second route monitor closed any open SwiftClick overlay after ChatGPT navigated to native Project home, including the intake overlay that the navigation itself created. The intake handler now adopts the new pathname *before* displaying the form. The monitor resolves a pending intake transition before applying normal navigation dismissal. A short-lived tab-only sessionStorage intent is used to recover across a full navigation/reload; the intent is cleared on successful handoff or timeout.
- Both source paths now render the single **Project** item type. A local persistence distinction remains internal; items are deduplicated by parsed project identifier.
- Assigning a discovered project now also saves its validated project name and URL as a durable local shortcut. Existing saved shortcuts and category mappings remain in the same Tampermonkey storage keys; no migration or reset needed.
- Dropdowns show full category paths, and discovered document-style titles such as `ChatGPT - Cinema Decoder - Project` are displayed as `Cinema Decoder`.

### Acceptance tests for alpha.5 (Firefox/Tampermonkey)
1. Update the single existing AI Workspace Organizer script to **0.1.0-alpha.5** and reload ChatGPT. Existing assignments and saved shortcuts must remain.
2. While viewing project A, open project B's three-dot menu and select **Add to AI Workspace Organizer**. ChatGPT should navigate to B and show the intake form for B. **The intake should remain open** until Cancel, Escape, or Save.
3. Choose **Hobbies & Interests › Cinema Decoder** and Save. Confirm the project appears inside Cinema Decoder, including after a hard refresh with its native sidebar entry collapsed.
4. Open **Hobbies & Interests** and inspect rows. Both preexisting manually added projects and discovered projects should read **Project**, not **Saved project**. The subcategory count includes projects assigned to the subcategory, not projects assigned only to the parent.
5. Find a project with the regular ChatGPT sidebar that was *not* saved through intake. Change its category from Uncategorized to My Health or another category; refresh and collapse its ChatGPT sidebar entry. SwiftClick should still show it, with only one copy per project ID.
6. Cancel an intake without saving. It should not register a persistent shortcut unless that project had already been saved previously.
7. Confirm that a normal navigation to another chat still closes the organizer. Native project menu actions, hover icons, and New Chat must remain functional.
8. If the intake still flashes, record whether ChatGPT's URL changed and whether it fully reloaded. A Firefox console warning is useful; no private conversation text is needed.

**Status:** automated test coverage and syntax checks are available in GitHub Actions, but live Firefox/Tampermonkey behavior is pending user verification. Keep draft PR #6 unmerged until acceptance.


## Alpha.6 — flat categories and saved chat shortcuts (2026-11-11)

### Why this changed

In Firefox, Hobbies & Interests displayed a large **Cinema Decoder** category tile above the actual **Cinema Decoder** project. The project was assigned to the parent, while a chat such as **Transcript Content Warning** had been assigned to the child. Clicking the child tile therefore did not open the actual project and could yield an empty view if the chat was not loaded into the sidebar.

The user explicitly requested a **flat, category-first** system with only projects and chats under each category; nesting is postponed.

### New data model

- Exactly six top-level SwiftClick categories: **Family**, **My Health**, **SwiftClick Business**, **Generative AI**, **Hobbies & Interests**, **Uncategorized**.
- No nested category tiles or paths. Within one category, rows are only native **Project** or **Chat** shortcuts.
- **One-time, idempotent, non-resetting migration** of saved category assignments on startup:
  - `henry`, `bradley`, `family-other` → `family`
  - `cinema` → `hobbies`
  - All other valid top-level category IDs remain unchanged.
- The existing key `swiftclick-organizer-poc.assignments.v1` is reused and its value version increments to 2; project links under `manualProjects.v1` are unchanged.
- Explicitly categorized **chat links and titles** now persist under the new local key `swiftclick-organizer-poc.savedChats.v1`, using validated ChatGPT URLs and chat IDs. No message bodies are read/stored; no network requests.
- Prior category-only chat assignments are preserved and upgraded to saved chat shortcuts **when their links are observed again**. An old chat that is not currently visible in native ChatGPT navigation may need to be visited again for its title/URL to be recovered.

### Alpha.6 acceptance / regression checks

1. Install alpha.6 over alpha.5 in Tampermonkey; **do not clear labels or storage**.
2. Reopen the organizer. Home shows six top-level category cards; no Henry, Bradley, or Cinema Decoder child tile.
3. Open **Hobbies & Interests**. Expect **AI Video** (project), **Cinema Decoder** (project), and **Transcript Content Warning** (chat) directly, *provided the previously assigned chat was indexed during this session or persisted as a shortcut*. All should use the same category selector.
4. Verify a previously nested Cinema Decoder chat now displays the category **Hobbies & Interests**. Verify previously nested Henry/Bradley items under Family.
5. Assign a newly observed chat to **My Health**; refresh ChatGPT while its native sidebar entry is not loaded. Its name and direct chat shortcut should still appear under My Health. Save the same chat again and confirm there is only one entry.
6. Confirm the Cinema Decoder **project** row navigates to ChatGPT Project Home; the extra Cinema Decoder *category box* must not exist.
7. Confirm the native three-dot menu, project intake, launcher, native New Chat buttons, and direct-link auto-open exceptions continue to work.
8. The status count may still be incomplete for *unassigned* ChatGPT chats; this remains a known PoC limitation.
9. Confirm the local Tampermonkey data was preserved from alpha.5, and the project/chat assignment migration does not re-run unnecessarily upon subsequent reloads.

**Current status:** code and automated tests are available in the same development branch and draft PR #6. Firefox acceptance is still required before merging/releasing. The older alpha.3–5 sections above are historical design notes, not current UI requirements.

## Alpha.7 — custom drag-and-drop order inside categories (2026-11-11)

User requested direct reordering of projects/chats inside a flat category (for example AI Video, Cinema Decoder, Image Production within Hobbies & Interests).

### Behavior

- Each project/chat row now has an **⠿ drag handle** at the left while browsing a category. Drag the handle and drop the item above/below another row. An insertion border marks before or after.
- Rows can mix both kinds of item; drag affects **SwiftClick's display order only**, never ChatGPT project/chat membership.
- **Keyboard fallback:** focus the handle (Tab), then press **Arrow Up** / **Arrow Down** to move one position. Focus follows the moved handle.
- Changes persist locally in Tampermonkey under a new isolated key `swiftclick-organizer-poc.categoryOrder.v1`, one ordered ID list per category. Previous category labels and saved links remain untouched.
- New/previously undiscovered items append after a category's saved order. Reordering preserves IDs not presently visible because ChatGPT's sidebar inventory is incomplete.
- Moving an item into a different SwiftClick category or removing a shortcut clears its old position; the item enters its new category at the end until reordered.
- A **Reset order** control is available within categories that have a custom order. It returns that category to the original default ordering without affecting any other category.
- Drag handles do not appear on the category-first home screen or in global search results; reordering is disabled in search to avoid ambiguous cross-category changes, and in categories with more than 250 displayed items for this PoC.
- Browser native drag data contains only the harmless text `AI Workspace Organizer`, not a URL, project title, or message data. Drag logic lives entirely in the organizer's Shadow DOM, without altering ChatGPT-native sidebar or menus.

### Manual Firefox/Tampermonkey acceptance

1. Update the existing SwiftClick userscript to **0.1.0-alpha.7** (ensure only one copy is enabled) and reload ChatGPT. Do **not** clear stored categories.
2. Go to **Hobbies & Interests** and drag **Cinema Decoder** above **AI Video** using the ⠿ handle. Verify the visual order changes immediately.
3. Close/reopen the organizer and reload ChatGPT. Confirm the custom order remains, with the projects still opening their correct native ChatGPT URLs.
4. Focus the handle for **Image Production**, press Arrow Up, and verify it moves one row upward; test Arrow Down and that focus stays on the handle.
5. Change **Cinema Decoder** to another category, then return it to Hobbies & Interests. It should appear at the end of the category until reordered. The other items' relative order should not change.
6. Search for a project; confirm search results are navigable but do **not** show drag handles.
7. Choose **Reset order** in Hobbies & Interests. Only that category's manually chosen order resets.
8. Confirm native ChatGPT project hover menus, New Chat buttons, existing saved categories/chats, and menu intake remain functional.

### Limitations

- Browser-native HTML drag and drop is optimized here for desktop mouse/trackpad. Touch/pointer gesture-specific reordering can be considered later.
- The repository's Node tests cover ordering logic and safety invariants. The graphical drag interaction itself still requires logged-in Firefox/Tampermonkey validation.
- Cross-account/workspace storage isolation remains future work; treat the local browser profile as one ChatGPT account.

## Alpha.8 — manual-only project/chat collection and project-name autofill (2026-11-12)

### User decision

The user prefers **manual curation** over passive automatic discovery. Browsing ChatGPT, opening the sidebar, or opening a new project/chat must never populate SwiftClick's library. Keep the existing category-first home screen and drag-and-drop category order.

### Behavior now

- Remove the old \`collectLoadedLinks\` and \`indexAnchor\` paths completely, including calls during initialization, overlay opening, sidebar mutation, and route changes. The remaining MutationObserver only detects the **open Project Home menu**, so the explicit Add companion still appears.
- Seed the organizer library exclusively from existing manually saved project shortcuts (\`manualProjects.v1\`) and chats (\`savedChats.v1\`). **Do not reset existing data.** Existing category mappings and custom order remain intact.
- Project intake via the native three-dot menu now captures the clicked project's sidebar **name and link identity** on user interaction before React opens its menu. That name is carried through the project's native navigation, including across a full reload using a short-lived tab session intent.
- When the menu has a project link but the click-capture fails, a targeted search for that exact project's sidebar anchor label is permitted **only after** the user selects the SwiftClick Add action. This does not index or save anything.
- Name selection is guarded by project ID: if the clicked row's ID is not the Project Home destination's ID, do not use the unrelated row name. Previously saved title or the destination's title can be used as a fallback. If name is unavailable, leave the required text input editable rather than falsely asserting "Unnamed project".
- The organizer now provides **+ Add chat**. While viewing a chat, clicking it pre-fills the chat URL and available title. Alternatively the user can paste a link and name manually. Choosing a category and Save explicitly stores the shortcut.
- Users can still use **+ Add project** with pasted name/URL and choose a category. These explicit actions are the only ways to add inventory, aside from already saved items.
- No undocumented ChatGPT API requests, no message extraction, no background indexing, and no mutations of native ChatGPT projects/chats.

### Firefox/Tampermonkey acceptance

1. Upgrade the existing installation to **0.1.0-alpha.8** without clearing Tampermonkey data; ensure exactly one copy of the script is enabled.
2. Verify **Hobbies & Interests** still contains existing saved projects such as AI Video, Cinema Decoder, and Image Production in the custom drag order.
3. While viewing project A, open project B's native three-dot menu. Select **＋ Add to AI Workspace Organizer**. Confirm the intake name is **B's name**, not "Unnamed project" or A's name; the URL must point to B.
4. Save to a category and refresh. Confirm one shortcut for B, without duplicates or lost prior assignments. Repeat with a project that has not been saved previously.
5. If the name cannot be captured, it must remain editable and the project URL must still be prefilled. Record the screenshot and the exact visible project row label so its DOM structure can be debugged.
6. Open a chat, click **+ Add chat**, confirm title and URL prefill, assign to a category and Save. Reopen on a different chat; the saved one must remain. Try a manually pasted chat URL from a project where no chat is currently open.
7. Expand sidebar projects/chats, switch conversations, and navigate projects without clicking Add. Verify **no new items appear** in SwiftClick even if visible natively.
8. Verify normal ChatGPT project menus, hover controls, New Chat, project instructions, launcher behavior, and direct-link bypass still work.
9. Verify local save data unchanged except explicit saved items; no message body data or SwiftClick network requests.

### Known limitations

- Automatic indexing is intentionally disabled. Previously visible-but-not-saved items in older builds will no longer appear. Re-add them manually when wanted.
- Old category assignments with no saved title/URL remain in local storage but cannot display until the link is manually added again.
- ChatGPT may change its DOM structure or title markup; this contextual name capture still needs Firefox validation on the current live interface. A blank name is a safer failure than copying the wrong project's title.
- Multiple ChatGPT accounts in a single browser profile are not isolated. Browser-native HTML drag and drop remains desktop-oriented.

**Current status:** source and automated tests on the feature branch; manual Firefox acceptance pending. Keep PR #6 draft and \`main\` unchanged.

## Alpha.9 — compact two-column category cards and on-demand editing (2026-11-12)

### User feedback

The previous category list showed one full-width row per project/chat, with the category selector and Remove shortcut button always visible. This made the front door feel more like an administrative table than a compact launcher. The user requested two columns, with each card showing only the **drag handle → Project/Chat → title → small edit icon**. Category selection and shortcut removal should appear only when Edit is opened.

### Implementation

- On desktop-width dialogs, each category now uses a **two-column CSS grid** of equal-width tiles, filled **left to right, then top to bottom**. Below 720px viewport width, it becomes one column.
- Each tile presents the drag handle (when manual category ordering is available), a compact Project/Chat label, a single-line link title (native title tooltip for overflow), and a small ✎ edit control with an accessible label.
- Clicking ✎ toggles a **per-card floating edit panel**, not a persistent row of controls. The popover has a category selector, Remove shortcut (with the prior confirmation and local-only semantics), and Close. Only one editor can be open; clicking outside closes it; Escape closes the editor first, then the organizer on a second press.
- The popover is positioned above its card when needed to avoid the bottom of the scroll region.
- Existing **category assignments, local shortcuts, and ordered ID lists are unchanged** by upgrading. No storage schema migration.
- Drag/drop remains confined to SwiftClick's Shadow DOM, without touching native ChatGPT. In the two-column grid, dragging the handle onto a card's **left half inserts before it**, and dragging onto its **right half inserts after it**. Left/right insertion indicators confirm the direction. This supports moving between columns while maintaining a single persistent reading order.
- Keyboard handle Arrow Up/Down still moves one position in the persisted reading order; global search and category-home view remain non-draggable.
- Desktop-sized cards are not divided into two independent columns of storage: they are a visual two-column presentation of one ordered list. This is intentional so the order remains stable when the window narrows.

### Acceptance in Firefox / Tampermonkey

1. Update the single script installation to **0.1.0-alpha.9** and reload ChatGPT. Do not clear local Tampermonkey data.
2. Open **Hobbies & Interests**. Confirm compact two-column rows with the order **⠿ / PROJECT (or CHAT) / title / ✎**, with no visible category selectors or Remove shortcut buttons until clicking ✎.
3. Click ✎ on **Cinema Decoder**. Confirm the popover offers Category and Remove shortcut; close it via Close, click-away, then Escape.
4. In Edit, change a project to another category, reopen that category, and verify its shortcut is in the correct place. Choose Cancel for a removal confirmation and confirm nothing is deleted. (Use a disposable test shortcut if testing actual removal.)
5. Drag **Cinema Decoder** from its tile to the left or right half of a tile in the other column; watch the left/right border highlight, release, and verify the new reading order.
6. Close/reopen and refresh ChatGPT; the drag ordering and category assignments should persist.
7. Try Arrow Up/Down while the drag handle is focused. Search results should remain two-column compact tiles but **not** show drag handles.
8. Narrow the Firefox window to 720px or less; verify a single-column list, full access to editor, and no horizontal clipping.
9. Verify ChatGPT's native sidebar, three-dot menu, New Chat, and selected-project name/URL intake remain unaffected.

### Limitations and follow-up

- This is a technical UI release on the feature branch; a real authenticated Firefox session has not yet validated cross-column dragging and popover placement. Automated Node tests cover hit-testing, ordering, conditional edit controls and CSS structure.
- Touch-specific drag gestures and true independent column positioning are deferred.
- The organizer is still **manual-only**; this revision does not reinstate passive discovery.

**Keep PR #6 as a draft, and do not merge into `main` until browser acceptance.**

## Alpha.10 — compact header icon launcher, visually before Search (2026-11-12)

### User request
Place a small AI Workspace Organizer toggle icon immediately to the left of ChatGPT's Search and Sidebar Toggle icons in the upper-left page header, instead of the conspicuous vertical floating text launcher.

### Design & implementation
- The old large side-floating launcher has been replaced with a **32×32 icon button** displaying a 2×2 tile/grid SVG, created with `document.createElementNS`.
- Clicking toggles the Organizer open or closed; `aria-expanded`, accessible label, tooltip, focus outline and Escape behavior reflect the current state.
- The launcher **looks embedded** in ChatGPT's header. To avoid repeating previous regressions, it is not inserted into the React-owned sidebar/header DOM. It remains inside a top-level Shadow DOM host under `document.body` and is **positioned geometrically 8px to the left of the native Search control**, matching that control's height and computed foreground color.
- Native Search is identified by its visible, labeled button/link metadata; the script does not use hidden APIs or read conversation text. Geometric guards refuse placements too close to the ChatGPT heading, too far into the page, or outside the viewport. A hit test prevents covering another native button/link.
- If the native Search control cannot be identified or there is insufficient space (collapsed sidebar, narrow viewport, changed UI), the icon **falls back to a discreet fixed right-edge position**. This is intentional fail-safe behavior, not a failed UI injection.
- The position is refreshed on ChatGPT DOM changes, resize, scroll and existing periodic checks. It neither mutates nor reorders ChatGPT's header, navigation, or search controls.
- Existing manual-only project/chat collection, categories, order, intake, card edit popovers and local storage remain unchanged.

### Firefox/Tampermonkey acceptance
1. Install `0.1.0-alpha.10` over the existing Tampermonkey script, ensure only one version is enabled, then reload `https://chatgpt.com/`.
2. Check the upper-left **ChatGPT header**: a small tile/grid icon should appear **immediately left of Search**, and Search and Sidebar Toggle must remain clickable, hoverable and visually unchanged.
3. Click the new SwiftClick icon to open the category-first organizer. Close the dialog and reopen using the same icon; verify tooltip/focus behavior and no duplicate icons.
4. Collapse and expand ChatGPT's native sidebar; the icon should adapt to the available header space, or show as a small right-edge fallback if no safe header slot exists. It must not overlap the ChatGPT title, Search, or sidebar toggle.
5. Test a narrow window and ChatGPT light and dark themes; verify legibility and no covered native controls.
6. Open native project menus, use Add to AI Workspace Organizer intake, navigate saved projects/chats and drag items in category cards; no regressions.
7. If the icon remains at the right edge rather than relocating to the header, capture the upper-left header screenshot and, if possible, the Search button's `aria-label`, `title` or `data-testid` from Firefox Inspector. The selector may need adaptation to the current ChatGPT interface.

### Validation status
- Node syntax and pure geometry/regression tests passed on the feature branch; live header DOM placement is **not yet confirmed** on the user's logged-in Firefox session.
- Keep draft PR #6 **unmerged** pending verification. No changes were made to production `main`.

## Alpha.11 — Finances and Home categories (2026-11-12)

The user requested two additional top-level categories in the front-door UI:
- **Finances** (ID `finances`, icon ＄): investment plans, financial dashboards, retirement, banking, household financial topics, etc.
- **Home** (ID `home`, icon ⌂): home maintenance, structural projects, renovations, repairs, and household improvement projects.

The new cards appear after My Health and before SwiftClick Business. Both are ordinary flat categories—no subcategory nesting. They're automatically included in the existing category assignment selector (the ✎ edit panel for saved projects/chats) and the Add project / Add chat intake forms, and use the existing per-category drag ordering.

### Data compatibility
- **No reset, data migration, or automatic reassignment.** Existing saved projects, chats, category IDs, per-category orders, and the header toggle are unaffected. Old data deserializes through the same validation logic.
- The script intentionally does not automatically move an existing project such as **Home Structural Maintenance** from Hobbies & Interests into Home. To file that project, enter its current category, click ✎ on the saved shortcut, and select Home. The original ChatGPT project is not moved.
- Likewise, use the item's ✎ control to move any saved financial projects or chats to Finances.
- Manual-only curation is unchanged: browsing ChatGPT never adds items on its own.
- The icon is generated in the existing category card UI using the same textContent/DOM approach, not HTML injection.

### Firefox acceptance
1. Update the installed userscript to **0.1.0-alpha.11** without clearing Tampermonkey storage.
2. Open the Organizer from its compact header icon; confirm **Finances** and **Home** appear as top-level cards.
3. Go to Hobbies & Interests, find the existing **Home Structural Maintenance** shortcut if already saved, click ✎, choose **Home**. Confirm it appears in Home and remains after reloading.
4. Add or move another item to Finances. Verify the category selector lists Finances and Home on both project and chat forms.
5. Reorder two items in Home or Finances if available, reload, and confirm that local order persists.
6. Confirm preexisting categories and items remain, the native ChatGPT header/sidebar controls still work, and no passive discovery resumes.

**Status:** code and Node tests are in the development branch, draft PR #6 remains unmerged pending Firefox acceptance.

## Alpha.12 — existing-project status in native three-dot menu companion (2026-11-12)

### Desired behavior

After a user opens a project's three-dot menu in ChatGPT, the SwiftClick companion action should know whether that exact project has **already been explicitly saved** in SwiftClick. The action now has two modes:

- **Unsaved**: `＋ Add to AI Workspace Organizer` — previous category intake workflow, including selected-project name/URL.
- **Saved**: `✓ Already in Organizer` — visually confirms membership and, when clicked, opens the **saved project's assigned category** inside SwiftClick rather than opening Add intake or creating another shortcut. This remains useful as a navigation action rather than a disabled dead end.

### Identification and safety

- Project recognition uses the **native project ID** parsed from the selected Project Home menu link, when available. Otherwise, it uses a recent (within 8 seconds) ChatGPT project-row link captured when the three-dot button was clicked.
- The script compares this project ID only with entries in its existing **manually saved projects** list; a matching title by itself is never evidence of membership.
- When the selected project cannot be identified reliably, SwiftClick retains the **Add** label rather than guessing. It does not assume the currently open page is the selected sidebar project.
- As a defensive final check, if Project Home navigation resolves to a project already in SwiftClick, the intake handler routes to the saved category instead of showing another Add form.
- No additional scanning or automatic inventory collection. No native ChatGPT sidebar/menu insertion, no project mutations, and no changes to the saved data schema.
- Existing saved project/chat shortcuts, eight flat categories, header icon launcher, drag ordering and edit controls remain intact.

### Firefox acceptance checklist

1. Update to **0.1.0-alpha.12**, retaining the same Tampermonkey installation and existing local data.
2. Open the three-dot menu for a **project already saved** in SwiftClick (e.g., Home Structural Maintenance if you've saved it). The adjacent action should read **✓ Already in Organizer**, not Add.
3. Click the status action. SwiftClick should open directly to that project's saved category (e.g., Home), without presenting an intake form or duplicating the project.
4. Open the three-dot menu of an **unsaved** project. It should say **＋ Add to AI Workspace Organizer**, lead to the usual name/URL/category intake, then save.
5. Reopen that newly saved project's menu. It should now say **✓ Already in Organizer**.
6. Test when project A is open in the main area but project B's three-dot menu is selected: status must reflect **B**, never A.
7. Test saved projects with similar names. The membership check should rely on the ID, not title.
8. Confirm regular ChatGPT project actions, submenu hover controls, custom categories, and menu styling continue to behave normally.

**Validation:** Node regression tests cover ID matching, expiration, fallback and routing. Logged-in Firefox/Tampermonkey behavior is pending user verification. Keep draft PR #6 unmerged until accepted.

## Alpha.13 — fix incorrect saved status and accidental Project Home navigation (2026-11-12)

### User-reported regression

On alpha.12, projects that were **definitely already saved** still showed Add in ChatGPT's three-dot menu, and clicking the companion sometimes navigated to the project home unexpectedly, leading to unstable modal behavior.

### Code-level diagnosis

1. The project-menu status depended on capturing a project link from the native sidebar row. Not all current ChatGPT rows expose that link within the nearby DOM, so the ID could be absent even when the project existed in SwiftClick.
2. The companion action was previously triggered on **pointerdown**, removing the button before the browser finished the click. This can allow the completed click to target an underlying native menu item, including **Project home**.
3. For missing project IDs, the script invoked the native `Project home` control programmatically to learn the URL. That unexpectedly navigated the user away from their current context.

### Alpha.13 behavior

- **No navigation on companion click**: the action executes only on the completed click, and its identity snapshot is held through pointerup while the native menu can dismiss. The script NEVER invokes `home.click()`, never programmatically changes the ChatGPT route, and deletes the old pending-native-navigation workflow. A leftover tab-only navigation intent from alpha.12 is discarded.
- **ID confirmed**: `✓ Already in Organizer`, clicking opens the saved project's SwiftClick category. This is the authoritative match.
- **No ID, unique saved name match**: `? Possible match — Review`, clicking opens the candidate's category for user review. This is deliberately **not** asserted as an ID-confirmed match, because different projects can share a name.
- **Verified ID, unsaved**: `＋ Add to AI Workspace Organizer`, clicking opens intake directly with the verified project URL and captured name—without navigating to Project Home.
- **Unverifiable project ID**: `＋ Add to AI Workspace Organizer` opens the editable manual Add form with any captured name but no guessed URL. The user may open ChatGPT's native Project Home themselves, and use the normal `+ Add project` control there to have the current project's URL and title prefilled, or paste the project URL into the form.
- Capture remains **user-triggered**: on a sidebar button interaction, inspect only the clicked row's local markup, with an explicit height boundary to avoid taking a neighboring project's ID. Never index projects/chats in the background. Stale row context is cleared on a new click.
- No changes to persistent project/chat records, categories, drag order, or header launcher; no data reset needed.
- Still mounts the menu-adjacent SwiftClick action only in its own Shadow DOM, without modifying ChatGPT's native menu or sidebar markup.

### Manual Firefox/Tampermonkey acceptance

1. Update the existing AI Workspace Organizer script to **0.1.0-alpha.13** (exactly one copy enabled), then refresh ChatGPT. Do not clear local categories or shortcuts.
2. While viewing project A, open the three-dot menu for saved project B. Check for `✓ Already in Organizer`; click it. The organizer should open at B's saved category without navigating ChatGPT to B's Project Home, creating another shortcut, or flickering.
3. If the native project row lacks an ID, a **unique-name** candidate may instead say `? Possible match — Review`. This is a verification prompt, not a duplicate. Clicking it should open the matched category without altering the saved project.
4. Try a **different unsaved project**. If its native ID is discoverable, intake should open with its name and URL; otherwise it should open a manual form with a blank URL and no automatic ChatGPT navigation.
5. For the latter fallback, close the intake, open that project's native **Project home** yourself, then use AI Workspace Organizer's **+ Add project** button. Its name and current URL should prefill. Save to a category and verify the project appears once.
6. Repeat rapidly on two different project menus while a different project is open. Never accept the currently open project's ID as evidence for the clicked project.
7. Confirm native three-dot menu, Project Home, New Chat, other sidebar actions and the SwiftClick header icon remain clickable. No unintended navigation, click-through, or repeated intake loop.
8. Verify existing category assignments and drag order persist after refresh, and background indexing remains disabled.
9. If the label still says Add for a project you know is saved, the project-row markup may not expose either an ID or a reliable title. A screenshot of that specific menu and nearby sidebar row, plus an optional minimal Firefox Inspector DOM snippet for the row (not conversation content), would help refine detection.

### Validation status

Regression and syntax checks are automated on the feature branch, including ID-first matching, unique-title ambiguity, stale context, safe add fallback, and absence of native `home.click()` calls. Real browser behavior remains pending user verification. Draft PR #6 stays unmerged; production `main` stays unchanged.

## Alpha.14 — safer additional project-URL autofill (2026-11-12)

User noticed that some project intake forms now prefill the name but not the project URL after the prior alpha.13 regression fix. This is an expected limitation of the safer design, **not a desired final UX**: alpha.13 eliminated automatic ChatGPT Project Home navigation because it could click through and unexpectedly change pages. Without a project link or identifier on the selected row, the URL cannot be reliably determined.

### What this change does

- During the **user-initiated click on the project's three-dot control only**, inspect the short clicked project row for a single explicit project ID in its native attributes: `data-project-id`, `data-projectid`, `data-project-uuid`, `data-item-id` or `data-entity-id`.
- When precisely one well-formed `g-p-...` ID is present, safely construct the known ChatGPT project URL `/g/{ID}/project` and carry it through the existing intake flow. A native project anchor remains the first choice; the new metadata detection is only a fallback.
- Do not scan the whole sidebar, infer IDs from project titles, call undocumented APIs, click native Project Home, or alter any native element. Ignore conflicting/multiple IDs and unrecognized metadata. No persistent storage changes.
- If neither an anchor nor explicit ID is available, leave the URL field empty and editable. In that case the user can open Project Home **themselves** and use SwiftClick's **+ Add project** there, which pre-fills the current project's URL, or paste the link.
- Existing saved project status logic, category assignments, local ordering and edit controls are unchanged.

### Firefox/Tampermonkey acceptance

1. Upgrade the existing script to **0.1.0-alpha.14**, keeping previous saved items intact, then reload ChatGPT.
2. Open a project's native three-dot menu and click `＋ Add to AI Workspace Organizer`. For a row with an anchor or recognized explicit project ID, verify both **name and correct URL** are prefilled, without navigating away from the current ChatGPT page.
3. For a saved project, confirm the `Already in Organizer` or cautious `Possible match — Review` status still works without duplicate intake.
4. For a menu where the URL remains empty, do **not** assume the script is broken: that row may not expose a usable link/ID. Manually open Project Home, then use `+ Add project` inside the Organizer to prefill the displayed project's URL.
5. Verify the selected project B's URL never incorrectly resolves to currently displayed project A.
6. Confirm native menus, New Chat, sidebar toggle, category ordering and existing links remain unaffected.
7. If metadata capture still does not work on a specific sidebar row, inspect the row's **non-sensitive structural markup** (element and attribute names, omitting personal project names or IDs). Use that evidence before adding further selectors.

### Validation status

Node tests exercise explicit metadata extraction and its safety guards. **A passing unit test does not establish that ChatGPT actually includes these attributes**: logged-in Firefox acceptance is still required. Keep PR #6 draft and main unchanged.

## Alpha.15 — category management and main-screen spacing (2026-11-12)

### User request

The screenshot of the organizer's category-first front door showed the top row of cards immediately touching the bottom of the search input. The user also requested replacing the **Clear local category labels** footer button with an interface to **create, rename, delete, and reorder** top-level categories, retaining the clearing action inside that interface.

### Implementation

- Add **22px of vertical margin** above the category card grid, separating the first row from the search input.
- Replace the footer button with **⚙ Manage categories**. It opens a dedicated manager inside the existing organizer overlay; the manager can be closed using its Back button or Escape.
- Each category has an editable name (Save name or Enter), a drag handle, and Up/Down reorder buttons. Reordering determines how the cards appear on the organizer's front page and how category options are ordered in other pickers.
- **+ Create category** adds a new top-level category (no subcategories) before the Uncategorized inbox. Each new category has an automatically generated stable `custom-...` ID, generic ▦ icon, and an editable label. Names are unique ignoring case, 1–50 characters; maximum 40 categories.
- **Delete** is confirmed with the number of saved items affected. Deleting a category reassigns its projects/chats into **Uncategorized** without deleting their saved links or modifying native ChatGPT projects/chats. Its obsolete per-category ordering is cleared. **Uncategorized cannot be deleted** because it is the fallback inbox. Renaming Uncategorized is allowed.
- The former footer reset is now an **Advanced: Clear all category assignments** operation inside the manager, with explicit confirmation. It reclassifies saved shortcuts to Uncategorized but does not delete shortcuts or categories.
- All user category definitions and display order persist locally under `swiftclick-organizer-poc.categoryDefinitions.v1` as `{version:1,categories:[{id,label},...]}`. This is an independent key: existing assignments, saved projects/chats and per-category item ordering are retained. Existing installations with no category definitions key load the eight prior default categories in their prior order.
- Renaming a category changes **only its display label**, not its ID. Thus existing assignments are preserved. A deliberately deleted default category stays deleted after reload; the script does not reconstruct it.
- All injected UI uses createElement, textContent, appendChild, and isolated Shadow DOM. No string-based HTML injection, no native ChatGPT DOM mutation, no automatic inventory discovery.

### Firefox / Tampermonkey acceptance

1. Install **0.1.0-alpha.15** over the previous userscript (one enabled installation); reload ChatGPT. Do not clear existing local data.
2. On the category-first home screen, verify visible breathing room between the search input and top row of cards.
3. Confirm existing eight categories and their saved project/chat counts remain intact; click **⚙ Manage categories** in the footer.
4. Rename **Hobbies & Interests** temporarily (e.g. **Interests**) and Save; return to the front page and verify the label changes but the same saved projects remain inside. Rename it back afterward if desired.
5. Use the arrow buttons or drag handles to move **Home** ahead of Finances; exit, reopen, and reload ChatGPT to confirm its new position persists. Verify intake category pickers reflect the new order.
6. Create a disposable test category; verify it appears on the front page, in Add project/chat forms and item edit pickers. Assign one disposable shortcut to it, then delete the category. Confirm that shortcut appears under Uncategorized, without being deleted from SwiftClick or ChatGPT.
7. Confirm the manager refuses duplicate/empty category names and does not allow deleting the Uncategorized inbox; confirm no items disappear after deleting a category.
8. The **Advanced** reset should be tested only if you intentionally want to clear all assignments. It is not necessary for ordinary acceptance testing.
9. Confirm native project-menu actions, header launcher, manual-only intake and category item drag/reordering continue to work.

### Limitations

- Categories are stored per Tampermonkey/browser profile, not synchronized between browsers, devices or ChatGPT accounts.
- Custom categories use a generic icon; editable icons or nested categories are future options, not part of alpha.15.
- Automated Node tests verify data models, migration, persistence constraints and static UI invariants. Interactive drag/drop, real-browser rendering and storage persistence still require logged-in Firefox acceptance.

**Status:** experimental feature branch, draft PR #6; do not merge into main before Firefox verification.

## Alpha.16 — editable local names for saved project/chat shortcuts (2026-11-12)

### User request

The existing ✎ edit popover on each saved project/chat card already supports category reassignment and Remove shortcut. The user also wants to rename the **label shown in SwiftClick**, independently of the actual ChatGPT project or conversation title.

### Implementation

- Add a **Display name** text input prefilled with the saved shortcut name to the per-item ✎ popover, above the existing category dropdown.
- **Save changes** now commits the edited display name and category selection together; the category dropdown no longer closes the popover immediately on selection. The user can rename, recategorize, or do both in one interaction. **Close** dismisses without saving either change. Pressing Enter within the name input also saves.
- The optional name is not empty: it must contain 1–140 characters after trimming and normalizing whitespace. Invalid names display an inline error without dismissing the editor.
- For a changed name, the script validates the existing URL/key with the same project/chat sanitizers, then updates **only that saved shortcut's local title** in the existing Tampermonkey `manualProjects.v1` or `savedChats.v1` key. It does not rename anything in ChatGPT and does not alter the shortcut URL or canonical key.
- Persist before updating the in-memory title so a storage error doesn't misleadingly show a successful change. Other saved links are preserved.
- Category assignments are still keyed by canonical project/chat ID, not title. A name-only edit leaves the existing category and custom drag-and-drop order unchanged. A category change retains the previous behavior of clearing the old category's sort position.
- The edit panel's **Remove shortcut** action and confirmation remain available separately. The main two-column card layout and manual-only indexing remain unchanged.
- Everything uses explicit DOM construction and textContent, not Trusted Types-incompatible HTML string injection.

### Firefox/Tampermonkey acceptance

1. Upgrade to **0.1.0-alpha.16** over the existing script and reload ChatGPT; retain all saved data.
2. Open an existing project card's ✎ editor and change **Display name** (e.g., `Cinema Decoder` → `Film analysis`), without changing Category. Click **Save changes**.
3. Verify the card immediately displays the new name and opens the original ChatGPT project URL. Refresh ChatGPT and reopen SwiftClick: the name must persist and remain in the same category and drag order.
4. Repeat with a saved **chat** shortcut. Confirm that both types persist locally and the original chat or project title in ChatGPT itself does not change.
5. Open the editor again, change the name and category together, then Save changes; confirm both changes apply.
6. Change a name but click **Close** instead of saving; confirm that the previous saved name remains. Try blank/whitespace-only names and verify inline validation blocks saving.
7. Confirm Remove shortcut still asks for confirmation and retains its former behavior; use a disposable shortcut for an actual removal test.
8. Check cards, search result titles, category manager, drag ordering, native ChatGPT sidebar and project-menu intake for regressions.

### Validation status

GitHub Node syntax and unit tests for project/chat display-name updates, immutable URL/key and error handling passed. Logged-in Firefox acceptance is still required for the popover interaction. Keep draft PR #6 unmerged and `main` unchanged.

## Alpha.17 — Set icon chooser for Manage Categories (2026-11-12)

The user asked for **Set icon** beside each editable category, opening a visual library of icons.

- Each category row now shows its current icon and a **Set icon** control.
- Clicking Set icon expands a searchable palette directly beneath that row, with 74 bundled icons. Search by name (e.g. home, books, bank) and filter by People, Finances, Home, Technology, Creative, or General.
- Clicking a choice immediately persists the icon and returns to the category list; Cancel or Escape dismisses without saving. The current icon is identified and focus is returned to the Set icon control.
- All previously used glyphs remain available. The library is bundled inside the userscript: no external fonts, networks, APIs or HTML-string injection.
- The existing local `categoryDefinitions.v1` schema is extended to store `icon` alongside `id` and `label`. Earlier records without icons load their original built-in defaults (or ▦ for user-created categories), so there is no reset or migration.
- Changing icons never affects category IDs, project/chat assignments, per-category custom order, shortcut links or native ChatGPT.

**Firefox acceptance:** Update to alpha.17 without clearing Tampermonkey data, open Manage categories, use Set icon for Home, search for house and select 🏡. Confirm the Home card updates and survives a full refresh. Test group filter, Cancel and Escape, create a custom category and assign its icon, then verify its icon survives rename and reorder. Existing projects/chats and category counts should be unchanged.

Keep draft PR #6 unmerged pending browser acceptance.

## Alpha.18 — second front-door tab for customizable Quick Links (2026-11-12)

### Product intent

The existing AI Workspace Organizer front door becomes **two top-level tabs**: **ChatGPT Categories** (the original first/default tab, unchanged) and **Quick Links** (a user-managed launcher for unrelated websites). Quick Links are not ChatGPT projects or chats and do not participate in category assignments or category ordering.

### Defaults, behavior and storage

- On first access, Quick Links contains two starter links: **YouTube** → `https://www.youtube.com/` and **Google Drive** → `https://drive.google.com/`.
- Clicking a Quick Link opens the configured destination using a real `<a>` element with `target="_blank"` and `rel="noopener noreferrer"`. The existing ChatGPT tab is not navigated away.
- **⚙ Manage Quick Links** opens a management view to **add**, **edit** display name/destination URL/icon, **delete**, and **reorder** links. Reordering supports desktop drag handles and keyboard Up/Down controls. Add/Edit forms validate destinations and show errors for invalid input.
- Use the existing built-in category icon library as the icon options; no external fonts/images. Default icon choices: YouTube 🎬 and Google Drive 📁.
- Link validation allows only `http:` and `https:` (including local web apps) and rejects missing hostnames, embedded credentials, script/data/file schemes, empty names and overlong inputs. Users are responsible for the trustworthiness of their saved external destinations. Persist full paths, query strings and URL fragments because bookmarks may intentionally use them.
- Quick Links has its own Tampermonkey key `swiftclick-organizer-poc.quickLinks.v1`, version 1, storing `[{id,title,href,icon}]` in display order. The starter links are seeded **only if this key is absent**. Once a link is removed—or even all links are deleted—it must remain deleted after refresh, never reset to the starters.
- Saving writes storage first and updates the UI only on success. Maximum 100 Quick Links; name length 100 and URL length 2048.
- The existing local categories and chat/project shortcut stores and their IDs/ordering remain untouched. The Organizer opens on **ChatGPT Categories** as before; switching tabs never imports/indexes external sites.

### Browser acceptance

1. Upgrade the single Tampermonkey installation to alpha.18 and reload ChatGPT. Confirm the two tabs and that existing category cards/counts remain unchanged.
2. Click **Quick Links**. The starter YouTube and Google Drive buttons should appear. Click each; it should launch the correct site in a **new browser tab**, leaving the original ChatGPT tab usable.
3. Click Manage Quick Links and add a link (e.g. another useful website). Verify name/URL/icon are displayed, and that clicking it opens exactly the entered address.
4. Edit a link title/URL/icon, save, leave the manager and refresh ChatGPT. Changes should persist.
5. Reorder by dragging and via keyboard Arrow Up/Down while the handle is focused. Confirm the order matches the visual grid and survives refresh.
6. Delete a starter link and refresh. It must remain deleted; test adding it back manually if desired. Deleting all links should show an empty state, not silently restore starter links.
7. Try a `javascript:` or `file:` URL: saving must be rejected. Confirm native ChatGPT project menu, category editing and icon pickers still work.

### Implementation requirements

Pure model helpers and Node regression tests cover starter seeding, blank-list persistence, URL restrictions, add/edit/delete/reorder behavior, no HTML injection, and safe new-tab links. All UI uses explicit `document.createElement` and Shadow DOM rather than `innerHTML`.

**Status:** experimental feature branch, draft PR #6; keep `main` unchanged until Firefox acceptance.

## Alpha.19 — move ChatGPT Add controls into footer (2026-11-12)

- The **ChatGPT Categories** tab now puts the search input first in the scrollable main area, directly below the persistent header and tabs. Removed the redundant “Where would you like to go?” heading, the top Add project/chat toolbar, and explanatory “only explicitly added” wording.
- Its persistent footer groups **+ Add project**, **+ Add chat**, and **⚙ Manage categories** together; the saved project/chat counts remain on the left. Footer controls wrap responsively on smaller screens.
- Clicking an Add action retains project/chat URL and title autofill when available. The form appears **beneath search**; the main pane scrolls to the top and focuses the form's first field. The footer action changes to a Cancel option while that form is open.
- Category navigation, search, saved shortcuts, custom ordering and icons remain unchanged. **Quick Links** and its separate management footer are unchanged.
- No storage schema changes. Injected UI still uses explicit DOM creation with no HTML-string sinks.

### Firefox acceptance
1. Update to alpha.19 without clearing Tampermonkey data and reload ChatGPT.
2. On **ChatGPT Categories**, confirm search is first and the top Add buttons/explanatory text are gone. Footer shows Add project, Add chat, Manage categories beside the saved-item counts.
3. Click Add project while on a native ChatGPT project. Confirm the intake appears below search with the current project's title/URL prefilled. Save or cancel.
4. Repeat Add chat in a ChatGPT conversation and in a category. Confirm footer remains usable while the content area scrolls.
5. Resize the browser narrow: the three controls should wrap rather than be clipped. Switch to Quick Links; its Manage Quick Links footer should still be unchanged.
6. Confirm saved category cards, shortcuts, link editing, drag order and icons are preserved after refresh.

**Status:** development feature branch; Firefox acceptance pending, PR #6 remains draft.

## Planned export/restore privacy requirements (cross-project standard, 2026-11-12)

The authoritative working draft is **“SwiftClick — Backup, Data Export, Import & Privacy Standard — Working Draft v0.1”**, stored privately in Google Drive → **Web App Development Standards / 04 - Operations and Migration**. Refer to that standard before implementing any data export, import, sync, or backup. Its private Google Drive URL is intentionally not embedded in this public repository.

- Treat a full Organizer backup as **private personal data**: saved ChatGPT project/chat titles, category labels, custom ordering, Favorites (when implemented), and Quick Link URLs can reveal personal information even when they do not grant sign-in access.
- Prefer **local, deliberate, export-only** first. No server calls, upload, telemetry, background distribution, or automatic cloud sync. Show item counts and a privacy warning before browser download. Do not export authentication cookies, OAuth sessions, API keys or unrelated page state.
- Inspect stored URLs locally for potentially sensitive query/fragment/path components (token, api_key, signature, code, secret, etc.). Warn users without silently corrupting full-fidelity restore backups. Treat **sanitized sharing exports** as a separate, explicitly lossy feature.
- Version the **backup format independently** of userscript version/internal Tampermonkey storage key suffixes. Record completeness and future compatibility rules. Backup scope should include editable categories/icons/order, manually saved projects/chats, assignments, per-category item ordering and Quick Links; add future Favorites when shipped.
- **Defer full Import/Restore** until after near-term data changes such as Favorites. Future imports must validate untrusted files, detect old versions, preview changes, reject malicious URLs, distinguish Merge/Replace, create a protective pre-import backup, and handle partial write failure.
- Acceptance checks: faithful local export; no missed stored sections, secret leakage or network upload; user warning; URL scan false-positive handling; explicit version and stable IDs; no Trusted Types-unsafe HTML sinks.

**Current status:** documented requirements only. Neither exporter nor importer is implemented in alpha.19. Product features are not considered shipped merely because their requirements are documented.

## Alpha.20 — curated ChatGPT Tools + New Chat actions (2026-11-12)

Added a third **ChatGPT Tools** tab (16 built-in entries in the ChatGPT features, Specialized tools, and Account & support sections). Existing ChatGPT Categories and Quick Links behavior/data remain unchanged.

New Chat is a split control: the main tile starts a regular chat. A ⌄ dropdown offers **New regular chat** and **New temporary chat**. Temporary uses `https://chatgpt.com/?temporary-chat=true`, which responds as a Temporary Chat publicly but is **not an officially stable documented deep-link API**. The menu advises checking the **Temporary** banner and selecting Personalized or Unpersonalized before sending any message. Confirm in the signed-in Firefox session; if the banner is absent, use ChatGPT's native Temporary toggle.

Built-in routes: Scheduled, Library, Plugins, Maps, Images, GPTs, Sites, Finances, Profile, Settings and Help Center. Candidate routes not authenticated-tested show **Check in Firefox**. Adobe, pinned Health, Find Workspaces and Personalization are **visible but not clickable** until a reliable ChatGPT URL is entered through **Manage ChatGPT Tools**. Avoid guessing paths or programmatically clicking native account menus. Help Center opens a new tab; other tools navigate within the current tab.

Management includes **Show/Hide**, **Edit icon**, **optional first-party URL override**, **drag/keyboard order within groups**, and **Restore default Tools settings**. The immutable source catalog is code-defined; only preferences persist in `swiftclick-organizer-poc.chatgptTools.v1` with `version:1,order,hidden,icons,urlOverrides`. Override destinations accept HTTPS ChatGPT hostnames (plus help.openai.com for Help Center), without credentials, query, fragment or custom port. New Chat URLs cannot be overridden. All UI uses explicit DOM creation and textContent, not HTML string sinks.

### Firefox acceptance

1. Update to alpha.20 and reload. Confirm three tabs and preservation of projects, chats, category icons/orders, and Quick Links.
2. Open ChatGPT Tools; verify 16 entries. Try Plugins, Images, Finances and Help Center; verify Help Center opens a new browser tab.
3. Check the candidate routes Scheduled, Library, Maps, GPTs, Sites, Profile and Settings; note unexpected pages. Health, Adobe, Find Workspaces and Personalization should display an honest setup state until configured.
4. Use New Chat's primary action for a regular chat, then dropdown New temporary chat. Confirm the **Temporary** banner and personalization controls before typing; this requires signed-in testing.
5. Manage tools: hide/reveal, choose an icon, reorder via arrow keys and drag, set a verified first-party URL for a setup-only tool, refresh for persistence, reject invalid external URL, restore defaults.
6. Confirm no native ChatGPT sidebar changes or interception of private account data.

**Status:** alpha feature branch, draft PR #6; browser acceptance pending.

## Alpha.21 — New Chat launcher, Health link, neutral browser language, remove Adobe (2026-11-12)

**Browser feedback addressed:**

1. Clicking **New chat** previously navigated to ChatGPT Home where the original userscript automatic Home-opening rule brought the Organizer modal back. The new New Chat navigation writes a short-lived timestamp to *tab-scoped* `sessionStorage`, then closes the Organizer and navigates. On the next document load, the marker is consumed, suppressing automatic Home opening for that one navigation (fresh ordinary Home visits still open as usual). Temporary Chat is also exempt from automatic overlay opening when the URL contains `temporary-chat=true`, even if storage is unavailable.
2. **Health** now opens the user-confirmed direct URL `https://chatgpt.com/health`. No medical records, credentials, or private data are accessed.
3. User-visible **Check in Firefox** labels and Temporary Chat verification wording are browser-agnostic (`Check in your browser`). The underlying documented need to verify routes in a signed-in browser remains.
4. **Adobe** removed from the hard-coded catalog entirely because there is no dependable direct URL. Existing tool preference records are sanitized on read and automatically drop the removed ID without wiping unrelated visibility/order/icon overrides.

**Regression tests:** source, tests and documentation updated together in one commit. Verify ordinary Home auto-opens, New regular chat remains unobstructed, New temporary chat banner stays visible, Health navigates correctly, Adobe is absent, tool preferences persist and all other tabs are unchanged.

**Status:** alpha development branch, draft PR #6. No production merge before browser acceptance.

## Alpha.22 — Category icons and project/chat counts (2026-11-12)

Two UI-only refinements requested after successful browser review of alpha.21:

- Category card icons now have explicit `24px` font size and `1.1` line height via `.card-icon`, matching the existing `.tool-icon` in ChatGPT Tools. The category title, card dimensions, editable category icons and other tabs remain unchanged.
- Each category card now shows **X projects | Y chats** instead of a generic total. Singular values are grammatically correct (`1 project | 1 chat`); zeros remain visible (`0 projects | 2 chats`). The summary is calculated from the same `visibleItems(category.id)` collection used when opening that category and uses each item's `type`; it does not count Quick Links or ChatGPT Tools.
- No Tampermonkey storage changes, migration, new permissions, new network activity or native ChatGPT UI modifications.

**Acceptance:** After updating to alpha.22, open ChatGPT Categories and compare icon sizes with ChatGPT Tools. Confirm category card summaries match project/chat counts after adding, deleting or recategorizing an item. Refresh to confirm no saved items, categories, icons or orders changed.

**Status:** feature development branch and draft PR #6; browser acceptance pending.

## Alpha.23 — Movable Quick Links subheadings (2026-11-12)

**Feature:** Add user-defined, visually distinct **subheadings / section dividers** to the Quick Links tab. Headings are peers in the same ordered list as links, not separate categories or nested containers. **Manage Quick Links** now presents **+ Add quick link** and **+ Add subheading**. Users can enter/rename a heading (maximum 80 characters), edit it, delete it without deleting links, and drag or use Up/Down to move it across links and other headings. The public Quick Links tab renders a full-width heading and a new link-card grid after every subheading, preserving the single-column sequence of heading positions. Links appearing before any heading remain at the top unheaded. Consecutive or trailing headings remain visible and are valid.

**Persistent format:** Original `swiftclick-organizer-poc.quickLinks.v1` is left untouched as a safety fallback. On load, the script first checks the new `swiftclick-organizer-poc.quickLinks.v2`; only if absent does it read v1 or initialize the YouTube/Google Drive defaults. The next real edit writes v2 `{version:2,entries:[...]}` preserving link titles, hrefs, icons and relative order. Normal links retain the previous shape (`id,title,href,icon`); heading records use only `{kind:"heading",id:"qh-...",title}`. IDs remain stable and unique. Deleting a heading retains all following links; they now visually belong to the section before the deleted divider. Deleting all entries is still persistent and must never silently restore defaults. Existing ChatGPT Categories and ChatGPT Tools data are unaffected.

**Security / resilience:** Heading text passes through textContent using explicit DOM constructors, never HTML injection. Headings have no href, cannot navigate, and any extraneous fields on imported/corrupt heading objects are ignored. URL validation for real links and new-tab noreferrer behavior are unchanged. At most 100 combined list entries; migrated old records are validated. Export/import design must eventually treat v2 as the authoritative Quick Links collection.

### Browser acceptance

1. Update without clearing Tampermonkey data. Verify the existing YouTube, Google Drive and any custom Quick Links are unchanged and in the same order.
2. Open Manage Quick Links and choose Add subheading. Enter a title, save, then use drag/Up/Down to place it above a set of links. Return to Quick Links; verify a full-width subheading and a fresh link grid below it.
3. Add another subheading, edit its title and move it up/down among links. Confirm the display grouping follows its exact list position.
4. Refresh ChatGPT; verify headings, links, icons and ordering persist.
5. Delete a heading; verify the links remain, the visual divider disappears, and nothing is lost. If all entries are removed, reload and verify nothing is reseeded.
6. Test a heading at the top, two adjacent headings, a heading at the bottom and zero links. Check both normal and narrow browser widths.
7. Confirm all Quick Links still open new tabs; unrelated Categories/Tools features work and existing data remains intact.

**Status:** feature branch and draft PR #6; browser verification pending. No merge into main until approved.

## Alpha.24 — fourth-tab Prompt Builder (2026-11-12)

**Initial implementation:** Add a Prompt Builder tab with the approved local 25-template catalog across seven task categories. Includes category filtering, text search, task selection, three or four labeled required fields, live editable generated prompt, manual Reset preview, Clear fields, and explicit Copy prompt. There is no AI API call, automatic composer insertion, or sending a chat.

**Privacy:** Inputs and preview are ephemeral per-page JS memory; closing Organizer or leaving Prompt Builder clears them. No user-entered prompt content is written to GM/Tampermonkey storage, sent to a server, or logged. The clipboard operation occurs only after pressing Copy, and the action is disabled for incomplete required fields. HTML is constructed using DOM APIs, not string-based HTML sinks.

**Test:** Verify all 25 starter prompts and form labels, filtering, multiline source pastes, preview edits, reset and clear behavior, clipboard copy, no-copy for required blanks, desktop and narrow browser layouts, and unchanged Categories/Quick Links/ChatGPT Tools storage and navigation.

**Status:** Experimental branch, draft PR #6. Browser acceptance pending.

## Alpha.25 — two-stage Prompt Builder and form accessibility refinements (2026-11-12)

**Browser feedback addressed:**
- Prompt Builder now initially shows only **Category** and **Prompt type** dropdowns and **Initialize Prompt Template**. Neither the task-specific input fields nor generated preview appears until explicit initialization. Category must be selected before the second dropdown becomes usable.
- Changing either selection does not mutate the active form. Choosing **Initialize New Prompt Template** replaces it, with a confirmation whenever the current form has any entered content or edited generated prompt. Cancel leaves all previous work intact. Focus moves to the first field after initialization.
- The selected template displays as a plain section heading with a subtle underline, not a boxed/card-like field. Field inputs, editable preview, Reset preview, Clear fields and explicit Copy Prompt continue as before.
- Across all Organizer screens, native dropdown option text/background is styled dark-on-white, including hover/focus/selected rules. **Known browser limitation:** native select option list/hover painting may be controlled by the browser or operating system; verify in the user's actual browser. If native hover is still too low-contrast, a proper accessible custom listbox component will be necessary for consistent pixel-level colors. Do not claim this CSS guarantees native popup hover appearance.
- All editable text inputs/textareas explicitly use a white insertion caret and a stronger pale focus outline/shadow. Text selection is blue with white foreground. All styles live inside the Organizer's Shadow DOM.

**Privacy:** Prompt inputs remain page-memory only. No new Tampermonkey storage, permissions, network calls, composer access or auto-send. Tab/overlay closing clears the prompt draft as before.

**Browser acceptance:** Test category-first selection, initialize gating, initial empty state, category/template changes with existing values and both Confirm/Cancel branches, active heading style, mobile/narrow layout, native dropdown option hover/selected contrast across Categories/Tools/Quick Links/Prompts, keyboard caret contrast, and preservation of the previous three tabs' saved state. Alpha code remains in draft PR #6 pending approval.

## Alpha.26 — Shared accessible custom dropdowns for Firefox (2026-11-12)

**Reason:** Browser screenshot after alpha.25 showed native Firefox select highlighted option drawn dark-on-dark, despite option background/foreground CSS. Firefox does not support `appearance:base-select` in the normal stable configuration, and OS-owned native popup highlight styling is not reliably configurable.

**Implementation:** Reusable local `enhanceSelects(panel)` adds a custom Shadow DOM listbox to ordinary selects at the end of each Organizer render. The original select remains in the DOM for existing value handling, with `tabIndex=-1` and hidden appearance; selecting the styled option updates `selectedIndex` and dispatches the original `change` event. The styled trigger is `role=combobox` with `aria-expanded`, `aria-controls` and an accessible label; options use `role=option` and `aria-selected`. Supports Arrow Up/Down, Home/End, Enter, Space, Escape, Tab, typeahead, click, outside click, and option overflow scrolling. Disabled selects/options remain disabled. List uses white background, near-black text and a pale hover/active state, fully controlled by userscript CSS. Applies across Prompt Builder, category management, Quick Links and ChatGPT Tools.

**Privacy/compatibility:** All elements are created via explicit DOM APIs, no HTML string injection. No additional permissions, storage, network requests or data model changes. Legacy select change handlers remain authoritative. Requires browser testing of keyboard behavior, open-popup placement, focus, native label interaction and overflow near the bottom of the dialog.

**Status:** experimental branch; draft PR #6 remains unmerged pending browser acceptance.

## Alpha.27 — Public starter categories, existing-user preservation (2026-11-13)

**Goal:** A new AI Workspace Organizer installation must never inherit the developer's personal category set; an existing user's customized categories, projects, chats, ordering and Quick Links must survive all script updates.

- **New first-install starters:** Work & Projects, Personal, Learning & Research, Ideas & Interests, Uncategorized. No projects or chat links are seeded. All user-facing categories remain editable.
- **Saved category definitions are authoritative:** `categoryDefinitions.v1` is read first; if it exists, it is not replaced or supplemented with a newer default set. Deleted starter categories remain deleted.
- **Legacy compatibility:** Historical built-in IDs (family, health, finances, home, business, ai, hobbies, uncategorized) and their fallback icons remain in an immutable compatibility catalog, separate from new public starters. This prevents saved category definitions from disappearing after updating.
- **Legacy installation with no definitions key:** If any established Organizer storage key exists (assignments, saved projects/chats, category order, Quick Links v1/v2, or ChatGPT Tools preferences), initialize the historical categories. Otherwise initialize the public starter set. This inference is unavoidable because older versions had no explicit setup marker; a completely unused old installation with no stored data is indistinguishable from a fresh installation.
- **Persist on first initialization:** When the definitions key is missing, save the selected `version:1` category snapshot, then write `categorySetup.v1` with a setup version, seed designation and category schema version. Future releases must never use an updated starter catalog as a data migration. Existing category-definitions snapshots are not rewritten during initialization.
- **Recovery caveat:** A malformed existing definitions record must not be silently overwritten. The in-memory sanitizer may show fallback categories if the saved version/structure is unrecognized; we should add a warning/recovery UI before introducing a newer category schema.
- **No extra network access or personal content:** User data remains in Tampermonkey storage. No changes to existing Quick Links/Tools/Prompt Builder keys or project/chat URLs.

**Tests:** Regression checks cover generic first installation, legacy bootstrap, saved custom category titles/icons, assignments, ordering and intentional deletion. Browser acceptance should verify upgrading with real existing Tampermonkey data and a fresh isolated browser profile; code-only tests cannot replace these checks.

**Release:** Remains on the alpha development branch with draft PR #6, without production update/download URLs or merge to `main`.

## Alpha.28 — Page-level bookmark Quick Save (2026-11-13)

The Organizer now provides an always-local bookmark control on **recognized ChatGPT project home and chat routes**. It is a separate, body-mounted Shadow DOM widget—not inserted into ChatGPT's React-owned navigation.

- Outline bookmark: project/chat not in saved SwiftClick inventory. Filled green bookmark: matching saved shortcut. The matching key is parsed from the current validated ChatGPT route, **never inferred from a title**.
- Clicking the bookmark opens a small category and display-name editor. Unsaved items may be added; saved items can change category/name or be removed (with explicit confirmation). Removal affects only the SwiftClick shortcut, never the real ChatGPT project/chat.
- The widget reads saved shortcuts from the existing `manualProjects.v1` and `savedChats.v1` stores, and category assignment from `assignments.v1`; **no parallel inventory or new personal-data store** is introduced.
- The status check reads the URL and already saved metadata. Only an explicit user click invokes the existing page-title helpers. It does not read conversation message bodies, make network requests or automatically index sidebar content.
- SPA navigation re-evaluates saved state and dismisses an open editor when the page identifier changes. The bookmark is hidden on Home, unsupported routes and while the full Organizer overlay is open.
- Invalid/missing names block saving. Existing saved titles are preserved unless explicitly edited. Storage writes are checked before changing in-memory state; failure displays a message and attempts to restore the old shortcut list.
- Popover uses direct DOM creation, textContent and its own CSS. No HTML string injection or native ChatGPT DOM mutation.

**Manual acceptance:** Open unsaved project home → outline bookmark → Add in a chosen category → green bookmark. Refresh and verify persistence. Change category and custom name, verify Organizer list changes without renaming the native ChatGPT item. Remove and verify outline and absence from Organizer, with native project unchanged. Repeat with a saved/unsaved chat and with two identically named chats. Navigate within ChatGPT without full reload, ensuring correct state and closed old editor. Check browser narrow width, keyboard focus/Escape, modal overlap, and ordinary sidebar/menu controls.

**Status:** Draft branch only. Browser placement and user acceptance remain pending. The Settings feature toggle discussed for future releases has **not** been implemented.

## Alpha.29 — Quick Save bookmark rendering repair (2026-11-14)

User-provided Firefox screenshot of alpha.28 showed an unstyled thin gray rectangle at the intended bookmark position; it disappeared when disabling the Organizer, and was not clickable. Code inspection found the root cause: the `QUICK_SAVE_CSS` rule-array used `join('\\\\n')` (literal backslash plus n) instead of the normal newline separator `join('\\n')`. The browser therefore could not apply the Shadow DOM stylesheet reliably. The Quick Save title trimming expression also contained an overescaped whitespace regex; that is corrected.

Alpha.29 repairs both and adds a targeted CSS-separator regression test. **GitHub Actions is green; real Firefox visual and click acceptance is still required.** Verify the visible outlined/filled bookmark, click to open the popover, save and remove from an unsaved and saved chat/project respectively, and ensure the existing Organizer launcher and native ChatGPT controls remain clickable. No storage schema or saved shortcut data was changed.

## Alpha.30 — Quick Save category selector responsive height (2026-11-14)

Removed the fixed 165px height ceiling on the Quick Save category grid. The panel now uses a vertical flex layout within its viewport-aware maximum height. The category grid uses its natural content height for ordinary category counts and shrinks to a scrollable region only when the viewport cannot accommodate the full content; action buttons resist shrinking. This retains the existing 2-column category layout and all saved data and interactions. Regression test verifies flexible category height and absence of the former hard cap. Browser acceptance: check all categories visible without scrolling on a tall desktop window; check narrow/short windows and unusually many categories for scrolling and reachable Save/Remove/Close actions.

## Alpha.31 — Stage 1 Organizer Profiles (2026-11-14)

**Scope:** Profile infrastructure, migration, management and safe switching only. No AI category-generation/import functionality yet.

### Data model and migration
- New Tampermonkey key `swiftclick-organizer-poc.profiles.v1` stores a single versioned `{version,activeId,defaultId,profiles}` object. Each profile stores its stable identifier, editable name, ordered category definitions/icons, project/chat category assignments, and per-category saved-item order. A single store/write for the organizational profile snapshot avoids splitting an active profile between three unrelated keys.
- On first alpha.31 run, create one profile from the currently loaded **real** category definitions, assignments and ordering. Existing installs receive **My Organization**; truly fresh installations receive **Starter** with the generic categories.
- **Legacy category/assignment/order keys are retained as recovery records.** Once profiles are enabled, subsequent edits to organizational data write the profile key instead of overwriting legacy keys. Legacy assignment normalization on load is now read-only. Do not delete those keys or assume they are current after using Profiles.
- Shared saved project/chat URLs and names are unchanged and remain in their existing global Tampermonkey stores. Quick Links, ChatGPT Tools and Prompt Builder are not profile-specific.
- Existing profile store values are validated. An invalid/unknown version fails closed to legacy mode without overwriting the existing profile record. This is recovery fallback, not a permanent migration/import tool. Profile stores are limited to twelve profiles.
- On a write failure, profile state updates are rejected and the previous saved profile's active snapshot restored in memory. Existing original data remains a safety net. Full export/restore remains a separate future milestone.

### Interface
- Fifth top-level tab: **Profiles**, with name, active/default indicators, Create (duplicate current or generic starter), Activate, Make default, Rename and guarded Delete. The header also shows the active profile and links directly to the tab.
- Activation is specific to the current browser tab (via sessionStorage) and persists on reload of that tab. The default determines which profile is chosen in a new browser tab; it is updated only when the user explicitly selects **Make default**.
- The active/default profile cannot be deleted. To delete one, change the active/default profile first; at least one profile remains.
- A profile references the same globally saved projects/chats. Removing a shared shortcut via either the bookmark or Organizer main list cleans the obsolete key from all profiles without deleting the corresponding ChatGPT object.
- An ordinary category edit, drag reorder, assignment edit, or Quick Save category change affects only the active profile.

### Acceptance procedure — existing user's Firefox
1. Before updating, record a screenshot of the current category screen, icons, representative saved project/chat placements and ordering. Optionally retain a copy of the previously installed alpha.30 source.
2. Update to alpha.31 and refresh. The new **My Organization** profile should reproduce **all** existing category names/icons, category order, assignments and saved-item order.
3. Create **Test Copy** by duplicating the active profile. Activate it and rename a category, recategorize a project/chat, and reorder a saved item. Switch back to **My Organization**: none of those organizational changes should be present.
4. Activate **Test Copy**, refresh in the same tab: it should remain active. Open ChatGPT in a *new* tab: it should select the configured default, initially **My Organization**.
5. Make **Test Copy** the default; open a new tab and confirm it now loads by default. Change the default back to **My Organization**.
6. Create a generic **Clean Slate** profile: expect five generic categories and existing saved project/chat links available via the shared inventory, initially assigned to Uncategorized.
7. Verify Quick Links and ChatGPT Tools remain unchanged on switching. Test the page bookmark on a saved chat with different category placements in the two profiles.
8. Verify active and default profiles cannot be deleted; select an alternative active profile and default before deleting a test profile. Deleting a profile must not delete any saved ChatGPT shortcut.
9. Reopen the original profile and confirm the original setup still matches the starting screenshot.

**Important:** A regression test suite can verify the model and storage code, but it cannot establish successful migration of the actual authenticated Firefox/Tampermonkey store. Keep this on the experimental development branch and draft PR #6 pending browser acceptance. Avoid concurrent edits in multiple tabs during initial testing because cross-tab profile synchronization has not yet been implemented.

## Alpha.32 — Profile and category interface re-scoped (2026-11-14)

Following owner browser feedback, Profiles is no longer a fifth top-level tab, and the profile selector no longer sits in the global Organizer header. This was a **UI scoping correction**, not a profile-data migration.

- **ChatGPT Categories:** search shares its row with an accessible current-profile selector. Selecting another profile directly switches the category view **without entering any management screen**; the current category/search state is reset to avoid presenting an invalid former category. Quick Links, ChatGPT Tools, and Prompt Builder display no profile selector.
- **Manage Profiles & Categories:** the former Manage Categories footer action now opens one combined workspace. At the top is a labeled profile picker: selecting a profile updates the category editor immediately. Beneath it is a collapsed **Manage profiles…** disclosure for creating, renaming, activating, setting defaults and deleting permitted profiles. The currently selected profile's category manager follows in the same workspace. Profile administration stays collapsed by default, so category editing is immediately accessible.
- **Navigation:** the outer Organizer returns to four main tabs. Escape/Back from combined management returns to ChatGPT Categories. The active profile remains tab-specific (sessionStorage), and the default profile still governs fresh browser tabs, as in alpha.31.
- All existing profile records, category IDs, saved links, ordering, Quick Save actions and versioned data storage are unchanged. No new storage keys are introduced.

**Firefox checks:** open each of four main tabs and confirm no misleading global profile selector; in ChatGPT Categories switch profiles directly from the search row; verify category cards/assignments change. Open Manage Profiles & Categories, select another profile and edit its categories; switch back and confirm prior profile unchanged. Expand Manage profiles and test creating/renaming/default selection. Confirm dropdown hover and keyboard navigation (including Firefox), narrow layouts, footer back button, and that the bookmark uses the current profile's assignments. Keep this draft branch unmerged until browser acceptance.

## Alpha.33 — Profile-aware Quick Save bookmark (2026-11-14)

The page-level bookmark now includes a labeled **Organize in profile** picker within its own Shadow DOM popover. It displays the current active profile, allows choosing any configured profile, and switches the active ChatGPT Categories profile in the browser tab without changing the default profile. The picker is a keyboard-operable, high-contrast custom popup to avoid Firefox native-select hover legibility problems. Its selections, category options and save feedback are rebuilt from the currently selected profile's own categories and assignments.

**Sequential use:** Open a chat/project, click the bookmark, pick a profile, select its category and click **Save placement** (or **Add to SwiftClick** if the link was not previously saved). The panel remains open and confirms the selected profile. Choose another profile and repeat. Category IDs, ordering and assignment data stay independent per profile; one shared URL/title shortcut is reused rather than duplicated.

**Important data-model distinction:** The library of saved links is shared across all profiles. Consequently, an item saved globally is visible in other profiles' **Uncategorized** category unless separately categorized there. This feature does *not* introduce per-profile inclusion/exclusion or independently hide shared saved links. Saving a name changes the single shared SwiftClick display name. **Remove everywhere** is explicitly global and requires confirmation; it removes the shared shortcut and cleans references from every profile. If future product requirements call for truly hiding/excluding an item from an individual profile, that requires a separately designed profile-membership feature.

**Regression and browser acceptance:** Verify active profile name and default marker in widget; keyboard/Firefox profile selector; same project/chat assigned to two different categories in two profiles; change back to first profile to confirm its assignment remains intact; rename a shared title deliberately and verify it is global; ensure default is unchanged when selecting another profile; verify a fresh link can be added then categorized in another profile without duplicate shortcuts; test removal everywhere only after confirmation; verify page navigation closes stale popup; verify popup overflow on smaller viewports and the native ChatGPT controls remain clickable. No new storage keys or script permissions are introduced. The implementation remains on the development branch until browser testing.

## Alpha.34 — Stage 1.5 explicit profile membership (2026-11-14)

**Design goal:** A saved ChatGPT project or chat appears in a profile only when explicitly included in that profile; **Uncategorized** means *included in that profile without an assigned category*, rather than all links known globally. Each profile holds its independent list of member link keys, categories, assignments and ordering. The shared saved-link library (URL + display name) remains hidden and deduplicated.

### Migration and storage
- Active profile schema upgrades to `swiftclick-organizer-poc.profiles.v2` (`version:2`) with each profile's `members: string[]`, in addition to its existing categories/assignments/order.
- **Preservation-first:** existing alpha.33 `profiles.v1` is **read but never overwritten**. On first alpha.34 load, the script loads the existing saved project/chat shortcut library, then creates V2 profiles that explicitly include every saved shortcut in **every existing profile**. Existing category assignments and ordering are retained. This deliberately does NOT infer which previously uncategorized items were unwanted.
- A brand-new starter profile starts with no members; **Duplicate current profile** copies its membership and category layout. The shared library does not appear globally in empty profiles.
- Original pre-profile category keys and alpha.33 `profiles.v1` remain a recovery source. If V2 validation or storage fails on migration, the script does not overwrite those records.
- Normal removal of a profile's membership checks whether any other profile still includes the key. When the **last** membership disappears, SwiftClick removes the unused shortcut from the shared project/chat storage and in-memory inventory. Deleting an entire nonactive, nondefault profile also removes its exclusively owned shortcuts. These actions never delete the native ChatGPT object. Migration itself never garbage-collects saved links.
- Shared link metadata (display name and URL) remains global; changing a shared display name affects all profiles that include it. Profile assignments and ordering remain independent.
- Runtime storage operations write the new profile record first and attempt a safe rollback if a subsequent shared-library write fails. Cross-tab synchronization and complete transactional rollback against external storage failure are **not** guaranteed; avoid concurrent edits in multiple tabs during browser testing.

### Interface and other entry points
- Category cards, search, item editor and reorder lists now filter on explicit membership in the active profile. Uncategorized shows only included links without a category assignment.
- The page bookmark identifies whether the current ChatGPT item is **included in the selected profile**, or merely saved in another profile. The category grid can add the item to the selected profile and remain open for sequential additions to other profiles. Its destructive action is **Remove from profile**, with a last-reference confirmation when appropriate.
- The main Organizer item editor has **Remove from profile** (including for chats). The manual Add Chat/Add Project forms explicitly add membership to the active profile.
- The native ChatGPT project-menu companion distinguishes **already included in this profile** from **saved globally but not included here**; the latter opens the Add Project flow instead of an empty category.
- Profile administration warns how many shortcuts are exclusively included in a profile before deletion; shared links referenced elsewhere remain untouched.
- Footer shows the current profile's member count rather than the total shared-library count.

### Manual Firefox acceptance checklist
1. Back up the currently working alpha.33 Tampermonkey script/storage before upgrading. Capture current profile names/categories, one or two non-Uncategorized items, and at least one previously Uncategorized saved item per profile.
2. Update to alpha.34 and reload ChatGPT. Verify **all pre-existing profiles still contain their saved links** and original category assignments; confirm legacy Uncategorized items were preserved initially.
3. Create a **new generic starter profile**, activate it, and confirm **all** category counts are zero, including Uncategorized; search for an existing saved link's title and confirm it is absent.
4. On an existing chat/project page, click the bookmark, select the empty profile, choose a category (or Uncategorized) and **Add to this profile**. Verify the item appears only where included, without modifying categories in other profiles.
5. Add that same link to a second profile under a different category; switch back and forth to confirm independent assignments and persistence after refresh.
6. Remove from one profile using the bookmark. Confirm the link disappears from that profile's search and Uncategorized, but remains in the other profile and shared library.
7. Remove the same link from its **last** profile: confirm the dialogue warns about last-reference cleanup, the saved shortcut disappears everywhere, and the original ChatGPT conversation/project still exists.
8. Repeat Add/Remove from the **main Organizer** item editor, and test manual Add Chat / Add Project in a blank profile. Confirm duplicate profile creation copies membership; new starter remains empty.
9. Delete a test profile containing exclusively included links. Verify the warning displays the exclusive count, and that deleting it leaves other profiles and their shared shortcuts intact.
10. Check Quick Links, ChatGPT Tools, Prompt Builder, category order, project-menu action, and short-window bookmark overflow. Avoid concurrent multi-tab edits during these tests.

**Known scope:** Master-library management is intentionally hidden. To add an existing shortcut to a profile, navigate to its ChatGPT page or paste its URL through the Organizer Add flow. AI-generated category/profile import remains a separate future stage.

## Alpha.35 — Matching navy header launcher and V2-only cleanup (2026-11-14)

**Only routine user-interface change:** the existing 2×2-square Organizer header launcher now uses the bookmark widget's navy fill (`#182b3e`), pale border (`#7992aa`), white-blue SVG stroke (`#e3f0ff`), subtle shadow and navy hover state (`#294760`). The launcher remains 32×32 pixels, anchored outside React-owned controls with the same collision guard and right-edge fallback. The Quick Save bookmark itself and all other interface surfaces are unchanged. This is an obvious visual confirmation of installing alpha.35.

**V2-only data model:** `swiftclick-organizer-poc.profiles.v2` remains the authoritative live profile store; `manualProjects.v1` and `savedChats.v1` remain the shared link library. Existing V2 profiles, category definitions, assignments, memberships, order, active/default behavior, and orphan-cleanup semantics are unchanged. Removed the old alpha.33-to-alpha.34 migration function, old pre-profile category initialization, and legacy-mode read/write branches throughout the interface. Category aliases and previously valid built-in category IDs continue to be recognized *inside current V2 profiles*, not as separate active storage formats.

**Safe startup:** first-time installations with no existing organizational data directly create an empty V2 Starter profile. Existing installations load and validate V2 without rewriting old keys. A missing or corrupt V2 with pre-existing legacy data now fails closed and shows a visible warning rather than overwriting the saved configuration. Anyone still on a pre-alpha.34 version must first run alpha.34 to migrate, then update to alpha.35. Historical Tampermonkey keys are not deleted. The independent Quick Links V1/V2 fallback remains in place.

**Test/acceptance focus:** syntax check and regression suite; current V2 profile preservation on reload; blank-starter initialization; invalid/missing V2 storage behavior; profile add/remove and final-reference cleanup; fixed blue launcher visible in header and right-edge fallback; modal/bookmark appearance unaffected. Test multiple tabs and storage write failures before public release. Alpha.35 stays exclusively on the development branch and draft PR #6; no merge or release is authorized. Stage 2 remains deferred.

## Alpha.36 — Restore profile deletion and finalize safe legacy cleanup (2026-11-14)

**Confirmed issue:** Alpha.35 did not remove profile deletion, but hid the Delete button whenever a profile was active or default. With only two profiles (one active, another default), neither could be deleted; furthermore the action was behind the collapsed Manage profiles control. The UI now labels that control **Manage profiles (create, rename, delete)** and shows Delete for every profile when there is more than one.

**Updated deletion rules:** A profile can be deleted whether active, default, both, or neither; the final profile cannot be deleted. The pure V2 deletion function reassigns active/default to a valid survivor in the same state update. If the current default is removed but active survives, the active profile becomes default. If active is removed, its replacement is the surviving default; when active and default were the same removed profile, the first surviving profile becomes both. The confirmation enumerates exclusive shared-library links that will be removed and names any active/default successor. Shared links included elsewhere stay saved. Original ChatGPT chats/projects are never changed. After a successful deletion, the tab's session profile marker and category UI state are updated, and the bookmark refreshes. On persistence failure, the previous V2 and shared-library state is retained on a best-effort basis. Multi-tab concurrent edits remain a known limitation.

**Maintenance:** Removed unused profile creation and unused shared-shortcut helper functions. Retained V2 profile validation, rollback, reference-counted shortcut deletion, historical category IDs/aliases within V2, and the read-only guard against an unsafe pre-V2 reset. Cleaned comments previously referencing completed migrations.

**Quick Links compatibility, preservation-first:** On initial startup without `quickLinks.v2`, alpha.36 reads existing valid `quickLinks.v1` (or starter defaults), attempts to persist the identical ordered items into `quickLinks.v2`, and does not touch V1. If the V2 write fails, it continues showing original links and a later explicit edit can retry saving. If a V2 snapshot already exists, it is authoritative and V1 is not used. This is deliberately the final one-time compatibility *bridge*, not removal of the V1 parser yet: an actual local V2 snapshot was not independently verifiable at design time. Once the owner confirms alpha.36 and Quick Links persistence after reload, V1 reading and parsing can be safely removed in the next cleanup without endangering old local shortcuts.

**Regression/Firefox acceptance:** Tests cover deletion of active, default, both and inactive profiles; never delete the final profile; survivor membership/assignments; UI action visibility; confirmation and session state; preservation of V1 Quick Links order and intentionally empty lists when promoted to V2. In Firefox, back up Tampermonkey storage, create two temporary profiles, delete each active/default configuration, confirm original content and other profiles survive, and verify Quick Links headings/links after reload. No network calls or new privileges were added. Stay on `feat/swiftclick-organizer-poc-20261111` / draft PR #6, not `main`. Stage 2 remains deferred.

## Cross-product design retrospective — reusable lessons (2026-11-14)

The full evergreen guide is maintained in [Web App Development Standards — Organizer, Shortcut & Collection Tools](https://docs.google.com/document/d/1qmOF-Se8by2fFnUIFbx1e9QmpuGJ-H2605hagWHTUoE/edit?usp=drivesdk). Major decisions illustrated by Organizer:

- **Always evaluate profiles; never assume they are needed.** Separate work contexts justify per-profile membership, categories and order; one list may suffice for simpler tools.
- **Keep a resource, the saved reference to it, and the reference's placement distinct.** Profile membership should be explicit. In this design “Uncategorized” means included in that particular profile but unassigned, not all globally known shortcuts.
- **Scope controls to consequences.** Organizer profiles apply to ChatGPT Categories, while Quick Links, ChatGPT Tools and Prompt Builder remain independent. The bookmark widget needs profile context because it saves a link into a chosen profile.
- **Make lifecycle actions obvious and safe.** Removing the final membership cleans only the local shared shortcut. Deleting active/default profiles must remain possible by choosing a valid survivor; deleting the final profile must remain blocked. Never imply that original ChatGPT objects are removed.
- **Favor contextual capture and progressive disclosure without hiding essential actions.** Use a category-first front door plus a small page-level Add widget. Keep profile creation/rename/delete discoverable.
- **Treat saved organization as durable data.** Validate V2 schemas, preserve useful recovery states, avoid silent reset, test migration and rollback paths, and distinguish private-alpha cleanup from public-release compatibility obligations.
- **Host and privacy constraints matter.** Do not infer identity from titles alone, avoid unnecessary page scraping and remote calls, create injected UI with explicit DOM operations for Trusted Types/CSP compatibility, and test real browsers and narrow layouts.
- **Test combinations, not just features.** One/two/multiple profiles, active≠default, shared/exclusive links, Uncategorized, failed writes, reloads, keyboard controls and actual user understanding all need coverage.
- **AI-assisted organization (future work)** should import an opt-in preview as a new editable profile, preserving existing taxonomies and boundaries by default.

These guidelines generalize the lessons but do not impose Organizer's precise implementation on unrelated products. **Approved baseline:** alpha.36 (owner's initial Firefox acceptance); no merge to `main`, no public release, Stage 2 deferred.

## Alpha.37 — Settings and Conversation Continuity Beta (2026-11-14)

**Status:** Development candidate; owner Firefox acceptance still required. Alpha.36 remains the accepted baseline. Keep draft PR #6 unmerged; no release to `main`.

### Settings scope and entry
- `⚙ Settings` is an accessible header control adjacent to Close and opens a dedicated Settings panel. It is **not** a fifth category tab; returning restores the existing Organizer section.
- Preferences are saved locally under `swiftclick-organizer-poc.settings.v1`, schema `{version:1,continuityLevel:"off"|"low"|"medium"|"high"}`. Unknown or unsupported values are sanitized to `off`. Failed saves preserve the previous in-memory setting and show a visible error.
- The first entry is **Conversation Continuity (Beta)**. It is Off by default. Turning Off clears the in-tab activity ledger. The editable manual handoff request is available even when Off.

### Reminder method: deliberate limits
- The beta is an **activity nudge**, not a context-budget monitor or reliable impending-cutoff prediction. OpenAI notes that context consumption depends on message sizes, and ChatGPT does not provide a dependable remaining-context measurement to this userscript.
- When opted in, the script counts only trusted human Enter gestures in a recognized composer or clicks on known Send controls, on recognized named conversation URLs. It does not inspect input contents, message text, reply text, rendered chat history, output, hidden internal state, or token counts. No network calls or new privileges. Unrecognized composer implementations, new chats without a named URL, voice input, and other routes may be missed. Send **attempts**, not verified successful sends, are counted.
- Per-tab session state is capped at 30 conversation IDs and contains only `chat:` identifier, observed-send count, snooze threshold, and dismissal flag; no titles, message bodies, or transcripts. Session storage may be unavailable, in which case in-memory counts remain for the current page. Counts do not reconcile across tabs, visits, or browsers and do not include earlier messages before opting in.
- Thresholds (observed send attempts **in this tab since enabling**): High first 12, repeat at +15 after postponing; Medium first 25, repeat at +20; Low first 45, repeat at +30; Off disables. These values are provisional ergonomic choices, **not** model limits. If reminder is dismissed for a named chat, it stays dismissed for that tab session. A preview control on a named chat can show a sample banner even with reminders Off; preview does not count send actions.
- The notice uses a dedicated Shadow DOM host, with **Prepare handoff**, **Remind later**, and **Dismiss for this chat**. Never interfere with host input. Host navigation hides the notice as appropriate; a currently open Organizer suppresses it.

### Handoff workflow
- Prepare handoff opens Settings with a prefilled editable instruction asking ChatGPT to summarize only available context, distinguish work completed from planned, flag gaps, and end with a ready-to-paste opening prompt.
- The script **only copies** the instruction using a user-clicked button and clipboard fallback, never types or submits it into ChatGPT. The user pastes and submits it in the current chat, reviews the generated handoff, and opens a new conversation themselves. The script never extracts generated output.
- This flow is always accessible through Settings independent of automatic reminders.

### Safe code cleanup
- Removed the final `quickLinks.v1` **reader/import path** and V1 parser. `quickLinks.v2` is authoritative. V1 remains an untouched read-only sentinel; when V1 exists without V2, the script refuses to seed a new Quick Links list and displays a blocking error directing the user through alpha.36. Invalid V2 and failed fresh V2 writes also fail closed without silent overwrite.
- Historical profile category aliases and V2 validation/recovery remain: they may be needed for legitimate existing stored categories. Shared-link last-reference cleanup and save-failure rollback remain.
- No user data is deleted by upgrading. Because this is a private alpha with an approved alpha.36 migration pass, the V1 import bridge can be retired without promising equivalent behavior for future public release channels.

### Acceptance priorities
1. Upgrade from alpha.36 with existing custom Quick Links, headings, categories and profiles. Confirm no reset; V2 data stays intact.
2. Header Settings opens and returns, keyboard Esc works, layout and focus are readable, preferences survive page reload; default is Off.
3. Off shows no unsolicited notice. On a named conversation, use **Preview reminder in this chat** and try Prepare handoff, Remind later, and Dismiss. Confirm the request is copied only when clicked; nothing is auto-submitted.
4. Turn on High and test genuine user send actions in a disposable chat; verify the counter counts a normal gesture at most once, without reading content. (A full threshold test is optional with a preview control available.) Confirm Off clears the activity ledger.
5. Test reload, a second browser tab, returning from Settings, browser widths, Temporary Chat, and changes between chats. There are no promises of warning accuracy; record observed false positives and false negatives.
6. Confirm all existing Organizer tabs, profile deletion, Quick Save, and prompt flow still function; check syntax, no unsafe HTML sinks, no new network usage, and automated regression suite.

**Sources:** [OpenAI ChatGPT Free Tier FAQ](https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq) (no fixed message count) and [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/) (avoid automatic/programmatic extraction). This feature deliberately avoids content extraction.

## Alpha.38 — Collapsible Settings, overrun warning terminology, visible scrolling, Ko-fi support (2026-11-14)

**Status:** Development branch only; alpha.36 remains the latest owner-approved baseline. Alpha.37 was an intermediate development candidate. Draft PR #6 stays unmerged and `main` is unchanged.

### Settings information architecture
- **Organizer Settings** remains the top-level heading. Its features are now presented as independently expandable rows, starting with **Conversation Overrun Warning (Beta)**. On opening Settings normally the feature is **collapsed**, showing only name, short explanation, current Off/Low/Medium/High choice and `▸ Configure` control.
- Activating Configure expands the same feature to reveal all four sensitivity choices, beta disclaimer, **Prepare a handoff** editor, Copy handoff request and Preview overrun warning. `▾ Close settings` collapses it again.
- The expand/collapse control has `aria-expanded` and `aria-controls`; its content has a stable, hidden/unhidden target element. Focus returns to the toggle on expansion/collapse. This prepares the Settings screen to host additional independent feature settings later.
- **Prepare handoff** from an actual reminder automatically opens Settings with the correct feature already expanded and the editable request focused. A normal Settings entry does not auto-expand, even if the feature is enabled.
- The stored `continuityLevel` schema and internal function names are intentionally unchanged for upgrade compatibility; the public-facing feature is consistently named **Conversation Overrun Warning**. This remains an activity-based beta, **not** a context-limit detector. Other alpha.37 privacy and limitation rules remain.

### Scrollbar accessibility and long settings pages
- The shared `.main` content region now explicitly reserves a vertical scrollbar and stable gutter with a high-contrast thumb and track (Firefox's `scrollbar-color` plus Chromium-style `::-webkit-scrollbar` rules). This applies across Organizer, not only to Settings.
- Switching reminder sensitivity rerenders the panel without discarding the previous scroll offset, and restores focus to the selected radio control. On some operating systems users can override the visibility of native overlay scrollbars at the OS/browser level; the app styles supported surfaces and keeps the content scrollable.

### Non-intrusive support
- Every primary and management footer now includes a `☕ Support SwiftClick` button. The first click opens an in-app support dialog describing voluntary Ko-fi contributions. It can be dismissed by Not now, Escape, or clicking the backdrop.
- Only a separate, explicit `Visit Ko-fi` hyperlink opens `https://ko-fi.com/teddshapiro` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). The app does not automatically navigate, ask repeatedly, track clicks remotely, charge users or gate features.
- The support dialog uses explicit DOM creation in the Organizer's Shadow DOM, manages keyboard focus, and contains no `innerHTML`/Trusted Types risks. No new Tampermonkey grants or network requests.

### Regression and Firefox acceptance
1. Upgrade from alpha.37 or alpha.36 and verify existing profiles, categories, saved chats, Quick Links headings, Tools preferences and prompt templates survive unchanged.
2. On opening Settings, verify only the collapsed feature row is shown. Expand Configure, change Off/Low/Medium/High and collapse again. Reopen Settings to confirm the feature starts collapsed and the saved choice is retained.
3. In a named chat use Preview overrun warning. Select Prepare handoff and verify Settings opens **expanded**, with the handoff editor focused. Copy and verify no automatic submission. Remind later and Dismiss remain intact.
4. When the expanded Settings content exceeds the visible panel, verify a **clearly visible** vertical scrollbar, mouse drag, wheel and keyboard scrolling, including after changing the radio setting. Check Firefox and any additional supported browser.
5. From Settings and each other tab/management footer, open **Support SwiftClick**; verify the informational pop-up, Escape/Not now/backdrop closure, keyboard focus and deliberate external Ko-fi destination in a separate tab.
6. Run syntax/automated tests; scan for unsafe HTML injection, new privileges/network access and unintended `main` release.

This release does **not** add a payment processor, monetization restrictions or public-release metadata. The support URL is a user-supplied known address; no new network calls occur unless the user explicitly follows the external link.

## Alpha.39 — ChatGPT-guided category suggestions for a new profile (2026-11-15)

**Status:** New development candidate. The user approved alpha.38 as the most recent Firefox testing baseline; no `main` merge or public release. Continue using draft PR #6.

### User flow
1. Open **ChatGPT Categories → Manage Profiles & Categories → Manage profiles**. Enter a profile name (max 60 characters).
2. In the existing profile starting-configuration picker choose the new third option, **Ask ChatGPT to suggest categories based on my usage**, and click **Create profile**. No profile is saved yet.
3. A modal asks the user to **Copy category suggestion prompt**. It deliberately does **not** display an intimidating prompt as a block of raw instructions. The user opens **a new regular ChatGPT conversation in a separate browser tab**, with **Memory enabled/available** as desired, and pastes/sends the prompt manually. The prompt makes clear that Memory does not provide a full inventory of prior chats and asks ChatGPT to use only actually available context; generic categories are allowed if unavailable.
4. The user copies ChatGPT's category JSON code block or entire containing answer, returns to the **original** Organizer tab, and pastes it into the modal. **Validate & preview categories** parses the package and shows exactly which category names/icons will be created, including an automatically appended Uncategorized category.
5. **Create profile with these categories** requires a successful validation plus deliberate final click; the resulting profile contains no shortcuts or assignments and does not automatically activate or become the default. User can add projects/chats afterwards. **Cancel** and **Escape** abandon the draft without writing a profile.

### Package contract and safety
- JSON root is exactly `{"schema":"swiftclick-organizer-categories","version":1,"categories":[...]}`. Items are `{"label":"...","icon":"..."}`; icon may be omitted for fallback `▦`.
- At least one and at most **20** suggested categories (the prompt requests approximately 5–10). Each label is unique ignoring case, nonempty and at most 50 characters, and cannot be Uncategorized. The importer appends the canonical Uncategorized entry itself. Icons must be from Organizer's built-in, static icon library. The maximum pasted text is 16,000 characters.
- The importer accepts a raw JSON object or exactly one Markdown JSON code fence, rejecting invalid syntax, wrong versions, duplicate/reserved labels, unsupported icons, unexpected keys (including chat URLs and personal-data fields), overlarge inputs, and too many categories.
- Imported labels are displayed using `textContent` / `createElement` and are never evaluated, interpreted as HTML, or used as arbitrary IDs. Category IDs are freshly minted safe `custom-ai-...` identifiers; category-only snapshot has empty `members`, `assignments`, and `categoryOrders`. Existing V2 profiles are left unchanged and saved with the normal validated/rollback-protected `persistProfiles` method.
- No ChatGPT content is scraped, exported, inferred programmatically, or sent to any third-party endpoint. The userscript makes no network request and adds no permissions. The only model interaction is the user copying a prepared prompt into ChatGPT and intentionally pasting the returned category package back.
- Privacy: The prompt requests broad categories and expressly excludes people's names, addresses, medical facts, secrets, account numbers, and other sensitive specifics. Users review the output before confirming; they can manually edit categories using existing Organizer management after creation.

### Reliability / UX expectations
- The profile form keeps the typed name and selected mode when the modal is cancelled; settings and existing categories stay intact. Saving succeeds only after the explicit confirmation and valid V2 serialization.
- When starting a regular ChatGPT tab for the prompt, Organizer may auto-open its launcher on home; close the launcher if necessary before submitting the prompt in ChatGPT. Do **not** reuse the original import tab for the ChatGPT conversation, as the pending modal is tab-local.
- A clear validation error is shown on invalid packages, without creating a profile. Changing pasted text invalidates the prior preview and disables final creation until revalidated.
- The popup has a dedicated scrollable, high-contrast surface and accessible dialog attributes, explicitly trapped keyboard focus, and a Cancel option.
- Existing duplicate-current-profile and generic-starter modes remain fully supported.

### Acceptance checklist
1. Create a normal duplicate and starter profile as regression checks; verify membership behavior unchanged.
2. Begin an AI-suggested profile; confirm no profile is created at the first click, and Cancel/Escape do not mutate storage.
3. Copy the prompt and paste it in a **new regular chat** with Memory personalization available. Review the response. Return to the original tab and paste the fenced JSON into the importer.
4. Validate the categories, review the icons and labels, confirm Uncategorized is added, then create the new profile; confirm its saved-links count is zero and existing profiles retain their memberships.
5. Test incorrect JSON, duplicate labels, invalid icons and packages with extra fields; verify there are helpful errors and no created profiles. Verify changes to pasted text require revalidation.
6. Test Firefox popup scrollbars, focus, multiple tabs, and cancellation/retry. Verify the script runs on strict Trusted Types pages without using `innerHTML`.
7. Run regression tests and confirm unchanged script grants, no automatic ChatGPT submission, no network calls and no merge to `main`.

**Reference:** [OpenAI's current Memory help](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) explains that Memory can bring relevant context into new chats but does not retain or expose every detail from every conversation. This release deliberately describes suggestions as memory-informed, not account-wide chat-history analysis.

## Alpha.40 — Editable AI category proposals and nonintrusive new ChatGPT tab (2026-11-15)

**Status:** Development candidate awaiting owner Firefox testing; alpha.38 remains last explicitly approved, alpha.39 tested favorably. Draft PR #6 unmerged; main unchanged.

### New-tab routing
- **Open ChatGPT in a new tab** now targets `https://chatgpt.com/?swiftclick-organizer-skip-autoopen=1` with `target="_blank"` and `rel="noopener noreferrer"`. This starts a **normal**, not Temporary, ChatGPT session, so configured Memory is still eligible.
- `shouldAutoOpenHome` explicitly excludes the skip marker from the home-page overlay auto-open behavior. A startup-local snapshot of the marker continues suppressing the delayed auto-open if ChatGPT strips the query parameter after initial page load. Ordinary home visits still auto-open as before. The launcher remains available for intentional manual opening.
- ChatGPT owns its URL navigation and may redirect/rewrite before the userscript initializes; this is a browser acceptance test, not a guaranteed contract with ChatGPT.

### Three-stage interface, with a focused final review
1. **Copy prompt** and **Paste package** steps are identical in purpose to alpha.39. No profile is created during either stage.
2. **Validate & preview categories** must pass strict versioned package validation, then switches the modal to **Review suggested categories**, hiding steps one and two altogether. Only the editable category list, noneditable Uncategorized entry, relevant buttons and final creation controls remain visible. An optional Back to pasted package control allows corrections.
3. **Final review edits:** Each suggested category displays its allowed icon and an editable 50-character name field, plus **Move up**, **Move down**, and **Delete** actions. **+ Add category** appends a default, safely named new category with tile icon; duplicate default labels are automatically disambiguated. Users may edit the new name as they like. Up/down arrows have proper disabled boundary states. The explicit Uncategorized inbox is always included last and cannot be deleted.
4. **Validation after every edit:** The existing trusted schema parser is applied to the in-memory draft, including 1–20 suggested categories, unique labels, 50-character name bounds, reserved names, and allowed icons. Invalid edits disable the final Create action and show a direct error. Final confirmation revalidates before constructing a category-only snapshot; no partially edited draft enters storage.
5. **Final save:** `Create profile with these categories` is the only write action. It uses existing `newProfileState`, strict V2 validation and `persistProfiles` rollback semantics. The saved profile starts without assigned chats, project links or membership and does not replace the active/default profile.
6. **Cancellation:** Cancel and Escape close the importer without creating a profile. Back to pasted package returns to copy/paste stages and clears the edited proposal, leaving previously pasted JSON available for revision. The original typed profile name and starting option remain available if cancelled.

### Accessibility, safety and acceptance
- Modal review layout is scrollable with visible contrasting scrollbar and explicit DOM construction only (`createElement`, `textContent`, `replaceChildren`), supporting restrictive Trusted Types/CSP sites. Editor row labels and action controls have accessible names. Focus moves to the review after validation and stays on the relevant row when reordering.
- Test in Firefox: initiate AI profile, click **Open ChatGPT in a new tab**, confirm Organizer does not auto-open there, and that the new tab is a regular non-temporary conversation. Manually launching Organizer should still work.
- Paste valid JSON; confirm steps 1 and 2 disappear, and rename, reorder, delete, add work. Ensure an empty list or duplicate/reserved/invalid name disables Create; correct it, create and confirm order, names, icons and empty memberships persist.
- Test the Back button, Cancel/Escape, profile limit, and preserved previous profile membership. Regression-test duplicate-current-profile, generic starter, Quick Links, four Organizer tabs, overrun warning and Ko-fi.
- No transcript scraping, automatic ChatGPT submissions, new network requests, or userscript grants. The suggestion package remains user-pasted, and the final save remains user-confirmed.

## Alpha.41 — Startup & Welcome settings and repeat-until-dismissed welcome dialog (2026-11-15)

**Development status:** Awaiting owner Firefox acceptance. Alpha.40 approved; draft PR #6 remains unmerged, `main` unchanged.

### Settings and compatibility
- **Organizer Settings** now starts with **Startup & Welcome**, a collapsed accordion section. **Conversation Overrun Warning (Beta)** is the second, independent collapsed section; the existing warning levels, handoff editor, preview, and reminder-triggered expansion are preserved.
- The first section has two checkbox controls, both **On by default**: **Automatically open Organizer on ChatGPT home** (`autoOpenOnHome`) and **Show welcome message when Organizer opens** (`welcomeOnOpen`). Toggle choices persist immediately. Each collapsed header shows current On/Off states.
- These fields extend the existing `GM_getValue/GM_setValue` `APP_ID+'.settings.v1'` record, preserving `continuityLevel`. `sanitizeOrganizerSettings` supplies true defaults for absent or malformed flags and preserves valid legacy reminder choices. No V2 profile, shortcut, or Quick Links storage has changed.
- **Auto-open Off** is evaluated before the ordinary home-route automatic display, including the delayed open callback, but does not disable the four-square launcher or Tampermonkey menu command. Temporary Chat and the established one-time new-chat/AI category suggestion suppression markers still prevent special auto-open where intended. Turning the option On does not force the panel to appear immediately in an existing tab; it applies on future eligible home-page loads.
- **Welcome Off** suppresses the automatic welcome only; the user may reopen it from **? Help** in the Organizer header or **Show welcome now** in the Startup section. Turning the option On takes effect on subsequent Organizer openings, not the currently open screen.

### Welcome UI
- The welcome is a modal, focus-managed, scrollable dialog in the existing Organizer Shadow DOM with **Welcome to AI Workspace Organizer!**, a concise explanation and links for **Read the User Guide** (`https://organizer.swiftclicktools.com/`), **Getting Started** (guide `#start`), and optional **Support SwiftClick** (`https://ko-fi.com/teddshapiro`). External navigation is explicitly user-initiated and opens a new tab.
- **Continue to Organizer** without the checkbox, Escape, or clicking the backdrop closes this instance without saving an opt-out. With **Don't show this again** checked, Continue atomically persists `welcomeOnOpen:false` through the existing organizer settings writer. If storage fails, it displays an error and does not claim the opt-out succeeded.
- Modal focus moves to Continue and cycles over available links/checkbox/buttons; Escape closes this dialog before falling through to Settings or closing Organizer. Closing Organizer also cleans it up. The dialog is generated using `createElement` / `textContent`, never `innerHTML` or another Trusted Types HTML sink.
- Documentation is a separate Cloudflare Worker and remains a **preview of alpha.40** pending final acceptance. The guide's URL is fixed and known; do not claim public userscript installation has been enabled.

### Firefox acceptance checklist
1. Upgrade from alpha.40 and verify that previous profiles, links, categories, Quick Links, Tools preferences, prompt templates, and any reminder sensitivity setting are retained.
2. Open Settings: **Startup & Welcome** comes first and is collapsed, **Conversation Overrun Warning** remains second and collapsed. Expand each independently. Both new checkboxes should be On by default; changing either should save across reloads.
3. Leave welcome On, close Organizer normally, reopen with launcher: welcome should reappear. Follow each guide link and verify explicit new-tab behavior. Test Continue without opt-out, Escape and backdrop closure.
4. Check **Don't show this again** then Continue; verify next opening does not show welcome and Settings displays Welcome Off. Use **? Help** and **Show welcome now** to reopen it. Re-enable in Settings, close and reopen, and verify it appears again.
5. Turn auto-open Off, load `https://chatgpt.com/` in a new tab: Organizer should not auto-display, but launcher and Tampermonkey menu must work. Turn On and repeat in a fresh home tab to confirm expected auto-display.
6. Confirm New Chat and AI category-suggestion new-tab URL suppression still work even with auto-open On and that the welcome does not appear when Organizer has not opened.
7. Test Firefox keyboard focus, visible scrollbar, Escape priority, Settings UI re-render after a toggle, and data persistence after a browser restart. Run syntax and automated regression checks.

No new privileges, remote telemetry, model calls, chat scraping, or external dependencies have been introduced.

## Alpha.42 — Tools setup dialog, Personalization guidance, default-hidden Workspaces (2026-11-15)

**Status:** Alpha.42 development candidate pending Firefox review; latest approved owner baseline is alpha.40. Draft PR #6 remains open/unmerged; `main` is untouched.

### Intent and implementation
- The source-maintained 15-tool catalog remains complete and in its existing group order. The new `DEFAULT_HIDDEN_CHATGPT_TOOLS` constant contains only `find-workspaces`. `sanitizeToolPrefs(null)` and preferences lacking a valid `hidden` array apply this default. Any saved V1 `hidden` array, even an empty array, is respected exactly; upgrades must not forcibly hide a previously saved visible shortcut or reset other customizations. Manage ChatGPT Tools lists hidden items and lets users Show them.
- `toolActionKind(item,prefs)` classifies New chat's split action, direct links (including validated overrides), the default guided Personalization action, and missing destinations that require setup. Personalization is cataloged as an action with no fictitious deep link.
- The guided Personalization notice describes **ChatGPT profile menu → Settings → Personalization**. **Open ChatGPT Settings** uses `https://chatgpt.com/settings` (the same general Settings target already in the tool catalog), but does not promise to open the Personalization pane directly. An existing or newly supplied, allowed custom URL override converts Personalization into a direct link.
- Missing-URL tiles are now real focusable `<button>` controls, visually indicating **Needs setup — click to configure** instead of a disabled `div`. Their modal names the selected tool and offers **Configure shortcut**, which enters the existing Tools manager, expands the named item's editor, scrolls it into view, and focuses its URL field. No new URL is inferred or auto-saved. Existing override security rules (HTTPS allowlist, no credentials, query, fragment or nonstandard port) remain in force.
- The notice dialog lives inside the existing Organizer Shadow DOM. It has accessible dialog labeling, Cancel and backdrop dismissal, Escape priority, keyboard focus trap, and focus restoration. The existing Help, welcome, support, AI category import, and Settings dialogs retain their own independent behavior.
- No `innerHTML`/Trusted Types sinks, network requests, additional userscript grants, new storage schemas, data migrations, or changes to profile membership or Quick Links.
- Verified against current [OpenAI Personalize ChatGPT](https://learn.chatgpt.com/docs/personalize) and [OpenAI workspace switching](https://help.openai.com/en/articles/8265430-what-is-a-chatgpt-enterprise-workspace-how-can-i-switch-workspaces) guidance on November 15, 2026. A universal Find Workspaces deep link is not confirmed.

### Firefox acceptance checklist
1. On a fresh install, open ChatGPT Tools: Find Workspaces should be absent but Personalization should be present.
2. Select Personalization: the instructional dialog should explain the ChatGPT profile menu → Settings → Personalization and offer **Open ChatGPT Settings**. Cancel, Escape, backdrop, and keyboard focus should work. Test navigation with the visible action; note if ChatGPT no longer honors its general Settings URL.
3. In **Manage ChatGPT Tools**, reveal Find Workspaces using **Show**, return to the Tools grid, and click its **Needs setup** tile. The dialog should name Find Workspaces. Select **Configure shortcut** and verify its exact editor opens in the manager with URL field focused.
4. Enter a valid HTTPS ChatGPT URL and save; the configured tile should now navigate directly. Test invalid URL validation. Hide the tile and reload; verify hide and override preferences persist.
5. Set Personalization's custom valid URL and verify its tile becomes a direct link; clear the override and verify the guided action returns.
6. Upgrade an alpha.41 installation that already has saved tool preferences; existing explicit visibility, icon choices, URL overrides, and ordering must remain intact, including a previously visible Find Workspaces item.
7. Regression-test Startup & Welcome, four main tabs, New chat regular/Temporary split, all other Tool links, profiles, categories, Quick Links, Continuity Warning, and Ko-fi.

The published Cloudflare documentation site remains a pre-release alpha.40 guide until owner acceptance and a future documented update.

## Alpha.43 — Product identity, Personalization starter link, and right-edge bookmark (2026-11-15)

**Status:** Candidate for owner acceptance. Alpha.40 is the most recently explicitly accepted prior baseline. Draft PR #6 remains unmerged; `main` and the public userscript distribution remain unchanged.

### Product naming
The branded product title is **AI Workspace Organizer by SwiftClick**; end-user interface references use **AI Workspace Organizer** (or concise **Organizer**) while **SwiftClick** names only the publisher/brand and Ko-fi support. The `@name`, overlay header, launcher title and accessible labels, welcome, category-suggestion prompt, quick-save editor, project-menu companion, Tampermonkey menu command, and user-facing statuses are harmonized. The subtitle notes **by SwiftClick · A personal front door to ChatGPT**, avoiding an unsupported multi-AI claim.

**Important identity protection:** Internal storage namespace `swiftclick-organizer-poc`, all `GM` keys, the schema string `swiftclick-organizer-categories`, one-time `swiftclick-organizer-skip-autoopen=1` query marker, and the source file path remain unchanged. This preserves stored profiles/Quick Links preferences and existing JSON import compatibility. Tampermonkey `@name` changes; when moving from alpha.42 to this build, replace code in the existing Tampermonkey script editor and save it rather than blindly installing a second userscript, then ensure only one instance is enabled.

### ChatGPT Tools
- The catalog's Personalization URL is now `https://chatgpt.com/settings/personalization` (confirmed in Firefox by the owner). Status is `verified` and `toolActionKind` resolves to `link` for this normal starter configuration. User-provided safe URL overrides take precedence; clearing restores the built-in Personalization address.
- The earlier guidance text remains available as a fallback concept if the site changes the route: ChatGPT profile menu → Settings → Personalization, with general Settings URL `https://chatgpt.com/settings`. Do not claim the route is officially guaranteed for every account.
- Missing URLs (e.g. Find Workspaces when enabled) still use the contextual dialog and direct-to-editor flow introduced in alpha.42; new-install visibility remains hidden unless a saved preference overrides it.

### Bookmark placement
- The independent Quick Save **bookmark**, previously `right:12px;top:82px`, moves to `right:12px;top:80%;transform:translateY(-50%)`. For narrow screens, `right:8px;top:80%`.
- Its popup is anchored **above** the bookmark (`bottom:44px` rather than `top:44px`) and uses `max-height:min(62dvh,calc(100dvh - 120px))` with vertical scrolling. This avoids overlap with ChatGPT's upper-right side-panel close action while keeping the editor on-screen. The separate four-square launcher fallback remains at vertical center.
- Verify visual placement on regular conversations, within a project, with a side panel open, in reduced viewport heights, and mobile/narrow layouts.

### Tests and public documentation
- Automated regression coverage was extended for product name/metadata, stable keys, direct and override Personalization destinations, and bookmark/launcher's independent positioning.
- Both the public static user guide and the current draft Google Doc should use the same product name and explain the new behavior. Public guide is still unindexed until a separate public release.
- No new permissions, remote requests, token parsing, or ChatGPT content scraping. Existing local profiles and Quick Links are not migrated or reset.

## Alpha.44 — Focused category detail header (2026-11-16)

**Status:** Approved in owner Firefox testing on November 16, 2026 and installed as the sole active AI Workspace Organizer script; no copying code between installations was required. Draft PR #6 remains unmerged and `main` untouched. The static public guide and editable Google Doc have been aligned with alpha.44. This is a UI-only revision of alpha.43; no storage, permissions, profiles, saved shortcuts, or migration behavior changes.

**Navigation and layout:** On the **ChatGPT Categories** front door, retain the Search saved projects and chats field beside the active profile picker. After entering a category, omit **both** controls entirely. Instead, show an **← All categories** return control, followed by a prominent category-specific header with the same user-selected icon shown on its category card (44 px desktop, 36 px narrow), a large category label, and the shared profile-scoped count formatter (e.g., `2 projects | 1 chat in this category`). The count includes zeros correctly for empty/one-type categories and reflects only items expressly included in the active profile. The previously small right-aligned category label and redundant item-count paragraph are gone.

**Unchanged behavior:** The category displays only its own saved project/chat links, with the same compact two-column cards, item editor (name/category/removal), drag handle, Up/Down keyboard reordering, Reset order and existing 250-item limit. Search results on the front door remain navigable but non-reorderable. The Categories footer retains Add project, Add chat, and Manage Profiles & Categories for deliberate intake. Switching profiles remains available by returning to the category front door. No profile or shortcut is moved or deleted by navigating between views.

**Testing:** Regression coverage asserts the two mutually exclusive layouts, icon/name/count rendering, the no-search category gate, preserved edit/order/footer actions, and existing storage and Trusted Types constraints. Firefox review: open categories with 0, 1, and mixed project/chat counts; verify visual hierarchy and matching icons (including custom icons), no Search/Profile within detail, Back navigation restores both controls, editors and drag/keyboard reorder still work, category switching and reload preserve all profile data, and narrow windows remain usable.

**Editorial and distribution note:** The historical handoff remains historical. The reviewed public-guide source, deployed documentation site, and existing editable Google Doc review copy now describe alpha.44. Public installation is still withheld, and no public automatic-update URL or production merge has been approved. The owner already has a single working alpha.44 installation; do not instruct them to create a duplicate installation or repeat the prior storage transfer.

## Alpha.45 — Two-column welcome/help orientation (2026-11-17)

**Status:** Development candidate for owner visual acceptance. Alpha.44 remains the owner-approved and installed baseline until explicit acceptance. Draft PR #6 remains unmerged, `main` unchanged, and no public userscript release is authorized.

**Design:** The shared first-use and **? Help** dialog is widened to at most 820px and split into two columns. The left column retains the exact prior product kicker, welcome heading, introduction, and links (User Guide, Getting Started, optional Ko-fi support). The new right column shows the **four-square main-interface launcher** and **Quick Save bookmark** using cloned SVG nodes from the actual UI, inside replicas of their original dark-blue buttons. They are illustrative (not interactive) and marked decorative while their role and placement are explained in accessible text: launcher near ChatGPT upper-left Search or on the right-edge fallback; bookmark at the lower-right of chat/project pages.

**Footer and responsiveness:** A shared footer keeps **Don't show this again** and **Continue to Organizer**, with persisted preference handling unchanged. At 690px wide and under, the two sections stack; at 420px and under, Continue takes the available width. Short dialogs remain scrollable. Original Help/Settings reopening, keyboard trap, Escape/backdrop dismissal, links, and focus return remain in place.

**Safety:** DOM constructed explicitly with `createElement` and `cloneNode(true)` for the existing SVG icons; no string-based HTML injection, extra permissions, storage changes, third-party calls, message reading or alterations to native ChatGPT controls.

**Acceptance:** Test first-use display and Help reopening, visual match to real launcher and bookmark, short and narrow screens, scrolling, button/link focus and keyboard Tab cycling, optional checkbox persistence, and unchanged exit behavior. Automated tests cover structure, exact icon reuse, responsive CSS and actions. The published guide and editable Google Doc remain based on the approved alpha.44 version until this candidate is accepted.

## Alpha.46 — Bottom-align welcome icon panel and free heading width (2026-11-17)

**Status:** Owner-proposed visual refinement based on screenshot of alpha.45; not yet approved. Alpha.44 remains the last fully approved baseline; draft PR #6 stays unmerged and public installation unannounced.

**Change:** In the first-use and **? Help** popup, the product kicker and **Welcome to AI Workspace Organizer!** H2 now precede the two-column grid and can wrap across the entire dialog width. The unchanged introductory paragraph and three guide/support links occupy the left column. The **Find these two buttons** card, featuring real noninteractive launcher and bookmark SVG samples, is bottom-aligned to the left-column links instead of anchored high beside the heading.

**Preserved:** Responsive single-column stacking at 690px and below; common footer with **Don't show this again** and **Continue to Organizer**; behavior, copy, accessibility/keyboard interactions, startup preference persistence, no string-based HTML injection, no grants, no data migrations, no network calls. Only layout, metadata version, and regression coverage are changed.

**Acceptance:** Compare desktop visual layout with owner's screenshot; check that the heading uses full width, the orientation panel's bottom edge aligns with the third left link, and narrow/short viewports remain scrollable without overlapping the shared footer. On approval, reconcile public guide and editable Google Doc with the approved onboarding flow.

## Alpha.47 — Space tile and Project/Chat outline badges (2026-11-20)

**Status:** Development candidate bundling two owner-requested revisions, built on the previously unapproved alpha.46 welcome-popup refinement. Alpha.44 remains the last owner-approved baseline. No production release, branch merge, or update to the deployed static user guide or its editable Google Doc.

**ChatGPT Tools:** OpenAI's [Space documentation](https://help.openai.com/en/articles/20001549-getting-started-with-space-in-chatgpt) says Space replaces Library for accounts with access; rollout is account-dependent and not necessarily complete. The owner confirmed they can open `https://chatgpt.com/space?tab=suggested`. Update the single built-in `library` catalog item to display **Space**, use that URL, and mark this user-observed destination as verified. Keep the existing `library` ID and saved `chatgptTools.v1` preferences unchanged: order, hidden state, icon and any explicit older Library URL overrides survive. No dual-mode tile or plan-detection logic is introduced, consistent with the owner's sole-user alpha scope. The fixed built-in query is permitted independently of custom URL validation, which still rejects queries, hashes, untrusted hosts and unsafe schemes. Public beta distribution must re-evaluate Space access for intended users.

**Shortcut cards:** The former small Project/Chat text-only badge is replaced by a 20px stroked **folder** glyph with PROJECT underneath, or a visually distinct **conversation-bubble** glyph with CHAT underneath. Both are constructed with `document.createElementNS`; the graphics are `aria-hidden` while the text label remains visible to assistive technology. The two-column compact item cards, native link behavior, editor and drag/keyboard reordering remain unchanged. No new asset downloads or product data changes.

**Acceptance:** In Firefox, check Space tile navigation from ChatGPT Tools and Tools manager label/URL; verify custom Tool settings persist. Open a mixed project/chat category and inspect icon legibility, vertical centering, ellipsis/truncation and edit/drag affordances, including narrow windows. Regression tests cover the stable `library` key and custom overrides, Space built-in query, non-relaxed custom URL policy, icon shape separation, labels, and preserved links/edit controls. After owner approval, synchronize the guide source, public Worker, and editorial Google Doc to the accepted revision.

## Alpha.48 — Rounded chat bubble refinement (2026-11-20)

**Status:** Owner-requested visual revision after testing alpha.47. It remains a development candidate pending owner visual approval. Draft PR #6 is unmerged, `main` untouched, and the public guide/Google Doc remain at the last accepted documentation baseline (alpha.44).

**Problem observed:** The alpha.47 screenshot showed a nearly square outlined Chat badge, not sufficiently distinct from the adjacent Project folder icon.

**Change:** Retain the outlined folder and PROJECT text. Replace the rectangular Chat SVG path with a predominantly round speech bubble (SVG elliptical arc, distinct tail at bottom-left), subtly enlarged to 22px versus the folder's 20px. Preserve the CHAT label below, icon accessibility (`aria-hidden` for SVG and a text label), native link interactions, editor, and existing drag/keyboard ordering. No remote assets, permissions, data transformations or unsafe string-based HTML injection.

**Validation:** Automated checks assert the rounded path, removal of the old rectangular chat glyph, relative sizing, labels, and unchanged saved-link behavior. Owner should visually check both mixed and chat-heavy categories at normal zoom and smaller viewport widths.

## Documentation synchronization — current alpha.48 preview (2026-11-21)

Reconciled the current user-facing **documentation preview** with the alpha.48 userscript: welcome/help orientation and two-column popup (alpha.45), the full-width heading and bottom-aligned button-reference card (alpha.46), Library-to-Space tile label and `https://chatgpt.com/space?tab=suggested` built-in URL (alpha.47, with the stable internal `library` ID and preserved stored custom overrides), and the folder versus distinct rounded speech-bubble PROJECT/CHAT shortcut badges (alpha.47/48). Current user instructions on Search/Profile placement, category heading/counts, bookmark save flow, editable shortcuts, drag reordering, and startup preferences were checked against the script.

The existing [editable Google Doc review copy](https://docs.google.com/document/d/1LuYjvw5saGimSYNDz_dcnmBThdsrbqw-T3WiGVRoBEU/edit?usp=drivesdk), `docs/public-guide/worker.js`, and deployed `https://organizer.swiftclicktools.com/` were updated together to **alpha.48 development preview** language. The guide does not claim owner acceptance of alpha.48; alpha.44 remains the last explicitly approved development baseline. This documentation synchronization does not publish or install the userscript, alter its storage, merge draft PR #6, or remove `noindex,nofollow`/robots exclusions. Do not add a public installation link until the release workflow is approved.

## Alpha.49 — Project title detection for explicit bookmark intake (2026-11-23)

**Issue:** The bookmark widget showed `What's on the agenda today?` as a project's display name. In alpha.48, `projectNameOnPage()` queried `main h1` before project-specific content. ChatGPT now sometimes presents a generic greeting in that heading, so an unrelated phrase was used as the project title. The user observed this while using the bookmark on a project home page.

**Fix:** Both the Quick Save bookmark and the manual **+ Add project** prefill use `currentProjectForManualIntake()`, now using `chooseCurrentProjectIntakeName()`. Candidate order is strictly: (1) a native project link found by an **exact current project ID** in the sidebar/aside; (2) a clearly marked `[data-testid="project-title"]` element; (3) a browser title matching an explicitly project-qualified `- Project` format. The previous generic `main h1` and `document.title` fallbacks are removed. This is conservative because ChatGPT DOM structure can vary: if no project-specific title is verifiable, the field is blank and the user is invited to type the correct name instead of accepting a guess. The existing project URL and classification are unchanged.

**Preserved:** A saved Organizer display name remains authoritative and will **not** be replaced by detected text; previously saved wrong names can be edited via the existing shortcut pencil. No background project indexing, chat-body access, new network calls, storage migration or new userscript grants. The title is only inspected as part of an explicit Add or bookmark interaction.

**Regression:** Test cases cover exact ID-match priority, explicit-title fallback, project-marked browser title parsing, rejection of generic greetings, and preservation of saved names. Firefox acceptance: bookmark several project home pages with sidebar expanded and collapsed; verify correct names when exposed, blank+help text when unavailable, and unchanged existing stored shortcuts; also test manual Add project and a normal chat bookmark. Draft PR #6 and `main` remain unchanged in merge status. Deployed documentation preview and editable review Google Doc remain at alpha.48 pending owner acceptance.

## Alpha.50 — Project name lookup from current ChatGPT sidebar (2026-11-23)

**Owner finding:** Alpha.49 returned a blank Project name in the bookmark editor. It correctly avoided greeting text but still could not find the actual title, because the script's older lookup expects project hyperlinks.

**External DOM evidence:** The recently updated [ChatGPT Project Home Links userscript source](https://greasyfork.org/en/scripts/598888-chatgpt-project-home-links/code) confirms sidebar project rows using `data-sidebar-project-container-id="project:g-p-..."`, `[role="button"][aria-expanded]`, and `[data-marquee-content="true"]` title nodes. This suggests the correct DOM branch but does not guarantee stability across every rollout.

**Change:** During user-triggered project bookmark or **+ Add project**, extract the current project ID from the URL, locate `#app-shell-sidebar` / `aside.app-shell-left-panel`, match exactly `data-sidebar-project-container-id`, then read only the matched button row's marquee label. No unrelated project labels, chat bodies or page greetings are used. Preserve older exact-URL project anchors and explicit-title / project-qualified document title fallbacks. No storage, grants, network, URL handling or saved-name changes.

**Verification:** New unit tests cover exact-key row matches, wrong IDs, absent expandable row, empty title and integration ordering. Owner still needs to try a project with sidebar expanded in Firefox; if the current project row is unmounted, manual naming remains available. PR #6 remains draft and `main` unchanged. Public guide and editable Google Doc remain at alpha.48.

## Documentation alignment — alpha.50 project bookmark names (2026-11-23)

The owner reported positive initial Firefox testing of alpha.50 and explicitly approved updating the website and editable Google Doc on that basis. This is acceptance **for documentation synchronization**, not a public-release decision. The `https://organizer.swiftclicktools.com/` static preview source, deployed Worker, and existing Google Doc review copy were updated to alpha.50: the bookmark and manual intake use only project-specific title evidence (exact project ID in the native sidebar, including button-based rows, then explicit project title / qualified browser title), leaving the field blank for manual entry when no trustworthy name is visible. Existing shortcut names are never silently overwritten; users are directed to the pencil editor to correct an older wrong name. The site retains `noindex,nofollow`, no installation URL, and the existing security/CSP behavior. PR #6 remains unmerged.

## Alpha.51 — Mobile Site snapshot experiment (2026-11-28)

Added opt-in Tampermonkey menu command **Export Mobile Site snapshot (JSON)**. It downloads locally a narrow JSON export of the user's profiles/categories, only links included in those profiles, their ordering, and Quick Links/subheadings. No storage modification, new permissions, network calls, token/settings export, message-body scraping or automatic upload. Private ChatGPT URLs are included intentionally and require user review. This is a one-way read-only snapshot for building a private mobile website; no live sync or public Site release is implied. The public guide remains alpha.50 until this experiment is reviewed.

## Mobile Companion continuity record (2026-11-28)

A complete feature handoff (design goals, private snapshot counts/schema, tested desktop export, privacy constraints, local prototype requirements, later iPhone deep-link tests, and next-chat prompt) is at [`AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_HANDOFF_2026-11-28.md`](AI_WORKSPACE_ORGANIZER_MOBILE_COMPANION_HANDOFF_2026-11-28.md). The owner's uploaded JSON is **not** stored in GitHub or the public user guide. First static mobile prototype has **not** yet been created or deployed.

## Alpha.52 — user-approved pending snapshot bridge (2026-11-29)

Owner-supplied Site v2 handoff: `https://my-organizer-by-swiftclick.ouroborus.chatgpt.site` has private `/sync` and same-origin `POST /api/organizer/snapshot` that validates and persists current snapshots, rejects stale ones and protects signed-out requests. Initial Site content stays until first successful upload. The script adds `Sync to Mobile` under Settings and in the Tampermonkey menu. A new snapshot with ISO `generatedAt` is stored in shared Tampermonkey userscript storage. Opening the Site's `/sync` route in a new tab invokes an isolated code branch (extra exact-host userscript match) and performs a same-origin authenticated JSON POST. Success requires 200 with `ok:true`. Pending data remains for login/network/API failures; matching pending token is cleared only after success. Existing manual JSON export is retained. The API handoff has been supplied by the owner; live authenticated sync must be verified by the owner in Firefox. No public release, private URLs in GitHub, or Cloudflare deployment.

## Alpha.53 — Dots desktop tool tile (2026-12-03)

Adds Dots under ChatGPT Tools → ChatGPT features, immediately after Scheduled, linking to `https://chatgpt.com/dots` using the existing same-tab link behavior. Uses the existing target icon and browser-verification status; no account-specific Dot URL or handoff action. Existing `chatgptTools.v1` preferences retain relative order, visibility, icons and custom destinations. Dots is inserted beside Scheduled only when absent from saved order, is visible by default, and can be hidden, shown or reordered via Manage ChatGPT Tools. No changes to Mobile Site, sync, project/chat links or storage schema. Owner reports original iPhone project links work again. Firefox acceptance: update to alpha.53, verify existing preferences, launch Dots, hide/show/reorder it and reload, then verify ordinary project/chat and other tool navigation. Owner accepted in Firefox on December 3, 2026. Public guide source and editable Google Doc updated; draft PR #6 remains unmerged.

### December 3 acceptance and mobile propagation

Mobile Dots requirement (approved December 3, 2026): add a fixed, general-purpose Dots shortcut (`https://chatgpt.com/dots`) to a ChatGPT Tools/features area in generated Mobile Companion Sites, near Scheduled if that tile exists. Use an ordinary HTTPS anchor and native app routing when supported; verify actual destination on-device, and permit ordinary browser behavior when native routing is unavailable. No Scout-specific URL, account ID, handoff action, or private data. Keep the static tool catalog separate from the synchronized v1 snapshot and user Quick Links; mobile display preferences may be local and must not modify desktop tool preferences or synchronized data. Do not add fields to v1 or rewrite project/chat URLs. Existing live Site requires a separate Site edit and device acceptance; this requirement is not proof of implementation.

Owner reconfirmed ordinary Mobile Companion project links open the correct native project chat list; no routing changes needed. Vendor cause unconfirmed. Treat as resolved on owner device, retain regression check. Setup wizard and generic starter remain unimplemented.
