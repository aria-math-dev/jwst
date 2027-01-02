# Strict review, 2 January 2027

Written by Claude, the AI that also wrote most of the code. **So this is not an independent review.** A lecturer or engineer should repeat it.

## Ratings

"Before" is commit 2f93a81. Each score says what it rests on.

| What | Target | Before | Now | Why |
|---|---|---|---|---|
| Originality and concept | 9.5 | 8.5 | 8.5 | The question is fresh. No new idea was added here, apart from the electric pod comparison |
| Scientific accuracy | 9.5 | 7 | 8 | Inputs are sourced and labelled. 27 of 58 are still our own assumptions or design choices |
| Mathematical modelling | 9.5 | 5.5 | 8 | Uncertainty, sensitivity and convergence are tested. Ranges for the guessed inputs are judgement |
| Orbital mechanics | 9 | 2 | 7 | Matches JPL's database. No Moon, no real dates, no limits on burn direction, and a closed halo in place of Webb's quasi-halo |
| Computational engineering | 9 | 5 | 8 | Ten small modules, checked inputs, a second method behind each shortcut |
| Research quality | 9.5 | 6 | 7.5 | The model changed the project's main result and says why. Nobody outside has reviewed it |
| Software architecture | 9 | 5 | 7 | Physics is now separate from the site. `src/build.py` still assembles the older pages with find-and-replace |
| Code quality | 9 | 4.5 | 6.5 | The new Python is typed and linted. The older site code still has very long lines |
| 3D visualisation | 9.5 | 8.5 | 8.5 | Unchanged, apart from a quieter failure when 3D is off |
| Interface | 9.5 | 8 | 8.5 | New charts and sliders, keyboard route, no serious accessibility faults found. Not tried by real users |
| Testing and validation | 9 | 3 | 8.5 | 72 physics tests with 98% coverage, and the site in three browsers. No full-force orbit tool to compare with |
| Performance and reliability | 9 | 7.5 | 8 | About 0.2 MB of page after compression, and no outside requests. Not measured on a real phone |
| Documentation | 9.5 | 6.5 | 8.5 | Method, checks, inputs and risks. Source pages still need checking by hand |
| Reproducibility | 9.5 | 6 | 9 | One command recomputes everything, and GitHub gets the same numbers on another computer |
| Portfolio value | 9.5 | 8 | 9 | A working site, a tested model, and an honest account of its limits |
| **Average** | **9 to 9.5** | **6.1** | **8.0** | |

**The 9 to 9.5 target is not met.** The gap is mostly things more code from us cannot fix: outside review, unpublished facts about Webb, and a professional orbit tool.

## Ready for what?

| Use | Rating | Why |
|---|---|---|
| Undergraduate research project | 9 | Goes well past what a first-year project needs |
| Technical portfolio | 9 | See above |
| Educational science platform | 8.5 | Not yet tested with learners |
| Preliminary aerospace research | 5.5 | Good questions and a first answer. Needs a real orbit model, a vibration study and review |
| Industry-grade scientific software | 4 | No outside verification, no requirements trail, one maintainer |
| Flight-ready spacecraft design | 0 | It is not a design. Nobody should treat it as one |

## What changed in the science

1. **The main result is now a range.** The old "24% more, or 44% with wheel unloading" assumed a heavier pair needs the same yearly nudge as Webb. The orbit model says it needs less. The gap is about 5%, or about 32% if the wheels fill as fast as they can.
2. **Weight hardly matters in the middle case.** What matters is where Webb points and how much light the tanker catches.
3. **NASA's allowance is generous.** Webb flew at about 0.9 m/s a year in early 2022, against 2.5 allowed.
4. **Reaching the orbit is nearly free. Meeting Webb is not.** One day behind is about 26,000 km.
5. **Slow shaking is the danger,** near 1 shake a second.

## Faults found and fixed

- Icons were missing from all ten paper guides, because their links pointed at names that did not exist.
- The unfolding scene threw an error in browsers without 3D graphics. It now only shows its note.
- Text contrast was too low in several places.
- Pages had no main landmark and no top heading, and the menu could not be skipped by keyboard.
- Constants were typed separately in `fuel.py` and `tanker.py`.

## How far each phase of the brief got

| Phase | State | Missing |
|---|---|---|
| 1 Audit | Done | |
| 2 Propellant and uncertainty | Done | Input ranges are not fitted to data, because none is public |
| 3 Orbit | Mostly | Quasi-halo, Moon, real dates, burn limits |
| 4 Structure and pointing | Partly | Bending modes and sloshing. No public data |
| 5 Heat and power | Partly | Energy balances only. Parts reliability is one curve for whole satellites |
| 6 Trade study | Done | Cost is not compared |
| 7 Risks | Done | Scores are our judgement |
| 8 Architecture | Partly | Older site code was left alone to avoid breaking it |
| 9 Interface | Done | 3D scenes were not changed |
| 10 Tests | Done | Edge and Safari were not run themselves. Chromium and WebKit are their engines |
| 11 Documents | Done | |
| 12 Deployment | Done | Real phones |

## Open engineering risks

The five highest: pointing (16), propellant transfer (15), docking fit (12), optical contamination (12), and propellant compatibility (10). See [RISKS.md](RISKS.md).

## What to do next, in order

1. **Ask a lecturer** in orbital mechanics or structures to attack METHOD.md, sections 2 and 3. Start with the 8% sunlight figure.
2. **Check the sources by hand** in NUMBERS.md and tick the rows.
3. **Fly the same orbit in GMAT,** NASA's free trajectory tool, with the Moon and real dates.
4. **Add Webb's burn direction limits.** This should close most of the gap between our upkeep and the flown pace.
5. **Build a two-body bending model** once any figure for Webb's stiffness can be found.
6. **Move the older pages out of find-and-replace** in `src/build.py`, one page at a time.
