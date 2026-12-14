# GRANDIS LEGACY - SEASON 0 WEBSITE

Release: 14 December 2026 | Full Website repository, NO PVP | Owner review candidate

## Components
- Homepage: v3.0, latest supplied standalone visuals and UI, website navigation restored. Tutorial is linked only from Homepage. Match Tracker mobile navigation retained.
- Rulebook: v3.8 EN, current HTML, search, visual guide and original PDF (exact source bytes).
- VS AI: RC48 v2 (14 December), including F64-F72 and F77.1-F77.4. Latest source gameplay engine bundle and registry are byte-identical to the standalone. Website header, navigation, browser titles, thumbnail-first coin fallback, stale Response drag guard and artwork route adapter preserved. The current source Card Review renderer/CSS replaces obsolete RC47-specific review overlays; F64 geometry is retained. Latest 180-second match cleanup retained in VS AI.
- Deck Builder: v1.73, both styles, v2.0 card database, Restock, updated card availability/Ultimate owner rules, Style 1 library hover preview. Full Deck View and PNG export retained. Rulebook v3.8 metadata/comments updated in website builder after cross-checking the construction constraints in Rulebook pages 5 and 18; validator behavior and printed card records unchanged by integration.
- Tutorial: v0.12 latest supplied corrected dual-guide/two-lane build. Independent Tutorial engine, two Hero lanes and fixed Tutorial decks preserved; F77 RC48 v2 is not automatically ported into Tutorial. Shared card artwork, thumbnail table, fonts, keyword assets, review resources and engine media; Tutorial-specific Draxen portraits and guide retained locally. Website home link and tab titles restored.
- Match Tracker: v0.2.1 iOS, exact previous website file.
- Shared card artwork: Main/Legacy/Mana Deck v2.0 (251 faces: 190 Main, 55 Hero/Legacy, 6 Mana); one root card-art directory. Latest VS AI and Tutorial artwork 251/251 byte-identical to the shared faces; Deck Builder 245/245 cards plus 6/6 Mana; Homepage 15/15 Heroes.
- Google Analytics: unchanged canonical G-FVQCYF8PKQ; Deck Builder also G-TG5921Z2EL; Tutorial also G-4C2Z5T0EWR.

## Clean deployment
This is a clean non-PvP snapshot, not a developer archive. Standalone QA fixtures, historical manifests, release logs, test/build tools and redundant reference PDFs are not included. Superseded RC47 review overlays, Tutorial R4.0 runtime overlays, old Rulebook PDF/guide images, obsolete General Arvon artwork, redundant Homepage Hero copies and Deck Builder keyword copies have been removed or replaced. Some existing root media aliases remain for website/PvP compatibility. Keep original standalone source archives outside the public repository for development and audit. Keep all active runtime files, even when their filenames contain a historical version number.

## Integration QA
- VS AI: RC48 regression 47/47, new F77 engine 39/39, F77 real external battlefield DOM/feedback fixtures 12/12 (desktop, tablet, phone landscape/portrait), using integrated runtime and intercepted local assets. No uncaught page errors or missing local asset requests in the asset-served F77 run. These are targeted tests, not complete match certification.
- Controlled Chromium smoke: Homepage, Rulebook, both Deck Builder styles, VS AI and Tutorial, no uncaught page errors or missing local asset requests. VS AI and Tutorial lobbies, six/four lanes respectively, start match/coin selection and tab titles verified; analytics config IDs checked. No external analytics delivery checked.
- Deck Builder: source v2.0 card/legality/22-mechanics QA passed; integrated 490 card/catalog/thumbnail/shared artwork mapping checks across two styles, Style 1 hover geometry simulation and Full Deck View model/PNG export contract passed. Actual PNG download not executed.
- Tutorial: original v0.12 standalone QA reports targeted engine 35/35 and four-profile centered UI; those are source evidence, not rerun as integrated full gameplay regression. Integrated lobby/coin smoke and artwork/data routing were checked.
- Static QA: 329 local HTML references, CSS URL references, 65 external JS files and 11 inline scripts checked, no missing paths or syntax errors. Source Rulebook PDF, Match Tracker and analytics loader exact byte equality. No PVP subtree included.

## Deployment and limitations
Preserve the existing `/pvp/` subtree and repository settings during manual clean replacement. PvP is intentionally outside this release, and its old engine may show the new shared v2.0 artwork before it is updated. Do not consider PvP synchronized or certified. Owner handles GitHub deployment manually; no commit or push performed.
Native browser navigation was blocked by the test environment. Chromium tests used inline/controlled fixtures, locally intercepted resources and simulated URL/storage context where necessary. Physical devices, real Safari, full natural matches, exhaustive card interactions, actual PNG download and live GA delivery have not been verified. Tutorial stays at the supplied v0.12 rather than incorporating F77 without a separately reviewed Tutorial update. Review on the staging or published website before promoting the release.
