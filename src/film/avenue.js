/* The film: one continuous 3D walk. u runs 0..1 and is driven by scroll position. */
import * as T from "three";
import { loadCharacter } from "./character.js";
import { makeLife } from "./life.js";
import { NAME_PATH } from "./name-path.js";

export const makeFilm = (canvas, opt) => {
  const C = (c) => new T.Color(c),
    V = (x, y, z) => new T.Vector3(x, y, z),
    cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    ss = (a, b, x) => {
      x = cl((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    },
    lerp = (a, b, t) => a + (b - a) * t;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.3, 900);
  S.fog = new T.Fog("#e6e3dc", 70, 760);
  const hemi = new T.HemisphereLight("#ffffff", "#9fb0c0", 1.8),
    sun = new T.DirectionalLight("#f9f1e6", 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -30,
    right: 30,
    top: 34,
    bottom: -22,
    near: 1,
    far: 140,
  });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  S.add(hemi, sun, sun.target);
  const m = (c, r = 0.85, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o });
  const M = {
    white: m("#f5f2ed"),
    pale: m("#dadad7"),
    mid: m("#869fb9"),
    blue: m("#4e6f91"),
    deep: m("#2c435a"),
    navy: m("#1b2a39"),
    orange: m("#ca8c4a", 0.7),
    glow: new T.MeshBasicMaterial({ color: "#d3a069" }),
    glass: m("#dedfdb", 0.25),
  };
  const mesh = (g, mt, x = 0, y = 0, z = 0, sh = 1) => {
    const o = new T.Mesh(g, mt);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = !!sh;
    return o;
  };
  const box = (w, h, d, mt, x, y, z) => mesh(new T.BoxGeometry(w, h, d), mt, x, y, z),
    cyl = (r, h, mt, x, y, z, n = 48, r2 = r) =>
      mesh(new T.CylinderGeometry(r2, r, h, n), mt, x, y, z);
  const grp = (...k) => {
    const g = new T.Group();
    if (k.length) g.add(...k);
    return g;
  };
  const ext = (sh, d, b = 0.05) =>
    new T.ExtrudeGeometry(sh, {
      depth: d,
      bevelEnabled: b > 0,
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 3,
      curveSegments: 14,
    });
  const rrect = (w, h, r) => {
    const s = new T.Shape(),
      x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const pipe = (pts, r, mt, n = 60, ten = 0.5) =>
    mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          pts.map((p) => V(...p)),
          false,
          "catmullrom",
          ten,
        ),
        n,
        r,
        10,
      ),
      mt,
    );
  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* sky */
  const sky = new T.Mesh(
    new T.SphereGeometry(700, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        a: { value: C("#fff") },
        b: { value: C("#fff") },
        c: { value: C("#fff") },
        n: { value: 0 },
      },
      vertexShader:
        "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform vec3 a,b,c;uniform float n;varying vec3 p;
  float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){float y=abs(p.y);vec3 k=mix(c,b,smoothstep(0.,.16,y));k=mix(k,a,smoothstep(.12,.6,y));
  vec3 g=floor(p*130.);float s=h(g);vec3 f=fract(p*130.)-.5;k+=step(.9925,s)*smoothstep(.32,.05,length(f))*n*smoothstep(.04,.25,y);
  gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`,
    }),
  );
  sky.frustumCulled = false;
  S.add(sky);
  const disc = new T.Mesh(
    new T.CircleGeometry(24, 48),
    new T.MeshBasicMaterial({ color: "#fff", fog: false }),
  );
  S.add(disc);
  const moon = new T.Mesh(
    new T.CircleGeometry(11, 48),
    new T.MeshBasicMaterial({ color: "#f5f2ed", fog: false, transparent: true }),
  );
  moon.position.set(-95, 175, -560);
  S.add(moon);

  /* everything that the water reflects is added twice: once upright, once flipped under the pool */
  const up = grp(),
    down = grp();
  down.scale.y = -1;
  S.add(up, down);
  const both = (o) => {
    up.add(o);
    const c = o.clone(true);
    c.traverse((k) => {
      k.castShadow = k.receiveShadow = false;
    });
    down.add(c);
    return c;
  };

  /* plaza and pool */
  const L = 330,
    PW = 5;
  const stone = m("#f2eee6", 0.95),
    curb = m("#ffffff", 0.8);
  for (const d of [-1, 1]) {
    const g = mesh(
      new T.PlaneGeometry(200, L + 200),
      stone,
      d * (PW + 100),
      0,
      -12 - (L + 200) / 2,
    );
    g.rotation.x = -Math.PI / 2;
    g.castShadow = false;
    S.add(g);
    S.add(box(0.7, 0.5, L, curb, d * (PW + 0.1), 0.1, -12 - L / 2));
  }
  {
    const g = mesh(new T.PlaneGeometry(400, 160), stone, 0, 0, 68);
    g.rotation.x = -Math.PI / 2;
    g.castShadow = false;
    const e = mesh(new T.PlaneGeometry(400, 200), stone, 0, 0, -12 - L - 100);
    e.rotation.x = -Math.PI / 2;
    S.add(
      g,
      e,
      box(PW * 2 + 0.9, 0.5, 0.7, curb, 0, 0.1, -12),
      box(PW * 2 + 0.9, 0.5, 0.7, curb, 0, 0.1, -12 - L),
    );
  }
  {
    const pts = [];
    for (let z = 60; z > -L; z -= 6)
      pts.push(-90, 0.02, z, -PW - 0.5, 0.02, z, PW + 0.5, 0.02, z, 90, 0.02, z);
    for (const x of [-26, -20, -14, 14, 20, 26]) pts.push(x, 0.02, 60, x, 0.02, -L);
    S.add(
      new T.LineSegments(
        new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(pts, 3)),
        new T.LineBasicMaterial({ color: "#b8c2cb", transparent: true, opacity: 0.6 }),
      ),
    );
  }
  const water = new T.Mesh(
    new T.PlaneGeometry(PW * 2, L),
    new T.MeshBasicMaterial({ color: "#3b5a7a", transparent: true, opacity: 0.5 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.12, -12 - L / 2);
  S.add(water);
  const rip = new T.InstancedMesh(
      new T.PlaneGeometry(1, 0.05),
      new T.MeshBasicMaterial({
        color: "#fff",
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
      220,
    ),
    ripD = [...Array(220)].map(() => [
      (rnd() - 0.5) * 8.4,
      -14 - rnd() * (L - 6),
      0.6 + rnd() * 1.8,
      rnd() * 6,
    ]);
  rip.frustumCulled = false;
  S.add(rip);

  /* trees */
  function merge(list) {
    const P = [],
      N = [],
      K = [];
    for (const [g0, col] of list) {
      const g = g0.index ? g0.toNonIndexed() : g0,
        p = g.attributes.position,
        n = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        P.push(p.getX(i), p.getY(i), p.getZ(i));
        N.push(n.getX(i), n.getY(i), n.getZ(i));
        const c = col(p.getY(i), n.getY(i));
        K.push(c.r, c.g, c.b);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(K, 3));
    return g;
  }
  const lo = C("#3a5775"),
    hi = C("#9bb2ca"),
    bark = C("#28394b");
  const blobs = [
    [0, 15.5, 0, 4.6],
    [-3, 12, 1.4, 4.1],
    [3.1, 12.4, -0.6, 4.2],
    [0.3, 11, 3, 3.8],
    [-0.5, 11.4, -3, 3.9],
    [1.4, 18.4, 0.5, 3],
  ].map(([x, y, z, r]) => {
    const g = new T.IcosahedronGeometry(r, small ? 3 : 4),
      p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getY(i),
        c = p.getZ(i),
        k = 1 + 0.055 * Math.sin(a * 2.3 + y) * Math.sin(b * 2.1 + x) * Math.sin(c * 2.4);
      n.setXYZ(i, a / r, b / r, c / r);
      p.setXYZ(i, a * k, b * k * 0.92, c * k);
    }
    g.translate(x, y, z);
    return [g, (h, ny) => lo.clone().lerp(hi, cl((h - 8) / 13) * 0.75 + cl(ny) * 0.25)];
  });
  const trunk = new T.CylinderGeometry(0.34, 0.55, 10, 8);
  trunk.translate(0, 5, 0);
  const treeG = merge([[trunk, () => bark], ...blobs]),
    treeM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  // one tree in four has turned tan
  const tan = [C("#a87840"), C("#ecd0a8")],
    tanG = merge([
      [trunk, () => bark],
      ...blobs.map(([g]) => [
        g,
        (h, ny) => tan[0].clone().lerp(tan[1], cl((h - 8) / 13) * 0.7 + cl(ny) * 0.3),
      ]),
    ]);
  {
    const inner = [],
      outer = [],
      q = new T.Object3D();
    for (let i = 0; i < 25; i++)
      for (const d of [-1, 1]) {
        inner.push([d * 17.5, -16 - i * 12.6]);
        outer.push([d * 31, -9 - i * 12.6]);
      }
    const put = (list, sh, geo) => {
      const I = new T.InstancedMesh(geo, treeM, list.length);
      list.forEach(([x, z], i) => {
        q.position.set(x + (rnd() - 0.5), 0, z + (rnd() - 0.5) * 1.6);
        q.rotation.y = rnd() * 6;
        q.scale.setScalar(0.86 + rnd() * 0.26);
        q.updateMatrix();
        I.setMatrixAt(i, q.matrix);
      });
      I.castShadow = sh;
      I.receiveShadow = true;
      I.frustumCulled = false;
      return I;
    };
    const turned = (_, i) => [1, 6, 11, 12].includes(i % 16),
      not = (f) => (x, i) => !f(x, i);
    both(put(inner.filter(not(turned)), true, treeG));
    both(put(inner.filter(turned), true, tanG));
    up.add(put(outer.filter(not(turned)), false, treeG), put(outer.filter(turned), false, tanG));
  }

  /* lamps */
  const gc = document.createElement("canvas");
  gc.width = gc.height = 128;
  {
    const g = gc.getContext("2d"),
      r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(247,237,222,1)");
    r.addColorStop(0.12, "rgba(222,184,143,.8)");
    r.addColorStop(0.4, "rgba(207,149,88,.22)");
    r.addColorStop(1, "rgba(202,140,73,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }
  const glowT = new T.CanvasTexture(gc);
  glowT.colorSpace = T.SRGBColorSpace;
  {
    const N = 40,
      P = new T.InstancedMesh(new T.CylinderGeometry(0.07, 0.12, 6.4, 8), m("#243546"), N),
      B = new T.InstancedMesh(new T.SphereGeometry(0.34, 16, 12), M.glow, N),
      q = new T.Object3D(),
      pos = [];
    for (let i = 0; i < N; i++) {
      const x = (i % 2 ? 1 : -1) * 12.4,
        z = -20 - (i >> 1) * 15.6;
      q.position.set(x, 3.2, z);
      q.updateMatrix();
      P.setMatrixAt(i, q.matrix);
      q.position.y = 6.6;
      q.updateMatrix();
      B.setMatrixAt(i, q.matrix);
      pos.push(x, 6.6, z);
    }
    P.castShadow = true;
    P.frustumCulled = B.frustumCulled = false;
    const pg = new T.BufferGeometry();
    pg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    const pm = new T.PointsMaterial({
        map: glowT,
        size: 9,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        fog: false,
      }),
      pts = new T.Points(pg, pm);
    pts.frustumCulled = false;
    both(P);
    both(B);
    both(pts);
    S.userData.lamp = pm;
  }
  const lampL = new T.PointLight("#d8a977", 0, 60, 1.2);
  S.add(lampL);

  /* Dallas skyline */
  const winM = [];
  function tower(x, z, w, h, d, col, top) {
    const c = document.createElement("canvas"),
      nx = Math.round(w / 2.2),
      ny = Math.round(h / 3);
    c.width = nx * 8;
    c.height = ny * 8;
    const g = c.getContext("2d"),
      e = document.createElement("canvas");
    e.width = c.width;
    e.height = c.height;
    const k = e.getContext("2d");
    g.fillStyle = col;
    g.fillRect(0, 0, c.width, c.height);
    k.fillStyle = "#000";
    k.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        g.fillStyle = "rgba(45,72,100,.42)";
        g.fillRect(i * 8 + 2, j * 8 + 2, 4, 4);
        const q = rnd();
        if (q < 0.55) {
          k.fillStyle = q < 0.36 ? "#dbb082" : "#ede9e1";
          k.fillRect(i * 8 + 2, j * 8 + 2, 4, 4);
        }
      }
    const a = new T.CanvasTexture(c),
      b = new T.CanvasTexture(e);
    for (const t of [a, b]) {
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
    }
    const mt = new T.MeshStandardMaterial({
      map: a,
      emissiveMap: b,
      emissive: "#fff",
      emissiveIntensity: 0,
      roughness: 0.8,
    });
    winM.push(mt);
    const o = grp(new T.Mesh(new T.BoxGeometry(w, h, d), mt));
    o.children[0].position.y = h / 2;
    if (top) {
      const t = new T.Mesh(new T.ConeGeometry(w * 0.707, top, 4), M.mid);
      t.rotation.y = Math.PI / 4;
      t.position.y = h + top / 2;
      o.add(t);
    }
    o.position.set(x, 0, z);
    both(o);
  }
  tower(-9, -470, 26, 128, 24, "#bcc8d3");
  tower(21, -455, 23, 78, 22, "#ebe8e0");
  tower(47, -480, 25, 100, 24, "#d0d4d5");
  tower(-38, -462, 22, 74, 22, "#e5e3dc", 26);
  tower(76, -470, 28, 62, 24, "#bcc8d3");
  tower(-92, -478, 26, 88, 24, "#dadad7");
  tower(-120, -466, 28, 54, 24, "#bcc8d3");
  tower(108, -480, 26, 84, 24, "#e5e3dc");
  tower(140, -470, 26, 50, 24, "#d0d4d5");
  let ballGlow;
  {
    const o = grp(),
      leg = (x, z) => {
        const c = new T.Mesh(new T.CylinderGeometry(1.5, 1.8, 84, 12), M.white);
        c.position.set(x, 42, z);
        o.add(c);
      };
    leg(-3, 0);
    leg(3, 0);
    leg(0, 3);
    const b = new T.Mesh(new T.SphereGeometry(10.5, 32, 24), M.blue);
    b.position.y = 90;
    o.add(b);
    const P = [];
    for (let i = 0; i < 260; i++) {
      const y = 1 - (2 * (i + 0.5)) / 260,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996;
      P.push(Math.cos(a) * r * 11, 90 + y * 11, Math.sin(a) * r * 11);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    ballGlow = new T.PointsMaterial({ color: "#fff", size: 1.5, fog: false });
    o.add(new T.Points(g, ballGlow));
    o.position.set(-65, 0, -455);
    both(o);
  }

  /* her name, in the site's own lettering */
  const name = grp();
  {
    const sp = new T.ShapePath();
    let x = 0,
      y = 0,
      sx = 0,
      sy = 0;
    for (const [, c, a] of NAME_PATH.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
      const n = a.trim().split(/\s+/).map(Number);
      if (c === "M") {
        sp.moveTo(n[0], n[1]);
      } else if (c === "L") sp.lineTo(n[0], n[1]);
      else if (c === "Q") sp.quadraticCurveTo(...n);
      else if (c === "C") sp.bezierCurveTo(...n);
    }
    const isCCW = sp.subPaths.length && T.ShapeUtils.isClockWise(sp.subPaths[0].getPoints());
    const g = new T.ExtrudeGeometry(sp.toShapes(!isCCW), {
      depth: 16,
      bevelEnabled: true,
      bevelSize: 0.7,
      bevelThickness: 1.2,
      bevelSegments: 3,
      curveSegments: 8,
    });
    g.translate(-188, 0, -8);
    name.add(mesh(g, M.orange));
    S.add(name);
  }
  const ledge = box(23.4, 1.62, 2.6, M.white, 0, 0.81, 0);
  S.add(ledge);

  /* seven projects, each a small set on its own island in the pool */
  const Z = (i) => -44 - i * 26,
    sets = [],
    tick = [];
  function island(i, build) {
    const g = grp(cyl(4.3, 0.7, M.white, 0, 0.2, 0, 64), cyl(4.36, 0.16, M.orange, 0, 0.02, 0, 64)),
      s = grp(),
      upd = build(s);
    s.position.y = 0.56;
    g.add(s);
    g.position.z = Z(i);
    const c = both(g),
      cs = c.children[2];
    c.userData.i = i;
    sets.push(g);
    tick.push((k, t) => {
      s.rotation.y = Math.sin(t * 0.35 + i) * 0.22;
      if (upd) upd(k, t, s);
      cs.rotation.copy(s.rotation);
      if (upd) upd(k, t, cs);
    });
  }
  const tilt = (g, a = -0.95, y = 2.6) => {
    g.rotation.x = a;
    g.position.y = y;
    return g;
  };
  island(0, (s) => {
    // Guidepoint: indoor route
    const b = grp(box(7, 5, 0.3, M.white, 0, 0, 0));
    const w = (x, y, l, v) => b.add(box(v ? 0.16 : l, v ? l : 0.16, 0.8, M.blue, x, y, 0.5));
    w(0, 2.45, 7);
    w(0, -2.45, 7);
    w(-3.45, 0, 5, 1);
    w(3.45, 0, 5, 1);
    w(-1.3, 1.5, 1.9, 1);
    w(-1.3, -1.5, 1.9, 1);
    w(1.2, 0.95, 3, 1);
    w(2.6, -0.5, 1.8);
    const pts = [
        [-2.5, -1.7, 0.4],
        [-2.5, 0, 0.4],
        [-0.6, 0.1, 0.4],
        [0.1, 0, 0.4],
        [0.7, -1.3, 0.4],
        [2.4, -1.5, 0.4],
      ],
      r = pipe(pts, 0.1, M.orange, 90, 0.2);
    r.name = "r";
    const n = mesh(new T.SphereGeometry(0.34, 24, 18), M.orange);
    n.name = "n";
    b.add(r, n, cyl(0.42, 0.12, M.deep, 2.4, -1.5, 0.3));
    b.children[b.children.length - 1].rotation.x = Math.PI / 2;
    s.add(tilt(b, -0.7, 2.4));
    const cv = r.geometry.parameters.path,
      count = r.geometry.index.count;
    return (k, t, o) => {
      const q = cl(k * 1.15),
        R = o.getObjectByName("r"),
        N = o.getObjectByName("n");
      R.geometry.setDrawRange(0, Math.floor((count * q) / 60) * 60);
      cv.getPoint(q, N.position);
      N.position.z += 0.15;
    };
  });
  island(1, (s) => {
    // Elevatr: documents matched to the closest node
    for (let i = 0; i < 3; i++) {
      const d = grp(box(2.5, 3.4, 0.12, M.white, 0, 0, 0));
      for (let j = 0; j < 6; j++)
        d.add(
          box(
            j ? 1.7 - (j % 3) * 0.3 : 1,
            0.15,
            0.06,
            !i && j === 3 ? M.orange : M.mid,
            -0.05 - (j % 3) * 0.15 * (j ? 1 : 0),
            1.2 - j * 0.45,
            0.09,
          ),
        );
      d.position.set(-2.2 - i * 0.28, 2.3 + i * 0.22, 0.5 - i * 0.45);
      d.rotation.y = 0.3;
      s.add(d);
    }
    [
      [1, 3.9, 0],
      [2.6, 3, -0.4],
      [1.5, 1.2, 0.5],
      [3.2, 1.5, -0.6],
      [2, 4.9, -0.8],
      [0.5, 2.4, -1],
    ].forEach((p, i) => {
      const hit = i === 1,
        b = mesh(
          new T.SphereGeometry(hit ? 0.5 : 0.32, 28, 20),
          hit ? M.orange : i % 2 ? M.mid : M.blue,
          ...p,
        );
      s.add(b);
      const l = pipe(
        [[-1.1, 2.3, 0.5], [(p[0] - 1) / 2, (p[1] + 2.3) / 2 + 0.5, 0.4], p],
        hit ? 0.07 : 0.025,
        hit ? M.orange : M.pale,
        30,
      );
      s.add(l);
    });
  });
  island(2, (s) => {
    // Build Your Ride: car on a turntable
    const sh = new T.Shape();
    sh.moveTo(-3, 0.35);
    sh.lineTo(-3, 1.05);
    sh.quadraticCurveTo(-2.9, 1.45, -1.9, 1.5);
    sh.quadraticCurveTo(-1.2, 2.45, 0.1, 2.45);
    sh.quadraticCurveTo(1.3, 2.45, 2, 1.5);
    sh.quadraticCurveTo(3, 1.4, 3.05, 1);
    sh.lineTo(3.05, 0.35);
    sh.closePath();
    const g = ext(sh, 2.1, 0.2);
    g.translate(0, 0.1, -1.05);
    const car = grp(mesh(g, M.orange));
    for (const z of [1.27, -1.31]) {
      const a = new T.Shape();
      a.moveTo(-1.5, 1.6);
      a.quadraticCurveTo(-1, 2.3, -0.05, 2.34);
      a.lineTo(-0.05, 1.6);
      a.closePath();
      const b = new T.Shape();
      b.moveTo(0.15, 1.6);
      b.lineTo(0.15, 2.34);
      b.quadraticCurveTo(1.1, 2.28, 1.6, 1.6);
      b.closePath();
      car.add(
        mesh(ext(a, 0.02, 0.02), M.navy, 0, 0.08, z),
        mesh(ext(b, 0.02, 0.02), M.navy, 0, 0.08, z),
      );
    }
    for (const x of [-1.8, 1.85])
      for (const z of [-1.2, 1.2]) {
        const w = cyl(0.62, 0.42, M.navy, x, 0.55, z, 32),
          h = cyl(0.3, 0.46, M.white, x, 0.55, z, 24);
        w.rotation.x = h.rotation.x = Math.PI / 2;
        car.add(w, h);
      }
    for (const z of [-0.8, 0.8])
      car.add(mesh(new T.SphereGeometry(0.2, 16, 12), M.white, -3.12, 1.05, z));
    car.name = "car";
    s.add(cyl(3.7, 0.2, M.mid, 0, 0.1, 0, 64), car);
    car.position.y = 0.2;
    return (k, t, o) => {
      o.getObjectByName("car").rotation.y = t * 0.5;
    };
  });
  island(3, (s) => {
    // Scene Detection: a photo passing through CNN layers
    const tri = (a, b, h, mt, z) => {
      const q = new T.Shape();
      q.moveTo(a, -1.5);
      q.lineTo((a + b) / 2, h);
      q.lineTo(b, -1.5);
      q.closePath();
      return mesh(ext(q, 0.06, 0), mt, 0, 0, z);
    };
    const ph = grp(
      box(4, 3.2, 0.16, M.glass, 0, 0, 0),
      tri(-1.95, 1, 1, M.blue, 0.1),
      tri(-0.3, 1.95, 0.4, M.deep, 0.18),
      mesh(new T.SphereGeometry(0.32, 20, 16), M.orange, 1.1, 0.95, 0.12),
    );
    ph.position.set(-2.1, 2.5, 0.8);
    ph.rotation.y = 0.55;
    s.add(ph);
    [
      [2.6, 0.3, M.pale],
      [2.1, 1.1, M.mid],
      [1.6, 1.85, M.blue],
      [1.1, 2.55, M.deep],
    ].forEach(([w, x, mt], i) => {
      for (let j = 0; j < 3; j++) {
        const b = box(0.1, w, w, mt, x + j * 0.17, 2.5, 0.2 - i * 0.35);
        b.rotation.y = -0.35;
        s.add(b);
      }
    });
    s.add(mesh(new T.SphereGeometry(0.42, 24, 18), M.orange, 3.7, 2.5, -1.3));
  });
  island(4, (s) => {
    // AutoSave: where drivers earn more
    const b = grp(box(7, 5, 0.3, M.white, 0, 0, 0));
    for (const x of [-2, 0.4, 2.5]) b.add(box(0.3, 5, 0.05, M.pale, x, 0, 0.17));
    for (const y of [-1.2, 0.9]) b.add(box(7, 0.3, 0.05, M.pale, 0, y, 0.17));
    for (let i = 0; i < 16; i++) {
      const x = [-2.9, -0.8, 1.45, 3.05][i % 4],
        y = [-1.9, -0.15, 1.75][i % 3],
        h = 0.25 + rnd() * 0.8;
      b.add(box(0.75, 0.7, h, i % 5 ? M.mid : M.blue, x, y, 0.15 + h / 2));
    }
    const hot = new T.MeshBasicMaterial({
      color: "#ca8c4a",
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    for (const [x, y, r] of [
      [-0.8, -0.15, 1.5],
      [2.2, 1.3, 0.9],
    ]) {
      const c = new T.Mesh(new T.CylinderGeometry(r, r, 0.1, 48), hot);
      c.rotation.x = Math.PI / 2;
      c.position.set(x, y, 1.1);
      b.add(c);
    }
    s.add(tilt(b, -0.75, 2.3));
    const pin = grp(
      mesh(new T.SphereGeometry(0.7, 28, 22), M.orange, 0, 1.6, 0),
      cyl(0.02, 1.4, M.orange, 0, 0.7, 0, 28, 0.56),
      mesh(new T.SphereGeometry(0.3, 20, 16), M.white, 0, 1.65, 0.5),
    );
    pin.name = "p";
    pin.position.set(-0.8, 2.9, 0.9);
    s.add(pin);
    return (k, t, o) => {
      o.getObjectByName("p").position.y = 2.9 + Math.abs(Math.sin(t * 2)) * 0.5;
    };
  });
  island(5, (s) => {
    // Rainbow Roundup: events calendar
    const b = grp(
      mesh(ext(rrect(6, 5, 0.3), 0.3), M.white, 0, 0, -0.2),
      mesh(ext(rrect(6, 1, 0.25), 0.12), M.blue, 0, 2.05, 0.2),
    );
    for (const x of [-1.8, 1.8]) b.add(cyl(0.12, 0.9, M.navy, x, 2.7, 0.1, 16));
    for (let i = 0; i < 15; i++) {
      const on = [2, 6, 13].includes(i),
        c = mesh(
          ext(rrect(0.8, 0.8, 0.14), on ? 0.3 : 0.08, 0.03),
          on ? M.orange : i % 4 ? M.pale : M.mid,
          -2.1 + (i % 5) * 1.05,
          0.85 - Math.floor(i / 5) * 1.15,
          0.16,
        );
      c.name = "c" + i;
      b.add(c);
    }
    b.position.y = 3.2;
    b.rotation.x = -0.14;
    s.add(b);
    return (k, t, o) => {
      for (const i of [2, 6, 13])
        o.getObjectByName("c" + i).position.z = 0.16 + 0.25 * Math.max(0, Math.sin(t * 2.2 + i));
    };
  });
  island(6, (s) => {
    // Forensic Sight: detection over a print
    const pr = grp();
    for (let i = 0; i < 6; i++) {
      const r = 0.3 + i * 0.36,
        a = mesh(new T.TorusGeometry(r, 0.09, 10, 40, Math.PI), i % 2 ? M.mid : M.blue);
      a.scale.y = 1.25;
      const L2 = pipe(
          [
            [-r, 0, 0],
            [-r * 0.97, -0.7, 0],
            [-r * 0.82, -1.5 + i * 0.08, 0],
          ],
          0.09,
          a.material,
          16,
        ),
        R2 = pipe(
          [
            [r, 0, 0],
            [r * 0.97, -0.7, 0],
            [r * 0.82, -1.5 + i * 0.08, 0],
          ],
          0.09,
          a.material,
          16,
        );
      pr.add(a, L2, R2);
    }
    pr.position.set(-0.4, 2.6, 0);
    s.add(pr);
    const fr = grp();
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        fr.add(
          box(0.8, 0.13, 0.13, M.orange, x * 2.2, y * 2.4, 0),
          box(0.13, 0.8, 0.13, M.orange, x * 2.54, y * 2.06, 0),
        );
    fr.position.set(-0.4, 2.9, 0.4);
    fr.name = "f";
    s.add(fr);
    const tent = cyl(0.75, 1.3, M.orange, 2.9, 0.65, 1.4, 4, 0.18);
    s.add(tent);
    return (k, t, o) => {
      o.getObjectByName("f").scale.setScalar(1 + 0.04 * Math.sin(t * 3));
    };
  });

  const last = cyl(3, 0.5, M.white, 0, -0.27, 0, 64),
    lastRing = cyl(3.05, 0.14, M.orange, 0, -0.1, 0, 64);
  S.add(last, lastRing);

  /* timeline: [u, camera xyz, look xyz] */
  const E0 = 0.15,
    E1 = 0.74,
    uz = (i) => E0 + ((i + 0.5) * (E1 - E0)) / 7;
  let NS = 0.059,
    K,
    tall = false,
    W = 1,
    H = 1;
  function direct() {
    K = tall
      ? [
          [0, 0, 3.8, 23, 0, 3.6, 0],
          [0.035, 0, 3.8, 19, 0, 3.6, 0],
          [0.07, 1.5, 6.4, 15, 1, 4.2, -4],
          [0.115, 4.6, 8.5, -2, 4.4, 4, -26],
        ]
      : [
          [0, 0, 3.6, 29, 0, 4.1, 0],
          [0.035, 0.4, 3.2, 25, 0.3, 3.9, 0],
          [0.07, 4, 5, 24, 3, 3.6, -6],
          [0.115, 4, 13, 6, 2, 4, -30],
        ];
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 1 : -1,
        d = tall ? 23 : 15.5;
      K.push(
        [uz(i) - 0.022, s * (tall ? -4 : -5.4), 6.6, Z(i) + d + 2, 0.4, 3.1, Z(i)],
        [uz(i) + 0.024, s * 2.6, 4.4, Z(i) + d - 1.2, 0.4, 3.3, Z(i)],
      );
    }
    const z = Z(6);
    K.push(
      [0.775, 0, 12, z + 2, 0, 12, z - 60],
      [0.83, 0, 34, z - 18, 0, 30, z - 120],
      [0.875, 2, 36, z - 34, 0, 34, z - 140],
      [0.925, 3, 12, z - 44, 1, 8, z - 90],
      [0.95, 0.4, 4.7, z - (tall ? 42 : 45), 0.1, tall ? 2.6 : 2.1, z - 60],
      [1, 0, 4.2, z - (tall ? 45.5 : 48.5), 0, tall ? 2.5 : 1.75, z - 60],
    );
  }
  const cat = (a, b, c, d, t) =>
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t * t * t);
  function shot(u) {
    let i = 0;
    while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const a = K[Math.max(0, i - 1)],
      b = K[i],
      c = K[i + 1],
      d = K[Math.min(K.length - 1, i + 2)],
      t = cl((u - b[0]) / (c[0] - b[0]));
    return [1, 2, 3, 4, 5, 6].map((j) => {
      const h = c[0] - b[0],
        m1 = i ? ((c[j] - a[j]) / (c[0] - a[0])) * h : 0,
        m2 = i < K.length - 2 ? ((d[j] - b[j]) / (d[0] - b[0])) * h : 0,
        t2 = t * t,
        t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * b[j] +
        (t3 - 2 * t2 + t) * m1 +
        (-2 * t3 + 3 * t2) * c[j] +
        (t3 - t2) * m2
      );
    });
  }
  const END = Z(6) - 60,
    alive = makeLife({ S, both, glowT, small, Z, END, L });
  last.position.z = lastRing.position.z = END;
  /* the same person again, sitting on top of the name on the last island */
  const who = grp();
  let life = null;
  who.position.set(0, -0.02, END - 1.35);
  who.visible = false;
  S.add(who);
  loadCharacter(4)
    .then((c) => {
      c.group.position.y = 0.952;
      c.group.children.forEach((o) => (o.castShadow = o.receiveShadow = true));
      who.add(c.group);
      life = c.life;
    })
    .catch((e) => console.warn("Character did not load", e));
  const pal = {
    a: ["#537ba3", "#344b63", "#0c131b"],
    b: ["#a5bcd4", "#7c8ea0", "#1a2939"],
    c: ["#f0ece4", "#ddb488", "#334c66"],
    fog: ["#e6e3dc", "#b7b3c4", "#1f2f40"],
    h: ["#ffffff", "#e5e3dc", "#839eb9"],
    s: ["#f9f1e6", "#f2e3cd", "#c5cfd7"],
  };
  const P3 = {};
  for (const k in pal) P3[k] = pal[k].map(C);
  const mix3 = (o, k, n) =>
    n < 0.5 ? o.copy(P3[k][0]).lerp(P3[k][1], n * 2) : o.copy(P3[k][1]).lerp(P3[k][2], n * 2 - 1);
  const look = V(0, 0, 0),
    q = new T.Object3D();
  let gx = 0,
    gy = 0,
    dpr = 1,
    slow = 0;
  function size() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    tall = W / H < 0.85;
    dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5) * (slow ? 0.7 : 1);
    R.setPixelRatio(dpr);
    R.setSize(W, H, false);
    cam.aspect = W / H;
    cam.fov = tall ? 46 : W / H < 1.35 ? 42 : 34;
    cam.updateProjectionMatrix();
    direct();
    NS = tall ? 0.0205 : 0.059;
    name.scale.setScalar(NS);
    name.position.set(0, 1.62, -1);
    last.position.x = lastRing.position.x = 0;
    ledge.scale.x = tall ? 0.42 : 1;
    ledge.position.set(0, 0.81, -2.35);
  }
  return {
    size,
    uz,
    R,
    cam,
    slower() {
      if (!slow) {
        slow = 1;
        size();
      }
    },
    hit(x, y) {
      const r = new T.Raycaster();
      r.setFromCamera(new T.Vector2(x, y), cam);
      let o = r.intersectObjects(sets, true)[0]?.object;
      while (o) {
        const i = sets.indexOf(o);
        if (i >= 0) return i;
        o = o.parent;
      }
      return null;
    },
    draw(u, t, mx, my, still, yaw = 0, beat = 0) {
      if (!W || !H) return;
      const dawn = ss(0.9, 0.985, u),
        n = ss(0.3, 0.7, u) - 0.72 * dawn,
        night = ss(0.5, 0.72, u) * (1 - dawn);
      gx += (mx - gx) * (still ? 1 : 0.06);
      gy += (my - gy) * (still ? 1 : 0.06);
      const c = shot(u),
        d = still ? 0 : 1;
      cam.position.set(
        c[0] + gx * 1.1 + Math.sin(t * 0.5) * 0.07 * d,
        Math.max(1, c[1] - gy * 0.5 + Math.sin(t * 0.7) * 0.05 * d),
        c[2],
      );
      look.set(c[3], c[4], c[5]);
      cam.lookAt(look);
      if (yaw) cam.rotateOnWorldAxis(cam.up, yaw);
      // lean into the turns
      cam.rotateZ(cl((shot(u + 0.004)[0] - shot(u - 0.004)[0]) * -0.035, -0.05, 0.05) * d);
      const side = tall ? 0 : ss(0.11, 0.16, u) * 0.15 * (1 - ss(0.88, 0.95, u)),
        low = tall ? 0.1 + 0.07 * ss(0.1, 0.15, u) - 0.07 * ss(0.9, 0.96, u) : 0;
      cam.setViewOffset(W, H, -side * W, low * H, W, H);
      // light: day, sunset, night
      const U = sky.material.uniforms;
      mix3(U.a.value, "a", n);
      mix3(U.b.value, "b", n);
      mix3(U.c.value, "c", n);
      U.n.value = night;
      mix3(S.fog.color, "fog", n);
      S.fog.near = lerp(70, 40, n);
      sky.position.copy(cam.position);
      disc.position.set(
        cam.position.x + 90,
        lerp(190, -30, ss(0.1, 0.62, u)) + 96 * dawn,
        cam.position.z - 560,
      );
      disc.lookAt(cam.position);
      disc.material.color.set("#fbf6ee").lerp(C("#d39e66"), cl(n * 2.2));
      moon.position.z = cam.position.z - 560;
      moon.lookAt(cam.position);
      moon.material.opacity = night;
      mix3(hemi.color, "h", n);
      hemi.intensity = lerp(1.9, 1.15, n);
      mix3(sun.color, "s", n);
      sun.intensity = lerp(2.3, 1.0, n);
      const hz = c[5],
        fz = lerp(c[2] - 12, c[5], 0.5);
      sun.position.set(lerp(-22, 26, n), lerp(44, 26, Math.sin(n * Math.PI)), fz + 30);
      sun.target.position.set(0, 0, fz);
      S.userData.lamp.opacity = ss(0.4, 0.6, u) * (1 - dawn);
      M.glow.color.set("#eeeae1").lerp(C("#ddb58b"), ss(0.38, 0.5, u));
      for (const w of winM) w.emissiveIntensity = ss(0.45, 0.75, u) * 1.25 * (1 - dawn);
      ballGlow.color.set("#ffffff").lerp(C("#ddb58b"), night);
      lampL.position.set(8, 7, hz + 5);
      lampL.intensity = ss(0.42, 0.6, u) * 28;
      water.material.color.set("#3b5a7a").lerp(C("#121f2c"), n);
      water.material.opacity = lerp(0.5, 0.42, n);
      rip.material.color.set("#ffffff").lerp(C("#e1be98"), n);
      for (let i = 0; i < 220; i++) {
        const r = ripD[i];
        q.position.set(r[0] + Math.sin(t * 0.6 + r[3]) * 0.25 * d, -0.1, r[1]);
        q.rotation.set(-Math.PI / 2, 0, 0);
        q.scale.set(r[2] * (0.7 + 0.3 * Math.sin(t + r[3])), 1, 1);
        q.updateMatrix();
        rip.setMatrixAt(i, q.matrix);
      }
      rip.instanceMatrix.needsUpdate = true;
      {
        const e = u > 0.8;
        name.position.set(e ? last.position.x : 0, e ? 0.35 : 1.62, e ? END : -1);
        name.scale.setScalar((e ? (tall ? 0.0125 : 0.0165) : NS) * (e ? 1 : 1 + beat * 0.012));
        ledge.visible = !e;
        who.visible = e && !!life;
        who.scale.setScalar(tall ? 1.1 : 1.2);
        who.position.set(tall ? -0.42 : -0.5, tall ? 0.85 : 1.12, END - 0.08);
        if (life) {
          life.turn.value = gx * 0.3 + Math.sin(t * 0.45) * 0.06 * d;
          life.nod.value = gy * 0.12;
          life.breath.value = Math.sin(t * 1.7) * d;
        }
      }
      // projects rise as she reaches them
      sets.forEach((g, i) => {
        const k = ss(uz(i) - 0.07, uz(i) - 0.025, u),
          e = (k < 1 ? k * (1 + 0.18 * Math.sin(k * Math.PI)) : 1) * (1 + beat * 0.022);
        g.children[2].scale.setScalar(Math.max(0.001, e));
        down.children
          .find((o) => o.userData.i === i)
          ?.children[2].scale.setScalar(Math.max(0.001, e));
        g.children[2].rotation.y = 0;
        if (Math.abs(u - uz(i)) < 0.13) tick[i](cl((u - uz(i) + 0.045) / 0.07), still ? 2 : t);
      });
      alive.update({
        u,
        t: still ? 2 : t,
        night,
        dawn,
        cam,
        move: d,
        size: (H * dpr) / (2 * Math.tan((cam.fov * Math.PI) / 360)),
        beat,
      });
      R.render(S, cam);
    },
  };
};
