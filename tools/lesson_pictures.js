// The 3D pictures used by the lesson animations. lesson_pictures.py adds this to the end of
// site/unfold.html, so it shares that scene: NASA's model, the materials and the lights.

window.HALT = true;
[stars, sky, light, heat].forEach(o => (o.visible = false));
scene.background = null;
renderer.setClearAlpha(0);
renderer.setPixelRatio(1);
renderer.shadowMap.autoUpdate = true;

const STUDIO = new THREE.Group();
scene.add(STUDIO);
const fill = new THREE.DirectionalLight(0xbcd0ff, 0);
scene.add(fill);

const perspective = (from, at, span, fov = 20) => {
  const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 2000);
  const back = span / 2 / Math.tan((fov * Math.PI) / 360);
  cam.position
    .set(...from)
    .normalize()
    .multiplyScalar(back)
    .add(V(...at));
  cam.target = V(...at);
  return cam;
};
const flat = (from, at, span) => {
  const cam = new THREE.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.1, 400);
  cam.position
    .set(...from)
    .normalize()
    .multiplyScalar(120)
    .add(V(...at));
  cam.target = V(...at);
  return cam;
};
const noise = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// lights: where the Sun is, its strength, the cold fill from the other side, and how much the surroundings reflect
const lit = (from, power, fillFrom, fillPower, reflect = 1, surroundings = SPACE) => {
  scene.environment = surroundings;
  sun.position
    .set(...from)
    .normalize()
    .multiplyScalar(40);
  sun.intensity = power;
  fill.position.set(...fillFrom);
  fill.intensity = fillPower;
  under.intensity = 0;
  scene.traverse(o => {
    if (o.material)
      for (const m of [o.material].flat()) if ('envMapIntensity' in m) m.envMapIntensity = reflect;
  });
};
const only = (...groups) => {
  for (const o of [craft, rocket, STUDIO]) o.visible = groups.includes(o);
};
const webbAt = step => {
  p = step;
  pose();
  only(craft);
  craft.traverse(o => (o.visible = true));
};
const studio = build => {
  only(STUDIO);
  STUDIO.clear();
  build(STUDIO);
};
const shade = (color, metalness, roughness, extra) => std(color, metalness, roughness, extra);
const put = (geo, mat, x = 0, y = 0, z = 0, parent = STUDIO) => {
  const m = mesh(geo, mat, parent, x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const cylinder = (top, bottom, height, parts = 96, open = false, from = 0, arc = Math.PI * 2) =>
  new THREE.CylinderGeometry(top, bottom, height, parts, 1, open, from, arc);
const turned = (points, from = 0, arc = Math.PI * 2, parts = 96) =>
  new THREE.LatheGeometry(
    points.map(q => new THREE.Vector2(...q)),
    parts,
    from,
    arc,
  );
const painted = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

// What shiny things reflect. Space is nearly black, which makes lab objects look dull, so those get soft boxes of light
const SPACE = scene.environment;
const SOFTBOXES = (() => {
  const room = new THREE.Scene();
  room.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(50, 48, 24),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader:
          'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 d;void main(){float h=d.y;vec3 c=mix(vec3(.05,.06,.085),vec3(.15,.175,.22),smoothstep(-.25,.6,h));c+=vec3(.5,.55,.65)*exp(-pow((h-.06)*9.,2.))*.5;gl_FragColor=vec4(c,1.);}',
      }),
    ),
  );
  const lamp = (pos, w, h, color, power) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  lamp([-22, 20, 12], 16, 9, 0xfff4e4, 5);
  lamp([20, 16, 18], 8, 20, 0xdfeaff, 2.6);
  lamp([4, 28, -14], 24, 8, 0xffffff, 3);
  lamp([-10, 4, 30], 5, 16, 0xffffff, 1.6);
  lamp([-6, 26, 22], 26, 3, 0xffffff, 2.4);
  lamp([14, 27, 4], 3, 24, 0xcfe0ff, 2);
  lamp([-20, 25, -12], 20, 4, 0xffeed8, 2.4);
  return new THREE.PMREMGenerator(renderer).fromScene(room, 0.02, 0.1, 100).texture;
})();

const PICTURES = {};

