# Every engineering input

Written by `python3 -m webbmodel` from `webbmodel/params.py`. Do not edit by hand.

| Kind | What it means | How many |
|---|---|---|
| measured | Measured on the real spacecraft, or a physical constant | 5 |
| published | An engineering figure printed in a source we cite | 28 |
| calculated | Worked out by this code from other numbers here | 4 |
| assumption | Our judgement. Nobody has published it for this case | 17 |
| design | A choice about our imaginary tanker | 10 |
| unverified | Seen in only one place, or sources disagree | 3 |

## Measured

| Input | Value | Range used | Source | Why |
|---|---|---|---|---|
| Standard gravity | 9.80665 m/s2 | exact or not varied | SI definition | Exact by definition |
| Sunlight at 1 au | 1,361 W/m2 | 1,360 to 1,362 | Kopp and Lean 2011, doi.org/10.1029/2010GL045777 | Total solar irradiance; it varies by about 0.1% |
| Speed of light | 299,792,458 m/s | exact or not varied | SI definition | Exact by definition |
| Stefan-Boltzmann constant | 5.670374419e-08 W/m2/K4 | exact or not varied | CODATA 2018 | Exact since 2019 |
| Wobble measured in orbit | 1 mas | exact or not varied | Rigby et al. 2023, arxiv.org/abs/2207.05632, section 3.3 | About 1 mas per axis |

## Published

