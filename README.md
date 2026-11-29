# GRANDIS LEGACY - SEASON 0 WEBSITE

Current deployment: 29 November 2026. Homepage & Rulebook UI RC44 R5; VS AI RC44 Revised v9; Deck Builder v1.70 (29 November update); Player Rulebook v3.6; Main Deck R4.0, Legacy Deck R4.0, Mana Deck R2.

- Shared root artwork (250 WebP), logo, favicon, analytics and application navigation. Homepage has its own menu; Deck Builder retains both independent layouts. The new gold navigation is opt-in so the independently deployed PvP remains compatible until its own update.
- Native Rulebook HTML, search and original PDF; current card data and five official starter decks.
- Deploy the complete non-PvP snapshot by clean replacement of non-PvP files only. Preserve the existing `/pvp/` subtree and root `CNAME` and `.nojekyll`. GitHub changes are made manually by the owner.
- Standalone developer notes, logs, test scripts, build tooling and release manifests are excluded from the deployment archive.
