# Brings all 15 lessons to one template: 4 key numbers, 5 ideas, 4-row table, then-and-now, 4 deeper notes, 3 words.
# Facts from the 2021 Real Engineering film were checked first; where it was wrong or out of date, "then and now" says so.
from deep import tb
V='https://www.youtube.com/watch?v=aICaAEXDJQQ&t={}s'
ND='https://jwst-docs.stsci.edu/';AX='https://arxiv.org/pdf/'
NUM={'meteoroids':('75°','width of the cone of sky Webb tries to avoid'),'stability':('39%','of the sky in reach on any one day'),'future':('5','repair visits astronauts made to Hubble')}
IDEA={
'launch':('A gentle ride','A sudden drop in air pressure could have hurt the folded sunshield. So the nose cone got better vents, which let the air out slowly. After the cone fell away, the rocket kept rolling so the Sun could not overheat one side of Webb.'),
'challenges':('Hold still','Some pictures take hours. Even a tiny shake smears them, so Webb has as few moving parts as possible, and the ones it has are carefully balanced.'),
'orbit':('Staying in touch','Seen from L2, Earth is always on the same side. So one antenna can keep pointing home. A radio signal takes about 5 seconds to cross the gap.'),
'materials':('A carbon frame','The frame that holds the mirror is made of carbon fibre set in plastic. It carries more than 2.4 tonnes, yet it was built to stay steady to about 32 nanometres, thousands of times less than the width of a hair.'),
'heat':('Where the heat goes','Everything on the cold side glows its heat away into deep space. Webb kept cooling until the heat glowing out matched the small amount leaking in. Then its temperature settled.'),
'meteoroids':('How a hit is noticed','Nobody sees the dust arrive. Every couple of days Webb looks at a star and measures the shape of its mirror. If one segment suddenly has a new bump, something hit it.'),
'cooling':('The last big drop','The first loop of helium brings MIRI to about 15 K. Then valves push the helium through a narrow opening. It expands on the other side and falls to about 6 K. It then cools a palm-sized copper block on the back of MIRI’s detectors.'),
'mirror':('The small mirror matters too','Light from the big mirror goes to a second mirror, 0.74 m wide, held out in front on three long arms. It bulges outward and sends the light back through a hole in the middle of the big mirror.'),
'calibration':('Seven stages, three months','First the team worked out which segment made which dot. Then they stacked the dots and matched the heights of the segments. Last, they checked the view of every instrument. They finished on 28 April 2022.'),
'stability':('Only part of the sky at once','Webb has to keep its back to the Sun, so it can only tip and turn so far. On any one day it can reach about 39% of the sky. As it goes round the Sun, the whole sky comes into reach within six months.'),
'propulsion':('Where the thrusters sit','The sixteen small thrusters sit in pairs at eight places around the spacecraft body. The four larger ones come in two pairs, so each has a spare. All of them are on the warm side, away from the mirror.'),
'future':('Why astronauts cannot go','Webb is about four times farther away than the Moon. No crewed spacecraft has ever been that far. Any helper would have to be a robot.'),
}
DEEP={
'launch':[('The last close look','The team expected Webb to open its solar panel out of sight. It opened so soon that the camera on the rocket filmed it. Nobody has seen Webb up close since.'),
('A project for three agencies','Europe supplied the rocket and helped build two of the four instruments. Canada supplied the guide sensor and one instrument. In return, their astronomers share the observing time.')],
'challenges':[('Ten inventions first','When the plan was made, ten of the technologies it needed were not ready. They included the folding mirror, the shield film, the 7 K cooler and the 250,000 tiny doors. Each had to be proved before building could start.')],
'shield':[('Four would probably have done','Engineers say four layers could have kept Webb cold enough. The fifth is a safety margin, for small mistakes and for holes made by space dust.'),
('Folded like a paper fan','For launch, people folded each layer by hand in a zigzag. Then the stacked layers were folded up against the two sides of the telescope.'),
('Every layer has its own shape','Layer 1, facing the Sun, is the largest and almost flat. Layer 5, under the mirror, is the smallest and the most curved. The differences guide the heat outward.')],
'materials':[('Made for extremes','Kapton was invented in the 1960s. It stays stable from minus 269 °C to plus 400 °C. Webb’s shield needs only part of that range, so there is room to spare.')],
'heat':[('Hot things glow far more','Heat glow rises very fast with temperature. A surface at 85 °C gives off more than 6,000 times as much heat as the same surface at minus 233 °C. That is why the hot side matters so much.'),
('Warmed on purpose','Traces of water from Earth’s air travel with every spacecraft. If the instruments had cooled first, that water would have frozen onto them. So heaters kept them warm for weeks, until the water had drifted away.')],
'deploy':[('The switch that stayed silent','On 31 December 2021, switches should have shown that a cover had rolled up. They did not. The team checked temperatures and tiny movements of the spacecraft instead. Both said the cover had moved, so they carried on.'),
('Two pauses','On 1 January the team rested. On 2 January they adjusted the power system and turned Webb a little, because the motors that tighten the shield were warmer than they liked.'),
('No cameras on board','Webb cannot film itself. Engineers said switches, motor readings and temperatures tell them more than a camera would. A camera would also need light, power and wires on the cold side.')],
'meteoroids':[('Head-on hits are worse','Run through rain and more drops hit your front. Dust that meets Webb head-on can arrive twice as fast, and that means four times the energy. So Webb avoids a cone of sky 75 degrees wide in the direction it travels.'),
('Would a hole ruin the shield?','No. The five layers do not touch, so light that gets through one hole still meets the next layer. The fifth layer was added partly for this.'),
('Expected, but not this big','Engineers knew small hits would add up over the years. The hit in May 2022 did more damage than their computer models predicted for one particle. That is why the rules for pointing changed.')],
'cooling':[('The pinch point','Near 15 K the cooler is at its weakest, and it has to switch from one way of cooling to another. The team practised the valve steps many times. In April 2022 Webb passed this point and reached 6.4 K.')],
'stability':[('Steadier than Hubble','Webb’s picture wobbles by about 1 milliarcsecond. That is the width of a coin seen from 5,000 km away. Hubble’s usual wobble is two to three times larger.')],
'propulsion':[('Filled by people in sealed suits','Both liquids are very poisonous. Filling the tanks took about ten days and ended on 3 December 2021. Only a few specialists stayed in the hall, in suits with their own air.'),
('What comes out of the engines','The large thrusters make mostly nitrogen and steam. The small ones make nitrogen, hydrogen and ammonia. None of it may reach the cold mirror, where it could freeze.')],
'future':[('Hubble showed that it works','Astronauts visited Hubble five times. They fixed its blurred view and fitted better cameras. Because of them, it has worked for more than 35 years.'),
('A rescue that failed','In July 2026 a robot called LINK was launched to lift NASA’s Swift telescope to a safer orbit. Two of its three wheels failed, so it never took hold. Swift fell back to Earth on 4 November 2026. Servicing is still hard, even close to home. <a href="https://earthsky.org/space/swift-spacecraft-boost-plunging-back-to-earth/">Read the story</a>'),
('Ready for robots from the start','NASA’s next large telescope is the Habitable Worlds Observatory. It will look for signs of life on planets like Earth. It is also meant for L2, and NASA wants it built so that robots can service it. It is planned for the 2040s.')],
}
T={
'launch':('the first half hour',['Time','What happened'],[['Lift-off','25 December 2021, in the morning in French Guiana'],['2 min 14 s','The two side boosters drop away'],['3 min 19 s','The nose cone opens and falls away'],['27 min','The rocket lets go of Webb']]),
'challenges':('Hubble and Webb',['','Hubble','Webb'],[['Distance from Earth','About 500 km','1.5 million km'],['Mirror','2.4 m, one piece','6.5 m, 18 pieces'],['Mostly sees','Visible and ultraviolet light','Infrared'],['Repairs','Five visits by astronauts','None possible today']]),
'orbit':('the five points',['Point','Where it is','Who uses it'],[['L1','Between Earth and the Sun','Spacecraft that watch the Sun'],['L2','Beyond Earth, away from the Sun','Webb, Euclid and Roman'],['L3','Behind the Sun','Nobody'],['L4 and L5','On Earth’s path, ahead of it and behind it','Jupiter’s own pair holds thousands of asteroids']]),
'shield':('the five layers',['Layer','Thickness','What is special'],[['1, facing the Sun','0.05 mm','Pink silicon coat. Could reach about 110 °C'],['2','0.025 mm','Also has the silicon coat'],['3 and 4','0.025 mm','Aluminium coat only'],['5, under the mirror','0.025 mm','The coldest. Can fall to about −237 °C']]),
'materials':('what is made of what',['Material','Where','Why'],[['Kapton film','All five shield layers','Tough, light and steady in size'],['Aluminium and silicon','Coats on the film','Aluminium reflects heat. Silicon gives it off'],['Beryllium and gold','The mirror','Beryllium holds the shape. Gold reflects infrared'],['Carbon fibre','The frame behind the mirror','Stiff, light and steady in the cold']]),
'heat':('stopping the heat',['Way','Works in space?','How Webb stops it'],[['Conduction','Yes, where parts touch','Gaps between layers, and thin supports'],['Convection','No, there is no air','Nothing needed'],['Radiation','Yes','Shiny layers set at an angle'],['Heat made on board','Yes','Warm machines stay on the Sun side']]),
'deploy':('the key dates',['Date','What opened'],[['25 December 2021','The solar panel, minutes after release'],['31 December 2021','Both side arms, which pulled out the shield'],['4 January 2022','All five layers tight'],['8 January 2022','The last mirror wing']]),
'meteoroids':('the May 2022 hit',['How far the mirror is from perfect','Average error'],[['Best before the hit','about 50 nanometres'],['Best after the hit','about 59 nanometres'],['The most that is allowed','150 nanometres'],['After about ten more hits like this one','Close to the limit']]),
'cooling':('steps toward zero',['Step','Kelvin','Celsius'],[['MIRI in the shade of the shield','about 90 K','−183 °C'],['First helium loop','about 15 K','−258 °C'],['After the narrow opening','6.4 K','−267 °C'],['Absolute zero, the coldest possible','0 K','−273 °C']]),
'mirror':('Webb and Hubble',['','Webb','Hubble'],[['Mirror width','6.5 m','2.4 m'],['Collecting area','about 25 m²','about 4.5 m²'],['Made of','Gold on beryllium','Aluminium on glass'],['Pieces','18','1']]),
'calibration':('from 18 dots to one star',['Stage','What the team did'],[['1','Found which segment made which dot'],['2 and 3','Sharpened each dot, then stacked all 18'],['4 and 5','Matched the heights of the segments, first roughly, then finely'],['6 and 7','Checked every camera and made the last corrections']]),
'stability':('who keeps Webb still',['Part','Its job','Uses fuel?'],[['Guide sensor','Watches one star','No'],['Steering mirror','Cancels tiny movements','No'],['Reaction wheels','Turn the whole telescope','No'],['Small thrusters','Slow the wheels when they spin too fast','Yes']]),
'propulsion':('tanks and thrusters',['Part','How much','Job'],[['Hydrazine tank','168 kg at launch','Feeds every thruster'],['Oxidiser tank','133 kg at launch','Feeds the large thrusters only'],['Large thrusters','4','Change or hold the orbit'],['Small thrusters','16, in 8 pairs','Slow the reaction wheels']]),
'future':('four telescopes',['Telescope','Where','Can it be serviced?'],[['Hubble','Close to Earth','Yes. Astronauts came five times'],['Webb','Around L2','No. It was not built for it'],['Roman','Around L2','A robot could refuel it'],['Habitable Worlds, 2040s','Planned for L2','Planned for robot visits from the start']]),
}
# seconds into the film, what it said, what we know now, link text, link
NOW={
'webb':(96,'Webb would give us our first detailed look at the early universe.','It has. The farthest galaxy confirmed so far, called MoM-z14, is one of its finds. We see it as it was only 280 million years after the Big Bang.','Space.com, December 2026','https://www.space.com/astronomy/the-top-10-astronomical-discoveries-of-2026'),
'launch':(123,'Launch was set for 24 December, from a spaceport on the equator.','Webb left a day later, on 25 December 2021. Kourou is close to the equator, but not on it. It is about 5 degrees north.','ESA on the launch','https://www.esa.int/Newsroom/Press_Releases/Webb_liftoff_on_Ariane_5_to_unlock_secrets_of_the_Universe'),
'challenges':(125,'The launch was a 10 billion dollar gamble.','It paid off. Testing in space ended on 10 July 2022. Two years later, Webb’s pictures were still about twice as sharp as the plan asked for.','NASA engineer’s talk, 2024','https://ntrs.nasa.gov/citations/20240003698'),
'orbit':(244,'Lagrange points are like parking spots, where a craft sits quite steadily.','That is only half true. At L2 a small drift keeps growing, so Webb has to correct it. In practice it burns fuel only about every six weeks.','Webb user guide','https://jwst-docs.stsci.edu/jwst-observatory-characteristics/jwst-orbit'),
'shield':(310,'The dark side had to reach about minus 233 °C, or 40 K.','It did. With only the shade to cool them, three of the four instruments settled between about 34 and 39 K.','NASA’s Webb blog, April 2022','https://science.nasa.gov/blogs/webb/2022/04/06/webbs-mid-infrared-instrument-cooldown-continues'),
'materials':(1077,'Beryllium has an atomic weight of 4.','That is its number in the list of elements. Its atomic weight is about 9. It is still one of the lightest metals, so the point holds.','Royal Society of Chemistry','https://periodic-table.rsc.org/element/4/Beryllium'),
'heat':(358,'Of about 200,000 watts arriving, less than 1 watt should get through.','NASA now speaks of milliwatts, which are thousandths of a watt. That is far below the target.','NASA’s Webb blog, February 2022','https://science.nasa.gov/blogs/webb/2022/02/10/webb-is-chilling-out'),
'deploy':(703,'Opening the shield would start on day 7 and take 3 days.','It started on 28 December, day 3, and ended on 4 January. That is eight days, with two short pauses. The film says over 300 parts could have failed. NASA’s count is 344.','NASA’s Webb blog, January 2022','https://blogs.nasa.gov/webb/2022/page/9'),
'meteoroids':(749,'The main worry was a tear running across the thin sunshield.','The surprise came from the mirror. In May 2022 one particle damaged segment C3 for good. The mirror as a whole is still much better than it has to be.','Webb commissioning report',AX+'2207.05632'),
'cooling':(827,'A cooler that cost 150 million dollars would bring MIRI below 7 K.','On 7 April 2022 it did. MIRI reached 6.4 K, just 6.4 degrees above the coldest temperature possible.','NASA JPL, April 2022','https://www.jpl.nasa.gov/news/webb-telescopes-coldest-instrument-reaches-operating-temperature/'),
'mirror':(1133,'Gold is a poor mirror for the lower frequencies of visible light.','It is the other way round. Gold is poor at the high frequencies, which are blue and violet. It reflects red, yellow and infrared well. That is why it looks golden.','NASA on Webb’s mirrors','https://science.nasa.gov/mission/webb/webbs-mirrors/'),
'calibration':(1437,'After launch, each mirror would adjust itself until all 18 lined up.','People on Earth planned every move. The work began in February 2022 and ended on 28 April. The pictures came out sharper than required.','NASA on the seven stages','https://science.nasa.gov/blogs/webb/2022/02/03/photons-incoming-webb-team-begins-aligning-the-telescope'),
'stability':(1540,'Webb would correct its aim every 64 milliseconds.','It does, and it works better than planned. The guide sensor is about four times as precise as it had to be.','Webb commissioning report',AX+'2207.05632'),
'propulsion':(1574,'Webb carries 191 litres of hydrazine, enough for 10 years.','ESA said 42 US gallons, which is 159 litres. The film seems to have used the larger British gallon. ESA later gave the amount as 168 kg. It should last more than 20 years.','ESA on fuelling Webb','https://www.esa.int/ESA_Multimedia/Images/2021/12/Webb_fuelled_for_launch'),
'future':(1674,'NASA was rumoured to be working on a way to refuel Webb.','No such mission exists. NASA cancelled its refuelling test, OSAM-1, in 2024. Roman, launched in 2026, is the first large telescope at L2 that a robot could refuel.','NASA on cancelling OSAM-1','https://www.nasa.gov/missions/update-on-status-of-nasas-osam-1-project'),
}
# extra or shorter wording so the lessons are about the same length; SWAP replaces the text, the rest is added at the end
MORE={
('propulsion','Two liquids'):' Hydrazine also keeps for years at room temperature, so it is ready whenever it is needed.',
('mirror','Why hexagons'):' Each piece is 1.32 m from one flat side to the other.',
('mirror','Why gold'):' A thin glassy layer on top protects it, because pure gold is soft.',
('mirror','Light, but not weak'):' The back of each piece was cut into thin ribs, like a honeycomb, which took away 92% of the metal. About 20 kg is left, like a packed suitcase.',
('mirror','Three shapes, eighteen pieces'):' The pieces at different distances from the centre need different curves, as in a bowl.',
('stability','Why Webb must keep a clean grip'):' Before launch, the team expected to empty the wheels several times a month. In practice it is needed about every six weeks.',
('stability','A camera just for guiding'):' Canada built it, in the same box as one of the science instruments.',
('shield','The heat budget'):' That is like taking the heat of 100 kettles and letting through less than a child’s night light.',
('shield','What is the brightest thing left?'):' It is a planet hundreds of millions of kilometres away, yet Webb is sensitive enough to notice.',
('heat','Conduction'):' Long, thin supports pass heat slowly, as a narrow straw passes water slowly.',
('heat','What about the hot engines?'):' The computers and the radio sit there too, for the same reason.',
('propulsion','What uses the fuel'):' Turning from one target to the next uses none, because the wheels do that.',
('challenges','Be big but light'):' Every kilogram saved on the mirror could be used somewhere else.',
('webb','A telescope is a time machine'):'Light from the Andromeda galaxy takes about 2.5 million years to reach us. So we see it as it was before modern humans existed.',
('webb','It also watches the neighbours'):'Webb also studies planets and moons close to home. One is Titan, Saturn’s largest moon, where it follows changes in the thick, hazy air.',
('webb','Reading the air of another planet'):'When a planet passes in front of its star, a little starlight shines through its air. Each gas removes its own colours. The missing colours show Webb which gases are there.',
}
SWAP={k for k in MORE if k[0]=='webb'}
def table(k):
    t,h,r=T[k]; assert len(r)==4,k
    return f'<h3 class="tbh">At a glance: {t}</h3>'+tb(h,r)
