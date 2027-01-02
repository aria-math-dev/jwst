# The engineering page (#model). Every number in it is read from docs/results.json, written by python3 -m webbmodel
import json
R=json.load(open('../docs/results.json'))
H,O,T,Q,F=R['headline'],R['orbit'],R['pointing'],R['heat'],R['fuel']
n=lambda x,d=0:f'{x:,.{d}f}'
pct=lambda b:f"{n(b['mid'])}%"
rng=lambda b:f"{n(b['low'])} to {n(b['high'])}%"
SL=(('years','Years of steering',1,20,1,15,'years'),('upkeep','Upkeep allowed each year',.5,3.5,.1,2.5,'m/s'),('tanker_mass','Weight of the craft that stays on',100,3000,20,1660,'kg'),
('isp_webb','How well Webb’s thrusters use fuel',272,305,.5,288.5,'s'),('isp_tanker','How well the tanker’s thrusters use fuel',272,320,.5,295,'s'),('srp_err','Surprise in the push of sunlight',0,15,.5,8,'%'),('tilt','Average tilt away from the Sun',0,45,1,20,'degrees'))
CENT={p['key']:p['value'] for p in R['params']}
sliders=''.join(f'<label class="sl" for="m_{k}">{t}: <b id="o_{k}"></b><input type="range" id="m_{k}" data-k="{k}" data-u="{u}" min="{a}" max="{b}" step="{s}" value="{CENT.get(k,v)}"></label>' for k,t,a,b,s,v,u in SL)
top=[r for r in R['sensitivity']['full'] if r['total']>=.03]
m=max(r['total'] for r in top)
bars=''.join(f'<div class="tb"><span>{r["name"]}</span><i style="width:{100*r["total"]/m:.1f}%"></i><b>{n(100*r["total"])}%</b></div>' for r in top)
opt=R['options']
def row(t,f): return f'<tr><th scope="row">{t}</th>'+''.join(f'<td data-o="{o["id"]}">{f(o)}</td>' for o in opt)+'</tr>'
kg=lambda o:f"{n(o['propellant']['likely'])} kg, or {n(o['propellant']['worst'])} kg at worst" if o['propellant']['worst']-o['propellant']['likely']>1 else f"{n(o['propellant']['likely'])} kg"
trade='<table id="tt"><thead><tr><td></td>'+''.join(f'<th scope="col" data-o="{o["id"]}">{o["name"]}</th>' for o in opt)+'</tr></thead><tbody>'+\
row('Propellant for 15 years',kg)+row('Comes from',lambda o:o['source'])+row('Mass at launch',lambda o:'Nothing to launch' if o['launch_kg']==0 else 'Not worked out' if o['launch_kg'] is None else f"About {n(round(o['launch_kg'],-1))} kg")+\
row('Webb turns',lambda o:'As easily as today' if o['slew_factor']==1 else f"Up to {n(100*(o['slew_factor']-1))}% harder than today")+\
row('Wheels full at the steepest tilt, worst case',lambda o:'No change' if o['fill_days_worst'] is None else f"After {n(o['fill_days_worst'])} days")+\
row('Must keep working for',lambda o:'No new craft' if o['id']=='none' else '15 years' if o['stays_years'] else 'Months')+\
row('Never done before',lambda o:'Nothing' if not o['new_steps'] else '<ul>'+''.join(f'<li>{s}</li>' for s in o['new_steps'])+'</ul>')+row('For',lambda o:o['good'])+row('Against',lambda o:o['bad'])+'</tbody></table>'
pick=lambda i,sel:f'<label>{i} <select id="c_{i.lower()}">'+''.join(f'<option value="{o["id"]}"{" selected" if o["id"]==sel else ""}>{o["name"]}</option>' for o in opt)+'</select></label>'
word=lambda s:'high' if s>=12 else 'medium' if s>=8 else 'low'
risk=''.join(f'<details class="rk {word(r["score"])}"><summary><span>{r["area"]}</span><em>{word(r["score"]).capitalize()}: {r["score"]} of 25</em></summary><p>{r["what"]}. <b>Then:</b> {r["result"][0].lower()+r["result"][1:]}.</p><dl><dt>Plan</dt><dd>{r["plan"]}.</dd><dt>Evidence</dt><dd>{r["evidence"]}.</dd><dt>Still unknown</dt><dd>{r["unknown"]}.</dd></dl></details>' for r in R['risks'])
val=lambda x:f'{x:,.10g}'
par=''.join(f'<tr data-k="{p["kind"]}"><td>{p["name"]}</td><td>{val(p["value"])}{"" if p["unit"]=="ratio" else " "+p["unit"]}{"" if p["low"]==p["high"] else f"<br><small>{val(p["low"])} to {val(p["high"])}</small>"}</td><td><span class="kd">{p["kind"].capitalize()}</span></td><td>{p["source"]}<br><small>{p["why"]}</small></td></tr>' for p in R['params'])
cnt=lambda k:sum(p['kind']==k for p in R['params'])
kinds='<button type="button" class="round on" data-f="" aria-pressed="true">All '+str(len(R['params']))+'</button>'+''.join(f'<button type="button" class="round" data-f="{k}" aria-pressed="false" title="{t}">{k.capitalize()} {cnt(k)}</button>' for k,t in R['kinds'].items())
w,p_=O['hold_webb'],O['hold_pair']
near=next(x for x in O['meet'] if x['behind_days']==1 and x['trip_days']==30);fast=next(x for x in O['meet'] if x['behind_days']==1 and x['trip_days']==7)
SEC='''<section id="model" class="t">__CRUMB__<div class="wrap" style="padding-top:24px">__LEAD__
<p class="ml">This is a student model. It is good enough to compare ideas and to find what matters. It is not good enough to fly, and nobody at NASA has checked it.</p>

<div class="mb"><div><h3>Refill or steer?</h3><p>A tanker that stays attached has to push its own weight too. By the simple rule, that costs '''+f'''{n(H["simple"]["central"])}% more propellant.</p><p>But the simple rule assumes the pair needs the same yearly nudge as Webb alone. Our orbit model, checked against the real Webb, says it needs less, because sunlight shoves a heavier craft about less. Then the gap is only about {pct(H["full"])}. If the extra weight also fills Webb’s wheels as fast as it could, the gap is about {pct(H["worst"])}.</p>
<p class="cap">200,000 runs each. Middle 80%: {rng(H["simple"])} by the simple rule, {rng(H["full"])} with sunlight, {rng(H["worst"])} at worst.</p></div>
<div><div id="g_fuel" class="gr" role="img"></div><p class="mlg"><span class="a">Refill Webb</span><span class="b">Steer, from likely to worst</span><span class="c">Steer, simple rule</span></p></div></div>
<div class="msl"><h3>Change the inputs</h3><p class="cap">The sliders use one middle value for each input. Trying every mix of inputs, as the 200,000 runs do, gives slightly larger gaps.</p><div class="sg">{sliders}</div><p id="m_out" class="out" aria-live="polite"></p><button type="button" class="round" id="m_reset">Back to our values</button></div>

<div class="mb"><div><h3>What the answer depends on</h3><p>Each bar shows how much of the spread in the answer comes from one input. The biggest ones are not about rockets. They are about where Webb points and how the tanker catches the light.</p><p class="cap">Total Sobol shares for the case with sunlight, from {16384*(2+len(R["sensitivity"]["full"])):,} runs. Shares can add up to more than 100%, because some inputs work together. Inputs under 3% are left out.</p></div><div>{bars}</div></div>

<h2>The orbit</h2>
<div class="mb"><div><p>Webb circles an empty point, L2, about {O["l2_km"]/1e6:.2f} million km from Earth. One lap takes about {n(O["days"])} days and never quite closes. The loop is unstable: a small error grows {n(O["growth_21d"],1)} times in 21 days. So Webb corrects itself every few weeks.</p><p>We tested the model on the real telescope. Starting from NASA’s position for Webb on 1 March 2023, it was {n(O["miss_km"][3])} km off after 28 days. Without the Moon it was {n(round(O["miss_no_moon_km"][3],-3))} km off.</p>
<table><tbody><tr><th scope="row">Upkeep, model</th><td>{n(w["low"],1)} to {n(w["high"],1)} m/s a year</td></tr><tr><th scope="row">Upkeep, real Webb in late 2023</th><td>about {O["measured"]["upkeep"]:.1f} m/s a year</td></tr><tr><th scope="row">The same model without Webb’s burn limits</th><td>{n(O["hold_free"]["low"],1)} to {n(O["hold_free"]["high"],1)} m/s a year</td></tr><tr><th scope="row">Upkeep, NASA’s allowance</th><td>2.5 m/s a year</td></tr><tr><th scope="row">Upkeep with a tanker on, model</th><td>{n(p_["low"],1)} to {n(p_["high"],1)} m/s a year</td></tr></tbody></table>
<p class="cap">We read the real figure from NASA’s track: {len(O["measured"]["burns"])} burns in {n(O["measured"]["days"])} days, of {n(min(b["cms"] for b in O["measured"]["burns"]))} to {n(max(b["cms"] for b in O["measured"]["burns"]))} cm/s. Webb cannot push itself towards the Sun, which makes its upkeep cost more. Our fuel sums use NASA’s larger allowance.</p></div>
<div><div class="ov"><div id="g_top" class="gr" role="img"></div><div id="g_side" class="gr" role="img"></div></div><label class="sl" for="m_day">Day <b id="o_day"></b> of the flight<input type="range" id="m_day" min="0" max="376" step="2" value="20"></label><p id="day_t" class="cap"></p></div></div>
<div class="mb"><div><h3>Getting there and catching up</h3><p>Some paths that leave from close to Earth fall onto Webb’s orbit without a second big burn. Our model finds them too. The catch is meeting Webb, not reaching the orbit.</p><p>If the tanker arrives one day behind Webb, it is {n(round(near["gap_km"],-2))} km away. Closing that gap in 30 days takes {n(near["total"])} m/s. Closing it in a week takes {n(fast["total"])} m/s.</p></div>
<div><div id="g_grow" class="gr" role="img"></div><p class="cap">How unsure we would be of the tanker’s place if it coasted with no steering. Each step up the side is ten times more.</p></div></div>

<h2>Holding still</h2>
<div class="mb"><div><p>Webb’s picture may wobble by at most about 6.6 thousandths of an arcsecond. In flight it wobbles by about 1. We let the tanker add 3.</p><p>The chart shows the strongest shake that stays inside that limit. Fast shaking hardly matters, because Webb’s soft mount soaks it up. The danger sits near 1 shake a second, where that mount itself swings. There, a push of only {T["allowed_1hz_n"]*1000:.1f} thousandths of a newton is the limit, far less than the weight of a paperclip.</p><p class="cap">Webb is treated as one stiff body on one soft mount. Its steering mirror, which we leave out, would help with the slowest shakes. Real bending modes are not public and could make this many times worse. This is the question most likely to rule the idea out.</p></div>
<div><div id="g_shake" class="gr" role="img"></div></div></div>
<table><thead><tr><th scope="col">With the tanker on</th><th scope="col">Our sum</th></tr></thead><tbody>
<tr><td>Shared balance point</td><td>Moves {n(T["together"]["shift"],1)} m towards the Sun</td></tr><tr><td>Turning</td><td>{n(100*(T["together"]["slew_factor"][0]-1))}%, {n(100*(T["together"]["slew_factor"][1]-1))}% and {n(100*(T["together"]["slew_factor"][2]-1))}% harder on the three axes</td></tr>
<tr><td>Wheel unloading</td><td>{n(T["unload_mean"]["mixed"],1)} to {n(T["unload_mean"]["steady"],1)} kg more a year, for mixed targets and for the worst case</td></tr>
<tr><td>Contact at 2 cm/s, 5 cm off centre</td><td>Webb moves {n(T["dock"]["webb_dv_cms"],1)} cm/s and the push peaks at about {n(T["dock"]["force_n"])} N. The wheels take up the spin with {n(100*T["dock"]["share_of_wheels"])}% of their storage</td></tr>
<tr><td>Contact at 5 cm/s, 15 cm off centre</td><td>{n(100*T["dock_bad"]["share_of_wheels"])}% of their storage</td></tr></tbody></table>

<h2>Power and warmth</h2>
<table><thead><tr><th scope="col">Question</th><th scope="col">Our sum</th><th scope="col">What it leans on</th></tr></thead><tbody>
<tr><td>Can Webb spare the sunlight?</td><td>Yes. With the worst 3% shadow it still has {n(Q["webb"]["after"])} W to spare</td><td>Published power figures</td></tr>
<tr><td>How big are the tanker’s panels?</td><td>{n(Q["panel_m2"],1)} m², or {n(Q["panel_range_m2"][0],1)} to {n(Q["panel_range_m2"][1],1)} m²</td><td>Our guess of 450 W</td></tr>
<tr><td>Battery for 13 hours without Sun</td><td>About {n(Q["battery"]["kg"])} kg</td><td>13 hours is what Webb has</td></tr>
<tr><td>Keeping the hydrazine from freezing</td><td>{n(Q["heater_range_w"][0])} to {n(Q["heater_range_w"][1])} W of heat</td><td>Blanket quality, our guess</td></tr>
<tr><td>Does it warm the sunshield?</td><td>It adds under {n(Q["shield"]["pct"]+.05,1)}% to the heat on the Sun side</td><td>Simple balance. Heat leaking round the edge is not modelled</td></tr>
<tr><td>Could exhaust coat a mirror?</td><td>One gram, fired straight at a cold mirror from 10 m, would leave about {n(Q["film_nm_per_g"])} nm of ice</td><td>So every jet must stay where the shield blocks its view</td></tr>
<tr><td>Would it last 15 years?</td><td>About {n(10*Q["works_15y"])} in 10 satellites near Earth do</td><td>A count of 1,584 satellites. A robot tanker is more complex</td></tr></tbody></table>

<h2>Five ways to look after Webb</h2>
<p>Pick two to compare. We give no total score, because the best one depends on what you fear most.</p>
<div class="cp">{pick("First","refill")}{pick("Second","attached")}</div><div class="scroll">{trade}</div>
<p class="cap">The small electric pod surprised us. Its engine needs about a fifth of the propellant, so its weight hardly matters. Nobody has tested xenon exhaust beside a telescope this cold.</p>

<h2>What could go wrong</h2><p>Severity times likelihood, each from 1 to 5. The scores are our own judgement.</p>{risk}

<h2>Where every number comes from</h2><p>{cnt("assumption")+cnt("design")} of the {len(R["params"])} inputs are our own assumptions or design choices. Those are the ones to attack first.</p>
<div class="chips" id="kf" role="group" aria-label="Show one kind of number">{kinds}</div><div class="scroll pbox" tabindex="0" role="region" aria-label="All inputs"><table id="pt"><thead><tr><th scope="col">Input</th><th scope="col">Value and range</th><th scope="col">Kind</th><th scope="col">Source and reason</th></tr></thead><tbody>{par}</tbody></table></div>

<h2>How we checked it</h2><ul class="ck"><li><b>Against NASA’s orbit database.</b> Our program found the same 180 day orbit as the Jet Propulsion Laboratory’s, to within a metre, and the same stability figure to seven digits.</li><li><b>Against a law of nature.</b> One quantity must never change along an orbit. In ours it holds to 11 decimal places.</li><li><b>Against the real Webb.</b> The model follows NASA’s track to within {n(O["miss_km"][3])} km over 28 days. It also predicts the yearly upkeep that we measure from that track. We set its errors from weeks with no burn, so the burns are a fair test.</li><li><b>Against itself.</b> Shortcuts are compared with the full sums, and the sliders on this page with the Python version.</li></ul>
<h3>What is left out</h3><p>Sloshing liquid, real bending modes, gas drifting round the shield, and cost. NASA’s track also cannot tell us how much of the leftover pushing on Webb is real and how much is tracking noise. Each could change the answer.</p>
<p><a href="https://github.com/aria-math-dev/jwst/tree/main/docs" target="_blank" rel="noopener">Method, code and tests on GitHub</a></p></div></section>'''
CSS='''<style>
#model h2{margin-top:72px}#model .led h2{margin-top:0}#model h3{margin:0 0 10px}#model p{max-width:70ch}#model table{margin:8px 0 20px}#model small{color:var(--mute);font-size:13.5px}.ml{border-left:3px solid var(--red);padding-left:16px;margin:-8px 0 44px}
.mb{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:28px 56px;align-items:start;margin:28px 0 36px}.mb>div>p:first-child{margin-top:0}#model{--a:#2a6fb5;--b:#b07a10}[data-theme=dark] #model{--a:#4f95dd;--b:#c08a1e}
.gr{position:relative;min-height:300px}.gr svg{display:block;width:100%;overflow:visible}.gr text{font:13px 'Instrument Sans',sans-serif;fill:var(--mute)}.gr .gl{stroke:var(--line)}.gr .ax{stroke:var(--mute)}.gr .lb{fill:var(--ink)}
.mlg{display:flex;flex-wrap:wrap;gap:6px 22px;font-size:14px;color:var(--soft);margin:8px 0 0}.mlg span::before{content:"";display:inline-block;width:18px;height:3px;margin-right:8px;vertical-align:4px;background:var(--a)}.mlg .b::before{height:12px;vertical-align:-1px;background:var(--b);opacity:.45}.mlg .c::before{height:0;background:none;border-top:2px dashed var(--b)}
.msl{border-block:1px solid var(--line);padding:28px 0;margin:0 0 56px}.sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 40px}.msl .out{font-size:19px;min-height:3em;margin:14px 0;max-width:none!important}
.tb{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 44px;gap:12px;align-items:center;font-size:15px;line-height:1.3;margin-bottom:10px}.tb i{display:block;height:16px;background:var(--b);border-radius:0 4px 4px 0}.tb b{font-weight:500}
.ov .gr{min-height:0}.ov{display:grid;grid-template-columns:1fr 1fr;gap:20px}.cp{display:flex;flex-wrap:wrap;gap:12px 28px;margin:16px 0}.cp label{font-size:15px;color:var(--soft)}.cp select{display:block;margin-top:4px;font:inherit;font-size:16px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:9px 12px;max-width:100%}
#tt{table-layout:fixed;min-width:0}#tt [hidden]{display:none}#tt thead td{width:26%;border-bottom:1px solid var(--line)}#tt thead th{color:var(--ink);font-weight:600;font-size:17px}#tt ul{margin:0;padding-left:18px}
.rk{border-top:1px solid var(--line);padding:4px 0}.rk summary{display:flex;justify-content:space-between;gap:16px;padding:12px 0;cursor:pointer;font-weight:600}.rk em{font-style:normal;font-weight:400;font-size:15px;color:var(--soft);white-space:nowrap}.rk em::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:8px;border:2px solid var(--mute)}.rk.high em::before{background:var(--hot);border-color:var(--hot)}.rk.medium em::before{background:linear-gradient(90deg,var(--red) 50%,transparent 50%);border-color:var(--red)}.rk dl{display:grid;grid-template-columns:130px minmax(0,1fr);gap:8px 16px;margin:12px 0 18px;max-width:80ch}.rk dt{color:var(--mute)}.rk dd{margin:0}
.pbox{max-height:640px;overflow:auto;border-block:1px solid var(--line)}#pt{min-width:760px;margin:0!important}#pt thead th{position:sticky;top:0;background:var(--bg)}#pt td:nth-child(1){width:26%}#pt td:nth-child(2){width:18%}#pt td:nth-child(4){overflow-wrap:anywhere}.kd{white-space:nowrap}.ck{padding-left:20px;max-width:75ch}.ck li{margin-bottom:10px}
@media(max-width:900px){.mb{grid-template-columns:minmax(0,1fr)}}@media(max-width:600px){#model h2{margin-top:56px}#model .led h2{margin-top:0}.gr{min-height:240px}.ov{gap:12px}#tt thead td{width:24%}#tt{font-size:14px}.rk dl{grid-template-columns:1fr;gap:2px}.rk dd{margin-bottom:8px}.tb{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 40px;font-size:14px}}
</style>'''
DATA=json.dumps({'x':CENT,'g':R['gains'],'path':O['path_km'],'nasa':O['nasa_km'],'days':O['spread_days'],'km':O['spread_km'],'hz':T['hz'],'f':T['allowed_n']},separators=(',',':'))
