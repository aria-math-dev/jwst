// steps, texts and controls of the unfolding scene. The 3D itself is in site/unfold.html
const ST = [
  [
    'In the rocket',
    '25 Dec 2021',
    'Rocket',
    'Everything is folded up inside the nose cone, which has about 4.6 m of usable width. The near half of the cone is left out here, so you can look in.',
    'The open mirror is 6.5 m wide and the sunshield is about 21 m long. Folding was the only way to launch them.',
    'bus',
  ],
  [
    'Solar panel opens',
    'Launch day, about 30 minutes in',
    'Solar panel',
    'Five panels unfold like a paper fan at the back of the spacecraft.',
    'Webb was running on a battery that lasts about 13 hours. Power comes first.',
    'solar',
  ],
  [
    'Antenna is released',
    'Day 1',
    'Antenna',
    'The dish on the Sun side is freed and turned toward Earth.',
    'Pictures and commands travel through it, so it had to be tested early.',
    'dish',
  ],
  [
    'Pallets fold down',
    'Day 3',
    'Pallets',
    'Two long arms swing down from upright to flat: first the front one, then the back one.',
    'They carry the folded sunshield. Think of lowering two drawbridges.',
    'pallet',
  ],
  [
    'Tower lifts the telescope',
    'Day 4',
    'Tower',
    'The telescope rises 1.2 m away from the spacecraft below it.',
    'This makes room for the sunshield and puts distance between hot and cold.',
    'tower',
  ],
  [
    'Balance flap swings out',
    'Day 5',
    'Flap',
    'A spring swings a small stiff panel out at the back end.',
    'Sunlight pushes very gently on the shield. The flap balances that push, so Webb spends less effort holding still.',
    'flap',
  ],
  [
    'Pins open, covers roll back',
    'Day 5',
    'Pins',
    '107 pins let go one after another. Then the covers that protected the sheets roll away to the sides.',
    'If one pin stayed shut, the sheets could not come out. There was no way to go and fix it.',
    'cover',
  ],
  [
    'Left boom pulls one corner out',
    'Day 6',
    'Left boom',
    'The sheets are still a long narrow strip with a hole for the tower. A telescoping arm slides out and drags one corner with it.',
    'Cables and pulleys guide the sheet, because a loose film could snag on something.',
    'boom',
  ],
  [
    'Right boom pulls the other corner',
    'Day 6, that evening',
    'Right boom',
    'The second arm slides out the other way. The strip has become a kite, 21 m long and 14 m wide.',
    'All five sheets are out now, but they are slack and lie almost on top of each other.',
    'boom',
  ],
  [
    'Five layers are pulled tight',
    'Days 9 and 10',
    'Tighten',
    'Motors reel in 90 cables. The layer nearest the Sun is pulled flat first. Then the next one rises off it, up to layer 5.',
    'The empty gaps between the layers are what stop the heat. They are wider at the edges, so heat can slip out sideways.',
    'shield',
  ],
  [
    'Small mirror swings out',
    'Day 11',
    'Small mirror',
    'A tripod swings the secondary mirror out in front of the big one.',
    'Without it, no light would ever reach the cameras.',
    'sm',
  ],
  [
    'Radiator opens',
    'Day 12',
    'Radiator',
    'A dark panel springs open behind the big mirror.',
    'It lets the cameras give off their heat to cold space.',
    'rad',
  ],
  [
    'Mirror wings close',
    'Days 13 and 14',
    'Wings',
    'The two side wings, with three hexagons each, swing forward and lock.',
    'Now all 18 pieces are in place. The large unfolding is finished.',
    'wing',
  ],
  [
    'Ready at L2',
    'Day 30',
    'Ready',
    'Small motors have moved each mirror piece off its launch rest. A last burn puts Webb in orbit around L2.',
    'Next came months of cooling down and lining up the mirrors.',
    'pm',
  ],
];
const PT = {
  pm: [
    'Main mirror',
    'Cold',
    'Collects light, like a bucket collects rain. It is made of 18 gold-coated hexagons.',
  ],
  wing: [
    'Mirror wings',
    'Cold',
    'The left and right edges of the main mirror. They fold back so it fits in the rocket.',
  ],
  sm: [
    'Secondary mirror',
    'Cold',
    'Catches light from the big mirror and sends it back through the hole in the middle.',
  ],
  aos: [
    'Centre optics',
    'Cold',
    'A black tube that leads light to two more mirrors inside. One of them tilts to keep pictures steady.',
  ],
  isim: [
    'Cameras and instruments',
    'Cold',
    'The box behind the mirror where pictures and measurements are made.',
  ],
  rad: ['Radiator', 'Cold', 'A black panel that gives off the heat made by the instruments.'],
  tower: ['Tower', 'Between', 'A pole that lifts the telescope away from the warm spacecraft.'],
  shield: [
    'Sunshield',
    'Hot below, cold above',
    'Five thin sheets that block the Sun, like five umbrellas with air gaps, except that the gaps are empty space.',
  ],
  pallet: ['Pallets', 'Warm', 'The front and back arms that carry the sunshield.'],
  cover: ['Covers', 'Warm', 'Protect the folded sunshield during launch. They roll away afterwards.'],
  flap: [
    'Balance flap',
    'Warm',
    'A stiff panel at the back. It balances the gentle push of sunlight on the shield.',
  ],
  boom: ['Side booms', 'Warm', 'Arms that slide out and pull the sunshield open.'],
  bus: ['Spacecraft body', 'Warm', 'The engine room: computer, fuel tanks, thrusters and turning wheels.'],
  solar: ['Solar panel', 'Hot', 'Turns sunlight into about 2,000 watts of electricity.'],
  dish: ['Antenna', 'Warm', 'Talks to Earth, 1.5 million km away.'],
};
// Deployment: the 3D model is unfold.html; picking a part here asks it to open that step
{
  const STEP = {
    pm: 13,
    wing: 12,
    sm: 9,
    aos: 9,
    isim: 10,
    rad: 10,
    tower: 5,
    shield: 8,
    pallet: 4,
    cover: 6,
    flap: 6,
    boom: 7,
    bus: 1,
    solar: 2,
    dish: 3,
  };
  let sel = '';
  const info = () => {
    [...$('spc').children].forEach(b => {
      b.classList.toggle('on', b.dataset.k === sel);
      b.setAttribute('aria-pressed', b.dataset.k === sel);
    });
    $('spi').innerHTML = sel
      ? `<b>${PT[sel][0]}</b><p>${PT[sel][2]}</p><p><b>Temperature:</b> ${PT[sel][1].toLowerCase()}</p>`
      : '<b>No part picked</b><p>Choose a name here.</p>';
  };
  for (const k in PT) {
    const b = document.createElement('button');
    b.className = 'round';
    b.dataset.k = k;
    b.textContent = PT[k][0];
    b.onclick = () => {
      sel = sel === k ? '' : k;
      info();
      if (sel) $('unfold').contentWindow?.postMessage({ webbStep: STEP[k] }, '*');
    };
    $('spc').append(b);
  }
  info();
}
