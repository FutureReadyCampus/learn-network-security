import { storyVariant, isRabbit } from "./cast";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Mission } from "./rules.mjs";

type Point = [number, number, number];
const white = 0xfff6d9,
  amber = 0xffb621,
  ink = 0x242033;
const { sin, cos, PI } = Math;
function joint(parent: T.Group, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}

// Bake the painted pieces of each rigid limb into a single draw call.
function painter() {
  const clay = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.68,
  });
  const glass = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.16,
  });
  const shine = new T.MeshBasicMaterial({ vertexColors: true });
  const sphere = new T.SphereGeometry(1, 14, 10);
  const detail = new T.SphereGeometry(1, 9, 7);
  const smooth = new T.SphereGeometry(1, 28, 20);
  const box = new RoundedBoxGeometry(2, 2, 2, 2, 0.38);
  const batches = new Map<T.Group, Map<T.Material, T.BufferGeometry[]>>();
  function part(
    g: T.Group,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
    base: T.BufferGeometry = w < 0.06 ? detail : sphere,
    material: T.Material = clay,
  ) {
    const geo = base.index ? base.toNonIndexed() : base.clone();
    geo.deleteAttribute("uv");
    const count = geo.getAttribute("position").count;
    const colors = new T.BufferAttribute(new Float32Array(count * 3), 3);
    const color = new T.Color(c);
    for (let i = 0; i < count; i++) colors.setXYZ(i, color.r, color.g, color.b);
    geo.setAttribute("color", colors);
    geo.scale(w, h, d).rotateZ(roll).translate(x, y, z);
    if (!batches.has(g)) batches.set(g, new Map());
    const mats = batches.get(g)!;
    if (!mats.has(material)) mats.set(material, []);
    mats.get(material)!.push(geo);
    return geo;
  }
  function line(g: T.Group, color: number, r: number, ...points: Point[]) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    part(
      g,
      color,
      0,
      0,
      0,
      1,
      1,
      1,
      0,
      new T.TubeGeometry(path, points.length * 3, r, 7, false),
    );
  }
  function finish() {
    for (const [g, mats] of batches)
      for (const [mat, geos] of mats) {
        const mesh = new T.Mesh(mergeGeometries(geos)!, mat);
        mesh.castShadow = mat === clay;
        mesh.receiveShadow = mat === clay;
        g.add(mesh);
      }
    batches.clear();
  }
  return { part, line, finish, box, smooth, glass, shine, detail };
}

