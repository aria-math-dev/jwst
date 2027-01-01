import re,subprocess,json
from pdata import *
ax=json.load(open('papers/ax.json'));cr=json.load(open('papers/cr.json'))
for l in L+[(g['ch'],g['key']) for g in Gd]:
    k=l[1]
    if isinstance(k,str) and k not in ax and k not in cr: print('NO RECORD',k)
used=set()
def strs(o):
    if isinstance(o,str): yield o
    elif isinstance(o,dict):
        for v in o.values(): yield from strs(v)
    elif isinstance(o,(list,tuple)):
        for v in o: yield from strs(v)
for g in Gd:
    for t in [m for s in strs(g) for m in re.findall(r'\[\[([^\[\]]+)\]\]',s)]+g['know']:
        used.add(t)
        if t not in GL: print('NO TERM',t)
    r=subprocess.run(['python3','-c',g['code']],capture_output=True,text=True);print('---',g['s'],'\n'+r.stdout+r.stderr)
print('unused',set(GL)-used)
