"""How heavy is the refuelling tanker now that it has a second arm, tools, reels and meters?
Run it:  python3 tanker.py     Needs numpy. Every range below is an assumption: change it and run again."""
import math
import numpy as np

G, WEBB, UPKEEP, UNLOAD = 9.80665, 6050, 2.5, 0.14   # same values as fuel.py
ISP_WEBB, ISP_TANKER = 288.5, 295
N = 200_000
rng = np.random.default_rng(7)

# First design, as on the site: 1,100 to 1,650 kg without fuel in the middle 80% of runs
old_dry = rng.uniform(1031, 1719, N)
speed = rng.uniform(119, 190, N)          # m/s, gives 126 to 183
isp = rng.uniform(245, 340, N)            # s, chosen so the first design burns 61 to 103 kg, as on the site
DELIVERED = 109                           # kg of fuel for Webb
ALLOWANCE = 77                            # kg, needed to match the site's first total. Source not traced

# New parts in kg: lowest, most likely, highest
NEW = {
    "second arm with gripper": (40, 70, 85),   # STAARK limit 40 kg without gripper, DARPA FREND 78 kg
    "tool rack and tools": (10, 25, 45),       # guess
    "hose reels, motors and guides": (8, 15, 30),  # guess
    "flow meters, valves and vents": (3, 6, 12),   # guess
    "jaw springs and force sensors": (3, 8, 15),   # guess
    "extra motor electronics and cables": (8, 15, 30),  # guess
}
parts = {k: rng.triangular(*v, N) for k, v in NEW.items()}
bare = sum(parts.values())
support = bare * rng.uniform(.10, .20, N)            # brackets and stronger deck
margin = (bare + support) * rng.uniform(.20, .35, N) # usual early-design margin
added = bare + support + margin


def launch(dry):
    arriving = dry + DELIVERED + ALLOWANCE
    own = arriving * (np.exp(speed / (isp * G)) - 1)
    return own, arriving + own


def steer(years, tanker, webb=WEBB, i=ISP_TANKER):
    return (webb + tanker) * (1 - math.exp(-UPKEEP * years / (i * G))) + UNLOAD * years


def refill(years):
    return WEBB * (1 - math.exp(-UPKEEP * years / (ISP_WEBB * G))) + UNLOAD * years


def show(name, x):
    lo, mid, hi = np.percentile(x, [10, 50, 90])
    print(f"{name:38s}{lo:7.0f}{mid:7.0f}{hi:7.0f}")


if __name__ == "__main__":
    print(f"{'kg':38s}{'10%':>7s}{'mid':>7s}{'90%':>7s}")
    for k, x in parts.items(): show(k, x)
    show("support", support); show("margin", margin); show("ALL ADDED", added)
    for label, dry in (("FIRST DESIGN", old_dry), ("NEW DESIGN", old_dry + added)):
        own, total = launch(dry)
        print(label); show("  without fuel", dry); show("  burns itself", own); show("  at launch", total)
        print(f"  lighter than Euclid's 1,988 kg in {100 * np.mean(total < 1988):.0f}% of runs")
    for m in (1450, 1450 + round(float(np.median(added)), -1)):
        for y in (15, 20):
            print(f"tanker {m:.0f} kg, {y} years: refill {refill(y):.0f}, steer {steer(y, m):.0f} kg, {100 * (steer(y, m) / refill(y) - 1):.0f}% more")
    dry = old_dry + added
    it = rng.uniform(285, 305, N); iw = rng.uniform(280, 297, N)
    for label, d in (("first", old_dry + 75), ("new", dry + 75)):
        a = (WEBB + d) * (1 - np.exp(-37.5 / (it * G))) + 2.1; b = WEBB * (1 - np.exp(-37.5 / (iw * G))) + 2.1
        show(f"steering penalty %, {label}", 100 * (a / b - 1))
