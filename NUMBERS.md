# Where each number comes from

Before you quote a number, open its source and find the line yourself. Tick it once you have.

| Checked | Number | Value | Where it comes from | How sure |
|---|---|---|---|---|
| [ ] | Orbit upkeep | 2.5 m/s a year | NASA budget: AAS 22-610 and AAS 22-611, both cited in the manuscript | NASA figure |
| [ ] | Fuel efficiency of Webb's large thrusters | 288.5 s | Manuscript: midpoint of 272 to 305 s (Menzel et al.) | Midpoint is our choice |
| [ ] | Wheel unloading | 0.14 kg a year | Manuscript: nominal unloading rate | Calculated, not measured |
| [ ] | Webb's mass | 6,050 kg | Rounded. Manuscript: 6,161 kg at launch, with 301 kg of fuel | Approximate. 100 kg changes the answer by under 2% |
| [ ] | Tanker mass | 1,450 kg | Our estimate. The site gives 1,100 to 1,650 kg empty | **Weakest number** |
| [ ] | Tanker thruster efficiency | 295 s | Our assumption, for the same kind of engine | Assumption |
| [ ] | Result: steering needs about 21% more fuel | 99 against 82 kg over 15 years | `fuel.py` | 14 to 28% in the middle 80% of runs |
| [ ] | Shadow on Webb's solar panel | 3% at worst | Rays traced on NASA's 3D model at tilts from -5 to +45 degrees. The first wing layout gave 11 to 25% | Right for this model. The tanker is our drawing |

## What the result leaves out

- Whether the tanker shakes Webb too much for sharp pictures.
- Extra wheel unloading, because the balance point moves. Up to about 14 kg over 15 years in our rough estimate.
- Whether a tanker built for near Earth lasts 15 years at L2.
