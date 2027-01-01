"""The main result of Webb, Refuelled: is it cheaper to refill Webb, or to stay attached and steer it?
Run it:  python3 fuel.py          Every input is explained in NUMBERS.md"""
import math

G = 9.80665          # standard gravity, m/s2
WEBB = 6050          # kg, Webb while it is being kept in orbit
TANKER = 1660        # kg, tanker that stays attached (our estimate, see tanker.py)
UPKEEP = 2.5         # m/s of speed change a year to hold the orbit
UNLOAD = 0.14        # kg a year to slow the reaction wheels
EXTRA = 16 / 15      # kg a year more if the tanker stays on: fast end of a rough estimate (NUMBERS.md)
ISP_WEBB = 288.5     # s, how well Webb's thrusters use fuel
ISP_TANKER = 295     # s, same for the tanker's


def burn(mass, speed_change, isp):
    """The rocket equation: kg of fuel needed to change the speed of `mass` by `speed_change`."""
    return mass * (1 - math.exp(-speed_change / (isp * G)))


def refill(years):
    """Webb does its own steering, with fuel we delivered."""
    return burn(WEBB, UPKEEP * years, ISP_WEBB) + UNLOAD * years


def steer(years, tanker=TANKER):
    """The tanker stays on and pushes Webb AND itself. That extra weight is the whole difference."""
    return burn(WEBB + tanker, UPKEEP * years, ISP_TANKER) + UNLOAD * years


if __name__ == "__main__":
    for y in (15, 20):
        print(f"{y} years: refill {refill(y):.0f} kg, steer {steer(y):.0f} kg, {100 * (steer(y) / refill(y) - 1):.0f}% more")
        worst = steer(y) + EXTRA * y
        print(f"   with extra wheel unloading: steer up to {worst:.0f} kg, {100 * (worst / refill(y) - 1):.0f}% more")
    # the same numbers that the site shows
    assert round(100 * ((steer(15) + EXTRA * 15) / refill(15) - 1)) == 44
    assert [round(refill(15)), round(steer(15)), round(refill(20)), round(steer(20))] == [82, 101, 109, 135]
    assert steer(20, tanker=0) < refill(20)   # with no tanker weight, steering would win
    print("matches the site")
