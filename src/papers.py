import json,re,html,subprocess
from pdata import *
ax=json.load(open('papers/ax.json'));cr=json.load(open('papers/cr.json'))
E=html.escape
def meta(k):
    if isinstance(k,dict): return k
    if k in ax: m=dict(ax[k]);m['u']='https://arxiv.org/abs/'+k
    else:
        m=dict(cr[k]);m['u']='https://doi.org/'+k;m['v']=html.unescape(m['v'])
        if k=='10.1109/aero.2004.1367595': m['y']=2004
    fix=lambda n:' '.join(w.title() if w.isupper() and len(w)>2 else w for w in n.split())
    m['a']=[fix(a) for a in m['a']];m['t']=html.unescape(m['t'])
    if m['t'].isupper() or sum(c.isupper() for c in m['t'])>len(m['t'])*.6: m['t']=m['t'].capitalize().replace('(miri)','(MIRI)')
    m['t']=m['t'].replace('304l','304L').replace('MID INFRARED','Mid infrared')
    return m
def au(a,n=3): return ', '.join(a[:n])+(f' and {len(a)-n} others' if len(a)>n else '')
CN=dict(CH)
guides={g['s']:g for g in Gd}
def gcard(g):
    m=meta(g['key']);return f'''<article class="pc g" data-c="{g['ch']}" data-k="g"><div><p class="pm"><b>{m['y']}</b> {E(m['v'])}</p><h4><a href="#paper-{g['s']}">{E(m['t'])}</a></h4><p class="pa">{E(au(m['a']))}</p><p>{E(g['lead'])}</p></div><a class="go" href="#paper-{g['s']}">Read the guide</a></article>\n'''
def card(l):
    ch,k,lv,tp,cov,imp=l;m=meta(k)
    tag='Summary' if lv=='S' else 'Record only'
    first=tp.split()[0]
    return f'''<article class="pc" data-c="{ch}" data-k="{lv.lower()}"><div><p class="pm"><b>{m['y']}</b> {E(m['v'])} <span class="lv {lv}">{tag}</span></p><h4><a href="{E(m['u'])}" target="_blank" rel="noopener">{E(m['t'])}</a></h4><p class="pa">{E(au(m['a']))}</p><p><b>Covers:</b> {E(cov)}</p><p><b>On this site:</b> {E(imp)} <a href="#{first}">Open topic</a></p></div></article>\n'''
tot=len(L)+len(Gd);groups='';side=''
for i,(c,n) in enumerate(CH,1):
    G=[g for g in Gd if g['ch']==c];C=sorted([l for l in L if l[0]==c],key=lambda l:-meta(l[1])['y']);k=len(G)+len(C)
    side+=f'<button data-c="{c}"><i>{i:02d}</i><span>{n}</span><em>{k}</em></button>'
    groups+=f'<section class="pg" data-g="{c}"><h3>{n}</h3>'+''.join(map(gcard,G))+''.join(map(card,C))+'</section>\n'
art='''<svg class="iso" viewBox="0 0 640 250" role="img" aria-label="A stack of papers leading to Webb's mirror"><g fill="var(--card)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"><path d="M150 58L290 128L190 178L50 108Z"/><path d="M150 46L290 116L190 166L50 96Z"/><path d="M150 34L290 104L190 154L50 84Z"/></g><g stroke="var(--mute)" stroke-width="1.5"><path d="M140 58L216 96M122 67L198 105M104 76L150 99"/></g><path d="M158 49L196 68" stroke="var(--red)" stroke-width="4"/><ellipse cx="206" cy="112" rx="34" ry="14" fill="none" stroke="var(--red)" stroke-width="2"/><path d="M240 110C300 60 350 50 404 92" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 6"/><g fill="#e5bf62" stroke="#171820" stroke-width="1.6" stroke-linejoin="round" transform="translate(500 128) scale(1 .56)">'''
import math
for q in range(-2,3):
    for r in range(-2,3):
        d=max(abs(q),abs(r),abs(q+r))
        if d in(1,2):
            x=36*q;y=24*math.sqrt(3)*(r+q/2);art+='<path d="M'+'L'.join(f'{x+22.5*math.cos(t*math.pi/3):.1f} {y+22.5*math.sin(t*math.pi/3):.1f}' for t in range(6))+'Z"/>'
