import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { frames, hasTiles } from "./StoryTiles";
import { device } from "./devices";
import type { Mission } from "./rules.mjs";

const mix = T.MathUtils.lerp,
  ramp = T.MathUtils.smoothstep;
const paint = (color: number, roughness = 0.43, metalness = 0.05) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
function part(
  g: T.Object3D,
  geo: T.BufferGeometry,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
) {
  const p = new T.Mesh(geo, mat);
  p.position.set(x, y, z);
  p.castShadow = !mat.transparent;
  p.receiveShadow = true;
  g.add(p);
  return p;
}
function box(
  g: T.Object3D,
  w: number,
  h: number,
  d: number,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  r = 0.05,
) {
  return part(g, new RoundedBoxGeometry(w, h, d, 2, r), mat, x, y, z);
}
function disc(g: T.Object3D, r: number, h: number, mat: T.Material, y: number) {
  return part(g, new T.CylinderGeometry(r, r, h, 48), mat, 0, y, 0);
}
function cord(
  g: T.Object3D,
  points: number[][],
  radius: number,
  mat: T.Material,
  segments = 32,
) {
  return part(
    g,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))),
      segments,
      radius,
      8,
    ),
    mat,
    0,
    0,
    0,
  );
}
function print(
  g: T.Object3D,
  word: string,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  ink = "#142f44",
) {
  const el = document.createElement("canvas");
  el.width = Math.round(w * 244);
  el.height = Math.round(h * 244);
  const c = el.getContext("2d")!;
  c.fillStyle = ink;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "900 " + Math.floor(el.height * 0.76) + "px system-ui, sans-serif";
  c.fillText(word, el.width / 2, el.height * 0.5, el.width * 0.96);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const p = part(
    g,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    }),
    x,
    y,
    z,
  );
  p.renderOrder = 3;
  return p;
}
function glow(
  g: T.Object3D,
  color: number,
  size: number,
  x: number,
  y: number,
  z: number,
) {
  const el = document.createElement("canvas");
  el.width = el.height = 128;
  const c = el.getContext("2d")!,
    grad = c.createRadialGradient(64, 64, 1, 64, 64, 63);
  for (const [r, a] of [
    [0, 1],
    [0.12, 0.68],
    [0.32, 0.31],
    [0.7, 0.06],
    [1, 0],
  ])
    grad.addColorStop(r, "rgba(255,255,255," + a + ")");
  c.fillStyle = grad;
  c.fillRect(0, 0, 128, 128);
  const s = new T.Sprite(
    new T.SpriteMaterial({
      color,
      map: new T.CanvasTexture(el),
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  s.scale.setScalar(size);
  s.position.set(x, y, z);
  g.add(s);
  return s;
}
function lamp(m: Mission) {
  const root = new T.Group(),
    gold = paint(0xd79a46, 0.23, 0.79),
    teal = paint(0x12656a, 0.29, 0.33),
    dark = paint(0x1a2e3c),
    ivory = paint(0xffe6ab);
  const foot = paint(0x9b481d);
  disc(root, 0.64, 0.11, dark, 0.07);
  disc(root, 0.71, 0.08, gold, 0.16);
  disc(root, 0.68, 0.31, teal, 0.35);
  disc(root, 0.69, 0.046, gold, 0.51);
  disc(root, 0.59, 0.06, foot, 0.55);
  disc(root, 0.39, 0.11, ivory, 0.632);
  disc(root, 0.32, 0.16, dark, 0.74);
  for (let k = 0; k < 5; k++)
    disc(root, k === 4 ? 0.31 : 0.3, 0.042, gold, 0.695 + k * 0.065);
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    part(
      root,
      new T.SphereGeometry(0.031, 10, 8),
      gold,
      0.68 * Math.sin(a),
      0.35,
      0.68 * Math.cos(a),
    );
  }
  box(root, 0.46, 0.29, 0.09, gold, 0, 0.345, 0.681);
  box(root, 0.39, 0.24, 0.05, dark, 0, 0.345, 0.742, 0.024);
  const digits = ["0", "1"].map((s) =>
    print(root, s, 0.26, 0.25, 0, 0.345, 0.775, "#fff1ad"),
  );
  const switchArm = new T.Group();
  root.add(switchArm);
  switchArm.position.set(-0.58, 0.46, 0.34);
  disc(switchArm, 0.031, 0.34, gold, 0.16);
  part(
    switchArm,
    new T.SphereGeometry(0.105, 24, 12),
    paint(0xe14724, 0.26),
    0,
    0.33,
    0,
  );
  cord(
    root,
    [
      [0.42, 0.26, -0.29],
      [0.93, 0.08, -0.45],
      [0.67, 0.052, -1],
      [-0.31, 0.046, -1.14],
      [-1.08, 0.052, -0.52],
      [-1.7, 0.06, -0.7],
      [-2.9, 0.06, -2.4],
    ],
    0.037,
    dark,
  );
  // Spun glass envelope with a rounded shoulder and the two tungsten leads inside.
  const outline = new T.SplineCurve(
    [
      [0.24, 0.91],
      [0.27, 1.12],
      [0.41, 1.34],
      [0.593, 1.62],
      [0.635, 1.89],
      [0.55, 2.16],
      [0.34, 2.35],
      [0.13, 2.414],
      [0, 2.425],
    ].map(([x, y]) => new T.Vector2(x, y)),
  );
  const globe = new T.LatheGeometry(outline.getPoints(52), 60);
  const glass = new T.MeshPhysicalMaterial({
    color: 0xb5e5fd,
    roughness: 0.12,
    metalness: 0.07,
    clearcoat: 1,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    envMapIntensity: 2.1,
  });
  const shell = part(root, globe, glass, 0, 0, 0);
  shell.renderOrder = 2;
  const edge = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}",
    fragmentShader:
      "varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);gl_FragColor=vec4(.62,.89,1.,.64*f);}",
  });
  part(root, globe, edge, 0, 0, 0).renderOrder = 3;
  const glint = new T.MeshBasicMaterial({
    color: 0xfff8da,
    transparent: true,
    opacity: 0.73,
    depthWrite: false,
  });
  cord(
    root,
    [
      [-0.51, 2.05, 0.29],
      [-0.45, 2.15, 0.31],
      [-0.36, 2.235, 0.307],
      [-0.24, 2.3, 0.299],
    ],
    0.023,
    glint,
  ).renderOrder = 4;
  cord(
    root,
    [
      [0.516, 1.58, 0.237],
      [0.572, 1.7, 0.214],
      [0.59, 1.81, 0.219],
    ],
    0.011,
    glint,
  ).renderOrder = 4;
  const metal = paint(0x975430, 0.39, 0.64);
  disc(root, 0.126, 0.39, metal, 1.13);
  for (const side of [-1, 1])
    cord(
      root,
      [
        [side * 0.046, 1.17, 0],
        [side * 0.093, 1.405, 0],
        [side * 0.257, 1.6, 0],
        [side * 0.266, 1.97, 0],
      ],
      0.016,
      metal,
    );
  const wire = paint(0xee8c33);
  wire.emissive.set(0xffbc48);
  const coil = Array.from({ length: 93 }, (_, i) => {
    const p = i / 92;
    return [
      -0.266 + 0.532 * p,
      1.97 + 0.046 * Math.sin(p * 20 * Math.PI) - 0.113 * Math.sin(p * Math.PI),
      0.044 * Math.cos(p * 20 * Math.PI),
    ];
  });
  cord(root, coil, 0.014, wire, 140);
  const shine = glow(root, 0xffaa32, 3.2, 0, 1.86, 0.05);
  const core = glow(root, 0xffde77, 1.43, 0, 1.88, 0.055);
  const bulb = new T.PointLight(0xffac45, 0, 5, 1.75);
  bulb.position.set(-0.38, 1.85, 0.5);
  root.add(bulb);
  const slug = glow(root, 0xffde66, 0.58, 0, 0.34, 0.788);
  return {
    root,
    update(t: number, phase: number) {
      const start = m.id === "u01-01" ? 1.24 : 0.33;
      const on =
        ramp(phase, start, start + 0.61) *
        (m.id === "u01-01" ? 1 : 1 - ramp(phase, 2.33, 2.88));
      const level = on * (1 + 0.023 * Math.sin(t * 6));
      digits[0].visible = on < 0.5;
      digits[1].visible = !digits[0].visible;
      switchArm.rotation.z = mix(1.06, 0.04, on);
      shine.material.opacity = 0.82 * level;
      core.material.opacity = level;
      slug.material.opacity = on * 0.3;
      wire.emissiveIntensity = 0.085 + level * 9;
      glass.emissive.set(0xffb537);
      glass.emissiveIntensity = level * 0.69;
      bulb.intensity = 9.5 * level;
    },
  };
}
function consoleBody(root: T.Group, accent: number) {
  const brass = paint(0xf3b85b, 0.26, 0.78),
    black = paint(0x14273c, 0.4, 0.42),
    trim = paint(accent, 0.29, 0.24);
  for (const x of [-0.74, 0.74]) {
    box(root, 0.42, 0.17, 0.72, black, x, 0.09, 0);
    box(root, 0.23, 0.68, 0.34, brass, x, 0.45, 0);
  }
  box(root, 2.31, 1.91, 0.7, trim, 0, 1.38, 0, 0.18);
  box(root, 2.22, 1.8, 0.19, brass, 0, 1.4, 0.315, 0.092);
  box(root, 2.12, 1.69, 0.19, black, 0, 1.4, 0.357, 0.09);
  for (let i = 0; i < 3; i++)
    box(
      root,
      0.2,
      0.11,
      0.23,
      i ? trim : brass,
      0.34 + i * 0.235,
      2.35,
      0,
      0.04,
    );
  for (const x of [-0.96, 0.96])
    for (const y of [0.66, 2.14]) {
      const screw = part(
        root,
        new T.CylinderGeometry(0.045, 0.045, 0.025, 16),
        brass,
        x,
        y,
        0.456,
      );
      screw.rotation.x = Math.PI / 2;
      box(root, 0.052, 0.01, 0.01, black, x, y, 0.473).rotation.z = 0.54;
    }
}
function tiles(m: Mission) {
  const root = new T.Group();
  consoleBody(
    root,
    [0x21787a, 0xa6523f, 0x5062ad, 0xd39b34][Number(m.id.slice(-2)) % 4],
  );
  const inlay = paint(0x38566c),
    light = paint(0x83edce),
    honey = paint(0xffdb75);
  for (const mat of [light, honey]) {
    mat.emissive.copy(mat.color);
    mat.emissiveIntensity = 0.36;
  }
  const pages = frames[m.id].map((frame) => {
    const row = frame.split(" "),
      cols =
        row.length <= 4
          ? row.length
          : row.length > 8
            ? 4
            : Math.ceil(row.length / 2);
    const lines = Math.ceil(row.length / cols),
      w = 1.92 / cols,
      h = 1.38 / lines;
    const page = new T.Group();
    root.add(page);
    page.position.set(0, 1.405, 0.47);
    row.forEach((token, i) => {
      const x = ((i % cols) - (cols - 1) / 2) * w,
        y = ((lines - 1) / 2 - Math.floor(i / cols)) * h;
      const dim = ["0", "○", "□", "×"].includes(token);
      box(
        page,
        w - 0.036,
        Math.min(h, 0.83) - 0.045,
        0.085,
        dim ? inlay : i % 2 ? honey : light,
        x,
        y,
        0.015,
      );
      print(
        page,
        token,
        w - 0.076,
        Math.min(h - 0.04, 0.67),
        x,
        y,
        0.06,
        dim ? "white" : "#0c2437",
      );
    });
    return page;
  });
  return {
    root,
    update(_t: number, phase: number) {
      const current = Math.round(phase);
      pages.forEach((page, i) => {
        page.visible = i === current;
        if (!page.visible) return;
        page.rotation.x = (phase - i) * 1.5;
        page.position.z = 0.48 + Math.abs(phase - i) * 1.04;
      });
    },
  };
}
function network(m: Mission) {
  const root = new T.Group(),
    failed = m.scene === "drop",
    repair = m.scene === "repair";
  consoleBody(root, failed ? 0xb34d36 : repair ? 0xda9134 : 0x147979);
  const cable = paint(0x339a9a),
    copper = paint(0xe2a057, 0.33, 0.67);
  const ys = Number(m.id.slice(-2)) % 2 ? [1.1, 1.84, 1.1] : [1.75, 1.06, 1.75];
  const nodes = ys.map((y, i) => {
    const x = (i - 1) * 0.72,
      led = paint(0xc5fff2);
    box(root, 0.46, 0.46, 0.19, copper, x, y, 0.505, 0.075);
    box(root, 0.375, 0.375, 0.1, paint(0x20344a), x, y, 0.62, 0.06);
    part(root, new T.SphereGeometry(0.102, 20, 10), led, x, y, 0.68);
    return led;
  });
  const paths = ys.slice(0, 2).map((y, i) => {
    const x = (i - 1) * 0.72;
    const points = [
      [x, y, 0.56],
      [x + 0.32, y, 0.56],
      [x + 0.4, ys[i + 1], 0.56],
      [x + 0.72, ys[i + 1], 0.56],
    ];
    cord(root, points, 0.065, cable);
    return new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z + 0.21)),
    );
  });
  const packet = new T.Group();
  root.add(packet);
  box(packet, 0.36, 0.255, 0.087, paint(0xffedba), 0, 0, 0, 0.025);
  cord(
    packet,
    [
      [-0.15, 0.097, 0.047],
      [0, -0.015, 0.047],
      [0.15, 0.097, 0.047],
    ],
    0.013,
    paint(0xc35b2e),
  );
  const pulse = glow(packet, 0xffbd51, 0.76, 0, 0, -0.055);
  const stop = print(root, "×", 0.56, 0.51, 0.38, 1.47, 0.77, "#ff784d");
  return {
    root,
    update(t: number, phase: number) {
      const stuck = (failed && phase >= 1.55) || (repair && phase < 1.52);
      const p = failed
        ? Math.min(1, phase * 0.83)
        : repair
          ? Math.max(0, (phase - 1.49) * 1.32)
          : phase * (2 / 3);
      const path = p < 1 ? 0 : 1;
      paths[path].getPointAt(Math.min(1, p - path), packet.position);
      packet.position.y += 0.05 * Math.sin(t * 3);
      pulse.material.opacity = 0.6 + 0.22 * Math.cos(t * 5);
      stop.visible = stuck;
      nodes.forEach((led, i) => {
        led.emissive.set(stuck && i === 1 ? 0xff230e : 0x29ffd4);
        led.emissiveIntensity = stuck && i === 1 ? 2 : p >= i ? 1.4 : 0.01;
        led.color.set(p >= i ? 0x7dcfc5 : 0x233339);
      });
    },
  };
}
function lights(mask: boolean) {
  const root = new T.Group();
  consoleBody(root, 0x6f58a4);
  const leds = [0, 1, 2].map((i) => {
    const x = (i - 1) * 0.64;
    const led = paint(0xffde82);
    led.emissive.set(0xffa41b);
    part(root, new T.SphereGeometry(0.219, 24, 16), led, x, 1.53, 0.48);
    print(
      root,
      String((mask ? [1, 1, 0] : [4, 2, 1])[i]),
      0.34,
      0.31,
      x,
      0.94,
      0.46,
      "#f3edcf",
    );
    return led;
  });
  const cover = box(root, 0.58, 0.55, 0.084, paint(0x345066), 0, 1.53, 0.75);
  return {
    root,
    update(_t: number, phase: number) {
      cover.visible = mask;
      cover.position.y = 2.2 - 0.67 * ramp(phase, 1, 2);
      leds.forEach((mat, i) => {
        const on = mask ? i !== 2 : i !== 1 && phase >= 1.5;
        mat.emissiveIntensity = on ? 2 : 0;
        mat.color.set(on ? 0xfcc34a : 0x2e4551);
      });
    },
  };
}
export function apparatus(m: Mission) {
  if (hasTiles(m.id)) return tiles(m);
  if (["route", "drop", "repair"].includes(m.scene)) return network(m);
  if (m.id === "u01-07" || m.id === "u01-08") return lights(m.id === "u01-07");
  if (m.scene === "switch") return lamp(m);
  return device(m);
}
