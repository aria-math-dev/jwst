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
| The real Webb after 7, 14, 21 and 28 days | NASA's track, from 1 March 2023 | 3, 13, 29, 56 km off | Without the Moon: 52,392 km after 28 days |
| Yearly upkeep, a burn every 42 days | 1.4 m/s, read from NASA's track for late 2023 | 1.1 to 2.1 m/s, middle 1.5 | Inside the range |
| Yearly upkeep, a burn every 21 days | about 0.8 m/s in early 2022 (AAS 22-611) | 0.7 to 1.2 m/s, middle 1.0 | Inside the range |
| Closest burn direction to the anti-Sun line | 37 degrees, from Petersen 2019 | 38, 47 and 37 degrees for the real burns | 1 degree |
| Sunlit area of the shield | 161 m² (flight dynamics papers) | 163 m² from 218,000 W | 1% |
| Satellites still working after 1.98 years | 0.964 (Castet and Saleh 2010) | 0.962 | 0.002 |
| Sobol shares of the Ishigami function | 0.314, 0.442, 0 | within 0.03 | |

The height of Webb's orbit (418,000 km) is an input, so it is not a check.

**How fair is the upkeep check?** The error sizes come from the 23 weeks with no burn. The burns were not used to set anything, so they test the model. It is still one telescope and five months.

**Early 2022.** AAS 22-611, Table 6 lists four burns of 10.49, 8.78, 8.70 and 3.18 cm/s from 16 February, and expects the next on 13 July. That is 0.31 m/s in 147 days, or about 0.8 m/s a year. An earlier version of this page said 0.9, from a shorter count of days.

**Spring and summer 2023.** A rougher fit to positions 20 days apart gave larger burns, 19 to 30 cm/s. With those included, the year would come to about 1.9 m/s. That fit was done by hand, is less certain, and is not in the code.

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
| Linear error growth and sunlight on real dates, 30 days | The full equations, within 1% |
| Wheel unloading formula | A simulated random walk, within 35%. The short formula ignores overshoot |
| Parallel axis theorem | 400,000 random points |
| Strehl integral | The textbook limit for tiny wobbles, within 2% |
| Sliders on the site | Python, 300 random cases, within 10⁻¹² |

## Do the tests notice mistakes?

We broke the code on purpose in 22 places, one at a time. The tests caught 18 at first. We added tests for the four misses, and all four now fail as they should. This was done by hand on 2 January 2027 and is not part of the automatic run.

## Not checked

- Nobody outside the project has reviewed the physics.
- No check against another trajectory tool such as NASA's GMAT. NASA's track of Webb stands in for it.
- No published figure was found for pointing with a docked tanker, so that part has no benchmark.
- The sunlight torque has no published value to compare with.
