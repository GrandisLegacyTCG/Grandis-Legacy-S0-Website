# GRANDIS LEGACY - SEASON 0 WEBSITE

Release: 9 December 2026 | Full Website repository, NO PVP | Owner review candidate

## Current components

- Homepage & Rulebook UI: RC44 R9. Homepage-only Tutorial navigation, Match Tracker touch/mobile menu, and existing design retained. The initial Hero preview and Hero artwork cache revision are synchronized with shared R4.1 assets.
- VS AI: RC47 (9 December 2026), including F54.1 and F57-F63 from the supplied RC47 source. Retains the website gold header, navigation, lobby/match tab titles, thumbnail-first coin and stale Response drag protection. RC47 consolidated registry replaces the two obsolete root print overlays. The RC47-specific review CSS and keyword explanations are separate from the older Tutorial versions; the existing shared renderer remains in use.
- Deck Builder: v1.72 (9 December 2026), both styles; 45 Hero faces and R4.1 Card Review/catalog synchronized. Existing site routes, shared artwork, tablet scroll and Full Deck View/PNG export retained. Blue Mana uses the shared R3 artwork from RC47.
- Match Tracker: v0.2.1 iOS compatibility patch (9 December 2026), copied exactly into match-tracker/index.html. Existing match storage key and analytics retained. Native iPhone fullscreen and older Safari wake-lock limitations remain.
- Tutorial: v0.10 unchanged engine, guide and local review data; uses updated shared artwork and thumbnails. Its thumbnail script cache key is refreshed. No new Tutorial release was supplied; its old local card definitions/review wording may differ from the new artwork. The RC47 logic is not copied into Tutorial.
- Player Rulebook: v3.7 EN (5 December 2026), HTML, PDF and search files unchanged.
- Shared Google Analytics: canonical G-FVQCYF8PKQ; Deck Builder also G-TG5921Z2EL; Tutorial also G-4C2Z5T0EWR. Existing configuration retained; live delivery not tested.
- Main Deck R4.0, Legacy Deck R4.1, Mana Deck R3 (45 Hero faces and Blue Mana artwork updated). All 250 shared card-art files match the supplied RC47 source exactly. No duplicate card-art folders added.

## 9 December 2026 integration QA

- VS AI: supplied F54.1/F57-F63 engine regression executed against the integrated runtime: 43/43 passed. Controlled Chromium fixtures using the integrated VS AI page, styles, runtime, review resources and a simulated URL for the website route adapter: 38/38 passed across desktop, narrow desktop, phone landscape, phone portrait and tablet. These include touch double tap, Hero/Skill review geometry, restored Choose Action structure, notice queue arbitration and runtime errors.
- Deck Builder: both style data pipelines evaluated in Node VM at their respective website URLs. 488 card-route checks (244 per style), artwork hashes, catalog text and data alignment, thumbnail availability, package cover references, 74-card showcase and all six Mana image paths passed. These are data/contract checks, not interactive browser or PNG export verification.
- Match Tracker: exact website patch bytes verified; 114 checks passed in controlled Chromium fixtures with mobile viewport and missing iOS API simulation (including layout/rotation, toolbar resize, Damage, Status, Casting, Change Player, automatic Poison, Swap, Undo, storage/recovery and unsupported feature fallback). Actual iPhone/Safari not tested.
- Static QA: 265 local HTML resource references, 69 JavaScript files and 11 inline scripts checked with no missing references or syntax errors. Rulebook files unchanged. All 250 shared artwork faces match RC47; the 244 non-Mana faces also match Deck Builder v1.72. 46 shared artworks changed, no duplicated faces added.
- Deployment archive: 583 files; 512 byte-identical, 69 changed (including this README), 2 added and 2 obsolete root runtime overlays removed compared with the 6 December SharedAssets snapshot. Tutorial retains its own overlays. No PVP subtree included; preserve deployed /pvp/ and repository settings. PvP may display the updated shared artwork if it references root assets, but its engine is outside scope.
- Limitations: native browser navigation blocked by ERR_BLOCKED_BY_ADMINISTRATOR. Browser tests are controlled fixtures, not real Safari/physical-device, complete match, live website, or production GA testing. Deck Builder interactive PNG export and Tutorial/PvP complete regression not rerun. No GitHub upload, commit or push performed. Owner handles deployment manually.

