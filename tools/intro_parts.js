// Draws six parts of the NASA model for the intro. Run by intro_parts.py inside a browser page.
const draw = async () => {
  const T = THREE,
    R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setSize(900, 900);
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.15;
  R.physicallyCorrectLights = false;
  const K = kit(R),
    parts = await unpack(await (await fetch('webb.json')).json());
  await new Promise(r => setTimeout(r, 2500)); // textures
  const pick = (g, m) => parts.filter(p => p.g === g && (!m || p.m === m));
  // split one mesh into connected pieces (vertices closer than 1 mm count as the same)
  const pieces = geo => {
    const p = geo.attributes.position,
      ix = geo.index.array,
      id = new Map(),
      rep = new Int32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 200)).join();
      if (!id.has(k)) id.set(k, i);
      rep[i] = id.get(k);
    }
    const par = new Int32Array(p.count).map((_, i) => i),
      f = i => {
        while (par[i] !== i) i = par[i] = par[par[i]];
        return i;
      };
    for (let t = 0; t < ix.length; t += 3) {
      par[f(rep[ix[t + 1]])] = f(rep[ix[t]]);
      par[f(rep[ix[t + 2]])] = f(rep[ix[t]]);
    }
    const by = new Map();
    for (let t = 0; t < ix.length; t += 3) {
      const r = f(rep[ix[t]]);
      if (!by.has(r)) by.set(r, []);
      by.get(r).push(ix[t], ix[t + 1], ix[t + 2]);
    }
    return [...by.values()].map(a => {
      const q = new T.BufferGeometry();
      q.setAttribute('position', geo.attributes.position);
      q.setAttribute('normal', geo.attributes.normal);
      q.setIndex(a);
      const box = new T.Box3();
      const v = new T.Vector3();
      for (const i of a) box.expandByPoint(v.fromBufferAttribute(p, i));
      const s = box.getSize(new T.Vector3());
      return { geo: q, box, c: box.getCenter(new T.Vector3()), s, area: s.x * s.y + s.y * s.z + s.x * s.z };
    });
  };
  const shot = (meshes, dir) => {
    const S = new T.Scene();
    S.environment = K.goldEnv;
    const sun = new T.DirectionalLight(0xfff6e8, 1.7);
    sun.position.set(3, 5, 4);
    const rim = new T.DirectionalLight(0x7fa8ff, 0.9);
    rim.position.set(-5, 1, -3);
    S.add(sun, rim, new T.AmbientLight(0x8090b0, 0.25));
    const g = new T.Group();
    meshes.forEach(([geo, m]) => g.add(new T.Mesh(geo, m)));
    S.add(g);
    const box = new T.Box3(),
      v = new T.Vector3();
    meshes.forEach(([geo]) => {
      for (const i of geo.index.array) box.expandByPoint(v.fromBufferAttribute(geo.attributes.position, i));
    });
    const c = box.getCenter(new T.Vector3()),
      r = box.getSize(new T.Vector3()).length() / 2,
      C = new T.PerspectiveCamera(18, 1, 0.01, 500);
    C.position.copy(c).addScaledVector(new T.Vector3(...dir).normalize(), r / Math.sin((9 * Math.PI) / 180));
    C.lookAt(c);
    R.render(S, C);
    return R.domElement.toDataURL();
  };
  const M = K.skins(),
    out = {};
  const mm = p => [p.geo, M[p.m] || M.film];
  // one side wing: three gold hexagons. A contrasty surround gives the flat mirrors their sheen
  const wing = pick('wing1'),
    V = K.V;
  const studio = K.env([
    [V(1, 0.5, 0.2).normalize(), 6, [1.5, 1.25, 0.9]],
    [V(1, -0.6, 0.5).normalize(), 14, [0.5, 0.4, 0.3]],
    [V(0.5, 0.1, 1).normalize(), 10, [2.2, 2, 1.6]],
    [V(0, 1, 0), 1, [0.35, 0.35, 0.4]],
    [V(0, -1, 0), 1, [0.12, 0.1, 0.1]],
  ]);
  const gold = M.mirror.clone();
  gold.envMap = studio;
  gold.roughness = 0.16;
  out.mirror = shot(
    wing.map(p => [p.geo, p.m === 'mirror' ? gold : M[p.m]]),
    [1, 0.18, 0.42],
  );
  const films = [];
  for (const p of pick('film')) {
    const L = +p.m[4];
    K.edges(p.geo);
    const mk = (col, side) => {
      const m = M.film.clone();
      m.onBeforeCompile = M.film.onBeforeCompile;
      m.customProgramCacheKey = M.film.customProgramCacheKey;
      m.color = new T.Color(col).convertSRGBToLinear();
      m.side = side;
      m.vertexColors = true;
      return m;
    };
    films.push([p.geo, mk(L < 3 ? '#dcc2ca' : '#d3d4da', T.BackSide)], [p.geo, mk('#d3d4da', T.FrontSide)]);
  }
  const soft = K.env([
    [V(0, -1, 0), 1, [0.85, 0.72, 0.78]],
    [V(0.6, -0.5, 0.6).normalize(), 5, [1.4, 1.25, 1.3]],
    [V(-0.8, -0.3, 0.3).normalize(), 4, [0.5, 0.6, 0.9]],
    [V(0, 1, 0), 1, [0.5, 0.5, 0.55]],
    [V(0.3, 0.7, -0.6).normalize(), 8, [1.2, 1.2, 1.3]],
  ]);
  for (const [, m] of films) {
    m.envMap = soft;
    m.roughness = 0.34;
  }
  out.sunshield = shot(films, [0.6, 0.62, 0.85]);
  const sol = [];
  for (let k = 1; k < 6; k++)
    for (const p of pick('sol' + k)) {
      if (p.m === 'cells') {
        const a = p.geo.attributes.position,
          u = new Float32Array(a.count * 2);
        for (let i = 0; i < a.count; i++) u.set([a.getX(i) * 0.72, a.getZ(i) * 0.68], i * 2);
        p.geo.setAttribute('uv', new T.BufferAttribute(u, 2));
      }
      sol.push(mm(p));
    }
  out.solar = shot(sol, [0.35, -1, 0.55]);
  const dish = pick('dish');
  out.antenna = shot(dish.map(mm), [0.4, 0.3, -1]);
  // the struts that hold the secondary mirror. The model has no gold face at their tip, so none is added
  const sec = [];
  for (const g of ['sml', 'smo', 'smi']) for (const p of pick(g)) sec.push(mm(p));
  out.struts = shot(sec, [0.55, 0.3, 0.9]);
  // one thruster bell
  const noz = pieces(pick('bus', 'nozzle')[0].geo).sort((a, b) => b.area - a.area);
  const bell = noz.filter(q => q.c.distanceTo(noz[0].c) < noz[0].s.length() * 0.6);
  out.thruster = shot(
    bell.map(q => [q.geo, M.nozzle]),
    [0.9, -0.25, 0.6],
  );
  return { out };
};
