# How the model was checked

Run `python3 -m pytest --cov` for the physics and `python3 -m pytest tests/browser` for the site. GitHub runs both on every push.

## Against published numbers

| What | Published | Ours | Difference |
|---|---|---|---|
| L2 position, model units | 1.01009043578556 (JPL) | the same to 11 decimals | under 10⁻¹¹ |
| Period of JPL's halo orbit with z = −0.0028169 | 3.09473 (JPL) | 3.09473 | under 1 part in 10⁹ |
| Its start position | JPL | ours | under 1 m |
| Its stability index | 690.73 (JPL) | 690.73 | under 1 part in 10⁷ |
| Width of Webb's orbit | about 771,000 km (Petersen 2019) | 772,090 km | 0.1% |
| Period of Webb's orbit | 180 days (Menzel et al. 2023) | 179.8 days | 0.1% |
| Yearly upkeep | about 0.9 m/s flown in early 2022, 2.5 m/s allowed (AAS 22-611) | 0.44 to 0.90 m/s, middle 0.65 | **Runs low.** See below |
| Sunlit area of the shield | 161 m² (flight dynamics papers) | 163 m² from 218,000 W | 1% |
| Satellites still working after 1.98 years | 0.964 (Castet and Saleh 2010) | 0.962 | 0.002 |
| Sobol shares of the Ishigami function | 0.314, 0.442, 0 | within 0.03 | |

The height of Webb's orbit (418,000 km) is an input, so it is not a check.

**Flown pace.** AAS 22-611, Table 6 lists four burns of 10.49, 8.78, 8.70 and 3.18 cm/s. Two other slots were skipped, so we count six 21 day cycles: 0.31 m/s in 126 days, or about 0.9 m/s a year. One of the four was made larger by a safe mode. Our model lets burns point anywhere, which Webb cannot do, so it should run low. It does.

## Against laws of nature

| Law | Test |
|---|---|
| The Jacobi constant never changes | Holds to 10⁻¹¹ over a lap, with and without sunlight |
| Flying forward then back returns to the start | Within 10⁻¹⁰ |
| Error growth keeps volume in phase space | Determinant 1 within 10⁻⁶, and growth rates come in pairs |
| Momentum is shared at contact | Exact |
| Exhaust carries away all its mass | The film integrates back to the mass fired, within 0.1% |

## Against a second method

| Short way | Long way |
|---|---|
| Rocket equation | 200,000 small time steps, within 10⁻⁶ |
| One-line propellant sum | Year by year with changing masses, within 2% |
| Linear error growth over 21 days | The full equations, within 1% |
| Linear push of sunlight | The full equations, within 2% |
| `upkeep_ratio` formula | The full simulation run for both masses, within 2% |
| Wheel unloading formula | A simulated random walk, within 35%. The short formula ignores overshoot |
| Parallel axis theorem | 400,000 random points |
| Strehl integral | The textbook limit for tiny wobbles, within 2% |
| Sliders on the site | Python, 300 random cases, within 10⁻¹² |

## Do the tests notice mistakes?

We broke the code on purpose in 14 places, one at a time. The tests caught 13. The miss was a wrong power in the moment of inertia. We added a test for it, and it now fails as it should. This was done by hand on 2 January 2027 and is not part of the automatic run.

## Not checked

- Nobody outside the project has reviewed the physics.
- No check against a full-force trajectory tool such as NASA's GMAT.
- No published figure was found for pointing with a docked tanker, so that part has no benchmark.
- The sunlight torque has no published value to compare with.