## Historical release notes (previous snapshots, not current QA)

## RC46 v7 / Tutorial v0.10 website update — 6 December 2026

- VS AI: source RC46 v7, including F49–F52 desktop popup refinements, F53 Challenge with Mystery Opponent, four deck profiles and 10/30/30/30 weights, F53.1–F53.7 policy improvements, F54 horizontal popup actions and F55 deferred Legacy artwork during a multi-target Attack. Challenge deck definitions are loaded before the engine. No changes to source gameplay rules or printed card data.
- Tutorial: source v0.10, including F49–F52, F54, F53.3 EXP focus used by General Arvon, F55 and F56 instructor-first guidance (60 seconds in the same player Phase before strategic advice). Beginner-only opponent and independent tutorial engine preserved; no Challenge in Tutorial. Source game/media files remain shared wherever previously shared, with General Arvon local.
- Website integration decisions: retain existing gold header, navigation, tab titles, VS AI thumbnail-first coin, stale Response drag guard, current shared Card Review renderer (compact Mana and damage type labels), and existing artwork cache revision. Bump entrypoint script/style cache keys. Homepage-only Tutorial navigation and analytics IDs unchanged. No changes to Deck Builder, Rulebook, Match Tracker, or any shared visual/media asset.
- Integrated engine VM tests rerun: VS AI v7 42/42, prior focused EXP/weighted deck test 19/19; Tutorial v0.10 F55 2/2, prior EXP focus 10/10, tutorial engine 13/13 (27,040 legal actions), advisor 21/21. F56 simulated-clock Chromium guide fixture 11/11 (before/at threshold, same-Phase action, hover, payment, Response, Phase/turn reset, AI turn). The F56 fixture uses mock state/advice, not a full match.
- Chromium controlled DOM smoke: desktop 1600×900 and touch landscape 844×390, using injected local HTML/scripts/styles and locally fulfilled asset requests. Both lobbies load; VS AI Challenge select, concealed opponent, Player Import, Start Match, thumbnail coin and website title switching verified. Tutorial Beginner-only visible lobby and Start Match verified in landscape. No page errors in final asset-served fixtures. Analytics config IDs in both pages verified, no external delivery tested. Actual navigation blocked by environment (ERR_BLOCKED_BY_ADMINISTRATOR); no production navigation, natural full match, physical-device or exhaustive popup/card-review geometry regression verified.
- Static QA: 79 HTML/CSS local resource references present; 41 external local JS scripts plus inline JS syntax checked. Source media parity: 322 shared media files identical to each standalone (excluding mapped favicon); all 250 shared card artworks unchanged. 569 files identical, 13 changed (including this README), 1 new Challenge runtime data file, 0 removed; 583 deployment files total. Developer QA scripts and fixtures excluded. Preserve existing `/pvp/` when deploying manually. No GitHub changes made.

## Prior shared Tutorial assets follow-up

- Removed 36 byte-identical duplicate Tutorial resources after redirecting references to the existing root copies. General Arvon and the Tutorial-specific renderer remain local. No changes to game rules, deck definitions, visual design, analytics configuration, navigation or any other app. Tutorial script cache keys updated. A pre-existing relative Swap icon reference was redirected to the existing shared engine media.
- Static checks: referenced shared resources exist and are byte-identical to their removed copies; Tutorial JavaScript syntax and generated Card Review document paths checked. Live browser and physical device regression tests remain unverified.

## Previous RC46 v2 / Tutorial v0.7 integration QA (historical; not current verification)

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