export function actor(m: Mission) {
  if (isRabbit(m)) return cottontail(m);
  const variant = storyVariant(m);
  const root = new T.Group();
  const { part, line, finish, box, smooth, glass, shine, detail } = painter();
  const hair = [0x3b2024, 0x62292c, 0x221c27, 0x301e29, 0x6d3822][variant];
  const streak = new T.Color(hair).lerp(new T.Color(0xbc6944), 0.16).getHex();
  const skin = [0xffbe8f, 0xffc8a4, 0xcb8658, 0xe8a176, 0xffc69c][variant];
  const coat = [0x09968c, 0xe5554b, 0x495ab8, 0x1489af, 0xd66923][variant];
  const bag = 0x268583;
  const denim = 0x264469;

  const body = joint(root);
  part(body, denim, 0, 0.607, 0, 0.292, 0.19, 0.217);
  part(body, coat, 0, 0.907, 0, 0.327, 0.365, 0.239, 0, smooth);
  part(body, coat, 0, 0.697, 0, 0.315, 0.072, 0.23);
  part(body, skin, 0, 1.205, 0, 0.145, 0.164, 0.14);
  // Hood and ribbed collar, pocket piping and a tiny enamel zip pull.
  part(body, coat, 0, 1.148, -0.135, 0.351, 0.16, 0.224);
  part(body, amber, 0, 1.156, 0.05, 0.258, 0.074, 0.195);
  line(
    body,
    white,
    0.009,
    [0, 1.15, 0.212],
    [0, 0.993, 0.237],
    [0, 0.831, 0.23],
  );
  part(body, amber, 0, 1.097, 0.233, 0.024, 0.038, 0.014);
  line(
    body,
    0x104458,
    0.01,
    [-0.19, 0.76, 0.17],
    [-0.12, 0.843, 0.218],
    [0, 0.85, 0.236],
    [0.12, 0.843, 0.218],
    [0.19, 0.76, 0.17],
  );
  part(body, bag, 0, 0.94, -0.303, 0.315, 0.337, 0.174, 0, box);
  part(body, 0x883536, 0, 0.848, -0.446, 0.251, 0.145, 0.055, 0, box);

  const head = joint(body, 0, 1.78, 0.025);
  // A continuous cheek tint follows the round face instead of a floating decal.
  const face = part(
    head,
    skin,
    0,
    -0.005,
    0,
    0.546,
    0.539,
    0.493,
    0,
    new T.SphereGeometry(1, 48, 36),
  );
  const p = face.getAttribute("position"),
    colors = face.getAttribute("color");
  const blush = new T.Color(0xff6b62),
    complexion = new T.Color(skin);
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)),
      y = p.getY(i),
      z = p.getZ(i);
    const flush =
      z > 0
        ? 0.65 *
          Math.exp(-(((x - 0.31) / 0.108) ** 2 + ((y + 0.157) / 0.073) ** 2))
        : 0;
    const tone = complexion.clone().lerp(blush, flush);
    colors.setXYZ(i, tone.r, tone.g, tone.b);
  }
  part(head, skin, 0, -0.121, 0.47, 0.064, 0.05, 0.057);
  const smile = joint(head, 0, -0.217, 0.447);
  line(
    smile,
    0x772d2c,
    0.012,
    [-0.099, 0.019, -0.006],
    [-0.058, -0.008, -0.001],
    [0, -0.019, 0],
    [0.058, -0.008, -0.001],
    [0.099, 0.019, -0.006],
  );
  part(smile, 0x982f30, 0, -0.008, 0.002, 0.067, 0.021, 0.01);
  part(smile, 0xff8381, 0, -0.019, 0.012, 0.044, 0.009, 0.004);
  // Scalp, layered side-swept fringe, and loose locks at the temples.
  part(head, hair, 0, 0.085, -0.103, 0.59, 0.574, 0.514, 0, smooth);
  part(head, hair, 0, 0.36, 0.044, 0.524, 0.248, 0.386, 0, smooth);
  for (const [x, y, z, w, h, d, angle] of [
    [-0.196, 0.314, 0.357, 0.314, 0.158, 0.137, 0.44],
    [0.055, 0.353, 0.364, 0.21, 0.116, 0.126, 0.65],
    [0.323, 0.262, 0.307, 0.24, 0.13, 0.115, -0.82],
    [-0.43, 0.168, 0.215, 0.105, 0.204, 0.109, -0.3],
    [0.451, 0.164, 0.196, 0.104, 0.197, 0.114, 0.34],
  ])
    part(head, hair, x, y, z, w, h, d, angle, smooth);
  line(
    head,
    streak,
    0.006,
    [-0.401, 0.245, 0.463],
    [-0.275, 0.302, 0.501],
    [-0.146, 0.38, 0.485],
  );
  line(
    head,
    streak,
    0.005,
    [-0.334, 0.24, 0.485],
    [-0.224, 0.289, 0.502],
    [-0.065, 0.396, 0.47],
  );
  const sides = [-1, 1].map((s) => {
    part(head, skin, 0.522 * s, -0.089, 0.001, 0.088, 0.114, 0.08);
    part(head, 0xd87d62, 0.548 * s, -0.092, 0.06, 0.046, 0.068, 0.026);
    part(head, hair, s * 0.469, 0.322, -0.178, 0.207, 0.227, 0.209, 0, smooth);
    part(head, amber, s * 0.444, 0.217, 0.07, 0.071, 0.065, 0.049);
    part(head, hair, s * 0.477, -0.146, -0.141, 0.134, 0.203, 0.181, -s * 0.21);
    // The eyes sit on the tangent of the face. Separate joints let pupils
    // track the action even while the eyelids blink or the head turns.
    const socket = joint(head, s * 0.2, -0.056, 0.448);
    socket.rotation.y = s * 0.355;
    const eye = joint(socket);
    part(eye, 0xfff8ee, 0, 0, 0, 0.105, 0.124, 0.037, 0, smooth);
    line(
      eye,
      ink,
      0.009,
      [-0.099, 0.031, 0.003],
      [-0.064, 0.098, 0.01],
      [0, 0.123, 0.008],
      [0.066, 0.094, 0.011],
      [0.1, 0.029, 0.003],
    );
    const iris = joint(eye);
    part(iris, 0x301b20, 0, 0, 0.027, 0.079, 0.102, 0.03, 0, smooth, glass);
    part(iris, 0x975127, 0, -0.02, 0.042, 0.067, 0.077, 0.02, 0, smooth, glass);
    part(
      iris,
      0x1a1421,
      0,
      0.006,
      0.053,
      0.053,
      0.072,
      0.016,
      0,
      smooth,
      glass,
    );
    part(
      iris,
      white,
      -0.03,
      0.047,
      0.067,
      0.021,
      0.021,
      0.009,
      0,
      detail,
      shine,
    );
    part(
      iris,
      white,
      0.035,
      -0.028,
      0.067,
      0.009,
      0.009,
      0.005,
      0,
      detail,
      shine,
    );
    const brow = joint(socket, 0, 0.155, -0.006);
    line(
      brow,
      hair,
      0.015,
      [-0.081, 0.001, -0.002],
      [-0.02, 0.023, 0.002],
      [0.025, 0.025, 0.003],
      [0.08, 0.01, -0.003],
    );
    for (const [x, y] of [
      [0.254, -0.174],
      [0.298, -0.163],
      [0.329, -0.182],
    ]) {
      const z =
        0.493 * Math.sqrt(1 - (x / 0.546) ** 2 - ((y + 0.005) / 0.539) ** 2);
      part(head, 0xbe7053, s * x, y, z, 0.01, 0.009, 0.007);
    }
    // Harnesses with a brass buckle and contrast stitching.
    line(
      body,
      0x693a31,
      0.036,
      [s * 0.206, 1.0, -0.32],
      [s * 0.224, 1.186, -0.127],
      [s * 0.22, 1.12, 0.097],
      [s * 0.233, 0.885, 0.165],
      [s * 0.291, 0.751, 0.012],
    );
    part(body, amber, s * 0.225, 0.984, 0.174, 0.042, 0.032, 0.026, 0, box);
    part(body, 0x593021, s * 0.225, 0.984, 0.199, 0.028, 0.013, 0.006);
    const leg = joint(body, s * 0.147, 0.579, 0);
    part(leg, denim, 0, -0.184, 0, 0.133, 0.265, 0.15);
    part(leg, 0x436296, 0, -0.312, 0.002, 0.137, 0.045, 0.15);
    part(leg, white, 0, -0.365, 0, 0.105, 0.073, 0.111);
    const foot = joint(leg, 0, -0.47, 0.032);
    foot.rotation.y = s * 0.117;
    part(foot, bag, 0, 0.018, 0.04, 0.135, 0.097, 0.187, 0, box);
    part(foot, white, 0, -0.065, 0.06, 0.145, 0.044, 0.233, 0, box);
    part(foot, white, 0, 0, 0.187, 0.14, 0.072, 0.111);
    for (const z of [0.044, 0.118])
      part(foot, white, 0, 0.115, z, 0.081, 0.01, 0.013);
    const upper = joint(body, s * 0.289, 1.061, 0);
    part(upper, coat, 0, -0.123, 0, 0.119, 0.222, 0.124);
    const fore = joint(upper, 0, -0.268, 0);
    part(fore, coat, 0, -0.101, 0, 0.107, 0.181, 0.106);
    part(fore, amber, 0, -0.215, 0, 0.108, 0.045, 0.107);
    const palm = joint(fore, 0, -0.29, 0);
    part(palm, skin, 0, 0, 0, 0.104, 0.114, 0.089);
    part(palm, skin, -s * 0.059, 0.01, 0.059, 0.056, 0.065, 0.057);
    for (let i = -1; i <= 1; i++)
      part(palm, skin, i * 0.047, -0.072, 0.009, 0.042, 0.061, 0.063);
    return { s, eye, iris, brow, leg, upper, fore };
  });
  finish();

  const problem = m.scene === "drop" || m.scene === "stop";
  function update(t: number, phase: number, look: number) {
    const progress = phase % 1,
      step = sin(progress * PI);
    const wave = sin(phase * PI * 2) * step,
      breathe = sin(t * 2.54);
    const focus = Math.max(0, 1 - Math.abs(phase - 1));
    const surprise = Math.max(0, 1 - Math.abs(phase - 2));
    const end = Math.max(0, phase - 2);
    const blink = 1 - 0.97 * Math.exp(-((Math.sin(t * 0.997 + 0.8) * 14) ** 2));
    const gaze = T.MathUtils.clamp(0.35 + look * 0.6, -0.5, 1);
    body.rotation.y = 0.304 + phase * 0.034;
    body.position.y = 0.022 * Math.abs(wave) + 0.005 * breathe;
    head.rotation.set(
      -0.051 - 0.092 * focus + 0.046 * breathe,
      0.064 + 0.145 * focus + 0.125 * look,
      0.061 * cos(t * 1.6) - 0.087 * surprise,
    );
    smile.scale.y = 1 + (problem ? -0.75 : 1.12) * end + 0.17 * sin(t * 2.3);
    for (const { s, eye, iris, brow, leg, upper, fore } of sides) {
      eye.scale.y = blink;
      iris.position.set(
        0.021 * gaze - s * 0.008,
        0.01 * focus + 0.005 * breathe,
        0,
      );
      brow.position.y = 0.158 + surprise * 0.032 + 0.005 * breathe;
      brow.rotation.z = s * (0.043 - 0.128 * surprise);
      leg.rotation.x = 0.28 * wave * s;
      // Forward bend is negative X. Local +Z rotation swings the arm
      // toward the prop on the character's right.
      const reach = s > 0 ? 0.84 * focus : 0;
      const cheer = s < 0 && !problem ? end : 0;
      upper.rotation.set(
        -0.246 + s * 0.235 * wave,
        -s * 0.188,
        s * (0.206 + 0.025 * breathe + reach * 0.66 + cheer * 1.07),
      );
      fore.rotation.set(
        -0.555 + 0.075 * breathe,
        -0.07,
        s * (0.127 + reach * 0.62 + cheer * (1.33 + 0.25 * sin(t * 6))),
      );
    }
  }
  update(0, 0, 0);
  return { root, update };
}

