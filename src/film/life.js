/* What moves and glows along the avenue: paving, planters, garlands, fountains, petals, balloons,
   birds and lanterns. Nothing here can be clicked. */
import * as T from "three";

const C = (c) => new T.Color(c),
  ss = (a, b, x) => {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
const TAN = "#dcb285",
  BLUE = "#4e6f91",
  SKY = "#9fb7cf",
  CREAM = "#f5efe4",
  ORANGE = "#ca8c4a";

export function makeLife({ S, both, glowT, small, Z, END, L }) {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    q = new T.Object3D(),
    std = (o) => new T.MeshStandardMaterial({ roughness: 0.9, ...o });
  /** Many copies of one shape. place(q, i) sets the copy and may return its color. */
  const many = (geo, mat, n, place) => {
    const I = new T.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      q.position.set(0, 0, 0);
      q.rotation.set(0, 0, 0);
      q.scale.setScalar(1);
      const c = place(q, i);
      q.updateMatrix();
      I.setMatrixAt(i, q.matrix);
      if (c) I.setColorAt(i, C(c));
    }
    I.frustumCulled = false;
    return I;
  };
  const picture = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  /* patterned paving beside the pool, and a sunburst under the name */
  const tiles = picture(256, 256, (g) => {
    g.fillStyle = "#e9dfcf";
    g.fillRect(0, 0, 256, 256);
    const tri = (c, ...p) => {
      g.fillStyle = c;
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.fill();
    };
    for (let x = 0; x < 2; x++)
      for (let y = 0; y < 2; y++) {
        const a = x * 128,
          b = y * 128,
          flip = (x + y) % 2;
        tri(flip ? "#d3b48d" : "#a9bccf", [a, b], [a + 128, b], [a, b + 128]);
        tri(flip ? "#8aa3bc" : "#efe8dc", [a + 128, b + 128], [a + 128, b + 64], [a + 64, b + 128]);
      }
    g.strokeStyle = "#f7f2ea";
    g.lineWidth = 4;
    for (const k of [0, 128, 256]) {
      g.strokeRect(k, -9, 0, 280);
      g.strokeRect(-9, k, 280, 0);
    }
  });
  tiles.wrapS = tiles.wrapT = T.RepeatWrapping;
  tiles.repeat.set(1, L / 5);
  const flat = (geo, mat, x, y, z) => {
    const o = new T.Mesh(geo, mat);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, y, z);
    o.receiveShadow = true;
    S.add(o);
    return o;
  };
  for (const d of [-1, 1]) {
    flat(new T.PlaneGeometry(5, L), std({ map: tiles }), d * 8, 0.03, -12 - L / 2);
    flat(new T.PlaneGeometry(0.3, L), std({ color: BLUE }), d * 10.65, 0.035, -12 - L / 2);
  }
  const burst = picture(1024, 1024, (g) => {
    const cols = ["#efe6d8", "#c9d5e0", "#efe6d8", "#e2c8a6"];
    for (let i = 0; i < 32; i++) {
      g.fillStyle = cols[i % 4];
      g.beginPath();
      g.moveTo(512, 512);
      g.arc(512, 512, 512, (i / 32) * 6.2832, ((i + 1.02) / 32) * 6.2832);
      g.fill();
    }
    for (const [r, w, c] of [
      [505, 14, "#8aa3bc"],
      [350, 8, "#f7f2ea"],
      [210, 10, "#cfa877"],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(512, 512, r, 0, 6.2832);
      g.stroke();
    }
  });
  flat(new T.CircleGeometry(17.5, 64), std({ map: burst }), 0, 0.03, 5.6);

  /* planters full of blue leaves and tan flowers */
  const PN = 42,
    at = (i) => [(i % 2 ? 1 : -1) * 11.7, -27.8 - (i >> 1) * 15.6];
  const pots = many(new T.BoxGeometry(1.1, 0.7, 5.4), std({ color: "#f7f3ec" }), PN, (o, i) => {
      const [x, z] = at(i);
      o.position.set(x, 0.35, z);
    }),
    leaves = many(new T.IcosahedronGeometry(0.52, 1), std({}), PN * 6, (o, i) => {
      const [x, z] = at((i / 6) | 0);
      o.position.set(x + (rnd() - 0.5) * 0.3, 0.85 + rnd() * 0.15, z - 2.2 + (i % 6) * 0.88);
      o.rotation.y = rnd() * 6;
      o.scale.setScalar(0.85 + rnd() * 0.45);
      return ["#5b7a99", "#48688a", "#7d97b1"][i % 3];
    }),
    blooms = many(new T.IcosahedronGeometry(0.13, 1), std({}), PN * 14, (o, i) => {
      const [x, z] = at((i / 14) | 0);
      o.position.set(x + (rnd() - 0.5) * 0.9, 1.22 + rnd() * 0.26, z - 2.4 + rnd() * 4.8);
      o.scale.setScalar(0.8 + rnd() * 0.7);
      return [ORANGE, TAN, CREAM][i % 3];
    });
  pots.castShadow = leaves.castShadow = pots.receiveShadow = true;
  S.add(pots, leaves, blooms);

  /* garlands from tree to tree: flags on one, bulbs on the next */
  const GN = 20,
    span = (g, k) => {
      const x = (k - 0.5) * 27;
      return [x, 10.9 - 2.2 * (1 - (x / 13.5) ** 2), -24 - g * 15.6];
    };
  const cord = [];
  for (let g = 0; g < GN; g++)
    for (let k = 0; k < 24; k++) cord.push(...span(g, k / 24), ...span(g, (k + 1) / 24));
  both(
    new T.LineSegments(
      new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(cord, 3)),
      new T.LineBasicMaterial({ color: "#33495f" }),
    ),
  );
  const flag = new T.BufferGeometry();
  flag.setAttribute(
    "position",
    new T.Float32BufferAttribute([-0.42, 0, 0, 0.42, 0, 0, 0, -1, 0], 3),
  );
  flag.setAttribute("normal", new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  const FN = 22;
  both(
    many(flag, std({ side: T.DoubleSide }), (GN / 2) * FN, (o, i) => {
      const k = (i % FN) + 0.5,
        [x, y, z] = span(((i / FN) | 0) * 2, k / FN);
      o.position.set(x, y, z);
      o.rotation.set((rnd() - 0.5) * 0.5, 0, (x / 13.5) * 0.33);
      return [ORANGE, CREAM, BLUE, TAN, SKY][i % 5];
    }),
  );
  const bulbM = new T.MeshBasicMaterial({ color: "#fff" }),
    BN = 18,
    lights = [];
  both(
    many(new T.SphereGeometry(0.15, 10, 8), bulbM, (GN / 2) * BN, (o, i) => {
      const [x, y, z] = span(((i / BN) | 0) * 2 + 1, ((i % BN) + 0.5) / BN);
      o.position.set(x, y - 0.2, z);
      lights.push(x, y - 0.2, z);
    }),
  );
  const glow = (size, o) =>
    new T.PointsMaterial({
      map: glowT,
      size,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
      opacity: 0,
      ...o,
    });
  const dots = (pos, mat) => {
    const p = new T.Points(
      new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(pos, 3)),
      mat,
    );
    p.frustumCulled = false;
    return p;
  };
  const bulbGlow = glow(2.6);
  both(dots(lights, bulbGlow));

  /* fountains: arcs of drops from both edges of the pool, moved on the graphics card */
  const from = [],
    push = [],
    phase = [],
    DN = small ? 26 : 44;
  for (let i = -1; i < 7; i++)
    for (const dz of [6.2, 9, 11.8])
      for (const d of [-1, 1])
        for (let k = 0; k < DN; k++) {
          from.push(d * 4.7, 0.25, Z(i) - dz);
          push.push(
            -d * (3.1 + (rnd() - 0.5) * 0.35),
            3 + (rnd() - 0.5) * 0.3,
            (rnd() - 0.5) * 0.35,
          );
          phase.push((k + rnd() * 0.6) / DN);
        }
  const jetG = new T.BufferGeometry();
  jetG.setAttribute("position", new T.Float32BufferAttribute(from, 3));
  jetG.setAttribute("push", new T.Float32BufferAttribute(push, 3));
  jetG.setAttribute("phase", new T.Float32BufferAttribute(phase, 1));
  const jetM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      t: { value: 0 },
      high: { value: 1 },
      size: { value: 1 },
      tint: { value: C("#fff") },
    },
    vertexShader: `attribute vec3 push;attribute float phase;uniform float t,high,size;varying float a;
void main(){float k=fract(phase+t*.62);vec3 p=position+vec3(push.x*k,push.y*high*4.*k*(1.-k)*.9,push.z*k);
a=smoothstep(0.,.08,k)*(1.-smoothstep(.86,1.,k));vec4 v=modelViewMatrix*vec4(p,1.);
gl_PointSize=size*(.75+k*.6)/-v.z;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `uniform vec3 tint;varying float a;
void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(tint,a*smoothstep(.5,.22,d)*.92);
#include <colorspace_fragment>
}`,
  });
  const jets = new T.Points(jetG, jetM);
  jets.frustumCulled = false;
  both(jets);

  /* petals on the breeze; they turn into confetti around the name at the end */
  const petalM = new T.MeshBasicMaterial({ side: T.DoubleSide }),
    N = small ? 90 : 170,
    petals = many(
      new T.PlaneGeometry(0.2, 0.3),
      petalM,
      N,
      (o, i) => [ORANGE, TAN, CREAM, SKY, BLUE][i % 5],
    ),
    fly = [...Array(N)].map(() => [rnd(), rnd(), rnd(), rnd() * 6.28, 0.6 + rnd() * 0.8]);
  S.add(petals);

  /* hot air balloons */
  const balloon = (() => {
    const pts = [
      [0.5, 0],
      [1.4, 1.3],
      [2.6, 3],
      [3.2, 4.8],
      [3, 6.4],
      [2, 7.7],
      [0.9, 8.25],
      [0, 8.4],
    ].map((p) => new T.Vector2(...p));
    const g = new T.LatheGeometry(new T.SplineCurve(pts).getPoints(22), 32).toNonIndexed(),
      n = g.attributes.position.count;
    return (cols) => {
      const k = g.clone(),
        c = new Float32Array(n * 3),
        uv = g.attributes.uv;
      for (let i = 0; i < n; i += 3) {
        const u = (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3,
          v = (uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3,
          col = C(v > 0.4 && v < 0.5 ? cols[2] : cols[Math.floor(u * 16) % 2]);
        for (let j = 0; j < 3; j++) col.toArray(c, (i + j) * 3);
      }
      k.setAttribute("color", new T.BufferAttribute(c, 3));
      const o = new T.Group(),
        fog = false,
        basket = new T.Mesh(new T.BoxGeometry(1, 0.8, 1), std({ color: "#8a5f33", fog }));
      basket.position.y = -1.7;
      o.add(new T.Mesh(k, std({ vertexColors: true, fog })), basket);
      for (const x of [-0.45, 0.45])
        for (const z of [-0.45, 0.45]) {
          const r = new T.Mesh(
            new T.CylinderGeometry(0.025, 0.025, 1.5, 4),
            std({ color: "#33495f", fog }),
          );
          r.position.set(x, -0.6, z);
          o.add(r);
        }
      return o;
    };
  })();
  const sky = [
    [-15, 25, -62, 1.25, [ORANGE, CREAM, BLUE]],
    [17, 30, -88, 1.3, [BLUE, CREAM, ORANGE]],
    [-34, 42, -150, 1.8, [SKY, "#2c435a", TAN]],
    [30, 50, -190, 1.9, [TAN, CREAM, BLUE]],
    [-8.5, 7.5, END - 34, 0.62, [ORANGE, CREAM, BLUE]],
    [9.5, 9.5, END - 52, 0.8, [BLUE, CREAM, ORANGE]],
  ].map(([x, y, z, s, cols], i) => {
    const o = balloon(cols);
    o.scale.setScalar(s);
    o.position.set(x, y, z);
    S.add(o);
    return { o, x, y, i };
  });

  /* birds: two wings each */
  const wing = new T.BufferGeometry();
  wing.setAttribute(
    "position",
    new T.Float32BufferAttribute([0, 0, 0.22, 0, 0, -0.22, 1.3, 0, -0.12], 3),
  );
  const BIRDS = 13,
    birdM = new T.MeshBasicMaterial({ color: "#2c435a", side: T.DoubleSide, fog: false }),
    birds = many(wing, birdM, BIRDS * 2, () => {}),
    flock = [...Array(BIRDS)].map((_, i) => [
      (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2 + (rnd() - 0.5),
      (rnd() - 0.5) * 1.4,
      Math.ceil(i / 2) * 1.7 + rnd() * 0.6,
      rnd() * 6,
    ]);
  S.add(birds);

  /* paper lanterns rising over the city at night */
  const LN = small ? 60 : 95,
    home = [...Array(LN)].map(() => [
      (rnd() - 0.5) * 190,
      rnd(),
      Z(6) - 55 - rnd() * 170,
      rnd() * 6,
    ]),
    lampG = glow(small ? 19 : 17),
    lanterns = dots(new Array(LN * 3).fill(0), lampG);
  S.add(lanterns);

  return {
    /** size: pixels per unit at distance 1. beat: 1 on each beat of the music, falling to 0. */
    update({ u, t, night, dawn, cam, move, size, beat }) {
      const dusk = ss(0.4, 0.58, u) * (1 - dawn);
      bulbM.color.set("#fff3df").lerp(C("#ffd9a3"), dusk);
      bulbGlow.opacity = dusk * (0.75 + beat * 0.25);
      jetM.uniforms.t.value = t;
      jetM.uniforms.high.value = 0.92 + 0.1 * Math.sin(t * 0.9) + beat * 0.22;
      jetM.uniforms.size.value = size * 0.15;
      jetM.uniforms.tint.value.set("#ffffff").lerp(C("#ffd7a6"), dusk * 0.8);

      petalM.color.setScalar(1 - night * 0.45);
      const party = ss(0.925, 0.95, u);
      fly.forEach(([a, b, c, r, v], i) => {
        const fall = (b + t * v * (0.045 + party * 0.05)) % 1,
          sway = Math.sin(t * v + r);
        if (party) {
          const w = 4.6 + sway * 0.4;
          q.position.set((a - 0.5) * 2 * w, 6.2 * (1 - fall), END + 1.4 - c * 4.4);
        } else {
          const z = cam.position.z - 5 - c * 46;
          q.position.set(cam.position.x + (a - 0.5) * 34 + sway * 1.2, 13 * (1 - fall), z);
        }
        q.rotation.set(t * v * 1.3 + r, r, t * v + r * 2);
        q.scale.setScalar(party ? 0.42 : 1 - night * 0.35);
        q.updateMatrix();
        petals.setMatrixAt(i, q.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;

      for (const { o, x, y, i } of sky) {
        o.visible = i < 4 ? u < 0.3 : u > 0.88;
        o.position.y = y + Math.sin(t * 0.5 + i * 1.7) * (i < 4 ? 1.1 : 0.35);
        o.position.x = x + Math.sin(t * 0.13 + i) * (i < 4 ? 2.5 : 0.5);
        o.rotation.y = t * 0.12 + i;
      }

      birds.visible = u < 0.3 || u > 0.9;
      if (birds.visible) {
        const end = u > 0.5,
          p = ((t * 0.035 + (end ? 0.3 : 0.15)) % 1) * 2 - 1,
          bx = p * (end ? 34 : 60),
          by = end ? 9 : 21,
          bz = end ? END - 40 : -58,
          s = end ? 0.5 : 0.85;
        flock.forEach(([x, y, z, r], i) => {
          const f = Math.sin(t * 7 + r) * 0.6 + 0.15;
          for (const d of [0, 1]) {
            q.position.set(bx - z * s, by + (y + Math.sin(t + r) * 0.4) * s, bz + x * s);
            q.rotation.set(0, d ? -Math.PI / 2 : Math.PI / 2, 0);
            q.rotateZ(f);
            q.scale.set(s, s, d ? s : -s);
            q.updateMatrix();
            birds.setMatrixAt(i * 2 + d, q.matrix);
          }
        });
        birds.instanceMatrix.needsUpdate = true;
      }

      const up = ss(0.68, 0.79, u) * (1 - ss(0.9, 0.95, u));
      lanterns.visible = up > 0;
      lampG.opacity = up * (0.8 + beat * 0.2);
      if (up) {
        const p = lanterns.geometry.attributes.position;
        home.forEach(([x, y, z, r], i) =>
          p.setXYZ(i, x + Math.sin(t * 0.3 + r) * 2 * move, 4 + ((y + t * 0.014) % 1) * 78, z),
        );
        p.needsUpdate = true;
      }
    },
  };
}