// ---------- Webb ----------
PICTURES['webb-three-quarter'] = [
  900,
  900,
  () => (
    webbAt(12),
    lit([-0.5, 0.9, 1], 3.4, [1, -0.6, -0.4], 1.6),
    perspective([0.72, 0.2, 0.68], [0, 2.1, 0], 25)
  ),
];
PICTURES['webb-side'] = [
  900,
  900,
  () => {
    webbAt(12);
    lit([0.75, -1, 0.35], 4.4, [0.8, 0.9, 0.6], 3.4, 1.5);
    const cam = perspective([0.9, 0.12, 0.42], [0, 2.6, 0], 25);
    cam.up.set(0, 0, 1);
    return cam;
  },
];
PICTURES['webb-above-tanker'] = [
  1100,
  1100,
  () => (
    webbAt(12),
    lit([-0.6, -0.7, 0.8], 3.4, [0.7, 0.8, 0.7], 1.5),
    perspective([0.62, -0.16, 0.76], [0, 1.6, 0], 25)
  ),
];
PICTURES['webb-folded'] = [
  500,
  1000,
  () => (
    webbAt(0),
    lit([-0.7, 0.5, 1], 3.6, [1, 0.1, 0.5], 1.2),
    perspective([0.35, 0.05, 0.93], [0, 3.9, 0], 13.5)
  ),
];
for (let i = 0; i <= 48; i++)
  PICTURES['opening/' + String(i).padStart(2, '0')] = [
    720,
    450,
    () => {
      webbAt(i / 4);
      lit([-0.6, 0.8, 1], 3.4, [1, -0.5, 0.2], 1.3);
      return perspective([0.6, 0.28, 0.75], [0, 2.2, 0], 15.5);
    },
  ];

// The telescope alone, seen from straight ahead: the middle and the two wings are separate so the wings can fold
const face = (...shown) => {
  webbAt(12);
  for (const child of craft.children) child.visible = child === scope;
  for (const g of [smBottom, smTop1, smTop2, adir]) g.visible = false;
  wingA.visible = shown.includes('a');
  wingB.visible = shown.includes('b');
  for (const child of scope.children)
    if (![smBottom, smTop1, smTop2, adir, wingA, wingB].includes(child))
      child.visible = shown.includes('middle');
  lit([-0.5, 0.8, 1], 3, [1, -0.4, 0.6], 1.1);
  return flat([0, 0, 1], [0, 5.06, 0], 7.4);
};
PICTURES['mirror-all'] = [1000, 1000, () => face('middle', 'a', 'b')];
PICTURES['mirror-middle'] = [1000, 1000, () => face('middle')];
PICTURES['mirror-wing-left'] = [1000, 1000, () => face('a')];
PICTURES['mirror-wing-right'] = [1000, 1000, () => face('b')];
PICTURES['hubble-mirror'] = [
  500,
  500,
  () => {
    studio(() => {
      const glass = put(
        new THREE.SphereGeometry(5, 160, 96, 0, Math.PI * 2, Math.PI - 0.2425, 0.1975),
        shade(0xe9eef6, 1, 0.03),
      );
      glass.rotation.x = Math.PI / 2;
      glass.position.z = 5;
      put(new THREE.TorusGeometry(1.215, 0.035, 24, 128), MAT.alu, 0, 0, 0.1);
      put(new THREE.TorusGeometry(0.225, 0.025, 24, 96), MAT.black, 0, 0, 0.03);
      put(new THREE.CircleGeometry(0.23, 64), shade(0x050608, 0, 0.9), 0, 0, -0.02);
    });
    lit([-0.5, 0.8, 1], 1.5, [1, -0.4, 0.6], 0.6, 1.1, SOFTBOXES);
    return perspective([0.16, 0.1, 1], [0, 0, 0], 2.62, 24);
  },
];

// ---------- the rocket: an Ariane 5, sizes in metres, built from simple turned shapes ----------
const panels = (base, seam, rows, columns, marks = () => {}) =>
  painted(1024, 1024, (x, w, h) => {
    const r = noise(7);
    x.fillStyle = base;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      x.fillStyle = `rgba(${r() < 0.5 ? '60,55,50' : '255,255,255'},${0.02 + 0.03 * r()})`;
      x.fillRect(r() * w, r() * h, 4 + r() * 50, 40 + r() * 320);
    }
    x.strokeStyle = seam;
    x.lineWidth = 2;
    for (let i = 0; i <= rows; i++) x.strokeRect(-2, (i * h) / rows, w + 4, 0);
    for (let i = 0; i < columns; i++) x.strokeRect((i * w) / columns, -2, 0, h + 4);
    marks(x, w, h);
  });
const WHITE = () => shade(0xffffff, 0, 0.5, { map: panels('#eeece7', '#b9b6ae', 9, 12) });
const nozzle = (r, h, y, parent, x = 0, z = 0) =>
  put(
    turned([
      [r * 0.34, h],
      [r * 0.3, h * 0.86],
      [r * 0.5, h * 0.6],
      [r * 0.78, h * 0.28],
      [r, 0],
    ]),
    shade(0x4b4642, 0.9, 0.38),
    x,
    y,
    z,
    parent,
  );
