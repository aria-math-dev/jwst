# Risk register

Written by `python3 -m webbmodel` from `webbmodel/risks.py`. Do not edit by hand.

Scores are severity times likelihood, each from 1 to 5. They are our own judgement, not statistics.

Severity: 1 = small nuisance, 2 = some observing time lost, 3 = servicing fails, webb unharmed, 4 = webb permanently worse, 5 = webb lost.

Likelihood: 1 = very unlikely, 2 = unlikely, 3 = possible, 4 = likely, 5 = expected unless fixed.

## R05 Pointing: 16 (4 x 4)

- **What:** Shaking from the tanker blurs pictures
- **Then:** Long exposures lose sharpness while it stays attached
- **Plan:** Switch off wheels and pumps during exposures, soft mounts, and a test on the ground with a stand-in for Webb
- **Evidence:** Limit of about 6.6 mas per axis, 1 mas measured: Beichman et al. 2014 and Rigby et al. 2023
- **Still unknown:** Webb's real bending modes. Our sum treats it as rigid apart from one soft mount
- **Tested in:** `webbmodel/pointing.py`, `allowed_force`

## R02 Propellant transfer: 15 (5 x 3)

- **What:** A valve closed by hand on Earth will not open, or will not close again
- **Then:** A steady leak that empties a tank and pushes Webb off course
- **Plan:** Practise on a full copy. Close and cap behind the valve. If the cap will not come off, stop and steer instead
- **Evidence:** NASA practised valve work on the Space Station, and cancelled the follow-up mission OSAM-1 in 2024
- **Still unknown:** Where Webb's valves are and how they are locked

## R01 Docking fit: 12 (3 x 4)

- **What:** The jaws do not fit Webb's launch ring, or something is in the way
- **Then:** The tanker cannot hold on and goes home unused
- **Plan:** Get the real ring drawings first. Survey Webb up close from a distance before any contact
- **Evidence:** The ring is named in Menzel et al. 2023, Table 3. No public drawing of it was found
- **Still unknown:** Ring size, edge shape, leftover bolts and blankets

## R08 Optical contamination: 12 (4 x 3)

- **What:** Exhaust or leaked liquid freezes onto cold mirrors
- **Then:** Dimmer pictures for good
- **Plan:** All braking ends 5 m out. Keep every jet and vent on the Sun side, where the shield blocks the view to the mirrors
- **Evidence:** Cold side at or below 55 K: Menzel et al. 2023
- **Still unknown:** Gas that bounces or drifts around the edge of the shield. Not modelled
- **Tested in:** `webbmodel/heat.py`, `film`

## R03 Propellant compatibility: 10 (5 x 2)

- **What:** Seals or metals react slowly with hydrazine or the oxidiser, or the two liquids meet
- **Then:** A leak or a fire in the line
- **Plan:** One liquid at a time, separate lines, couplings that cannot fit the wrong valve. Use only materials with long soak tests
- **Evidence:** US Air Force soak tests and the papers listed on the materials page
- **Still unknown:** Which seal materials sit inside Webb's own valves after decades

## R04 Pressure: 10 (5 x 2)

- **What:** Filling squeezes the trapped gas in Webb's tanks past their limit
- **Then:** A burst tank
- **Plan:** Pump slowly with a pressure stop and a flow limit. Leave part of the tank empty
- **Evidence:** Maximum pressure of 350 psi: Menzel et al. 2023, section 4.1
- **Still unknown:** Gas volume left in the tanks today

## R10 Autonomy: 10 (5 x 2)

- **What:** The tanker misreads a picture and keeps going
- **Then:** It hits Webb
- **Plan:** Stop points that need a yes from Earth. Separate collision sensor with the right to abort
- **Evidence:** A signal takes about 5 seconds each way
- **Still unknown:** How glare from the silver shield looks to cameras and laser sensors

## R11 Communications: 9 (3 x 3)

- **What:** The tanker blocks Webb's antenna, or its own link drops
- **Then:** Lost contact during a critical step
- **Plan:** Check the view of the dish at every angle. Every step must be safe if the link stops
- **Evidence:** Webb talks to Earth through one steerable dish on the Sun side
- **Still unknown:** Exact dish position against the docked tanker

## R12 Space environment: 9 (3 x 3)

- **What:** Radiation, dust hits or static wear out parts sooner than planned
- **Then:** The tanker fails while attached and becomes dead weight
- **Plan:** Spare units for anything critical, and a spring release that works without power
- **Evidence:** In 2022 one dust hit on Webb's mirror was larger than the team had planned for
- **Still unknown:** Parts life at L2 for a robot this complex

## R06 Balance: 8 (2 x 4)

- **What:** Sunlight twists the pair more, so the wheels fill faster
- **Then:** More wheel unloading, more propellant, and limits on where Webb can look
- **Plan:** Turn the tanker's own panels to balance the push. Plan targets so the twists cancel
- **Evidence:** 95 N m s of storage: Menzel et al. 2023, section 4.5.1
- **Still unknown:** Webb's real balance point and how its shield mirrors light
- **Tested in:** `webbmodel/pointing.py`, `twist`

## R07 Contact: 8 (4 x 2)

- **What:** The tanker arrives too fast or off centre
- **Then:** A hard knock spins Webb or damages the ring
- **Plan:** Arrive below 2 cm/s on springs. Back away by default if anything looks wrong
- **Evidence:** Our docking sum: 5 cm/s and 15 cm off centre still uses only about a tenth of the wheel storage
- **Still unknown:** How the ring and body flex on contact
- **Tested in:** `webbmodel/pointing.py`, `docking`

## R13 Long life: 8 (4 x 2)

- **What:** The tanker stops working before 15 years are up
- **Then:** Webb is left carrying 1.6 tonnes it cannot steer
- **Plan:** Keep enough of Webb's own propellant to take over. Design the release to work last of all
- **Evidence:** About 9 in 10 satellites near Earth still work after 15 years (Weibull fit, see parameters)
- **Still unknown:** Docking craft are newer and more complex than the satellites in that count
- **Tested in:** `webbmodel/heat.py`, `survives`

## R14 Orbit: 8 (4 x 2)

- **What:** A missed correction lets the pair drift
- **Then:** More propellant to return, or a lost orbit
- **Plan:** Two independent ways to fire, with Webb as backup
- **Evidence:** An error grows 2.3 times in 21 days in our orbit model
- **Still unknown:** How Webb's own computer would react to outside pushes
- **Tested in:** `webbmodel/orbit.py`, `Halo.e_fold_days`

## R09 Thermal contamination: 4 (2 x 2)

- **What:** Heat from the tanker warms the shield or the telescope
- **Then:** A small rise in background light
- **Plan:** Keep the tanker in the shadow of the shield's Sun side and wrap it well
- **Evidence:** Our sum: under 0.1% more heat on the Sun side
- **Still unknown:** Glow reaching the cold side past the shield's edges
- **Tested in:** `webbmodel/heat.py`, `warmth_on_shield`