| Input | Value | Range used | Source | Why |
|---|---|---|---|---|
| Earth's share of the Sun-Earth mass | 3.0542e-06 ratio | exact or not varied | JPL periodic orbits database, ssd.jpl.nasa.gov/tools/periodic_orbits.html | Same value as the benchmark, so the two can be compared. It leaves out the Moon, which is about 1.2% of Earth's mass |
| Sun-Earth distance | 149,597,870.7 km | exact or not varied | JPL periodic orbits database, ssd.jpl.nasa.gov/tools/periodic_orbits.html | Length unit of the benchmark |
| Time unit of the orbit model | 5,022,635.348 s | exact or not varied | JPL periodic orbits database, ssd.jpl.nasa.gov/tools/periodic_orbits.html | Time unit of the benchmark |
| Pull of the Sun, GM | 1.3271244e+11 km3/s2 | exact or not varied | JPL DE440 constants, ssd.jpl.nasa.gov/astro_par.html | Used with real dates |
| Pull of the Earth, GM | 398,600.4355 km3/s2 | exact or not varied | JPL DE440 constants, ssd.jpl.nasa.gov/astro_par.html | Used with real dates |
| Pull of the Moon, GM | 4,902.800118 km3/s2 | exact or not varied | JPL DE440 constants, ssd.jpl.nasa.gov/astro_par.html | Used with real dates |
| Pull of Venus, GM | 324,858.592 km3/s2 | exact or not varied | JPL DE440 constants, ssd.jpl.nasa.gov/astro_par.html | Used with real dates |
| Pull of Jupiter and its moons, GM | 126,712,764.1 km3/s2 | exact or not varied | JPL DE440 constants, ssd.jpl.nasa.gov/astro_par.html | Used with real dates |
| Webb's mass while it holds its orbit | 6,050 kg | 5,950 to 6,161 | Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f, Table 4 | 6,161 kg at launch with 301 kg of propellant, less some already used |
| Speed change a year to hold the orbit | 2.5 m/s | 0.8 to 3.5 | AAS 22-611, ai-solutions.com/wp-content/uploads/2022/09/AAS-22-611-JWST-Ops.pdf, p. 16 | The mission's own allowance. Flown: about 0.8 a year in early 2022, and about 1.4 in late 2023, which we read from NASA's track. The high end is our guess |
| How well Webb's large thrusters use propellant | 288.5 s | 272 to 305 | Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f, Table 3 | The source gives 272 to 305 s; the middle is our choice |
| How well Webb's small thrusters use propellant | 217 s | 205 to 225 | MRE-1 data, engineering.purdue.edu/AAE/people/research/propulsion/Info/rockets/satellites/mre1 | Total push of 260,000 lbf s from 1,200 lb of propellant gives 217 s. Range is ours |
| Area that sunlight pushes on | 161 m2 | 155 to 163 | Eclipse avoidance study, ntrs.nasa.gov/citations/20190028885 | 161 m2 in two flight dynamics papers. 218,000 W of sunlight gives 163 m2 |
| Push coefficient of the sunshield | 1.8 ratio | 1.6 to 1.9 | Eclipse avoidance study, ntrs.nasa.gov/citations/20190028885 | 1 means fully absorbing, 2 means a flat mirror facing the Sun |
| Spin the wheels can store | 95 N m s | 70 to 95 | Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f, section 4.5.1 | 95 with six wheels, 70 if one fails |
| Webb's moment of inertia, x axis | 67,946 kg m2 | exact or not varied | Karpenko et al. 2018, Agility Analysis of JWST, calhoun.nps.edu, Table 1 | No uncertainty printed |
| Webb's moment of inertia, y axis | 90,061 kg m2 | exact or not varied | Karpenko et al. 2018, Agility Analysis of JWST, calhoun.nps.edu, Table 1 | No uncertainty printed |
| Webb's moment of inertia, z axis | 45,821 kg m2 | exact or not varied | Karpenko et al. 2018, Agility Analysis of JWST, calhoun.nps.edu, Table 1 | No uncertainty printed |
| Webb's product of inertia, x and z | 11,129 kg m2 | exact or not varied | Karpenko et al. 2018, Agility Analysis of JWST, calhoun.nps.edu, Table 1 | The other two products are about 100 and are left out |
| Soft mount between the body and the telescope | 1 Hz | exact or not varied | Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f, section 4.5.3 | Bounce mode of the main isolator |
| Largest allowed picture wobble | 6.6 mas | 6.6 to 7.4 | Beichman et al. 2014, arxiv.org/abs/1411.1754 | Per axis: 6.6 to 6.8 for the near-infrared cameras, 7.4 for MIRI |
| Electric power Webb uses | 2,029 W | exact or not varied | Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f, Table 4 | Sum of the subsystem table |
| Power from Webb's solar panel late in life | 2,294 W | 2,138 to 2,300 | Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f, section 4.1 | 2,294 W at 10.5 years in the text. Table 3 prints 2138, so that is the low end |
| Burn size error, 1 sigma | 3 % | 1 to 5 | AAS 22-611, ai-solutions.com/wp-content/uploads/2022/09/AAS-22-611-JWST-Ops.pdf, Table 6 | Flown burns: 1.0, 1.6 and 4.5%. A fourth was 34.7% because of a safe mode |
| Push left over from one wheel unloading, 1 sigma per axis | 0.15 cm/s | 0.05 to 0.3 | AAS 22-611, ai-solutions.com/wp-content/uploads/2022/09/AAS-22-611-JWST-Ops.pdf, Table 3 | Seven early unloads gave 0.06 to 0.51 cm/s in total. We assume most of it is not predicted |
| Closest Webb's burns can point to straight away from the Sun | 37 degrees | exact or not varied | Petersen 2019, ntrs.nasa.gov/citations/20190028877, Figures 12 to 14 | Worked out from its Sun pitch limit of 53 degrees. NASA's track agrees: three burns in late 2023 pointed 36, 38 and 47 degrees away |
| Furthest Webb's burns can point from straight away from the Sun | 90 degrees | exact or not varied | Petersen 2019, ntrs.nasa.gov/citations/20190028877, Figure 12 | Webb can never push itself towards the Sun, because its mirrors would be lit |
| Liquid that never leaves the tanks | 5 % | 3 to 6 | Lynx study, arxiv.org/abs/1809.09642 | 5% in the source. The range is ours |

## Calculated

| Input | Value | Range used | Source | Why |
|---|---|---|---|---|
| Propellant to slow Webb's wheels, per year | 0.14 kg | 0.05 to 0.5 | Manuscript, nominal unloading | Worked out, not measured. The range is ours |
| Unplanned change in the sunlight push, 1 sigma | 5 % | 2.5 to 8 | NASA's track of Webb, JPL Horizons, 23 weeks without a burn | The weekly strength varies by 6%. Over six weeks it is less if weeks differ at random, and as much if they do not |
| Other unplanned pushes in a week, 1 sigma per axis | 0.7 cm/s | 0.4 to 1 | NASA's track of Webb, JPL Horizons, 23 weeks without a burn | What is left after the steady sunlight push is taken out. Mostly sideways sunlight, we think |
| Worst shadow on Webb's solar panel | 3 % | 0 to 3 | Rays traced on NASA's 3D model | Right for this model of the tanker only |

## Assumption

