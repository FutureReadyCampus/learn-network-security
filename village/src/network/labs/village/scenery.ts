import { cottontail } from "./actor";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const stops = Array.from({ length: 20 }, (_, i) => ({
  x: (Math.floor(i / 5) % 2 ? 4 - (i % 5) : i % 5) * 10,
  z: -Math.floor(i / 5) * 14,
}));

// Each district has its own canopy, roof glaze, plaster and meadow.
const schemes = [
  [0x58be73, 0xe85432, 0xffd276, 0x9ad867],
  [0xfbabb6, 0x288ca8, 0xffeac7, 0x9ade83],
  [0x43bfa6, 0x387dd7, 0xffd258, 0x9adf95],
  [0xbed956, 0xf57627, 0xe8ffe4, 0xbddd70],
  [0x91c870, 0x9c68cb, 0xffebc1, 0xa7cc78],
  [0xe68c3c, 0x268f8c, 0xffcd78, 0xd9cb74],
  [0x63c787, 0x1958ad, 0x9be5ff, 0x86d7a1],
  [0xcca5f5, 0xc74077, 0xffe4bb, 0x8ad6a0],
  [0x32b58b, 0xe74951, 0xffe08b, 0x88d572],
  [0xf1a6ad, 0x834fb1, 0xffdfdf, 0x95d6ae],
  [0x4a9eb0, 0xe06828, 0xf7ecd4, 0xc1ddbf],
  [0x6dbd45, 0x226b8a, 0xf7bf86, 0xc4df65],
  [0xf9bb39, 0xd24c38, 0xffd2ab, 0xd5d96b],
  [0x6e93cd, 0x4a559f, 0xf0f9ff, 0xc6ebed],
  [0x42997e, 0x286a91, 0xffcc6c, 0x97c963],
];
const cream = 0xfff3d0,
  brown = 0x773e29,
  ink = 0x253350,
  gold = 0xffbb1c;
const pi = Math.PI;

