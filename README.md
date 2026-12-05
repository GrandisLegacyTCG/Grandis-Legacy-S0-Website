# GRANDIS LEGACY - SEASON 0 WEBSITE

Release: 6 December 2026 | Full Website repository, NO PVP | Owner review candidate

## Current components

- Homepage & Rulebook UI: RC44 R9 (Tutorial entry added to Homepage navigation and Play section).
- VS AI: RC46 v2 (F39-F46, F48, F47.18), integrated into the Website root with the prior Website coin thumbnail-first behavior, tab titles, shared gold header, and stale Response drag guard preserved.
- Tutorial: Season 0 v0.7, at `/tutorial/`. Independent two-Hero Tutorial engine/runtime; no link to Tutorial on any other page. The Tutorial uses shared root card artwork, embedded card thumbnails, engine media, UI images, fonts, keyword icons and byte-identical Card Review support assets. Its dedicated Guide, UI, game logic and nonidentical Card Review renderer remain isolated. The logo links back to Homepage.
- Deck Builder: v1.71, both editing styles; shared Full Deck View, stack counts and Export PNG. Existing Website artwork mapping, gold navigation, tablet pane-scroll fixes and thumbnail-first loader retained. Mana cards use shared root artwork.
- Player Rulebook: v3.7 EN (5 December 2026), updated HTML rules, 14-chapter search data and original PDF. Hand limit 10, Racial Token cap 3, two Tributes, Legacy Exhaust, Ready Reposition and Mana Debt are included.
- Match Tracker v0.2: unchanged gameplay/UI; only shared analytics loader cache key updated.
- Shared Google Analytics: canonical G-FVQCYF8PKQ on all non-PvP pages; Deck Builder retains G-TG5921Z2EL; Tutorial additionally uses the Season 1 VS AI/Tutorial property G-4C2Z5T0EWR. One library load and one initialization per document. No change to Season 1 or PvP.
- Main Deck R4.0, Legacy Deck R4.0, Mana Deck R2; 250 shared card-art WebP files unchanged.

## Shared Tutorial assets follow-up

- Removed 36 byte-identical duplicate Tutorial resources after redirecting references to the existing root copies. General Arvon and the Tutorial-specific renderer remain local. No changes to game rules, deck definitions, visual design, analytics configuration, navigation or any other app. Tutorial script cache keys updated. A pre-existing relative Swap icon reference was redirected to the existing shared engine media.
- Static checks: referenced shared resources exist and are byte-identical to their removed copies; Tutorial JavaScript syntax and generated Card Review document paths checked. Live browser and physical device regression tests remain unverified.

## Integration QA

- VS AI: supplied F39-F46 Node engine regression suite against integrated engine: 30/30; mobile drag catalog audit: 405 scenarios, 7,800 playable projections and 33,600 Tribute projections, zero missing targets. Actual browser pointer behavior not retested.
- Tutorial: supplied engine regression suite against isolated integrated engine: 13/13 (27,040 legal actions audited); strategy advisor: 21/21. Source deck fixtures were used for tests only and are not published.
- Deck Builder: supplied v1.71 showcase model/contract test passed, including 74-card total and Regular plus five colors. Real browser rendering and PNG download not verified.
- Shared analytics: Node VM tested configurations for Homepage, Rulebook, both Deck Builder styles, VS AI, Tutorial and Match Tracker, including repeated loader execution. GA endpoint delivery not verified.
- Static validation: local HTML asset references and literal Tutorial shared-media paths checked; JS syntax and ZIP CRC checked. Source rulebook PDF copied unchanged.
- Browser navigation was blocked by the execution environment (ERR_BLOCKED_BY_ADMINISTRATOR). This release has not passed live browser/physical device/production regression testing. Do not interpret inherited standalone QA as integrated Website browser QA.
- Deployment: clean replacement of non-PvP files only. Preserve deployed `/pvp/` (not included in this ZIP) and GitHub repository settings. Do not delete PvP. Owner performs GitHub upload/commit/push manually.

## Retained Website behavior and historical RC45 notes

- Shared root artwork (250 WebP), logo, favicon, analytics and application navigation. Homepage has its own menu; Deck Builder retains both independent layouts. The new gold navigation is opt-in so the independently deployed PvP remains compatible until its own update.
- Homepage thumbnail-first loading: embedded previews for Hero Fan, initial Hero front/back and four Gameplay illustrations; original artwork replaces previews only after decoding. Rank changes retain the R9 atomic image/foil commit.
- VS AI RC45: engine-legal Defense drag on mouse/touch, updated touchscreen stage, Response Notice and PASS, Attachment geometry, moving-card orientation, Result scale, fullscreen and sidebar refinements. Current loaders use RC45 cache keys; printed data and artwork are unchanged.
- VS AI Review Fix 3 includes in-page Deck Selector, five Intermediate random starter options, touchscreen turn notice and card-choice previews, fixed HP/Attachment anchors, compact Response Notice, and terminal Game Over guards for post-hit Mana effects. Printed card data and artwork remain unchanged. Website-specific stale Response Window drag protection retained.
- VS AI F17-F25: calculated effect and Mana Payment previews; logical-stage responsive scaling and measured card-flight poses; Intermediate public threat prioritization and effective-damage evaluation; living-Hero-compatible acquisition/recovery choices for both AI levels. Existing card rules and printed data are unchanged.
- VS AI F26-F38: unified adaptive card family, measured Hand fit, phase/action controls, Mana and Attachment sizing, dense Hand cursor transfer, optional rail/token refinement, Legacy positioning fixes and touch-only Coin Flip tip. Coin faces use embedded thumbnails until both original faces are decoded; failure retains the thumbnails.
- Browser tabs use page name + middle dot + Grandis Legacy; VS AI switches from Lobby to Match when starting and restores Lobby on return.
- Match Tracker v0.2 is a manual companion for physical play at `/match-tracker/`: mirrored landscape player panels, six Damage counters, Status/Invincible/Casting, Change Player, Swap, Undo, local save and optional screen wake lock. Discoverable from the Homepage touch/mobile burger only; desktop navigation and footer remain unchanged.
- Native Rulebook HTML, search and original PDF; current card data and five official starter decks. The new v3.7 rulebook replaces v3.6 and retains the existing chapter anchors, card-guide illustrations and navigation.
- Deploy the complete non-PvP snapshot by clean replacement of non-PvP files only. Preserve the existing `/pvp/` subtree and root `CNAME` and `.nojekyll`. GitHub changes are made manually by the owner.
- Standalone developer notes, logs, test scripts, build tooling and release manifests are excluded from the deployment archive.
