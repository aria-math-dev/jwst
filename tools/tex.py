import os
from pathlib import Path

import numpy as np
from PIL import Image

E = str(Path(os.environ["TEXTURE_ASSET_DIR"]).expanduser()) + os.sep
SITE = Path(__file__).resolve().parents[1] / "site"
OUT = str(Path(os.environ.get("TEXTURE_OUTPUT_DIR", SITE)).expanduser()) + os.sep
Path(OUT).mkdir(parents=True, exist_ok=True)
Image.open(E + "img/earth-blue-marble.jpg").save(OUT + "earth.webp", quality=82)
c = Image.open(E + "clouds/clouds.png").convert("RGBA")
a = np.asarray(c).astype(float)
print(a[..., 3].min(), a[..., 3].max(), a[..., 0].mean())
g = a[..., 0] * a[..., 3] / 255 if a[..., 3].min() < 250 else a[..., 0]
Image.fromarray(g.astype("uint8")).resize((2048, 1024), 3).save(OUT + "clouds.webp", quality=68)
Image.fromarray(
    (
        235 - np.asarray(Image.open(E + "img/earth-water.png").convert("L").resize((1024, 512))).astype(float) * 0.55
    ).astype("uint8")
).save(OUT + "rough.webp", quality=86)
# crumpled foil: tiling facets, each with its own tilt, at three sizes; stored as a normal map
N = 1024
rng = np.random.default_rng(3)
y, x = np.mgrid[0:N, 0:N] / N
n = np.zeros((N, N, 2))
for cells, amp in ((9, 0.55), (21, 0.38), (48, 0.2)):
    p = (
        np.stack(np.meshgrid(np.arange(cells), np.arange(cells), indexing="ij"), -1) + rng.random((cells, cells, 2))
    ) / cells
    t = rng.normal(0, 1, (cells, cells, 2))
    cy = (y * cells).astype(int)
    cx = (x * cells).astype(int)
    best = np.full((N, N), 9.0)
    b2 = np.full((N, N), 9.0)
    bt = np.zeros((N, N, 2))
    tt = np.zeros((N, N, 2))
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            iy = (cy + dy) % cells
            ix = (cx + dx) % cells
            q = p[iy, ix]
            ey = np.abs(y - q[..., 0])
            ex = np.abs(x - q[..., 1])
            ey = np.minimum(ey, 1 - ey)
            ex = np.minimum(ex, 1 - ex)
            d = np.hypot(ey, ex * 1.0)
            m = d < best
            b2 = np.where(m, best, np.minimum(b2, d))
            tt = np.where(m[..., None], bt, tt)
            bt = np.where(m[..., None], t[iy, ix], bt)
            best = np.minimum(best, d)
    w = np.clip((b2 - best) * cells * 14, 0, 1)[..., None] * 0.5 + 0.5
    n += amp * (bt * w + tt * (1 - w))
n = np.clip(n * 0.5, -1, 1)
z = np.sqrt(np.clip(1 - (n**2).sum(-1), 0.1, 1))
im = np.dstack([n, z])
Image.fromarray(((im * 0.5 + 0.5) * 255).astype("uint8")).save(OUT + "foil.webp", quality=96)

# sunshield film: taut, with a few long soft creases and nothing small. Tiling normal map
rng = np.random.default_rng(11)


def wave(lo, hi, sq, p):  # smooth noise stretched along x
    a = np.fft.fft2(rng.normal(size=(N, N)))
    q = np.hypot(fx * sq, fy)
    a *= (q > lo) * np.exp(-((q / hi) ** 2)) * (q + 1) ** -p
    h = np.fft.ifft2(a).real
    return h / h.std()


f = np.fft.fftfreq(N) * N
fy, fx = np.meshgrid(f, f, indexing="ij")
bend = wave(0, 3, 1, 0.5) * 0.012
h = 0.55 * wave(0, 5, 4, 1.2)


def fold(u, wd):  # one soft crease per tile unit: a rounded ridge
    d = np.abs((u % 1) - 0.5)
    return np.exp(-((d / wd) ** 2))


for c, amp, wd, ph in ((5, 0.10, 0.10, 0.13), (8, 0.045, 0.13, 0.61)):
    h += amp * fold(y * c + bend * c + ph, wd) * (1 + 0.5 * wave(0, 4, 2, 1)) * 4 / c * 3
h += 0.16 * fold(x * 2 + bend * 2 + 0.3, 0.035)
gx = np.roll(h, -1, 1) - np.roll(h, 1, 1)
gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
s = np.hypot(gx, gy).std()
n = np.clip(np.dstack([gx, gy]) / s * 0.2, -0.9, 0.9)
z = np.sqrt(np.clip(1 - (n**2).sum(-1), 0.05, 1))
Image.fromarray(((np.dstack([n, z]) * 0.5 + 0.5) * 255).astype("uint8")).save(OUT + "film.webp", quality=96)
# tanker foil: crumpled sheet. Straight creases meet at random angles, so facets are flat and edges are sharp
rng = np.random.default_rng(5)
h = np.zeros((N, N))


def tri(u):
    return np.abs((u % 1) - 0.5) * 2


wx = 0.05 * wave(0, 4, 1, 1)
wy = 0.05 * wave(0, 4, 1, 1)
for _ in range(26):
    m = rng.integers(3, 17)
    a = rng.random() * np.pi
    kx = int(round(m * np.cos(a)))
    ky = int(round(m * np.sin(a)))
    if kx == ky == 0:
        continue
    q = np.hypot(kx, ky)
    mask = np.clip(wave(0, 7, 1, 0.6) * 0.7 + 0.45, 0, 1)
    t = tri(kx * (x + wx * 0.4) + ky * (y + wy * 0.4) + rng.random())
    h += mask * t / q
gx = np.roll(h, -1, 1) - np.roll(h, 1, 1)
gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
s = np.hypot(gx, gy).std()
n = np.clip(np.dstack([gx, gy]) / s * 0.2, -0.9, 0.9)
z = np.sqrt(np.clip(1 - (n**2).sum(-1), 0.05, 1))
Image.fromarray(((np.dstack([n, z]) * 0.5 + 0.5) * 255).astype("uint8")).save(OUT + "foil.webp", quality=96)
