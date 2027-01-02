"""Draw the 3D pictures for the lesson animations into site/scenes/, and for the unfolding chart into site/unfold/.

Usage: python3 tools/lesson_pictures.py [names...]      no names: all of them. "chart" is the unfolding chart
Needs playwright with Chrome and Pillow.
"""

import base64
import functools
import http.server
import io
import sys
import threading
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
OUT = SITE / "scenes"
PORT = 8767
TOOLS = ("lesson_pictures.js", "unfold_pictures.js")
SHARPER = 1.5  # drawn this much larger, then shrunk, for smooth edges

DRAW = """
window.NAMES = Object.keys(PICTURES);
window.drawPicture = (name, sharper) => {
  const [w, h, set] = PICTURES[name], W = Math.round(w * sharper), H = Math.round(h * sharper), cam = set();
  renderer.setSize(W, H, false);
  if (cam.isPerspectiveCamera) cam.aspect = w / h;
  else cam.left = cam.bottom * w / h, cam.right = cam.top * w / h;
  cam.updateProjectionMatrix();
  cam.lookAt(cam.target);
  renderer.render(scene, cam);
  return renderer.domElement.toDataURL();
};
"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def page_with_tool() -> str:
    page = (SITE / "unfold.html").read_text()
    page = page.replace("function frame(now){", "function frame(now){if(window.HALT)return;", 1)
    at = page.rindex("</script>")
    return page[:at] + "".join([(ROOT / "tools" / f).read_text() for f in TOOLS]) + DRAW + page[at:]


def save(name: str, url: str) -> None:
    image = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGBA")
    size = (round(image.width / SHARPER), round(image.height / SHARPER))
    image = image.resize(size, Image.Resampling.LANCZOS)
    if name == "earth-edge":  # the air must fade to nothing, so stars show through it
        brightest = functools.reduce(ImageChops.lighter, image.convert("RGB").split())
        image.putalpha(ImageChops.darker(image.getchannel("A"), brightest.point(lambda v: min(255, v * 5))))
    write(name, image)


def write(name: str, image: Image.Image) -> None:
    path = OUT / f"{name}.webp"
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, quality=82, method=6)
    print(f"{name}: {path.stat().st_size // 1024} kB", flush=True)


def star_from_photo() -> None:
    """The real star from Webb's alignment picture, on black, ready to be added as light."""
    photo = Image.open(SITE / "photos/stability.webp").convert("RGB")
    peak = max((photo.convert("L").getpixel((x, y)), x, y) for x in range(300, 820, 2) for y in range(200, 600, 2))
    _, x, y = peak
    half = min(x, y, photo.width - x, photo.height - y)
    crop = photo.crop((x - half, y - half, x + half, y + half)).resize((700, 700), Image.Resampling.LANCZOS)
    write("star", crop.point(lambda v: max(0, round((v - 26) * 255 / 229))))


def main(wanted: list[str]) -> None:

    def asked(name: str) -> bool:
        return not wanted or any(name.startswith(w) for w in wanted)

    if asked("star"):
        star_from_photo()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Quiet, directory=SITE))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        browser = p.chromium.launch(
            channel="chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
        )
        page = browser.new_page()
        page.on("pageerror", lambda e: print("error:", str(e)[:400]))
        html = page_with_tool()
        page.route("**/maps/*", lambda r: r.fulfill(path=ROOT / "tools/maps" / r.request.url.split("/")[-1]))
        page.route("**/unfold.html", lambda r: r.fulfill(body=html, content_type="text/html"))
        page.goto(f"http://127.0.0.1:{PORT}/unfold.html")
        page.wait_for_function("!!window.drawPicture", timeout=120_000)
        chosen = [n for n in page.evaluate("NAMES") if asked(n)]
        for name in chosen:
            save(name, page.evaluate("([n, s]) => drawPicture(n, s)", [name, SHARPER]))
        if asked("chart"):
            for name, url in page.evaluate("chartPictures()"):
                picture = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1])))
                picture.thumbnail((320, 300), Image.Resampling.LANCZOS)
                picture.save(SITE / "unfold" / f"{name}.webp", quality=86, method=6)
        for name, grip in (("tanker-open", 0), ("tanker-gripping", 1)):
            if asked(name):
                page.goto(f"http://127.0.0.1:{PORT}/index.html")
                page.add_script_tag(path=ROOT / "src/js/refuelling/space.js")
                page.add_script_tag(path=ROOT / "tools/lesson_tanker.js")
                save(name, page.evaluate("grip => drawTanker(grip)", grip))
        browser.close()
    server.shutdown()


if __name__ == "__main__":
    main(sys.argv[1:])