art+='</g></svg>'
css='''<style>
#papers .pl{display:grid;grid-template-columns:270px minmax(0,1fr);gap:48px;align-items:start}.ps{position:sticky;top:84px;max-height:calc(100vh - 100px);overflow-y:auto;display:grid;gap:2px}.ps button{display:grid;grid-template-columns:30px 1fr auto;gap:8px;text-align:left;border:0;border-left:3px solid transparent;background:none;padding:9px 10px;border-radius:8px;font-size:15px;line-height:1.35;color:var(--soft)}.ps i,.ps em{font-style:normal;color:var(--mute);font-size:14px}.ps button.on{background:color-mix(in srgb,var(--pink) 34%,transparent);border-left-color:var(--red);color:var(--ink);font-weight:600}.ps button:hover{color:var(--ink)}
.pq{display:flex;gap:10px;flex-wrap:wrap;border-block:1px solid var(--line);padding:16px 0;margin:22px 0}.pq input{flex:1 1 240px;min-width:0;font:inherit;font-size:16px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px}.pq button{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:10px 16px;font-size:15px}.pq button.on{background:var(--ink);color:var(--bg)}
.iso{max-width:600px;width:100%;margin:10px auto 0}.pg{padding:0;border:0;margin-top:40px}.pg>h3{font:400 30px/1.2 'Instrument Serif',serif;letter-spacing:0;margin-bottom:6px}.pc{border-top:1px solid var(--line);padding:20px 0}.pc p{font-size:16px;margin-bottom:5px}.pc h4{font-size:18px;line-height:1.35;letter-spacing:-.01em;margin:2px 0 4px;max-width:62ch}.pc h4 a{text-decoration:none}.pc h4 a:hover{text-decoration:underline}.pc .pa,.pc .pm{font-size:14px;color:var(--mute)}.pc .pm b{color:var(--red)}.lv{margin-left:8px;border-radius:5px;padding:1px 7px;background:var(--tint);color:var(--soft)}
.pc.g{background:var(--tint);border:0;border-radius:12px;padding:20px 22px;margin:10px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px;align-items:center}.go{background:var(--ink);color:var(--bg);border-radius:99px;padding:10px 18px;text-decoration:none;font-weight:600;font-size:15px;white-space:nowrap}#pnone{display:none}
@media(max-width:900px){#papers .pl{grid-template-columns:minmax(0,1fr);gap:18px}.ps{position:static;max-height:none;display:flex;overflow-x:auto;padding-bottom:8px}.ps button{flex:0 0 auto;display:flex;border:1px solid var(--line);white-space:nowrap}.pc.g{grid-template-columns:minmax(0,1fr)}.go{justify-self:start}}
.gh{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:center;padding:18px 0 34px;border-bottom:1px solid var(--line)}.gh h2{font-size:clamp(31px,4.2vw,50px);line-height:1.06}.gh .pa{font-size:16px;color:var(--mute);margin:16px 0}.gf{background-color:var(--card);background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:26px 26px;border:1px solid var(--line);padding:26px;text-align:center;--i:var(--ink);--a:var(--red)}.gf svg{--e:var(--ink);--m:var(--pink);width:190px;height:190px;margin:auto}.gf span{display:block;font:italic 22px/1.3 'Instrument Serif',serif;margin-top:12px}
.acts{display:flex;gap:10px;flex-wrap:wrap}.acts>*{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:10px 18px;font-size:15px;font-weight:500;text-decoration:none}.acts .pri{background:var(--ink);color:var(--bg)}.kn{margin-top:16px}.kn div{padding:8px 0;border-top:1px solid var(--line);font-size:16px;color:var(--soft)}.kn b{color:var(--ink)}
.gb{display:grid;grid-template-columns:210px minmax(0,1fr) 250px;gap:44px;align-items:start;padding-top:36px}.gn{position:sticky;top:84px;font-size:15px}.gn button{display:block;width:100%;text-align:left;border:0;background:none;padding:7px 0 7px 12px;border-left:2px solid var(--line);color:var(--mute);line-height:1.35}.gn button.on{border-color:var(--red);color:var(--ink);font-weight:600}.gp{height:3px;background:var(--line);margin:8px 0 14px}.gp i{display:block;height:3px;width:0;background:var(--red)}.gn small{color:var(--mute);font-size:14px}
.gs{padding:0 0 34px;scroll-margin-top:84px}.gs h3{font-size:26px;margin-bottom:4px}.gs .ref{font-size:14px;color:var(--mute);margin-bottom:14px}.short{background:color-mix(in srgb,var(--pink) 34%,transparent);border-radius:12px;padding:16px 20px;margin-bottom:16px}.short b{font-size:14px;font-weight:500;display:block;color:var(--soft)}.short p{margin:2px 0 0;color:var(--ink);font-size:18px}
.tm{border:0;background:none;padding:0;font:inherit;color:var(--ink);border-bottom:1.5px dotted var(--red)}.tm:hover,.tm.on{color:var(--red)}.tc{position:sticky;top:84px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:18px}.tc small{color:var(--mute);font-size:14px}.tc b{display:block;font-size:19px;line-height:1.3;margin:4px 0}.tc p{font-size:15px;margin:0}
.ex{border:1px solid var(--line);border-radius:12px;padding:20px;background:var(--card)}.ex ol{padding-left:22px;color:var(--soft)}.ex li{margin:6px 0}.cd{background:#171820;color:#f1efe8;border-radius:12px;padding:18px;overflow-x:auto;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;margin:12px 0}.gs details{margin-top:10px}.gs summary{cursor:pointer;font-weight:600}
@media(max-width:1000px){.gb{grid-template-columns:minmax(0,1fr);gap:22px}.gn{display:none}.tc{position:sticky;top:auto;bottom:10px;order:3;box-shadow:0 8px 24px -12px #0006;padding:12px 16px}.tc:not(.hit){display:none}.gh{grid-template-columns:minmax(0,1fr)}.gf svg{width:120px;height:120px}}
.rel{margin-top:38px}.rel li{margin:8px 0;color:var(--soft);font-size:16px}.rel ul{padding-left:20px}
</style>'''
crumb='<div class="wrap crumb"><a href="#top">All panels</a></div>'
lib=f'''{css}<section id="papers" class="t">{crumb}<div class="wrap"><h2 tabindex="-1">Research papers</h2><p class="it" style="margin-bottom:14px">What each paper covers, and what it explains on this site.</p>
<div class="pl"><div class="ps" id="ps" role="group" aria-label="Paper topics"><button class="on" data-c=""><i>00</i><span>All papers</span><em>{tot}</em></button>{side}</div>
<div><div class="stats" style="margin-top:0"><div><b>{len(CH)}</b><span>topics</span></div><div><b>{tot}</b><span>papers</span></div><div><b>{len(Gd)}</b><span>step-by-step guides</span></div></div>
<div class="pq"><input id="pin" type="search" placeholder="Search a paper, author or topic" aria-label="Search papers"><button id="pgo" aria-pressed="false">Guides only</button></div>{art}
<p style="font-size:15px;margin-top:20px">This is a selected reading list, not every paper about Webb. <b>Summary</b> means we worked from the abstract, the text or our own manuscript. <b>Record only</b> means we confirmed the paper exists and described it from its title, so read it before you cite it.</p>
<p id="pnone" role="status">No paper matches. Try a shorter word, or choose All papers.</p>{groups}</div></div></div></section>\n'''
def rich(s): return re.sub(r'\[\[([^\[\]]+)\]\]',lambda m:f'<button class="tm" data-t="{E(m[1])}">{m[1]}</button>',s)
GH='';order=[g['s'] for c,_ in CH for g in Gd if g['ch']==c]
for n,s in enumerate(order):
    g=guides[s];m=meta(g['key'])
    out=subprocess.run(['python3','-c',g['code']],capture_output=True,text=True);assert out.returncode==0
    names=[x[0] for x in g['secs']]+['Worked example','What it explains on this site','Code the core idea']
    body=''.join(f'<div class="gs"><h3>{a}</h3><p class="ref">{r}</p><div class="short"><b>In short</b><p>{sh}</p></div>{"".join("<p>"+rich(p)+"</p>" for p in ps)}</div>' for a,r,sh,ps in g['secs'])
    body+=f'<div class="gs"><h3>Worked example</h3><div class="ex"><p style="color:var(--ink);font-weight:600">{g["ex"][0]}</p><ol>{"".join("<li>"+rich(x)+"</li>" for x in g["ex"][1])}</ol></div></div>'
    body+='<div class="gs"><h3>What it explains on this site</h3><div class="scroll"><table><tr><th>Part of the paper</th><th>What it covers</th><th>What it explains here</th></tr>'+''.join(f'<tr><td>{a}</td><td>{b}</td><td><a href="#{i}">{c}</a></td></tr>' for a,b,c,i in g['mp'])+'</table></div></div>'
    body+=f'<div class="gs"><h3>Code the core idea</h3><p>Plain Python, nothing to install.</p><pre class="cd">{E(g["code"])}</pre><button class="round cp">Copy the code</button><details><summary>Show the result</summary><pre class="cd">{E(out.stdout.rstrip())}</pre></details></div>'
    pn=''.join(f'<a href="#paper-{order[j]}"{" class=nxt" if j>n else ""}><span>{w}</span>{E(meta(guides[order[j]]["key"])["t"])}</a>' for j,w in((n-1,'Previous guide'),(n+1,'Next guide')) if 0<=j<len(order))
    GH+=f'''<section id="paper-{s}" class="t guide"><div class="wrap crumb"><a href="#papers">All papers</a></div><div class="wrap"><div class="gh"><div><p class="k"><b>{m['y']}</b> {E(m['v'])}, {CN[g['ch']]}</p><h2 tabindex="-1">{E(m['t'])}</h2><p class="pa">{E(au(m['a'],9 if len(m['a'])<10 else 4))}</p><p>{g['lead']}</p>
<div class="acts"><a class="pri" href="{E(m['u'])}" target="_blank" rel="noopener">Read the original</a><button class="kb" aria-expanded="false">Know these first ({len(g['know'])})</button><button class="mk" data-s="{s}" aria-pressed="false">Mark as read</button></div><div class="kn" hidden>{''.join(f'<div><b>{t.capitalize() if t[0].islower() else t}.</b> {GL[t]}</div>' for t in g['know'])}</div></div><div class="gf"><svg aria-hidden="true"><use href="#a-{g['ic']}"/></svg><span>{g['cap']}</span></div></div>
<div class="gb"><div class="gn"><small>{len(names)} sections</small><div class="gp"><i></i></div>{''.join(f'<button>{x}</button>' for x in names)}</div><div class="gc">{body}<p style="font-size:14px">How this guide was made: {g['src'][0].lower()+g['src'][1:]}. Check any number against the original before citing it.</p><nav class="pn" aria-label="Other guides">{pn}</nav></div><aside class="tc" aria-live="polite"><small>Key term</small><b>{g['know'][0].capitalize() if g['know'][0][0].islower() else g['know'][0]}</b><p>{GL[g['know'][0]]}</p></aside></div></div></section>\n'''
def rel(t):
    G=[guides[s] for s in order if t in guides[s]['top'].split()];C=[l for l in L if t in l[3].split()]
    C.sort(key=lambda l:(l[2]!='S',l[3].split()[0]!=t,-meta(l[1])['y']))
    li=''.join(f'<li><a href="#paper-{g["s"]}">{E(meta(g["key"])["t"])}</a> ({meta(g["key"])["y"]}). Step-by-step guide.</li>' for g in G[:3])+''.join(f'<li><a href="{E(meta(l[1])["u"])}" target="_blank" rel="noopener">{E(meta(l[1])["t"])}</a> ({meta(l[1])["y"]}). {E(l[4])}</li>' for l in C[:max(2,4-len(G))])
    return f'<div class="rel"><h3>Papers behind this topic</h3><ul>{li}</ul><p style="font-size:16px"><a href="#papers">See all {tot} papers</a></p></div>'
