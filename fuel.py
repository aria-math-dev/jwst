"""The main result of Webb, Refuelled: is it cheaper to refill Webb, or to stay attached and steer it?
Run it:  python3 fuel.py          Needs numpy and scipy.

Inputs: docs/PARAMETERS.md. Everything else: python3 -m webbmodel"""

from webbmodel import montecarlo as mc
from webbmodel.fuel import refill, steer

WHAT = {
    "simple": "if the pair needs the same yearly nudge as Webb alone",
    "full": "if sunlight nudges the heavier pair less, as our orbit model finds",
    "worst": "and if the wheels also fill as fast as they can",
}

if __name__ == "__main__":
    for y in (15, 20):
        print(
            f"{y} years: refill {refill(y):.0f} kg, steer {steer(y):.0f} kg, "
            f"{100 * (steer(y) / refill(y) - 1):.0f}% more"
        )
    print("\nSteering against refilling over 15 years, 200,000 runs: middle answer, and the middle 80%")
    for case, text in WHAT.items():
        b = mc.bands(mc.run(case=case))
        print(f"  {b['mid']:3.0f}% more ({b['low']:.0f} to {b['high']:.0f})  {text}")
    # the same numbers that the site shows
    assert [round(float(x)) for x in (refill(15), steer(15), refill(20), steer(20))] == [82, 101, 109, 135]
    assert steer(20, tanker=0) < refill(20)  # with no tanker weight, steering would win
    print("matches the site")
