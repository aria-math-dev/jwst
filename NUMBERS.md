# Where each number comes from

Before you quote a number, open its source and find the line yourself. Tick it once you have.

| Checked | Number | Value | Where it comes from | How sure |
|---|---|---|---|---|
| [ ] | Orbit upkeep | 2.5 m/s a year | NASA budget: AAS 22-610 and AAS 22-611, both cited in the manuscript | NASA figure |
| [ ] | Fuel efficiency of Webb's large thrusters | 288.5 s | Manuscript: midpoint of 272 to 305 s (Menzel et al.) | Midpoint is our choice |
| [ ] | Wheel unloading | 0.14 kg a year | Manuscript: nominal unloading rate | Calculated, not measured |
| [ ] | Webb's mass | 6,050 kg | Rounded. Manuscript: 6,161 kg at launch, with 301 kg of fuel | Approximate. 100 kg changes the answer by under 2% |
| [ ] | Tanker mass | 1,660 kg | Our estimate: the first 1,450 kg plus about 210 kg for the second arm, tools, reels and meters (`tanker.py`). 1,310 to 1,860 kg empty | **Weakest number** |
| [ ] | Mass of the second arm | 52 to 77 kg | DARPA's FREND arm is 78 kg (Jackson et al. 2020). STAARK's limit is 40 kg without a gripper (ASTRA 2023) | Checked against real arms |
| [ ] | Mass of tools, reels, meters, springs, electronics | 65 to 91 kg | `tanker.py` | **Guesses** |
| [ ] | Allowance for spare fuel, gas and trapped liquid | About 80 kg | The first launch total was this much more than its rows | **Not traced yet** |
| [ ] | Total at launch | 1,580 to 2,160 kg | `tanker.py` | Lighter than Euclid (1,988 kg) in about two thirds of runs |
| [ ] | Tanker thruster efficiency | 295 s | Our assumption, for the same kind of engine | Assumption |
| [ ] | Result: steering needs about 24% more fuel | 101 against 82 kg over 15 years | `fuel.py` | 18 to 30% in the middle 80% of runs. It was 21% before the tanker got heavier |
| [ ] | Shadow on Webb's solar panel | 3% at worst | Rays traced on NASA's 3D model at tilts from -5 to +45 degrees. The first wing layout gave 11 to 25% | Right for this model. The tanker is our drawing |

## What the result leaves out

- Whether the tanker shakes Webb too much for sharp pictures.
- Extra wheel unloading, because the balance point moves. Up to about 16 kg over 15 years in our rough estimate.
- Whether a tanker built for near Earth lasts 15 years at L2.
