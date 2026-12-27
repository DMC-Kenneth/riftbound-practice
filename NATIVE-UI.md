# Arcane Royal | Godot interface v2.0a

v2.0a builds on v1.9n (be990020148cb660ecf4ce206cddcec71998eb18) and Preview 27. No migration is required. Storage is local to each origin. Use the backup code to copy decks between sites.

## What runs where

The Godot Control in native-ui/interface.gd draws and hit-tests the lobby, duel preparation, queue, deck library, editor, training, friends, pregame gate, dialogue and decision panels. native-ui/layout.gd defines portrait and landscape compositions. native-ui/skin.json describes the palette, type and icons. The home covers combine art from the selected set with existing game backgrounds. The board keeps its layout and uses engine/flow.gd for arena effects.

The scene in native-ui/special.gd owns the opening hand, selection lock, return animation, card viewer (TextureRect and foil.gdshader), LineEdit, TextEdit and HSlider. The browser passes hand indices back to the original rules engine. dist/mulligan.js rejects stale deals, duplicate submissions and invalid selections, supplies hand target coordinates, and releases the turn on animation completion or timeout if rendering stalls.

dist/godot-native.js supplies game state. dist/royal/panels.js converts source dialogs, controls and embedded rules prompts into typed rows with their original callbacks. The browser continues to host the underlying components, rules, AI, room protocol, data, storage, HUD, gestures and some battle effects. The old card-viewer.js and its stylesheet are no longer loaded. A Canvas 2D renderer in dist/royal/render.js uses the same layouts during startup and on browsers without WebGL 2. In compatibility mode text entry uses a browser field.

## Build and checks

Run `sh scripts/build-royal.sh` with Godot 4.8 and Node on PATH. The script exercises 15 native screen states at eight sizes, checks editor controls and verifies selection locking and exports dist/sanctum-ui.pck. For arena effects, also run `godot --headless --path engine --export-pack Web ../dist/forge.pck`. Serve dist over HTTP. The native first frame adds the native class to #sanctuary. For gameplay regression checks, run `node check.js` and scripts/check-*.cjs in the original Git worktree.

## Review workspace and transitions

The review scene separates action history, live edits and reports. The host passes the current match snapshot and routes the selected row to the existing engine. Confirmation previews the range being rewound and checks the current history again. The game engine remains authoritative for availability. Correction drafts persist within the duel. The original reporting and appeal endpoints and storage format remain unchanged.

Landscape battle decisions use a centered dialog with a pinned header and action button. The play area remains visible through a translucent scrim. Run `node scripts/check-review.cjs` to test the correction adapter.

## Preview 26

The first painted title frame releases a full-screen black veil. Both renderers sample the stage in the same UV space for the blue backlight. The mask is computed once per orientation and gated by the painting's luminance to keep dark armour dark.

Training opens a seven-chapter navigator. The chapter rail and lesson list share one Godot layout and the existing tutorial progress key. Dialogue uses the new summit.webp panorama and the existing transparent standees. Each lesson includes a question from the training partner. Previous, skip, start, replay, next and exit use the existing runtime actions. The browser coach follows the current target and can be collapsed. Run node scripts/check-tutorial.cjs to check page lengths, cast and the lock states of all 21 lessons.

### Opening cast

The opening lineup from left to right is Darius, Master Yi, Orianna and Leona. The gold lines remain stationary within the painting. The title scene uses articulated profiles for the cape, ponytail and loose hair, and a separate mechanical sphere. The two orientations share contours with their own anchor points in native-ui/skin.json. Keep the ties on the helmet, shoulders and head when changing the stage. Both renderers share an opening timestamp. Run godot --headless --fixed-fps 60 --path native-ui --script ../scripts/title-cycle.gd to test the motion cycle.

The title screen uses two separately composed paintings in dist/royal/legends-{wide,tall}.webp and a transparent title-mark.png with a slow camera drift and a 3.74-second prompt fade cycle. The selected set determines the home cards. In landscape the active deck determines the softly focused portrait under the right side of the interface.

Entering the home tab from the opening or another tab plays a 625 ms iris. Other menu destinations use about 378 ms of directional motion. The navigation rail stays anchored. Each animation step advances by at most 50 ms so a delayed first frame cannot skip the transition. Both renderers run the full animation sequence. The settings menu and title no longer offer a motion selector. UI and pack URLs use the v20a revision.

Alternate prints retain their original catalog IDs and artwork preferences. If an image can only be displayed by the browser, Godot controls the clipped image position and input while the browser displays it without reading its pixels. When the external image takes time or fails, the chooser identifies the local base image. Reopening the chooser retries unavailable prints. Run `node scripts/check-variant-fallback.cjs` for catalog matching and simulated Godot bridge responses.

### Animation checks

The lobby and the compatibility renderer share the #1E3044 navy wash, gold home entrance and tab timing. When the arena takes over, the lobby stops its render loop. The browser animates cards, drags and focus using transforms. Arena bursts use Godot when available and a temporary canvas when the arena is still loading or WebGL is unavailable.

Run `node scripts/check-canvas-motion.cjs` and `node scripts/check-motion.cjs` to simulate callback intervals and inspect drawing commands. Run `godot --headless --path engine --script ../scripts/arena-motion.gd` to check arena event handling. The simulation cannot verify the Safari compositor or battery-saving behaviour on physical phones.

On-device, open Settings → Motion check after moving between tabs and playing a card. Each sample reports the browser callback frequency and longest gap over 1.6 seconds. Samples stay in memory and reset on reload. They measure browser scheduling and cannot prove that every effect was visible.

## Preview 27

Run `node scripts/check-tutorial-play.cjs` to play all 21 lessons in sequence. The harness uses the runtime and the same guided action guards as the UI. It simulates the DOM, clock, local storage and player decisions. It verifies a cancelled spell, incorrect showdown decisions, retries and a loss before a win. A lesson number argument runs that scenario alone with its prerequisites preloaded in memory.

Both renderers receive the same measured lines for standard and wide dialogs. The native smoke test verifies the next row after a multi-line paragraph in both orientations. Player names, deck names and chat remain user content.