const fairing = (from, arc, inside) => {
  const shape = [
    [2.7, 0],
    [2.7, 9.6],
    ...[...Array(18)].map((_, i) => [2.7 * Math.sqrt(1 - ((i + 1) / 18) ** 2.2), 9.6 + 6.6 * ((i + 1) / 18)]),
  ];
  const g = new THREE.Group();
  STUDIO.add(g);
  put(
    turned(shape, from, arc),
    shade(0xffffff, 0, 0.42, { map: panels('#f3f2ee', '#c9c6bf', 5, 8), side: THREE.FrontSide }),
    0,
    0,
    0,
    g,
  );
  if (inside)
    put(
      turned(
        shape.map(([r, y]) => [Math.max(0, r - 0.1), y - 0.04]),
        from,
        arc,
      ),
      shade(0x9d9a90, 0.2, 0.7, { side: THREE.BackSide }),
      0,
      0,
      0,
      g,
    );
  return g;
};
const rocketLight = () => lit([-1, 0.35, 0.42], 2.5, [1, 0.1, 0.25], 0.5, 0.35);
const onRocket = build => {
  studio(build);
  rocketLight();
  return perspective([0.1, 0.02, 1], [0, 15, 0], 36, 12);
};
PICTURES['rocket-first-stage'] = [
  360,
  1440,
  () =>
    onRocket(() => {
      put(
        cylinder(2.7, 2.7, 23.5),
        shade(0xffffff, 0, 0.55, { map: panels('#d9cfbf', '#a39a8b', 14, 10) }),
        0,
        14.2,
      );
      put(cylinder(2.72, 2.72, 1.2), MAT.carbon, 0, 26.4);
      put(cylinder(2.7, 1.5, 1.6), MAT.black, 0, 1.7);
      nozzle(1.05, 3, -1.4, STUDIO);
    }),
];
PICTURES['rocket-upper-stage'] = [
  360,
  1440,
  () =>
    onRocket(() => {
      put(cylinder(2.7, 2.7, 4.6), WHITE(), 0, 29.2);
      put(cylinder(2.75, 2.75, 0.25), MAT.alu, 0, 31.5);
      put(cylinder(2.5, 1.5, 1.2), MAT.goldfoil, 0, 26.4);
      nozzle(0.9, 2.2, 23.9, STUDIO);
    }),
];
PICTURES['rocket-booster'] = [
  180,
  1440,
  () => {
    studio(() => {
      put(cylinder(1.52, 1.52, 25), WHITE(), 0, 14.5);
      for (const y of [5.5, 13, 20.5]) put(cylinder(1.6, 1.6, 0.16), MAT.alu, 0, y);
      put(
        turned([
          [1.52, 0],
          [1.3, 1.2],
          [0.7, 2.9],
          [0.24, 3.8],
          [0.01, 4],
        ]),
        shade(0xf1efea, 0, 0.45),
        0,
        27,
      );
      put(cylinder(1.52, 1.8, 1.6), shade(0xdedbd4, 0, 0.5), 0, 1.2);
      nozzle(1.5, 2.6, -2, STUDIO);
    });
    rocketLight();
    return perspective([0.1, 0.02, 1], [0, 15, 0], 36, 12);
  },
];
PICTURES['rocket-nose-left'] = [
  480,
  1360,
  () => (
    studio(() => fairing(Math.PI, Math.PI, true)),
    rocketLight(),
    perspective([0.1, 0.02, 1], [0, 8, 0], 17, 12)
  ),
];
PICTURES['rocket-nose-right'] = [
  480,
  1360,
  () => (
    studio(() => fairing(0, Math.PI, true)),
    rocketLight(),
    perspective([0.1, 0.02, 1], [0, 8, 0], 17, 12)
  ),
];
PICTURES['nose-back'] = [
  1000,
  1000,
  () => {
    studio(() => {
      const shape = [
        [2.3, -6],
        [2.3, 2.1],
        ...[...Array(16)].map((_, i) => [
          2.3 * Math.sqrt(1 - ((i + 1) / 16) ** 2.2),
          2.1 + 5 * ((i + 1) / 16),
        ]),
      ];
      const ribs = painted(1024, 1024, (x, w, h) => {
        x.fillStyle = '#77787a';
        x.fillRect(0, 0, w, h);
        x.fillStyle = '#5f6062';
        for (let i = 0; i < 24; i++) x.fillRect((i * w) / 24, 0, 3, h);
        for (let i = 0; i < 12; i++) x.fillRect(0, (i * h) / 12, w, 3);
      });
      put(turned(shape, Math.PI / 2, Math.PI), shade(0xffffff, 0.1, 0.65, { map: ribs }));
    });
    lit([-0.2, 0.5, 1], 1.5, [1, 0, 1], 0.5, 0.6);
    return flat([0, 0, 1], [0, 0, 0], 7.4);
  },
];