js='''
// research papers
const GL='''+json.dumps(GL,ensure_ascii=False)+''';
{let c='',g=false;const show=()=>{const q=$('pin').value.trim().toLowerCase();let n=0;document.querySelectorAll('.pg').forEach(s=>{let k=0;s.querySelectorAll('.pc').forEach(a=>{const ok=(!c||a.dataset.c===c)&&(!g||a.dataset.k==='g')&&(!q||(a.textContent+' '+s.firstElementChild.textContent).toLowerCase().includes(q));a.hidden=!ok;a.style.display=ok?'':'none';if(ok)k++});s.style.display=k?'':'none';n+=k});$('pnone').style.display=n?'none':'block';document.querySelector('.iso').style.display=c||g||q?'none':''};
$('ps').onclick=e=>{const b=e.target.closest('button');if(!b)return;c=b.dataset.c;[...$('ps').children].forEach(x=>x.classList.toggle('on',x===b));show()};$('pin').oninput=show;$('pgo').onclick=()=>{g=!g;$('pgo').classList.toggle('on',g);$('pgo').setAttribute('aria-pressed',g);show()};
addEventListener('keydown',e=>{if(e.key==='/'&&$('papers').classList.contains('show')&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$('pin').focus()}})}
document.querySelectorAll('.guide').forEach(s=>{const t=s.querySelector('.tc'),G=[...s.querySelectorAll('.gs')],B=[...s.querySelectorAll('.gn button')];
s.querySelectorAll('.tm').forEach(b=>b.onclick=()=>{const k=b.dataset.t;t.querySelector('b').textContent=k[0].toUpperCase()+k.slice(1);t.querySelector('p').textContent=GL[k];t.classList.add('hit');s.querySelectorAll('.tm').forEach(x=>x.classList.toggle('on',x===b))});
B.forEach((b,i)=>b.onclick=()=>G[i].scrollIntoView());const kb=s.querySelector('.kb'),kn=s.querySelector('.kn');kb.onclick=()=>{kn.hidden=!kn.hidden;kb.setAttribute('aria-expanded',!kn.hidden)};
const cp=s.querySelector('.cp');cp.onclick=async()=>{try{await navigator.clipboard.writeText(s.querySelector('.cd').textContent);cp.textContent='Copied'}catch{cp.textContent='Select the code and copy it'}setTimeout(()=>cp.textContent='Copy the code',1800)};
const mk=s.querySelector('.mk'),K='webb-read-'+mk.dataset.s,paint=v=>{mk.textContent=v?'Read':'Mark as read';mk.setAttribute('aria-pressed',v)};let v=false;try{v=localStorage.getItem(K)==='1'}catch{}paint(v);mk.onclick=()=>{v=!v;paint(v);try{localStorage.setItem(K,v?'1':'0')}catch{}};
addEventListener('scroll',()=>{if(!s.classList.contains('show'))return;let a=0;G.forEach((x,i)=>{if(x.getBoundingClientRect().top<innerHeight*.35)a=i});B.forEach((b,i)=>b.classList.toggle('on',i===a));const c=s.querySelector('.gc').getBoundingClientRect();s.querySelector('.gp i').style.width=Math.max(0,Math.min(100,(innerHeight*.6-c.top)/c.height*100))+'%'},{passive:true})});
'''
