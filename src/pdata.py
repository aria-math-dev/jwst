CH=[("arch","Mission and architecture"),("nav","Orbit and navigation"),("heat","Sunshield and heat"),("cool","Cryocooler"),("mir","Mirror and coatings"),("wf","Alignment and pointing"),("imp","Impacts"),("hyd","Hydrazine and tank materials"),("ref","Refuelling and fluid transfer"),("dock","Capture, docking and robots"),("life","Fuel life and uncertainty")]
NT='https://ntrs.nasa.gov/citations/'
# chapter, key (DOI / arXiv / manual dict), level S|R, topics, what it covers, what it implements
def M(t,a,y,v,u): return dict(t=t,a=a,y=y,v=v,u=u)
L=[
("arch","2304.04869","S","webb launch","The whole mission from first idea to working telescope, by about 1,000 authors.","The overview behind chapters 1 and 2."),
("arch","10.2514/6.2004-5986","R","challenges","An early description of the observatory's design and expected performance.","How the plan looked 17 years before launch."),
("arch","10.1117/1.oe.51.1.011003","S","mirror challenges","Webb as a 6.6 m segmented telescope that cools itself to about 40 K in orbit at L2.","The short version of why it folds and why it is open to space."),
("arch",M("Lessons learned from operating NASA's James Webb Space Telescope",["A. Arvai","R. Jones","W. McKenzie","M. Davis","M. T. Menzel"],2025,"SpaceOps 2025, paper 237","https://publications.spaceops.org/2025/download.php?doc=237__ltt13nmd.pdf"),"S","propulsion orbit need","What the operators learned in flight: station-keeping used 67% of budgeted fuel, wheel unloading 4%.","The real fuel figures our lifetime model is compared with."),
("arch","10.2514/6.2016-5477","R","future","Ways to assemble and service large space telescopes at lower cost.","The idea of building a telescope that expects visitors."),
("arch","10.1109/aero53065.2022.9843415","R","future","How the Roman telescope is built and the problems its team solved.","The telescope at L2 that was designed to be refuelled."),
("nav",M("Flight dynamics planning and operations support for the JWST mission",["K. Richon","J. Petersen","A. Nicholson"],2022,"AAS 22-611",  "https://ai-solutions.com/wp-content/uploads/2022/09/AAS-22-611-JWST-Ops.pdf"),"S","orbit propulsion need","The velocity budget of 109.8 m/s, the 2.5 m/s a year upkeep budget and the first four orbit burns.","The main inputs to the fuel sliders on this site."),
("nav",M("Planning and execution of the three mid-course correction maneuvers for the James Webb Space Telescope",["J. Petersen","K. Richon","B. Stringer"],2022,"AAS 22-610",NT+"20220010207"),"S","launch orbit","The three burns that put Webb on course after launch.","Why so much fuel was left over."),
("nav",M("James Webb Space Telescope navigation optimization challenges",["J. B. Logan","A. K. Verma","S. M. Cavanaugh","A. I. Yu"],2024,"ISSFD 2024",NT+"20230018631"),"S","orbit q3","Sunlight pressure on the shield is the biggest disturbance, and burns toward the Sun are inefficient.","Why a tanker must touch Webb gently from the sunlit side."),
("nav",M("Orbit determination for the James Webb Space Telescope during launch and early orbit",["J. Small","and others"],2022,"AAS 22-607",NT+"20220010187"),"S","orbit","How Webb's position and speed were worked out in the first months.","The accuracy a tanker would need to find Webb."),
("nav",M("L2 station keeping maneuver strategy for the James Webb Space Telescope",["J. Petersen"],2019,"AAS/AIAA Astrodynamics Conference",NT+"20190028877"),"S","orbit","A method for choosing the smallest burn that keeps Webb near L2 for 10.5 years.","The station-keeping burns in chapter 4."),
("nav",M("James Webb Space Telescope orbit determination analysis",["S. Yoon","J. Rosales","K. Richon"],2014,"ISSFD 2014",NT+"20140008865"),"S","orbit q3","Shows that Webb's speed has to be known to better than 2 cm/s.","The 2 cm/s limit in the docking push calculator."),
("nav",M("Stationkeeping Monte Carlo simulation for the James Webb Space Telescope",["D. J. Dichmann","C. M. Alberding","W. H. Yu"],2014,"ISSFD 2014","https://www.issfd.org/ISSFD_2014/ISSFD24_Paper_S13-1_dichmann.pdf"),"S","orbit need","Thousands of simulated missions used to set the station-keeping fuel budget.","The pre-launch study our model is checked against."),
("nav",M("James Webb Space Telescope station-keeping",["M. Beckman"],2004,"AAS/AIAA Space Flight Mechanics",NT+"20040015287"),"S","orbit stability","Turning Webb before each wheel unload could cut the station-keeping budget by 60%.","A way to make the fuel last longer without a tanker."),
("nav","10.1109/aero.2004.1367595","R","orbit","What it is like to run a spacecraft at L2.","Background for chapter 4."),
("nav","10.2514/6.2006-5774","R","orbit stability","How observations are scheduled around the limits of working at L2.","Why the schedule affects fuel use."),
("heat","10.2514/6.2009-2156","S","shield materials deploy","Design, analysis and manufacture of the five-layer Kapton E membrane.","The layers in chapters 5 and 6."),
("heat","10.1117/12.2234481","R","shield deploy","A progress report on the sunshield and spacecraft before launch.","The hardware behind chapter 8."),
("heat","10.3390/polym14030609","S","shield","A folding hexagonal sunshield for other telescopes, with a scale model and vibration tests.","How tension and shape stop a thin film from fluttering."),
("heat","10.1117/12.2630524","R","heat","Measured stray light and heat glow on Webb in orbit.","The companion to our guide on how dark Webb's sky is."),
("heat","10.4271/2005-01-3041","S","heat cooling","An early thermal design. At that stage MIRI was going to be cooled by a block of solid hydrogen.","Shows why the cryocooler mattered: a block runs out, a closed loop does not."),
("heat","10.17764/1557-2196-64.1.30","S","calibration heat","How NASA rebuilt its giant Chamber A to test the whole telescope cold and in vacuum.","The cold test in chapter 12."),
("cool","10.1063/1.2908674","R","cooling","The prototype of MIRI's cooler is shown working.","The ground version of chapter 10."),
("cool","10.1088/1538-3873/acbe66","S","cooling","MIRI from design to flight. A pulse tube reaches just below 20 K and a helium expansion stage reaches about 6 K.","The two cooling stages in chapter 10."),
("cool","10.32865/2346/94515","S","cooling heat","How MIRI's temperatures behaved in orbit, with detectors below 7 K and very steady.","Proof that the cooler did its job."),
("mir","10.1117/12.549582","R","mirror","How the mirror material was chosen.","Why beryllium, in chapter 11."),
("mir","10.1117/12.860264","R","mirror","Lessons from developing the mirror technology.","Why mirror development started early."),
("mir","10.1117/12.924271","R","mirror","The history and results of making Webb's mirrors.","The finished segments in chapter 11."),
("mir","10.1117/12.925470","R","mirror","The coatings on Webb's mirrors.","The gold layer in chapter 11."),
("wf","10.1117/12.551846","R","calibration","The original set of methods for lining up 18 segments.","The plan behind chapter 12."),
("wf","10.1117/12.673569","R","calibration","The calculation that turns blurred star images into mirror errors.","How Webb sees its own misalignment."),
("wf","10.1364/ao.54.006454","R","calibration","Makes the same calculation work when the mirrors start further out of place.","Recovering from a bad start."),
("wf","1502.08004","S","calibration","An alternative: nudge one segment slightly and compare two star images.","A second way to line up the segments."),
("wf","2610.40187","S","calibration","An open-source program that recovers Webb's mirror shape over four years of data.","You can download it and check Webb's focus yourself."),
("wf","2212.12069","S","calibration","The camera that took the star images used to align the mirror.","The sensor used in chapter 12."),
("wf","10.1117/12.551806","R","stability","Computer models of how vibration would blur Webb's images.","The problem chapter 13 solves."),
("wf","10.5589/q09-006","R","stability","An overview of the Canadian-built guidance sensor.","The guide star lock in chapter 13."),
("wf","2306.03277","S","stability","The science camera that shares a box with the guidance sensor, and how it works in flight.","The same unit that steadies Webb."),
("imp","10.1016/j.actaastro.2012.09.012","R","meteoroids q1","High-speed impact tests on materials used for spacecraft shields.","What a tanker could use to protect its tanks."),
("hyd",M("Propellant/material compatibility program and results",["Jet Propulsion Laboratory"],1976,"NASA-CR-149149",NT+"19770004254"),"S","q1","More than 700 sealed metal samples put into long-term storage tests with hydrazine and N₂O₄.","Long-term evidence for the tank metals."),
("hyd",M("Material compatibility with space storable propellants: design guidebook",["NASA contractor report"],1972,"NTRS 19720019028",NT+"19720019028"),"S","q1","A survey of which metals and plastics survive which propellants.","Where to look up a material before using it."),
("hyd","10.2514/6.1995-2534","S","q1","Thirty years of titanium tanks with rubber diaphragms, including AF-E-332.","The tank design in our first refuelling question."),
("hyd","10.2514/6.1985-1298","R","q1","What affects hydrazine stored for years in 304L steel tanks.","The pipes and valves of the tanker."),
("hyd","10.2514/6.1990-2063","R","q1","How stainless steels behave with both of Webb's propellants.","Choosing steel for each side of the system."),
("hyd","10.2514/6.1992-3710","R","q1","Steel, titanium and the two joined together, in contact with MON-3 oxidiser.","Joints in the oxidiser line."),
("hyd",M("A case history of titanium stress corrosion in nitrogen tetroxide",["R. E. Johnson","G. F. Kappelt","L. J. Korb"],1966,"NASA",NT+"19670013948"),"S","q1","Titanium tanks that cracked during tests with very pure oxidiser.","Why the oxidiser has nitric oxide added."),
("ref","10.1016/j.actaastro.2024.08.031","S","q2","Finds the quickest paths for a servicing craft to reach telescopes at L2, using Gaia and Webb as examples.","The journey in our second refuelling question."),
("ref","10.1117/12.783948","S","q3","The system that moved hydrazine between two spacecraft in 2007.","Pressure and pump transfer in our third question."),
("ref","10.2514/6.2025-0807","R","q3","Progress on NASA's OSAM-1 refuelling system up to 2024.","The closest match to refuelling a craft not built for it."),
("ref","10.2514/6.2000-5107","R","q3","An overview of technologies for refuelling in orbit.","Background for the transfer step."),
("ref","10.2514/6.2024-2229","R","q3","How liquid sloshes while fuel moves between two joined craft.","Why the pair must stay still during transfer."),
("ref","10.1016/j.actaastro.2026.04.050","S","q3","Designs and tests a docking connector for refuelling, with an O-ring seal.","What a purpose-built port looks like."),
("ref","2504.07438","S","need future","How long a satellite should last and how much fuel to launch with, if refuelling were for sale.","The planning question Webb never had."),
("ref",M("On-orbit satellite servicing study: project report",["NASA Goddard Space Flight Center"],2010,"NASA report","https://www.nasa.gov/wp-content/uploads/2023/10/nasa-satellite-servicing-project-report-0511.pdf"),"S","q3 future","A broad NASA study that names Webb as a craft that could benefit from refuelling.","Evidence that NASA has thought about it."),
("dock","10.1177/09544100221116759","S","q3","A gripper that catches the ring left over from launch, built and tested on an air table.","The grip step in our third question."),
("dock","10.2514/6.2017-1555","R","q3","What happens when a servicing craft grabs a satellite with bendy parts.","Webb's sunshield is a very large bendy part."),
("dock","10.1016/j.paerosci.2014.03.002","R","q3","A widely used review of robots for servicing satellites.","Start here for the robot arm."),
("dock","10.3389/frobt.2024.1470950","S","q3","A newer survey of how space robot arms see, plan and control their moves.","The arm's software."),
("dock","10.1093/nsr/nwac129","R","q3","China's robots for servicing in orbit.","Another country's approach."),
("dock","10.3390/aerospace12090819","S","q3 future","A review of inspection, repair and robots in orbit, including Orbital Express.","Where the whole field stands."),
("dock","2409.02324","S","q3","How cameras guide a robot arm through each phase of a servicing visit.","Using decals to line up with Webb."),
("dock","2309.11648","S","q2 q3","Uses ordinary cameras and AI for docking, so less laser equipment is needed.","A cheaper way to find Webb."),
("dock","10.64861/olyu1094","R","q3","How the Mission Extension Vehicle's cameras performed in high orbit.","Real docking data on a satellite not built for it."),
("life","10.1016/j.envsoft.2016.02.008","S","need","A step-by-step method for finding which input matters most.","The method behind the uncertainty bars."),
("life","10.1016/j.cpc.2009.09.018","R","need","The formulas for splitting uncertainty between inputs.","The 92%, 6% and 2% split."),
("life","10.21105/joss.00097","S","need","Free Python software that does the calculation.","The tool used for our model."),
("life",M("Evaluation of measurement data: propagation of distributions using a Monte Carlo method",["JCGM"],2008,"JCGM 101:2008","https://doi.org/10.59161/jcgm101-2008"),"S","need","The international guide to using random trials for uncertainty.","Why we used 200,000 trials."),
("life","10.3390/aerospace10060567","S","need q1","Three ways to measure the fuel left in a satellite near the end of its life.","How a tanker crew could check how empty Webb is."),
("life","2409.10344","S","need q3","A sensor that measures liquid in a tank while it floats in weightlessness.","Knowing how much was really transferred."),
]
GL={
"deployable":"Folded for launch and opened in space.",
"Kapton E":"A tough plastic film that keeps its size well as the temperature changes.",
"field of regard":"The part of the sky Webb can point at without letting sunlight past its shield.",
"passive cooling":"Getting cold by radiating heat to space, with no machine doing the work.",
"reaction wheel":"A heavy spinning wheel. Change its speed and the spacecraft turns the other way.",
"momentum":"Here, the spin stored in the wheels. It builds up because sunlight pushes unevenly on the shield.",
"single point failure":"One part whose failure could end the mission, with no backup.",
"wavefront error":"How far the light waves are from arriving in step. Lower is sharper. Measured in nanometres.",
"diffraction limited":"As sharp as physics allows for a mirror of that size at that colour.",
"Strehl ratio":"Sharpness on a scale from 0 to 1. Above 0.8 counts as nearly perfect.",
"hexapod":"Six motors in a ring that can move and tilt a mirror in any direction.",
"cryo-polishing":"Measure the mirror cold, then polish in the opposite error while it is warm, so it is right when cold.",
"phase retrieval":"Working out the mirror's shape from a deliberately blurred picture of a star.",
"tilt event":"A tiny sudden jump of a mirror segment as stress in the structure lets go.",
"tip, tilt and piston":"Lean one way, lean the other way, and move straight in or out.",
"zodiacal light":"Sunlight scattered by dust between the planets, plus that dust's own heat glow.",
"stray light":"Light that reaches the detector from outside the picture.",
"self-emission":"Infrared given off by the telescope itself because it is not at absolute zero.",
"MJy/sr":"Megajansky per steradian, a unit for how bright a patch of sky is.",
"pulse tube":"A cooler that moves heat with pressure waves in helium and has no moving parts at the cold end.",
"Joule-Thomson stage":"Helium squeezed through a tiny opening. It expands and gets colder.",
"pinch point":"The hardest moment of cooling down, near 15 K, when the last stage has to take over.",
"regenerator":"A porous block that stores heat on one half of each pressure wave and returns it on the other.",
"hypergolic":"Ignites on contact, with no spark.",
"ullage":"The gas space above the liquid in a tank.",
"adiabatic":"So fast that heat has no time to escape.",
"propellant management device":"Metal vanes or screens that use surface tension to hold liquid at the outlet.",
"equilibrium current":"A tiny electric current that shows how fast a metal is breaking hydrazine down.",
"passivation":"A cleaning treatment that leaves a thin protective surface on a metal.",
"pitting":"Small deep holes eaten into a metal.",
"non-cooperative":"In this paper, a target that stays still while the tanker does all the moving.",
"cooperative":"In this paper, both the tanker and the target move to meet each other.",
"critical mass ratio":"The balance point where both ways of meeting use the same fuel.",
"Lagrange point":"A place where a small craft can keep pace with Earth around the Sun using little fuel.",
"descope":"Cutting the size or ability of a project so that it fits the budget.",
"segment":"One of the 18 hexagons that make up Webb's main mirror.",
"station-keeping":"Small burns that stop Webb drifting away from its orbit around L2.",
}
Gd=[
dict(s="bely",ic="webb",ch="arch",key="2501.09072",top="webb challenges orbit",src="Full text read in part",cap="36 segments became 18",
 lead="The people who designed Webb explain how they got there, including the ideas that lost.",know=["Lagrange point","deployable","passive cooling","descope"],
 secs=[("The design was not obvious","Abstract","The team looked at very different telescopes before settling on a cold, open, folding one at L2.",["Earlier ideas included a 10 m one-piece mirror in high Earth orbit, a 16 m telescope on the Moon and a 4 to 6 m one drifting around the Sun.","The chosen design is a [[deployable]] telescope, open to space so it can use [[passive cooling]], placed near a [[Lagrange point]]."]),
 ("The February 1996 idea","Section 9","Two problems were left: how to get very cold, and where to put it. One sketch answered both.",["The authors describe a turning point in late February 1996: a central hexagon with six panels folded around it, open to space, behind a shield.","They compared a high orbit around Earth, a drifting orbit around the Sun and L2. L2 needs regular [[station-keeping]], but the distance to Earth stays the same."]),
 ("Cutting 36 segments to 18","Section on the 2003 redesign","The budget forced a smaller mirror. Fewer, larger segments also made it easier to build.",["In 2002 the plan had 36 segments in three rings. In 2003 a [[descope]] cut the collecting area from about 30 to 25 square metres.","The team chose 18 segments in two rings. Edges are among the hardest parts of a mirror to make, and fewer segments have less edge. Each [[segment]] is about 1.3 m across, the largest the beryllium furnace could take."]),
 ("New parts that had to be invented","Technology sections","Two key parts did not exist when the design was chosen.",["A finer grade of beryllium, called O-30, was developed because ordinary beryllium could not be polished well enough.","Motors had to place mirrors to within 10 nanometres at about 30 K. None existed, so they were developed too."])],
 ex=("How much edge did the change save?",["Treat each segment as a regular hexagon.","36 segments sharing 30 m² have about 122 m of edge in total.","18 segments, each 1.32 m across, have about 82 m.","That is about one third less edge to polish. This is our estimate, not a figure from the paper."]),
 mp=[("Early concepts","The telescopes that were rejected","Why Webb looks so unusual","webb"),("Choice of orbit","High orbit, drift orbit or L2","Webb's loop around L2","orbit"),("2003 redesign","36 segments cut to 18","The mirror you see today","mirror"),("Technology work","Beryllium O-30 and cold motors","Seven motors on each segment","calibration")],
 code='''import math

def edge(area):                    # edge of a regular hexagon, metres
    side = math.sqrt(2 * area / (3 * math.sqrt(3)))
    return 6 * side

old = 36 * edge(30 / 36)           # 36 segments, 30 m2 in total
new = 18 * edge(0.866 * 1.32**2)   # 18 segments, 1.32 m across
print(round(old), round(new), f"{1 - new/old:.0%} less edge")'''),
dict(s="menzel",ic="challenges",ch="arch",key="10.1088/1538-3873/acbb9f",top="challenges shield deploy stability propulsion need",src="Read through a summary of the first 100,000 characters",cap="218,000 W in, a cold telescope out",
 lead="The engineering description of the whole observatory: what it had to do, how it was designed and how it performed.",know=["Kapton E","field of regard","reaction wheel","single point failure"],
 secs=[("The sunshield sets everything","Section 4.1.3","Five thin films do the cooling. Their size comes from how much sky Webb must see.",["218,000 watts of sunlight land on the Sun side, which can reach about 400 K.","Layer 1 is [[Kapton E]] with silicon on the Sun side and aluminium behind. Layer 2 is a copy of layer 1, as a backup. Layers 3 to 5 are thinner, with aluminium on both sides.","Webb can lean 5° toward the Sun and 45° away. That gives a [[field of regard]] of 39% of the sky at any moment; the requirement was 35%."]),
 ("Unfolding without a second chance","Sections 4.2 and 5.3","About 285 release devices had to work over about two weeks.",["The sunshield had 107 release devices. About 178 more held the rest of the telescope.","Unfolding began 31 minutes after launch. The solar panel came first because the batteries would last only about 13 hours.","In flight the solar panel opened in 39 seconds, against 42 in the ground test."]),
 ("Turning without fuel","Section 4.5","Six wheels point the telescope. Sunlight slowly fills them up.",["Six [[reaction wheel]]s turn Webb. With all six, they can store 95 newton metre seconds of [[momentum]]; with one failed, 70.","A small adjustable flap on the back of the shield balances some of the push from sunlight. Thrusters clear the rest."]),
 ("Propellant","Section 4.1.4 and Table 3","Better than expected, because the launch was accurate.",["Webb carried 301 kg of propellant. Because launch errors were well inside the limits, the reserves support more than 20 years.","<b>Check this:</b> the summary we read gives tank figures of 178 kg of hydrazine and 132 kg of oxidiser, while NASA's fuelling post says 168 and 133. The second pair adds up to 301."])],
 ex=("Does 218,000 W fit the size of the shield?",["Sunlight near L2 carries about 1,334 watts per square metre.","218,000 ÷ 1,334 = about 163 m².","NASA's navigation papers give the shield's sunlit area as 161 to 163 m². The two sources agree."]),
 mp=[("Section 4.1.3","The five layers","The layer explorer in chapter 5","shield"),("Section 4.2","The order of unfolding","The timeline in chapter 8","deploy"),("Section 4.5","Wheels and pointing","Steady images in chapter 13","stability"),("Section 4.1.4","Tanks and thrusters","The fuel in chapter 14","propulsion")],
 code='''SUN_AT_EARTH = 1361            # watts per square metre
L2_DISTANCE = 1.01              # times the Earth-Sun distance

flux = SUN_AT_EARTH / L2_DISTANCE**2
area = 218_000 / flux           # watts on the shield, from the paper
print(round(flux), "W/m2 ->", round(area), "m2")'''),
dict(s="rigby-performance",ic="future",ch="arch",key="2207.05632",top="webb meteoroids propulsion stability need",src="Full text read in part",cap="Better than promised",
 lead="The report card after six months of testing in space. Almost everything beat the plan.",know=["diffraction limited","wavefront error","single point failure","station-keeping"],
 secs=[("The verdict","Abstract","Webb can do what it was built for, and usually faster than expected.",["The paper compares Webb in space with what was promised before launch. All 17 ways of using its instruments were approved."]),
 ("How long will it last?","Sections 2.2 and 2.3","Fuel is not the likely limit. Nobody knows yet what is.",["There is fuel for more than 20 years. The authors give four reasons: an accurate launch, a good launch day, three accurate course corrections, and tanks filled to the top with spare mass.","Fuel has two jobs: [[station-keeping]] burns use both liquids, and clearing the wheels uses hydrazine only.","The largest unknown is slow damage to the mirror from tiny impacts."]),
 ("What can still break","Section 2.7","Most of the scary parts are behind it.",["Of the 344 [[single point failure]]s at launch, only 49 remained after unfolding. Most space missions share those, such as having one set of fuel tanks."]),
 ("Sharper than required","Section 4","The mirror is about twice as accurate as it had to be.",["The requirement was a [[wavefront error]] of 150 nanometres. Webb reached 65 to 70 in its main camera.","That makes it [[diffraction limited]] at 1.1 micrometres instead of 2."]),
 ("Impacts","Section 4.7","Small hits are normal. One was not.",["From 11 March 2022 to 12 January 2023, 25 hits left marks that could be measured.","A hit in May 2022 on segment C3 raised the best possible error from about 50 to 59 nanometres. The effect on the whole telescope was small."])],
 ex=("From error to sharpness",["A telescope counts as sharp when its wavefront error is below the colour's wavelength divided by 14.","At 150 nm: 14 × 150 = 2,100 nm, so sharp from about 2 micrometres.","At 80 nm, the level that triggers a correction: 14 × 80 = 1,120 nm, so sharp from 1.1 micrometres. That matches the paper."]),
 mp=[("Section 2.2","Fuel left","The fuel life slider","need"),("Section 2.3","What may end the mission","Long-term mirror damage","meteoroids"),("Section 3","Pointing","Guide stars and steering","stability"),("Section 4","Image quality","Alignment of the segments","calibration")],
 code='''def sharp_from(error_nm):          # shortest sharp wavelength, micrometres
    return 14 * error_nm / 1000

for name, nm in [("required", 150), ("correct at", 80), ("achieved", 70)]:
    print(f"{name:11} {nm:3} nm -> sharp from {sharp_from(nm):.2f} um")

print("hits per month:", round(25 / (307 / 30.44), 1))'''),
dict(s="rigby-backgrounds",ic="heat",ch="heat",key="2211.09890",top="heat shield webb",src="Full text read in part",cap="Limited by the sky, not by itself",
 lead="Is Webb cold and dark enough? This paper measures the unwanted glow in its pictures and finds out where it comes from.",know=["zodiacal light","stray light","self-emission","MJy/sr"],
 secs=[("Four kinds of unwanted light","Section 1","Two come from the sky and cannot be removed. Two depend on how well Webb was built.",["From the sky: [[zodiacal light]] from dust between the planets, and dust in our own galaxy.","From outside the picture or the telescope: [[stray light]] that bounces off dust or structure, and [[self-emission]], the telescope's own heat glow."]),
 ("The main result","Abstract and Section 6","Below 12.5 micrometres, the sky is the limit, not Webb.",["For almost every use at wavelengths shorter than 12.5 micrometres, the glow of space is stronger than anything Webb adds.","The authors say this was not guaranteed, because Webb has no tube around it."]),
 ("Darker than expected in the near infrared","Section 6.1","Five test fields all told the same story.",["At almost all wavelengths from 1 to 4.5 micrometres the measured glow was below the prediction, so deep pictures need less time."]),
 ("Steady in the mid infrared","Later sections","At long wavelengths Webb's own warmth matters, and it barely changes.",["At 25 micrometres the background varied by only about 7% and did not clearly follow the angle to the Sun. The shield keeps temperatures steady."])],
 ex=("Why cold matters so much",["A warm object glows brightest at 2,898 ÷ temperature, in micrometres.","At 300 K (room temperature): about 10 micrometres, right where Webb is looking.","At 40 K: about 72 micrometres, well outside Webb's range.","At 10 micrometres, a surface at 300 K glows more than ten trillion times brighter than one at 40 K."]),
 mp=[("Section 1","Sources of unwanted light","Why Webb has to be cold","challenges"),("Section 6","Measured against predicted","Proof that the sunshield works","shield"),("Mid infrared results","Glow from warm parts","Radiation in chapter 7","heat")],
 code='''import math
h, c, k = 6.626e-34, 2.998e8, 1.381e-23

def glow(wavelength, T):           # Planck's law
    x = h * c / (wavelength * k * T)
    return 2 * h * c**2 / wavelength**5 / math.expm1(x)

for T in (300, 40):
    print(T, "K peaks at", round(2898 / T, 1), "um")
print(f"300 K vs 40 K at 10 um: {glow(1e-5, 300) / glow(1e-5, 40):.0e} times")'''),
dict(s="penanen",ic="cooling",ch="cool",key=M("Mid-Infrared Instrument cryocooler on James Webb Space Telescope: cooldown, commissioning, and initial performance",["Penanen","Banks","Breda","Moore","Naylor","Petach","Schneider","Sukhatme","Weilert"],2022,"Cryocoolers 22","https://cryocooler.org/resources/Documents/C22/021.pdf"),top="cooling stability",src="Read through a summary of the full paper",cap="From 300 K to 5.9 K",
 lead="How MIRI's cooler was switched on in space and brought its instrument to within 6 degrees of absolute zero.",know=["pulse tube","Joule-Thomson stage","pinch point","regenerator"],
 secs=[("Four stages spread across the telescope","Introduction","The warm machinery stays on the Sun side. Only cold helium crosses to the instrument.",["A three-stage [[pulse tube]] does the first part of the cooling. One [[Joule-Thomson stage]] does the last.","The compressors sit in the spacecraft bus near room temperature. Helium lines run from there to the instrument, and part of the line was folded for launch."]),
 ("Cooling down without icing up","Cooldown sections","Going too fast would have frozen water onto the detectors.",["The cooler's electronics were turned on 10 days after launch. Heaters kept the detectors warm while water vapour left the telescope."]),
 ("The pinch point","Pinch point section","The one step that could stall.",["Near 15 K the cooler has to hand over to its last stage. This is the [[pinch point]]. A valve closes and the pump works harder to push helium through a tiny opening.","The team practised it 25 times on the ground. In space it went as rehearsed and reached about 5.9 K."]),
 ("No shaking, less power","Vibration and power sections","It used less than half its power limit and did not blur the pictures.",["The pumps vibrate at about 30 and 90 times a second. Measurements in orbit showed no effect on the images.","It normally uses about 145 watts, against a limit of 400."])],
 ex=("How good is this cooler?",["Physics sets a minimum: to remove heat at 5.9 K and release it near 265 K takes at least 44 watts for each watt removed.","An earlier test paper gives a cooling need of 0.068 W at 6.2 K. The minimum for that is about 2.8 W.","The real cooler uses about 145 W, so it reaches about 2% of the ideal. Part of that power cools a warmer shield too, so this is a rough comparison."]),
 mp=[("Introduction","Where each stage sits","The flow diagram in chapter 10","cooling"),("Pinch point","The last handover","Why it has two kinds of cooling","cooling"),("Vibration","No effect on images","Two pistons that cancel out","stability")],
 code='''T_hot, T_cold = 265, 6.2       # kelvin
heat = 0.068                     # watts to remove
used = 145                       # watts drawn in flight

ideal = heat * (T_hot - T_cold) / T_cold
print("least possible:", round(ideal, 1), "W")
print("share of ideal:", f"{ideal / used:.0%}")'''),
dict(s="mcelwain",ic="mirror",ch="mir",key="2301.01779",top="mirror calibration deploy meteoroids",src="Full text read in part",cap="18 mirrors acting as one",
 lead="The full story of Webb's telescope: what it needed, how it was made, how it was tested and how well it works.",know=["segment","hexapod","cryo-polishing","Strehl ratio"],
 secs=[("Why segments","Sections 1 to 3","One large mirror would not fit in the rocket, so the mirror folds and adjusts itself.",["The mirror has 18 hexagons: 12 in the middle and three on each of two folding wings. There is no centre [[segment]], because that space holds other optics.","Each one has a [[hexapod]] for position and one more motor for its curve."]),
 ("Beryllium, polished for the cold","Section 4","A mirror that is perfect when warm is wrong when cold, so the errors were polished in on purpose.",["Beryllium was chosen because it hardly changes size at Webb's working temperature, and because it is light.","Each mirror was measured cold and then polished again. This is [[cryo-polishing]]. Gold came next, with a thin clear layer on top so it could be cleaned."]),
 ("Tested through a hurricane","Section 4.3","The full telescope spent about 100 days in a cold vacuum chamber in 2017.",["Hurricane Harvey hit Houston in the middle of the test, and the team kept it running.","The test also showed small jumps in the mirrors as the structure settled. The same thing was later seen in space."]),
 ("How well it works","Section 5","Better than the requirement in every area measured.",["The light-collecting area is 25.44 square metres; 25 was needed.","The mirror passes 79% of light at 0.8 micrometres and 93% at 28.","The [[Strehl ratio]] requirement was 0.8 at 2 micrometres. Webb is well above it."])],
 ex=("Turn mirror error into sharpness",["Sharpness (Strehl) is about e to the power of −(2π × error ÷ wavelength)².","With the allowed 150 nm error at 2,000 nm: 0.80, exactly the requirement.","With about 70 nm in flight: 0.95."]),
 mp=[("Section 3","Segments and wings","The folding mirror","mirror"),("Section 4","Beryllium and gold","Why these materials","mirror"),("Section 5","Lining up the mirrors","Knock the segments out of line","calibration"),("Section 6","Changes over time","Impacts and small jumps","meteoroids")],
 code='''import math

def strehl(error_nm, wavelength_nm):
    return math.exp(-(2 * math.pi * error_nm / wavelength_nm) ** 2)

print("allowed  150 nm:", round(strehl(150, 2000), 2))
print("in flight 70 nm:", round(strehl(70, 2000), 2))'''),
dict(s="lajoie",ic="calibration",ch="wf",key="2307.11179",top="calibration stability meteoroids",src="Full text read in part",cap="Checked every two days",
 lead="A year of checking Webb's mirror every two days. The telescope got steadier, not worse.",know=["phase retrieval","tilt event","tip, tilt and piston","wavefront error"],
 secs=[("Measure, compare, decide","Section 1","Every two days Webb looks at a bright star, slightly out of focus on purpose.",["Blurred star images reveal the shape of the mirror through [[phase retrieval]].","Each segment's error is split into [[tip, tilt and piston]] and compared with a limit. If it is too large, the mirrors are moved."]),
 ("Small jumps that faded away","Section 2.1","The structure was still relaxing after it cooled down.",["Early on there were several sudden [[tilt event]]s. Large ones then stopped, and small ones became rarer.","The side wings moved the most."]),
 ("Twelve corrections in a year","Section 2","Most were in the first four months.",["The limit was tightened from 80 to 70 nanometres during the year.","From November 2022 the [[wavefront error]] stayed below 70 nanometres about 85% of the time. Corrections are now one to two months apart."]),
 ("Impacts in the first year","Section 2","They had almost no effect on science.",["The hits seen that year matched what was expected before launch."])],
 ex=("How much drift can Webb allow?",["Errors combine like the sides of a right triangle.","The fixed part that cannot be corrected is about 59 nm (from the performance paper).","Limit 70 nm: √(70² − 59²) = about 38 nm of drift before a correction is needed."]),
 mp=[("Section 1","Star images every two days","How Webb checks its focus","calibration"),("Section 2.1","Sudden small jumps","Why alignment is never finished","calibration"),("Impacts","First-year hits","Living with micrometeoroids","meteoroids")],
 code='''import math

fixed, limit = 59, 70          # nanometres
drift = math.sqrt(limit**2 - fixed**2)
print("allowed drift:", round(drift), "nm")'''),
dict(s="brown",ic="q1",ch="hyd",key=M("Determination of long-term compatibility of hydrazine with selected materials of construction",["C. T. Brown"],1976,"AFRPL-TR-76-33","https://apps.dtic.mil/sti/pdfs/ADA030320.pdf"),top="q1",src="Read through a summary of the full report",cap="Ten years tested in weeks",
 lead="Which metal can hold hydrazine for ten years? This report found a way to test it in a few weeks.",know=["equilibrium current","passivation","pitting"],
 secs=[("A shortcut for a ten-year test","Method","Measure a tiny electric current and work out how fast the metal destroys the fuel.",["A metal in hydrazine carries a small [[equilibrium current]]. Basic chemistry turns that current into milligrams of hydrazine lost each year.","Running a larger current copies years of contact in three to four weeks."]),
 ("Eight metals compared","Results","The metal that lost the least fuel was not the winner.",["Aluminium 6061 destroyed the least hydrazine, about 0.19 mg per square centimetre a year. But it suffered bad [[pitting]], which could make a tank leak.","304L steel (0.93) and titanium Ti-6Al-4V (1.00) lost a little more fuel but hardly dissolved at all."]),
 ("Cleaning decides the result","Cleaning section","The same metal can pass or fail depending on how it was prepared.",["304L steel protects itself. Titanium does not: it needs a nitric acid [[passivation]] first. Four titanium samples pitted, and none of them had been given that treatment.","316L steel had an unstable surface."]),
 ("The conclusion","Conclusions","304L and Ti-6Al-4V give the best balance, and no metal is perfect.",["Water and other impurities raised the loss in the steel and titanium group, so fuel must be very pure."])],
 ex=("How much fuel would our tank lose?",["A round 461-litre tank has about 28,900 cm² of inside surface.","At 1.00 mg per cm² a year, titanium would destroy about 29 g a year.","On a 100-day trip that is about 8 g out of 168 kg. Fuel loss is not the problem. Gas build-up and metal damage are what must be checked."]),
 mp=[("Results","Loss rates for eight metals","Titanium tank, 304L pipes","q1"),("Cleaning section","Nitric acid treatment","The passivation note in our materials list","q1"),("Impurities","Water and metals in the fuel","Why the tanker needs a filter","q1")],
 code='''import math

litres, rate = 461, 1.00         # tank size; mg lost per cm2 per year (titanium)
r = (3 * litres * 1000 / (4 * math.pi)) ** (1 / 3)   # cm
area = 4 * math.pi * r**2
per_year = area * rate / 1000    # grams
print(round(area), "cm2,", round(per_year), "g a year,",
      round(per_year * 100 / 365, 1), "g in 100 days")'''),
dict(s="pierce",ic="q3",ch="ref",key=M("A review of in-space propellant transfer capabilities and challenges for missions involving propellant resupply",["C. W. Pierce","P. S. McRight","J. Stephens","W. Johnson","B. Nufer","B. Reed"],2020,"NASA/TM-20205007997",NT+"20205007997"),top="q3 q1 future",src="Read through a summary of the first 100,000 characters",cap="1984, 2007, and then?",
 lead="NASA's own review of moving fuel between spacecraft in orbit, and what still has to be solved.",know=["hypergolic","ullage","adiabatic","propellant management device"],
 secs=[("It has been done before","Section 2","Hydrazine was moved between tanks in space in 1984 and between spacecraft in 2007.",["On the Space Shuttle in 1984, astronauts ran six tank-to-tank transfers of hydrazine, of up to 142 kg.","Orbital Express in 2007 ran 15 transfers between two craft. 13 were judged successful."]),
 ("Ways to move the liquid","Section 2","Push it with gas, or pump it. Either way, the liquid must stay at the outlet.",["Gas can push liquid across, or a pump can do it. The receiving tank's own gas, the [[ullage]], gets squeezed as the tank fills.","In weightlessness the liquid drifts, so tanks use a rubber diaphragm or a [[propellant management device]]."]),
 ("The danger: squeezing gas too fast","Section 2","Hot gas can set off hydrazine.",["Squeezed gas heats up. Above about 200 °F (93 °C) hydrazine can break down and release more heat.","The 1984 test kept the gas below 150 °F (66 °C). The gas stayed cooler than feared, because heat had time to escape."]),
 ("Questions every team should ask","Section 2.2.4","Sometimes the best transfer is no transfer.",["The authors ask whether swapping a whole module could avoid moving fluid at all, how to measure what was transferred, and how long the seals will last."])],
 ex=("How fast is too fast?",["Start with helium at 20 °C and a limit of 66 °C.","If the squeeze is [[adiabatic]], the temperature limit is reached when the pressure rises only about 1.44 times.","For nitrogen it is about 1.67 times.","So a tanker must fill Webb slowly, or vent some gas first."]),
 mp=[("1984 Shuttle test","Six transfers, up to 142 kg","Proof that Webb-size amounts are possible","q3"),("Orbital Express","Pressure and pump","The transfer step","q3"),("Heating hazard","Gas temperature limit","Why step 6 says slowly","q3"),("Section 2.2.4","Avoid fluid transfer","The simpler alternative: stay attached","need")],
 code='''def max_pressure_rise(gamma, start_c=20, limit_c=66):
    T1, T2 = start_c + 273.15, limit_c + 273.15
    return (T2 / T1) ** (gamma / (gamma - 1))

print("helium:  ", round(max_pressure_rise(5/3), 2), "times")
print("nitrogen:", round(max_pressure_rise(1.4), 2), "times")'''),
dict(s="ikeya",ic="q2",ch="ref",key="2302.14563",top="q2 need",src="Full text read in part",cap="Who should do the moving?",
 lead="When a tanker meets a satellite, who should burn the fuel to get there? This paper gives a simple test.",know=["cooperative","non-cooperative","critical mass ratio"],
 secs=[("Two ways to meet","Introduction","The tanker can do all the work, or both craft can move.",["In the [[non-cooperative]] plan the tanker visits targets that stay still. In the [[cooperative]] plan the targets move too."]),
 ("The balance point","Analysis","It depends on which craft is heavier.",["The authors find a [[critical mass ratio]]. If the tanker is light compared with the target, the tanker should do the moving.","If the tanker is heavy and the targets are light, sharing the work can save fuel."]),
 ("The test case","Case study","Up to 12 satellites in low Earth orbit.",["Each target was 1,000 kg and needed 200 kg of fuel. Changing the tilt of an orbit cost the most.","<b>A limit for us:</b> the paper is about many satellites near Earth, not one telescope at L2. Only the mass argument carries over."])],
 ex=("Should Webb or the tanker move?",["Suppose the two need to change speed by 10 m/s to meet.","Webb, at about 6,050 kg, would burn about 21 kg.","A 2,000 kg tanker would burn about 7 kg.","Webb is heavy and its fuel is precious, so the tanker should do all the moving."]),
 mp=[("Introduction","Moving or still target","Webb stays still while the tanker approaches","q2"),("Analysis","Light tanker, heavy target","Why the tanker burns the fuel","q2"),("Case study","Fuel for each visit","Size of the refill","need")],
 code='''import math

def fuel(mass, dv, isp=288.5):     # rocket equation
    return mass * (1 - math.exp(-dv / (isp * 9.80665)))

print("Webb moves:  ", round(fuel(6050, 10), 1), "kg")
print("tanker moves:", round(fuel(2000, 10), 1), "kg")'''),
]