| Input | Value | Range used | Source | Why |
|---|---|---|---|---|
| Error in the known speed, 1 sigma per axis | 0.4 cm/s | 0.2 to 0.67 | Requirement: better than 2 cm/s, ntrs.nasa.gov/citations/20140008865 | We read 2 cm/s as 3 sigma for the high end |
| Error in the known place, 1 sigma per axis | 3 km | 1 to 5 | Our choice | A usual size for tracking at L2 |
| Share of those pushes that is real, not tracking noise | 0.75 ratio | 0.5 to 1 | Our choice | The track cannot tell them apart. Only real pushes get weaker on a heavier craft |
| How well the tanker's thrusters use propellant | 295 s | 285 to 305 | Our choice | Same class of engine as Webb's |
| Distance between the two balance points | 4.6 m | 3.5 to 6 | Our choice | Webb's own balance point is not public. 4.6 m moves the shared point by 1 m |
| Push coefficient of the tanker | 1.3 ratio | 1.1 to 1.6 | Our choice | Partly mirrored, partly scattered |
| Share of sunlight the shield does not mirror | 0.2 ratio | 0.1 to 0.4 | Follows from a push coefficient of 1.6 to 1.9 | Only this share twists Webb when the balance point moves straight towards the Sun |
| Average tilt of Webb away from the Sun line | 20 degrees | 5 to 35 | Our choice | Webb may tilt from -5 to 45 degrees (Menzel et al. 2023). The mix of targets sets the average |
| Lever arm of the small thrusters | 1.5 m | 1 to 2 | Our choice | About half the width of the spacecraft body |
| Lost in hoses and venting at each transfer | 1.5 % | 0.5 to 3 | Our choice | No flight figure for hydrazine at this scale found |
| Electric power the tanker needs while attached | 450 W | 300 to 700 | Our choice | Heaters, computer, radio, pointing |
| Solar cell efficiency when new | 0.295 ratio | 0.28 to 0.32 | Usual triple junction range | Not a chosen product |
| Solar panel loss a year | 2 % | 1 to 3 | Our choice | Radiation at L2 |
| Share of the panel covered by working cells | 0.8 ratio | 0.7 to 0.9 | Our choice | Gaps, wiring and heat losses |
| Effective emissivity of the tanker's blankets | 0.02 ratio | 0.01 to 0.05 | Our choice | Real blankets with seams are worse than samples |
| How well a small Hall thruster uses xenon | 1,500 s | 1,300 to 1,700 | Usual range for a 600 W Hall thruster | Not a chosen product |
| Push of a small Hall thruster | 39 mN | 30 to 42 | Usual range for a 600 W Hall thruster | Not a chosen product |

## Design

| Input | Value | Range used | Source | Why |
|---|---|---|---|---|
| Tanker mass while attached | 1,660 kg | 1,360 to 1,960 | tanker.py, line 'steering mass' | Empty tanker plus left-over liquid and half the steering fuel |
| Tanker body radius | 1.1 m | 0.9 to 1.3 | Our choice | Close to the drawn model and inside a 4.6 m fairing |
| Wobble the tanker may add | 3 mas | 1 to 4 | Our choice | Leaves most of the 6.6 mas limit to Webb |
| Tanker body length | 2.6 m | 2.2 to 3 | Our choice | Close to the drawn model |
| Tanker area that sunlight pushes on | 12 m2 | 6 to 20 | Our choice | Body plus small panels |
| Closing speed at contact | 2 cm/s | 1 to 5 | Our choice | Slow enough to be held by wheels and springs |
| Sideways miss at contact | 0.05 m | 0 to 0.15 | Our choice | Jaw capture range |
| Kept in reserve | 10 % | 5 to 20 | Our choice | A usual early-design reserve |
| Small electric pod that stays attached | 450 kg | 300 to 700 | Our choice | One thruster string and a spare, panels, xenon and a clamp |
| Pod area that sunlight pushes on | 6 m2 | 4 to 9 | Our choice | Body plus panels for a 600 W thruster |

## Unverified

| Input | Value | Range used | Source | Why |
|---|---|---|---|---|
| Oxidiser to hydrazine ratio, by mass | 0.95 ratio | 0.85 to 1.6 | Thruster family figure, 0.95 to 1.6 (National Research Council) | Webb's own ratio is not public. 133 kg and 168 kg at launch would give 0.79 if every drop went to the large thrusters |
| Spread of spacecraft failures, Weibull shape | 0.4521 ratio | exact or not varied | Castet and Saleh 2009 and 2010, doi.org/10.1016/j.ress.2009.10.001 | We could check only one printed point: 0.964 after 1.98 years. These two values give 0.962 |
| Spread of spacecraft failures, Weibull scale | 2,607 years | exact or not varied | Castet and Saleh 2009 and 2010, doi.org/10.1016/j.ress.2009.10.001 | 1,584 satellites near Earth. L2 and a robot tanker could be worse |
