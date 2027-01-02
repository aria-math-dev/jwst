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
- **Three design questions:** what carries the hydrazine, how the tanker deploys, and how it connects to Webb

Lesson topics: what Webb is for, launch, design challenges, the L2 orbit, the sunshield, materials, heat, unfolding, micrometeoroids, the cryocooler, the mirror, mirror alignment, pointing, propellant, and servicing future telescopes.

## Main result

A tanker that stays attached and steers Webb needs about **24% more fuel** than refilling it (101 kg against 82 kg over 15 years), and never opens a valve. With extra reaction wheel unloading at the fast end of a rough estimate (about 16 kg), the gap grows to about **44%**.

- The middle 80% of runs give 18% to 30%.
- Not yet covered: whether the tanker shakes Webb too much for sharp pictures, and whether the tanker lasts 15 years at L2.
- Where every input comes from, and how sure it is: [NUMBERS.md](NUMBERS.md)

```bash
python3 fuel.py      # the main result
python3 tanker.py    # tanker mass, part by part (needs numpy)
```

## Run the site

```bash
cd site && python3 -m http.server    # then open http://localhost:8000
```

It works with no internet: the 3D library and fonts are in `site/lib/`. To rebuild `site/index.html` after editing `src/`:

```bash
python3 src/build.py
```

Built with HTML, CSS, JavaScript, three.js and Canvas, with Python for the build and the calculations.

## What is where

| Path | What it is |
|---|---|
| `site/` | The finished website |
| `src/` | The source: lesson text, 3D scenes, animations and the build script |
| `fuel.py`, `tanker.py` | The fuel and mass calculations |
| `NUMBERS.md` | Sources for every number |
| `site/lib/` | Bundled 3D library, scroll library and fonts |
| `tools/` | How NASA's 3D model and the textures were prepared. `intro_parts.py` renders the intro's six parts. The older scripts have paths that need changing |

Main source files: `data.py`, `begin.py`, `deep.py`, `level.py` (lesson text), `parts.py` (the tanker's 26 parts), `space.js` (3D kit), `anim.js` (lesson animations), `intro.js` (opening animation), `sound.js` (sounds of the tanker scenes), `tank.js` and `apart.js` (tanker scenes).

## Author and credits

By **Rudraksha Singh Rathore**, Vellore Institute of Technology. Claude, an AI assistant, wrote much of the code and helped with the text.

- Webb 3D model and Earth images: NASA. NASA has not reviewed or endorsed this project. The tanker is a concept, not a real spacecraft.
- Mars, Jupiter, Saturn, Venus and Neptune maps: NASA 3D Resources.
- Moon map: [CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/), NASA's Scientific Visualization Studio (Ernie Wright, Noah Petro), from Lunar Reconnaissance Orbiter data.
- Lesson photos (`site/photos/`): NASA, with partners ESA, CSA and STScI where named. Each photo's credit is under it, and in `src/photos.py`.
- Spoken tour and the voice in the film: made with ElevenLabs.
- Bundled libraries and fonts, with their licences in `site/lib/`: three.js (MIT), GSAP (its own no-charge licence), and Instrument Serif, Instrument Sans, Doto and Barlow (SIL Open Font License).
