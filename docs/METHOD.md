# Method

This is a student feasibility model. It compares ideas and shows what matters. It is not a flight dynamics, finite-element, thermal or gas-flow analysis, and NASA has not reviewed it.

Inputs: [PARAMETERS.md](PARAMETERS.md). Risks: [RISKS.md](RISKS.md). Checks: [VALIDATION.md](VALIDATION.md). Strict review: [REVIEW.md](REVIEW.md).

## 1. Propellant: `webbmodel/fuel.py`

A burn of speed change Δv (m/s) on a craft of mass m (kg) uses

$$ \Delta m = m\,\left(1 - e^{-\Delta v/(I_{sp} g_0)}\right) $$

- **Refill:** m is Webb, and the specific impulse is Webb's.
- **Steer:** m is Webb plus the tanker, and the specific impulse is the tanker's.
- **Wheels:** both add propellant for slowing the reaction wheels.
- **Two liquids:** for an oxidiser to hydrazine ratio r, a burn of Δm needs Δm/(1+r) of hydrazine and the rest of oxidiser. Wheel unloading uses hydrazine only.
- **What must be loaded:** used × (1 + reserve) ÷ (1 − hose loss) ÷ (1 − residual).
- **Changing mass:** `yearly` burns one year at a time and updates every mass. It agrees with the one-line formula within 2%.
- **Break-even:** for small burns, an attached craft ties with a refill when its mass is Webb's × (Isp of tanker ÷ Isp of Webb − 1). That is about 136 kg.

## 2. Orbit: `webbmodel/orbit.py`

The circular restricted three-body problem, turning with the Sun and Earth. Lengths are in au and μ = 3.0542 × 10⁻⁶:

$$ \ddot x - 2\dot y = \partial_x U,\quad \ddot y + 2\dot x = \partial_y U,\quad \ddot z = \partial_z U,\qquad U = \tfrac12(x^2+y^2) + \frac{(1-\mu)(1-\beta)}{r_1} + \frac{\mu}{r_2} $$

- **Sunlight:** its push falls with distance squared, like gravity, so it only weakens the Sun by a fixed share β = (push ÷ pull) = 3.7 × 10⁻⁵ for Webb. A heavier pair has a smaller β.
- **Integration:** Dormand-Prince order 8, relative tolerance 10⁻¹².
- **Finding the halo orbit:** Newton's method on (x₀, v_y0) until the path crosses y = 0 at a right angle half a lap later. Height 418,000 km, from Petersen 2019.
- **Stability:** the largest eigenvalue of the one-lap error matrix (monodromy matrix).
- **Holding the orbit:** every 21 days, one burn removes the growing part of the error along the cheapest direction (the Floquet mode method). Errors: tracking, burn size, sunlight changes, and pushes from wheel unloading. Errors are followed linearly.
- **Effect of a heavier craft:** tracking errors do not depend on mass. Sunlight and unloading pushes shrink as 1/m. Independent errors add as squares:

$$ \frac{\Delta v(\text{pair})}{\Delta v(\text{Webb})} = \sqrt{\frac{a^2 + (b^2 + c^2 n)\,(m_W/m)^2}{a^2+b^2+c^2}} $$

  with a for tracking, b for sunlight, c for unloading, and n for how many times more often the wheels are emptied. The sizes of a, b and c come from the simulation.
- **Getting there:** the stable manifold is followed back towards Earth.
- **Meeting Webb:** a two-burn transfer in the full equations.

Webb really flies a quasi-halo orbit, not a closed halo.

## 3. Pointing: `webbmodel/pointing.py`

- **Balance point and inertia:** two rigid bodies and the parallel axis theorem.
- **Sunlight torque:** the tanker docks on the Sun side, so the balance point moves straight towards the Sun. The mirrored part of the push still passes through it. Only the absorbed share twists the pair. Light on the tanker itself twists the other way. We add the two sizes, which is the worst case.
- **Wheel unloading:** two limits. "Steady" means every target twists the same way. "Mixed" means the direction is random for each day-long visit, so the stored spin is a random walk.
- **Shaking:** rigid-body motion, passed through Webb's 1 Hz soft mount with 0.5% damping.
- **Sharpness:** the Strehl ratio comes from integrating the transfer function of a round mirror.

## 4. Power and warmth: `webbmodel/heat.py`

Energy balances, a cos⁶ exhaust shape, and a Weibull curve for satellite failures.

## 5. Uncertainty: `webbmodel/montecarlo.py`

- 200,000 runs with seed 7. Each input is drawn from the range in PARAMETERS.md. Triangular ranges are used where we have a central value, and uniform ranges where we only have limits.
- Repeating the full run with 12 other seeds moves the middle answer by about 0.01 percentage points.
- Sensitivity: first-order and total Sobol shares (Saltelli 2010, Jansen 1999).
- Three cases:

| Case | Same yearly nudge as Webb alone? | Wheels | Steering needs this much more than refilling |
|---|---|---|---|
| simple | Yes | As today | 23% (18 to 29%) |
| full | No, from the orbit model | Mixed targets | 5% (−1 to 14%) |
| worst | No, from the orbit model | Every target twists the same way | 32% (16 to 61%) |

With every input at its central value, the simple case gives 24%, which is the figure used elsewhere on the site.

**The 5% rests mostly on one assumption:** that surprises in the sunlight push (8%, our guess) matter more than tracking errors. If tracking errors dominated instead, the answer would move back towards 24%.

## 6. What is left out

- The Moon, other planets, and the oval shape of Earth's orbit
- Limits on where Webb may point its burns. Petersen 2019 says poor directions can cost two to three times as much
- Sloshing liquid, bending modes, and the steering mirror's own corrections
- Gas bouncing round the shield, and a real thermal network
- How the tanker and Webb would share control
- Cost, schedule and permission

## Code layout

| File | Job |
|---|---|
| `webbmodel/params.py` | Every input with unit, range, kind, source and reason |
| `webbmodel/fuel.py`, `orbit.py`, `pointing.py`, `heat.py` | One subject each. No site code |
| `webbmodel/montecarlo.py`, `trade.py`, `risks.py` | Uncertainty, the five options, the risk register |
| `webbmodel/__main__.py` | Runs all of it and writes `docs/results.json`, `PARAMETERS.md` and `RISKS.md` |
| `src/model_page.py`, `model_ui.js` | The engineering page. Reads only `docs/results.json` |
| `src/model.js` | The sum behind the sliders, tested against Python |

## Do it again yourself

```bash
pip install -r requirements.txt
python3 -m webbmodel --check     # about 20 seconds: recomputes everything and compares it with docs/results.json
```

## References

Full links are in PARAMETERS.md.

- Menzel et al. 2023, The Design, Verification, and Performance of the James Webb Space Telescope
- AAS 22-611 and AAS 22-610, Webb's flight dynamics in the first months
- Petersen 2019, L2 Station Keeping Maneuver Strategy for the James Webb Space Telescope
- Karpenko, King, Dennehy and Ross 2018, Agility Analysis of the James Webb Space Telescope
- Rigby et al. 2023, and Beichman et al. 2014, on pointing stability
- JPL Solar System Dynamics, Three-Body Periodic Orbits database
- Castet and Saleh 2009 and 2010, on satellite reliability
- Saltelli et al. 2010 and Jansen 1999, on sensitivity estimators
