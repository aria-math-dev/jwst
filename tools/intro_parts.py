# Renders the six telescope parts used by the intro from the NASA model already on the site.
# Usage: python3 tools/intro_parts.py <folder holding three@0.128.0 as node_modules/three>
import asyncio
import base64
import functools
import http.server
import io
import os
import sys
import threading
from pathlib import Path

from PIL import Image, ImageEnhance
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE_JS = os.path.join(os.path.abspath(sys.argv[1]), "node_modules/three/build/three.min.js")
src = (Path(ROOT) / "src/js/refuelling/space.js").read_text()


def between(a, b):
    i = src.index(a)
    return src[i : src.index(b, i)]


# reuse the site's own unpacker and materials so the parts match its 3D scenes
KIT = (
    between("const unpack =", "const webbParts =")
    + "const kit=(R)=>{const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),aniso=8;"
    + between("const wrap =", "// sky:")
    + between("const PINK =", "// open edge of a sheet")
    + between("// open edge of a sheet", "const webb = P =>")
    + "return{skins,edges,hem,goldEnv,env,V,foil,sheet}};"
)
DRAW = (Path(ROOT) / "tools/intro_parts.js").read_text()


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8766), functools.partial(Quiet, directory=ROOT + "/site"))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
        )
        pg = await b.new_page()
        pg.on("console", lambda m: m.type == "error" and "404" not in m.text and print("console:", m.text[:200]))
        await pg.goto("http://127.0.0.1:8766/intro/")
        await pg.add_script_tag(path=THREE_JS)
        await pg.add_script_tag(content=KIT)
        await pg.evaluate("history.replaceState(0,'','/')")
        await pg.add_script_tag(content=DRAW)
        res = await pg.evaluate("draw()")
        for name, url in res["out"].items():
            im = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGBA")
            im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
            im.thumbnail((360, 360), Image.LANCZOS)
            # dark parts vanish on the night background
            lift = {"solar": 1.9, "struts": 1.8, "sunshield": 1.5}.get(name)
            if lift:
                a = im.getchannel("A")
                im = ImageEnhance.Brightness(im.convert("RGB")).enhance(lift).convert("RGBA")
                im.putalpha(a)
            im.save(f"{ROOT}/site/intro/{name}.webp", quality=90, method=6)
        await b.close()
    srv.shutdown()


asyncio.run(main())