// ---------- planets ----------
PICTURES['earth'] = [
  700,
  700,
  () => {
    studio(() => {
      const e = makeEarth();
      e.rotation.set(0.38, 3.6, 0);
      STUDIO.add(e);
      e.userData.air.material.uniforms.l.value = V(-0.9, 0.25, 0.55).normalize();
    });
    lit([-0.9, 0.25, 0.55], 3.4, [1, 0, 0], 0.03, 0);
    return perspective([0, 0, 1], [0, 0, 0], 2.2, 10);
  },
];
PICTURES['earth-edge'] = [
  1600,
  620,
  () => {
    studio(() => {
      const e = makeEarth();
      e.rotation.set(0.1, 5.2, 0.1);
      STUDIO.add(e);
      e.userData.air.material.uniforms.l.value = V(-0.5, 0.7, 0.6).normalize();
    });
    lit([-0.5, 0.7, 0.6], 3.2, [1, 0, 0], 0.03, 0);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.001, 10);
    cam.position.set(0, 0.62, 1.05);
    cam.target = V(0, 0.93, 0.1);
    return cam;
  },
];
PICTURES['moon'] = [
  300,
  300,
  () => {
    studio(() => {
      const m = MADE.Moon();
      m.rotation.y = -1.6;
      STUDIO.add(m);
    });
    lit([-0.9, 0.25, 0.55], 3.2, [1, 0, 0], 0.03, 0);
    return perspective([0, 0, 1], [0, 0, 0], 2.1, 10);
  },
];

// ---------- one layer of the sunshield, taken apart. Seen without perspective, so a slab can slide straight up ----------
const SLAB = [4.4, 3.4];
// thin films shade themselves badly, so they cast and catch no shadows
const smoothLit = m => {
  m.castShadow = m.receiveShadow = false;
  return m;
};
const grid = new Map();
const cell = (i, j, seed) => {
  const key = i + ',' + j + ',' + seed;
  if (!grid.has(key)) {
    const s = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
    grid.set(key, s - Math.floor(s));
  }
  return grid.get(key);
};
const smooth2 = (x, y, seed) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = ease(x - i),
    v = ease(y - j);
  return (
    lerp(
      lerp(cell(i, j, seed), cell(i + 1, j, seed), u),
      lerp(cell(i, j + 1, seed), cell(i + 1, j + 1, seed), u),
      v,
    ) *
      2 -
    1
  );
};
// foil creases: sharp ridges between soft pillows, at four sizes, each bent by the last
const waves = (x, z, seed) => {
  const bx = x + 0.5 * smooth2(x * 0.9, z * 0.9, seed + 9),
    bz = z + 0.5 * smooth2(x * 0.9 + 5, z * 0.9, seed + 10);
  let sum = 0.55 * smooth2(bx * 0.8, bz * 0.8, seed);
  for (const [f, k] of [
    [1.3, 0.42],
    [2.9, 0.19],
    [6.1, 0.075],
    [12.7, 0.026],
  ])
    sum += k * (1 - 2 * Math.abs(smooth2(bx * f, bz * f * 0.8, seed + f)));
  return sum;
};
const sheet = (seed, size, thick, mat) => {
  const g = new THREE.BoxGeometry(SLAB[0], thick, SLAB[1], 300, 1, 240),
    at = g.attributes.position;
  for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) + size * waves(at.getX(i), at.getZ(i), seed));
  g.computeVertexNormals();
  return smoothLit(put(g, mat));
};
const slabView = () => flat([0.62, 0.62, 0.9], [0, 0, 0], 4);
const slabLight = (reflect = 1) => lit([-0.6, 1, 0.5], 1.3, [1, 0.4, 0.8], 0.5, reflect, SOFTBOXES);
PICTURES['slab-aluminium'] = [
  1000,
  720,
  () => (studio(() => sheet(1, 0.1, 0.05, shade(0xeef1f5, 1, 0.16))), slabLight(1.15), slabView()),
];
PICTURES['slab-silicon'] = [
  1000,
  720,
  () => (studio(() => sheet(2, 0.1, 0.05, shade(0xb98ad8, 1, 0.17))), slabLight(1.35), slabView()),
];
PICTURES['slab-kapton'] = [
  1000,
  720,
  () => {
    studio(() => {
      const depth = painted(512, 128, (x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#f0a22c');
        g.addColorStop(0.35, '#c26a0c');
        g.addColorStop(1, '#7d3a04');
        x.fillStyle = g;
        x.fillRect(0, 0, w, h);
      });
      const amber = o =>
        new THREE.MeshPhysicalMaterial({
          roughness: 0.22,
          metalness: 0.05,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          ...o,
        });
      const side = amber({ map: depth, emissive: 0x7a3200, emissiveIntensity: 0.25 }),
        top = amber({ color: 0xc2760f });
      const g = new THREE.BoxGeometry(SLAB[0], 0.6, SLAB[1], 200, 1, 160),
        at = g.attributes.position;
      for (let i = 0; i < at.count; i++)
        if (at.getY(i) > 0) at.setY(i, at.getY(i) + 0.02 * waves(at.getX(i), at.getZ(i), 4));
      g.computeVertexNormals();
      put(g, [side, side, top, top, side, side]);
    });
    slabLight(0.9);
    return slabView();
  },
];

