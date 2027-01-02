# Where each number comes from

This is the short list to check by hand. All inputs of the engineering model, with ranges, are in [docs/PARAMETERS.md](docs/PARAMETERS.md).

Before you quote a number, open its source and find the line yourself. Tick it once you have.

| Checked | Number | Value | Where to look | How sure |
|---|---|---|---|---|
| [ ] | Orbit upkeep | 2.5 m/s a year | Manuscript, Table II ("rsk"), which cites [AAS 22-611](https://ai-solutions.com/wp-content/uploads/2022/09/AAS-22-611-JWST-Ops.pdf) and [AAS 22-610](https://ntrs.nasa.gov/citations/20220010207). AAS 22-611, page 16: 26.5 m/s for 10.5 years, which the paper itself gives as 2.5 m/s a year. Its Table 5 says 26.0, which also rounds to 2.5 | NASA figure |
| [ ] | Fuel efficiency of Webb's large thrusters | 288.5 s | Manuscript, Table II ("SCAT Isp"). The middle of 272 to 305 s, from [Menzel et al. 2023](https://doi.org/10.1088/1538-3873/acbb9f) | Midpoint is our choice |
| [ ] | Wheel unloading | 0.14 kg a year | Manuscript: search for "nominal unloading" | Calculated, not measured |
| [ ] | Webb's mass | 6,050 kg | Manuscript, Table II ("m0, load"): 6,161 kg at launch with 301 kg of fuel, from Menzel et al., Table 4. We took off some used fuel and rounded | Approximate. 100 kg changes the answer by under 2% |
| [ ] | Tanker mass while attached | 1,660 kg | Run `python3 tanker.py`, line "steering mass". 1,585 kg empty, about 26 kg left over, about 51 kg of steering fuel on average | **Weakest number.** Empty could be 1,310 to 1,860 kg |
| [ ] | Extra wheel unloading if the tanker stays on | about 3 kg over 15 years with mixed targets, about 22 kg at worst | `webbmodel/pointing.py`, `twist` and `unloading` | **Rough.** Webb's balance point is not public. It was 16 kg in an earlier, simpler sum |
| [ ] | Mass of the second arm | 52 to 77 kg | FREND: [Jackson et al. 2020](https://core.ac.uk/download/492524902.pdf), section 1 (Introduction), 78 kg. STAARK: [ASTRA 2023](https://robotics.estec.esa.int/ASTRA/Astra2023/2023%20PAPERS/71_Dentler_STAARK%20-%20Affordable%20and%20Mission-Agnostic%20Robotic%20Arm.pdf), search for "40". That site did not open on 1 January 2027. Second source: a smaller STAARK model is listed at [25 to 35 kg](https://satsearch.co/products/redwirespace-staark-leo-s10-robotic-arm) | Checked against real arms |
| [ ] | Mass of tools, reels, meters, springs, electronics | 65 to 91 kg | `tanker.py`, the list called `NEW` | **Guesses** |
| [ ] | Spare and stuck liquid, jets and helium | 21 to 32 kg | `tanker.py`. 3 to 6% of all liquid stays stuck. The [Lynx study](https://arxiv.org/pdf/1809.09642) assumes 5%: see its ground rules table, section 10.0 Propulsion, "Residual propellant" | 5% is sourced. Jets (5 to 15 kg), helium (2 to 6) and hoses (1 to 3) are **guesses** |
| [ ] | Total at launch | 1,520 to 2,110 kg | Run `python3 tanker.py`, line "at launch" | Lighter than Euclid (1,988 kg) in about three quarters of runs |
| [ ] | Tanker thruster efficiency | 295 s | Our assumption, for the same kind of engine | Assumption |
| [ ] | Result by the simple rule: steering needs about 24% more fuel | 101 against 82 kg over 15 years | Run `python3 fuel.py` | 18 to 29% in the middle 80% of runs. It was 21% before the tanker got heavier |
| [ ] | Result with sunlight and wheels worked in | about 7% more, or about 33% more at worst | Run `python3 fuel.py`. Method: [docs/METHOD.md](docs/METHOD.md), sections 3 and 6 | **Rests on how much of the leftover pushing in NASA's track is real.** Middle 80%: 0 to 15%, and 17 to 62% |
| [ ] | Shadow on Webb's solar panel | 3% at worst | Rays traced on NASA's 3D model at tilts from -5 to +45 degrees. The first wing layout gave 11 to 25% | Right for this model. The tanker is our drawing |

An earlier version added about 80 kg that nobody could explain. It was replaced by the named items above on 1 January 2027. The 24% did not change.

## What the result leaves out

- Whether the tanker shakes Webb too much for sharp pictures.
- The 24% leaves out extra wheel unloading, and assumes a heavier pair needs the same yearly nudge. The engineering model covers both.
- Whether a tanker built for near Earth lasts 15 years at L2.
