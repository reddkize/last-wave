cd /home/claude/hg; . bv/bin/activate; G=/home/claude/last-wave
{ echo "// Sky Shred's new body (a test, off unless asked for). The body shape is built from the MakeHuman base mesh (CC0). Running, jumping and standing come from motion capture:"; echo "// the data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."; sed 's/^window.HERO=/const HERO=/' hero.js; cat wire.js; } > $G/newsky.js
python - <<'P'
import json
from PIL import Image
J=json.load(open('out/skyl.json'));C=json.load(open('out/clips.json'))
# only the recordings that are used, trimmed
C={k:C[k] for k in('run','run9','idle','jump')};J['clips']=C;J.pop('parts',None)
for k in C.values():k['q']=[round(x,4) for r in k['q'] for x in (r if isinstance(r,list) else [r])]
G='/home/claude/last-wave/';json.dump(J,open(G+'newsky.json','w'),separators=(',',':'))
import shutil
for i in range(3):shutil.copy(f'out/sky{i}.bin',G+f'newsky{i}.bin')
c=Image.open('out/col4.webp').convert('RGB').resize((2048,2048),3);c.save(G+'newsky-color.webp',quality=88,method=6);n=Image.open('out/nor4.webp').convert('RGB').resize((1024,1024),3);n.save(G+'newsky-bump.webp',quality=82,method=6)
P
ls -la $G/newsky*
