"""Reuse the original project-provided rune glyphs verbatim, without copying a new official asset."""
from pathlib import Path
import re
s=Path('dist/runtime/original.js').read_text()
m=re.search(r'function runeSym\(domain\)\{[\s\S]+?\nfunction runeHtml',s)
assert m
fn=m[0].removesuffix('\nfunction runeHtml')
Path('dist/runes.js').write_text('// Existing rune glyphs from the supplied v1.3 project, unchanged.\n'+fn+'\n')
