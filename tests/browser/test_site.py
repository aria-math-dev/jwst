"""Opens the real site in real browsers. Needs playwright; the accessibility test also needs axe-core:
npm install --prefix .axe axe-core@4.12.1 && python3 -m playwright install chromium firefox webkit
python3 -m pytest tests/browser --browsers chromium,firefox,webkit"""

import functools
import http.server
import json
import re
import threading
from pathlib import Path

import pytest

sync_api = pytest.importorskip("playwright.sync_api")
ROOT = Path(__file__).resolve().parents[2]
# the first page, and the other pages as the build puts them in site/parts/
PAGE = "\n".join(p.read_text() for p in [ROOT / "site/index.html", *sorted((ROOT / "site/parts").glob("*.js"))])
PAGES = re.findall(r'<section id="([\w-]+)" class="t"', PAGE)
AXE = ROOT / ".axe/node_modules/axe-core/axe.min.js"


@pytest.fixture(scope="session")
def url():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT / "site"))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{s.server_port}/"
    s.shutdown()


@pytest.fixture(scope="session")
def play():
    with sync_api.sync_playwright() as p:
        yield p


@pytest.fixture(scope="session")
def browser(play, request):
    args = (
        ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] if request.param == "chromium" else []
    )
    b = getattr(play, request.param).launch(args=args)
    yield b
    b.close()


@pytest.fixture
def tab(browser, url):
    """Opens a page and collects everything that goes wrong on it."""
    made = []

    def go(where, width=1280, height=800, theme="light"):
        c = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
        c.add_init_script(f"try{{localStorage.setItem('webb-theme','{theme}')}}catch{{}}")
        g = c.new_page()
        g.bad = []
        g.on(
            "pageerror", lambda e: "ResizeObserver loop" not in str(e) and g.bad.append(f"error: {e}")
        )  # a harmless notice: the size is read again on the next frame
        g.on("response", lambda r: r.status >= 400 and g.bad.append(f"{r.status} {r.url}"))
        g.on(
            "request",
            lambda r: (
                r.url.startswith("http") and not r.url.startswith(url) and g.bad.append(f"outside request: {r.url}")
            ),
        )
        g.goto(url + where)
        g.wait_for_timeout(700)
        made.append(c)
        return g

    yield go
    for c in made:
        c.close()


def test_every_link_inside_the_site_goes_somewhere():
    ids = set(re.findall(r'\bid="([^"]+)"', PAGE))
    missing = {
        h
        for h in re.findall(r'href="#([^"]+)"', PAGE)
        if h not in ids and "$" not in h and "{" not in h and "'" not in h
    }
    assert not missing


def test_every_file_the_page_names_exists():
    names = set(re.findall(r'(?:src|href|poster)="([\w./-]+\.(?:js|css|jpg|png|webp|mp4|mp3|html|json|woff2))"', PAGE))
    assert len(names) > 10
    assert not [f for f in names if not (ROOT / "site" / f).exists()]


@pytest.mark.parametrize("width", [390, 820, 1280])
def test_every_page_opens_clean(tab, width):
    assert len(PAGES) >= 20
    g = tab("#webb", width)
    for p in PAGES:
        g.evaluate("p=>{location.hash=p}", p)
        g.wait_for_function(
            "p=>document.getElementById(p)?.offsetHeight>200", arg=p, timeout=60000
        )  # drawing 3D without a graphics card is slow
        g.wait_for_timeout(350)
        assert g.evaluate("document.documentElement.scrollWidth") <= width, f"{p} is wider than the screen at {width}"
        assert g.evaluate("[...document.querySelectorAll('h1')].filter(h=>h.offsetHeight).length") == 1, p
    assert not g.bad


def test_home_opens_and_panels_work_from_the_keyboard(tab):
    g = tab("")
    g.wait_for_timeout(1500)
    assert g.locator(".hx").count() == 19
    g.evaluate("document.querySelector('.hx[data-i=\"mirror\"]').focus()")
    g.keyboard.press("Enter")
    g.wait_for_timeout(500)
    assert g.evaluate("location.hash") == "#mirror" and g.locator("#mirror").is_visible()
    assert not g.bad


def test_skip_button(tab):
    g = tab("#model")
    g.evaluate("document.querySelector('.skip').focus()")
    g.keyboard.press("Enter")
    assert g.evaluate("document.activeElement.textContent") == "Does the idea hold up?"


def test_sliders_show_the_python_numbers(tab):
    g, r = tab("#model"), json.loads((ROOT / "docs/results.json").read_text())
    at = next(o for o in r["options"] if o["id"] == "attached")["propellant"]
    want = f"Over 15 years, refilling takes {r['fuel']['refill15']:.0f} kg. Steering takes {at['likely']:.0f} kg"
    assert g.locator("#m_out").inner_text().startswith(want)
    assert f"{at['worst']:.0f} kg at worst" in g.locator("#m_out").inner_text()
    g.locator("#m_tanker_mass").focus()
    for _ in range(5):
        g.keyboard.press("ArrowRight")
    assert "1,760 kg" in g.locator("#o_tanker_mass").inner_text()
    assert "takes 103 kg (26% more)" in g.locator("#m_out").inner_text()  # the simple rule follows the weight
    g.locator("#m_reset").click()
    assert g.locator("#m_out").inner_text().startswith(want)
    assert not g.bad


