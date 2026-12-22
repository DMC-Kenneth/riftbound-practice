"""Audit all catalog art files, including actual image decoding and blank frames."""
import json, subprocess
from pathlib import Path
from PIL import Image, ImageStat
source=subprocess.check_output(['node','-e',"""
const fs=require('fs'),vm=require('vm');const c={};
vm.runInNewContext(fs.readFileSync('dist/db.js','utf8')+'\\n'+fs.readFileSync('dist/catalog.js','utf8')+'\\nthis.files=[...Object.keys(CARDS),...Object.keys(BFS),...Object.keys(LEGENDS).map(k=>"l-"+k)]',c);
console.log(JSON.stringify(c.files));
"""],text=True)
files=json.loads(source)+['token-'+k for k in ['recruit','sand','sprite','bird','mech','reflection','gold']]
for key in files:
 p=Path('dist/art')/(key+'.webp')
 with Image.open(p) as im:
  im.load()
  assert min(im.size)>=100,(key,im.size)
  assert max(ImageStat.Stat(im.convert('RGB')).stddev)>=8,(key,'blank image')
print(f'PASS {len(files)} catalog and token images decode and are not blank')
