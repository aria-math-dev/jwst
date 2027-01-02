// the launch, then the tanker hung apart in a gallery with every part labelled
{
  // where each piece hangs, in metres from its home: x, y, z, then an optional tilt
  const OFF = {
      jaws: [0, 1.5, -0.3],
      arm: [2.15, 0.75, 0.5],
      tool: [2.6, 1.35, 0.7],
      hose: [-1.75, 0.55, 0.9],
      eyes: [-2.5, 1.55, 0.1],
      deck: [0, 0.8, -0.1],
      hyd: [-1.45, 0.35, 1.5],
      oxy: [1.3, 0.35, 1.5],
      rub: [0, 0, 0],
      bot: [-2.9, -1.07, 1.6],
      pipe: [0, 0.15, 1.35],
      frame: [0, 0, -0.3],
      wing0: [2.7, 0.2, -1.6],
      wing1: [-2.7, 0.2, -1.6],
      bat: [-0.55, -0.75, 2.1],
      cpu: [-0.05, -0.8, 2.3],
      whl: [0.5, -0.8, 2.1],
      track: [-3.5, 0.9, 1.4],
      dish: [3.3, 1.25, 1.9],
      rad: [2.95, -0.35, 0.5],
      skin0: [0, -3, 0.9, -1.42],
      skin1: [-1.5, -0.1, -1.4],
      skin2: [0, 0, -2.2],
      skin3: [1.5, -0.1, -1.4],
      pods00: [-1.5, -0.95, -0.5],
      pods02: [-1.5, -0.95, 0.5],
      pods20: [1.5, -0.95, -0.5],
      pods22: [1.5, -0.95, 0.5],
      main: [0, -1.15, 0],
      base: [0, -0.65, 0],
      rack: [-1.45, 1.3, -0.7],
      meter: [0.48, -0.02, 1.55],
      vent: [0, -1.35, 0.9],
    },
    AT = { wing: 'wing1', pods: 'pods02', skin: 'skin2' };
  scene(
    'apart3',
    TOUR,
    [0, 9000, 8000, 7000, 9500, 4500, 4500, 4500, 4500, 9000],
    {
      0: [[-13, 2.2, 6.2], [0.6, 0.5, 0], 0, [-16, 2.8, 8]],
      1: [[-66, -36, 104], [0, -21, 0], 1, [-76, -34, 120]],
      2: [[-9, 4.5, 15], [0, -0.6, 0], 2, [-12, 6, 20]],
      3: [[-6.5, 2.6, 10.5], [0, 0, 0], 2, [-9, 3.6, 15]],
      4: [[-3.6, 1.5, 13.2], [0, 0.1, 0], 3, [-3.2, 1.5, 13]],
      5: [[-1.7, 3.9, 8.4], [0.1, 2.1, 0.4], 3, [-2, 4.4, 13]],
      6: [[-1.3, 1.5, 7.2], [-0.55, 0.2, 1.5], 3, [-1.6, 1.8, 11]],
      7: [[-2.2, 1.2, 12.6], [0, -0.1, 0.4], 3, [-2, 1.2, 13.5]],
      8: [[3.4, -0.7, 12.4], [0, -0.7, 0], 3, [3, -0.6, 13.5]],
      9: [[-5.2, 1.9, 8.6], [0, 0.3, 0], 3, [-7, 2.6, 13]],
    },
    ['Labels', 'No labels'],
    K => {
      const { T, S, V, add, grp, mat, box, cyl } = K,
        k = K.tanker(),
        { fair, stg, across, tip, paint } = nose(K),
        { P, lid } = guts(K, k),
        sd = V(-0.55, 0.35, 0.76).normalize();
      Object.assign(P, k.parts);
      const hoses = on =>
        k.hose.forEach((h, i) => h.to(on ? V(i ? -0.85 : 0.1, 1.75, i ? 0.95 : 1.2) : V(), on));
      k.g.traverse(o => (o.frustumCulled = false));
      k.jaw(0);
      hoses(false);
      // ---------- launch pad at night
      const pad = grp(S),
        rk = grp(S),
        G0 = -51.5;
      fair.forEach(f => rk.add(f));
      rk.add(stg, k.g);
      const white = mat('#ffffff', 0.5, 0, 0, 1, { map: paint }),
        blk = mat('#18181b', 0.5, 0.3),
        met = mat('#8a8d92', 0.5, 0.8),
        bell = mat('#6d675f', 0.35, 0.9, 0, 1, { side: T.DoubleSide }),
        s1 = grp(rk, 0, -7.9);
      add(s1, cyl(1.9, 1.9, 3.2, 96), blk, 0, -1.6);
      for (const y of [-10, -20, -30]) add(s1, cyl(1.9, 1.9, 10, 96), white, 0, y + 1.8);
      add(s1, cyl(1.9, 2.05, 2.4, 96), blk, 0, -34.4);
      for (let i = 0; i < 7; i++) {
        const a = i * 1.0472,
          r = i < 6 ? 1.25 : 0;
        add(
          s1,
          K.lathe(
            [
              [0.2, 0],
              [0.17, -0.25],
              [0.34, -0.7],
              [0.5, -1.3],
              [0.55, -1.75],
            ],
            28,
          ),
          bell,
          r * Math.cos(a),
          -35.6,
          r * Math.sin(a),
        );
      }
      const gnd = new T.Mesh(new T.CircleGeometry(900, 64).rotateX(-Math.PI / 2), mat('#1b1d21', 0.95, 0));
      gnd.position.y = G0;
      gnd.receiveShadow = true;
      pad.add(gnd);
      add(pad, box(26, 1.2, 26), mat('#5b5d61', 0.9, 0), 0, G0 + 0.6);
      add(pad, box(9, 2.4, 9), mat('#3c3e42', 0.8, 0.2), 0, G0 + 2.4);
      const beam = mat('#7c4a3a', 0.7, 0.3),
        tw = grp(pad, 6.5, 0, -3.5);
      {
        const im = new T.InstancedMesh(cyl(0.13, 0.13, 1, 8), beam, 420),
          o = new T.Object3D();
        let n = 0;
        const bar = (a, b) => {
          o.position.copy(a).lerp(b, 0.5);
          o.scale.set(1, a.distanceTo(b), 1);
          o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
          o.updateMatrix();
          im.setMatrixAt(n++, o.matrix);
        };
        const c = [
          [-1.5, -1.5],
          [1.5, -1.5],
          [1.5, 1.5],
          [-1.5, 1.5],
        ];
        for (let y = G0 + 1; y < 6; y += 3.4)
          for (let i = 0; i < 4; i++) {
            const [a, b] = c[i],
              [d, e] = c[(i + 1) % 4];
            bar(V(a, y, b), V(a, y + 3.4, b));
            bar(V(a, y + 3.4, b), V(d, y + 3.4, e));
            bar(V(a, y, b), V(d, y + 3.4, e));
          }
        im.count = n;
        im.castShadow = true;
        im.frustumCulled = false;
        tw.add(im);
      }
      const armT = grp(tw, 0, -5.4, 0);
      add(armT, box(0.5, 0.5, 4.6), beam, -2.4, 0, 1.7).rotation.y = -1.08;
      add(armT, box(0.5, 0.5, 4.6), beam, -2.4, -12, 1.7).rotation.y = -1.08;
      const dot = K.cv(
          64,
          64,
          x => {
            const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(0.35, 'rgba(255,255,255,.5)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = g;
            x.fillRect(0, 0, 64, 64);
          },
          0,
        ),
        puffy = K.cv(
          128,
          128,
          x => {
            let z = 11;
            const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
            for (let i = 0; i < 70; i++) {
              const a = r() * 6.283,
                d = 34 * Math.sqrt(r()),
                q = 9 + r() * 15,
                X = 64 + d * Math.cos(a),
                Y = 64 + d * Math.sin(a),
                g = x.createRadialGradient(X - q * 0.25, Y - q * 0.3, 0, X, Y, q),
                l = (150 + r() * 105) | 0;
              g.addColorStop(0, `rgba(${l},${l},${l},.55)`);
              g.addColorStop(0.6, `rgba(${l - 50},${l - 50},${l - 50},.3)`);
              g.addColorStop(1, 'rgba(90,90,90,0)');
              x.fillStyle = g;
              x.fillRect(0, 0, 128, 128);
            }
          },
          0,
        ),
        spr = (c, add) => {
          const p = new T.Sprite(
            new T.SpriteMaterial({
              map: add ? dot : puffy,
              rotation: add ? 0 : Math.random() * 6.28,
              color: c,
              transparent: true,
              depthWrite: false,
              blending: add ? T.AdditiveBlending : T.NormalBlending,
            }),
          );
          S.add(p);
          p.visible = false;
          return p;
        },
        fl = [...Array(16)].map((_, i) =>
          spr(new T.Color(3.2 - 0.12 * i, 1.7 - 0.085 * i, 0.75 - 0.045 * i), 1),
        ),
        smk = [...Array(150)].map((_, i) => {
          const p = spr(0xffffff);
          p.userData = { a: i * 2.39996, r: Math.sqrt((i * 0.618) % 1), h: (i * 0.377) % 1 };
          return p;
        }),
        glow = new T.PointLight(0xffa050, 0, 160, 1.6);
      S.add(glow);
      // ---------- space
      const e = K.earth(),
        ed = V(0.35, -0.82, -0.45).normalize();
      // ---------- gallery: pale curved wall, soft light from above, thin wires
      const gal = grp(S),
        F = -3.75,
        TOP = 5.6,
        wall = mat('#77766f', 0.95, 0, 0, 1, { side: T.BackSide }),
        W = new T.Mesh(cyl(21, 21, 16, 96, true), wall);
      W.position.y = F + 8;
      gal.add(W);
      const fr = new T.Mesh(new T.CircleGeometry(21, 96).rotateX(-Math.PI / 2), mat('#8b8a84', 0.4, 0.05));
      fr.position.y = F;
      fr.receiveShadow = true;
      gal.add(fr);
      const ceil = new T.Mesh(new T.CircleGeometry(21, 96).rotateX(Math.PI / 2), mat('#1d1e21', 0.9, 0));
      ceil.position.y = TOP + 2.2;
      gal.add(ceil);
      const keys = Object.keys(OFF),
        home = {},
        mid = {},
        hang = [],
        bb = new T.Box3(),
        inv = new T.Matrix4(),
        q0 = new T.Quaternion();
      k.arm(V(1.05, 2.25, 1.2), V(0.3, -0.6, 0.9), 0);
      hoses(true);
      k.open(1);
      k.turn(1);
      rk.position.set(0, 0, 0);
      k.g.updateMatrixWorld(true);
      for (const n of keys) {
        const g = P[n];
        home[n] = g.position.clone();
        bb.makeEmpty();
        g.traverse(o => {
          if (!o.isMesh || !o.visible || (n === 'hyd' && P.rub.getObjectById(o.id))) return;
          o.geometry.computeBoundingBox();
          bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
        });
        inv.copy(g.matrixWorld).invert();
        mid[n] = bb.getCenter(V()).applyMatrix4(inv);
        if (n === 'rub') continue;
        const w = bb.max.x - bb.min.x,
          dz = (bb.min.z + bb.max.z) / 2;
        for (const s of w > 0.5 ? [-1, 1] : [0])
          hang.push([
            g,
            V(
              (bb.min.x + bb.max.x) / 2 + s * w * 0.42,
              n.startsWith('wing') ? 0 : bb.max.y - 0.02,
              dz,
            ).applyMatrix4(inv),
          ]);
      }
      const wire = new T.LineSegments(
        new T.BufferGeometry().setAttribute(
          'position',
          new T.BufferAttribute(new Float32Array(hang.length * 6), 3),
        ),
        new T.LineBasicMaterial({ color: 0xd9dade, transparent: true, opacity: 0.5 }),
      );
      wire.frustumCulled = false;
      gal.add(wire);
      // a pointer should land on a piece, not in the gap between two
      for (const [n, i] of Object.entries({
        vent: 0,
        tool: 0,
        rack: 2,
        jaws: 0,
        bot: 0,
        track: 0,
        hose: 3,
        arm: 1,
        frame: 1,
        hyd: 1,
        oxy: 0,
      })) {
        const c = P[n].children[i];
        bb.makeEmpty();
        c.traverse(o => {
          if (!o.isMesh) return;
          o.geometry.computeBoundingBox();
          bb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
        });
        mid[n] = bb.getCenter(V()).applyMatrix4(inv.copy(P[n].matrixWorld).invert());
      }
      const envN = K.env([
          [sd, 3, [0.5, 0.55, 0.7]],
          [V(0.7, 0.1, 0.7).normalize(), 14, [1.5, 1.3, 1]],
          [V(-0.9, -0.1, 0.3).normalize(), 10, [1, 0.95, 0.85]],
          [V(0, -1, 0), 1.5, [0.16, 0.13, 0.1]],
        ]),
        envS = K.env([
          [sd, 2.2, [0.8, 0.74, 0.68]],
          [sd, 160, [9, 8.6, 8]],
          [ed, 1.4, [0.3, 0.42, 0.6]],
          ...glints(V, 0.8),
        ]),
        envG = K.env([
          [V(0, 1, 0), 1.4, [0.5, 0.49, 0.46]],
          [V(-0.5, 0.6, 0.6).normalize(), 22, [3.4, 3.3, 3.1]],
          [V(0.7, 0.45, 0.5).normalize(), 22, [2.2, 2.2, 2.4]],
          [V(0, -1, 0), 1, [0.2, 0.2, 0.19]],
          [V(0, 0.1, -1).normalize(), 2, [0.2, 0.2, 0.2]],
          ...glints(V, 0.5),
        ]);
      const wp = V(),
        v = V(),
        pq = new T.Quaternion(),
        lab = (n, x, y, z) => [n, V(x, y, z)];
      return (t, view) => {
        const n = Math.min(9, Math.ceil(t - 0.02)),
          night = n < 2,
          space = n === 2 || n === 3,
          room = n > 3,
          u1 = n === 1 ? cl(t) : 0;
        pad.visible = night;
        gal.visible = room;
        K.sky.visible = !room;
        K.disc.visible = space;
        e.g.visible = space;
        s1.visible = night || (n === 2 && t < 1.5);
        stg.visible = !room && (n < 3 || t < 2.9);
        S.environment = room ? envG : space ? envS : envN;
        S.background = room ? new T.Color(0.1, 0.1, 0.095) : null;
        const rise = 52 * u1 * u1;
        rk.position.y = rise;
        rk.rotation.set(0, 0, 0);
        // fire and smoke
        fl.forEach((p, i) => {
          p.visible = n === 1 && u1 > 0.02;
          if (!p.visible) return;
          const w = 0.85 + 0.15 * Math.sin(t * 900 + i * 2.1),
            L = 14 + 20 * u1;
          p.position.set(0, rise - 45.4 - L * Math.pow(i / 15, 1.15), 0);
          p.scale.setScalar((3.6 + (2.6 * i) / 15) * w * Math.min(1, u1 * 12));
          p.material.opacity = 0.9 - 0.045 * i;
        });
        glow.intensity = n === 1 && u1 > 0.02 ? 9 : 0;
        glow.position.set(0, rise - 52, 0);
        smk.forEach(p => {
          p.visible = n === 1 && u1 > 0.03;
          if (!p.visible) return;
          const { a, r, h } = p.userData,
            g = sm(cl(u1 * 1.5)),
            R = 4 + 34 * r * g;
          p.position.set(
            R * Math.cos(a),
            G0 + 2 + h * (5 + 13 * g) * (1 - 0.75 * r * r),
            R * Math.sin(a) * 0.8,
          );
          p.scale.setScalar(5 + 9 * g * (0.5 + h * 0.7));
          const hot = Math.max(0.1, 1 - R / 24) * (1.3 - h * 0.9) * (1 - 0.5 * u1);
          p.material.color.setRGB(0.28 + 2.2 * hot, 0.27 + 1.05 * hot, 0.28 + 0.4 * hot);
          p.material.opacity = 0.8 * cl(u1 * 9) * (1 - 0.3 * u1);
        });
        // nose cone
        fair.forEach((g, i) => {
          const s = i ? 1 : -1,
            u = n === 2 ? cl((t - 1.35) / 0.65) : n > 2 ? 1 : 0,
            m = u * u * (1.6 - 0.6 * u);
          g.visible = !room && n < 3 && (n === 2 || n === 1 || i === 1);
          g.position
            .copy(across)
            .multiplyScalar(s * 9 * m)
            .add(V(0, -4 * m, 0));
          g.quaternion.setFromAxisAngle(tip, s * 0.9 * m);
        });
        if (n === 2) s1.position.y = -7.9 - 26 * Math.pow(cl((t - 1) / 0.5), 2);
        else s1.position.y = -7.9;
        stg.position.y = -1.16 - (n === 3 ? 7 * sm(cl((t - 2) / 0.9)) : 0);
        if (space) {
          e.g.position.copy(ed).multiplyScalar(900);
          e.g.scale.setScalar(620);
          e.dir.value.copy(sd);
          e.g.rotation.y = 1.1 + t * 0.05;
          e.c.rotation.y = t * 0.01;
          rk.rotation.z = 0.0;
        }
        const wg = n < 3 ? 0 : n === 3 ? sm(cl((t - 2.3) / 0.7)) : 1;
        k.open(wg);
        if (n < 4) k.arm(V(0.5, 1.72, 0.86), V(-1, 0, 0.1), 1);
        else k.arm(V(1.05, 2.25, 1.2), V(0.3, -0.6, 0.9), 0);
        hoses(n === 4 || (n > 4 && n < 9));
        k.g.rotation.y = room ? 0 : -Math.PI / 2;
        // apart. In the gallery the wings, dish and radiator turn to face the visitor
        const ex = !room ? 0 : n === 9 ? 1 - sm(cl((t - 8.05) / 0.8)) : sm(cl((t - 3.2) / 0.8)),
          apart = ex > 0.001;
        k.turn(ex);
        k.aim(space ? sd : V(-0.25, 0.55, 0.8).normalize(), space ? sm(cl((t - 2.7) / 0.3)) : room ? 1 : 0);
        k.hull[0].visible = !apart;
        for (const q of keys) {
          const g = P[q],
            o = OFF[q];
          g.parent.getWorldQuaternion(pq).invert();
          v.set(o[0], o[1], o[2]).multiplyScalar(ex).applyQuaternion(pq);
          g.position.copy(home[q]).add(v);
          if (o[3]) g.rotation.x = o[3] * ex;
          if (q in k.parts) continue;
          g.visible = q === 'rub' ? apart : apart;
        }
        lid.forEach(([g, s]) => (g.position.y = s * (s > 0 ? 0.34 : 0.12) * ex));
        P.rub.position.y = 0.1 * ex;
        K.light(
          night ? V(-0.55, 0.5, 0.75).normalize() : space ? sd : V(-0.32, 0.9, 0.38).normalize(),
          n === 0 ? 11 : n === 1 ? 46 : space ? (n === 2 ? 16 : 8) : 9,
          V(0, n === 1 ? -25 : n === 0 ? -2 : 0, 0),
        );
        K.sun.intensity = night ? 1.5 : room ? 1.9 : 2.2;
        if (room) {
          rk.position.y = 0;
          k.g.updateMatrixWorld(true);
          const a = wire.geometry.attributes.position;
          hang.forEach(([g, p], i) => {
            wp.copy(p).applyMatrix4(g.matrixWorld);
            a.setXYZ(i * 2, wp.x, wp.y, wp.z);
            a.setXYZ(i * 2 + 1, wp.x, TOP + 2.2, wp.z);
          });
          a.needsUpdate = true;
          wire.material.opacity = 0.5 * ex;
        }
        rk.updateMatrixWorld(true);
        let tags = [];
        if (view === 0) {
          if (n === 0)
            tags = [
              lab('Nose cone, half shown', 1.6, 3.6, -1.2),
              lab('Tanker, folded up', 0.3, 0.2, 0.85),
              lab('Folded solar wing', -0.95, 0.1, 0),
              lab('Folded robot arm', 0.6, 1.5, 0.9),
              lab('Upper stage', -1.5, -5.2, 1.1),
            ];
          else if (n === 1)
            tags = [
              lab('Nose cone and tanker', 0, rise + 2, 2.3),
              lab('Upper stage', 0, rise - 5, 1.9),
              lab('First stage', 0, rise - 24, 1.9),
              lab('Seven engines', 0, rise - 44.5, 2),
              lab('Service tower', 6.5, -14, -3.5),
            ];
          else if (n === 2)
            tags = [
              ...(t > 1.5
                ? [0, 1].map(i => [
                    'Nose cone, half ' + (i + 1),
                    fair[i].localToWorld(V((i ? 1 : -1) * 2 * across.x, 1, (i ? 1 : -1) * 2 * across.z)),
                  ])
                : [lab('Nose cone', -1.5, 2, 1.8)]),
              lab('Tanker, folded up', 0, 0.4, 0.9),
              lab('Upper stage', -1.4, -5, 1.3),
              ...(s1.visible ? [['First stage, falling away', V(0, s1.position.y - 3, 1.9)]] : []),
            ];
          else if (n === 3)
            tags = [
              ['Solar wing', k.g.localToWorld(V(0, 0, 2.6))],
              ['Solar wing ', k.g.localToWorld(V(0, 0, -2.6))],
              lab('Tanker body', 0, -0.1, 0.9),
              ['Docking jaws', P.jaws.localToWorld(mid.jaws.clone())],
              ...(stg.visible ? [['Upper stage', V(-0.9, stg.position.y - 1, 0.9)]] : []),
            ];
          else if (ex > 0.25)
            PARTS.forEach(([id, nm, , , , s], i) => {
              if (n === 4 || s === n || n === 9) {
                const q = AT[id] || id;
                tags.push([nm, P[q].localToWorld(mid[q].clone()), i + 1]);
              }
            });
        }
        return { tags, say: n === 1 ? '' : room && ex > 0.9 && n === 4 ? '26 parts' : '' };
      };
    },
    { call: 1, parts: PARTS },
  );
}
