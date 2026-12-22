import base64, io, json, pathlib, sys
from PIL import Image
source=pathlib.Path(sys.argv[1])/'assets-src'
dest=pathlib.Path('dist/art')
data=json.load(open('/tmp/royal-catalog-art.json'))
sheets={}
for key,code in data['map'].items():
    target=dest/(key+'.webp')
    if target.exists(): continue
    if code not in data['codes']: print('art missing',key,code); continue
    index=data['codes'].index(code); sheet=index//12; cell=index%12
    if sheet not in sheets:
        sheets.clear()
        sheets[sheet]=Image.open(io.BytesIO(base64.b64decode((source/('atlas-%02d.webp.b64'%sheet)).read_bytes())))
    im=sheets[sheet]
    x=cell%4*560; y=cell//4*782; h=401 if code in data['landscape'] else 782
    card=im.crop((x,y,x+560,y+h)).convert('RGB')
    card.thumbnail((340,475),Image.Resampling.LANCZOS)
    card.save(target,'WEBP',quality=82,method=3)
print('Art files',len(list(dest.iterdir())))
