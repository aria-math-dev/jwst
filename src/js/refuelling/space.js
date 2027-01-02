// space.js: realistic renderer, materials, NASA's Webb model, the tanker and Earth.
// Units are metres. At L2, +y points away from the Sun.
const SP = (() => {
  const done = {},
    // done once; a failed try may be made again
    one = (k, f) =>
      (done[k] ??= f().catch(e => {
        delete done[k];
        throw e;
      }));
  const js = u =>
    new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'lib/' + u;
      s.async = false;
      s.onload = ok;
      s.onerror = () => no(Error(u));
      document.head.append(s);
    });
  // how much this device can draw: 0 low power, 1 balanced, 2 high. It sets how sharp the picture is, never the shapes
  const net = navigator.connection || {},
    mem = navigator.deviceMemory || 8,
    cores = navigator.hardwareConcurrency || 8,
    level =
      net.saveData || mem <= 2 || cores <= 2
        ? 0
        : mem <= 4 || cores <= 4 || matchMedia('(pointer: coarse)').matches
          ? 1
          : 2,
    small = net.saveData ? '-small' : ''; // Earth fills the view here, so only people who ask to save data get less
  // all asked for at once, run in this order
  const libs = () =>
    one('libs', () =>
      Promise.all(
        [
          'three.min.js',
          'js/controls/OrbitControls.js',
          'js/shaders/CopyShader.js',
          'js/shaders/LuminosityHighPassShader.js',
          'js/postprocessing/EffectComposer.js',
          'js/postprocessing/RenderPass.js',
          'js/postprocessing/ShaderPass.js',
          'js/postprocessing/UnrealBloomPass.js',
        ].map(js),
      ),
    );
  // NASA 3D Resources "James Webb Space Telescope (A)", regrouped by moving part and material (tools: pack.mjs).
  // webb.json: gzip of 16-bit differences. Order per part: x, y, z, two octahedral normal values, triangle indices
  const unpack = async j => {
    const u = Uint8Array.from(atob(j.data), c => c.charCodeAt(0)),
      b = new Uint8Array(
        await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
      ),
      H = b.length / 2;
    let o = 0;
    const take = n => {
        const a = new Int32Array(n);
        let l = 0;
        for (let i = 0; i < n; i++, o++) {
          const z = b[o] | (b[H + o] << 8);
          l = (l + ((z >>> 1) ^ -(z & 1))) & 65535;
          a[i] = l;
        }
        return a;
      },
      sg = v => (v > 32767 ? v - 65536 : v);
    return j.parts.map(([g, m, c, t]) => {
      const P = new Float32Array(c * 3),
        N = new Float32Array(c * 3),
        q = m.startsWith('film') ? 2047 : 127;
      for (let a = 0; a < 3; a++) {
        const v = take(c);
        for (let i = 0; i < c; i++) P[i * 3 + a] = j.lo[a] + v[i] * j.step;
      }
      const U = take(c),
        W = take(c);
      for (let i = 0; i < c; i++) {
        let x = sg(U[i]) / q,
          y = sg(W[i]) / q;
        const z = 1 - Math.abs(x) - Math.abs(y);
        if (z < 0) {
          const X = x;
          x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
          y = (1 - Math.abs(X)) * (y < 0 ? -1 : 1);
        }
        const l = Math.hypot(x, y, z) || 1;
        N.set([x / l, y / l, z / l], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      geo.setIndex(new THREE.BufferAttribute(new Uint16Array(take(t)), 1));
      return { g, m, geo };
    });
  };
  let tell = null;
  const webbParts = say => {
    tell = say || tell;
    return one('webb', async () => {
      const r = await fetch('webb.json');
      if (!r.ok) throw Error('model ' + r.status);
      const all = MODEL_BYTES,
        rd = r.body.getReader(),
        bits = [];
      let n = 0;
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        bits.push(value);
        n += value.length;
        tell && tell(Math.min(99, Math.round((n / all) * 100)));
      }
      const model = JSON.parse(await new Blob(bits).text());
      await libs();
      return unpack(model);
    });
  };
  // the assembled telescope: one geometry per material
  const whole = parts => {
    const by = {},
      out = {};
    for (const p of parts) (by[p.m] ??= []).push(p.geo);
    for (const m in by) {
      let v = 0,
        t = 0;
      for (const g of by[m]) {
        v += g.attributes.position.count;
        t += g.index.count;
      }
      const P = new Float32Array(v * 3),
        N = new Float32Array(v * 3),
        I = new Uint32Array(t);
      v = t = 0;
      for (const g of by[m]) {
        P.set(g.attributes.position.array, v * 3);
        N.set(g.attributes.normal.array, v * 3);
        const a = g.index.array;
        for (let i = 0; i < a.length; i++) I[t + i] = a[i] + v;
        v += g.attributes.position.count;
        t += a.length;
      }
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.BufferAttribute(P, 3));
      q.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      q.setIndex(new THREE.BufferAttribute(I, 1));
      out[m] = q;
    }
    return out;
  };
  const sm = x => {
      x = Math.max(0, Math.min(1, x));
      return x * x * x * (x * (x * 6 - 15) + 10);
    },
    cl = x => Math.max(0, Math.min(1, x));

  const kit = (R, S, C) => {
    const T = THREE,
      V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
      aniso = Math.min(8, R.capabilities.getMaxAnisotropy());
    const wrap = (t, x = 1, y = x) => {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(x, y);
      t.anisotropy = aniso;
      return t;
    };
    let redraw = () => {};
    const img = (u, srgb) => {
      const t = wrap(new T.TextureLoader().load(u, () => redraw()));
      if (srgb) t.encoding = T.sRGBEncoding;
      return t;
    };
    const cv = (w, h, f, srgb = 1) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      const t = wrap(new T.CanvasTexture(c));
      if (srgb) t.encoding = T.sRGBEncoding;
      return t;
    };
    const foil = img('foil.webp'),
      sheet = img('film.webp'),
      col = c => new T.Color(c).convertSRGBToLinear();
    // crumple k, density d, map tx: the normal map is projected from three sides, so no mesh needs UVs
    const mat = (c, rough, metal, k = 0, d = 1, o = {}, tx = foil) => {
      const m = new T.MeshStandardMaterial({ color: col(c), roughness: rough, metalness: metal, ...o });
      if (k)
        ((m.customProgramCacheKey = () => (tx === foil) + '_' + (metal === 1)),
          (m.onBeforeCompile = s => {
            Object.assign(s.uniforms, { fM: { value: tx }, fK: { value: k }, fS: { value: d } });
            s.vertexShader =
              'varying vec3 vOP,vON;\n' +
              s.vertexShader.replace(
                '#include <begin_vertex>',
                '#include <begin_vertex>\nvOP=position;vON=normal;',
              );
            s.fragmentShader =
              'varying vec3 vOP,vON;uniform sampler2D fM;uniform float fK,fS;uniform mat3 normalMatrix;\nvec3 fold(vec3 p,vec3 w){vec2 a=texture2D(fM,p.zy).xy*2.-1.,b=texture2D(fM,p.xz).xy*2.-1.,c=texture2D(fM,p.xy).xy*2.-1.;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z;}\n' +
              s.fragmentShader.replace(
                '#include <normal_fragment_maps>',
                'vec3 fw=pow(abs(normalize(vON)),vec3(4.));fw/=fw.x+fw.y+fw.z;normal=normalize(normal+fK*(normalMatrix*(fold(vOP*fS,fw)' +
                  (tx === foil ? '+.35*fold(vOP.yzx*fS*2.7+.37,fw.yzx).zxy' : '') +
                  ')));vec3 ve=normalize(vViewPosition);normal=normalize(normal+max(0.,.2-dot(normal,ve))*ve);',
              );
            if (tx === foil && metal === 1)
              s.fragmentShader = s.fragmentShader.replace(
                '#include <lights_fragment_end>',
                '#include <lights_fragment_end>\nreflectedLight.directSpecular*=vec3(1.,.74,.36);reflectedLight.indirectSpecular*=vec3(1.,.74,.36);',
              );
          }));
      return m;
    };
    const brushed = cv(
      256,
      256,
      (x, w, h) => {
        x.fillStyle = '#8a8a8a';
        x.fillRect(0, 0, w, h);
        for (let i = 0; i < 1500; i++) {
          x.fillStyle = `rgba(${Math.random() < 0.5 ? '40,40,40' : '225,225,225'},.13)`;
          x.fillRect(Math.random() * w - 60, Math.random() * h, 60 + Math.random() * 200, 1);
        }
      },
      0,
    );
    const cells = cv(512, 512, (x, w) => {
      x.fillStyle = '#6f737d';
      x.fillRect(0, 0, w, w);
      const n = 8,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const X = i * s + 2,
            Y = j * s + 2,
            a = s - 4,
            c = 9,
            g = x.createLinearGradient(X, Y, X + a, Y + a);
          g.addColorStop(0, '#0c1430');
          g.addColorStop(1, (i * 7 + j * 3) % 5 ? '#080d20' : '#0f1738');
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(X + c, Y);
          x.lineTo(X + a - c, Y);
          x.lineTo(X + a, Y + c);
          x.lineTo(X + a, Y + a);
          x.lineTo(X, Y + a);
          x.lineTo(X, Y + c);
          x.fill();
          x.fillStyle = '#4a5164';
          for (let k = 1; k < 9; k++) x.fillRect(X + (a * k) / 9, Y + 3, 0.7, a - 6);
          x.fillRect(X, Y + a * 0.94, a, 1.6);
        }
    });
    const weave = cv(128, 128, (x, w) => {
      x.fillStyle = '#5a5d63';
      x.fillRect(0, 0, w, w);
      const n = 4,
        s = w / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          x.save();
          x.translate((i + 0.5) * s, (j + 0.5) * s);
          x.rotate((i + j) % 2 ? Math.PI / 4 : -Math.PI / 4);
          for (let k = -2; k < 3; k++) {
            const g = x.createLinearGradient(0, k * 6 - 3, 0, k * 6 + 3);
            g.addColorStop(0, '#6d7178');
            g.addColorStop(0.5, (i + j) % 2 ? '#f4f6f8' : '#c3c7cd');
            g.addColorStop(1, '#5b5f66');
            x.fillStyle = g;
            x.fillRect(-s * 0.62, k * 6 - 2.6, s * 1.24, 5.2);
          }
          x.restore();
        }
    });
    // image-based light, built in high dynamic range: black space plus broad glows [direction, tightness, colour]
    const env = L => {
      const W = 128,
        H = 64,
        d = new Float32Array(W * H * 4),
        p = V();
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          const a = ((i + 0.5) / W - 0.5) * 2 * Math.PI,
            b = ((j + 0.5) / H - 0.5) * Math.PI;
          p.set(Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a));
          const o = (j * W + i) * 4;
          d[o] = d[o + 1] = 0.02;
          d[o + 2] = 0.025;
          d[o + 3] = 1;
          for (const [q, k, c] of L) {
            const f = Math.pow(Math.max(0, p.dot(q)), k);
            for (let m = 0; m < 3; m++) d[o + m] += f * c[m];
          }
        }
      const t = new T.DataTexture(d, W, H, T.RGBAFormat, T.FloatType);
      t.mapping = T.EquirectangularReflectionMapping;
      t.encoding = T.LinearEncoding;
      t.needsUpdate = true;
      const g = new T.PMREMGenerator(R),
        r = g.fromEquirectangular(t).texture;
      g.dispose();
      return r;
    };
    // what the foil mirrors: broad soft panels, so gold stays gold at every angle instead of flicking to black
    const goldEnv = env([
      [V(0, 1, 0), 0.8, [0.3, 0.28, 0.27]],
      [V(0, -1, 0), 1, [0.4, 0.38, 0.36]],
      [V(-0.8, -0.2, 0.55).normalize(), 5, [1.5, 1.45, 1.4]],
      [V(0.75, 0.3, 0.6).normalize(), 7, [1.1, 1.05, 1]],
      [V(0.2, -0.5, 0.85).normalize(), 12, [1.6, 1.5, 1.45]],
      [V(-0.2, 0.55, -0.8).normalize(), 6, [0.9, 0.88, 0.9]],
      [V(-0.35, 0.5, 0.8).normalize(), 40, [3, 2.9, 2.8]],
      [V(0.9, -0.4, -0.2).normalize(), 30, [2.4, 2.3, 2.2]],
    ]);
    const add = (p, geo, m, x = 0, y = 0, z = 0) => {
        const q = new T.Mesh(geo, m);
        q.position.set(x, y, z);
        q.castShadow = q.receiveShadow = true;
        p.add(q);
        return q;
      },
      grp = (p, x = 0, y = 0, z = 0) => {
        const g = new T.Group();
        g.position.set(x, y, z);
        p.add(g);
        return g;
      };
    const box = (x, y, z) => new T.BoxGeometry(x, y, z),
      cyl = (a, b, h, n = 24, o = false) => new T.CylinderGeometry(a, b, h, n, 1, o),
      lathe = (a, n = 40, s = 0, l = Math.PI * 2) =>
        new T.LatheGeometry(
          a.map(p => new T.Vector2(...p)),
          n,
          s,
          l,
        ),
      ball = (r, n = 32) => new T.SphereGeometry(r, n, (n * 0.6) | 0),
      ring = (r, t, n = 96) => new T.TorusGeometry(r, t, 10, n).rotateX(Math.PI / 2);
    // sky: faint stars and the Sun at its true apparent size. It follows the camera
    const sky = grp(S);
    {
      const n = 1100,
        P = new Float32Array(n * 3),
        K = new Float32Array(n * 3);
      let z = 7;
      const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) {
        const u = r() * 2 - 1,
          a = r() * 6.2832,
          q = Math.sqrt(1 - u * u);
        P.set([3500 * q * Math.cos(a), 3500 * u, 3500 * q * Math.sin(a)], i * 3);
        const b = 0.012 + 0.11 * Math.pow(r(), 5),
          w = r();
        K.set([b * (0.85 + 0.15 * w), b * 0.92, b * (1.05 - 0.2 * w)], i * 3);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3));
      g.setAttribute('color', new T.BufferAttribute(K, 3));
      const m = new T.Points(
        g,
        new T.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true, depthWrite: false }),
      );
      m.frustumCulled = false;
      sky.add(m);
    }
    const disc = new T.Mesh(
      ball(3400 * Math.tan((0.267 * Math.PI) / 180)),
      new T.MeshBasicMaterial({ color: new T.Color(60, 57, 50) }),
    );
    sky.add(disc);
    const sun = new T.DirectionalLight(0xfffaf0, 2.2);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar([1024, 2048, 4096][level]);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    sun.shadow.radius = 1.5;
    S.add(sun, sun.target);
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFShadowMap;
    const light = (d, span, at = V()) => {
      const c = sun.shadow.camera;
      if (c.right !== span) {
        c.left = c.bottom = -span;
        c.right = c.top = span;
        c.near = 1;
        c.far = 120;
        c.updateProjectionMatrix();
      }
      sun.target.position.copy(at);
      sun.position.copy(d).multiplyScalar(60).add(at);
      disc.position.copy(d).multiplyScalar(3400);
      R.shadowMap.needsUpdate = true;
    };
    // Earth: Blue Marble, clouds, and air that glows at the rim. Radius 1, scaled by the scene
    const earth = dot => {
      const g = grp(S),
        dir = { value: V(0, 1, 0) },
        m = new T.Mesh(
          ball(1, 128),
          new T.MeshStandardMaterial({
            color: dot ? 0x5f86b8 : 0xc8c8c8,
            ...(dot ? {} : { map: img(`earth${small}.webp`, 1), roughnessMap: img('rough.webp') }),
            roughness: 1,
            metalness: 0,
            envMapIntensity: 0.15,
          }),
        ),
        c = new T.Mesh(
          ball(1.006, 128),
          new T.MeshStandardMaterial({
            color: 0x9b9fa3,
            ...(dot ? { opacity: 0.5 } : { alphaMap: img(`clouds${small}.webp`) }),
            transparent: true,
            depthWrite: false,
            roughness: 1,
            metalness: 0,
            envMapIntensity: 0.15,
          }),
        );
      const air = (r, side, f) =>
        new T.Mesh(
          ball(r, 96),
          new T.ShaderMaterial({
            side,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            uniforms: { s: dir },
            vertexShader:
              'varying vec3 n,v;void main(){vec4 p=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
            fragmentShader: `uniform vec3 s;varying vec3 n,v;void main(){float c=dot(normalize(n),normalize(v)),l=smoothstep(-.25,.45,dot(normalize(n),s));gl_FragColor=vec4(vec3(.22,.5,1.)*l*${f},1.);}`,
          }),
        );
      g.add(
        m,
        c,
        air(1.008, T.FrontSide, 'pow(1.-max(c,0.),3.2)*.95'),
        air(1.028, T.BackSide, 'pow(clamp(-c*3.4,0.,1.),2.4)*1.1'),
      );
      g.rotation.z = 0.41;
      return { g, m, c, dir };
    };
    // post: soft bloom on highlights only, then ACES filmic tone mapping and fade
    const big = R.capabilities.isWebGL2 && R.extensions.has('EXT_color_buffer_float'),
      RT = R.capabilities.isWebGL2 ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget,
      E = new T.EffectComposer(
        R,
        new RT(8, 8, {
          type: big ? T.HalfFloatType : T.UnsignedByteType,
          format: T.RGBAFormat,
          minFilter: T.LinearFilter,
          magFilter: T.LinearFilter,
          stencilBuffer: true,
        }),
      );
    E.addPass(new T.RenderPass(S, C));
    E.addPass(new T.UnrealBloomPass(new T.Vector2(256, 256), 0.045, 0.35, 1.6));
    const film = new T.ShaderPass(
      new T.ShaderMaterial({
        uniforms: { tDiffuse: { value: null }, fade: { value: 1 }, ex: { value: 0.95 } },
        vertexShader:
          'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform sampler2D tDiffuse;uniform float fade,ex;varying vec2 u;
vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*(c*ex/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
void main(){vec3 c=aces(texture2D(tDiffuse,u).rgb*fade);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
      }),
    );
    E.addPass(film);

    // ---------- Webb
    const PINK = '#dcc2ca',
      D = { side: T.DoubleSide },
      skins = () => ({
        black: mat('#26262a', 0.45, 0.3, 0.12, 0.3, D, sheet),
        silver: mat('#c4c6cc', 0.34, 0.9, 0.12, 0.3, D, sheet),
        pink: mat(PINK, 0.27, 0.94, 0.14, 0.3, D, sheet),
        alu: mat('#aeb2b8', 0.42, 0.9, 0, 1, D),
        dark: mat('#101012', 0.6, 0.1, 0, 1, D),
        carbon: mat('#1b1b1e', 0.45, 0.2, 0, 1, D),
        mirror: mat('#ffc95c', 0.13, 1),
        optic: mat('#f2d9a0', 0.16, 1, 0, 1, D),
        bus_pink: mat(PINK, 0.27, 0.94, 0.14, 0.34, D, sheet),
        bus_silver: mat('#b9c0cc', 0.26, 0.9, 0.05, 0.3, D, sheet),
        bus_alu: mat('#b4b8be', 0.36, 0.95, 0, 1, D),
        gold: mat('#f0bd62', 0.34, 1, 0, 1, {
          ...D,
          envMap: goldEnv,
          envMapIntensity: 0.7,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -4,
        }),
        white: mat('#a9a8a3', 0.55, 0, 0, 1, D),
        nozzle: mat('#77736d', 0.32, 0.95, 0, 1, D),
        cells: mat('#ffffff', 0.24, 0.35, 0, 1, { ...D, map: cells }),
        cellback: mat('#c9c8c2', 0.6, 0, 0, 1, D),
        film: mat('#cfd0d8', 0.3, 0.94, 0.22, 0.075, D, sheet),
      });
    // open edge of a sheet, away from the hole in the middle. Also darkens the sheet inwards, for the gaps between layers
    const edges = geo => {
      const ix = geo.index.array,
        p = geo.attributes.position,
        cnt = new Map();
      for (let t = 0; t < ix.length; t += 3)
        for (let j = 0; j < 3; j++) {
          const a = ix[t + j],
            b = ix[t + ((j + 1) % 3)],
            k = a < b ? a + '_' + b : b + '_' + a;
          cnt.set(k, (cnt.get(k) || 0) + 1);
        }
      const rim = [];
      for (const [k, c] of cnt)
        if (c === 1) {
          const [a, b] = k.split('_').map(q => V().fromBufferAttribute(p, q));
          if (Math.hypot(a.x, a.z) > 3.2) rim.push([a, b]);
        }
      const ao = new Float32Array(p.count * 3),
        q = V();
      for (let v = 0; v < p.count; v++) {
        q.fromBufferAttribute(p, v);
        let m = 99;
        for (const [a] of rim) m = Math.min(m, (a.x - q.x) ** 2 + (a.z - q.z) ** 2);
        ao.fill(0.03 + 0.36 * Math.exp(-Math.sqrt(m) * 3.2), v * 3, v * 3 + 3);
      }
      geo.setAttribute('color', new T.BufferAttribute(ao, 3));
      return rim;
    };
    const hem = rim => {
      const h = new T.InstancedMesh(cyl(0.01, 0.01, 1, 6, true), mat('#cabdc3', 0.42, 0.6), rim.length),
        o = new T.Object3D();
      rim.forEach(([a, b], i) => {
        o.position.copy(a).lerp(b, 0.5);
        o.scale.set(1, a.distanceTo(b) * 1.04, 1);
        o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
        o.updateMatrix();
        h.setMatrixAt(i, o.matrix);
      });
      h.frustumCulled = false;
      h.receiveShadow = true;
      return h;
    };
    const webb = P => {
      const g = grp(S),
        bus = [],
        M = skins();
      for (const [n, geo] of Object.entries(P)) {
        if (n === 'cells') {
          const p = geo.attributes.position,
            u = new Float32Array(p.count * 2);
          for (let i = 0; i < p.count; i++) u.set([p.getX(i) * 0.72, p.getZ(i) * 0.68], i * 2);
          geo.setAttribute('uv', new T.BufferAttribute(u, 2));
        }
        if (n.startsWith('film')) {
          const L = +n[4],
            f = (c, side, ao) =>
              add(g, geo, mat(c, 0.25, 0.95, 0.2, 0.075, { side, vertexColors: ao }, sheet));
          // light only reaches a little way in between the layers, so the gaps are dark. Each layer has a thin reinforced edge
          const rim = edges(geo);
          f(L < 3 ? PINK : '#d3d4da', T.BackSide, L > 1);
          f('#d3d4da', T.FrontSide, L < 5);
          g.add(hem(rim));
          continue;
        }
        const m = add(g, geo, M[n] || M.film);
        if (n.startsWith('bus') || n === 'gold') bus.push(m);
      }
      // our own guess at a fuel service panel: two capped valves under one foil blanket, on the bus rim
      const s = grp(g, 0.31, YV, 1.52),
        steel = mat('#c2c5ca', 0.25, 1),
        red = mat('#8d2b20', 0.5, 0.1);
      add(s, box(1.02, 0.025, 0.27), mat('#a9adb3', 0.4, 0.95, 0, 1, { roughnessMap: brushed }));
      for (let i = 0; i < 8; i++)
        for (const z of [-0.115, 0.115])
          add(s, cyl(0.009, 0.009, 0.012, 8), steel, -0.47 + i * 0.134, -0.015, z);
      const val = [0.31, -0.31].map(x => {
        const v = grp(s, x, -0.01);
        add(v, cyl(0.062, 0.07, 0.03, 24), steel, 0, -0.015);
        add(v, cyl(0.034, 0.034, 0.11, 20), steel, 0, -0.07);
        add(v, cyl(0.045, 0.045, 0.02, 6), steel, 0, -0.05);
        const c = grp(v, 0, -0.115);
        add(c, cyl(0.047, 0.047, 0.05, 18), red);
        add(c, cyl(0.02, 0.03, 0.02, 12), steel, 0, -0.03);
        return c;
      });
      const flap = grp(s, 0, -0.02, 0.15);
      add(
        flap,
        puff(1.04, 0.016, 0.3, 8, 1, 4, 0.006),
        mat(PINK, 0.27, 0.94, 0.14, 0.5, D, sheet),
        0,
        -0.17,
        -0.15,
      );
      const fl = [mat('#f2b53a', 0.35, 0), mat('#b4532e', 0.35, 0)],
        tk = [
          [-0.5, 0.72, 0.5],
          [0.5, 0.72, -0.45],
        ].map(([x, y, z], i) => {
          const t = grp(g, x, y, z);
          add(
            t,
            ball(0.45),
            mat('#c9ccd2', 0.2, 1, 0, 1, { transparent: true, opacity: 0.28, depthWrite: false }),
          );
          const f = add(t, ball(0.42), fl[i]);
          t.visible = false;
          return { t, f };
        });
      return {
        g,
        val,
        flap,
        see: v => {
          bus.forEach(m => {
            const a = m.material;
            if (a.transparent !== v) {
              a.transparent = v;
              a.opacity = v ? 0.13 : 1;
              a.depthWrite = !v;
              a.needsUpdate = true;
            }
            m.castShadow = !v;
          });
          tk.forEach(o => (o.t.visible = v));
        },
        level: (a, b) => {
          tk[0].f.scale.setScalar(Math.cbrt(a));
          tk[1].f.scale.setScalar(Math.cbrt(b));
        },
      };
    };
    // quilted foil blanket: pillows between stitched seams
    function puff(w, h, d, nx, ny, nz, k) {
      const s = 6,
        b = new T.BoxGeometry(w, h, d, nx * s, ny * s, nz * s),
        p = b.attributes.position,
        n = b.attributes.normal,
        f = (a, l, c) => Math.sqrt(Math.abs(Math.sin((a / l + 0.5) * Math.PI * c)));
      for (let i = 0; i < p.count; i++) {
        const X = Math.abs(n.getX(i)),
          Y = Math.abs(n.getY(i)),
          Z = Math.abs(n.getZ(i)),
          q =
            k *
            (X > 0.5 ? 1 : f(p.getX(i), w, nx)) *
            (Y > 0.5 ? 1 : f(p.getY(i), h, ny)) *
            (Z > 0.5 ? 1 : f(p.getZ(i), d, nz));
        p.setXYZ(i, p.getX(i) + n.getX(i) * q, p.getY(i) + n.getY(i) * q, p.getZ(i) + n.getZ(i) * q);
      }
      b.computeVertexNormals();
      return b;
    }

    // ---------- the tanker: our own concept. Its top deck faces Webb; the ring sits 2.05 m above its centre
    const tanker = () => {
      const g = grp(S),
        gold = mat('#f8c566', 0.16, 1, 0.9, 0.62, { envMap: goldEnv, envMapIntensity: 0.85 }),
        blk = mat('#202024', 0.4, 0.5, 0.5, 1.6),
        alu = mat('#b9bcc2', 0.62, 0.95, 0, 1, { roughnessMap: brushed }),
        steel = mat('#c6c9ce', 0.24, 1),
        white = mat('#a3a29d', 0.55, 0),
        dark = mat('#0d0d10', 0.55, 0.1),
        glass = mat('#0a1022', 0.05, 0.6),
        carbon = mat('#1a1a1d', 0.42, 0.2),
        bell = mat('#8a8077', 0.28, 1, 0, 1, { side: T.DoubleSide }),
        hull = [],
        parts = {},
        G = (n, q = g) => (parts[n] ??= grp(q));
      hull.push(add(g, puff(1.6, 1.9, 1.6, 3, 4, 3, 0.028), gold));
      {
        const g = G('frame');
        for (const x of [-1, 1])
          for (const z of [-1, 1]) add(g, box(0.045, 1.94, 0.045), alu, x * 0.82, 0, z * 0.82);
        for (const y of [-0.97, 0.97])
          for (const s of [-1, 1]) {
            add(g, box(1.68, 0.045, 0.045), alu, 0, y, s * 0.82);
            add(g, box(0.045, 0.045, 1.68), alu, s * 0.82, y, 0);
          }
      }
      // radiator, star trackers, patch antennas
      const tile = cv(256, 256, (x, w) => {
        x.fillStyle = '#8f949c';
        x.fillRect(0, 0, w, w);
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 8; j++) {
            const v = 186 + ((i * 5 + j * 11) % 22);
            x.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
            x.fillRect(i * 32 + 1, j * 32 + 1, 30, 30);
          }
      });
      const side = grp(g);
      const rad = add(
        G('rad', side),
        box(0.03, 1.25, 1.15),
        [white, white, white, white, white, white].map((m, i) =>
          i === 0 ? mat('#ffffff', 0.16, 0.55, 0, 1, { map: tile }) : m,
        ),
        0.865,
        -0.15,
        0,
      );
      for (const z of [-0.3, 0.25]) {
        const t = grp(G('track', side), -0.9, 0.5, z);
        t.rotation.z = 1.15;
        add(
          t,
          cyl(0.1, 0.07, 0.24, 24, true),
          mat('#17171a', 0.7, 0.1, 0, 1, { side: T.DoubleSide }),
          0,
          0.1,
        );
        add(t, cyl(0.075, 0.075, 0.12), alu, 0, -0.06);
      }
      // deck
      {
        const g = G('deck');
        add(g, cyl(0.96, 0.98, 0.07, 64), alu, 0, 1.02);
        add(g, ring(0.9, 0.018), steel, 0, 1.06);
        for (let i = 0; i < 36; i++)
          add(
            g,
            cyl(0.012, 0.012, 0.02, 8),
            steel,
            0.94 * Math.cos(i * 0.1745),
            1.06,
            0.94 * Math.sin(i * 0.1745),
          );
      }
      const eye = grp(G('eyes'), 0.12, 1.06, -0.32);
      add(eye, box(0.42, 0.16, 0.26), blk, 0, 0.08);
      for (const x of [-0.12, 0.02]) {
        add(eye, cyl(0.045, 0.045, 0.09), dark, x, 0.2);
        add(eye, cyl(0.036, 0.036, 0.01), glass, x, 0.246);
      }
      add(eye, cyl(0.055, 0.06, 0.12), alu, 0.14, 0.2);
      add(eye, cyl(0.05, 0.05, 0.01), glass, 0.14, 0.262);
      for (const [x, z] of [
        [0.5, -0.45],
        [0.66, 0.1],
      ])
        add(G('deck'), puff(0.24, 0.13, 0.2, 1, 1, 1, 0.01), x < 0.6 ? blk : gold, x, 1.12, z);
      // three legs with clamps that close on the launch ring
      const heads = [],
        spring = mat('#d9b45a', 0.3, 0.9);
      const jaw = [30, 150, 270].map(a => {
        a *= Math.PI / 180;
        const h = grp(G('jaws'), 0.78 * Math.cos(a), 1.05, 0.78 * Math.sin(a));
        h.rotation.y = -a;
        const bar = (x0, y0, x1, y1, r, m) => {
          const b = add(h, cyl(r, r, Math.hypot(x1 - x0, y1 - y0), 16), m, (x0 + x1) / 2, (y0 + y1) / 2);
          b.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
          return b;
        };
        add(h, box(0.2, 0.06, 0.26), alu, 0, 0.02);
        bar(0.0, 0.04, 0.46, 0.86, 0.04, alu);
        bar(-0.12, 0.04, 0.38, 0.62, 0.018, steel);
        bar(0.1, 0.04, 0.43, 0.58, 0.026, steel);
        bar(0.18, 0.18, 0.36, 0.48, 0.036, dark);
        const hd = grp(h);
        heads.push(hd);
        add(hd, box(0.24, 0.07, 0.22), alu, 0.46, 0.89);
        add(hd, box(0.15, 0.025, 0.2), dark, 0.46, 0.935);
        // soft contact: the head rides on a sprung piston, with a force sensor under each pad
        add(h, cyl(0.05, 0.055, 0.07, 24), steel, 0.46, 0.8);
        add(hd, cyl(0.022, 0.022, 0.14, 16), steel, 0.46, 0.82);
        {
          const q = [...Array(61)].map((_, i) =>
            V(0.46 + 0.04 * Math.cos(i * 0.63), 0.78 + i * 0.0014, 0.04 * Math.sin(i * 0.63)),
          );
          add(h, new T.TubeGeometry(new T.CatmullRomCurve3(q), 160, 0.0065, 6), spring);
        }
        for (const z of [-0.062, 0.062]) add(hd, cyl(0.024, 0.024, 0.012, 18), gold, 0.46, 0.953, z);
        return [1, -1].map(s => {
          const k = grp(hd, 0.46 + s * 0.115, 0.88);
          for (const z of [-0.06, 0.06]) add(k, box(0.028, 0.19, 0.045), steel, s * 0.012, 0.085, z);
          add(k, box(0.07, 0.026, 0.17), dark, -s * 0.022, 0.175);
          add(k, cyl(0.022, 0.022, 0.2, 14).rotateX(Math.PI / 2), steel);
          return [k, s];
        });
      });
      // thrusters: push pods point away from Webb, braking pods are canted outwards so nothing blows at it
      const noz = (p, d, r = 0.036) => {
          const n = grp(p);
          n.quaternion.setFromUnitVectors(V(0, -1, 0), V(...d).normalize());
          add(
            n,
            lathe(
              [
                [r * 0.35, 0],
                [r * 0.3, -0.02],
                [r * 0.6, -0.05],
                [r * 0.9, -0.1],
                [r, -0.15],
              ],
              20,
            ),
            bell,
          );
          return n;
        },
        pl = { push: [], brake: [], main: [], ventA: [], ventB: [] };
      const soft = cv(
          64,
          64,
          (x, w) => {
            const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(0.4, 'rgba(255,255,255,.36)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g;
            x.fillRect(0, 0, w, w);
          },
          0,
        ),
        jet = (n, key, size) =>
          pl[key].push({
            size,
            s: [0, 1, 2, 3].map(() => {
              const p = new T.Sprite(
                new T.SpriteMaterial({
                  map: soft,
                  color: 0xc4d6ff,
                  transparent: true,
                  depthWrite: false,
                  blending: T.AdditiveBlending,
                }),
              );
              p.visible = false;
              n.add(p);
              return p;
            }),
          });
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          const p = grp(G('pods' + (x + 1) + (z + 1)), x * 0.9, -0.55, z * 0.9);
          add(p, box(0.15, 0.2, 0.15), blk);
          const a = noz(p, [0, -1, 0]);
          a.position.y = -0.09;
          jet(a, 'push', 0.55);
          const b = noz(p, [x, 0.4, z]);
          b.position.set(x * 0.06, 0.05, z * 0.06);
          jet(b, 'brake', 0.55);
          noz(p, [x, 0, 0]).position.x = x * 0.06;
        }
      add(G('base'), cyl(0.62, 0.66, 0.05, 48), blk, 0, -0.99);
      const ap = lathe(
        [
          [0.6, 0],
          [0.6, -0.16],
          [0.64, -0.16],
          [0.64, 0],
        ],
        64,
      );
      add(G('base'), ap, alu, 0, -0.98);
      const me = grp(G('main'), 0, -1);
      add(me, cyl(0.09, 0.12, 0.14), steel, 0, -0.05);
      add(
        me,
        lathe(
          [
            [0.07, -0.1],
            [0.055, -0.15],
            [0.1, -0.24],
            [0.17, -0.38],
            [0.215, -0.55],
            [0.225, -0.62],
          ],
          48,
        ),
        bell,
      );
      jet(me, 'main', 1.9);
      // two vents, one per liquid, at opposite corners and facing away from Webb: they empty a hose before it is unplugged
      for (const [x, z, k, i] of [
        [0.52, 0.52, 'ventA', 0],
        [-0.52, -0.52, 'ventB', 1],
      ]) {
        const p = grp(G('vent'), x, -0.99, z);
        add(p, box(0.13, 0.07, 0.13), blk);
        add(p, cyl(0.05, 0.05, 0.03, 20), mat(i ? '#b4532e' : '#f2b53a', 0.35, 0), 0, -0.05);
        const n = noz(p, [x * 0.18, -1, z * 0.18], 0.045);
        n.position.y = -0.05;
        jet(n, k, 1.3);
      }
      // everything inside hangs on this core (see guts in tank.js). In flight its front faces +x, away from the wings
      const core = grp(g),
        fl = [mat('#f2b53a', 0.35, 0), mat('#b4532e', 0.35, 0)];
      core.rotation.y = Math.PI / 2;
      // solar wings: yoke plus three panels on a rotating joint. They point across Webb (along z): along x they would shade its solar panel
      const wg = grp(g);
      const sada = [],
        W = [1, -1].map(s => {
          const r = grp(G('wing' + (s > 0 ? 0 : 1), wg), 0, 0, s * 0.84);
          sada.push(r);
          add(r, cyl(0.07, 0.07, 0.1).rotateX(Math.PI / 2), alu);
          const w = [];
          let a = grp(r, 0, 0, s * 0.05);
          w.push(a);
          for (const x of [-1, 1]) {
            const b = add(a, box(0.03, 0.03, 0.62), carbon, x * 0.16, 0, s * 0.28);
            b.rotation.y = x * s * 0.5;
          }
          add(a, box(0.72, 0.03, 0.03), carbon, 0, 0, s * 0.55);
          let y = 0.56;
          for (let i = 0; i < 3; i++) {
            a = grp(a, 0, 0, s * y);
            y = 0.88;
            const face = mat('#ffffff', 0.2, 0.35, 0, 1, { map: cells.clone() });
            face.map.needsUpdate = true;
            face.map.repeat.set(1.5, 0.9);
            const back = mat('#2b2b2f', 0.5, 0.2);
            add(a, box(1.5, 0.024, 0.85), [alu, alu, back, face, alu, alu], 0, 0, s * 0.445);
            for (const x of [-0.5, 0.5])
              add(a, cyl(0.018, 0.018, 0.09, 10).rotateZ(Math.PI / 2), steel, x, 0, 0);
            w.push(a);
          }
          return [w, s];
        });
      const open = k =>
          W.forEach(([w, s], n) => {
            const u = sm(k * 1.3 - n * 0.3);
            w.forEach(
              (a, i) => (a.rotation.x = i ? (i % 2 ? -1 : 1) * s * (1 - u) * 3.07 : -s * (1 - u) * 1.53),
            );
          }),
        face = new T.Matrix4(),
        aim = (sun, k = 1) => {
          const v = sun
              .clone()
              .applyQuaternion(g.quaternion.clone().invert())
              .applyAxisAngle(V(0, 1, 0), -wg.rotation.y),
            z = V(0, 0, 1).addScaledVector(v, -v.z).normalize(),
            y = v.clone().negate(),
            q = new T.Quaternion().setFromRotationMatrix(face.makeBasis(y.clone().cross(z), y, z));
          sada.forEach(r => r.quaternion.identity().slerp(q, k));
        };
      // high-gain dish on a boom
      const boom = grp(G('dish', side), -0.84, -0.35, 0),
        dish = grp(boom);
      add(dish, cyl(0.022, 0.022, 0.5, 12).rotateZ(Math.PI / 2), carbon, -0.25);
      const hd = grp(dish, -0.52);
      hd.rotation.z = 0.9;
      const point = (d, k = 1) => {
        g.updateMatrixWorld();
        const q = dish.getWorldQuaternion(new T.Quaternion()).invert(),
          v = d.clone().normalize().applyQuaternion(q);
        hd.quaternion
          .setFromAxisAngle(V(0, 0, 1), 0.9)
          .slerp(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), v), k);
      };
      add(
        hd,
        lathe(
          [
            [0.0, 0],
            [0.16, 0.02],
            [0.3, 0.07],
            [0.42, 0.15],
          ],
          56,
        ),
        mat('#a9a8a3', 0.55, 0, 0, 1, { side: T.DoubleSide }),
      );
      add(hd, cyl(0.05, 0.05, 0.08), alu, 0, -0.04);
      for (let i = 0; i < 3; i++) {
        const b = add(
          hd,
          cyl(0.006, 0.006, 0.34, 6),
          steel,
          0.12 * Math.cos(i * 2.094),
          0.17,
          0.12 * Math.sin(i * 2.094),
        );
        b.rotation.set(-0.72 * Math.sin(i * 2.094), 0, 0.72 * Math.cos(i * 2.094));
      }
      add(hd, cyl(0.03, 0.045, 0.05), alu, 0, 0.3);
      // arm: two 1 m links, housings at each joint, a cable loom and a two-finger gripper. It always works with the tool pointing at Webb
      const basis = new T.Matrix4(),
        mkArm = (B, L) => {
          add(G('arm'), cyl(0.1, 0.12, 0.16, 32), alu, B.x, 1.13, B.z);
          const link = () => {
              const q = grp(G('arm'));
              q.scale.y = L;
              add(q, cyl(0.05, 0.056, 0.8, 28), white, 0, 0.5);
              for (const y of [0.1, 0.9]) add(q, cyl(0.064, 0.064, 0.05, 28), alu, 0, y);
              for (const [x, z] of [
                [0.062, 0.018],
                [0.066, -0.006],
                [0.06, -0.03],
              ])
                add(q, cyl(0.0085, 0.0085, 0.84, 8), dark, x, 0.5, z);
              for (const y of [0.25, 0.5, 0.75]) add(q, box(0.035, 0.02, 0.075), steel, 0.058, y, -0.005);
              return q;
            },
            joint = p => {
              const q = grp(p);
              add(q, cyl(0.075, 0.075, 0.2, 32).rotateZ(Math.PI / 2), alu);
              for (const s of [-1, 1])
                add(q, cyl(0.058, 0.058, 0.02, 32).rotateZ(Math.PI / 2), dark, s * 0.108);
              return q;
            };
          const a1 = link(),
            a2 = link(),
            j0 = joint(G('arm')),
            j1 = joint(G('arm')),
            j2 = joint(G('arm'));
          j0.position.copy(B);
          const tool = grp(G('tool'));
          add(tool, cyl(0.055, 0.055, 0.2, 28), white, 0, -0.3);
          add(tool, cyl(0.068, 0.068, 0.03, 28), alu, 0, -0.19);
          add(tool, box(0.07, 0.08, 0.06), dark, 0.08, -0.24);
          add(tool, cyl(0.02, 0.02, 0.02, 16), glass, 0.08, -0.195);
          add(tool, cyl(0.045, 0.055, 0.05, 24), steel, 0, -0.155);
          const fin = [1, -1].map(s => {
            const f = grp(tool, s * 0.045, -0.13);
            add(f, box(0.022, 0.1, 0.05), steel, 0, 0.05);
            add(f, box(0.018, 0.05, 0.045), dark, -s * 0.006, 0.115);
            return [f, s];
          });
          const pose = (q, a, b, n) => {
            const y = b.clone().sub(a).normalize(),
              z = n.clone().cross(y);
            q.position.copy(a);
            q.quaternion.setFromRotationMatrix(basis.makeBasis(n, y, z));
          };
          return (tip, out, grip = 1) => {
            tool.position.copy(tip);
            const w = tip.clone().add(V(0, -0.42, 0)),
              d = Math.max(0.05, Math.min(2 * L - 0.02, B.distanceTo(w))),
              ax = w.clone().sub(B).normalize(),
              o = out.clone();
            o.sub(ax.clone().multiplyScalar(o.dot(ax))).normalize();
            const el = B.clone()
                .lerp(w, 0.5)
                .add(o.multiplyScalar(Math.sqrt(L * L - (d * d) / 4))),
              n = ax.clone().cross(el.clone().sub(B)).normalize();
            pose(a1, B, el, n);
            pose(a2, el, w, n);
            j0.quaternion.copy(a1.quaternion);
            j1.position.copy(el);
            j1.quaternion.copy(a1.quaternion);
            j2.position.copy(w);
            j2.quaternion.copy(a2.quaternion);
            fin.forEach(([f, s]) => (f.rotation.z = -s * 0.42 * (1 - grip)));
          };
        };
      // the second arm is a full spare. While the first one works, it holds a camera and lamp on the job
      const arm = mkArm(V(0.55, 1.24, 0.72), 1),
        arm2 = mkArm(V(-0.5, 1.24, -0.42), 1.12);
      // two braided hoses. Each one parks in a holder on the deck until the arm takes it

      // tool rack: four of the swap-on tools. Each sits knob-down so the gripper can take it from below
      const RK = i => V(-0.24 + 0.22 * i, 1.62, 0.1),
        CP = [V(0.3, 1.76, 0.36), V(0.06, 1.76, 0.36)],
        yel = mat('#c9a13a', 0.45, 0.3);
      for (const x of [-0.38, 0.56]) add(G('rack'), cyl(0.016, 0.016, 0.66, 10), carbon, x, 1.38, 0.02);
      add(G('rack'), box(0.98, 0.03, 0.03), alu, 0.09, 1.7, 0.02);
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1])
          add(G('rack'), box(0.012, 0.02, 0.11), steel, RK(i).x + s * 0.038, 1.7, 0.075);
      for (const c of CP) {
        add(G('rack'), cyl(0.01, 0.01, 0.3, 8).rotateX(Math.PI / 2), carbon, c.x + 0.07, c.y, c.z - 0.17);
        add(G('rack'), ring(0.058, 0.008), steel, c.x, c.y, c.z);
        add(G('rack'), box(0.02, 0.016, 0.016), steel, c.x + 0.062, c.y, c.z);
      }
      const tools = [0, 1, 2, 3].map(i => {
        const q = grp(G('rack'));
        q.position.copy(RK(i));
        add(q, cyl(0.02, 0.02, 0.05, 16), steel, 0, 0.0);
        add(q, cyl(0.032, 0.032, 0.05, 24), yel, 0, 0.045);
        if (i === 0) {
          add(q, box(0.03, 0.06, 0.03), alu, 0, 0.09);
          add(q, box(0.2, 0.014, 0.03), steel, 0, 0.125);
          for (const x of [-0.09, 0.09]) add(q, box(0.014, 0.04, 0.05), dark, x, 0.13, 0.012);
        } // blanket hook
        if (i === 1)
          for (const s of [-1, 1]) {
            const j = grp(q, s * 0.012, 0.07);
            j.rotation.z = -s * 0.24;
            add(j, box(0.016, 0.075, 0.014), steel, 0, 0.035);
            add(j, box(0.008, 0.03, 0.018), dark, -s * 0.006, 0.072);
          } // wire cutter
        if (i === 2) {
          add(q, cyl(0.05, 0.036, 0.03, 24), alu, 0, 0.085);
          add(
            q,
            cyl(0.053, 0.053, 0.035, 24, true),
            mat('#85888e', 0.3, 0.95, 0, 1, { side: T.DoubleSide }),
            0,
            0.118,
          );
        } // cap socket
        if (i === 3) {
          add(q, cyl(0.014, 0.014, 0.05, 12), steel, 0, 0.09);
          add(q, cyl(0.03, 0.03, 0.022, 6), steel, 0, 0.12);
          add(q, box(0.09, 0.01, 0.014), dark, 0, 0.1);
        } // valve key
        return q;
      });
      // flow meter block: a meter, a pressure sensor and a cut-off valve on each line
      const lamp = [];
      [
        ['#f2b53a', -0.34],
        ['#b4532e', -0.62],
      ].forEach(([c, x], i) => {
        const q = grp(G('meter'), x, 1.09, 0.38);
        add(q, box(0.15, 0.05, 0.2), alu);
        add(q, cyl(0.034, 0.034, 0.15, 24).rotateX(Math.PI / 2), steel, 0, 0.05);
        add(q, cyl(0.036, 0.036, 0.03, 24).rotateX(Math.PI / 2), mat(c, 0.35, 0), 0, 0.05, 0.03);
        add(q, cyl(0.014, 0.014, 0.09, 12), steel, 0.045, 0.08, -0.05);
        add(q, box(0.04, 0.05, 0.045), dark, -0.045, 0.075, -0.05);
        const l = add(q, ball(0.011, 10), new T.MeshBasicMaterial({ color: 0x223022 }), 0.045, 0.13, -0.05);
        lamp.push(l);
      });
      const caddy = [V(-0.12, 1.62, 0.52), V(-0.42, 1.62, 0.6)],
        hm = mat('#ffffff', 0.36, 1, 0, 1, {
          map: weave,
          bumpMap: weave,
          bumpScale: 0.005,
          envMap: goldEnv,
          envMapIntensity: 0.9,
        });
      weave.repeat.set(52, 4);
      caddy.forEach((c, i) => {
        add(G('hose'), cyl(0.014, 0.018, 0.56, 12), carbon, c.x + 0.07, 1.32, c.z - 0.06);
        add(G('hose'), ring(0.05, 0.009), alu, c.x, 1.585, c.z);
        add(G('hose'), box(0.05, 0.018, 0.018), alu, c.x + 0.058, 1.585, c.z - 0.03);
      });
      // reels: a motor pays each hose out and winds it in, through a roller guide, so there is never a loose loop to snag
      const reels = caddy.map((c, i) => {
        const x = c.x - 0.12,
          z = c.z + 0.2 - 0.12,
          q = grp(G('hose'), x, 1.2, z);
        for (const s of [-1, 1]) {
          add(q, cyl(0.145, 0.145, 0.012, 40).rotateZ(Math.PI / 2), alu, s * 0.075);
          for (let k = 0; k < 6; k++)
            add(
              q,
              cyl(0.016, 0.016, 0.016, 10).rotateZ(Math.PI / 2),
              dark,
              s * 0.078,
              0.09 * Math.cos(k * 1.047),
              0.09 * Math.sin(k * 1.047),
            );
        }
        add(q, cyl(0.07, 0.07, 0.14, 24).rotateZ(Math.PI / 2), dark);
        const w = [...Array(97)].map((_, k) =>
          V(-0.05 + k * 0.00104, 0.1 * Math.cos(k * 0.262), 0.1 * Math.sin(k * 0.262)),
        );
        add(q, new T.TubeGeometry(new T.CatmullRomCurve3(w), 260, 0.026, 10), hm);
        for (const s of [-1, 1]) add(G('hose'), box(0.014, 0.2, 0.05), alu, x + s * 0.095, 1.13, z);
        add(G('hose'), cyl(0.03, 0.03, 0.07, 20).rotateZ(Math.PI / 2), steel, x + 0.13, 1.2, z);
        add(G('hose'), cyl(0.012, 0.012, 0.26, 8), carbon, x + 0.06, 1.3, c.z + 0.2);
        for (const s of [-1, 1])
          add(
            G('hose'),
            cyl(0.016, 0.016, 0.1, 14).rotateZ(Math.PI / 2),
            steel,
            x,
            1.42,
            c.z + 0.2 + s * 0.042,
          );
        return q;
      });
      const EX = V(-0.707, 0, 0.707),
        hose = caddy.map((c, i) => {
          const m = add(G('hose'), new T.BufferGeometry(), hm),
            h = grp(G('hose')),
            root = grp(G('hose'), c.x - 0.12, 1.06, c.z + 0.2);
          // couplings: a bulkhead fitting on the deck, a locking collar at the valve end, each with a crimped sleeve

          add(h, cyl(0.042, 0.042, 0.05, 28), alu, 0, 0.02);
          for (let k = 0; k < 14; k++)
            add(
              h,
              box(0.006, 0.044, 0.006),
              steel,
              0.043 * Math.cos(k * 0.449),
              0.02,
              0.043 * Math.sin(k * 0.449),
            );
          add(h, cyl(0.045, 0.045, 0.016, 28), fl[i], 0, -0.014);
          {
            const s = grp(h, 0, 0.03);
            s.quaternion.setFromUnitVectors(V(0, 1, 0), EX);
            add(s, cyl(0.042, 0.042, 0.03, 6), steel, 0, 0.055);
            add(s, cyl(0.032, 0.036, 0.08, 24), steel, 0, 0.11);
          } // the hose leaves sideways, clear of the gripper

          const clamps = [0.22, 0.4, 0.58, 0.76].map(() => {
            const q = grp(G('hose'));
            add(q, cyl(0.034, 0.034, 0.03, 24), steel);
            add(q, box(0.03, 0.024, 0.02), steel, 0.042);
            add(q, cyl(0.006, 0.006, 0.03, 6).rotateX(Math.PI / 2), dark, 0.046);
            return q;
          });
          let was = '';
          const o = {
            m,
            h,
            c: null,
            to: (tip, on) => {
              const k =
                tip
                  .toArray()
                  .map(x => x.toFixed(3))
                  .join() + on;
              if (k === was) return;
              was = k;
              const a = V(c.x - 0.12, 1.3, c.z + 0.16),
                b = on ? tip : c,
                e = b
                  .clone()
                  .addScaledVector(EX, 0.09)
                  .add(V(0, 0.03, 0)),
                gd = V(c.x - 0.12, 1.42, c.z + 0.2),
                q = on
                  ? [
                      a,
                      gd,
                      a
                        .clone()
                        .lerp(e, 0.5)
                        .add(V(-0.3, 0.06, 0.3)),
                      e
                        .clone()
                        .addScaledVector(EX, 0.2)
                        .add(V(0, -0.12, 0)),
                      e.clone().addScaledVector(EX, 0.07),
                      e,
                    ]
                  : [
                      a,
                      gd,
                      e
                        .clone()
                        .addScaledVector(EX, 0.06)
                        .add(V(0, 0.02, 0)),
                      e,
                    ];
              const cu = (o.c = new T.CatmullRomCurve3(q));
              reels[i].rotation.x = cu.getLength() / 0.1;
              m.geometry.dispose();
              m.geometry = new T.TubeGeometry(cu, 80, 0.028, 16);
              h.position.copy(b);
              clamps.forEach((k, n) => {
                k.visible = on || n === 1;
                const u = [0.22, 0.4, 0.58, 0.76][n];
                k.position.copy(cu.getPointAt(u));
                k.quaternion.setFromUnitVectors(V(0, 1, 0), cu.getTangentAt(u));
              });
            },
          };
          return o;
        });
      open(1);
      arm2(V(-0.5, 1.72, -0.02), V(-1, -0.2, -0.3), 1);
      return {
        g,
        hull,
        parts,
        wg,
        side,
        tools,
        RK,
        CP,
        arm2,
        point,
        lamp: (i, c) => lamp[i].material.color.setHex(c),
        soft: d => heads.forEach(q => (q.position.y = -d)),
        m: { gold, blk, alu, steel, white, dark, glass, carbon, bell },
        caddy,
        jaw: k => jaw.flat().forEach(([q, s]) => (q.rotation.z = -s * 0.95 * (1 - k))),
        open,
        aim,
        turn: k => {
          wg.rotation.y = (k * Math.PI) / 2;
          side.rotation.y = (-k * Math.PI) / 2;
          core.rotation.y = ((1 - k) * Math.PI) / 2;
        },
        dish,
        arm,
        hose,
        core,
        fl,
        // gas in a vacuum spreads and fades at once: a few soft puffs. Each value is the age of the puff, 0 (none) to 1 (gone)
        fire: (push, brake, main, ventA = 0, ventB = 0) => {
          for (const [k, a] of Object.entries({ push, brake, main, ventA, ventB }))
            for (const { s, size } of pl[k])
              s.forEach((p, i) => {
                p.visible = a > 0;
                if (!a) return;
                const f = (i + 1) / 4;
                p.position.y = -0.15 - size * f * (0.35 + 1.5 * a);
                p.scale.setScalar(size * (0.4 + f * (0.5 + 2 * a)));
                p.material.opacity =
                  ((k === 'main' ? 0.05 : k[0] === 'v' ? 0.2 : 0.1) *
                    Math.min(1, a * 8) *
                    Math.pow(1 - a, 1.4)) /
                  (0.6 + f);
              });
        },
      };
    };
    return {
      PINK,
      sheet,
      skins,
      edges,
      hem,
      T,
      V,
      S,
      C,
      sky,
      sun,
      disc,
      light,
      env,
      mat,
      add,
      grp,
      box,
      cyl,
      lathe,
      ball,
      ring,
      puff,
      cv,
      img,
      brushed,
      earth,
      webb,
      tanker,
      foil,
      film,
      on: f => (redraw = f),
      size: (w, h, r) => {
        R.setPixelRatio(r);
        R.setSize(w, h, false);
        E.setPixelRatio(r);
        E.setSize(w, h);
      },
      draw: () => {
        sky.position.copy(C.position);
        E.render();
      },
    };
  };
  const YV = 0.08; // height of the bus rim in the NASA model, where the service panel sits
  // the one Sun direction, used in every step of both scenes: 25 degrees off square-on, which Webb allows
  return { libs, webbParts, whole, kit, sm, cl, level, saving: !!net.saveData, SUN: [-0.42, -0.903, 0.085] };
})();