// ---------- the five layers, stretched apart so the gaps can be seen ----------
const layerShape = (k, n = 5) => {
  const w = 7 - k * 0.32,
    d = 3.2 - k * 0.16;
  const g = new THREE.PlaneGeometry(2, 2, 160, 80);
  const at = g.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const u = at.getX(i),
      v = at.getY(i);
    const wide = 1 - 0.62 * Math.abs(u) ** 1.25;
    const x = u * w,
      z = v * d * wide;
    const rise = (0.16 + k * 0.2) * Math.abs(u) ** 1.35;
    const ripple = 0.07 * waves(x * 0.6, z * 0.9, k + 20);
    at.setXYZ(i, x, rise + ripple, z);
  }
  g.computeVertexNormals();
  return g;
};
for (let k = 0; k < 5; k++)
  PICTURES['layer-' + (k + 1)] = [
    1400,
    420,
    () => {
      studio(() => smoothLit(put(layerShape(k), shade(k < 2 ? 0xd9a4bd : 0xe6eaef, 1, 0.2))));
      lit([-0.5, 0.6, 1], 1, [1, 0.8, 0.3], 0.4, 1.1, SOFTBOXES);
      return flat([0, 0.13, 1], [0, 0.25, 0], 4.5);
    },
  ];
PICTURES['telescope-side'] = [
  700,
  700,
  () => {
    webbAt(12);
    for (const child of craft.children) child.visible = [scope, legs].includes(child);
    lit([-0.5, 0.9, 1], 3, [1, -0.6, 0.4], 1.4, 1);
    return perspective([0.55, 0.2, 0.8], [0, 4.9, 1.6], 15);
  },
];

// ---------- a piece of the sunshield's first layer, filling the whole frame ----------
PICTURES['film-panel'] = [
  1600,
  900,
  () => {
    studio(() => {
      const g = new THREE.PlaneGeometry(16, 9, 640, 360),
        at = g.attributes.position;
      const seamX = [-3.2, 0, 3.2],
        seamY = [1.52, -1.52];
      for (let i = 0; i < at.count; i++) {
        const x = at.getX(i),
          y = at.getY(i);
        let z = 0.1 * waves(x * 0.5, y * 0.5, 3);
        for (const s of seamX)
          z +=
            0.05 * Math.exp(-(((x - s) / 0.05) ** 2)) +
            0.022 * Math.sin(y * 7 + s) * Math.exp(-(((x - s) / 0.3) ** 2));
        for (const s of seamY)
          z +=
            0.05 * Math.exp(-(((y - s) / 0.05) ** 2)) +
            0.022 * Math.sin(x * 6 + s) * Math.exp(-(((y - s) / 0.3) ** 2));
        at.setZ(i, z);
      }
      g.computeVertexNormals();
      smoothLit(put(g, shade(0xc592b6, 1, 0.22)));
    });
    lit([-0.8, 0.9, 0.55], 1.6, [1, -0.3, 0.6], 0.5, 1, SOFTBOXES);
    return flat([0.12, -0.22, 1], [0, 0, 0], 8.4);
  },
];
PICTURES['grain'] = [
  200,
  200,
  () => {
    studio(() => {
      const g = new THREE.IcosahedronGeometry(1, 24),
        at = g.attributes.position,
        v = V(0, 0, 0);
      for (let i = 0; i < at.count; i++) {
        v.fromBufferAttribute(at, i);
        const k =
          1 +
          0.2 * Math.sin(v.x * 3 + 1) * Math.cos(v.y * 4) +
          0.1 * Math.sin(v.z * 9 + v.x * 5) +
          0.05 * Math.sin(v.y * 17 + v.z * 13);
        at.setXYZ(i, v.x * k * 1.15, v.y * k * 0.85, v.z * k);
      }
      g.computeVertexNormals();
      put(g, shade(0x7c6f62, 0.1, 0.85));
    });
    lit([-0.7, 0.8, 0.6], 4, [1, -0.3, 0.4], 0.5, 0.5);
    return perspective([0, 0, 1], [0, 0, 0], 2.8);
  },
];

// ---------- the cooler, cut open along its length ----------
const halfPipe = (r, wall, length, mat, inside, parent = STUDIO) => {
  // the far half of a tube lying along x, with its cut edges
  const g = new THREE.Group();
  parent.add(g);
  const back = [Math.PI / 2, Math.PI];
  put(cylinder(r, r, length, 96, true, ...back), mat, 0, 0, 0, g);
  put(cylinder(r - wall, r - wall, length, 96, true, ...back), inside, 0, 0, 0, g);
  for (const s of [-1, 1]) put(new THREE.BoxGeometry(wall, length, 0.02), mat, s * (r - wall / 2), 0, 0, g);
  g.rotation.z = Math.PI / 2;
  return g;
};
const STEEL = () => shade(0xc4c9d0, 1, 0.24),
  DULL = () => shade(0x565c66, 0.9, 0.5),
  COPPER = () => shade(0xc9743f, 1, 0.22),
  BRASS = () => shade(0xd9a84a, 1, 0.2);
