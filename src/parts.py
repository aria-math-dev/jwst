# the tanker taken apart: tour steps (the spoken words are the words on screen) and the 26 parts
ST=[
["On the launch pad","Launch pad","This is our robot tanker, folded up inside the nose of a rocket. It has one job. Fly one and a half million kilometres to the Webb telescope, and give it more fuel.","One side of the nose cone is left out here, so that you can see in. The tanker has to fit inside it with room to spare.","Rockets like this fly often","ok","Look closer:"],
["Lift-off","Lift-off","Lift-off. The engines burn for only a few minutes. In that time the rocket climbs out of the air, and pushes the tanker faster than any jet.","This is the roughest part of the whole trip. The shaking is why every part is clamped and every valve is locked.","Routine","ok"],
["The nose cone opens","Nose cone","Above the air, the first stage drops away. The nose cone is no longer needed, so it splits in two. For the first time, the tanker is in open space.","With no air there is no wind, so the shell would only be dead weight.","Routine","ok"],
["Flying alone","Free","Springs push the tanker free. Two solar wings unfold to make power. It now flies on its own, for about one hundred days.","The next page shows that journey step by step.","Routine","ok","And then?"],
["Taken apart","Apart","Now let us take it to pieces. Every part you see hanging here has a number, a name and a reason to be on board. There are twenty-six of them.","Press any label to read what the part does and what it is made of.","Our own concept","mid","Try it:"],
["The tools on top","Tools","On top are the tools. Three sprung jaws hold on to Webb. One robot arm works with tools from a rack, and a second arm is the spare. Cameras and a laser guide every move. Two hoses carry the fuel across.","They all sit on one side, the side that faces Webb. So the tanker never has to turn round once it is close.","Most of these tools have been tested in space, but never together","mid"],
["The fuel inside","Fuel","Inside are the tanks. One holds hydrazine, with a rubber sheet that pushes it out. The other holds the oxidiser. If these two liquids ever meet, they catch fire, so they never share a pipe. A meter on each line stops the flow when Webb has enough.","Liquids float about when nothing has weight. The rubber sheet keeps gas on one side and fuel on the other, so only fuel reaches the pipe.","Tanks like these have flown for decades","ok"],
["Power and brain","Power, brain","These parts keep it alive. The solar wings charge the battery. The computer decides. Star cameras tell it where it is pointing, and four heavy wheels turn it without using fuel.","Three wheels are enough to aim. The fourth is a spare. In 2026 a rescue robot called LINK lost two of its three wheels, and its mission failed.","Flown on most large spacecraft","ok","Why four wheels?"],
["Engines and skin","Engines","Twelve small thrusters move it gently, and one big engine does the long push. Two vents empty the hoses. Gold blankets keep the heat in, because hydrazine freezes at about two degrees.","The blankets are plastic film with a thin metal coat. The plastic gives the golden colour. There is no gold in them.","Routine","ok","Is it real gold?"],
["Back together","Together","Back together, its body is about as tall as a person. No robot has ever refuelled a space telescope. That is what this machine would have to prove.","Every single part has a relative that has flown. The hard part is making all of them work together, far from home.","Never flown","no","So what is new?"]]
# key, name, job, made of, has it flown?, step that shows it
BP=[
("jaws","Docking jaws","Grip the ring that once joined Webb to its rocket","Aluminium legs, steel jaws, springs, and force sensors under soft pads","Not in this form",5),
("arm","Two robot arms","One works on the fuel valves. The other holds a camera, and takes over if the first one jams","Each has two hollow tubes, electric motors and cables","Yes",5),
("tool","Two grippers","Hold the tools and the hoses","Steel fingers and a small camera","Tested at the Space Station",5),
("hose","Two hoses on reels","Carry the two liquids to Webb, with no loose loops","Flexible liner inside a steel braid, wound on motor-driven reels","Tested at the Space Station",5),
("eyes","Cameras and laser","Measure the distance to Webb","Two cameras and a laser rangefinder","Yes",5),
("deck","Top deck","Holds every tool","Aluminium plate with a honeycomb core","Yes",5),
("hyd","Hydrazine tank","Holds the fuel","Titanium alloy, Ti-6Al-4V","Yes",6),
("oxy","Oxidiser tank","Holds the liquid that lets the fuel burn","Titanium, with thin metal vanes to guide the liquid","Yes",6),
("rub","Rubber sheet","Pushes the hydrazine out of its tank","AF-E-332 rubber, made to live in hydrazine","Yes",6),
("bot","Helium bottles","Store the gas that does the pushing","Carbon fibre wound over a thin metal shell","Yes",6),
("pipe","Pipes and valves","Send each liquid the right way, and shut it off","304L stainless steel","Yes",6),
("frame","Frame","The skeleton that everything bolts to","Aluminium beams","Yes",8),
("wing","Solar wings","Make electricity","Solar cells on carbon-fibre panels","Yes",7),
("bat","Battery","Gives power when the wings are in shadow","Lithium-ion cells in a metal box","Yes",7),
("cpu","Computer","Flies the tanker and talks to Earth","Chips built to survive radiation","Yes",7),
("whl","Four reaction wheels","Turn the tanker without fuel","Heavy steel wheels and motors","Yes",7),
("track","Star cameras","Work out where the tanker is pointing","Two cameras behind dark tubes","Yes",7),
("dish","Radio dish","Sends pictures home and gets commands","Carbon-fibre dish on a boom","Yes",7),
("rad","Radiator","Gives off spare heat","Metal panel covered with small mirror tiles","Yes",8),
("skin","Gold blankets","Keep the inside warm and the sunlight out","Layers of plastic film with a metal coat","Yes",8),
("pods","Small thrusters","Move the tanker a few centimetres at a time","Twelve metal nozzles in four groups. They burn hydrazine alone","Yes",8),
("main","Main engine","Does the one long push towards L2","A heat-proof metal nozzle. It burns both liquids","Yes",8),
("base","Launch ring","Joins the tanker to its rocket","Aluminium ring","Yes",8),
("rack","Tool rack","Holds the swap-on tools: blanket hook, wire cutter, cap socket and valve key","Steel tools on a carbon-fibre rack","Tools like these were tested at the Space Station",5),
("meter","Flow meters","Measure the fuel, and stop the flow at a set amount, time or pressure","A meter, a pressure sensor and a cut-off valve on each line","Yes, on other craft",6),
("vent","Hose vents","Empty each hose, away from Webb, before it is unplugged","Two small metal nozzles, one for each liquid","Designed by NASA, never flown",8)]
assert len(BP)==26
TABLE='<div class="scroll"><table class="tk pl23"><thead><tr><th>No.</th><th>Part</th><th>What it does</th><th>Made of</th><th>Has it flown?</th></tr></thead><tbody>'+''.join(f'<tr><td>{i}</td><td><b>{n}</b></td><td>{j}</td><td>{m}</td><td>{f}</td></tr>' for i,(k,n,j,m,f,s) in enumerate(BP,1))+'</tbody></table></div>'
