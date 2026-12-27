#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
godot --headless --path native-ui --editor --import
godot --headless --path native-ui --script res://export_layout.gd
cp native-ui/skin.json native-ui/assets/Sans.otf native-ui/assets/Serif.otf dist/royal/
godot --headless --path native-ui --script res://smoke.gd
godot --headless --path native-ui --export-pack Web ../dist/sanctum-ui.pck
node --check dist/godot-native.js
node --check dist/royal/render.js
