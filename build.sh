#!/bin/sh
set -eu
godot --headless --path engine --import
godot --headless --path engine --export-release Web ../dist/forge.html
gzip -c -6 dist/forge.wasm > dist/kernel.bin
node - <<'JS'
let fs=require('fs'),s=fs.readFileSync('dist/forge.js','utf8');
if(!s.includes('return fetch(file).then'))throw Error("Unexpected Godot loader");
fs.writeFileSync('dist/forge.js',s.replace('return fetch(file).then','return (file.endsWith(".wasm") ? window.unpackForge() : fetch(file)).then'))
JS
rm dist/forge.wasm dist/forge.html
