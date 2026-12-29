import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Mission } from "./rules.mjs";

function paint(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// Coordinates are shared by all sets. The playable area is the two metres
// either side of the origin; the miniature town continues behind the set.
export function setDesign(m: Mission) {
  const root = new T.Group();
  const unit = Number(m.id.slice(1, 3)),
    page = Number(m.id.slice(4));
  let seed = unit * 1357 + page * 6143;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const text = m.story[0];
  const first = m.id === "u01-01";
  const dawn = m.id === "u01-05";
  const rain = m.id === "u01-03" || /빗방울|비 오는/.test(text);
  const night =
    rain || first || dawn || /저녁|밤이|밤길|머리맡|별빛|잠들/.test(text);
  const theatre = /연극|인형극|합창|무대|공연/.test(text);
  const shore =
    !theatre && /바닷가|선착장|배를 타|수영장|수족관|바다로/.test(text);
  const city =
    !shore &&
    !theatre &&
    /아파트|도시|터미널|상가|가게|문구점|지하철|빵집|병원|버스|회사|아이스크림/.test(
      text,
    );
  const study = /도서관|학교|교실|미술실|책장|학급|그림책|공책/.test(text);
  const room =
    first ||
    (!rain &&
      !city &&
      !shore &&
      !theatre &&
      !/길|동물원|정원|그네|공원|벤치|운동장|산에|아침 해/.test(text) &&
      (study ||
        /창가|컴퓨터|노트북|거실|벽|머리맡|침대|가족|집에서|방에|책상|프린터|앨범|편지지|책을 읽/.test(
          text,
        ) ||
        m.scene === "count" ||
        m.scene === "screen"));
  const festival =
    theatre || /축제|동물원|소풍|수영장|표를 샀|입장권/.test(text);
  const accent = [0xe96645, 0x189088, 0xe8a143, 0x3f8aad, 0xa76cc6, 0xfa8275][
    unit % 6
  ];
  const greens = night
    ? [0x185273, 0x237578, 0x35738d]
    : [0x329a81, 0x70ad68, 0x80bf74];
  const wood = 0x9a5331,
    trim = 0xffdda4;
  const standard = new T.MeshStandardMaterial({ roughness: 0.76 });
  const emissive = new T.MeshBasicMaterial({ toneMapped: false, fog: false });
  const rounded = new RoundedBoxGeometry(1, 1, 1, 1, 0.09);
  const sphere = new T.SphereGeometry(1, 12, 8);
  const cylinder = new T.CylinderGeometry(0.91, 1, 1, 12);
  const plane = new T.PlaneGeometry();
  // Batch by shape, not by paint, so even the orchard and bookcases take
  // only a handful of draw calls on a phone.
  const batches = new Map<
    T.Material,
    Map<T.BufferGeometry, { matrix: T.Matrix4; color: T.Color }[]>
  >();
  const transform = new T.Object3D();
  function add(
    shape: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
    material: T.Material = standard,
    pitch = 0,
  ) {
    transform.position.set(x, y, z);
    transform.rotation.set(pitch, 0, roll);
    transform.scale.set(w, h, d);
    transform.updateMatrix();
    if (!batches.has(material)) batches.set(material, new Map());
    const byShape = batches.get(material)!;
    if (!byShape.has(shape)) byShape.set(shape, []);
    byShape
      .get(shape)!
      .push({ matrix: transform.matrix.clone(), color: new T.Color(color) });
  }
  const box = (
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roll = 0,
  ) => add(rounded, c, x, y, z, w, h, d, roll);
  const orb = (
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    roll = 0,
  ) => add(sphere, c, x, y, z, w, h, d, roll);
  const halo = new T.MeshBasicMaterial({
    map: paint(64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.24, "#ffffff6e");
      g.addColorStop(0.63, "#ffffff1f");
      g.addColorStop(1, "#ffffff00");
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    }),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    blending: T.AdditiveBlending,
  });
  const contact = new T.MeshBasicMaterial({
    map: halo.map,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  function shade(x: number, z: number, w: number, d: number) {
    add(plane, 0x371b2d, x, 0.007, z, w, d, 1, 0, contact, -Math.PI / 2);
  }
  function glow(x: number, y: number, z: number, r: number, c = 0xffcc77) {
    add(sphere, c, x, y, z, r, r, r, 0, emissive);
    add(plane, c, x, y, z + r, r * 9, r * 9, 1, 0, halo);
  }
  function mesh(
    geo: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const o = new T.Mesh(geo, mat);
    o.position.set(x, y, z);
    root.add(o);
    return o;
  }
  const skyTexture = paint(512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    const colors = night
      ? ["#0d173e", "#2c467d", "#8588b3"]
      : ["#4b99cf", "#91d7ef", "#ffe7bd"];
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.47, colors[1]);
    g.addColorStop(0.78, colors[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    if (night)
      for (let i = 0; i < 330; i++) {
        c.fillStyle = i % 4 ? "#ffffe8" : "#bde5ff";
        const x = random() * 512,
          y = random() * 326;
        c.globalAlpha = 0.35 + random() * 0.65;
        c.fillRect(x, y, random() * 1.5 + 0.25, random() * 2 + 0.35);
      }
  });
  mesh(
    new T.PlaneGeometry(50, 23),
    new T.MeshBasicMaterial({ map: skyTexture, toneMapped: false, fog: false }),
    0,
    2,
    -17,
  );
  function sunrise() {
    const light = new T.MeshBasicMaterial({
      map: paint(128, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 128);
        g.addColorStop(0.23, "#61beed");
        g.addColorStop(0.43, "#ffdaa0");
        g.addColorStop(0.54, "#ff9576");
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    });
    mesh(new T.PlaneGeometry(50, 23), light, 0, 2, -16.9);
    const sun = mesh(
      new T.SphereGeometry(0.62, 20, 14),
      new T.MeshBasicMaterial({ color: 0xffe66e, toneMapped: false }),
      -0.3,
      1,
      -9.3,
    );
    const corona = mesh(new T.PlaneGeometry(5, 5), halo, -0.3, 1, -8.68);
    halo.color.setHex(0xffb748);
    return (phase: number) => {
      const rise = T.MathUtils.smoothstep(phase, 1.15, 2);
      light.opacity = rise;
      sun.position.y = corona.position.y = -0.7 + rise * 4.32;
      halo.opacity = rise;
    };
  }
  const morning = dawn ? sunrise() : null;
  if (night && !dawn) {
    glow(-0.06, room ? 2.87 : 3.17, -5.55, 0.358, 0xffecad);
    for (let i = 0; i < 31; i++) {
      const x = random() * 15 - 7.5;
      if (Math.abs(x) > 0.6)
        glow(
          x,
          1.6 + random() * 3.8,
          -6 - random() * 1.6,
          0.009 + random() * 0.02,
          0xffffcb,
        );
    }
  } else if (!night) {
    for (let i = 0; i < 7; i++) {
      const x = -12 + i * 4 + random(),
        y = 3.1 + random() * 2;
      for (let j = 0; j < 3; j++)
        orb(
          0xf9fcf7,
          x + (j - 1) * 0.87,
          y,
          -10.9,
          1.26,
          j === 1 ? 0.6 : 0.31,
          0.62,
        );
    }
  }
  for (let i = 0; i < 9; i++)
    orb(
      night ? 0x244976 : i % 2 ? 0x75adb2 : 0x7ebdaa,
      -16 + 4 * i,
      -2,
      -12 + random() * 2,
      4,
      3 + random() * 1.5,
      2,
    );
  const planks = room || theatre || shore || rain;
  const ground = paint(512, (c) => {
    const rows = planks ? 8 : 6;
    c.fillStyle = planks ? "#835240" : "#a98064";
    c.fillRect(0, 0, 512, 512);
    const palette = planks
      ? ["#dfa069", "#dc965f", "#eeaf71", "#d38f5c"]
      : ["#ebcfab", "#f7dab2", "#ebc394", "#edbd92"];
    const w = planks ? 256 : 128,
      h = 512 / rows;
    for (let j = 0; j < rows; j++)
      for (let i = -1; i < 512 / w; i++) {
        const x = i * w + (j % 2) * w * 0.5,
          y = j * h;
        c.fillStyle = palette[Math.floor(random() * 4)];
        c.beginPath();
        c.roundRect(x + 1, y + 1, w - 2, h - 2, planks ? 3 : 10);
        c.fill();
        c.fillStyle = "#fff4cf68";
        c.fillRect(x + 6, y + 2, w - 12, 2.5);
        if (planks) {
          for (let k = 0; k < 26; k++) {
            const offset = y + 4 + random() * (h - 8);
            c.strokeStyle = k % 3 ? "#88432e22" : "#fff5be37";
            c.lineWidth = random() * 1.7 + 0.4;
            c.beginPath();
            c.moveTo(x + random() * 70, offset);
            c.bezierCurveTo(
              x + 80,
              offset + 4,
              x + 104,
              offset - 4,
              x + 156 + random() * 98,
              offset,
            );
            c.stroke();
          }
          for (const dx of [8, w - 8])
            for (const dy of [10, h - 10]) {
              c.fillStyle = "#652b2477";
              c.beginPath();
              c.arc(x + dx, y + dy, 1.6, 0, Math.PI * 2);
              c.fill();
            }
        }
      }
    for (let i = 0; i < 3900; i++) {
      c.fillStyle = i % 2 ? "#ffffff26" : "#5e2d1a23";
      c.fillRect(random() * 512, random() * 512, random() * 3, 1);
    }
  });
  ground.wrapS = ground.wrapT = T.RepeatWrapping;
  ground.repeat.set(4, 2);
  ground.anisotropy = 4;
  const floor = mesh(
    new T.PlaneGeometry(16, 8),
    new T.MeshStandardMaterial({
      map: ground,
      bumpMap: ground,
      bumpScale: 0.009,
      roughness: rain ? 0.23 : 0.68,
      color: rain ? 0x778baf : 0xffffff,
    }),
    0,
    0,
    -0.5,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  box(
    shore ? 0x3daebf : night ? 0x194456 : 0x8cbd60,
    0,
    -0.28,
    -8,
    30,
    0.48,
    11,
  );
  function tree(x: number, z: number, h: number) {
    add(cylinder, 0x8c5b38, x, h * 0.24, z, h * 0.047, h * 0.49, h * 0.047);
    for (let j = 0; j < 3; j++)
      orb(
        greens[j],
        x + Math.sin(j * 2.1) * h * 0.094,
        h * (0.5 + j * 0.13),
        z + Math.cos(j * 2.1) * 0.13,
        h * (0.26 - 0.019 * j),
        h * 0.24,
        h * 0.216,
      );
  }
  function pot(x: number, y: number, z: number, s: number) {
    if (y === 0) shade(x, z, s * 1.49, s * 0.95);
    add(cylinder, 0xc86641, x, y + 0.21 * s, z, 0.23 * s, 0.42 * s, 0.23 * s);
    add(cylinder, 0xf39863, x, y + 0.39 * s, z, 0.27 * s, 0.1 * s, 0.27 * s);
    orb(0x482525, x, y + 0.44 * s, z, 0.22 * s, 0.026 * s, 0.22 * s);
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.55;
      orb(
        j % 2 ? 0x51a875 : 0x7abb62,
        x + Math.sin(a) * 0.29 * s,
        y + (0.48 + Math.cos(a) * 0.22) * s,
        z + Math.cos(j * 2.3) * 0.07 * s,
        0.075 * s,
        0.29 * s,
        0.115 * s,
        -a,
      );
    }
  }
  if (!shore) {
    const gable = new T.Shape();
    gable.moveTo(-0.93, 0);
    gable.lineTo(0.93, 0);
    gable.lineTo(0, 0.55);
    const roof = new T.ShapeGeometry(gable);
    for (let i = -4; i <= 4; i++) {
      const siding = [0xeca769, 0xcf8877, 0x74aeba, 0xe4cd98][
        (i + page + 4) % 4
      ];
      const x = i * 2.5 + 0.54,
        z = -7 - random() * 1.8,
        h = city ? 2.3 + random() * 2.2 : 1.3 + random() * 0.75;
      box(siding, x, h * 0.5, z, 1.86, h, 1.53);
      if (city) box(0x526680, x, h, z, 2, 0.18, 1.68);
      else {
        add(roof, siding, x, h - 0.018, z + 0.766, 1, 1, 1);
        for (const sign of [-1, 1])
          box(
            i % 2 ? 0x3f7f91 : 0xb15e45,
            x + 0.48 * sign,
            h + 0.22,
            z,
            1.32,
            0.2,
            1.79,
            -sign * 0.53,
          );
      }
      for (let j = 0; j < (city ? 3 : 1); j++)
        for (const side of [-1, 1]) {
          const wx = x + side * 0.43,
            wy = h - 0.48 - j * 0.65;
          box(0x5b5751, wx, wy, z + 0.78, 0.48, 0.53, 0.07);
          add(
            rounded,
            night ? 0xffaf53 : 0x92d6ec,
            wx,
            wy,
            z + 0.825,
            0.36,
            0.41,
            0.04,
            0,
            night ? emissive : standard,
          );
          box(0x715849, wx, wy, z + 0.86, 0.032, 0.42, 0.04);
        }
    }
    for (let i = -5; i <= 5; i++)
      tree(
        i * 1.85 + 0.8,
        -5 - random() * 1.3,
        Math.abs(i) < 2 ? 1 + random() * 0.64 : 2.32 + random() * 1.88,
      );
  } else {
    for (const x of [-5, 1.8, 6]) {
      orb(0xcd573c, x, 0.06, -6, 0.76, 0.24, 0.34);
      box(wood, x, 0.93, -6, 0.04, 1.85, 0.04);
      const sail = new T.ConeGeometry(0.65, 1.4, 3);
      sail.scale(1, 1, 0.24);
      mesh(sail, new T.MeshStandardMaterial({ color: trim }), x, 0.99, -6);
    }
  }
  for (let i = -17; i <= 17; i++) {
    const x = i * 0.45,
      h = shore ? 0.55 : 0.79;
    box(trim, x, h * 0.45, -3.95, 0.29, h, 0.14);
    if (i % 3 === 0)
      orb(night ? 0x13576a : 0x499670, x, 0.1, -3.4, 0.66, 0.51, 0.55);
  }
  box(trim, 0, 0.48, -3.98, 16, 0.15, 0.14);
  if (room || theatre) {
    const frame = night ? 0xb36743 : 0x905734;
    const wall = theatre
      ? 0x591e42
      : study
        ? 0xc99567
        : night
          ? 0x41638b
          : 0x78baaa;
    const drape = theatre ? 0xad1840 : night ? 0x81466a : accent;
    const windowWidth = theatre ? 3 : 2.6;
    box(wall, 0, 0.28, -2.49, 16, 0.56, 0.18);
    box(wall, 0, 5, -2.49, 16, 2.6, 0.18);
    for (const side of [-1, 1]) {
      box(wall, (windowWidth + 3) * side, 2.1, -2.49, 6, 4.4, 0.2);
      for (let i = 0; i < 27; i++) {
        const x = (0.1 + 0.2 * i + windowWidth) * side;
        box(i % 2 ? wall : frame, x, 0.56, -2.29, 0.198, 1.12, 0.13);
      }
      box(trim, 5 * side, 1.11, -2.27, 4.8, 0.088, 0.17);
      box(frame, windowWidth * side, 2.11, -2.27, 0.19, 3.64, 0.22);
      box(trim, windowWidth * 0.53 * side, 2.06, -2.39, 0.065, 3.04, 0.09);
      // Slender folds taper at the tied waist, then bell out below it.
      for (let i = 0; i < 8; i++) {
        const x = windowWidth + (0.112 * i - 0.47);
        orb(
          drape,
          (x + 0.25) * side,
          2.91,
          -2.08 + 0.11 * (i % 2),
          0.194,
          1.91,
          0.155,
          0.215 * side,
        );
        orb(
          drape,
          (x + 0.46) * side,
          0.68,
          -2.08 + 0.11 * (i % 2),
          0.157,
          0.72,
          0.165,
          -side * 0.24,
        );
      }
      orb(
        0xe1ac54,
        (windowWidth + 0.34) * side,
        1.32,
        -2.04,
        0.52,
        0.127,
        0.286,
      );
      if (!theatre) {
        for (let j = 0; j < 4; j++) {
          const x = side * 4.15,
            y = 0.49 + j * 0.85;
          box(frame, x, y, -1.84, 1.72, 0.105, 0.66);
          for (let k = 0; k < 9; k++) {
            const h = 0.43 + random() * 0.26,
              bx = x + (k - 4) * 0.17;
            box(
              [0x29727d, 0xce5c41, 0xd6a54d, 0x536590, 0x8e5477][
                (k + j + unit) % 5
              ],
              bx,
              y + 0.05 + h / 2,
              -1.79,
              0.155,
              h,
              0.42,
            );
            box(0xffdf9c, bx, y + 0.15, -1.57, 0.14, 0.028, 0.02);
          }
        }
        pot(side * 2.48, 0.66, -1.95, 0.86);
      }
    }
    box(frame, 0, 0.56, -2.25, windowWidth * 2 + 0.41, 0.18, 0.61);
    box(trim, 0, 0.634, -2.226, windowWidth * 2 + 0.46, 0.072, 0.66);
    box(frame, 0, 3.59, -2.22, windowWidth * 2 + 0.31, 0.25, 0.34);
    box(trim, 0, 2.85, -2.37, windowWidth * 2, 0.079, 0.12);
    for (let j = -12; j <= 12; j++)
      box(frame, j * 0.23, 0.265, -2.36, 0.21, 0.51, 0.15);
    if (theatre) {
      box(0x491947, 0, 2.07, -2.47, 7, 4.3, 0.11);
      for (let i = 0; i < 26; i++)
        glow(
          (random() - 0.5) * 5.56,
          0.68 + random() * 2.43,
          -2.31,
          0.015 + 0.016 * random(),
        );
    }
    shade(0, -2.34, 15, 1.43);
    const lamp = new T.PointLight(0xffb562, night ? 2.7 : 1.65, 4, 2);
    lamp.position.set(-2.18, 1.96, -1.39);
    root.add(lamp);
    for (let i = -10; i <= 10; i++) {
      const x = i * 0.27,
        y = 3.31 - 0.17 * Math.cos(x * 2.43);
      box(0x76402c, x, y, -1.98, 0.29, 0.021, 0.022, 0.39 * Math.sin(x * 2.43));
      if (i % 2 === 0) glow(x, y - 0.048, -1.93, 0.044, 0xffcd67);
    }
  } else {
    for (const side of [-1, 1]) {
      tree(4 * side, -1.65, 3.8 + random());
      for (let i = 0; i < 7; i++) {
        orb(
          greens[i % 3],
          (2.73 + i * 0.3) * side,
          0.19,
          -1.25 + random() * 0.45,
          0.47,
          0.32 + random() * 0.48,
          0.49,
        );
      }
      shade(3.35 * side, -0.82, 3.9, 2.68);
      shade(3.15 * side, 0.64, 2.9, 2.34);
      if (rain) {
        box(wood, 3.54 * side, 2.1, -0.63, 0.27, 4.5, 0.3);
        box(trim, 3.54 * side, 0.43, -0.63, 0.43, 0.87, 0.48);
        glow(3.26 * side, 2.05, -0.55, 0.126);
      }
    }
    if (festival) {
      for (let i = -13; i <= 13; i++) {
        const x = i * 0.46,
          y = 3.18 + 0.04 * x * x;
        box(wood, x, y, -2.52, 0.52, 0.026, 0.026, 0.08 * x);
        add(
          cylinder,
          [accent, 0xfef5c6, 0x47adb0, 0xf8a126][(i + 13) % 4],
          x,
          y - 0.128,
          -2.52,
          0.14,
          0.24,
          0.14,
          0.07 * x,
        );
      }
    }
  }
  if (!room && !theatre) {
    for (let k = 0; k < 32; k++) {
      const x = (k % 2 ? 1 : -1) * (2.55 + random() * 1.94),
        y = 0.14 + random() * 0.41,
        z = -0.63 + random() * 1.97;
      orb(greens[k % 3], x, y * 0.49, z, 0.065, y * 0.62, 0.11, random() - 0.5);
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        orb(
          [0xffe4ae, 0xf7959b, 0xf9c254][k % 3],
          x + Math.sin(a) * 0.056,
          y + Math.cos(a) * 0.056,
          z,
          0.045,
          0.056,
          0.038,
          -a,
        );
      }
      orb(0xfbae34, x, y, z + 0.035, 0.042);
    }
  } else {
    for (const side of [-1, 1]) pot(side * 2.94, 0, 0.36, 1.36);
  }
  for (const [material, byShape] of batches)
    for (const [geo, items] of byShape) {
      const group = new T.InstancedMesh(geo, material, items.length);
      items.forEach(({ matrix, color }, i) => {
        group.setMatrixAt(i, matrix);
        group.setColorAt(i, color);
      });
      group.receiveShadow = material === standard;
      root.add(group);
    }
  const visitor = new T.Group(),
    wing = new T.Group();
  if (first) {
    root.add(visitor);
    const parts = new T.SphereGeometry(1, 14, 10);
    function part(
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      host = visitor,
    ) {
      const o = new T.Mesh(parts, new T.MeshStandardMaterial({ color: c }));
      o.scale.set(w, h, d);
      o.position.set(x, y, z);
      host.add(o);
      return o;
    }
    part(0x229dd5, 0, 0.19, 0, 0.19, 0.21, 0.18);
    part(0xffefbe, 0, 0.17, 0.081, 0.152, 0.156, 0.13);
    part(0x38bdea, 0, 0.41, 0, 0.223, 0.201, 0.19);
    for (const s of [-1, 1]) {
      part(0x152443, s * 0.078, 0.429, 0.179, 0.035, 0.046, 0.028);
      part(0xffffff, s * 0.078 - 0.01, 0.448, 0.205, 0.011, 0.012, 0.009);
      part(0xf9aa39, s * 0.077, 0.034, 0.049, 0.061, 0.031, 0.086);
    }
    part(0xffad28, 0, 0.364, 0.203, 0.061, 0.042, 0.056);
    part(0x1792c6, -0.17, 0.218, 0.062, 0.079, 0.126, 0.088);
    visitor.add(wing);
    wing.position.set(0.143, 0.226, 0);
    part(0x1792c6, 0.085, 0, 0, 0.141, 0.074, 0.078, wing);
    visitor.rotation.y = -0.46;
  }
  const streaks = new T.Group();
  if (rain) {
    const drops: number[] = [];
    for (let i = 0; i < 560; i++) {
      const x = 16 * random() - 8,
        y = random() * 10,
        z = -0.88 - random() * 4;
      drops.push(x, y, z, x - 0.03, y - 0.12, z);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(drops, 3));
    streaks.add(
      new T.LineSegments(
        g,
        new T.LineBasicMaterial({
          color: 0xbae9ff,
          opacity: 0.49,
          transparent: true,
          depthWrite: false,
        }),
      ),
    );
    root.add(streaks);
  }
  return {
    root,
    night,
    update(t: number, phase: number) {
      morning?.(phase);
      if (first) {
        const f = T.MathUtils.clamp((phase - 2.12) * 1.45, 0, 1);
        visitor.visible = f > 0;
        visitor.position.set(
          -0.72 + 0.87 * f,
          0.668 + 1.53 * (1 - f) + 0.012 * Math.sin(4 * t),
          -3.86 + 1.85 * f,
        );
        wing.rotation.z = 0.4 + 0.67 * Math.sin((f === 1 ? 5 : 24) * t);
      }
      if (rain) {
        const z = (t * 3.9) % 4;
        streaks.position.set(-z * 0.25, -z, 0);
      }
    },
  };
}
