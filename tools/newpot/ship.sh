cd /home/claude/hp; . bv/bin/activate
python - <<'P'
import json,shutil
from PIL import Image
G='/home/claude/last-wave/';J=json.load(open('out/skyl.json'));J.pop('parts',None);J.pop('clips',None);json.dump(J,open(G+'newpot.json','w'),separators=(',',':'))
for i in range(3):shutil.copy(f'out/sky{i}.bin',G+f'newpot{i}.bin')
Image.open('out/col4.webp').convert('RGB').resize((2048,2048),3).save(G+'newpot-color.webp',quality=88,method=6);Image.open('out/nor4.webp').convert('RGB').resize((1024,1024),3).save(G+'newpot-bump.webp',quality=82,method=6)
P