function paint(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

export function scenery(scene: T.Scene, unit: number) {
  const [leaf, roof, wall, grass] = schemes[unit - 1];
  let seed = 7201 + unit;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  scene.background = new T.Color(0x85dafa);
  scene.fog = new T.FogExp2(0xb7eafa, 0.029);
  const key = new T.DirectionalLight(0xfff2cd, 2.4);
  key.position.set(-7, 30, -2);
  key.target.position.set(20, 0, -22);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -43,
    right: 43,
    bottom: -40,
    top: 40,
    near: 1,
    far: 96,
  });
  key.shadow.normalBias = 0.028;
  key.shadow.bias = -0.00035;
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key, key.target, new T.HemisphereLight(0xfffaff, 0xf8cee0, 1.64));

  const grain = (c: CanvasRenderingContext2D) => {
    for (let n = 0; n < 10500; n++) {
      c.fillStyle = rand() < 0.5 ? "#37241312" : "#ffffff2e";
      c.fillRect(rand() * 256, rand() * 256, rand() * 3 + 0.5, rand() + 0.6);
    }
  };
  const shingles = paint(256, (c) => {
    c.fillStyle = "#96605a";
    c.fillRect(0, 0, 256, 256);
    for (let j = 8; j >= -1; j--)
      for (let i = -1; i < 9; i++) {
        const x = i * 32 + (j % 2) * 16,
          y = j * 32;
        c.fillStyle = ["#fffef7", "#f9ebe9", "#ffe4c9", "#f1dfcd"][
          (i * 3 + j * 5 + 100) % 4
        ];
        c.beginPath();
        c.roundRect(x + 1, y, 30, 40, 9);
        c.fill();
        c.fillStyle = "#8d524428";
        c.fillRect(x + 2, y + 10, 6, 21);
      }
    grain(c);
  });
  const siding = paint(256, (c) => {
    c.fillStyle = "#fff6e4";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 12; j++) {
      c.fillStyle = "#96614142";
      c.fillRect(0, (j * 256) / 12, 256, 1.6);
      c.fillStyle = "#ffffff";
      c.fillRect(0, (j * 256) / 12 + 2, 256, 2);
    }
    grain(c);
  });
  const meadow = paint(256, (c) => {
    c.fillStyle = "#fbfff4";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1100; i++) {
      const x = rand() * 256,
        y = rand() * 256;
      c.fillStyle = i % 3 ? "#38873431" : "#ffffada9";
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 2, y - 4);
      c.lineTo(x + 1, y - 1);
      c.lineTo(x + 5, y - 5);
      c.lineTo(x + 3, y);
      c.fill();
    }
    grain(c);
  });
  meadow.repeat.set(14, 15);
  const cobbles = paint(256, (c) => {
    c.fillStyle = "#d69e6e";
    c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 7; i++) {
        c.fillStyle = ["#ffe0a1", "#fddca6", "#ffebbc", "#ffcf8f"][
          Math.floor(rand() * 4)
        ];
        c.beginPath();
        c.roundRect((i * 256) / 6 + 21 * (j % 2), j * 32, 41.6, 31, 6);
        c.fill();
      }
    grain(c);
  });
  const water = paint(256, (c) => {
    c.fillStyle = "#47c6dc";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 185; i++) {
      const x = rand() * 256,
        y = rand() * 256;
      c.fillStyle = i % 9 ? "#127db42c" : "#d0fffdb0";
      c.beginPath();
      c.ellipse(x, y, 2 + rand() * 12, 0.6 + rand() * 1.4, 0, 0, pi * 2);
      c.fill();
    }
  });
  water.repeat.set(28, 32);
  const emblem = paint(256, (c) => {
    c.fillStyle = "#17334b";
    c.fillRect(0, 0, 256, 256);
    c.lineWidth = 9;
    c.strokeStyle = "#ffc938";
    c.beginPath();
    c.roundRect(7, 8, 242, 240, 23);
    c.stroke();
    c.fillStyle = "#fff4d8";
    c.font = "bold 64px system-ui";
    c.textAlign = "center";
    c.fillText(
      [
        "BIT",
        "NET",
        "MAC",
        "IP",
        "/24",
        "ARP",
        "TCP",
        "UDP",
        "DNS",
        "WEB",
        "LAN",
        "NAT",
        "LB",
        "VPN",
        "ACL",
      ][unit - 1],
      128,
      186,
    );
    c.strokeStyle = "#52e4ca";
    c.beginPath();
    c.moveTo(64, 85);
    c.lineTo(128, 47);
    c.lineTo(192, 85);
    c.stroke();
    for (const x of [64, 128, 192]) {
      c.fillStyle = x === 128 ? "#ffc938" : "#fff4d8";
      c.beginPath();
      c.arc(x, x === 128 ? 47 : 85, 16, 0, Math.PI * 2);
      c.fill();
    }
  });
  const maps = [shingles, siding, meadow, cobbles, water, emblem];
  const plaque = new T.MeshBasicMaterial({ map: emblem });
  const card = new T.PlaneGeometry();
  const cutaway = new T.Plane();
  const standard = (map: T.Texture | null = null) =>
    new T.MeshLambertMaterial({ map });
  const solid = standard(),
    tiles = standard(shingles),
    boards = standard(siding),
    sod = standard(meadow),
    paving = standard(cobbles),
    sea = standard(water);
  // Hide foreground walls when looking down a narrow lane between cottages.
  for (const material of [solid, tiles, boards, plaque])
    material.clippingPlanes = [cutaway];
  const box = new T.BoxGeometry(),
    soft = new RoundedBoxGeometry(1, 1, 1, 1, 0.115);
  const ball = new T.DodecahedronGeometry(0.5),
    post = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const cone = new T.ConeGeometry(0.5, 1, 9),
    triangle = new T.ConeGeometry(0.5, 1, 4);
  const batch = new Map<
    T.BufferGeometry,
    Map<T.Material, { matrix: T.Matrix4; color: number }[]>
  >();
  const tmp = new T.Object3D();
  function add(
    shape: T.BufferGeometry,
    col: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    mat: T.Material = solid,
    ry = 0,
  ) {
    if (!batch.has(shape)) batch.set(shape, new Map());
    const byMat = batch.get(shape)!;
    if (!byMat.has(mat)) byMat.set(mat, []);
    tmp.position.set(x, y, z);
    tmp.rotation.set(0, ry, rz);
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    byMat.get(mat)!.push({ matrix: tmp.matrix.clone(), color: col });
  }
  add(box, 0xffffff, 20, -1.55, -21, 250, 1, 250, 0, sea);
  add(soft, 0xf8d194, 20, -1.2, -21, 58, 2.2, 63);
  add(box, grass, 20, -0.29, -21, 56, 0.58, 61, 0, sod);

  function tree(x: number, z: number, s: number) {
    add(post, brown, x, 0.83 * s, z, 0.38 * s, 1.8 * s, 0.38 * s);
    if (unit % 5 === 1 || unit === 14 || rand() < 0.23) {
      for (let i = 0; i < 3; i++)
        add(
          cone,
          i === 2 || (unit === 14 && i === 1)
            ? unit === 14
              ? 0xeefaff
              : leaf
            : i === 0
              ? 0x218778
              : 0x38996a,
          x,
          (1.7 + i * 0.7) * s,
          z,
          (2.6 - i * 0.54) * s,
          1.9 * s,
          (2.6 - i * 0.54) * s,
        );
    } else {
      add(ball, leaf, x, 2.35 * s, z, 2.9 * s, 2.8 * s, 2.9 * s);
      add(ball, leaf, x + 0.6 * s, 2.72 * s, z, 1.9 * s, 2.2 * s, 1.8 * s);
      for (let k = 0; k < 5; k++) {
        const a = k * 2.4;
        add(
          ball,
          k % 2 ? 0xf85547 : gold,
          x + Math.cos(a) * 1.2 * s,
          (2.2 + 0.46 * Math.sin(a * 3)) * s,
          z + Math.sin(a) * 1.2 * s,
          0.28 * s,
          0.28 * s,
          0.28 * s,
        );
      }
    }
  }
  for (let n = 0; n < 40; n++) {
    const angle = (2 * pi * n) / 40,
      r = 52 + rand() * 7;
    const x = 20 + Math.sin(angle) * r,
      z = -21 + Math.cos(angle) * r;
    add(ball, 0x59bd97, x, -1, z, 11 + rand() * 8, 6 + rand() * 17, 16);
    add(
      ball,
      0xffffff,
      x,
      9 + rand() * 10,
      z,
      7 + rand() * 10,
      2 + rand() * 4,
      8,
    );
  }
  for (let x = -5; x <= 45; x += 10)
    for (let z = -48; z < 7; z += 3)
      add(box, 0xffffff, x, 0.009, z, 2.15, 0.018, 3, 0, paving);
  for (let z = -42; z <= 0; z += 14)
    for (let x = -6; x <= 46; x += 4)
      add(box, 0xffffff, x, 0.023, z, 4, 0.025, 3.7, 0, paving);

  stops.forEach(({ x, z }, i) => {
    const tint = [roof, 0x3979a8, 0xf99337, roof, 0x368c7c][i % 5];
    const body = i % 3 === 0 ? wall : i % 3 === 1 ? 0xfff1c4 : 0xb8eeec;
    const y = i % 3 === 1 ? 3.4 : 2.8;
    const front = z - 3.6;
    add(box, body, x, y / 2, front - 1.7, 4.8, y, 3.4, 0, boards);
    add(box, 0xa66b54, x, 0.16, front - 1.7, 4.98, 0.32, 3.58);
    add(box, cream, x, y - 0.06, front - 1.7, 5.16, 0.24, 3.8);
    for (const side of [-1, 1]) {
      add(
        box,
        unit === 14 ? 0xf8ffff : tint,
        x + side * 1.42,
        y + 0.72,
        front - 1.7,
        3.37,
        0.23,
        4.36,
        -side * 0.54,
        tiles,
      );
      add(
        box,
        cream,
        x + side * 1.42,
        y + 0.62,
        front + 0.46,
        3.36,
        0.24,
        0.16,
        -side * 0.54,
      );
      add(soft, cream, x + side * 2.35, y / 2, front - 0.03, 0.22, y, 0.24);
      // A gable of horizontal planks below the ridge.
      for (let j = 0; j < 6; j++)
        if (side === 1)
          add(
            box,
            body,
            x,
            y + 0.12 + 0.24 * j,
            front - 1.7,
            4.8 - j * 0.8,
            0.25,
            3.4,
          );
      for (const dx of [-1, 1]) {
        add(
          box,
          cream,
          x + 2.413 * side,
          1.55,
          front - 1.65 + dx * 0.74,
          0.1,
          1.35,
          1.06,
        );
        add(
          box,
          0x376484,
          x + 2.47 * side,
          1.55,
          front - 1.65 + dx * 0.74,
          0.06,
          1.12,
          0.85,
        );
      }
      const wx = x + 1.56 * side;
      add(box, cream, wx, 1.51, front + 0.045, 1.21, 1.23, 0.15);
      add(box, 0x355576, wx, 1.51, front + 0.13, 1.02, 1.06, 0.045);
      add(box, 0x7ed4ef, wx, 1.6, front + 0.16, 0.91, 0.79, 0.04);
      add(box, cream, wx, 1.52, front + 0.2, 0.06, 1.1, 0.05);
      add(box, cream, wx, 1.55, front + 0.2, 1.06, 0.05, 0.05);
      add(box, brown, wx, 0.95, front + 0.25, 1.32, 0.18, 0.35);
      for (let f = 0; f < 5; f++)
        add(
          ball,
          f % 2 ? leaf : gold,
          wx + (f - 2) * 0.23,
          1.11,
          front + 0.37,
          0.26,
          0.28,
          0.24,
        );
      for (let j = 0; j < 6; j++) {
        const px = x + side * (1.46 + j * 0.39);
        add(soft, cream, px, 0.44, z - 2.35, 0.27, 0.88, 0.15);
        add(
          triangle,
          cream,
          px,
          0.96,
          z - 2.35,
          0.37,
          0.18,
          0.26,
          0,
          solid,
          0.78,
        );
      }
      for (const hy of [0.26, 0.62])
        add(box, cream, x + side * 2.43, hy, z - 2.4, 2.5, 0.1, 0.1);
      for (let j = 0; j < 5; j++) {
        const px = x + side * (1.6 + rand() * 2.3);
        add(ball, 0x499942, px, 0.18, z - 2.04, 0.43, 0.43, 0.38);
        add(
          ball,
          [gold, 0xff5684, cream][j % 3],
          px,
          0.46,
          z - 2.04,
          0.24,
          0.28,
          0.24,
        );
      }
    }
    add(soft, tint, x, y + 1.53, front - 1.69, 0.4, 0.31, 4.42);
    add(box, brown, x + 1.69, y + 1, front - 2.5, 0.49, 1.4, 0.53);
    add(box, cream, x + 1.69, y + 1.68, front - 2.5, 0.64, 0.2, 0.68);
    add(soft, cream, x, 1.15, front + 0.06, 1.51, 2.3, 0.16);
    add(soft, tint, x, 1.05, front + 0.16, 1.25, 2.1, 0.21);
    add(card, 0xffffff, x, 1.49, front + 0.28, 0.78, 0.78, 1, 0, plaque);
    // Packet mailbox and its raised delivery flag.
    const mx = x + 3.51,
      mz = z - 1.98;
    add(post, brown, mx, 0.73, mz, 0.16, 1.46, 0.16);
    add(soft, tint, mx, 1.33, mz, 0.7, 0.55, 0.75);
    add(soft, cream, mx, 1.33, mz + 0.37, 0.53, 0.36, 0.08);
    for (const side of [-1, 1])
      add(
        box,
        tint,
        mx + 0.123 * side,
        1.37,
        mz + 0.42,
        0.3,
        0.036,
        0.03,
        side * 0.55,
      );
    add(post, gold, mx + 0.35, 1.72, mz, 0.06, 0.74, 0.06);
    add(box, 0xf34532, mx + 0.48, 1.98, mz, 0.26, 0.22, 0.07);
    if (unit === 3 || ((unit + i) % 3 === 1 && unit < 7)) {
      add(post, ink, x - 1.35, y + 1.46, front - 1.5, 0.1, 1.72, 0.1);
      add(ball, gold, x - 1.35, y + 2.4, front - 1.5, 0.31, 0.31, 0.31);
      for (let q = 0; q < 3; q++)
        add(
          box,
          ink,
          x - 1.35,
          y + 1.63 + q * 0.22,
          front - 1.5,
          1.32 - 0.24 * q,
          0.07,
          0.12,
        );
    }
    add(ball, gold, x + 0.4, 0.94, front + 0.33, 0.16, 0.16, 0.16);
    for (let j = -3; j <= 3; j++) {
      const c = j % 2 === 0 ? tint : cream;
      add(box, c, x + j * 0.29, 2.36, front + 0.44, 0.29, 0.1, 0.88);
      add(soft, c, x + j * 0.29, 2.29, front + 0.88, 0.29, 0.24, 0.16);
    }
    add(post, cream, x, 0.072, z - 2.36, 2.47, 0.14, 2.47);
    add(post, tint, x, 0.15, z - 2.36, 2.18, 0.045, 2.18);
    tree(x + 3.46, z - 4.7, 0.89 + rand() * 0.43);
    // Landmarks share a plot beside each workshop, clear of the walking lanes.
    const lx = x - 3.38,
      lz = z - 4.98;
    if (unit === 15 || unit === 13) {
      for (let j = 0; j < 5; j++)
        add(
          post,
          unit === 15 && j % 2 ? tint : cream,
          lx,
          0.4 + j * 0.8,
          lz,
          1.88 - j * 0.18,
          0.82,
          1.88 - j * 0.18,
        );
      add(post, ink, lx, 4, lz, 1.68, 0.18, 1.68);
      add(post, gold, lx, 4.32, lz, 1, 0.56, 1);
      add(cone, tint, lx, 4.93, lz, 1.78, 0.84, 1.78);
      if (unit === 13) {
        for (let j = 0; j < 4; j++) {
          const a = (j * pi) / 2 + i * 0.29 + 0.48;
          add(box, brown, lx, 3.8, lz + 0.99, 3.15, 0.1, 0.11, a);
          add(
            box,
            cream,
            lx + Math.cos(a) * 1.06,
            3.8 + Math.sin(a) * 1.06,
            lz + 1.06,
            1.06,
            0.36,
            0.11,
            a,
          );
        }
        add(ball, gold, lx, 3.8, lz + 1.19, 0.41, 0.41, 0.4);
      }
    } else if (unit === 8 || unit === 11) {
      add(soft, body, lx, 1.76, lz, 1.57, 3.54, 1.57);
      add(box, brown, lx, 3.5, lz, 2, 0.21, 2);
      if (unit === 8) {
        add(soft, ink, lx, 2.73, lz + 0.83, 1.18, 1.18, 0.14);
        add(soft, cream, lx, 2.73, lz + 0.91, 1.04, 1.04, 0.06);
        add(box, ink, lx, 2.91, lz + 0.96, 0.07, 0.44, 0.05);
        add(box, tint, lx + 0.17, 2.66, lz + 0.975, 0.4, 0.09, 0.05, -0.4);
        add(cone, tint, lx, 4.25, lz, 2.19, 1.48, 2.19);
      } else {
        add(ball, tint, lx, 3.5, lz, 1.91, 2.05, 1.91);
        add(post, ink, lx, 4.22, lz + 0.54, 0.44, 1.24, 0.44, 0.91);
        add(ball, gold, lx - 0.54, 4.64, lz + 0.54, 0.48, 0.48, 0.48);
      }
    } else if (unit === 7 || unit === 12) {
      add(post, brown, lx, 1.38, lz, 0.12, 2.77, 0.12);
      add(cone, tint, lx, 2.94, lz, 2.13, 0.81, 2.13);
      add(ball, gold, lx, 3.4, lz, 0.18, 0.18, 0.18);
      add(box, cream, lx, 0.82, lz, 1.67, 0.22, 1.43);
      if (unit === 7)
        for (let k = 0; k < 8; k++)
          add(
            ball,
            k % 2 ? gold : leaf,
            lx - 0.6 + 0.4 * (k % 4),
            1.11,
            lz + Math.floor(k / 4) * 0.4,
            0.4,
            0.39,
            0.4,
          );
    } else tree(lx, lz, 0.85 + rand() * 0.66);
    if (unit === 2) {
      for (let k = 0; k < 3; k++) {
        const sx = x - 1.72 - 0.61 * (k % 2),
          sy = 0.28 + 0.55 * Math.floor(k / 2);
        add(soft, 0xce8743, sx, sy, z - 2.82, 0.59, 0.55, 0.58);
        add(box, cream, sx, sy, z - 2.82, 0.1, 0.56, 0.59);
      }
    }
    if (unit === 9) {
      for (let k = 0; k < 3; k++)
        add(
          box,
          gold,
          x,
          y + 0.57,
          front + 0.1,
          0.72,
          0.19,
          0.17,
          (k * pi) / 3,
        );
    }
    if (unit === 10)
      for (const side of [-1, 1]) {
        add(
          box,
          0x7cd8e6,
          x + side * 1.56,
          1.51,
          front + 0.115,
          1.46,
          1.91,
          0.05,
        );
        add(box, cream, x + side * 1.56, 1.47, front + 0.22, 0.06, 1.89, 0.06);
      }
    // Street lights and overhanging bell shades.
    add(post, ink, x - 3.65, 1.27, z - 1.88, 0.13, 2.54, 0.13);
    add(post, ink, x - 3.65, 0.21, z - 1.88, 0.36, 0.42, 0.36);
    add(post, gold, x - 3.65, 2.53, z - 1.88, 0.5, 0.65, 0.5);
    add(cone, ink, x - 3.65, 3, z - 1.88, 0.92, 0.44, 0.92);
    add(ball, gold, x - 3.65, 3.25, z - 1.88, 0.19, 0.19, 0.19);
    for (let k = 0; k < 4; k++) {
      const bx = x - 3 + rand() * 6,
        bz = z + 3 + rand() * 2;
      add(ball, k % 2 ? leaf : 0x50a453, bx, 0.26, bz, 0.78, 0.69, 0.66);
      add(ball, cream, bx, 0.65, bz, 0.21, 0.19, 0.21);
    }
  });

  for (let i = -47; i <= 4; i += 4) {
    tree(-7, i, 0.7 + rand() * 1.4);
    tree(47, i, 0.7 + rand() * 1.4);
  }
  for (let i = -4; i <= 43; i += 3) {
    tree(i, -50, 0.85 + rand() * 1.4);
    tree(i, 7, 0.69 + rand() * 0.61);
  }
  for (const [geometry, groups] of batch)
    for (const [mat, items] of groups) {
      const mesh = new T.InstancedMesh(geometry, mat, items.length);
      items.forEach(({ matrix, color }, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, new T.Color(color));
      });
      mesh.castShadow = mat !== sea && mat !== sod && mat !== paving;
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  return {
    water,
    cutaway,
    dispose() {
      key.shadow.dispose();
      for (const map of maps) map.dispose();
    },
  };
}

export function walker(scene: T.Scene) {
  const root = new T.Group();
  scene.add(root);
  const bunny = cottontail();
  bunny.root.scale.setScalar(0.8);
  bunny.root.position.y = 0.05;
  root.add(bunny.root);
  const shade = new T.Mesh(
    new T.CircleGeometry(0.48, 18),
    new T.MeshBasicMaterial({
      color: 0x4b2b36,
      transparent: true,
      opacity: 0.26,
    }),
  );
  shade.rotation.x = -pi / 2;
  shade.position.y = 0.049;
  root.add(shade);
  return {
    root,
    tick(time: number, moving: boolean) {
      bunny.update(time, 0, 0, moving);
    },
  };
}
