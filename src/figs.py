import re
old=open('base.html').read()
def sec(i):
    a=old.index(f'<section id="{i}"'); return old[a:old.index('</section>',a)+10]
def svg(i): s=sec(i); return s[s.index('<svg'):s.index('</svg>')+6]
def tab(i): s=sec(i); return '<div class="scroll">'+s[s.index('<table>'):s.index('</table>')+8]+'</div>'
F={}
F['webb']='''<svg viewBox="0 0 420 170" role="img" aria-label="Light wave being stretched"><path id="wv" fill="none" stroke-width="4"/><text x="0" y="164" id="wl"></text></svg>
<label class="sl" for="zz">How much space has stretched: <b id="zo"></b><input type="range" id="zz" min="1" max="15" step="0.5" value="1"></label><p id="zt" aria-live="polite"></p>'''
F['launch']='''<svg viewBox="0 0 420 270" role="img" aria-label="Mirror width compared with the space inside the rocket, to scale"><path d="M119 240V90Q124 30 210 10Q296 30 301 90V240Z" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/><path d="M80 150H340" stroke="var(--red)" stroke-width="10"/><path d="M119 215H301" stroke="var(--ink)" stroke-width="3"/><text x="210" y="138" text-anchor="middle">Open mirror: 6.5 m</text><text x="210" y="206" text-anchor="middle">Usable space: about 4.6 m</text></svg><p class="cap">Drawn to scale across. The mirror is too wide, so its two sides fold back.</p>'''
F['challenges']=tab('challenges'); F['orbit']=svg('orbit').replace('<text x="384" y="124">L2</text>','<text x="362" y="120" text-anchor="end">L2</text>')
F['shield']='<svg id="sh" viewBox="0 0 420 250" aria-label="Five sunshield layers"></svg><div id="lbtn" class="chips"></div><p id="linfo" aria-live="polite"></p>'
F['materials']=tab('materials')
F['heat']='''<svg viewBox="0 0 420 190" role="img" aria-label="Heat moving between two plates"><rect x="20" y="20" width="26" height="150" fill="var(--hot)"/><rect x="374" y="20" width="26" height="150" fill="#3b73c4"/><text x="33" y="186" text-anchor="middle">Hot</text><text x="387" y="186" text-anchor="middle">Cold</text><g id="hg"></g></svg><div class="chips" id="hb"></div><p id="ht" aria-live="polite"></p>'''
F['deploy']='<div id="steps"></div><div id="dbox" aria-live="polite"></div>'
F['meteoroids']='''<svg viewBox="0 0 420 220" role="img" aria-label="A tear in the sunshield"><rect x="10" y="10" width="400" height="200" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/><g id="seam" stroke="var(--mute)" stroke-width="3"><path d="M110 10V210M210 10V210M310 10V210M10 76H410M10 143H410"/></g><path id="rip" fill="none" stroke="var(--hot)" stroke-width="6" stroke-linejoin="round" pathLength="100"/></svg><div class="chips"><button class="round" id="hitA">Hit a shield with seams</button><button class="round" id="hitB">Hit a shield without seams</button></div><p id="hitT" aria-live="polite">Choose a shield to see what one small particle does.</p>'''
F['cooling']=svg('cooling')
F['mirror']='''<svg viewBox="0 0 420 258" role="img" aria-label="Webb's mirror and Hubble's mirror, to scale"><g id="cmp" fill="#d8a530" stroke="var(--ink)"></g><circle cx="345" cy="120" r="41" fill="var(--tint)" stroke="var(--ink)" stroke-width="2"/><circle cx="345" cy="120" r="5" fill="var(--ink)"/><text x="130" y="252" text-anchor="middle">Webb, 6.5 m</text><text x="345" y="252" text-anchor="middle">Hubble, 2.4 m</text></svg>'''+tab('mirror')
F['calibration']='''<svg id="mir" viewBox="-190 -190 380 380" role="img" aria-label="18 mirror segments"></svg><div class="mc"><button class="round" id="align">Knock segments out of line</button><span id="mstat" aria-live="polite">Aligned: one mirror</span></div>'''
F['stability']='''<svg viewBox="0 0 420 230" role="img" aria-label="A star on the detector"><rect x="95" y="5" width="230" height="220" fill="#10131c"/><path d="M210 5V225M95 115H325" stroke="#3a4257"/><g id="trail" fill="#f3c65b"></g><circle id="star" cx="210" cy="115" r="8" fill="#fff"/></svg><div class="chips"><button class="round" id="stb">Turn steering off</button></div><p id="stt" aria-live="polite"></p>'''
s=sec('propulsion'); F['propulsion']=s[s.index('<div class="stats">'):s.index('<div class="scroll">')]+tab('propulsion')
F['future']='<div class="go3"><a href="#q1">What would carry the hydrazine</a><a href="#q2">How the tanker gets there</a><a href="#q3">How it connects to Webb</a><a href="#need">How much fuel, and when</a></div>'
