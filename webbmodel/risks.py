"""Engineering risk register. Severity and likelihood are our own judgement on a 1 to 5 scale, not statistics."""

from __future__ import annotations

from dataclasses import asdict, dataclass

SEVERITY = {
    1: "Small nuisance",
    2: "Some observing time lost",
    3: "Servicing fails, Webb unharmed",
    4: "Webb permanently worse",
    5: "Webb lost",
}
LIKELIHOOD = {1: "Very unlikely", 2: "Unlikely", 3: "Possible", 4: "Likely", 5: "Expected unless fixed"}


@dataclass(frozen=True)
class Risk:
    id: str
    area: str
    what: str
    severity: int
    likelihood: int
    result: str
    plan: str
    evidence: str
    unknown: str
    model: str = ""  # which part of this project tests it

    def __post_init__(self) -> None:
        if not (1 <= self.severity <= 5 and 1 <= self.likelihood <= 5):
            raise ValueError(f"{self.id}: scores run from 1 to 5")

    @property
    def score(self) -> int:
        return self.severity * self.likelihood


RISKS = [
    Risk(
        "R01",
        "Docking fit",
        "The jaws do not fit Webb's launch ring, or something is in the way",
        3,
        4,
        "The tanker cannot hold on and goes home unused",
        "Get the real ring drawings first. Survey Webb up close from a distance before any contact",
        "The ring is named in Menzel et al. 2023, Table 3. No public drawing of it was found",
        "Ring size, edge shape, leftover bolts and blankets",
    ),
    Risk(
        "R02",
        "Propellant transfer",
        "A valve closed by hand on Earth will not open, or will not close again",
        5,
        3,
        "A steady leak that empties a tank and pushes Webb off course",
        "Practise on a full copy. Close and cap behind the valve. If the cap will not come off, stop and steer instead",
        "NASA practised valve work on the Space Station, and cancelled the follow-up mission OSAM-1 in 2024",
        "Where Webb's valves are and how they are locked",
    ),
    Risk(
        "R03",
        "Propellant compatibility",
        "Seals or metals react slowly with hydrazine or the oxidiser, or the two liquids meet",
        5,
        2,
        "A leak or a fire in the line",
        "One liquid at a time, separate lines, couplings that cannot fit the wrong valve. Use only materials "
        "with long soak tests",
        "US Air Force soak tests and the papers listed on the materials page",
        "Which seal materials sit inside Webb's own valves after decades",
    ),
    Risk(
        "R04",
        "Pressure",
        "Filling squeezes the trapped gas in Webb's tanks past their limit",
        5,
        2,
        "A burst tank",
        "Pump slowly with a pressure stop and a flow limit. Leave part of the tank empty",
        "Maximum pressure of 350 psi: Menzel et al. 2023, section 4.1",
        "Gas volume left in the tanks today",
    ),
    Risk(
        "R05",
        "Pointing",
        "Shaking from the tanker blurs pictures",
        4,
        4,
        "Long exposures lose sharpness while it stays attached",
        "Switch off wheels and pumps during exposures, soft mounts, and a test on the ground with a stand-in for Webb",
        "Limit of about 6.6 mas per axis, 1 mas measured: Beichman et al. 2014 and Rigby et al. 2023",
        "Webb's real bending modes. Our sum treats it as rigid apart from one soft mount",
        "pointing.allowed_force",
    ),
    Risk(
        "R06",
        "Balance",
        "Sunlight twists the pair more, so the wheels fill faster",
        2,
        4,
        "More wheel unloading, more propellant, and limits on where Webb can look",
        "Turn the tanker's own panels to balance the push. Plan targets so the twists cancel",
        "95 N m s of storage: Menzel et al. 2023, section 4.5.1",
        "Webb's real balance point and how its shield mirrors light",
        "pointing.twist",
    ),
    Risk(
        "R07",
        "Contact",
        "The tanker arrives too fast or off centre",
        4,
        2,
        "A hard knock spins Webb or damages the ring",
        "Arrive below 2 cm/s on springs. Back away by default if anything looks wrong",
        "Our docking sum: 5 cm/s and 15 cm off centre still uses only about a tenth of the wheel storage",
        "How the ring and body flex on contact",
        "pointing.docking",
    ),
    Risk(
        "R08",
        "Optical contamination",
        "Exhaust or leaked liquid freezes onto cold mirrors",
        4,
        3,
        "Dimmer pictures for good",
        "All braking ends 5 m out. Keep every jet and vent on the Sun side, where the shield blocks the view "
        "to the mirrors",
        "Cold side at or below 55 K: Menzel et al. 2023",
        "Gas that bounces or drifts around the edge of the shield. Not modelled",
        "heat.film",
    ),
    Risk(
        "R09",
        "Thermal contamination",
        "Heat from the tanker warms the shield or the telescope",
        2,
        2,
        "A small rise in background light",
        "Keep the tanker in the shadow of the shield's Sun side and wrap it well",
        "Our sum: under 0.1% more heat on the Sun side",
        "Glow reaching the cold side past the shield's edges",
        "heat.warmth_on_shield",
    ),
    Risk(
        "R10",
        "Autonomy",
        "The tanker misreads a picture and keeps going",
        5,
        2,
        "It hits Webb",
        "Stop points that need a yes from Earth. Separate collision sensor with the right to abort",
        "A signal takes about 5 seconds each way",
        "How glare from the silver shield looks to cameras and laser sensors",
    ),
    Risk(
        "R11",
        "Communications",
        "The tanker blocks Webb's antenna, or its own link drops",
        3,
        3,
        "Lost contact during a critical step",
        "Check the view of the dish at every angle. Every step must be safe if the link stops",
        "Webb talks to Earth through one steerable dish on the Sun side",
        "Exact dish position against the docked tanker",
    ),
    Risk(
        "R12",
        "Space environment",
        "Radiation, dust hits or static wear out parts sooner than planned",
        3,
        3,
        "The tanker fails while attached and becomes dead weight",
        "Spare units for anything critical, and a spring release that works without power",
        "In 2022 one dust hit on Webb's mirror was larger than the team had planned for",
        "Parts life at L2 for a robot this complex",
    ),
    Risk(
        "R13",
        "Long life",
        "The tanker stops working before 15 years are up",
        4,
        2,
        "Webb is left carrying 1.6 tonnes it cannot steer",
        "Keep enough of Webb's own propellant to take over. Design the release to work last of all",
        "About 9 in 10 satellites near Earth still work after 15 years (Weibull fit, see parameters)",
        "Docking craft are newer and more complex than the satellites in that count",
        "heat.survives",
    ),
    Risk(
        "R14",
        "Orbit",
        "A missed correction lets the pair drift",
        4,
        2,
        "More propellant to return, or a lost orbit",
        "Two independent ways to fire, with Webb as backup",
        "An error grows 2.3 times in 21 days in our orbit model",
        "How Webb's own computer would react to outside pushes",
        "orbit.Halo.e_fold_days",
    ),
]


def table() -> list[dict]:
    return [asdict(r) | {"score": r.score} for r in sorted(RISKS, key=lambda r: -r.score)]