def test_comparison_and_filter(tab):
    g = tab("#model")
    g.locator("#c_second").select_option("pod")
    assert g.locator("#tt thead th:visible").all_inner_texts() == [
        "Refill and leave",
        "Small electric pod stays and steers",
    ]
    g.locator("#c_first").select_option("pod")
    assert g.locator("#tt thead th:visible").count() == 2
    g.locator("#kf button", has_text="Measured").click()
    assert set(g.locator("#pt tbody tr:visible .kd").all_inner_texts()) == {"Measured"}
    d = g.locator(".rk").first
    d.locator("summary").click()
    assert d.locator("dl").is_visible()


@pytest.mark.skipif(not AXE.exists(), reason="needs axe-core, see the top of this file")
@pytest.mark.parametrize("theme", ["light", "dark"])
def test_accessibility(tab, theme):
    found = []
    for p in ["", *PAGES]:
        g = tab("#" + p, theme=theme)
        g.wait_for_timeout(1200 if p else 2500)
        g.evaluate(AXE.read_text())
        found += [
            (p, *v)
            for v in g.evaluate(
                """axe.run(document, { resultTypes: ['violations'] }).then(r => r.violations
                    .filter(v => ['serious', 'critical'].includes(v.impact))
                    .map(v => [v.id, v.nodes[0].target.join(' '), v.nodes[0].failureSummary]))"""
            )
        ]
        g.context.close()
    assert not found


def test_without_3d_graphics(play, url):
    """The page must say so and keep its words when WebGL is off."""
    b = play.chromium.launch(args=["--disable-gpu", "--disable-3d-apis"])
    try:
        for where in ("q2", "q3", "build"):
            g = b.new_page()
            g.goto(url + "#" + where)
            g.get_by_text("The 3D scene could not start in this browser").first.wait_for(timeout=15000)
            g.close()
        g, bad = b.new_page(), []
        g.on("pageerror", lambda e: bad.append(str(e)))
        g.goto(url + "#deploy")
        g.frame_locator("#unfold").get_by_text("3D graphics are off in this browser").wait_for(timeout=15000)
        assert not bad
    finally:
        b.close()


def test_every_animation_has_its_pictures():
    made = {p.relative_to(ROOT / "site/scenes").with_suffix("").as_posix() for p in ROOT.glob("site/scenes/**/*.webp")}
    used = set()
    code = "".join(p.read_text() for p in ROOT.glob("src/js/animations/*.js"))
    for needs in re.findall(r"needs: \[(.*?)\],", code, re.S):
        used |= set(re.findall(r"'([a-z][\w-]+)'", needs))
    assert used
    assert used <= made, used - made
    assert sum(name.startswith("opening/") for name in made) == 49
    assert {name for name in made if "/" not in name} == used  # nothing is shipped that no scene uses


def test_every_animation_draws(tab):
    g = tab("#webb")
    lessons = g.eval_on_selector_all(".anim", "all => all.map(a => a.dataset.a)")
    assert len(lessons) == 15
    # how many different colours are in the last frame: an empty or broken one has very few
    count = """id => {
        const from = document.querySelector(`.anim[data-a=${id}] canvas`), small = document.createElement('canvas');
        small.width = 160; small.height = 90;
        const x = small.getContext('2d'); x.drawImage(from, 0, 0, 160, 90);
        const d = x.getImageData(0, 0, 160, 90).data, seen = new Set();
        for (let i = 0; i < d.length; i += 4) seen.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
        return seen.size > 60;
    }"""
    for name in lessons:
        g.evaluate("id => { location.hash = id }", name)
        g.locator(f".anim[data-a={name}]").scroll_into_view_if_needed()
        g.wait_for_function(count, arg=name, timeout=30_000)
    assert g.bad == []


def test_3d_scenes_give_their_memory_back(tab):
    """Opening the 3D pages again and again must not pile up canvases or memory."""
    g, said = tab(""), []
    if not g.evaluate("!!document.createElement('canvas').getContext('webgl2')"):
        pytest.skip("this browser has no 3D graphics on this computer")
    g.on("console", lambda m: said.append(m.text))
    devtools = g.context.new_cdp_session(g) if g.context.browser.browser_type.name == "chromium" else None
    used = []
    for _ in range(3):
        for page, scene in (("q3", "dock3"), ("build", "apart3"), ("q2", "ship3")):
            g.evaluate("page => { location.hash = page }", page)
            g.locator(f"#{scene}").scroll_into_view_if_needed()
            try:
                g.locator(f"#{scene} .cue", has_text="Drag to turn").wait_for(timeout=90_000)
            except sync_api.TimeoutError:
                pytest.fail(f"{scene} says: {g.locator(f'#{scene} .cue').inner_text()}; {said}")
            assert g.locator(".stage canvas").count() == 1
        if devtools:
            devtools.send("HeapProfiler.collectGarbage")
            used.append(devtools.send("Runtime.getHeapUsage")["usedSize"] / 1e6)
    assert not used or used[2] < used[0] * 1.1 + 2, f"memory in MB after each round: {used}"
    assert not g.bad


def test_a_page_that_fails_to_load_can_be_tried_again(tab):
    g = tab("")
    g.route("**/parts/**", lambda r: r.abort())
    g.evaluate("location.hash = 'mirror'")
    again = g.get_by_role("button", name="Try again")
    again.wait_for()
    assert "could not be loaded" in g.locator("#wait").inner_text()
    g.unroute("**/parts/**")
    again.click()
    g.locator("#mirror h2").first.wait_for()
    assert g.locator("#wait").is_hidden()
