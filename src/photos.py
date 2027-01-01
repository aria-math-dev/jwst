# The NASA photo at the top of each lesson: what it shows, and who took it. Files are in site/photos/.
# Propulsion has none: no NASA photo of the tanks or thrusters was found.
GUNN='NASA/Chris Gunn'
P={
'webb':("Webb’s first deep field. Nearly every dot without spikes is a whole galaxy.",'NASA, ESA, CSA, STScI'),
'launch':("Webb leaves Earth on an Ariane 5 rocket, 25 December 2021.",GUNN),
'challenges':("Webb in Houston in 2017, going into a chamber for three months of tests at the cold of space.",'NASA'),
'orbit':("The last view of Webb, from a camera on its rocket. It was on its way to L2.",'NASA, ESA'),
'shield':("A full-size test shield in 2014. The people beside it show how big it is.",GUNN),
'materials':("The real foil. The purple sheets are the ones coated with silicon.",GUNN),
'heat':("Test equipment for Webb, wrapped in gold blankets inside a cold vacuum chamber, 2012.",GUNN),
'deploy':("The first part to open: the solar panel, just after Webb left its rocket.",'NASA, ESA'),
'meteoroids':("Webb photographs its own mirror, February 2022. Three months later a large speck hit one segment.",'NASA'),
'cooling':("The cooler for Webb’s coldest instrument, after testing in 2016.",'NASA/JPL-Caltech'),
'mirror':("The finished mirror at NASA Goddard. The gold is real.",GUNN),
'calibration':("One star, seen 18 times. Each dot comes from a different mirror segment.",'NASA'),
'stability':("The same telescope, lined up and held still: one sharp star, March 2022.",'NASA, STScI'),
'future':("The Roman telescope, fully built, in 2025. It was designed so that robots could refuel it.",'NASA/Jolearra Tshiteya'),
}
CSS='section.t{scroll-margin-top:220px}.led figure{margin:0}.led figure img{display:block;width:100%;height:auto;aspect-ratio:16/11;object-fit:cover;border-radius:12px;background:#0d1a33}.led figcaption{font-size:15px;line-height:1.45;color:var(--soft);margin-top:10px}.led figcaption span{color:var(--mute)}'
def figure(i): return f'<figure><img src="photos/{i}.jpg" alt="" loading="lazy" width="1120" height="770"><figcaption>{P[i][0]} <span>Photo: {P[i][1]}</span></figcaption></figure>'
