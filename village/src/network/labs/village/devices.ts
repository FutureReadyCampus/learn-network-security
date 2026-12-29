import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Mission } from "./rules.mjs";

const pi = Math.PI,
  cream = 0xffecc2,
  brass = 0xf0ad47,
  ink = 0x142d3e,
  jade = 0x0f8380,
  vermilion = 0xe44328;
const ramp = (v: number, from: number, to: number) =>
  T.MathUtils.smoothstep(v, from, to);
type Surface = T.Material | number;
type Frame = (seconds: number, phase: number) => void;

function paint(draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const c = canvas.getContext("2d")!;
  c.scale(1.5, 1.5);
  draw(c);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function dialTexture(c: CanvasRenderingContext2D) {
  c.translate(128, 128);
  const g = c.createRadialGradient(0, 0, 45, 0, 0, 128);
  g.addColorStop(0, "#fffdf0");
  g.addColorStop(0.82, "#ffebba");
  g.addColorStop(1, "#b98445");
  c.fillStyle = g;
  c.fillRect(-128, -128, 256, 256);
  c.fillStyle = "#183545";
  c.font = "900 27px system-ui";
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = 0; i < 60; i++) {
    const a = (i * pi) / 30;
    c.save();
    c.rotate(a);
    c.fillRect(-1.8, -117, i % 5 ? 2 : 4, i % 5 ? 6 : 12);
    c.restore();
    if (!(i % 5))
      c.fillText(String(i / 5 || 12), Math.sin(a) * 86, -Math.cos(a) * 86);
  }
}

function letterTexture(c: CanvasRenderingContext2D) {
  c.fillStyle = "#fff3cd";
  c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "#cba376";
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(128, 142);
  c.lineTo(256, 0);
  c.stroke();
  c.fillStyle = "#db4439";
  c.beginPath();
  c.arc(128, 136, 23, 0, 2 * pi);
  c.fill();
  c.strokeStyle = "#ffba65";
  c.lineWidth = 3;
  c.stroke();
  c.fillStyle = "#9d7444";
  c.fillRect(14, 215, 92, 5);
  c.fillRect(14, 229, 64, 5);
}

