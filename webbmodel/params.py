"""Every engineering input in one place: value, unit, range, kind, source and reason.

docs/PARAMETERS.md and the table on the site are written from this file, so nothing is typed twice.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

import numpy as np

# The six kinds of number. Nothing in the project may be quoted without one of these.
KINDS = {
    "measured": "Measured on the real spacecraft, or a physical constant",
    "published": "An engineering figure printed in a source we cite",
    "calculated": "Worked out by this code from other numbers here",
    "assumption": "Our judgement. Nobody has published it for this case",
    "design": "A choice about our imaginary tanker",
    "unverified": "Seen in only one place, or sources disagree",
}
DISTS = ("fixed", "uniform", "triangular")


@dataclass(frozen=True)
class Param:
    name: str  # plain words
    value: float
    unit: str
    low: float
    high: float
    dist: str
    kind: str
    source: str
    why: str  # why this value, and why this range

    def __post_init__(self) -> None:
        if self.kind not in KINDS:
            raise ValueError(f"{self.name}: unknown kind {self.kind!r}")
        if self.dist not in DISTS:
            raise ValueError(f"{self.name}: unknown distribution {self.dist!r}")
        if not all(math.isfinite(x) for x in (self.value, self.low, self.high)):
            raise ValueError(f"{self.name}: every number must be finite")
        if not self.low <= self.value <= self.high:
            raise ValueError(f"{self.name}: {self.value} is outside {self.low} to {self.high}")

    def quantile(self, u: np.ndarray) -> np.ndarray:
        """Turn uniform numbers from 0 to 1 into samples of this input."""
        u = np.asarray(u, float)
        if self.dist == "fixed" or self.low == self.high:
            return np.full_like(u, self.value)
        width = self.high - self.low
        if self.dist == "uniform":
            return self.low + width * u
        c = (self.value - self.low) / width
        left = self.low + np.sqrt(u * width * (self.value - self.low))
        right = self.high - np.sqrt((1 - u) * width * (self.high - self.value))
        return np.where(u < c, left, right)


MENZEL = "Menzel et al. 2023, doi.org/10.1088/1538-3873/acbb9f"
A611 = "AAS 22-611, ai-solutions.com/wp-content/uploads/2022/09/AAS-22-611-JWST-Ops.pdf"
A610 = "AAS 22-610, ai-solutions.com/wp-content/uploads/2022/09/Final-AAS-22-610-JWST-MCC.pdf"
PETERSEN = "Petersen 2019, ntrs.nasa.gov/citations/20190028877"
ECLIPSE = "Eclipse avoidance study, ntrs.nasa.gov/citations/20190028885"
KARPENKO = "Karpenko et al. 2018, Agility Analysis of JWST, calhoun.nps.edu"
JPL = "JPL periodic orbits database, ssd.jpl.nasa.gov/tools/periodic_orbits.html"
RIGBY = "Rigby et al. 2023, arxiv.org/abs/2207.05632"
OURS = "Our choice"
DE440 = "JPL DE440 constants, ssd.jpl.nasa.gov/astro_par.html"


def _p(name, value, unit, low, high, dist, kind, source, why):
    return Param(name, value, unit, low, high, dist, kind, source, why)


P: dict[str, Param] = {
    # constants
    "g0": _p(
        "Standard gravity",
        9.80665,
        "m/s2",
        9.80665,
        9.80665,
        "fixed",
        "measured",
        "SI definition",
        "Exact by definition",
    ),
    "sun_flux": _p(
        "Sunlight at 1 au",
        1361,
        "W/m2",
        1360,
        1362,
        "fixed",
        "measured",
        "Kopp and Lean 2011, doi.org/10.1029/2010GL045777",
        "Total solar irradiance; it varies by about 0.1%",
    ),
    "light": _p(
        "Speed of light",
        299792458,
        "m/s",
        299792458,
        299792458,
        "fixed",
        "measured",
        "SI definition",
        "Exact by definition",
    ),
    "sigma": _p(
        "Stefan-Boltzmann constant",
        5.670374419e-8,
        "W/m2/K4",
        5.670374419e-8,
        5.670374419e-8,
        "fixed",
        "measured",
        "CODATA 2018",
        "Exact since 2019",
    ),
    "mu": _p(
        "Earth's share of the Sun-Earth mass",
        3.0542e-6,
        "ratio",
        3.0542e-6,
        3.0542e-6,
        "fixed",
        "published",
        JPL,
        "Same value as the benchmark, so the two can be compared. It leaves out the Moon, which is about "
        "1.2% of Earth's mass",
    ),
    "au": _p(
        "Sun-Earth distance",
        149597870.7,
        "km",
        149597870.7,
        149597870.7,
        "fixed",
        "published",
        JPL,
        "Length unit of the benchmark",
    ),
    "tu": _p(
        "Time unit of the orbit model",
        5022635.34820215,
        "s",
        5022635.34820215,
        5022635.34820215,
        "fixed",
        "published",
        JPL,
        "Time unit of the benchmark",
    ),
    "gm_sun": _p(
        "Pull of the Sun, GM",
        1.32712440041e11,
        "km3/s2",
        1.32712440041e11,
        1.32712440041e11,
        "fixed",
        "published",
        DE440,
        "Used with real dates",
    ),
    "gm_earth": _p(
        "Pull of the Earth, GM",
        398600.435507,
        "km3/s2",
        398600.435507,
        398600.435507,
        "fixed",
        "published",
        DE440,
        "Used with real dates",
    ),
    "gm_moon": _p(
        "Pull of the Moon, GM",
        4902.800118,
        "km3/s2",
        4902.800118,
        4902.800118,
        "fixed",
        "published",
        DE440,
        "Used with real dates",
    ),
    "gm_venus": _p(
        "Pull of Venus, GM",
        324858.592,
        "km3/s2",
        324858.592,
        324858.592,
        "fixed",
        "published",
        DE440,
        "Used with real dates",
    ),
    "gm_jupiter": _p(
        "Pull of Jupiter and its moons, GM",
        126712764.1,
        "km3/s2",
        126712764.1,
        126712764.1,
        "fixed",
        "published",
        DE440,
        "Used with real dates",
    ),
    # Webb
    "webb_mass": _p(
        "Webb's mass while it holds its orbit",
        6050,
        "kg",
        5950,
        6161,
        "triangular",
        "published",
        MENZEL + ", Table 4",
        "6,161 kg at launch with 301 kg of propellant, less some already used",
    ),
    "upkeep": _p(
        "Speed change a year to hold the orbit",
        2.5,
        "m/s",
        0.8,
        3.5,
        "triangular",
        "published",
        A611 + ", p. 16",
        "The mission's own allowance. Flown: about 0.8 a year in early 2022, and about 1.4 in late 2023, "
        "which we read from NASA's track. The high end is our guess",
    ),
    "isp_webb": _p(
        "How well Webb's large thrusters use propellant",
        288.5,
        "s",
        272,
        305,
        "triangular",
        "published",
        MENZEL + ", Table 3",
        "The source gives 272 to 305 s; the middle is our choice",
    ),
    "isp_mono": _p(
        "How well Webb's small thrusters use propellant",
        217,
        "s",
        205,
        225,
        "triangular",
        "published",
        "MRE-1 data, engineering.purdue.edu/AAE/people/research/propulsion/Info/rockets/satellites/mre1",
        "Total push of 260,000 lbf s from 1,200 lb of propellant gives 217 s. Range is ours",
    ),
    "unload": _p(
        "Propellant to slow Webb's wheels, per year",
        0.14,
        "kg",
        0.05,
        0.5,
        "triangular",
        "calculated",
        "Manuscript, nominal unloading",
        "Worked out, not measured. The range is ours",
    ),
    "mix": _p(
        "Oxidiser to hydrazine ratio, by mass",
        0.95,
        "ratio",
        0.85,
        1.6,
        "uniform",
        "unverified",
        "Thruster family figure, 0.95 to 1.6 (National Research Council)",
        "Webb's own ratio is not public. 133 kg and 168 kg at launch would give 0.79 if every drop went to "
        "the large thrusters",
    ),
    "srp_area": _p(
        "Area that sunlight pushes on",
        161,
        "m2",
        155,
        163,
        "triangular",
        "published",
        ECLIPSE,
        "161 m2 in two flight dynamics papers. 218,000 W of sunlight gives 163 m2",
    ),
    "srp_cr": _p(
        "Push coefficient of the sunshield",
        1.8,
        "ratio",
        1.6,
        1.9,
        "triangular",
        "published",
        ECLIPSE,
        "1 means fully absorbing, 2 means a flat mirror facing the Sun",
    ),
    "wheel_store": _p(
        "Spin the wheels can store",
        95,
        "N m s",
        70,
        95,
        "fixed",
        "published",
        MENZEL + ", section 4.5.1",
        "95 with six wheels, 70 if one fails",
    ),
    "ixx": _p(
        "Webb's moment of inertia, x axis",
        67946,
        "kg m2",
        67946,
        67946,
        "fixed",
        "published",
        KARPENKO + ", Table 1",
        "No uncertainty printed",
    ),
    "iyy": _p(
        "Webb's moment of inertia, y axis",
        90061,
        "kg m2",
        90061,
        90061,
        "fixed",
        "published",
        KARPENKO + ", Table 1",
        "No uncertainty printed",
    ),
    "izz": _p(
        "Webb's moment of inertia, z axis",
        45821,
        "kg m2",
        45821,
        45821,
        "fixed",
        "published",
        KARPENKO + ", Table 1",
        "No uncertainty printed",
    ),
    "ixz": _p(
        "Webb's product of inertia, x and z",
        11129,
        "kg m2",
        11129,
        11129,
        "fixed",
        "published",
        KARPENKO + ", Table 1",
        "The other two products are about 100 and are left out",
    ),
    "isolator": _p(
        "Soft mount between the body and the telescope",
        1.0,
        "Hz",
        1.0,
        1.0,
        "fixed",
        "published",
        MENZEL + ", section 4.5.3",
        "Bounce mode of the main isolator",
    ),
    "jitter_limit": _p(
        "Largest allowed picture wobble",
        6.6,
        "mas",
        6.6,
        7.4,
        "fixed",
        "published",
        "Beichman et al. 2014, arxiv.org/abs/1411.1754",
        "Per axis: 6.6 to 6.8 for the near-infrared cameras, 7.4 for MIRI",
    ),
    "jitter_now": _p(
        "Wobble measured in orbit",
        1.0,
        "mas",
        1.0,
        1.0,
        "fixed",
        "measured",
        RIGBY + ", section 3.3",
        "About 1 mas per axis",
    ),
    "webb_load": _p(
        "Electric power Webb uses",
        2029,
        "W",
        2029,
        2029,
        "fixed",
        "published",
        MENZEL + ", Table 4",
        "Sum of the subsystem table",
    ),
    "webb_array": _p(
        "Power from Webb's solar panel late in life",
        2294,
        "W",
        2138,
        2300,
        "fixed",
        "published",
        MENZEL + ", section 4.1",
        "2,294 W at 10.5 years in the text. Table 3 prints 2138, so that is the low end",
    ),
    # errors that steering has to clean up
    "od_vel": _p(
        "Error in the known speed, 1 sigma per axis",
        0.4,
        "cm/s",
        0.2,
        0.67,
        "triangular",
        "assumption",
        "Requirement: better than 2 cm/s, ntrs.nasa.gov/citations/20140008865",
        "We read 2 cm/s as 3 sigma for the high end",
    ),
    "od_pos": _p(
        "Error in the known place, 1 sigma per axis",
        3,
        "km",
        1,
        5,
        "triangular",
        "assumption",
        OURS,
        "A usual size for tracking at L2",
    ),
    "burn_err": _p(
        "Burn size error, 1 sigma",
        3,
        "%",
        1,
        5,
        "triangular",
        "published",
        A611 + ", Table 6",
        "Flown burns: 1.0, 1.6 and 4.5%. A fourth was 34.7% because of a safe mode",
    ),
    "srp_err": _p(
        "Unplanned change in the sunlight push, 1 sigma",
        5,
        "%",
        2.5,
        8,
        "triangular",
        "calculated",
        "NASA's track of Webb, JPL Horizons, 23 weeks without a burn",
        "The weekly strength varies by 6%. Over six weeks it is less if weeks differ at random, and as much "
        "if they do not",
    ),
    "side_dv": _p(
        "Other unplanned pushes in a week, 1 sigma per axis",
        0.7,
        "cm/s",
        0.4,
        1.0,
        "triangular",
        "calculated",
        "NASA's track of Webb, JPL Horizons, 23 weeks without a burn",
        "What is left after the steady sunlight push is taken out. Mostly sideways sunlight, we think",
    ),
    "side_real": _p(
        "Share of those pushes that is real, not tracking noise",
        0.75,
        "ratio",
        0.5,
        1.0,
        "uniform",
        "assumption",
        OURS,
        "The track cannot tell them apart. Only real pushes get weaker on a heavier craft",
    ),
    "mu_dv": _p(
        "Push left over from one wheel unloading, 1 sigma per axis",
        0.15,
        "cm/s",
        0.05,
        0.3,
        "triangular",
        "published",
        A611 + ", Table 3",
        "Seven early unloads gave 0.06 to 0.51 cm/s in total. We assume most of it is not predicted",
    ),
    "cone_low": _p(
        "Closest Webb's burns can point to straight away from the Sun",
        37,
        "degrees",
        37,
        37,
        "fixed",
        "published",
        PETERSEN + ", Figures 12 to 14",
        "Worked out from its Sun pitch limit of 53 degrees. NASA's track agrees: three burns in late 2023 "
        "pointed 37, 38 and 47 degrees away",
    ),
    "cone_high": _p(
        "Furthest Webb's burns can point from straight away from the Sun",
        90,
        "degrees",
        90,
        90,
        "fixed",
        "published",
        PETERSEN + ", Figure 12",
        "Webb can never push itself towards the Sun, because its mirrors would be lit",
    ),
    # the tanker
    "tanker_mass": _p(
        "Tanker mass while attached",
        1660,
        "kg",
        1360,
        1960,
        "triangular",
        "design",
        "tanker.py, line 'steering mass'",
        "Empty tanker plus left-over liquid and half the steering fuel",
    ),
    "isp_tanker": _p(
        "How well the tanker's thrusters use propellant",
        295,
        "s",
        285,
        305,
        "uniform",
        "assumption",
        OURS,
        "Same class of engine as Webb's",
    ),
    "arm": _p(
        "Distance between the two balance points",
        4.6,
        "m",
        3.5,
        6.0,
        "triangular",
        "assumption",
        OURS,
        "Webb's own balance point is not public. 4.6 m moves the shared point by 1 m",
    ),
    "tanker_radius": _p(
        "Tanker body radius",
        1.1,
        "m",
        0.9,
        1.3,
        "fixed",
        "design",
        OURS,
        "Close to the drawn model and inside a 4.6 m fairing",
    ),
    "shake_share": _p(
        "Wobble the tanker may add",
        3,
        "mas",
        1,
        4,
        "triangular",
        "design",
        OURS,
        "Leaves most of the 6.6 mas limit to Webb",
    ),
    "tanker_length": _p("Tanker body length", 2.6, "m", 2.2, 3.0, "fixed", "design", OURS, "Close to the drawn model"),
    "tanker_sunlit": _p(
        "Tanker area that sunlight pushes on", 12, "m2", 6, 20, "uniform", "design", OURS, "Body plus small panels"
    ),
    "tanker_cr": _p(
        "Push coefficient of the tanker",
        1.3,
        "ratio",
        1.1,
        1.6,
        "fixed",
        "assumption",
        OURS,
        "Partly mirrored, partly scattered",
    ),
    "shield_absorb": _p(
        "Share of sunlight the shield does not mirror",
        0.2,
        "ratio",
        0.1,
        0.4,
        "uniform",
        "assumption",
        "Follows from a push coefficient of 1.6 to 1.9",
        "Only this share twists Webb when the balance point moves straight towards the Sun",
    ),
    "tilt": _p(
        "Average tilt of Webb away from the Sun line",
        20,
        "degrees",
        5,
        35,
        "triangular",
        "assumption",
        OURS,
        "Webb may tilt from -5 to 45 degrees (Menzel et al. 2023). The mix of targets sets the average",
    ),
    "unload_arm": _p(
        "Lever arm of the small thrusters",
        1.5,
        "m",
        1.0,
        2.0,
        "uniform",
        "assumption",
        OURS,
        "About half the width of the spacecraft body",
    ),
    "dock_speed": _p(
        "Closing speed at contact",
        2,
        "cm/s",
        1,
        5,
        "triangular",
        "design",
        OURS,
        "Slow enough to be held by wheels and springs",
    ),
    "dock_offset": _p(
        "Sideways miss at contact", 0.05, "m", 0.0, 0.15, "triangular", "design", OURS, "Jaw capture range"
    ),
    "residual": _p(
        "Liquid that never leaves the tanks",
        5,
        "%",
        3,
        6,
        "triangular",
        "published",
        "Lynx study, arxiv.org/abs/1809.09642",
        "5% in the source. The range is ours",
    ),
    "transfer_loss": _p(
        "Lost in hoses and venting at each transfer",
        1.5,
        "%",
        0.5,
        3,
        "triangular",
        "assumption",
        OURS,
        "No flight figure for hydrazine at this scale found",
    ),
    "reserve": _p("Kept in reserve", 10, "%", 5, 20, "triangular", "design", OURS, "A usual early-design reserve"),
    "tanker_load": _p(
        "Electric power the tanker needs while attached",
        450,
        "W",
        300,
        700,
        "triangular",
        "assumption",
        OURS,
        "Heaters, computer, radio, pointing",
    ),
    "cell_eff": _p(
        "Solar cell efficiency when new",
        0.295,
        "ratio",
        0.28,
        0.32,
        "uniform",
        "assumption",
        "Usual triple junction range",
        "Not a chosen product",
    ),
    "cell_fade": _p("Solar panel loss a year", 2.0, "%", 1.0, 3.0, "uniform", "assumption", OURS, "Radiation at L2"),
    "pack": _p(
        "Share of the panel covered by working cells",
        0.8,
        "ratio",
        0.7,
        0.9,
        "uniform",
        "assumption",
        OURS,
        "Gaps, wiring and heat losses",
    ),
    "mli": _p(
        "Effective emissivity of the tanker's blankets",
        0.02,
        "ratio",
        0.01,
        0.05,
        "triangular",
        "assumption",
        OURS,
        "Real blankets with seams are worse than samples",
    ),
    "shadow": _p(
        "Worst shadow on Webb's solar panel",
        3,
        "%",
        0,
        3,
        "fixed",
        "calculated",
        "Rays traced on NASA's 3D model",
        "Right for this model of the tanker only",
    ),
    "rel_shape": _p(
        "Spread of spacecraft failures, Weibull shape",
        0.4521,
        "ratio",
        0.4521,
        0.4521,
        "fixed",
        "unverified",
        "Castet and Saleh 2009 and 2010, doi.org/10.1016/j.ress.2009.10.001",
        "We could check only one printed point: 0.964 after 1.98 years. These two values give 0.962",
    ),
    "rel_scale": _p(
        "Spread of spacecraft failures, Weibull scale",
        2607,
        "years",
        2607,
        2607,
        "fixed",
        "unverified",
        "Castet and Saleh 2009 and 2010, doi.org/10.1016/j.ress.2009.10.001",
        "1,584 satellites near Earth. L2 and a robot tanker could be worse",
    ),
    # the electric alternative
    "pod_mass": _p(
        "Small electric pod that stays attached",
        450,
        "kg",
        300,
        700,
        "triangular",
        "design",
        OURS,
        "One thruster string and a spare, panels, xenon and a clamp",
    ),
    "pod_sunlit": _p(
        "Pod area that sunlight pushes on",
        6,
        "m2",
        4,
        9,
        "fixed",
        "design",
        OURS,
        "Body plus panels for a 600 W thruster",
    ),
    "pod_isp": _p(
        "How well a small Hall thruster uses xenon",
        1500,
        "s",
        1300,
        1700,
        "uniform",
        "assumption",
        "Usual range for a 600 W Hall thruster",
        "Not a chosen product",
    ),
    "pod_thrust": _p(
        "Push of a small Hall thruster",
        39,
        "mN",
        30,
        42,
        "uniform",
        "assumption",
        "Usual range for a 600 W Hall thruster",
        "Not a chosen product",
    ),
}


def v(key: str) -> float:
    """The central value of one input."""
    return P[key].value


def sample(keys: list[str], n: int, seed: int) -> dict[str, np.ndarray]:
    """n random draws of the named inputs, the same every time for the same seed."""
    if n < 1:
        raise ValueError("n must be at least 1")
    u = np.random.default_rng(seed).random((n, len(keys)))
    return {k: P[k].quantile(u[:, i]) for i, k in enumerate(keys)}


def positive(**values: float) -> None:
    """Refuse nonsense before it reaches the physics."""
    for name, x in values.items():
        if not np.all(np.isfinite(x)) or np.any(np.asarray(x) <= 0):
            raise ValueError(f"{name} must be a positive number, got {x}")


def not_negative(**values: float) -> None:
    for name, x in values.items():
        if not np.all(np.isfinite(x)) or np.any(np.asarray(x) < 0):
            raise ValueError(f"{name} must be zero or more, got {x}")
