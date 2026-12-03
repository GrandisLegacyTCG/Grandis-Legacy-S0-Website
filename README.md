# GRANDIS LEGACY - SEASON 0 WEBSITE

Release: 3 December 2026. Homepage & Rulebook UI RC44 R9; VS AI RC45 v10 (F01-F38) + Website Coin Flip Thumbnail First; Deck Builder v1.70 (29 November update); Player Rulebook v3.6; Main Deck R4.0, Legacy Deck R4.0, Mana Deck R2.

- Shared root artwork (250 WebP), logo, favicon, analytics and application navigation. Homepage has its own menu; Deck Builder retains both independent layouts. The new gold navigation is opt-in so the independently deployed PvP remains compatible until its own update.
- Homepage thumbnail-first loading: embedded previews for Hero Fan, initial Hero front/back and four Gameplay illustrations; original artwork replaces previews only after decoding. Rank changes retain the R9 atomic image/foil commit.
- VS AI RC45: engine-legal Defense drag on mouse/touch, updated touchscreen stage, Response Notice and PASS, Attachment geometry, moving-card orientation, Result scale, fullscreen and sidebar refinements. Current loaders use RC45 cache keys; printed data and artwork are unchanged.
- VS AI Review Fix 3 includes in-page Deck Selector, five Intermediate random starter options, touchscreen turn notice and card-choice previews, fixed HP/Attachment anchors, compact Response Notice, and terminal Game Over guards for post-hit Mana effects. Printed card data and artwork remain unchanged. Website-specific stale Response Window drag protection retained.
- VS AI F17-F25: calculated effect and Mana Payment previews; logical-stage responsive scaling and measured card-flight poses; Intermediate public threat prioritization and effective-damage evaluation; living-Hero-compatible acquisition/recovery choices for both AI levels. Existing card rules and printed data are unchanged.
- VS AI F26-F38: unified adaptive card family, measured Hand fit, phase/action controls, Mana and Attachment sizing, dense Hand cursor transfer, optional rail/token refinement, Legacy positioning fixes and touch-only Coin Flip tip. Coin faces use embedded thumbnails until both original faces are decoded; failure retains the thumbnails.
- Browser tabs use page name + middle dot + Grandis Legacy; VS AI switches from Lobby to Match when starting and restores Lobby on return.
- Native Rulebook HTML, search and original PDF; current card data and five official starter decks.
- Deploy the complete non-PvP snapshot by clean replacement of non-PvP files only. Preserve the existing `/pvp/` subtree and root `CNAME` and `.nojekyll`. GitHub changes are made manually by the owner.
- Standalone developer notes, logs, test scripts, build tooling and release manifests are excluded from the deployment archive.