export function device(m: Mission) {
  const root = new T.Group();
  const pigments = new Map<number, T.MeshStandardMaterial>();
  const sphere = new T.SphereGeometry(1, 18, 12);
  const drum = new T.CylinderGeometry(1, 1, 1, 32);
  const tint = [0xda4b34, 0x13868d, 0x2c6185, 0x6856a1, 0xd86227][
    (Number(m.id.slice(1, 3)) + Number(m.id.slice(-2))) % 5
  ];
  const material = (s: Surface) => {
    if (typeof s !== "number") return s;
    if (!pigments.has(s))
      pigments.set(
        s,
        new T.MeshStandardMaterial({
          color: s,
          roughness: s === brass ? 0.27 : 0.43,
          metalness: s === brass ? 0.54 : 0.05,
        }),
      );
    return pigments.get(s)!;
  };
  const group = (p: T.Group, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  };
  function shape(
    p: T.Group,
    geo: T.BufferGeometry,
    s: Surface,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new T.Mesh(geo, material(s));
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    p.add(mesh);
    return mesh;
  }
  function box(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    s: Surface,
    r = 0.035,
  ) {
    return shape(
      p,
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      s,
      x,
      y,
      z,
    );
  }
  function ball(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    s: Surface,
  ) {
    const o = shape(p, sphere, s, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function cyl(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    s: Surface,
    front = false,
  ) {
    const o = shape(p, drum, s, x, y, z);
    o.scale.set(r, h, r);
    if (front) o.rotation.x = pi / 2;
    return o;
  }
  function ring(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    s: Surface,
  ) {
    return shape(p, new T.TorusGeometry(r, width, 8, 36), s, x, y, z);
  }
  function decal(
    p: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    map: T.Texture,
  ) {
    const o = shape(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({ map, roughness: 0.72 }),
      x,
      y,
      z,
    );
    o.castShadow = false;
    return o;
  }
  function dial(p: T.Group, x: number, y: number, z: number, r: number) {
    cyl(p, x, y, z, r, 0.16, brass, true);
    const face = shape(
      p,
      new T.CircleGeometry(r * 0.94, 48),
      new T.MeshStandardMaterial({ map: paint(dialTexture) }),
      x,
      y,
      z + 0.082,
    );
    face.castShadow = false;
    ring(p, x, y, z + 0.086, r * 0.94, r * 0.054, brass);
    const hour = group(p, x, y, z + 0.1),
      minute = group(p, x, y, z + 0.13);
    box(hour, 0, 0.28 * r, 0, r * 0.12, r * 0.64, 0.025, ink);
    box(minute, 0, 0.4 * r, 0, r * 0.07, r * 0.87, 0.022, vermilion);
    ball(p, x, y, z + 0.153, 0.095 * r, 0.095 * r, 0.025, brass);
    return (hours: number) => {
      hour.rotation.z = (-hours * pi) / 6;
      minute.rotation.z = -hours * 2 * pi;
    };
  }
  function lamp(p: T.Group, x: number, y: number, z: number, r: number) {
    cyl(p, x, y, z, r * 1.27, 0.075, ink, true);
    ring(p, x, y, z + 0.045, r * 1.06, r * 0.115, brass);
    const lens = new T.MeshStandardMaterial({
      color: 0x204853,
      emissive: 0x2aff82,
      roughness: 0.19,
    });
    ball(p, x, y, z + 0.035, r, r, 0.72 * r, lens);
    return (v: number, blocked = false) => {
      lens.emissive.setHex(blocked ? 0xff3126 : 0x40ff82);
      lens.emissiveIntensity = v * 1.65;
    };
  }
  function footstand(top: number) {
    cyl(root, 0, 0.08, 0, 0.68, 0.16, ink);
    cyl(root, 0, 0.17, 0, 0.57, 0.055, brass);
    cyl(root, 0, top / 2, 0, 0.195, top, jade);
    cyl(root, 0, top - 0.05, 0, 0.26, 0.12, brass);
  }

  // Entrance opens only after both ticket and clock have changed.
  function gate(): Frame {
    const zoo = m.id === "u01-04",
      staysClosed = m.scene === "stop";
    const enamel = zoo ? 0xd64b27 : tint;
    const leaves: T.Group[] = [];
    for (const side of [-1, 1]) {
      const x = side * 0.925;
      box(root, x, 1, 0, 0.33, 2, 0.43, cream, 0.06);
      box(root, x, 0.2, 0, 0.47, 0.4, 0.56, jade, 0.065);
      box(root, x, 0.42, 0, 0.43, 0.075, 0.5, brass);
      box(root, x, 1.73, 0, 0.41, 0.14, 0.5, jade);
      ball(root, x, 2.19, 0, 0.105, 0.135, 0.105, brass);
      const door = group(root, side * 0.765, 0.085, 0);
      leaves.push(door);
      for (let i = 0; i < 5; i++) {
        const px = -side * (0.073 + i * 0.15),
          h = 1.08 + 0.07 * i;
        box(door, px, h / 2, 0, 0.092, h, 0.12, ink);
        ball(door, px, h, 0.0, 0.055, 0.085, 0.055, brass);
      }
      box(door, -side * 0.38, 0.17, 0.01, 0.77, 0.24, 0.16, jade);
      box(door, -side * 0.38, 0.92, 0.014, 0.77, 0.09, 0.17, jade);
      ball(door, -side * 0.65, 0.73, 0.09, 0.057, 0.058, 0.054, brass);
    }
    box(root, 0, 1.965, 0, 2.39, 0.4, 0.55, enamel, 0.13);
    box(root, 0, 1.8, 0, 2.3, 0.065, 0.56, brass);
    for (const side of [-1, 1]) {
      const x = side * 0.605;
      if (zoo) {
        ball(root, x, 1.96, 0.295, 0.092, 0.063, 0.035, cream);
        for (let j = -1; j <= 1; j++)
          ball(
            root,
            x + j * 0.08,
            2.047 - Math.abs(j) * 0.019,
            0.292,
            0.032,
            0.036,
            0.021,
            cream,
          );
        ball(root, side * 0.276, 2.322, 0.265, 0.105, 0.105, 0.07, brass);
      } else box(root, x, 1.99, 0.287, 0.238, 0.043, 0.047, cream);
    }
    const time = dial(root, 0, 2.028, 0.345, 0.389);
    const admitted = lamp(root, -0.932, 1.98, 0.312, 0.101),
      ready = lamp(root, 0.932, 1.98, 0.312, 0.101);
    box(root, -0.926, 1.14, 0.255, 0.306, 0.47, 0.14, ink, 0.045);
    box(root, -0.926, 1.16, 0.331, 0.255, 0.055, 0.04, brass);
    const pass = group(root);
    box(pass, 0, 0, 0, 0.39, 0.245, 0.045, 0xffc73c);
    box(pass, 0.087, 0, 0.024, 0.052, 0.223, 0.01, ink, 0);
    box(pass, -0.061, 0.05, 0.024, 0.156, 0.04, 0.01, cream, 0);
    return (_, phase) => {
      const hasPass = ramp(phase, 0.3, 1);
      const opening = ramp(phase, 2, 3);
      pass.position.set(
        -1.07 + 0.144 * hasPass,
        0.69 + 0.463 * hasPass,
        0.554 - 0.17 * hasPass,
      );
      pass.rotation.z = -0.37 * (1 - hasPass);
      pass.scale.setScalar(1 - ramp(phase, 1, 1.38));
      pass.visible = phase < 1.38;
      admitted(hasPass, staysClosed);
      ready(ramp(phase, 1.8, 2.08), staysClosed);
      time(7 + ramp(phase, 1, 2));
      leaves.forEach((d, i) => {
        d.rotation.y =
          (i ? -1 : 1) *
          (staysClosed ? 0.075 * Math.sin(opening * 2 * pi) : opening * 1.36);
      });
    };
  }

  function porch(): Frame {
    const wood = paint((c) => {
      c.fillStyle = "#157878";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 8; i++) {
        c.fillStyle = "#194b51";
        c.fillRect(i * 32, 0, 2, 256);
        c.fillStyle = "#ffffff30";
        c.fillRect(i * 32 + 2, 0, 1, 256);
        for (let j = 1; j < 6; j++) {
          c.beginPath();
          c.moveTo(32 * i + 5 * j, 0);
          c.bezierCurveTo(
            i * 32 + 5 * j - 6,
            91,
            i * 32 + 5 * j + 6,
            180,
            i * 32 + 5 * j,
            256,
          );
          c.strokeStyle = "#ffffff15";
          c.stroke();
        }
      }
    });
    box(root, 0, 0.082, 0.052, 2.12, 0.158, 1.13, 0x657686, 0.066);
    box(root, 0, 0.21, 0.011, 1.95, 0.133, 0.84, 0xad9487);
    box(root, 0, 1.245, -0.13, 1.84, 2.13, 0.46, 0xcd6844, 0.08);
    box(root, 0, 1.142, 0.121, 1.386, 1.99, 0.18, cream);
    box(
      root,
      0,
      1.135,
      0.196,
      1.198,
      1.787,
      0.098,
      new T.MeshStandardMaterial({ map: wood }),
    );
    const glass = new T.MeshStandardMaterial({
      color: 0x215065,
      emissive: 0xffa83d,
      emissiveIntensity: 0.17,
    });
    cyl(root, 0, 1.36, 0.25, 0.31, 0.078, glass, true);
    ring(root, 0, 1.36, 0.315, 0.301, 0.04, brass);
    box(root, 0, 1.36, 0.31, 0.55, 0.036, 0.039, cream);
    box(root, 0, 1.36, 0.31, 0.036, 0.55, 0.04, cream);
    ball(root, 0.444, 0.922, 0.316, 0.082, 0.082, 0.082, brass);
    box(root, -0.812, 0.972, 0.149, 0.148, 0.29, 0.12, ink);
    cyl(root, -0.812, 0.983, 0.224, 0.046, 0.045, cream, true);
    const sensor = lamp(root, -0.8, 1.53, 0.15, 0.081);
    box(root, 0, 2.31, 0, 2.15, 0.246, 1.07, 0x264864, 0.07);
    box(root, 0, 2.207, 0.01, 2.17, 0.086, 1.07, brass);
    cyl(root, 0, 2.156, 0.348, 0.113, 0.125, ink);
    const bulb = new T.MeshStandardMaterial({
      color: 0xa5bac7,
      emissive: 0xffcf72,
      roughness: 0.18,
    });
    ball(root, 0, 1.969, 0.35, 0.144, 0.168, 0.144, bulb);
    cyl(root, 0, 1.8, 0.35, 0.112, 0.065, brass);
    const radiance = new T.PointLight(0xffbc60, 0, 4.55, 1.85);
    radiance.position.set(-0.32, 1.83, 0.79);
    root.add(radiance);
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: paint((c) => {
          const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
          g.addColorStop(0, "#fff8ca");
          g.addColorStop(0.28, "#ffba4066");
          g.addColorStop(1, "#f98b0c00");
          c.fillStyle = g;
          c.fillRect(0, 0, 256, 256);
        }),
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    glow.scale.setScalar(1.43);
    glow.position.set(0, 1.972, 0.53);
    root.add(glow);
    return (_, phase) => {
      const on = ramp(phase, 2.1, 2.58);
      sensor(ramp(phase, 1.5, 2));
      radiance.intensity = on * 6.2;
      bulb.emissiveIntensity = on * 3;
      glow.material.opacity = on * 0.92;
      glass.emissiveIntensity = 0.17 + on * 0.28;
    };
  }

  function mailbox(): Frame {
    footstand(0.77);
    box(root, 0, 1.43, 0, 1.56, 1.55, 0.9, vermilion, 0.235);
    box(root, 0, 0.76, 0, 1.65, 0.16, 0.95, ink, 0.07);
    box(root, 0, 0.91, 0, 1.56, 0.064, 0.914, brass);
    box(root, 0, 1.238, 0.45, 1.08, 0.411, 0.035, 0xb02b1e);
    decal(root, 0, 1.24, 0.477, 0.433, 0.277, paint(letterTexture));
    cyl(root, 0.398, 1.24, 0.492, 0.065, 0.049, brass, true);
    box(root, 0.398, 1.24, 0.523, 0.023, 0.069, 0.015, ink, 0);
    box(root, 0, 1.717, 0.446, 1.187, 0.288, 0.077, brass, 0.036);
    box(root, 0, 1.717, 0.493, 1.073, 0.184, 0.02, ink, 0.01);
    box(root, 0, 1.88, 0.486, 1.307, 0.094, 0.311, 0xb92e1a, 0.042).rotation.x =
      0.17;
    const signal = lamp(root, 0, 2.04, 0.412, 0.084);
    const flag = group(root, 0.79, 1.44, 0);
    cyl(flag, 0, 0, 0, 0.109, 0.152, brass).rotation.z = pi / 2;
    box(flag, 0, 0.385, 0, 0.075, 0.78, 0.073, ink);
    box(flag, 0.155, 0.761, 0, 0.465, 0.25, 0.072, brass);
    const env = group(root);
    box(env, 0, 0, 0, 0.85, 0.49, 0.039, cream, 0.016);
    decal(env, 0, 0, 0.021, 0.832, 0.478, paint(letterTexture));
    const reply = /답|돌아|대답/.test(m.beats.slice(2).join(" "));
    return (_, phase) => {
      const incoming = ramp(phase, 0, 1),
        send = ramp(phase, 1, 2),
        back = reply ? ramp(phase, 2, 3) : 0;
      env.position.set(
        -0.755 * (1 - incoming) - back * 0.6,
        1.06 + 0.59 * incoming + 0.068 * send - 0.63 * back,
        0.683 + 0.128 * incoming - 0.62 * send + 0.64 * back,
      );
      env.rotation.x = -(send - back) * pi * 0.5;
      env.rotation.z = 0.19 * (1 - incoming) - back * 0.18;
      env.visible = send < 1 || back > 0;
      flag.rotation.x = 1.56 * (1 - send);
      signal(send);
    };
  }

  function alarm(): Frame {
    for (const s of [-1, 1]) {
      box(
        root,
        s * 0.507,
        0.216,
        0,
        0.176,
        0.483,
        0.301,
        brass,
        0.066,
      ).rotation.z = -s * 0.38;
      const bell = group(root, s * 0.567, 1.997, 0);
      bell.rotation.z = -s * 0.52;
      cyl(bell, 0, -0.092, 0, 0.048, 0.4, brass);
      ball(bell, 0, 0.106, 0, 0.367, 0.253, 0.272, tint);
      cyl(bell, 0, 0.068, 0, 0.375, 0.065, brass);
      ball(bell, 0, 0.366, 0, 0.062, 0.062, 0.062, brass);
    }
    ring(root, 0, 2.119, 0, 0.303, 0.036, brass);
    const hammer = group(root, 0, 1.937, 0.118);
    cyl(hammer, 0, 0.128, 0, 0.022, 0.29, ink);
    box(hammer, 0, 0.278, 0, 0.272, 0.127, 0.158, brass);
    cyl(root, 0, 1.135, 0, 0.915, 0.53, tint, true);
    ring(root, 0, 1.135, 0.24, 0.815, 0.084, tint);
    const time = dial(root, 0, 1.135, 0.272, 0.813);
    return (t, phase) => {
      const f = ramp(phase, 0, m.id === "u06-06" ? 1 : 3);
      time(m.id === "u06-06" ? 10 + f : 9 + f / 12);
      hammer.rotation.z = Math.sin(t * 24) * 0.44 * Math.sin(f * pi);
    };
  }

  function ledger(): Frame {
    footstand(0.698);
    box(root, 0, 1.313, -0.19, 2.066, 1.732, 0.328, tint, 0.117);
    box(root, 0, 1.303, 0.012, 1.955, 1.572, 0.161, brass, 0.048);
    const page = paint((c) => {
      c.fillStyle = "#fff1cd";
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = "#d44232";
      c.fillRect(24, 16, 136, 17);
      for (let i = 0; i < 5; i++) {
        const y = 59 + i * 39;
        c.fillStyle = ["#e28836", "#27a5a4", "#684d93", "#5391ab", "#c14625"][
          i
        ];
        c.beginPath();
        c.arc(38, y, 11, 0, pi * 2);
        c.fill();
        c.fillStyle = "#3b5359";
        c.fillRect(63, y - 7, 70 + ((i * 29) % 80), 6);
        c.fillStyle = "#a88456";
        c.fillRect(63, y + 4, 133 - ((i * 31) % 77), 4);
        c.fillStyle = "#dcbc8a";
        c.fillRect(23, y + 17, 211, 1);
      }
    });
    const pages = [-1, 1].map((side) => {
      const p = group(root, side * 0.454, 1.285, 0.167);
      box(p, 0, 0, 0, 0.901, 1.452, 0.158, cream, 0.035);
      decal(p, 0, 0, 0.081, 0.873, 1.428, page);
      box(
        p,
        0.262,
        0.646,
        0.09,
        0.107,
        0.251,
        0.022,
        side === -1 ? jade : vermilion,
        0.01,
      );
      p.rotation.y = side * -0.079;
      return p;
    });
    const copy = m.scene === "copy";
    const glass = group(root);
    if (!copy) {
      ring(glass, 0, 0, 0, 0.365, 0.053, brass);
      cyl(
        glass,
        0,
        0,
        0,
        0.353,
        0.028,
        new T.MeshStandardMaterial({
          color: 0x85f5ff,
          transparent: true,
          opacity: 0.23,
          roughness: 0.12,
        }),
        true,
      ).castShadow = false;
      const handle = group(glass);
      handle.rotation.z = 0.594;
      cyl(handle, 0, -0.498, 0, 0.07, 0.22, brass);
      cyl(handle, 0, -0.749, 0, 0.104, 0.423, ink);
      cyl(handle, 0, -0.948, 0, 0.107, 0.052, brass);
    }
    return (t, phase) => {
      const move = ramp(phase, 0.47, 2.81);
      if (copy) {
        pages[1].position.set(
          -0.45 + 0.904 * move,
          1.285 + 0.411 * Math.sin(move * pi),
          0.167 + 0.26 * (1 - move),
        );
        pages[1].rotation.z = Math.sin(move * pi) * -0.16;
      } else
        glass.position.set(
          -0.45 + 0.873 * move,
          1.733 - 0.544 * move + 0.054 * Math.sin(t * 3),
          0.462,
        );
    };
  }

  function receiver(): Frame {
    const music = m.scene === "music";
    for (const s of [-1, 1]) {
      box(root, s * 0.744, 0.244, 0, 0.17, 0.527, 0.343, ink).rotation.z =
        -s * 0.266;
      cyl(root, s * 0.237, 2.073, -0.196, 0.02, 0.916, brass).rotation.z =
        -s * 0.547;
      ball(root, s * 0.477, 2.467, -0.196, 0.058, 0.058, 0.058, brass);
    }
    ball(root, 0, 1.727, -0.197, 0.225, 0.197, 0.194, ink);
    box(root, 0, 1.075, 0, 2.348, 1.464, 0.849, tint, 0.177);
    box(root, -0.218, 1.075, 0.427, 1.702, 1.115, 0.162, ink, 0.08);
    box(root, -0.218, 1.075, 0.513, 1.535, 0.928, 0.035, 0x143746, 0.016);
    const knob = group(root, 0.848, 1.33, 0.487);
    cyl(knob, 0, 0, 0, 0.192, 0.157, ink, true);
    cyl(knob, 0, 0, 0.086, 0.143, 0.049, cream, true);
    box(knob, 0, 0.069, 0.117, 0.025, 0.116, 0.014, vermilion);
    for (let j = 0; j < 6; j++)
      box(root, 0.849, 0.648 + 0.061 * j, 0.429, 0.308, 0.036, 0.033, ink);
    const status = lamp(root, 0.853, 1.625, 0.439, 0.055);
    const panel = group(root, -0.218, 1.075, 0.549);
    const bars: T.Mesh[] = [];
    if (music) {
      for (let i = 0; i < 13; i++)
        bars.push(
          box(
            panel,
            (i - 6) * 0.102,
            0,
            0,
            0.073,
            1,
            0.041,
            new T.MeshBasicMaterial({ color: i % 4 ? 0x5bffbf : 0xffce43 }),
          ),
        );
    } else {
      const picture = paint((c) => {
        const sky = c.createLinearGradient(0, 0, 0, 256);
        sky.addColorStop(0, "#69c6ee");
        sky.addColorStop(1, "#fff2cc");
        c.fillStyle = sky;
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = "#f8d674";
        c.beginPath();
        c.arc(211, 49, 26, 0, pi * 2);
        c.fill();
        c.fillStyle = "#4daa88";
        c.beginPath();
        c.ellipse(55, 241, 242, 82, 0, 0, pi * 2);
        c.fill();
        c.fillStyle = "#78bf51";
        c.beginPath();
        c.ellipse(205, 252, 191, 77, 0, 0, pi * 2);
        c.fill();
      });
      decal(panel, 0, 0, 0, 1.449, 0.838, picture);
      const story = m.beats.join(" ");
      if (/고양이|동물|호랑이|강아지|인형|펭귄|코끼리/.test(story)) {
        const fur = /코끼리/.test(story)
          ? 0x7c91ac
          : /펭귄/.test(story)
            ? ink
            : 0xf79827;
        for (const s of [-1, 1]) {
          ball(panel, s * 0.251, 0.194, 0.055, 0.124, 0.132, 0.081, fur);
          ball(panel, s * 0.251, 0.194, 0.101, 0.087, 0.087, 0.057, cream);
          ball(panel, s * 0.117, -0.051, 0.148, 0.142, 0.149, 0.037, cream);
          ball(panel, s * 0.117, -0.016, 0.188, 0.039, 0.056, 0.018, ink);
        }
        ball(panel, 0, 0, 0.068, 0.32, 0.284, 0.101, fur);
        ball(panel, 0, -0.121, 0.179, 0.056, 0.041, 0.027, ink);
        if (/호랑이/.test(story))
          for (const s of [-1, 0, 1])
            ball(panel, s * 0.08, 0.187, 0.144, 0.02, 0.064, 0.012, ink);
        if (/코끼리/.test(story))
          cyl(panel, 0, -0.208, 0.195, 0.066, 0.263, fur);
      } else {
        const symbol = /사과/.test(story)
          ? "7"
          : /책|동화/.test(story)
            ? "가"
            : "▶";
        const title = paint((c) => {
          c.fillStyle = "#183b4a";
          c.textAlign = "center";
          c.font = "900 169px sans-serif";
          c.fillText(symbol, 128, 193);
        });
        const label = decal(panel, 0, 0, 0.009, 0.736, 0.736, title);
        label.material.transparent = true;
      }
    }
    return (t, phase) => {
      const v = ramp(phase, 0.47, 2.72);
      const show = ramp(phase, 0.5, 2.19);
      status(v);
      knob.rotation.z = 1 - v * 2.42;
      panel.scale.y = 0.016 + 0.984 * show;
      panel.visible = show > 0.01;
      bars.forEach((b, i) => {
        b.scale.y = 0.073 + 0.31 * (1 + Math.sin(i * 1.77 + 6 * t));
      });
    };
  }

  function swing(): Frame {
    for (const s of [-1, 1]) {
      for (const d of [-1, 1]) {
        cyl(root, s * 0.943, 1.103, d * 0.248, 0.062, 2.246, jade).rotation.x =
          -d * 0.219;
        cyl(root, s * 0.943, 0.071, d * 0.481, 0.111, 0.142, brass);
      }
      ball(root, s * 0.943, 2.19, 0, 0.131, 0.131, 0.131, vermilion);
    }
    box(root, 0, 2.19, 0, 2.336, 0.157, 0.157, brass, 0.065);
    const seat = group(root, 0, 2.19, 0);
    for (const s of [-1, 1]) {
      cyl(seat, s * 0.456, -0.787, 0, 0.028, 1.574, cream);
      ring(seat, s * 0.456, 0, 0, 0.094, 0.022, ink).rotation.y = pi / 2;
      cyl(seat, s * 0.456, -1.523, 0, 0.055, 0.091, brass);
    }
    box(seat, 0, -1.65, 0, 1.162, 0.168, 0.546, vermilion, 0.076);
    box(seat, 0, -1.353, -0.217, 1.162, 0.53, 0.112, vermilion);
    box(seat, 0, -1.241, -0.151, 0.511, 0.052, 0.045, cream);
    const allowed = lamp(root, 0, 2.19, 0.07, 0.129);
    return (t, phase) => {
      const ok = ramp(phase, 2, 3);
      seat.rotation.x = (0.039 + 0.18 * ok) * Math.sin(2.39 * t);
      allowed(ok);
    };
  }

  function phone(): Frame {
    footstand(0.463);
    box(root, 0, 1.363, 0, 1.242, 2.07, 0.336, brass, 0.161);
    box(root, 0, 1.363, 0.103, 1.202, 2.033, 0.264, ink, 0.123);
    box(root, 0, 1.363, 0.231, 1.05, 1.674, 0.082, 0x1a716e, 0.041);
    box(root, 0, 2.28, 0.245, 0.314, 0.041, 0.046, 0x80939b);
    cyl(root, 0, 0.429, 0.24, 0.062, 0.026, brass, true);
    const call = group(root, 0, 0.892, 0.298);
    cyl(call, 0, 0, 0, 0.219, 0.062, 0x28c572, true);
    box(call, 0, 0, 0.051, 0.245, 0.067, 0.041, cream);
    for (const s of [-1, 1])
      box(call, s * 0.101, 0.041, 0.051, 0.078, 0.11, 0.051, cream);
    const roll = group(root, 0, 1.65, 0.328);
    ball(roll, 0, -0.072, 0, 0.319, 0.124, 0.143, 0xd48439);
    ball(roll, 0, -0.005, 0, 0.312, 0.082, 0.14, cream);
    ball(roll, 0, 0.079, 0, 0.321, 0.137, 0.143, 0xffb143);
    ball(roll, 0, 0.229, 0.013, 0.105, 0.115, 0.089, vermilion);
    for (const s of [-1, 1])
      ball(
        roll,
        s * 0.048,
        0.336,
        0.011,
        0.068,
        0.029,
        0.048,
        0x68ab35,
      ).rotation.z = s * 0.36;
    const q = decal(
      roll,
      0.313,
      0.31,
      0.11,
      0.236,
      0.236,
      paint((c) => {
        c.fillStyle = "white";
        c.font = "900 221px sans-serif";
        c.fillText("?", 60, 209);
      }),
    );
    q.material.transparent = true;
    return (t, phase) => {
      call.rotation.z =
        -pi / 4 + Math.sin(13 * t) * 0.15 * (1 - ramp(phase, 0, 1));
      roll.scale.setScalar(ramp(phase, 1, 2));
      roll.position.y = 1.65 + 0.023 * Math.sin(4 * t);
      q.visible = phase > 2.27;
    };
  }

  function freezer(): Frame {
    box(root, 0, 0.282, 0, 1.729, 0.565, 0.926, jade, 0.134);
    box(root, 0, 0.552, 0, 1.777, 0.123, 1.052, cream);
    box(root, 0, 1.29, -0.29, 1.509, 1.534, 0.409, jade);
    box(root, 0, 1.831, 0, 1.698, 0.582, 0.885, 0xe3566a, 0.093);
    for (let i = -4; i <= 4; i++) {
      const s = i % 2 ? cream : 0xf97a83;
      box(root, i * 0.204, 2.176, 0.072, 0.206, 0.143, 1.047, s);
      ball(root, i * 0.204, 2.096, 0.535, 0.102, 0.113, 0.087, s);
    }
    cyl(root, 0, 1.476, 0.204, 0.133, 0.156, ink);
    cyl(root, 0, 1.372, 0.204, 0.081, 0.102, brass);
    const lever = group(root, 0, 1.774, 0.479);
    cyl(lever, 0, 0.114, 0, 0.028, 0.226, brass);
    ball(lever, 0, 0.22, 0, 0.072, 0.072, 0.072, ink);
    cyl(lever, 0, 0, 0, 0.077, 0.062, cream, true);
    const cone = group(root, 0, 0.884, 0.209);
    shape(
      cone,
      new T.CylinderGeometry(0.182, 0.025, 0.51, 24),
      0xe09d3e,
      0,
      0,
      0,
    );
    for (let i = 0; i < 5; i++)
      ring(
        cone,
        0,
        i * 0.093 - 0.133,
        0,
        0.062 + i * 0.029,
        0.012,
        0xf8bf61,
      ).rotation.x = pi / 2;
    cyl(cone, 0, 0.257, 0, 0.156, 0.014, 0x975020);
    cyl(root, 0, 0.687, 0.211, 0.096, 0.142, brass);
    const hot = lamp(root, 0.526, 1.791, 0.453, 0.121);
    return (t, phase) => {
      lever.rotation.x = 1.39 * (ramp(phase, 0.3, 1) - ramp(phase, 1.5, 2));
      hot(ramp(phase, 1.4, 2) * (0.8 + 0.2 * Math.sin(6 * t)), true);
    };
  }

  const scenes: Record<string, () => Frame> = {
    gate,
    stop: gate,
    lamp: porch,
    mail: mailbox,
    clock: alarm,
    copy: ledger,
    search: ledger,
    screen: receiver,
    music: receiver,
    "u06-09": swing,
    "u07-01": phone,
    "u13-05": freezer,
  };
  const update = (scenes[m.id] || scenes[m.scene])();
  return { root, update };
}