export function cottontail(m?: Mission) {
  const { part, line, finish, smooth, glass, shine, box } = painter();
  const root = new T.Group(),
    body = joint(root),
    head = joint(body, 0, 1.31, 0.07);
  const fur = 0xd98c54,
    cream = 0xffefd4,
    rose = 0xf18c80,
    cocoa = 0x472127,
    teal = 0x009d96;
  const shopping = m?.id === "u01-03";
  const trouble = m?.scene === "stop" || m?.scene === "drop";
  part(body, fur, 0, 0.54, 0, 0.415, 0.48, 0.366, 0, smooth);
  part(body, cream, 0, 0.51, 0.199, 0.337, 0.36, 0.204, 0, smooth);
  const tail = joint(body, m ? -0.28 : 0, 0.4, -0.45);
  part(tail, 0xfffafa, 0, 0, 0, 0.246, 0.232, 0.234, 0, smooth);
  for (let i = 0; i < 9; i++) {
    const a = (i * 2 * PI) / 9;
    part(
      tail,
      0xfffcf5,
      0.137 * cos(a),
      0.122 * sin(a),
      -0.044,
      0.128,
      0.124,
      0.139,
    );
  }
  // Knotted scarf with a little carrot-shaped pin.
  part(body, teal, 0, 0.866, 0, 0.461, 0.142, 0.402, 0, smooth);
  part(body, 0x037977, 0, 0.789, 0, 0.443, 0.09, 0.396);
  part(body, teal, -0.22, 0.621, 0.325, 0.092, 0.208, 0.046, -0.35);
  part(body, teal, -0.135, 0.782, 0.386, 0.125, 0.113, 0.079);
  part(body, 0xff761e, -0.135, 0.774, 0.46, 0.046, 0.067, 0.023, -0.29);
  for (const s of [-1, 1])
    part(
      body,
      0x95df55,
      -0.12 + s * 0.016,
      0.845,
      0.46,
      0.015,
      0.036,
      0.013,
      -s * 0.5,
    );
  // Paint a cream blaze, muzzle, and blush directly on the curved face.
  const face = part(
    head,
    fur,
    0,
    0,
    0,
    0.624,
    0.533,
    0.51,
    0,
    new T.SphereGeometry(1, 64, 44),
  );
  const pos = face.getAttribute("position"),
    rgb = face.getAttribute("color");
  const c = new T.Color(),
    base = new T.Color(fur),
    milk = new T.Color(cream),
    pink = new T.Color(0xff7968);
  for (let i = 0; i < pos.count; i++) {
    const x = Math.abs(pos.getX(i)),
      y = pos.getY(i),
      z = pos.getZ(i);
    const border = Math.max(
      -y - 0.12 - 0.11 * x + 0.055 * cos(x * 13),
      0.085 - x - 0.21 * y,
    );
    c.copy(base).lerp(
      milk,
      T.MathUtils.smoothstep(border, -0.037, 0.024) *
        T.MathUtils.smoothstep(z, 0.02, 0.23),
    );
    c.lerp(
      pink,
      Math.exp(-(((x - 0.385) / 0.105) ** 2 + ((y + 0.149) / 0.073) ** 2)) *
        Math.max(0, Math.sign(z)),
    );
    rgb.setXYZ(i, c.r, c.g, c.b);
  }
  part(head, 0xe89e62, -0.069, 0.493, 0.092, 0.055, 0.133, 0.066, 0.81);
  part(head, fur, 0.027, 0.485, 0.08, 0.06, 0.112, 0.08, -0.56);
  part(head, 0x823b39, 0, -0.128, 0.594, 0.057, 0.036, 0.025, 0, smooth);
  part(head, 0xffbba0, -0.012, -0.116, 0.616, 0.018, 0.007, 0.004);
  const mouth = joint(head, 0, -0.221, 0.542);
  part(mouth, cocoa, 0, 0, 0, 0.055, 0.052, 0.02);
  part(mouth, rose, 0, -0.019, 0.013, 0.036, 0.024, 0.012);
  const sides = [-1, 1].map((s) => {
    const ear = joint(head, s * 0.222, 0.337, -0.055);
    part(ear, fur, 0, 0.352, 0, 0.168, 0.475, 0.119, 0, smooth);
    part(ear, cream, 0, 0.355, 0.044, 0.146, 0.425, 0.088, 0, smooth);
    part(ear, rose, 0, 0.38, 0.078, 0.114, 0.363, 0.064, 0, smooth);
    part(ear, 0xffb1a3, 0, 0.32, 0.105, 0.076, 0.272, 0.041, 0, smooth);
    part(head, cream, s * 0.096, -0.171, 0.47, 0.153, 0.127, 0.124, 0, smooth);
    line(
      head,
      cocoa,
      0.011,
      [0, -0.15, 0.594],
      [s * 0.005, -0.194, 0.575],
      [s * 0.051, -0.213, 0.58],
      [s * 0.088, -0.187, 0.595],
    );
    const eye = joint(head, s * 0.244, -0.048, 0.464);
    eye.rotation.y = s * 0.34;
    part(eye, 0x3c1f1e, 0, 0, 0, 0.089, 0.108, 0.053, 0, smooth, glass);
    const pupil = joint(eye);
    part(
      pupil,
      0x994e28,
      0,
      -0.019,
      0.021,
      0.075,
      0.083,
      0.04,
      0,
      smooth,
      glass,
    );
    part(
      pupil,
      0x190f1a,
      0,
      0.009,
      0.032,
      0.072,
      0.084,
      0.04,
      0,
      smooth,
      glass,
    );
    part(
      pupil,
      0xffffff,
      -0.028,
      0.047,
      0.067,
      0.024,
      0.024,
      0.01,
      0,
      undefined,
      shine,
    );
    part(
      pupil,
      white,
      0.029,
      -0.027,
      0.069,
      0.011,
      0.011,
      0.006,
      0,
      undefined,
      shine,
    );
    part(
      head,
      0x995132,
      s * 0.244,
      0.111,
      0.456,
      0.055,
      0.016,
      0.015,
      -s * 0.19,
    );
    for (let j = 0; j < 2; j++)
      line(
        head,
        0x945143,
        0.006,
        [s * 0.385, -0.186 - j * 0.034, 0.364],
        [s * 0.492, -0.18 - j * 0.06, 0.336],
        [s * 0.647, -0.165 - j * 0.096, 0.286],
      );
    const foot = joint(body, s * 0.216, 0.151, 0.113);
    part(foot, cream, 0, 0, 0, 0.184, 0.151, 0.281, 0, smooth);
    part(body, fur, s * 0.274, 0.322, -0.062, 0.201, 0.231, 0.24);
    for (const dx of [-0.05, 0.05])
      part(foot, 0xe4b691, dx, -0.012, 0.272, 0.007, 0.044, 0.008);
    const arm = joint(body, s * 0.341, 0.724, 0.065);
    part(arm, fur, 0, -0.14, 0, 0.111, 0.208, 0.12);
    const paw = joint(arm, 0, -0.307, 0);
    part(paw, cream, 0, 0, 0, 0.125, 0.134, 0.128, 0, smooth);
    part(paw, 0xffab99, 0, -0.028, 0.117, 0.051, 0.05, 0.015);
    for (const j of [-1, 0, 1])
      part(paw, rose, j * 0.045, 0.044, 0.114, 0.016, 0.019, 0.01);
    if (shopping) {
      line(
        paw,
        0x975439,
        0.014,
        [-0.11, -0.151, 0.005],
        [0, -0.015, 0.013],
        [0.11, -0.151, 0.005],
      );
      part(
        paw,
        s < 0 ? amber : 0x68a85e,
        0,
        -0.279,
        0,
        0.148,
        0.151,
        0.123,
        0,
        box,
      );
      part(paw, 0xf6512b, -0.083, -0.135, 0.046, 0.056, 0.058, 0.055);
      part(paw, white, 0.036, -0.243, 0.121, 0.046, 0.048, 0.009);
    }

    return { s, ear, eye, pupil, foot, arm, paw };
  });
  finish();
  function update(t: number, phase: number, look: number, moving = false) {
    const breath = sin(2.6 * t),
      step = moving ? Math.abs(sin(t * 7)) : sin(PI * (phase % 1));
    const reach = Math.max(0, 1 - Math.abs(phase - 1)),
      end = Math.max(0, phase - 2);
    const blink = 1 - 0.97 * Math.exp(-((sin(t + 0.87) * 13) ** 2));
    body.rotation.y = m ? 0.65 + 0.08 * reach : 0;
    body.position.y = step * (moving ? 0.22 : 0.09);
    body.scale.y = 1 + 0.012 * breath;
    head.rotation.set(
      -0.06 + 0.035 * breath + 0.085 * reach,
      m ? -0.42 + 0.22 * look + 0.18 * reach : 0,
      0.056 * cos(1.9 * t) - 0.07 * end,
    );
    tail.position.y = 0.48 + 0.034 * sin(5 * t) + step * 0.056;
    mouth.scale.y = trouble ? 0.4 : 0.65 + end * 0.66;
    for (const { s, ear, eye, pupil, foot, arm, paw } of sides) {
      const flick = Math.max(0, cos(2.7 * t + s * 1.45)) ** 10;
      ear.rotation.z =
        -s *
        ((s < 0 ? 0.42 : 0.18) + 0.14 * step + 0.055 * breath + 0.18 * flick);
      ear.rotation.x = -0.13 + 0.1 * s + 0.25 * step + 0.1 * flick;
      eye.scale.y = blink;
      pupil.position.x = 0.012 * look + 0.008 * reach;
      foot.rotation.x = 0.33 * step;
      const wave = s < 0 && !trouble ? end : 0;
      arm.rotation.set(
        shopping ? -0.34 : -0.95 + 0.16 * breath - 0.32 * step,
        0,
        s *
          (shopping
            ? 0.33
            : 0.18 + (s > 0 ? reach * 1.25 : wave * (1.95 + 0.3 * sin(t * 7)))),
      );
      if (shopping) paw.quaternion.copy(arm.quaternion).invert();
    }
  }
  update(0, 0, 0);
  return { root, update };
}
