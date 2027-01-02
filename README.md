# Webb, Refuelled

The James Webb Space Telescope explained for beginners in 15 lessons and 3D, plus a student concept for refuelling it with a robot tanker.

**Live site:** https://webb-refuelled.vercel.app

![The opening animation: the name forms from gold dots, with parts of the telescope at the sides](docs/intro.png)

## What you can explore

- **15 lessons**, each with a "Picture it first" example, a "Watch it happen" animation and a "Go deeper" section
- **3D scenes** of Webb and the tanker, with all 26 tanker parts explained
- **Unfold Webb yourself**, one step at a time
- **A three-minute film** of the whole idea
- **A spoken tour**
- **A research library** of 79 papers, several with plain-language guides
- **An engineering page** with sliders, charts, risks and the source of every input
- **Three design questions:** what carries the hydrazine, how the tanker deploys, and how it connects to Webb

Lesson topics: what Webb is for, launch, design challenges, the L2 orbit, the sunshield, materials, heat, unfolding, micrometeoroids, the cryocooler, the mirror, mirror alignment, pointing, propellant, and servicing future telescopes.

## Main result

Should a tanker refill Webb and leave, or stay attached and do the steering? Over 15 years a refill needs about 82 kg of propellant.

| Assumption | Steering needs this much more | Middle 80% of 200,000 runs |
|---|---|---|
| The pair needs the same yearly nudge as Webb alone (simple rule) | about 24% | 18 to 29% |
| Sunlight shoves the heavier pair about less, as our orbit model finds | about 7% | 0 to 15% |
| The same, but Webb's wheels also fill as fast as they can | about 33% | 17 to 62% |

- Fuel does not settle the question. Steering never opens a valve, but it makes Webb harder to turn and must keep working for 15 years.
- A small electric pod would need only about a fifth of the propellant. Nobody has tested its exhaust beside a telescope this cold.
- The biggest open question is shaking. No public data lets us answer it.

The orbit model uses the real Sun, Earth and Moon. Started from NASA's position for the real Webb, it is about 56 km off after 28 days, and it predicts the yearly upkeep that we measure from NASA's track.

This is a student model. It is not a flight design, and NASA has not reviewed it.

## The engineering model

```bash
pip install -r requirements.txt
python3 fuel.py                  # the main result
python3 tanker.py                # tanker mass, part by part
python3 -m webbmodel --check     # everything, compared with the saved results
```

It covers propellant, the L2 halo orbit, station-keeping, rendezvous, pointing, docking, power, heat, uncertainty, five servicing options and 14 risks.

| Read | For |
|---|---|
| [docs/METHOD.md](docs/METHOD.md) | Equations, assumptions, code layout and limits |
| [docs/VALIDATION.md](docs/VALIDATION.md) | Checks against JPL, NASA papers and conservation laws |
| [docs/PARAMETERS.md](docs/PARAMETERS.md) | Every input with unit, range, source and reason |
| [docs/RISKS.md](docs/RISKS.md) | The risk register |

## Tests

```bash
pip install -r requirements-dev.txt
python3 -m pytest --cov                                   # physics, about half a minute
npm install --prefix .axe axe-core@4.14.1                 # once, for the accessibility check
python3 -m playwright install chromium firefox webkit     # once
python3 -m pytest tests/browser                           # the real site in a real browser, about 4 minutes
```

## Run the site

```bash
cd site && python3 -m http.server    # then open http://localhost:8000
```

It works with no internet: the 3D library and fonts are in `site/lib/`.

## Change the words

Lesson text is in `content/lessons/`, one file per lesson. Change the words between the quotes, then rebuild the page:

```bash
pip install -r requirements-dev.txt   # once
python3 src/build.py                  # writes site/index.html and site/parts/
```

A missing quote stops the build and names the file and line. Never edit `site/index.html` or `site/parts/` themselves: the next build overwrites them.

Vercel puts every push to `main` on the live site. GitHub runs the tests on every push.

Built with HTML, CSS, JavaScript, three.js and Canvas, with Python for the build and the calculations.

## What is where

| Path | What it is |
|---|---|
| `site/` | The finished website. `index.html` is the first page. `parts/` holds the other pages with their scripts, fetched when one is opened |
| `content/` | The words: lessons, tanker parts, reading list and paper guides |
| `src/build.py` | Puts the page together. `panels.py` lays out the hexagons, `papers.py` reads the library |
| `src/templates/` | The page's HTML. The refuelling pages are in `refuelling/` |
| `src/css/`, `src/js/`, `src/art/` | Styles, scripts and the engraved drawings. In `js/`, `core/` comes with the first page and each other folder with its pages |
| `webbmodel/` | The engineering model |
| `fuel.py`, `tanker.py` | The main result and the tanker's mass |
| `tests/` | Physics tests, and browser tests in `tests/browser/` |
| `docs/` | Method, checks, inputs, risks and saved results |
| `NUMBERS.md` | The key numbers to check by hand |
| `site/lib/` | Bundled 3D library and fonts |
| `tools/` | How NASA's 3D model and the textures were prepared. `intro_parts.py` renders the intro's six parts. `lesson_pictures.py` renders the 3D pictures in `site/scenes/` that the lesson animations move. `compress_model.mjs` packs the 3D model and checks that its shape is unchanged. The older scripts have paths that need changing |

Main scripts: `space.js` (3D kit), `animations/` (one scene per lesson, by chapter), `intro.js` (opening animation), `sound.js` (every sound on the site), `tanker-scenes.js` and `tanker-apart.js` (the tanker in 3D), `charts.js` (charts and sliders).

## Author and credits

By **Rudraksha Singh Rathore**, Vellore Institute of Technology. Claude, an AI assistant, wrote much of the code and helped with the text.

- Positions of the real Webb (`webbmodel/data/`): NASA JPL Horizons.
- Lesson animations: Webb, Earth and the Moon are NASA's model and maps, rendered by us. The star and the background galaxies are real Webb photos (NASA, ESA, CSA, STScI). The rocket, cooler, thruster and other lab parts are our own simplified models.
- Webb 3D model and Earth images: NASA. NASA has not reviewed or endorsed this project. The tanker is a concept, not a real spacecraft.
- Mars, Jupiter, Saturn, Venus and Neptune maps: NASA 3D Resources.
- Moon map: [CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/), NASA's Scientific Visualization Studio (Ernie Wright, Noah Petro), from Lunar Reconnaissance Orbiter data.
- Lesson photos (`site/photos/`): NASA, with partners ESA, CSA and STScI where named. Each photo's credit is under it, and in its lesson file.
- Spoken tour and the voice in the film: made with ElevenLabs.
- Bundled libraries and fonts, with their licences in `site/lib/`: three.js (MIT), the meshoptimizer decoder (MIT), and Instrument Serif, Instrument Sans, Doto and Barlow (SIL Open Font License).

The code is under the [MIT licence](LICENSE). Pictures, voice, libraries and paper abstracts keep their own terms, listed there.
