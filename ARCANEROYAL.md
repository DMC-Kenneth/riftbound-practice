# Arcane Royal — v1.4 rule-engine release

The Godot 4.8 scene in `engine/` renders the arena and responds to actual turn, focus, and battlefield-control state. The browser touch interface handles portrait navigation, responsive portrait/landscape battle layouts, real card imagery, and animations. If WebGL 2 is unavailable, the illustrated arena remains playable.

## Rule engine

`dist/runtime/original.js` is extracted from the supplied practice project's v1.3 beta commit `755e071` (see `source.json`). Autonomous menu and storage startup calls are removed, and a narrow uncontested-showdown correction is applied by scripts/patch-showdown.py. The iframe adapter routes legal commands to the original engine, renders its real state, and displays its original decision prompts; it does not simulate turns or card effects. Difficulty, mulligan, sideboard, resources, card effects, scoring, combat and AI come from upstream. The correction opens a focus window before conquest on an uncontrolled battlefield, including empty battlefields (official Riftbound Unleashed FAQ, 344.2). This is not a full official rules or card-effect audit. This is a hybrid Godot Web preview, not a full GDScript or native iOS port. Multiplayer remains an interface preview.

The existing independent preview deck store and original-compatible backup format are unchanged. No original repository or original persisted deck keys are modified.

Serve `dist/` over HTTPS. Update the original runtime using `python scripts/extract-runtime.py /path/to/original-checkout` (requires Pillow and the source commit). Update the board with Godot 4.8 and the Web export pack. Run `node check.js` for source, catalog, persistence, asset validation, and focused showdown regression scenarios.

Private, non-commercial fan-made practice tool for personal use only. Not an official product and not affiliated with or endorsed by Riot Games. See NOTICE.md and dist/license.txt.

## Arcane Royal presentation update
- Portrait: resource racks outside the playmat at both player edges; landscape retains the existing side rail.
- Six rune glyphs are reused unchanged from the supplied project (not official downloadable artwork); colours follow the six domains. A stable visual ID tracks each actual rune, with sequential burn-to-grey for exhaustion and fade-out for recycling.
- Original home artwork retained for set 1; original generated environments inspired by sets 2 and 3 packaging palettes.
- Redesigned, responsive sideboard and opening hand prompts retain the upstream practice-mode logic. Sideboarding is not a new best-of-three tournament mode.

## Rule regression / asset audit
The user-reported round-5 Star-Tipped Peak reconquest revealed stale battlefield ownership. The preview now clears control in open-state cleanup when the controller has no units there (official Unleashed FAQ, 187.4.c / 323.6), removes invalid hidden cards, and establishes control after the focus window. Reclaiming a battlefield already scored this turn does not trigger conquest again. Purpose-restricted power pools count for the matching payment; AI standard moves use a single origin; an invalid AI action no longer falsely restarts focus. Original runtime extraction and patch hashes are tracked in source.json.
Run `node check.js` (including actual move, focus, conquer, gainPoint, resource, mulligan and sideboard functions with controlled fixtures) and `python scripts/check-art.py` (decode all 761 catalog/token images). These targeted checks do not constitute a complete official rules/card-interaction audit: detailed timing, card-specific interactions and native iOS performance remain to be tested. Original cards and user deck keys are untouched.

## Location targeting, preset formats and full-arena opening hand
- Each base now has its own logical location key; battlefields remain shared. Bellows Breath (SFD-080), Fox-Fire (OGN-256), and Emperor's Divide (SFD-043) declare distinct legal target IDs before the reaction window. Any repeated Bellows effect is paid for once before the reaction, with an independent target group; resolution chooses a maximal legal subset of the original targets if movement or Might changes invalidate the group. The two relevant Hidden spells are scoped to their revealed battlefield (Core Rules 355.11 and 811.1.d.2).
- Heroic Charge cannot select a friendly and enemy unit in separate bases; Elder Dragon uses actual locations. Alpha Strike can allocate damage across enemy units at separate battlefields, sourced from a friendly unit even at base; Tricksy Tentacles excludes an initial target exceeding its Might cap. These are targeted fixes, not a complete 658-card timing audit.
- Preset categories now reflect their full deck contents, not legend release alone. First/second/third cumulative environments contain 4/9/11 presets; no preset cards or player storage structures were changed.
- The opening hand is now a full-arena four-card fan, with tap-to-toggle grayscale replacement selection and a two-card cap. Real replacement IDs are supplied by the original engine before the fan animates into the actual hand. Turn execution waits for the animation. Both 390×844 and 844×390 viewport layouts and rotation during selection were manually exercised; a physical iPhone Safari remains unverified.

## Rules audit and Accelerate choice
- All 24 cards carrying the printed Accelerate flag now show a normal/Accelerate choice for human players, including the reason when the extra cost is unavailable. Payment and ready state are committed only when Accelerate is chosen and legal; Rek'Sai-granted Accelerate from other zones uses one decision, not two.
- Round medallion label and turn number each occupy the same centered column. Token-safe names and minimum Might, protected and location-scoped targeting, invalid move/play guards, mandatory sacrifice affordability, Hidden alternate payment and burnout termination were checked in the original engine.
- Reproduce the deterministic engine checks: `node scripts/check-audit.cjs`, `node scripts/audit-cards.cjs`, `node scripts/audit-triggers.cjs`, `node scripts/audit-matches.cjs`. The smoke audit exercises 1,974 card-play scenarios, 754 direct effect/trigger scenarios, 434 AI matches across 34 format-valid preset entries, and `python scripts/check-art.py` validates 761 art files. This is crash/invariant and targeted-rule coverage, not proof of every possible combination, trigger order or card interpretation. UI and network paths are not simulated by the headless tests.

## v1.4 GitHub Pages release
Latest private playtest (870425d): Gold payment choice, Card Sharp optional choices, exhausted card presentation, original synthesized music/audio and Imperial Decree combat fix. Classic v1.3 beta is available at legacy.html, with original assets, manifest and deck storage retained. See README.md for release-specific migration and fallback.