const benchLight = () => lit([-0.5, 0.9, 0.8], 1.5, [1, -0.2, 0.7], 0.6, 1, SOFTBOXES);
PICTURES['cooler'] = [
  1600,
  900,
  () => {
    studio(() => {
      // the pump stands upright on the left: both pistons squeeze the gas in the middle
      const pump = halfPipe(0.62, 0.1, 2.5, STEEL(), DULL());
      pump.rotation.z = 0;
      pump.position.set(-2.95, 0, 0);
      for (const s of [-1, 1]) {
        const cap = put(
          cylinder(0.72, 0.72, 0.16, 96, false, Math.PI / 2, Math.PI),
          STEEL(),
          -2.95,
          s * 1.3,
          0,
        );
        cap.castShadow = false;
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * (0.62 + i * 0.19);
          put(
            cylinder(0.035, 0.035, 0.08, 6),
            DULL(),
            -2.95 + 0.66 * Math.sin(a),
            s * 1.41,
            0.66 * Math.cos(a),
          );
        }
      }
      halfPipe(0.44, 0.06, 5.3, STEEL(), DULL()).position.x = 0.31;
      for (const x of [-2.25, -0.62]) halfPipe(0.56, 0.16, 0.14, STEEL(), DULL()).position.x = x;
      const end = put(cylinder(0.47, 0.47, 0.34, 96, false, Math.PI / 2, Math.PI), COPPER(), 3.1, 0, 0);
      end.rotation.z = Math.PI / 2;
      const out = put(cylinder(0.06, 0.06, 0.9), COPPER(), 2.55, -0.85, -0.1);
      out.castShadow = true;
      put(cylinder(0.17, 0.05, 0.2), BRASS(), 2.55, -1.2, -0.1);
      put(cylinder(0.05, 0.17, 0.2), BRASS(), 2.55, -1.4, -0.1);
    });
    benchLight();
    return flat([0, 0.1, 1], [0, 0, 0], 4.5);
  },
];
PICTURES['cooler-mesh'] = [
  200,
  300,
  () => {
    studio(() => {
      const weaveT = painted(128, 128, (x, w) => {
        x.fillStyle = '#15171b';
        x.fillRect(0, 0, w, w);
        x.strokeStyle = '#c9ced6';
        x.lineWidth = 3;
        for (let i = 0; i <= 16; i++) {
          x.strokeRect(i * 8, -4, 0, 140);
          x.strokeRect(-4, i * 8, 140, 0);
        }
      });
      put(new THREE.BoxGeometry(0.5, 0.76, 0.1), shade(0xffffff, 0.7, 0.4, { map: weaveT }));
    });
    benchLight();
    return flat([0, 0.1, 1], [0, 0, 0], 0.9);
  },
];
PICTURES['piston'] = [
  500,
  260,
  () => {
    studio(() => {
      put(cylinder(0.5, 0.5, 0.34), BRASS());
      for (const y of [-0.08, 0.08])
        put(new THREE.TorusGeometry(0.5, 0.014, 12, 96).rotateX(Math.PI / 2), MAT.black, 0, y);
      put(cylinder(0.14, 0.14, 0.1), STEEL(), 0, 0.2);
    });
    benchLight();
    return flat([0, 0.25, 1], [0, 0, 0], 0.62);
  },
];

// ---------- a thruster, cut open ----------
const bellShape = [
  [0.5, 0],
  [0.42, 0.25],
  [0.22, 0.5],
  [0.2, 0.6],
  [0.3, 0.82],
  [0.56, 1.25],
  [0.82, 1.75],
  [1.02, 2.3],
];
PICTURES['thruster'] = [
  1600,
  900,
  () => {
    studio(() => {
      const g = new THREE.Group();
      STUDIO.add(g);
      const shape = new THREE.SplineCurve(bellShape.map(q => new THREE.Vector2(...q)))
        .getPoints(60)
        .map(q => [q.x, q.y]);
      const metal = shade(0x9a8f86, 1, 0.3),
        inner = shade(0x4a3f39, 0.9, 0.45);
      put(turned(shape, Math.PI / 2, Math.PI), inner, 0, 0, 0, g);
      put(
        turned(
          shape.map(([r, y]) => [r + 0.07, y]),
          Math.PI / 2,
          Math.PI,
        ),
        metal,
        0,
        0,
        0,
        g,
      );
      const edge = new THREE.Shape();
      shape.forEach(([r, y], i) => (i ? edge.lineTo(r, y) : edge.moveTo(r, y)));
      [...shape].reverse().forEach(([r, y]) => edge.lineTo(r + 0.07, y));
      for (const s of [1, -1]) {
        const m = put(new THREE.ShapeGeometry(edge), shade(0xd8cfc6, 1, 0.28), 0, 0, 0.005, g);
        m.scale.x = s;
      }
      g.rotation.z = -Math.PI / 2;
      g.position.x = 0.5;
      const chamber = halfPipe(0.58, 0.08, 1.7, shade(0xa9a39c, 1, 0.28), DULL());
      chamber.position.x = -0.35;
      const plate = put(cylinder(0.72, 0.72, 0.14, 96, false, Math.PI / 2, Math.PI), STEEL(), -1.22, 0, 0);
      plate.rotation.z = Math.PI / 2;
    });
    benchLight();
    return flat([0, 0.06, 1], [0.4, 0, 0], 4.5);
  },
];
PICTURES['catalyst'] = [
  900,
  600,
  () => {
    studio(() => {
      const r = noise(5),
        ball = new THREE.IcosahedronGeometry(0.062, 1);
      for (let i = 0; i < 620; i++) {
        const y = (r() * 2 - 1) * 0.45;
        const m = put(
          ball,
          shade([0x6d727b, 0x848a94, 0x595e67][i % 3], 0.55, 0.5),
          (r() - 0.5) * 1.42,
          y,
          -Math.sqrt(0.25 - y * y) * r() * 0.9,
        );
        m.rotation.set(r() * 6, r() * 6, 0);
        m.scale.setScalar(0.8 + 0.4 * r());
      }
    });
    lit([-0.5, 0.9, 0.8], 2.2, [1, -0.2, 0.7], 0.8, 0.9, SOFTBOXES);
    return flat([0, 0.06, 1], [0, 0, 0], 1.1);
  },
];
PICTURES['pipe'] = [
  900,
  130,
  () => {
    studio(() => {
      const m = put(cylinder(0.14, 0.14, 4), STEEL());
      m.rotation.z = Math.PI / 2;
      for (const x of [-1.2, 1.2]) put(cylinder(0.19, 0.19, 0.2, 6), DULL(), x).rotation.z = Math.PI / 2;
    });
    benchLight();
    return flat([0, 0.2, 1], [0, 0, 0], 0.56);
  },
];

