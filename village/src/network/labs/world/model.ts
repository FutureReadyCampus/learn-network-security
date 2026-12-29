import { drawBroadcast } from "./broadcast";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const colors = [
  0x12bfa9, 0xff894d, 0x8f86ef, 0x5199fc, 0xe76592, 0xf4bc34, 0x82c34a,
  0x20bcea,
];
export const names = [
  "BIT LAB",
  "LOGIC",
  "PROCESS",
  "KERNEL",
  "OSI",
  "BUFFER",
  "LINK",
  "LIVE",
];
const ink = 0x203555,
  navy = 0x14243e,
  cream = 0xfff6da,
  white = 0xfffdf4,
  gold = 0xffbb40,
  rose = 0xf65656;
const ring = 12;
export function place(i: number, distance: number) {
  return new T.Vector3(0, 0, distance - ring).applyAxisAngle(
    new T.Vector3(0, 1, 0),
    (-i * Math.PI) / 4,
  );
}

export function buildWorld(scene: T.Scene) {
  const mats = new Map<number, T.MeshStandardMaterial>();
  const geo = new Map<string, T.BufferGeometry>();
  const maps = new Set<T.Texture>();
  const fixed = new T.Group();
  scene.add(fixed);
  function shape(
    g: T.Object3D,
    geom: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    let mat = mats.get(color);
    if (!mat) {
      mat = new T.MeshStandardMaterial({
        color,
        roughness: 0.46,
        metalness: color === gold ? 0.32 : 0.035,
      });
      mats.set(color, mat);
    }
    const m = new T.Mesh(geom, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  }
  function box(
    g: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    const id = r ? [w, h, d, r].join() : "box";
    if (!geo.has(id))
      geo.set(
        id,
        r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(),
      );
    const m = shape(g, geo.get(id)!, c, x, y, z);
    if (!r) m.scale.set(w, h, d);
    return m;
  }
  function cyl(
    g: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    if (!geo.has("cyl")) geo.set("cyl", new T.CylinderGeometry(1, 1, 1, 32));
    const m = shape(g, geo.get("cyl")!, c, x, y, z);
    m.scale.set(r, h, r);
    return m;
  }
  function ball(
    g: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    r: number,
  ) {
    if (!geo.has("ball")) geo.set("ball", new T.SphereGeometry(1, 16, 12));
    const m = shape(g, geo.get("ball")!, c, x, y, z);
    m.scale.setScalar(r);
    return m;
  }
  function cord(g: T.Object3D, c: number, points: number[][], width = 0.067) {
    const key = JSON.stringify([points, width]);
    if (!geo.has(key))
      geo.set(
        key,
        new T.TubeGeometry(
          new T.CatmullRomCurve3(
            points.map(([x, y, z]) => new T.Vector3(x, y, z)),
          ),
          32,
          width,
          8,
          false,
        ),
      );
    return shape(g, geo.get(key)!, c, 0, 0, 0);
  }
  function panel(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    res = 512,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = res;
    canvas.height = Math.round((res * h) / w);
    const ctx = canvas.getContext("2d")!;
    const map = new T.CanvasTexture(canvas);
    maps.add(map);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    if (!geo.has("plane")) geo.set("plane", new T.PlaneGeometry());
    const m = new T.Mesh(
      geo.get("plane")!,
      new T.MeshBasicMaterial({ map, transparent: true }),
    );
    m.scale.set(w, h, 1);
    m.position.set(x, y, z);
    g.add(m);
    function print(
      text: string,
      color: string,
      size: number,
      background = "transparent",
    ) {
      ctx.clearRect(0, 0, res, canvas.height);
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, res, canvas.height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.font =
        "800 " + Math.round(size * canvas.height) + "px system-ui,sans-serif";
      const fit = Math.min(
        1,
        (res * 0.96) / (ctx.measureText(text).width || 1),
      );
      ctx.font =
        "800 " +
        Math.round(size * canvas.height * fit) +
        "px system-ui,sans-serif";
      ctx.fillText(text, res / 2, canvas.height / 2, res * 0.96);
      map.needsUpdate = true;
    }
    return { m, print, ctx, canvas, map };
  }
  function acrylic(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    const { ctx, canvas, m } = panel(g, x, y, z, w, h, 512);
    const { width, height } = canvas;
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, 16);
    ctx.clip();
    const sheen = ctx.createLinearGradient(0, 0, width, height * 0.86);
    for (const [pos, alpha] of [
      [0, 0.2],
      [0.09, 0.04],
      [0.19, 0.025],
      [0.195, 0.13],
      [0.26, 0.08],
      [0.265, 0.02],
      [0.29, 0.018],
      [0.3, 0.07],
      [0.31, 0.075],
      [0.32, 0],
      [0.8, 0],
      [1, 0.072],
    ]) {
      sheen.addColorStop(pos, "rgba(228,248,255," + alpha + ")");
    }
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, width, height);
    const edge = ctx.createLinearGradient(0, 0, 0, height);
    edge.addColorStop(0, "#ffffff88");
    edge.addColorStop(0.15, "#edfafa00");
    edge.addColorStop(0.95, "#a9ffff00");
    edge.addColorStop(1, "#bffaff55");
    ctx.strokeStyle = edge;
    ctx.lineWidth = 4;
    ctx.stroke();
    m.material.depthWrite = false;
    m.renderOrder = 2;
  }
  // Contact shadows stay under the machinery even with realtime shadows off.
  const shade = panel(scene, 0, 0, 0, 1, 1, 128);
  const ctx = shade.m.material.map!.image.getContext(
    "2d",
  ) as CanvasRenderingContext2D;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#172538b0");
  gradient.addColorStop(0.56, "#173a514d");
  gradient.addColorStop(1, "#15304700");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  shade.m.visible = false;
  shade.m.material.depthWrite = false;
  function contact(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
  ) {
    const s = shade.m.clone();
    s.visible = true;
    s.scale.set(w, d, 1);
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, y, z);
    g.add(s);
  }
  // Sky and stylised banks of clouds share the scale of the model.
  const sky = document.createElement("canvas");
  sky.width = 8;
  sky.height = 256;
  const skyCtx = sky.getContext("2d")!;
  const horizon = skyCtx.createLinearGradient(0, 0, 0, 256);
  horizon.addColorStop(0, "#4f9ef9");
  horizon.addColorStop(0.6, "#aae9ff");
  horizon.addColorStop(1, "#fff9e2");
  skyCtx.fillStyle = horizon;
  skyCtx.fillRect(0, 0, 8, 256);
  const bg = new T.CanvasTexture(sky);
  bg.colorSpace = T.SRGBColorSpace;
  scene.background = bg;
  maps.add(bg);
  const base = 0x68beb9;
  cyl(fixed, base, 0, -0.45, 0, 28, 0.9);
  for (let k = 0; k < 4; k++) {
    const band = new T.RingGeometry(3.5 + k * 3, 3.545 + k * 3, 96);
    geo.set("band" + k, band);
    shape(fixed, band, 0xb7ebe0, 0, 0.005, 0).rotation.x = -Math.PI / 2;
  }
  // CPU plaza
  contact(fixed, 0, 0.025, 0, 8, 8);
  box(fixed, ink, 0, 0.39, 0, 4.1, 0.76, 4.1, 0.24);
  box(fixed, gold, 0, 0.8, 0, 3.93, 0.14, 3.93, 0.07);
  box(fixed, white, 0, 1, 0, 3.65, 0.33, 3.65, 0.13);
  cyl(fixed, navy, 0, 1.18, 0, 1.48, 0.12);
  const fan = new T.Group();
  fan.position.y = 1.265;
  scene.add(fan);
  for (let i = 0; i < 8; i++) {
    const blade = box(
      fan,
      0x34a3a5,
      Math.sin((i * Math.PI) / 4) * 0.84,
      0,
      Math.cos((i * Math.PI) / 4) * 0.84,
      0.44,
      0.09,
      1,
      0.042,
    );
    blade.rotation.y = (i * Math.PI) / 4 + 0.4;
  }
  cyl(fixed, cream, 0, 1.33, 0, 0.52, 0.16);
  for (let i = 0; i < 4; i++) {
    const side = new T.Group();
    side.rotation.y = (Math.PI / 2) * i;
    fixed.add(side);
    panel(side, 0, 0.44, 2.06, 1.2, 0.42, 256).print("CPU", "#fbf5dc", 0.8);
    for (let j = -5; j <= 5; j++)
      if (Math.abs(j) > 1)
        box(side, gold, j * 0.34, 0.25, 2.09, 0.16, 0.48, 0.28, 0.066);
  }

  const monitors: ReturnType<typeof panel>[] = [];
  const flags: T.Mesh[] = [];
  const pads: T.Mesh[] = [];
  const spareKeys: T.Group[] = [];
  const signs = [
    "비트와 진법",
    "논리 회로",
    "프로세스",
    "커널과 장치",
    "OSI 계층",
    "버퍼 저장소",
    "유선과 무선",
    "생중계",
  ];
  const trophy = new T.Group();
  scene.add(trophy);
  const orb = box(trophy, gold, 0, 0, 0, 0.87, 0.87, 0.87, 0.14);
  orb.rotation.set(0.32, 0.43, 0.2);
  for (const side of [-1, 1]) {
    const eye = ball(trophy, ink, side * 0.16, 0.014, 0.435, 0.068);
    eye.scale.y = 0.111;
    orb.add(eye);
  }
  const display = new T.Group();
  scene.add(display);
  display.position.y = 2.89;
  box(display, ink, 0, 0, 0, 4.21, 2.24, 0.39, 0.195);
  box(display, cream, 0, 0, 0.047, 4.11, 2.16, 0.386, 0.181);
  box(display, navy, 0, 0, 0.153, 3.98, 2.04, 0.247, 0.119);
  const badge = panel(display, 0, 0, 0.28, 3.77, 1.885, 960);
  acrylic(display, 0, 0, 0.292, 3.896, 1.986);
  cyl(display, ink, 0, -1.28, 0, 0.27, 0.51);
  cyl(display, gold, 0, -1.26, 0, 0.294, 0.12);
  let progress: number[] = [],
    previousDraw = -1;
  const links: T.Mesh[][] = [];
  const knobs: T.Group[] = [];
  const robots: T.Group[] = [];
  const banks: T.Group[][] = [];
  const strips: ReturnType<typeof panel>[] = [];
  const pins: T.Mesh[][] = [];
  const motion: T.Mesh[][] = [];
  for (let i = 0; i < 8; i++) {
    const g = new T.Group(),
      c = colors[i];
    fixed.add(g);
    g.position.copy(place(i, 0));
    g.rotation.y = (-i * Math.PI) / 4;
    const pinRow: T.Mesh[] = [],
      slots: T.Group[] = [],
      moving: T.Mesh[] = [];
    const terminals: T.Mesh[] = [];
    links.push(terminals);
    const start = i % 2 === 0 ? 9.96 : 9.12;
    const pad = box(g, c, 0, 0.043, 8.52, 1.18, 0.071, 0.71, 0.034);
    pads.push(pad);
    const number = panel(g, 0, 0.083, 8.52, 0.81, 0.53, 128);
    number.m.rotation.x = -Math.PI / 2;
    number.print("0" + (i + 1), "#fcfff9", 0.83);
    terminals.push(
      box(g, c, 0, 0.024, (start + 1.33) / 2, 0.187, 0.023, start - 1.33),
    );
    for (let j = 0; j < 5; j++)
      terminals.push(
        box(g, c, 0, 0.054, 2.19 + j * 1.24, 0.44, 0.058, 0.26, 0.029),
      );
    banks.push(slots);
    pins.push(pinRow);
    motion.push(moving);
    for (const sign of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const cloud = ball(
          g,
          0xfffdf7,
          sign * (6.4 + k * 1.35),
          4 + ((i + k * k) % 3),
          -13,
          2.5 - k * 0.23,
        );
        cloud.scale.y *= 0.53;
        cloud.castShadow = false;
      }
      for (let m = 0; m < 8; m++) {
        const x = sign * (2.5 + (m % 3) * 0.34),
          z = 2.8 + m * 0.7;
        box(g, 0x4fa69e, x, 0.019, z, 0.27, 0.012, 0.37, 0.006);
        cyl(g, gold, x, 0.031, z, 0.074, 0.027);
      }
      for (let n = 0; n < 3; n++) {
        const x = sign * (1.1 + n * 0.28);
        box(g, n === 1 ? gold : 0xc2f5dd, x, 0.013, 4.5, 0.105, 0.014, 8.9);
        cyl(g, cream, x, 0.033, 8.9, 0.158, 0.03);
        cyl(g, ink, x, 0.05, 8.9, 0.08, 0.03);
      }
      // Oversized capacitors, copper windings and contacts frame each bay.
      for (let k = 0; k < 3; k++) {
        const x = sign * (3.96 + k * 0.78),
          z = -2.2 - k * 2,
          h = 1.55 + ((i + k * 3 + sign + 3) % 4) * 0.56;
        contact(g, x, 0.03, z, 3, 3);
        cyl(g, ink, x, 0.25, z, 0.73, 0.45);
        cyl(g, k % 2 ? ink : c, x, h / 2 + 0.4, z, 0.66, h);
        cyl(g, cream, x, h + 0.42, z, 0.61, 0.09);
        cyl(g, ink, x, h + 0.22, z, 0.673, 0.073);
        for (let j = 0; j < 2; j++)
          box(g, 0x999eaa, x, h + 0.47, z, 0.78, 0.02, 0.07).rotation.y =
            (j * Math.PI) / 2;
      }
      for (let j = 0; j < 4; j++) {
        const x = sign * (2 + j * 1.68),
          z = -9 - (j % 2) * 1.9,
          h = 2 + ((i * 3 + j * 2 + sign + 4) % 6);
        box(
          g,
          sign > 0 ? 0x7798bd : 0xffd7a0,
          x,
          h / 2,
          z,
          1.33,
          h,
          1.36,
          0.14,
        );
        for (let m = 0; m < 3; m++)
          box(g, cream, x, h - 0.32 - m * 0.31, z + 0.684, 0.93, 0.13, 0.02);
      }
      for (let n = 0; n < 3; n++)
        moving.push(
          cord(
            g,
            [rose, gold, ink][n],
            [
              [sign * 2, 1.36, -0.4],
              [sign * (2.88 + n * 0.16), 1.73, -0.42],
              [sign * (3.19 + n * 0.18), 2.4 + n * 0.17, -0.38],
              [sign * (2.84 + n * 0.16), 2.93 + n * 0.19, -0.33],
              [sign * 2, 2.71 + n * 0.16, -0.27],
            ],
            0.081,
          ),
        );
    }
    // Tactile double-shell enclosure and CRT.
    contact(g, 0, 0.03, 0, 10, 5.5);
    box(g, navy, 0, 0.23, 0, 5.88, 0.42, 2.44, 0.2);
    box(g, c, 0, 0.79, 0, 6.04, 1.05, 2.5, 0.24);
    box(g, cream, 0, 1.21, 0, 6.16, 0.34, 2.64, 0.17);
    for (let j = -3; j <= 3; j++)
      box(g, ink, j * 0.22, 0.65, 1.253, 0.104, 0.31, 0.042, 0.019);
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        box(
          g,
          j === 0 ? cream : ink,
          sign * (2.42 - j * 0.22),
          0.65,
          1.253,
          0.13,
          0.13,
          0.055,
          0.026,
        );
      cyl(g, gold, sign * 2.71, 0.64, 1.256, 0.09, 0.066).rotation.x =
        Math.PI / 2;
    }
    box(g, c, 0, 2.43, -0.5, 4.93, 2.53, 1.14, 0.34);
    box(g, cream, 0, 2.45, -0.285, 4.78, 2.35, 0.99, 0.3);
    box(g, ink, 0, 2.58, 0.16, 4.35, 1.71, 0.33, 0.16);
    box(g, navy, 0, 2.59, 0.305, 4.14, 1.5, 0.12, 0.058);
    panel(g, -1.32, 3.08, 0.375, 1.24, 0.25, 256).print(
      "0" + (i + 1) + "   " + names[i],
      "#bee9fb",
      0.69,
    );
    const monitor = panel(g, 0, 2.68, 0.38, 3.94, 0.47, 1024);
    strips.push(panel(g, 0, 2.22, 0.38, 3.83, 0.43, 768));
    acrylic(g, 0, 2.59, 0.405, 4.12, 1.48);
    monitors.push(monitor);
    monitor.print(signs[i], "#ffffff", 0.68);
    flags.push(ball(g, gold, 1.86, 3.07, 0.389, 0.074));
    for (let j = 0; j < 4; j++)
      box(
        g,
        0x3fb4b1,
        1.17 + j * 0.13,
        3.045,
        0.385,
        0.076,
        0.075 + j * 0.036,
        0.03,
      );
    // A tiny service bot marks the left side of every console.
    const bot = new T.Group();
    g.add(bot);
    bot.position.set(-1.54, 3.64, -0.38);
    robots.push(bot);
    for (const sign of [-1, 1])
      box(bot, ink, 0.19 * sign, 0.09, 0, 0.22, 0.19, 0.35, 0.07);
    box(bot, c, 0, 0.39, 0, 0.96, 0.58, 0.61, 0.19);
    box(bot, navy, 0, 0.397, 0.263, 0.77, 0.394, 0.149, 0.073);
    for (const sign of [-1, 1]) {
      ball(bot, 0xc0fff8, 0.166 * sign, 0.42, 0.34, 0.061).scale.y = 0.092;
      cyl(bot, gold, 0.478 * sign, 0.38, 0, 0.115, 0.11).rotation.z =
        Math.PI / 2;
    }
    cyl(bot, ink, 0, 0.775, 0, 0.024, 0.21);
    ball(bot, rose, 0, 0.894, 0, 0.084);
    // Each station has an identifiable physical silhouette.
    const count = [8, 4, 2, 3, 7, 3, 2, 3][i];
    if (i === 6) {
      for (let j = 0; j < 3; j++) {
        const arc = new T.TorusGeometry(
          0.23 + j * 0.2,
          0.065,
          8,
          24,
          Math.PI / 2,
        );
        geo.set("arc" + j, arc);
        pinRow.push(shape(g, arc, c, 1.12, 3.77, -0.42));
        pinRow[j].rotation.z = Math.PI / 4;
      }
      cord(g, ink, [
        [-0.8, 3.66, -0.47],
        [-0.94, 4.1, -0.4],
        [-0.38, 4.18, -0.38],
        [-0.14, 3.68, -0.38],
      ]);
      box(g, gold, -0.14, 3.81, -0.38, 0.34, 0.33, 0.44, 0.048);
    } else {
      for (let j = 0; j < count; j++) {
        const x = 0.46 + ((j - (count - 1) / 2) * 2.58) / count;
        const slot = new T.Group();
        slots.push(slot);
        g.add(slot);
        slot.position.set(x, 3.77, -0.44);
        if (i === 0 || i === 1) {
          box(slot, ink, 0, 0, 0, 2.26 / count, 0.28, 0.38, 0.055);
          pinRow.push(
            box(slot, c, 0, 0.02, 0.198, 1.84 / count, 0.126, 0.033, 0.014),
          );
          if (i === 1) box(slot, gold, 0, 0.173, 0, 0.133, 0.16, 0.17, 0.034);
        } else if (i === 2) {
          box(slot, ink, 0, 0.135, 0, 1.09, 0.512, 0.41, 0.105);
          pinRow.push(box(slot, c, 0, 0.127, 0.207, 0.86, 0.343, 0.047, 0.022));
          panel(slot, 0, 0.125, 0.245, 0.79, 0.25, 192).print(
            "PID " + (41 + j),
            "#111c38",
            0.75,
          );
        } else if (i === 3) {
          cyl(slot, ink, 0, 0.06, 0, 0.354, 0.28);
          pinRow.push(cyl(slot, c, 0, 0.238, 0, 0.278, 0.157));
          cyl(slot, cream, 0, 0.36, 0, 0.165, 0.092);
        } else if (i === 4) {
          box(
            slot,
            colors[6 - j],
            0,
            0.2 - j * 0.035,
            0,
            0.33,
            0.61 - j * 0.07,
            0.35,
            0.052,
          );
          panel(slot, 0, 0.22 - j * 0.035, 0.19, 0.26, 0.23, 96).print(
            "L" + (7 - j),
            "#13304a",
            0.71,
          );
        } else if (i === 5) {
          box(slot, ink, 0, 0.075, 0, 0.79, 0.43, 0.55, 0.107);
          pinRow.push(box(slot, c, 0, 0.077, 0.268, 0.66, 0.295, 0.05, 0.022));
        } else {
          box(slot, ink, 0, 0.12, 0, 0.762, 0.34, 0.4, 0.069);
          pinRow.push(ball(slot, rose, 0, 0.12, 0.215, 0.114));
        }
      }
    }
    const keys = new T.Group();
    g.add(keys);
    keys.position.set(0, 1.51, 0.893);
    keys.rotation.x = -0.73;
    knobs.push(keys);
    box(keys, navy, 0, 0, -0.157, 5.62, 0.91, 0.22, 0.11);
    const dummy = new T.Group();
    keys.add(dummy);
    spareKeys.push(dummy);
    const resting = [8, 4, 3, 3, 4, 2, 3, 6][i];
    for (let j = 0; j < resting; j++)
      box(
        dummy,
        cream,
        ((j - (resting - 1) / 2) * 5.42) / resting,
        0,
        0.02,
        5.42 / resting - 0.065,
        0.76,
        0.27,
        0.08,
      );
  }
  const buttons = Array.from({ length: 8 }, () => {
    const group = new T.Group();
    const key = box(group, cream, 0, 0, 0, 1, 0.76, 0.29, 0.084);
    const label = panel(group, 0, -0.06, 0.152, 1, 0.45, 256);
    const led = box(group, ink, 0, 0.235, 0.15, 0.27, 0.067, 0.028, 0.012);
    return { group, key, label, led, target: 0 };
  });
  const groupSwitch = box(
    knobs[0].parent!,
    gold,
    0,
    0.664,
    1.302,
    2.32,
    0.501,
    0.198,
    0.096,
  );
  const lever = new T.Group();
  knobs[0].parent!.add(lever);
  lever.position.set(1.725, 0.673, 1.31);
  cyl(lever, ink, 0, 0.147, 0, 0.054, 0.284);
  ball(lever, rose, 0, 0.303, 0, 0.143);
  let groupedBits = false;
  let leverDrag: number | undefined;
  function pull(amount?: number) {
    leverDrag = amount;
  }
  const groupText = panel(knobs[0].parent!, 0, 0.66, 1.409, 2, 0.36);
  const lit = new T.MeshStandardMaterial({
    color: 0xffb649,
    emissive: 0x6c2605,
  });
  const off = new T.MeshStandardMaterial({ color: cream });
  const muted = new T.MeshStandardMaterial({ color: 0x415278 });
  const ready = new T.MeshStandardMaterial({
    color: 0x75ffe1,
    emissive: 0x14b980,
  });
  fixed.updateMatrixWorld(true);
  // Batch static parts of the model, leaving only interactive parts movable.
  const groups = new Map<string, T.Mesh[]>();
  fixed.traverse((o) => {
    if (
      o.parent === lever ||
      o === groupSwitch ||
      !(o instanceof T.Mesh) ||
      !(o.material instanceof T.MeshStandardMaterial) ||
      flags.includes(o) ||
      pads.includes(o) ||
      links.some((a) => a.includes(o)) ||
      spareKeys.includes(o.parent as T.Group) ||
      pins.some((a) => a.includes(o)) ||
      motion.some((a) => a.includes(o)) ||
      banks.some((a) => a.includes(o.parent as T.Group)) ||
      robots.includes(o.parent as T.Group)
    )
      return;
    const k = o.geometry.uuid + o.material.uuid;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(o);
  });
  const batches: T.InstancedMesh[] = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const batch = new T.InstancedMesh(
      group[0].geometry,
      group[0].material,
      group.length,
    );
    group.forEach((m, j) => {
      batch.setMatrixAt(j, m.matrixWorld);
      m.removeFromParent();
    });
    batch.castShadow = batch.receiveShadow = true;
    scene.add(batch);
    batches.push(batch);
  }
  let current = -1,
    active: number[] = [],
    live = false;
  const idle = new T.MeshStandardMaterial({ color: 0x4b7394 });
  const powered = new T.MeshStandardMaterial({
    color: 0x83ffb9,
    emissive: 0x27ca6e,
  });
  function power(passed: number[]) {
    trophy.visible = passed.length === 8;
    progress = passed;
    drawBroadcast(badge.ctx, progress, 0);
    badge.map.needsUpdate = true;
    links.forEach((row, index) => {
      const on = passed.includes(index);
      pads[index].material = on ? powered : idle;
      row.forEach((m) => (m.material = on ? powered : idle));
      flags[index].material = on ? ready : mats.get(gold)!;
    });
  }
  function drawStrip(
    index: number,
    bits: number[],
    labels: string[],
    grouped = false,
  ) {
    const { ctx, canvas, map } = strips[index];
    const h = canvas.height,
      w = canvas.width;
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 36px system-ui";
    bits.forEach((bit, j) => {
      const width = (w - (grouped ? 46 : 0)) / bits.length;
      const start = j * width + (grouped && j >= 4 ? 46 : 0);
      ctx.fillStyle = bit ? "#63ffd0" : "#334e6e";
      ctx.beginPath();
      ctx.roundRect(start + 6, 7, width - 12, h - 14, 13);
      ctx.fill();
      ctx.fillStyle = bit ? "#173247" : "#b0c8e4";
      ctx.fillText(
        labels[j] ?? String(bit),
        start + width / 2,
        h / 2,
        width - 23,
      );
    });
    map.needsUpdate = true;
  }
  function broadcast(t: number) {
    const { ctx, canvas, map } = strips[7];
    const h = canvas.height,
      w = canvas.width;
    ctx.fillStyle = "#60bfff";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffe26d";
    ctx.beginPath();
    ctx.arc(w * 0.78, 26, 20, 0, Math.PI * 2);
    ctx.fill();
    for (let j = 0; j < 2; j++) {
      ctx.fillStyle = j ? "#176f6e" : "#429c9f";
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4)
        ctx.lineTo(
          x,
          48 +
            j * 21 +
            Math.sin(x * 0.027 + t * (j + 1)) * 14 +
            Math.sin(x * 0.051 + t * (j + 1)) * 6,
        );
      ctx.lineTo(w, h);
      ctx.fill();
    }
    ctx.fillStyle = "#da4356";
    ctx.fillRect(15, 10, 116, 48);
    ctx.fillStyle = "white";
    ctx.font = "700 32px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("● LIVE", 24, 34);
    map.needsUpdate = true;
  }
  // Dock the carried chip in the coordinate system of the active screen.
  const docks = new T.Group();
  const dockFaces = buttons.map(() => {
    const face = panel(docks, 0, 0, 0, 1, 0.45, 256);
    face.m.material.depthWrite = false;
    return face;
  });
  const carried = new T.Group();
  const shell = box(carried, gold, 0, 0, 0, 1, 0.39, 0.136, 0.045);
  const tag = panel(carried, 0, 0, 0.072, 0.9, 0.31, 256);
  for (let i = -2; i <= 2; i++)
    box(carried, navy, i * 0.097, -0.217, 0, 0.046, 0.083, 0.051, 0.012);
  scene.add(carried);
  carried.visible = docks.visible = false;
  let heldKey: T.Group | undefined;
  let lastDock = -2;
  function pick(index: number, ports: string[], label: string) {
    const parent = strips[current].m.parent!;
    parent.add(docks);
    strips[current].m.visible = false;
    docks.position.set(0, 2.22, 0.46);
    docks.visible = carried.visible = true;
    lastDock = -2;
    heldKey = buttons[index].group;
    heldKey.visible = false;
    shell.scale.x = Math.min(1.26, 0.54 + label.length * 0.105);
    tag.m.scale.x = shell.scale.x * 0.88;
    tag.m.renderOrder = 12;
    tag.print(label, "#132941", 0.77);
    dockFaces.forEach(({ m }, i) => {
      m.visible = i < ports.length;
      m.position.x = ((i + 0.5) / ports.length - 0.5) * 3.88;
      m.scale.x = 3.88 / ports.length - 0.032;
    });
    docks.updateWorldMatrix(true, true);
  }
  function pointAt(
    ray: T.Ray,
    camera: T.Camera,
    ports: string[],
    index: number,
  ) {
    const from = docks.getWorldPosition(new T.Vector3());
    const normal = new T.Vector3(0, 0, 1).applyQuaternion(
      docks.getWorldQuaternion(new T.Quaternion()),
    );
    const hit = ray.intersectPlane(
      new T.Plane().setFromNormalAndCoplanarPoint(normal, from),
      new T.Vector3(),
    );
    if (!hit) return -1;
    const local = docks.worldToLocal(hit.clone());
    const which =
      Math.abs(local.y) < 0.32 && Math.abs(local.x) < 1.94
        ? Math.floor((local.x / 3.88 + 0.5) * ports.length)
        : -1;
    if (which !== lastDock) {
      lastDock = which;
      ports.forEach((text, i) => {
        const face = dockFaces[i];
        const width = face.m.scale.x;
        const h = Math.round((0.45 * 256) / width);
        if (face.canvas.height !== h) {
          face.map.dispose();
          face.canvas.height = h;
        }
        face.print(
          text,
          which === i ? "#142337" : "#ffffff",
          0.57,
          which === i ? (index === i ? "#5dfad1" : "#ff907e") : "#446595",
        );
      });
    }
    carried.position.copy(hit).lerp(camera.position, 0.135);
    carried.position.y += 0.49;
    carried.quaternion.copy(camera.quaternion);
    carried.rotateZ(which === index ? 0 : -0.09);
    return which;
  }
  function release(index: number) {
    carried.visible = docks.visible = false;
    strips[current].m.visible = true;
    heldKey = undefined;
    if (buttons[index]) buttons[index].group.visible = true;
  }
  function port(index: number) {
    return dockFaces[index].m.getWorldPosition(new T.Vector3());
  }
  function deviceAt(ray: T.Ray) {
    let closest = Infinity,
      selected = -1;
    knobs.forEach((knob, i) => {
      const local = ray
        .clone()
        .applyMatrix4(knob.parent!.matrixWorld.clone().invert());
      const intersection = local.intersectBox(
        new T.Box3(new T.Vector3(-3, 0, -1.25), new T.Vector3(3, 4.18, 1.25)),
        new T.Vector3(),
      );
      if (!intersection) return;
      const distance = local.origin.distanceTo(intersection);
      if (distance < closest) {
        closest = distance;
        selected = i;
      }
    });
    return selected;
  }
  function update(
    i: number,
    labels: string[],
    values: number[],
    passed: number[],
    readout: string,
    grouped = false,
    buffer?: {
      capacity: number;
      fill: number;
      threshold: number;
      trace: string[];
    },
  ) {
    if (current !== i && current >= 0)
      monitors[current].print(signs[current], "#ffffff", 0.68);
    spareKeys.forEach((keys, j) => (keys.visible = j !== i));
    power(passed);
    current = i;
    monitors[i].print(readout || names[i], "#bdfdee", 0.74);
    const fill = buffer?.fill ?? 0,
      capacity = buffer?.capacity ?? 3;
    groupedBits = grouped;
    groupText.print(grouped ? "묶음 풀기" : "네 칸씩 묶기", "#14243e", 0.8);
    groupSwitch.material = grouped ? ready : lit;
    active = [
      values,
      values.slice(0, 4),
      values.slice(1),
      values,
      values,
      [0, 1, 2].slice(0, capacity).map((x) => Number(x < fill)),
      values,
      values.slice(2, 5),
    ][i];
    const captions = [
      [],
      [],
      ["PID 41", "PID 42"],
      ["직접 접근", "시스템 호출", "드라이버"],
      ["L4", "L3", "L2", "L1"],
      ["1", "2", "3"],
      ["LAN", "Wi-Fi", "도착"],
      ["소리", "영상", "버퍼"],
    ][i];
    if (buffer) {
      banks[i].forEach((slot, j) => (slot.visible = j < capacity));
      captions[buffer.threshold - 1] += " · 시작";
    }
    if (i === 3 && values[0]) captions[0] = "접근 거부";
    drawStrip(i, active, captions, i === 0 && grouped);
    live = i === 7 && !!values[5];
    pins[i].forEach(
      (m, j) =>
        (m.material = (i === 6 ? values[1] : active[j]) ? ready : muted),
    );

    const width = 5.42 / labels.length;
    buttons.forEach(({ group, key, label, led }, j) => {
      group.visible =
        j < labels.length && !(carried.visible && group === heldKey);
      if (!group.visible) return;
      knobs[i].add(group);
      group.position.x = (j - (labels.length - 1) / 2) * width;
      key.scale.x = width - 0.065;
      key.material = values[j] ? lit : off;
      led.material = values[j] ? ready : muted;
      const scale = Math.min(width - 0.11, 0.42 * labels[j].length + 0.18);
      label.m.scale.x = scale;
      const h = Math.round((label.canvas.width * 0.45) / scale);
      if (label.canvas.height !== h) {
        label.map.dispose();
        label.canvas.height = h;
      }
      label.print(labels[j], "#102a4a", 0.63);
      buttons[j].target = values[j] ? -0.008 : 0.087;
    });
  }
  function animate(
    t: number,
    instant: boolean,
    hover: number,
    camera: T.Camera,
  ) {
    display.rotation.y = Math.atan2(camera.position.x, camera.position.z);
    trophy.position.y = 4.91 + 0.106 * Math.sin(t * 2);
    trophy.rotation.y = t * 0.81;
    if (progress.length === 8 && t - previousDraw > 1 / 24) {
      previousDraw = t;
      drawBroadcast(badge.ctx, progress, t);
      badge.map.needsUpdate = true;
    }
    links.forEach((row) => {
      for (let j = 1; j < row.length; j++) {
        if (row[j].material === powered)
          row[j].position.z = 2.19 + (j - 1) * 1.24 + ((t * 1.25) % 1.24);
      }
    });
    lever.rotation.z +=
      ((leverDrag ?? (groupedBits ? 0.86 : -0.86)) - lever.rotation.z) *
      (instant ? 1 : 0.23);
    groupSwitch.scale.x = hover === 8 ? 1.08 : 1;
    fan.rotation.y = t;
    if (live) broadcast(t);
    motion[current].forEach(
      (m, j) => (m.position.y = 0.047 * Math.sin(t * 2 + j)),
    );
    banks[current].forEach((m, j) => {
      const on = active[current === 4 ? j - 3 : j];
      m.position.y +=
        (3.77 + (on ? 0.16 : 0) - m.position.y) * (instant ? 1 : 0.19);
    });
    robots[current].position.y = 3.64 + Math.sin(t * 2) * 0.045;
    buttons.forEach(({ group, target }, j) => {
      const desired = target + (j === hover ? 0.125 : 0);
      group.position.z += (desired - group.position.z) * (instant ? 1 : 0.27);
    });
  }
  function dispose() {
    scene.traverse((m) => {
      if (m instanceof T.Mesh) m.material.dispose();
    });
    buttons.forEach((b) => b.label.m.material.dispose());
    for (const m of [
      ...batches,
      ...mats.values(),
      ...geo.values(),
      ...maps,
      lit,
      off,
      muted,
      ready,
      idle,
      powered,
    ])
      m.dispose();
  }
  return {
    pull,
    pick,
    pointAt,
    release,
    port,
    deviceAt,
    carried,
    update,
    animate,
    dispose,
    lever,
    targets: [...buttons.map((b) => b.key), groupSwitch],
  };
}
