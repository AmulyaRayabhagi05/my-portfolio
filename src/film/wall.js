/* Opening: a spinning ring of screens, a flight through it, then a curved wall of work. w runs 0..1. */
import * as T from "three";
import { loadCharacter } from "./character.js";

export const makeIntro = (R, items) => {
  const C = (c) => new T.Color(c),
    cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    ss = (a, b, x) => {
      x = cl((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    },
    lerp = (a, b, t) => a + (b - a) * t;
  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(40, 1, 0.1, 500);
  S.background = C("#0e161f");
  S.fog = new T.Fog("#0e161f", 60, 190);
  const Q = -115; // centre of the arena
  S.add(new T.HemisphereLight("#8caac9", "#16222e", 1.1));
  const back = new T.PointLight("#d29c62", 900, 70, 1.6),
    front = new T.PointLight("#aec2d6", 260, 60, 1.6);
  back.position.set(0, 9, Q - 12);
  front.position.set(-9, 13, Q + 14);
  S.add(back, front);

  /* screens: one picture per item, shared by the ring and the wall */
  const fit = (g, s, x, y, w, lh, max) => {
    const o = [];
    let l = "";
    for (const k of s.split(" ")) {
      if (g.measureText(l + k).width > w && l) {
        o.push(l.trim());
        l = "";
      }
      l += k + " ";
    }
    o.push(l.trim());
    o.slice(0, max).forEach((t, i) => g.fillText(t, x, y + i * lh));
    return Math.min(max, o.length);
  };
  const skins = [
    ["#f5f2ed", "#1b2a39", "#ca8c4a"],
    ["#4e6f91", "#ffffff", "#e1be98"],
    ["#1b2a39", "#ffffff", "#ca8c4a"],
    ["#3a5775", "#ffffff", "#ca8c4a"],
    ["#dadad7", "#1b2a39", "#3a5775"],
  ];
  const tex = items.map((it, i) => {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 456;
    const g = c.getContext("2d"),
      t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const [bg, fg, ac] = skins[i % 5];
    const paint = (img) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, 768, 456);
      if (img) {
        const h = (img.width * 456) / 768;
        g.drawImage(img, 0, (img.height - h) * 0.6, img.width, h, 0, 0, 768, 456);
        if (it.bare) {
          t.needsUpdate = true;
          return;
        }
        const s = g.createLinearGradient(0, 0, 430, 0);
        s.addColorStop(0, "rgba(18,29,41,.92)");
        s.addColorStop(0.6, "rgba(18,29,41,.6)");
        s.addColorStop(1, "rgba(18,29,41,0)");
        g.fillStyle = s;
        g.fillRect(0, 0, 768, 456);
        g.fillStyle = "#fff";
        g.font = "600 52px Fraunces,Georgia,serif";
        const n = fit(g, it.title, 34, 200, 300, 56, 3);
        g.font = "500 22px Inter,sans-serif";
        fit(g, it.sub, 36, 200 + n * 56 - 8, 250, 29, 3);
      } else {
        g.fillStyle = ac;
        g.beginPath();
        if (i % 3 === 0) g.arc(690, 400, 150, 0, 7);
        else if (i % 3 === 1) {
          for (let k = 0; k < 9; k++) g.rect(500 + k * 32, 456 - 40 - ((k * 37) % 5) * 34, 20, 260);
        } else g.arc(768, 0, 170, 0, 7);
        g.fill();
        g.fillStyle = fg;
        g.font = "600 56px Fraunces,Georgia,serif";
        const n = fit(g, it.title, 40, 96, i % 3 === 2 ? 560 : 660, 60, 4);
        g.font = "500 24px Inter,sans-serif";
        fit(g, it.sub, 42, 96 + n * 60, 420, 31, 3);
      }
      t.needsUpdate = true;
    };
    paint();
    if (it.img) {
      const im = new Image();
      im.onload = () => {
        it.im = im;
        paint(im);
      };
      im.src = it.img;
    }
    t.userData = { paint: () => paint(it.im) };
    return t;
  });
  document.fonts?.ready.then(() => tex.forEach((t) => t.userData.paint()));
  const mats = tex.map((t) => new T.MeshBasicMaterial({ map: t, side: T.FrontSide })),
    rimM = new T.MeshBasicMaterial({ color: "#213448", side: T.FrontSide });
  function sheet(f, m, nx = 14) {
    const P = [],
      U = [],
      I = [];
    for (let j = 0; j < 2; j++)
      for (let i = 0; i <= nx; i++) {
        P.push(...f(i / nx, j));
        U.push(i / nx, j);
      }
    for (let i = 0; i < nx; i++) I.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    return new T.Mesh(g, m);
  }

  /* the ring: three rows of screens around the line of flight */
  const ring = [];
  for (let r = 0; r < 3; r++) {
    const row = new T.Group();
    row.position.set(0, 40, -r * 5.6);
    const N = 13,
      w = (Math.PI * 2) / N;
    for (let k = 0; k < N; k++) {
      const h = new T.Group(),
        s = sheet(
          (u, v) => {
            const a = Math.PI / 2 - (u - 0.5) * w * 0.93;
            return [Math.cos(a) * 9.4, Math.sin(a) * 9.4, v * 5.1 - 5.1];
          },
          mats[(k * 3 + r * 5) % mats.length],
        );
      h.rotation.z = k * w;
      h.add(s);
      h.userData = { r, k };
      row.add(h);
    }
    S.add(row);
    ring.push(row);
  }

  /* the arena: ground with a mound, and a wall of screens you can turn */
  const h2 = (x, z) => {
    const d = Math.hypot(x, z),
      n =
        Math.sin(x * 0.9) * Math.cos(z * 0.8) * 0.16 +
        Math.sin(x * 2.3 + z * 1.7) * 0.06 +
        Math.sin(z * 3.1 - x * 1.3) * 0.04;
    return 2.5 * Math.exp(-(d * d) / 26) + n * (1 + d * 0.06) + Math.max(0, d - 20) * 0.05;
  };
  {
    const g = new T.CircleGeometry(60, 96, 0, Math.PI * 2);
    const P = [],
      I = [],
      A = 200,
      B = 110;
    for (let i = 0; i <= B; i++)
      for (let j = 0; j <= A; j++) {
        const r = 60 * (i / B) ** 1.5,
          a = (j / A) * Math.PI * 2,
          x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        P.push(x, h2(x, z), z);
      }
    for (let i = 0; i < B; i++)
      for (let j = 0; j < A; j++) {
        const a = i * (A + 1) + j,
          b = a + A + 1;
        I.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const q = new T.BufferGeometry();
    q.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    q.setIndex(I);
    q.computeVertexNormals();
    g.dispose();
    const o = new T.Mesh(q, new T.MeshStandardMaterial({ color: "#3d536a", roughness: 0.95 }));
    o.position.z = Q;
    S.add(o);
  }
  const wall = new T.Group(),
    hits = [];
  wall.position.z = Q;
  S.add(wall);
  const N = 15,
    w = (Math.PI * 2) / N;
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < N; k++) {
      const y0 = 2.6 + r * 7.1,
        y1 = y0 + 6.5,
        r0 = 26 - [0, 0.3, 2.2][r],
        r1 = 26 - [0.2, 1.9, 5.2][r],
        at = (u, v, e) => {
          const a = (k + (r % 2 ? 0 : 0.5) + (u - 0.5) * (e ? 1.02 : 0.94)) * w,
            q = lerp(r0, r1, v) + (e ? 0.25 : 0),
            y = lerp(y0, y1, v) + (e ? (v ? 0.32 : -0.32) : 0);
          return [Math.sin(a) * q, y, -Math.cos(a) * q];
        };
      const i =
          r === 1 && k === 0
            ? items.findIndex((x) => x.bare)
            : (k * 3 + r * 4 + 1) % (items.length - 1),
        s = sheet((u, v) => at(u, v), mats[i]);
      s.userData.i = i;
      hits.push(s);
      wall.add(
        s,
        sheet((u, v) => at(u, v, 1), rimM),
      );
    }

  /* the person on the mound, lit from behind by a low warm glow */
  const gc = document.createElement("canvas");
  gc.width = gc.height = 128;
  {
    const g = gc.getContext("2d"),
      r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(242,226,203,1)");
    r.addColorStop(0.2, "rgba(213,164,112,.6)");
    r.addColorStop(1, "rgba(204,145,81,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }
  const gt = new T.CanvasTexture(gc);
  gt.colorSpace = T.SRGBColorSpace;
  const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: gt,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    orb = new T.Mesh(
      new T.SphereGeometry(0.95, 48, 32),
      new T.MeshBasicMaterial({ color: "#d7a875" }),
    ),
    hero = new T.Group();
  hero.add(orb, halo);
  halo.scale.setScalar(8);
  hero.position.set(0, 4.1, Q);
  const ol = new T.PointLight("#d5a46f", 60, 26, 1.7);
  hero.add(ol);
  S.add(hero);
  const GY = h2(0, 0) - 0.1,
    who = new T.Group(),
    key = new T.SpotLight("#fff1de", 0, 40, 0.5, 0.8, 1.2);
  who.visible = false;
  who.position.set(0, GY, Q + 0.3);
  who.scale.setScalar(2.35);
  key.position.set(-6, 11, Q + 14);
  key.target = who;
  S.add(who, key);
  let life = null;
  loadCharacter(4)
    .then((c) => {
      c.group.position.y = 0.952;
      who.add(c.group);
      who.visible = true;
      life = c.life;
      orb.visible = false;
      hero.position.z = Q - 3.2;
      key.intensity = 75;
    })
    .catch((e) => console.warn("Character did not load", e));
  /* footlights around the wall, lit one after another */
  const FOOT = 90,
    footC = C("#ca8c4a"),
    foot = new T.InstancedMesh(
      new T.SphereGeometry(0.17, 12, 8),
      new T.MeshBasicMaterial({ color: "#fff" }),
      FOOT,
    );
  {
    const o = new T.Object3D();
    for (let i = 0; i < FOOT; i++) {
      const a = (i / FOOT) * Math.PI * 2,
        x = Math.sin(a) * 23.6,
        z = Math.cos(a) * 23.6;
      o.position.set(x, h2(x, z) + 0.3, Q + z);
      o.updateMatrix();
      foot.setMatrixAt(i, o.matrix);
      foot.setColorAt(i, footC);
    }
  }
  foot.frustumCulled = false;
  S.add(foot);
  const dust = (() => {
    const P = [];
    for (let i = 0; i < 260; i++)
      P.push((Math.random() - 0.5) * 40, Math.random() * 20 + 1, Q + (Math.random() - 0.5) * 40);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    return new T.Points(
      g,
      new T.PointsMaterial({ color: "#b6c7d8", size: 0.09, transparent: true, opacity: 0.6 }),
    );
  })();
  S.add(dust);

  let W = 1,
    H = 1,
    tall = false,
    turn = 0,
    tv = 0,
    K;
  const look = new T.Vector3();
  const SY = 2.6 + 7.1 + 3.25,
    SZ = Q - 24.9;
  return {
    items,
    turnBy(d) {
      tv += d;
    },
    size(a, b) {
      W = a;
      H = b;
      tall = W / H < 0.85;
      cam.aspect = W / H;
      cam.fov = tall ? 62 : W / H < 1.35 ? 50 : 42;
      cam.updateProjectionMatrix();
      const z0 = tall ? 36 : 30,
        near =
          (6.6 / 2 / Math.tan((cam.fov * Math.PI) / 360)) *
          (tall ? 0.9 : 0.82) *
          Math.min(1, 1.7 / cam.aspect);
      K = [
        [0, 40, z0, 40, -60],
        [0.2, 40, z0 - 5, 40, -60],
        [0.36, 40, -13, 37, -70],
        [0.45, 37, -56, 8, Q],
        [0.53, 27, Q + 30, 3, Q - 6],
        [0.6, tall ? 6.6 : 6, Q + (tall ? 20 : 16.5), tall ? 9.5 : 9, Q - 26],
        [0.8, tall ? 6.6 : 6, Q + (tall ? 18.5 : 15), tall ? 9.8 : 9.3, Q - 26],
        [1, SY, SZ + near, SY, SZ - 10],
      ];
    },
    hit(x, y) {
      const r = new T.Raycaster();
      r.setFromCamera(new T.Vector2(x, y), cam);
      const h = r.intersectObjects(hits)[0];
      return h ? h.object.userData.i : null;
    },
    draw(v, t, mx, my, still, yaw = 0, beat = 0) {
      let i = 0;
      while (i < K.length - 2 && v > K[i + 1][0]) i++;
      const a = K[Math.max(0, i - 1)],
        b = K[i],
        c = K[i + 1],
        d = K[Math.min(K.length - 1, i + 2)],
        h = c[0] - b[0],
        q = cl((v - b[0]) / h),
        q2 = q * q,
        q3 = q2 * q;
      const at = (j) => {
        const m1 = i ? ((c[j] - a[j]) / (c[0] - a[0])) * h : 0,
          m2 = i < K.length - 2 ? ((d[j] - b[j]) / (d[0] - b[0])) * h : 0;
        return (
          (2 * q3 - 3 * q2 + 1) * b[j] +
          (q3 - 2 * q2 + q) * m1 +
          (3 * q2 - 2 * q3) * c[j] +
          (q3 - q2) * m2
        );
      };
      // a soft wave of light runs over the screens, and they brighten on the beat
      mats.forEach((m, i) => {
        const lit = 0.84 + 0.16 * Math.sin((still ? 0 : t) * 1.5 - i * 0.7) + beat * 0.14;
        m.color.setScalar(lerp(lit, 1, ss(0.8, 0.95, v)));
      });
      const push = ss(0.8, 0.95, v),
        free = 1 - push;
      cam.position.set(mx * 1.2 * free, at(1) - my * 0.5 * free, at(2));
      look.set(mx * 0.5 * free, at(3), at(4));
      cam.lookAt(look);
      if (yaw) cam.rotateOnWorldAxis(cam.up, yaw * free);
      const T0 = still ? 9 : t;
      ring.forEach((row, r) => {
        row.visible = v < 0.5;
        row.rotation.z =
          T0 * [0.1, -0.075, 0.055][r] +
          (still ? 0 : (1 - ss(0, 2.6, t)) * [2.4, -3, 3.6][r]) +
          v * [1.6, -1.2, 1][r];
        for (const o of row.children) {
          const k = ss(
            0.2 + o.userData.k * 0.07 + r * 0.28,
            0.9 + o.userData.k * 0.07 + r * 0.28,
            T0,
          );
          o.scale.setScalar(lerp(1.7, 1, k));
          o.visible = k > 0.02;
        }
      });
      turn += tv;
      tv *= still ? 0 : 0.92;
      wall.rotation.y = (turn + (still ? 0 : Math.sin(t * 0.22) * 0.16)) * free;
      if (push > 0.99) turn = 0;
      wall.visible = v > 0.2;
      orb.scale.setScalar(1 + Math.sin(T0 * 1.6) * 0.03);
      hero.position.y = (life ? 4.6 : 4.1) + Math.sin(T0 * 0.9) * 0.18;
      if (life) {
        who.visible = v > 0.3 && v < 0.97;
        const k = still ? 1 : 0.05;
        life.turn.value +=
          (mx * 0.3 + (still ? 0 : Math.sin(t * 0.45) * 0.06) - life.turn.value) * k;
        life.nod.value += (my * 0.12 - life.nod.value) * k;
        life.breath.value = still ? 0 : Math.sin(t * 1.7);
      }
      hero.visible = foot.visible = v > 0.3;
      for (let i = 0; i < FOOT; i++) {
        const run = still ? 0 : Math.max(0, Math.sin(t * 2 - (i / FOOT) * Math.PI * 6)) ** 4;
        foot.setColorAt(i, footC.set("#ca8c4a").multiplyScalar(0.55 + run * 0.9 + beat * 0.5));
      }
      foot.instanceColor.needsUpdate = true;
      halo.scale.setScalar(8 + beat * 1.6);
      const o = 1 - ss(0.8, 0.88, v);
      orb.material.transparent = true;
      orb.material.opacity = o;
      halo.material.opacity = o;
      dust.rotation.y = 0;
      dust.position.y = Math.sin(T0 * 0.2) * 0.6;
      R.render(S, cam);
    },
  };
};
