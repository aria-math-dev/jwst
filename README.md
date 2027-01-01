# Webb, Refuelled

The James Webb Space Telescope explained for beginners in 15 lessons and 3D, plus a student concept for refuelling it with a robot tanker.

**Live site:** https://webb-refuelled.vercel.app

By Rudraksha Singh Rathore, Vellore Institute of Technology. Claude, an AI assistant, wrote much of the code and helped with the text.

**Main result:** a tanker that stays attached and steers Webb needs only about 24% more fuel than refilling it, and never opens a valve. Run `python3 fuel.py` to check.

## What is where

| Path | What it is |
|---|---|
| `fuel.py` | The main result, in a few lines |
| `tanker.py` | How heavy the tanker is, part by part. Needs numpy |
| `NUMBERS.md` | Where every input comes from, with boxes to tick |
| `site/` | The finished website |
| `src/` | The source. `python3 src/build.py` writes `site/index.html` |
| `tools/` | A record of how NASA’s 3D model and the textures were prepared. The paths inside need changing before they run |

To see the site: `cd site && python3 -m http.server`, then open http://localhost:8000. It needs the internet for its 3D library and fonts.

Main source files: `data.py`, `begin.py`, `deep.py`, `level.py` (lesson text), `parts.py` (the tanker's 26 parts), `space.js` (3D kit), `anim.js` (the "Watch it happen" animation in each lesson), `intro.js` (the intro that plays on every load), `tank.js` and `apart.js` (tanker scenes), `build.py` (puts it together).

## Before asking an AI for a change

1. One job per message.
2. Say what "done" looks like. Example: "Done means the label fits on a phone."
3. Ask where one number came from, and check it.
4. Save the change here (`git commit`) before starting the next.

## Credits

Spoken tour (`site/voice/`): made with ElevenLabs.
Webb 3D model, Earth images: NASA. NASA has not reviewed or endorsed this project. The tanker is a concept, not a real spacecraft.
Mars, Jupiter, Saturn, Venus and Neptune maps in `site/unfold/`: NASA 3D Resources. Moon map: [CGI Moon Kit](https://science.nasa.gov/svs/cgi-moon-kit/), NASA's Scientific Visualization Studio (Ernie Wright, Noah Petro), from Lunar Reconnaissance Orbiter data.

- `site/intro/*.webp`: the six parts shown by the intro, rendered from the NASA model by `tools/intro_parts.py`.
