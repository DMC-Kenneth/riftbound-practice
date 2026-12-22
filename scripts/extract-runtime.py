"""Extract the owned v1.3 beta implementation without modifying gameplay functions."""
import re, pathlib, subprocess, hashlib, json, sys, base64, io
src=pathlib.Path(sys.argv[1])
out=pathlib.Path('dist/runtime')
out.mkdir(exist_ok=True)
html=subprocess.check_output(['git','-C',str(src),'show','755e071:index.html']).decode()
code=re.search(r'<script type="text/plain" id="game-src">([\s\S]*?)</script>',html)[1]
style=re.search(r'<style>([\s\S]*?)</style>',html)[1]
# Only remove autonomous menu/persistence bootstrapping, not card, phase or decision logic.
engine=code.replace('\ninitPersistence();','\n/* Preview owns persistence. */ lsGet=()=>null;lsSet=()=>false;',1).replace('\nloadSocial();','\n/* Preview owns profile. */',1)
assert engine.rstrip().endswith('render();')
engine=engine.rstrip()[:-len('render();')]+'\n/* Host bridge renders the match. */\n'
(out/'original.js').write_text(engine)
(out/'original.css').write_text(style)
(out/'source.json').write_text(json.dumps({'commit':'755e071','upstream_sha256':hashlib.sha256(code.encode()).hexdigest(),'runtime_sha256':hashlib.sha256(engine.encode()).hexdigest()},indent=2))
from PIL import Image
codes=re.search(r'const ATLAS_CODES="([^"]+)"',code)[1].split(',')
for token in ['recruit','sand','sprite','bird','mech','reflection','gold']:
 key='token-'+token
 if key not in codes: continue
 idx=codes.index(key);sheet=idx//12;cell=idx%12
 data=subprocess.check_output(['git','-C',str(src),'show',f'755e071:assets-src/atlas-{sheet:02d}.webp.b64'])
 im=Image.open(io.BytesIO(base64.b64decode(data)))
 x=cell%4*560;y=cell//4*782
 card=im.crop((x,y,x+560,y+782)).convert('RGB')
 card.thumbnail((340,475),Image.Resampling.LANCZOS)
 card.save('dist/art/'+key+'.webp','WEBP',quality=82)
# Reapply the documented preview fix after rebuilding from the original commit.
subprocess.run([sys.executable,'scripts/patch-showdown.py'],check=True)
subprocess.run([sys.executable,"scripts/patch-battlefield-control.py"],check=True)
subprocess.run([sys.executable,"scripts/patch-rule-regressions.py"],check=True)
subprocess.run([sys.executable,"scripts/patch-location-targeting.py"],check=True)