def now(k):
    s,a,b,n,u=NOW[k]
    return f'<div class="tn"><h3>Then and now</h3><div><p><b>A 2021 film said</b>{a} <a href="{V.format(s)}">{s//60}:{s%60:02d} in the film</a></p><p><b>What we know now</b>{b} <a href="{u}">{n}</a></p></div></div>'
def level(C,N,GD):
    out=[];seen=set()
    for c in C:
        c=list(c);k=c[0];les=list(c[10])
        if k in NUM: N[k].append(NUM[k])
        if k in IDEA: les.append(IDEA[k])
        if k=='webb': les.append(GD[k].pop(3))
        if k=='cooling': les[3]=(les[3][0],'The same helium goes round for years, so nothing runs out. Older telescopes carried a tank of liquid helium instead. When it had boiled away, their coldest cameras stopped.')
        if k=='deploy':
            les[2]=(les[2][0],'A hinge moves the same way every time. A thin film does not: push a string and you cannot say what shape it will take. And like a parachute, the shield would open only as well as its very last folding.');del les[3]
        if k=='challenges': c[7]='Five problems that fight each other';c[9]='The five demands behind every design choice on Webb.'
        GD[k]=list(GD[k])+DEEP.get(k,[])
        les=[(h,MORE.get((k,h),x) if (k,h) in SWAP else x+MORE.get((k,h),'')) for h,x in les]
        GD[k]=[(h,MORE[(k,h)] if (k,h) in SWAP else x+MORE.get((k,h),'')) for h,x in GD[k]]
        seen.update((k,h) for h,_ in les+GD[k])
        assert (len(N[k]),len(les),len(GD[k]))==(4,5,4),(k,len(N[k]),len(les),len(GD[k]))
        c[10]=les;out.append(tuple(c))
    assert set(MORE)<=seen,set(MORE)-seen
    return out
