// "Unfold Webb in 3D": NASA's model, folded and opened at its hinges. Metres, +x where the mirror looks, +y away from the Sun
const fold3 = (stage, api) => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    { sm, cl } = SP;
  let live = { draw() {}, aim() {} };
  const cue = stage.querySelector('.cue'),
    tip = cue.textContent,
    go = async () => {
      cue.classList.add('big');
      cue.textContent = 'Loading NASA’s Webb model';
      await SP.libs();
      const parts = await SP.webbParts(p => (cue.textContent = `Loading NASA’s Webb model: ${p}%`));
      const T = THREE,
        R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
      R.domElement.setAttribute('aria-label', '3D model of Webb unfolding');
      const S = new T.Scene(),
        C = new T.PerspectiveCamera(32, 1, 0.15, 9000),
        O = new T.OrbitControls(C, R.domElement);
      O.enableZoom = O.enablePan = false;
      const K = SP.kit(R, S, C),
        { V, mat, grp, add } = K,
        sd = V(...SP.SUN).normalize(),
        P = n => sm(api.t() - n + 1);
      S.environment = K.env([
        [sd, 2.2, [0.8, 0.74, 0.68]],
        [sd, 160, [9, 8.6, 8]],
        [V(0.8, 0.25, 0.55).normalize(), 1.1, [0.62, 0.62, 0.68]],
        [V(1, 0.05, 0.1).normalize(), 9, [1.1, 1.08, 1.05]],
        [V(-0.6, 0.7, 0.3).normalize(), 1.5, [0.4, 0.4, 0.46]],
      ]);
      // one material per part and surface, so that a picked part can light up by itself
      const ID = {
          bus: 'bus',
          dish: 'dish',
          aft: 'pallet',
          fwd: 'pallet',
          flap: 'flap',
          base: 'tower',
          tel: 'pm',
          aos: 'aos',
          isim: 'isim',
          rad: 'rad',
          bat1: 'rad',
          bat2: 'rad',
          wing1: 'wing',
          wing2: 'wing',
          sml: 'sm',
          smo: 'sm',
          smi: 'sm',
          dr1a: 'bus',
          dr1b: 'bus',
          dr2a: 'bus',
          dr2b: 'bus',
        },
        idOf = g => ID[g] || (g.startsWith('sol') ? 'solar' : 'boom');
      const skin = {},
        hit = [],
        mk = (id, m) => (skin[id] ??= K.skins())[m] || skin[id].film,
        reg = (m, id) => {
          m.userData = { id, own: m.material };
          hit.push(m);
          return m;
        };
      const G = {},
        hinge = (name, p, at) => {
          const q = V(...at),
            g = grp(p || S);
          g.userData.P = q;
          g.position.copy(q).sub(p ? p.userData.P : V());
          G[name] = g;
          return g;
        },
        root = hinge('bus', null, [0, 0, 0]);
      for (let i = 1, p = root; i < 6; i++)
        p = hinge('sol' + i, p, [-1.43 - 1.092 * (i - 1), 0.38 + 0.398 * (i - 1), 0]);
      hinge('dish', root, [-1.35, 0.22, 1.58]);
      hinge('fwd', root, [1.95, 1.3, 0]);
      hinge('aft', root, [-1.9, 1.42, 0]);
      hinge('flap', G.aft, [-10.49, 4.42, 0]);
      for (const s of [1, 2]) {
        const z = s === 1 ? 1 : -1;
        hinge(`dr${s}a`, root, [0, 1.5, z * 1.42]);
        hinge(`dr${s}b`, G[`dr${s}a`], [0, 1.5, z * 2.01]);
        for (let k = 1; k < 6; k++) hinge(`bm${s}${k}`, root, [0, 0, 0]);
      }
      hinge('base', root, [0, 0, 0]);
      const tel = hinge('tel', root, [0, 0, 0]);
      hinge('aos', tel, [0, 0, 0]);
      hinge('isim', tel, [0, 0, 0]);
      hinge('rad', tel, [0.7, 4.58, 0]);
      hinge('bat1', tel, [0, 4.57, -1.38]);
      hinge('bat2', tel, [0, 4.57, 1.38]);
      hinge('wing1', tel, [0.95, 0, -1.53]);
      hinge('wing2', tel, [0.95, 0, 1.53]);
      hinge('sml', tel, [1.25, 3.42, 0]);
      hinge('smo', tel, [8.4, 6.72, 0]);
      hinge('smi', tel, [1.05, 10.33, 0]);
      const layer = [];
      for (const { g, m, geo } of parts) {
        if (g === 'film') {
          layer[+m[4] - 1] = geo;
          continue;
        }
        const h = G[g],
          id = m === 'mirror' && g === 'tel' ? 'pm' : idOf(g),
          q = reg(add(h, geo, mk(id, m)), id);
        q.position.copy(h.userData.P).negate();
      }
      // folded sheets on the two pallets, their covers, and 107 release pins
      const pal = [
        ['fwd', [5.7, 1.27, 0], -0.08, 54, 7.4],
        ['aft', [-6.1, 3.3, 0], -0.362, 53, 8.2],
      ].map(([n, c, a, pins, len], j) => {
        const h = G[n],
          b = grp(h);
        b.position.set(...c).sub(h.userData.P);
        b.rotation.z = a;
        const u = { h, b, n: pins };
        u.film = [...Array(7)].map((_, i) =>
          reg(
            add(
              b,
              new T.BoxGeometry(len - 0.1 * i, 0.03, 1.62 - 0.03 * (i % 2)),
              mat(i % 2 ? '#d3d4da' : K.PINK, 0.28, 0.94, 0.3, 0.5, {}, K.sheet),
              0,
              -0.1 + i * 0.037,
              0,
            ),
            'shield',
          ),
        );
        u.cov = [-1, 1].map(z => {
          const q = reg(
            add(
              b,
              new T.BoxGeometry(len, 0.03, 0.86),
              mat('#8d9097', 0.4, 0.8, 0.3, 0.6, {}, K.sheet),
              0,
              0.19,
              z * 0.43,
            ),
            'cover',
          );
          return q;
        });
        u.pin = new T.InstancedMesh(
          new T.CylinderGeometry(0.022, 0.022, 0.07, 10),
          new T.MeshStandardMaterial({ color: 0xd23b22, roughness: 0.4 }),
          pins,
        );
        const o = new T.Object3D();
        for (let i = 0; i < pins; i++) {
          o.position.set(
            (j ? 1 : -1) * (len / 2 - 0.25 - ((len - 0.5) * Math.floor(i / 3)) / 17),
            0.235,
            ((i % 3) - 1) * 0.62,
          );
          o.updateMatrix();
          u.pin.setMatrixAt(i, o.matrix);
        }
        u.pin.frustumCulled = false;
        b.add(u.pin);
        return u;
      });
      // sunshield. Each sheet is NASA's finished shape, squeezed sideways by how far the booms have pulled, then lifted into place
      // shortcut: folds follow ground-test footage by eye, use a cloth solver if exact folds are ever needed
      const hw = (x, k) => {
        const a = Math.min(1, Math.abs(x) / 10.3),
          e = 0.9 + 0.4 * k,
          tp = 0.9 + 6.2 * k;
        return Math.max(
          0.3,
          e + (tp - e) * Math.pow(1 - a, 1 + 3.6 * (1 - k)) - 0.6 * k * Math.sin(Math.PI * a),
        );
      };
      // while slack, every sheet lies along the same line over the two pallets, so they never cut through each other
      const low = layer[0].attributes.position,
        line = [];
      for (let i = 0; i < low.count; i++) {
        if (Math.abs(low.getZ(i)) > 1.3) continue;
        const k = Math.round((low.getX(i) + 11) * 2),
          c = (line[k] ??= [0, 0]);
        c[0] += low.getY(i);
        c[1]++;
      }
      const bed = x => {
        const f = Math.max(0, Math.min(42, (x + 11) * 2));
        let a = 0,
          w = 0;
        for (let k = Math.floor(f) - 2; k <= f + 3; k++)
          if (line[k]) {
            const g = Math.exp(-((k - f) ** 2) / 2);
            a += (g * line[k][0]) / line[k][1];
            w += g;
          }
        return w ? a / w : 1.5;
      };
      const film = layer.map((geo, i) => {
        const rim = K.edges(geo),
          ao = geo.attributes.color.array.slice(),
          g = geo.clone(),
          L = i + 1,
          fin = geo.attributes.position.array,
          nrm = geo.attributes.normal.array,
          f = (c, side, v) => {
            const q = reg(
              add(root, g, mat(c, 0.25, 0.95, 0.2, 0.075, { side, vertexColors: v }, K.sheet)),
              'shield',
            );
            q.userData.L = i;
            q.frustumCulled = false;
            return q;
          };
        const hem = K.hem(rim);
        root.add(hem);
        const y0 = new Float32Array(fin.length / 3);
        for (let v = 0; v < y0.length; v++) y0[v] = bed(fin[v * 3]) + 0.06;
        return {
          g,
          fin,
          nrm,
          ao,
          hem,
          y0,
          m: [f(L < 3 ? K.PINK : '#d3d4da', T.BackSide, L > 1), f('#d3d4da', T.FrontSide, L < 5)],
        };
      });
      let was = '';
      const sheets = () => {
        const t = api.t(),
          kl = P(7),
          kr = P(8),
          q = [0, 1, 2, 3, 4].map(i => sm((t - 8) * 5 - i)),
          key = [kl, kr, ...q].map(x => x.toFixed(4)).join();
        if (key === was) return;
        was = key;
        film.forEach((l, i) => {
          const p = l.g.attributes.position.array,
            c = l.g.attributes.color.array,
            n = l.g.attributes.normal,
            loose = 1 - q[i],
            done = q[i] > 0.999 && kl > 0.999 && kr > 0.999;
          if (done) {
            p.set(l.fin);
            n.array.set(l.nrm);
          } else
            for (let v = 0; v < p.length; v += 3) {
              const x = l.fin[v],
                z = l.fin[v + 2],
                k = z < 0 ? kl : kr,
                s = hw(x, k) / hw(x, 1),
                Z = z * s,
                f = Math.min(1, Math.abs(z) / (hw(x, 1) + 0.01));
              p[v] = x;
              p[v + 2] = Z;
              const y = l.y0[v / 3];
              p[v + 1] =
                y +
                (l.fin[v + 1] - y) * q[i] +
                loose *
                  (0.045 * i -
                    ((0.1 * Z * Z) / 12) * k +
                    0.13 * (1 + Math.sin(x * 1.1 + Z * 1.7)) * Math.min(1, 0.3 + Math.abs(Z) * 0.3) +
                    0.025 * (1 + Math.sin(Z * 4 + x * 0.6)));
            }
          for (let v = 0; v < c.length; v++) c[v] = l.ao[v] + (0.42 - l.ao[v]) * loose * 0.8;
          n.needsUpdate = l.g.attributes.position.needsUpdate = l.g.attributes.color.needsUpdate = true;
          if (!done) l.g.computeVertexNormals();
          l.hem.visible = q[i] > 0.995;
          l.g.boundingSphere = new T.Sphere(V(0, 3, 0), 14);
        });
      };
      // Ariane 5 nose cone: the near half is left out of the picture, so the folded telescope can be seen
      const prof = [
          [2.78, -1.3],
          [2.78, 10.2],
          ...[...Array(14)].map((_, i) => {
            const a = (i + 1) / 14;
            return [2.78 * Math.sqrt(1 - Math.pow(a, 2)), 10.2 + 5 * a];
          }),
        ],
        cone = grp(S);
      [
        [0, mat('#a6a5a1', 0.5, 0)],
        [0.05, mat('#8f9296', 0.6, 0.35, 0.08, 0.5, { side: T.BackSide }, K.sheet)],
      ].forEach(([d, m]) =>
        add(
          cone,
          K.lathe(
            prof.map(p => [Math.max(0, p[0] - d), p[1]]),
            64,
            Math.PI * 0.7,
            Math.PI,
          ),
          m,
        ),
      );
      // light path and heat colours
      const rays = grp(S);
      for (const [y, z] of [
        [2.4, 0],
        [-2.3, 0],
        [0.8, 2],
        [0.8, -2],
      ])
        rays.add(
          new T.Line(
            new T.BufferGeometry().setFromPoints([
              V(18, 6.28 + y, z),
              V(1, 6.28 + y, z),
              V(8.25, 6.66 + y * 0.06, z * 0.08),
              V(0.4, 6.4, 0),
            ]),
            new T.LineBasicMaterial({ color: 0xffd75a }),
          ),
        );
      const HC = ['#ffe14a', '#ff9a2e', '#e0452f', '#8a2560', '#35155a'],
        hot = {
          solar: '#ffd23e',
          bus: '#ffb52e',
          dish: '#ffb52e',
          pallet: '#ff8a2a',
          flap: '#ff8a2a',
          boom: '#c9442f',
          cover: '#ff8a2a',
          tower: '#8a2560',
        },
        heat = {},
        warm = c =>
          (heat[c] ??= new T.MeshStandardMaterial({
            color: new T.Color(c).convertSRGBToLinear().multiplyScalar(0.45),
            emissive: new T.Color(c).convertSRGBToLinear(),
            emissiveIntensity: 0.42,
            roughness: 0.7,
            side: T.DoubleSide,
          }));
      // two rigid links between the fixed hinge b and the moving mirror s: where the knee goes
      const knee = (b, s, l1, l2) => {
          const d = Math.min(l1 + l2 - 1e-3, b.distanceTo(s)),
            a = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
            h = Math.sqrt(Math.max(0, l1 * l1 - a * a)),
            u = s.clone().sub(b).normalize();
          return b
            .clone()
            .addScaledVector(u, a)
            .add(V(-u.y * h, u.x * h, 0).multiplyScalar(u.x * 0 + 1));
        },
        M0 = V(4.45, 8.54, 0),
        S0 = V(8.4, 6.72, 0),
        B0 = V(1.05, 10.33, 0),
        A0 = V(1.25, 3.42, 0),
        L1 = B0.distanceTo(M0),
        L2 = S0.distanceTo(M0),
        ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
      const box = new T.Box3(),
        v = V(),
        lb = document.getElementById('slb');
      const pose = () => {
        const t = api.t(),
          o = P(1),
          p3 = t - 2,
          on = (a, b = 1) => sm(cl((p3 - a) / b));
        cone.visible = t < 0.62;
        {
          const k = cl(t * 1.65);
          cone.position.set(-9 * k * k, -7 * k * k, -6 * k * k);
          cone.rotation.z = 0.5 * k * k;
        }
        {
          const u = sm(o * 1.15 - 0.15);
          G.sol1.rotation.z = -1.13 * (1 - u);
          for (let i = 2; i < 6; i++) G['sol' + i].rotation.z = (i % 2 ? -1 : 1) * 3.06 * (1 - u);
        }
        G.dish.rotation.x = 1.25 * (1 - P(2));
        const fw = on(0, 0.55),
          af = on(0.45, 0.55);
        G.fwd.rotation.z = 1.62 * (1 - fw);
        G.fwd.position.set(1.95 + 0.05 * (1 - fw), 1.3 - 0.35 * (1 - fw), 0);
        G.aft.rotation.z = -1.17 * (1 - af);
        G.aft.position.set(-1.9 - 0.02 * (1 - af), 1.42 - 0.3 * (1 - af), 0);
        for (const s of [1, 2]) {
          const z = s === 1 ? 1 : -1;
          G[`dr${s}a`].rotation.x = z * 1.5 * (1 - af);
          G[`dr${s}b`].rotation.x = -z * 3.02 * (1 - af);
        }
        tel.position.y = -1.22 * (1 - P(4));
        G.flap.rotation.z = 1.55 * (1 - P(5));
        const pin = Math.round(107 * cl((t - 5) * 2));
        pal.forEach((u, j) => {
          const gone = Math.round(u.n * cl((t - 5) * 2));
          u.film.forEach(f => (f.visible = t < 5.95));
          const k = sm((t - 5) * 2 - 1);
          u.cov.forEach((c, i) => {
            c.scale.z = 1 - 0.9 * k;
            c.position.z = (i ? 1 : -1) * (0.43 + 0.46 * k);
            c.visible = t < 5.97;
          });
          u.pin.count = u.n - gone;
          u.pin.visible = u.pin.count > 0;
        });
        for (const s of [1, 2]) {
          const k = P(s === 1 ? 7 : 8);
          for (let n = 1; n < 6; n++) G[`bm${s}${n}`].position.z = (s === 1 ? 1 : -1) * 1.0 * n * (1 - k);
        }
        const fv = t > 5.95;
        film.forEach(l => {
          l.m.forEach(m => (m.visible = fv));
          if (!fv) l.hem.visible = false;
        });
        if (fv) sheets();
        const w = 1 - P(10),
          th = 1.17 * w,
          s = S0.clone()
            .sub(A0)
            .applyAxisAngle(V(0, 0, 1), th)
            .add(A0),
          m = w < 1e-4 ? M0 : knee(B0, s, L1, L2);
        G.sml.rotation.z = th;
        G.smo.position.copy(s);
        G.smo.rotation.z = ang(s, m) - ang(S0, M0);
        G.smi.rotation.z = ang(B0, m) - ang(B0, M0);
        const r = 1 - P(11);
        G.rad.rotation.z = -0.58 * r;
        G.bat1.rotation.x = 1.5 * r;
        G.bat2.rotation.x = -1.5 * r;
        const wp = P(12) * 2;
        G.wing1.rotation.y = 1.62 * (1 - sm(wp));
        G.wing2.rotation.y = -1.62 * (1 - sm(wp - 1));
      };
      const cams = {
          0: [19, 9, 33],
          1: [-25, -3, 27],
          2: [-15, -9, 25],
          3: [20, 1, 38],
          4: [19, 3, 32],
          5: [-32, 3, 20],
          6: [12, 15, 26],
          7: [13, -17, 26],
          8: [13, -17, 26],
          9: [17, 1, 26],
          10: [23, 12, 25],
          11: [-15, 10.5, 13],
          12: [25, 9, 17],
          13: [25, 11, 26],
        },
        aimY = { 0: 6, 1: 3, 2: 3, 3: 4.4, 4: 5, 6: 3, 7: 2, 8: 2, 9: 3, 13: 4.6, 10: 5.2, 11: 5 };
      let to = null,
        tg = null,
        req = 0,
        last = 0,
        q1 = 1,
        slow = 0,
        pv = '';
      const draw = () => {
        if (!req) req = requestAnimationFrame(paint);
      };
      O.addEventListener('start', () => (to = null));
      O.addEventListener('change', draw);
      const narrow = () => stage.clientWidth < 600,
        paint = now => {
          req = 0;
          if (!stage.clientWidth) return;
          const dt = Math.min(0.4, Math.max(0.008, (now - last) / 1000));
          last = now;
          if (api.playing()) {
            slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1);
            if (slow > 18 && q1 > 0.5) {
              slow = 0;
              q1 *= 0.75;
              size();
            }
          }
          if (to) {
            const k = calm ? 1 : 1 - Math.exp(-2.1 * Math.min(dt, 0.25));
            C.position.lerp(to, k);
            O.target.lerp(tg, k);
            if (C.position.distanceTo(to) > 0.03) draw();
            else to = null;
            O.update();
          }
          pose();
          const { view, sel } = api.state();
          const key = view + sel;
          if (key !== pv) {
            pv = key;
            S.background = view === 'heat' ? new T.Color('#0a0313').convertSRGBToLinear() : null;
            hit.forEach(m => {
              const d = m.userData,
                h = view === 'heat';
              m.material = h ? warm(d.L !== undefined ? HC[d.L] : hot[d.id] || '#3a1a63') : d.own;
              if (!h && d.own.emissive) {
                const on = sel && d.id === sel;
                d.own.emissive.set(on ? 0xc07a1c : 0);
                d.own.emissiveIntensity = on ? 0.16 : 0;
              }
            });
          }
          rays.visible = view === 'light';
          K.light(sd, api.t() < 1.2 ? 17 : 16, V(0, 4, 0));
          K.film.uniforms.ex.value = view === 'heat' ? 0.8 : 1.05;
          C.updateMatrixWorld();
          box.makeEmpty();
          if (sel)
            hit.forEach(m => {
              if (m.userData.id !== sel || !m.visible) return;
              if (m.userData.L !== undefined) {
                box.expandByPoint(v.set(0, 3.4, 5));
                return;
              }
              box.expandByObject(m);
            });
          lb.hidden = !sel || box.isEmpty();
          if (!lb.hidden) {
            lb.textContent = api.name(sel);
            box.getCenter(v);
            v.y = box.max.y + 0.3;
            v.project(C);
            const W = stage.clientWidth,
              x = Math.max(4, Math.min(W - lb.offsetWidth - 4, ((v.x + 1) / 2) * W - lb.offsetWidth / 2)),
              y = Math.max(60, Math.min(stage.clientHeight - 34, ((1 - v.y) / 2) * stage.clientHeight - 30));
            lb.style.transform = `translate(${x}px,${y}px)`;
          }
          K.draw();
        };
      K.on(draw);
      const aim = n => {
        const c = cams[n] || cams[13];
        tg = V(0, aimY[n] ?? 4, 0);
        to = V(...c)
          .sub(tg)
          .multiplyScalar(narrow() ? 1.02 : 1)
          .add(tg);
        draw();
      };
      const size = () => {
        const w = stage.clientWidth,
          h = stage.clientHeight;
        if (!w) return;
        C.aspect = w / h;
        C.fov = w < 600 ? 44 : 32;
        C.updateProjectionMatrix();
        K.size(w, h, Math.min(w < 600 ? 1.75 : 2, devicePixelRatio) * q1);
        draw();
      };
      let dn = [0, 0];
      R.domElement.addEventListener('pointerdown', e => (dn = [e.clientX, e.clientY]));
      R.domElement.addEventListener('click', e => {
        if (Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return;
        const r = R.domElement.getBoundingClientRect(),
          c = new T.Raycaster();
        c.setFromCamera(
          new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
          C,
        );
        const h = c.intersectObjects(hit.filter(m => m.visible))[0];
        if (h && h.object.userData.id !== api.state().sel) api.pick(h.object.userData.id);
      });
      stage.querySelectorAll('.zm button').forEach(
        b =>
          (b.onclick = () => {
            v.copy(C.position).sub(O.target);
            v.setLength(Math.max(9, Math.min(90, v.length() * +b.dataset.z)));
            C.position.copy(O.target).add(v);
            to = null;
            O.update();
            draw();
          }),
      );
      stage.prepend(R.domElement);
      cue.classList.remove('big');
      cue.textContent = tip;
      live = { draw, aim };
      aim(api.step());
      C.position.copy(to);
      O.target.copy(tg);
      to = null;
      O.update();
      new ResizeObserver(size).observe(stage);
      size();
    };
  let up = 0;
  new ResizeObserver(() => {
    if (!up && stage.clientWidth) {
      up = 1;
      go().catch(e => {
        console.warn(e);
        cue.className = 'cue big';
        cue.textContent = 'The 3D model could not start in this browser. The steps beside it still work.';
      });
    }
  }).observe(stage);
  return { draw: () => live.draw(), aim: n => live.aim(n) };
};