// ---------- the steering mirror and the camera ----------
PICTURES['steering-mirror'] = [
  600,
  400,
  () => {
    studio(() => {
      put(cylinder(1.05, 1.05, 0.13), shade(0xeef1f6, 1, 0.02), 0, 0.3);
      put(cylinder(1.09, 1.0, 0.14), BRASS(), 0, 0.22);
      put(cylinder(0.72, 0.72, 0.2), STEEL(), 0, 0.02);
      put(cylinder(0.3, 0.4, 0.34), DULL(), 0, -0.22);
      for (const a of [0.3, 2.4, 4.5])
        put(cylinder(0.07, 0.07, 0.5), COPPER(), 0.62 * Math.cos(a), -0.1, 0.62 * Math.sin(a));
      put(cylinder(0.95, 0.95, 0.12), MAT.carbon, 0, -0.42);
    });
    benchLight();
    return flat([0, 0.3, 1], [0, -0.03, 0], 1.62);
  },
];
PICTURES['camera-chip'] = [
  700,
  700,
  () => {
    studio(() => {
      put(new THREE.BoxGeometry(2.3, 2.3, 0.2), shade(0x8f959e, 1, 0.34));
      put(new THREE.BoxGeometry(2.0, 2.0, 0.1), shade(0xb98a3c, 1, 0.28), 0, 0, 0.1);
      put(
        new THREE.BoxGeometry(1.72, 1.72, 0.04),
        new THREE.MeshPhysicalMaterial({ color: 0x0b0f1a, roughness: 0.16, metalness: 0.3, clearcoat: 1 }),
        0,
        0,
        0.17,
      );
      for (let i = 0; i < 22; i++)
        for (const s of [-1, 1])
          put(new THREE.BoxGeometry(0.035, 0.11, 0.02), BRASS(), -0.84 + i * 0.08, s * 0.93, 0.16);
      for (const x of [-1, 1])
        for (const y of [-1, 1])
          put(cylinder(0.06, 0.06, 0.08, 6), DULL(), x * 1.07, y * 1.07, 0.1).rotation.x = Math.PI / 2;
    });
    benchLight();
    return flat([0.1, 0.12, 1], [0, 0, 0], 2.6);
  },
];

