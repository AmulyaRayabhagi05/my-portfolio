/* The person on the hill. Based on "ZELINNE // The Olive Night Muse" by Atahan3D (CC BY 4.0); outfit replaced and model simplified. */
import * as T from "three";
import { asset } from "./assets.js";

let once;
// one model, used on the hill and again with the name at the end
export const loadCharacter = (anisotropy) =>
  (once ??= load(anisotropy)).then((c) => ({ group: c.group.clone(true), life: c.life }));
const load = async (anisotropy) => {
  const buf = await (await fetch(asset("character/character.bin"))).arrayBuffer(),
    n = new DataView(buf).getUint32(0, true),
    head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))),
    base = 4 + n;
  const img = (src, srgb) =>
    new Promise((ok, no) =>
      new T.TextureLoader().load(
        asset("character/" + src),
        (t) => {
          t.anisotropy = anisotropy;
          if (srgb) t.colorSpace = T.SRGBColorSpace;
          ok(t);
        },
        undefined,
        no,
      ),
    );
  const [skin, mr] = await Promise.all([img("skin.jpg", true), img("mr.jpg")]),
    g = new T.Group(),
    life = { turn: { value: 0 }, nod: { value: 0 }, breath: { value: 0 } };
  // the head follows the visitor a little, and the chest rises with each breath
  const alive = (m) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, life);
      s.vertexShader = s.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
uniform float turn, nod, breath;
mat3 headTurn(vec3 p, out vec3 o) { vec3 a = vec3(-.11, .56, -.03); float w = smoothstep(-.05, .13, dot(p - a, normalize(vec3(-.3, .9, .3)))); float y = turn * w, x = nod * w; o = a; return mat3(cos(y), 0., -sin(y), 0., 1., 0., sin(y), 0., cos(y)) * mat3(1., 0., 0., 0., cos(x), sin(x), 0., -sin(x), cos(x)); }`,
        )
        .replace(
          "#include <beginnormal_vertex>",
          "#include <beginnormal_vertex>\nvec3 hc; mat3 hm = headTurn(position, hc); objectNormal = hm * objectNormal;",
        )
        .replace(
          "#include <begin_vertex>",
          "vec3 transformed = hc + hm * (position - hc); transformed += normal * breath * .006 * smoothstep(.0, .3, position.y) * (1. - smoothstep(.45, .6, position.y));",
        );
    };
    return m;
  };
  const hair = alive(new T.MeshLambertMaterial({ color: "#262120", vertexColors: true })),
    mat = {
      body: alive(
        new T.MeshStandardMaterial({
          map: skin,
          roughnessMap: mr,
          metalnessMap: mr,
          metalness: 0.75,
          vertexColors: true,
        }),
      ),
      cloth: alive(new T.MeshStandardMaterial({ roughness: 0.95, vertexColors: true })),
      shoes: new T.MeshStandardMaterial({ roughness: 0.7, vertexColors: true }),
    };
  for (const k in head) {
    const h = head[k],
      q = new T.BufferGeometry(),
      P = new Uint16Array(buf.slice(base + h.pos, base + h.pos + h.n * 6)),
      C = new Uint8Array(buf, base + h.col, h.n * 3),
      pos = new Float32Array(h.n * 3),
      col = new Float32Array(h.n * 3);
    for (let i = 0; i < pos.length; i++) {
      pos[i] = P[i] / 32767.5 - 1;
      col[i] = (C[i] / 255) ** 2.2;
    }
    q.setAttribute("position", new T.BufferAttribute(pos, 3));
    q.setAttribute("color", new T.BufferAttribute(col, 3));
    q.setAttribute(
      "normal",
      new T.BufferAttribute(
        new Int8Array(buf.slice(base + h.nor, base + h.nor + h.n * 3)),
        3,
        true,
      ),
    );
    if (h.uv !== undefined)
      q.setAttribute(
        "uv",
        new T.BufferAttribute(
          new Uint16Array(buf.slice(base + h.uv, base + h.uv + h.n * 4)),
          2,
          true,
        ),
      );
    q.setIndex(
      new T.BufferAttribute(new Uint32Array(buf.slice(base + h.idx, base + h.idx + h.i * 4)), 1),
    );
    if (h.skin) {
      q.addGroup(0, h.skin, 0);
      q.addGroup(h.skin, h.i - h.skin, 1);
    }
    g.add(new T.Mesh(q, h.skin ? [mat[k], hair] : mat[k]));
  }
  g.children.forEach((o) => (o.frustumCulled = false));
  return { group: g, life };
};