// ---------- three ways heat moves ----------
PICTURES['atom'] = [
  160,
  160,
  () => {
    studio(() =>
      put(
        new THREE.SphereGeometry(1, 96, 64),
        new THREE.MeshPhysicalMaterial({
          color: 0xb9bec7,
          roughness: 0.32,
          metalness: 0.2,
          clearcoat: 0.6,
          clearcoatRoughness: 0.2,
        }),
      ),
    );
    lit([-0.6, 0.9, 0.8], 2, [1, -0.5, 0.3], 0.7, 0.8, SOFTBOXES);
    return flat([0, 0, 1], [0, 0, 0], 2.06);
  },
];
PICTURES['beaker'] = [
  500,
  700,
  () => {
    studio(() => {
      const clear = o =>
        new THREE.MeshPhysicalMaterial({
          color: 0xcfe6ff,
          roughness: 0.04,
          metalness: 0,
          transparent: true,
          opacity: 0.13,
          clearcoat: 1,
          side: THREE.DoubleSide,
          depthWrite: false,
          ...o,
        });
      put(cylinder(1, 1, 2.9, 128, true), clear({ opacity: 0.2 }), 0, 0.1).castShadow = false;
      put(
        new THREE.TorusGeometry(1.02, 0.035, 16, 128).rotateX(Math.PI / 2),
        clear({ opacity: 0.6 }),
        0,
        1.56,
      ).castShadow = false;
      put(cylinder(0.97, 0.97, 2.3, 128), clear({ color: 0x3f86c9, opacity: 0.28 }), 0, -0.2).castShadow =
        false;
      put(
        new THREE.CircleGeometry(0.97, 96).rotateX(-Math.PI / 2),
        clear({ color: 0x9fd0ff, opacity: 0.35 }),
        0,
        0.95,
      ).castShadow = false;
      put(cylinder(1.25, 1.3, 0.16), shade(0x34373d, 0.6, 0.4), 0, -1.5);
      put(
        cylinder(1.02, 1.02, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x551100, emissive: 0xff4a12, emissiveIntensity: 2.2 }),
        0,
        -1.41,
      ).castShadow = false;
    });
    benchLight();
    return flat([0, 0.16, 1], [0, 0, 0], 3.7);
  },
];
// things that glow by themselves: brightest in the middle, darker and redder at the edge
const glowing = (edge, middle, mottle, scale) =>
  new THREE.ShaderMaterial({
    uniforms: { a: { value: new THREE.Color(edge) }, b: { value: new THREE.Color(middle) } },
    vertexShader:
      'varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b;varying vec3 n,p;
      float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
      float f(vec3 q){vec3 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),u.x),u.y),u.z);}
      void main(){float k=pow(max(normalize(n).z,0.),.55);float m=f(p*${scale}.)*.5+f(p*${scale * 2}.+3.)*.3+f(p*${scale * 5}.)*.2;
        gl_FragColor=vec4(mix(a,b,clamp(k*(1.+${mottle}*(m-.5)),0.,1.)),1.);}`,
  });
PICTURES['heater'] = [
  360,
  360,
  () => (
    studio(() => put(new THREE.SphereGeometry(1, 128, 96), glowing('#4a0d02', '#ffb057', '.9', 4))),
    lit([0, 0, 1], 0, [0, 0, 1], 0),
    flat([0, 0, 1], [0, 0, 0], 2.06)
  ),
];
PICTURES['sun'] = [
  900,
  900,
  () => (
    studio(() => put(new THREE.SphereGeometry(1, 128, 96), glowing('#e8801c', '#fff6dc', '.55', 14))),
    lit([0, 0, 1], 0, [0, 0, 1], 0),
    flat([0, 0, 1], [0, 0, 0], 2.04)
  ),
];
PICTURES['cold-plate'] = [
  200,
  500,
  () => {
    studio(() => {
      put(new THREE.BoxGeometry(0.34, 2.2, 1.6), shade(0xaebfd2, 1, 0.3));
      for (let i = 0; i < 9; i++)
        put(new THREE.BoxGeometry(0.34, 0.06, 1.6), shade(0x8ea2b8, 1, 0.35), 0.3, -0.96 + i * 0.24);
    });
    benchLight();
    return flat([-0.55, 0.14, 1], [0.1, 0, 0], 2.9);
  },
];

// ---------- soft things: an early galaxy and a puff of smoke ----------
const cloudy = (body, blending) => {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    vertexShader:
      'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;
      float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float f(vec2 q){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(q);q=q*2.03+7.1;a*=.5;}return s;}
      void main(){${body}}`,
  });
  return m;
};
const square = mat => {
  studio(() => put(new THREE.PlaneGeometry(2, 2), mat));
  lit([0, 0, 1], 0, [0, 0, 1], 0);
  return flat([0, 0, 1], [0, 0, 0], 2);
};
PICTURES['smoke'] = [
  500,
  500,
  () =>
    square(
      cloudy(
        'float r=length(u);float k=f(u*2.2+f(u*3.)*1.3);float a=smoothstep(1.,.15,r+(.5-k)*.95)*smoothstep(1.,.8,r);float l=.62+.5*(f(u*2.2+vec2(.12,-.16))-k)*3.;gl_FragColor=vec4(vec3(clamp(.8+(l-.62)*.42,.66,1.)),a);',
      ),
    ),
];
PICTURES['early-galaxy'] = [
  500,
  500,
  () =>
    square(
      cloudy(
        'float c=.5,s=.866;vec2 q=vec2(c*u.x+s*u.y,(-s*u.x+c*u.y)*1.9);float r=length(q),t=atan(q.y,q.x);float arm=.5+.5*cos(2.*t-7.*log(r+.08)+f(u*4.)*3.);float d=exp(-r*4.6);float k=pow(f(u*7.+3.),2.2)*3.2;float v=d*(.35+arm*k)*1.5+exp(-r*r*90.)*1.2;float knots=pow(f(u*13.+1.),5.)*d*26.;vec3 col=mix(vec3(.72,.8,1.),vec3(1.,.86,.68),exp(-r*9.))*v+vec3(.7,.84,1.)*knots;col*=smoothstep(1.,.55,length(u));gl_FragColor=vec4(col,1.);',
      ),
    ),
];
