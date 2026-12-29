import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Board } from "../board";

const steel = 0x49647c,
  navy = 0x172536,
  rubber = 0x080f1e,
  ivory = 0xe0e6d9,
  copper = 0xc3723c,
  yellow = 0xffb829;
const mint = 0x37ffcb,
  ice = 0x62e6ff,
  red = 0xff3d60,
  gold = 0xffd35e,
  purple = 0xa881ff;
type Tile = Board["tiles"][number];

export function createProps(kind: number, board: Board, stage: number) {
  const root = new T.Group(),
    fixed = new T.Group();
  root.add(fixed);
  const targets: T.Group[] = [];
  const changes: ((tile: Tile, b: Board) => void)[] = [];
  const motion: ((t: number, dt: number) => void)[] = [];
  const geometries = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  const textures = new Set<T.Texture>();
  const paints = new Map<number, T.MeshStandardMaterial>();
  function paint(c: number) {
    let m = paints.get(c);
    if (!m) {
      m = new T.MeshStandardMaterial({
        color: c,
        roughness: 0.43,
        metalness: 0.27,
      });
      paints.set(c, m);
    }
    return m;
  }
  function neon(color = mint) {
    return new T.MeshBasicMaterial({ color });
  }
  function put<TObj extends T.Object3D>(
    p: T.Object3D,
    m: TObj,
    x: number,
    y: number,
    z: number,
  ) {
    m.position.set(x, y, z);
    p.add(m);
    return m;
  }
  function form(
    p: T.Object3D,
    g: T.BufferGeometry,
    c: number | T.Material,
    x: number,
    y: number,
    z: number,
  ) {
    return put(p, new T.Mesh(g, typeof c === "number" ? paint(c) : c), x, y, z);
  }
  const cube = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 1, 0.1);
  const drum = new T.CylinderGeometry(1, 1, 1, 16);
  function box(
    p: T.Object3D,
    c: number | T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    soft = false,
  ) {
    const m = form(p, soft ? round : cube, c, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function cyl(
    p: T.Object3D,
    c: number | T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
  ) {
    const m = form(p, drum, c, x, y, z);
    m.scale.set(r, h, r);
    return m;
  }
  function cable(
    p: T.Object3D,
    c: number | T.Material,
    r: number,
    points: number[][],
  ) {
    const path = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
    );
    return form(p, new T.TubeGeometry(path, 16, r, 8, false), c, 0, 0, 0);
  }
  function decal(
    p: T.Object3D,
    label: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#122434";
    ctx.fillRect(0, 0, 256, 128);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#b7fff2";
    ctx.font = "900 102px system-ui";
    ctx.fillText(label, 128, 62, 242);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    textures.add(map);
    return form(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map }),
      x,
      y,
      z,
    );
  }
  const surface = document.createElement("canvas");
  surface.width = surface.height = 96;
  const ctx = surface.getContext("2d")!;
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.35, "#ffffff6e");
  gradient.addColorStop(1, "#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  const haze = new T.CanvasTexture(surface);
  textures.add(haze);
  const shade = new T.MeshBasicMaterial({
    map: haze,
    transparent: true,
    depthWrite: false,
    color: 0x060817,
    opacity: 0.92,
  });
  const ground = new T.PlaneGeometry();
  function shadow(x: number, z: number, w: number, d: number) {
    const m = form(fixed, ground, shade, x, 0.023, z);
    m.rotation.x = -Math.PI / 2;
    m.scale.set(w, d, 1);
  }
  function glow(
    p: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    size: number,
  ) {
    const mat = new T.SpriteMaterial({
      map: haze,
      transparent: true,
      depthWrite: false,
      color: c,
      blending: T.AdditiveBlending,
    });
    const m = put(p, new T.Sprite(mat), x, y, z);
    m.scale.setScalar(size);
    return mat;
  }
  function pole(x: number, y: number, z: number) {
    cyl(fixed, navy, x, y / 2, z, 0.066, y);
    cyl(fixed, steel, x, 0.23, z, 0.14, 0.45);
    cyl(fixed, yellow, x, 0.41, z, 0.15, 0.072);
    cyl(fixed, rubber, x, 0.07, z, 0.27, 0.14);
    shadow(x, z, 1.24, 1);
  }

  const invisible = new T.MeshBasicMaterial({ visible: false });
  function target(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const p = put(root, new T.Group(), x, y, z);
    targets.push(p);
    // A stable hit surface preserves the gap between moving parts.
    box(p, invisible, 0, 0, 0, w, h, d);
    return p;
  }
  const count = board.tiles.length;
  if (kind === 0) {
    shadow(0, 0, 5, 2);
    box(fixed, navy, 0, 1.49, -0.3, 3.16, 3, 0.42, true);
    for (const side of [-1, 1]) {
      box(fixed, steel, side * 1.55, 1.52, -0.13, 0.13, 3.04, 0.52);
      box(fixed, yellow, side * 1.55, 2.88, 0.15, 0.14, 0.12, 0.035);
      box(fixed, steel, side * 1.08, 0.075, 0, 0.65, 0.15, 1.28, true);
      box(fixed, yellow, side * 1.55, 0.16, 0.15, 0.14, 0.12, 0.035);
    }
  }
  if (kind === 2) {
    shadow(0, 0, 7.6, 2.5);
    box(fixed, navy, 0, 0.52, 0, 6.32, 0.3, 1.13);
    box(fixed, yellow, 0, 0.59, 0.567, 6.29, 0.076, 0.025);
    for (const x of [-2.5, -1.81, 1.81, 2.5]) {
      cyl(fixed, rubber, x, 0.34, 0.46, 0.34, 0.29).rotation.x = Math.PI / 2;
      cyl(fixed, steel, x, 0.34, 0.62, 0.18, 0.04).rotation.x = Math.PI / 2;
    }
  }
  if (kind === 3) {
    shadow(0, 0, 7.4, 2.8);
    for (let i = 0; i < 12; i++)
      box(
        fixed,
        i % 2 ? 0x935137 : 0x7d4930,
        (i - 5.5) * 0.55,
        0.24,
        0,
        0.53,
        0.14,
        1.82,
      );
    for (const x of [-3.08, 3.08]) {
      cyl(fixed, navy, x, 0.65, 0, 0.13, 1.3);
      cyl(fixed, ivory, x, 1.3, 0, 0.14, 0.22);
      form(
        fixed,
        new T.TorusGeometry(0.33, 0.09, 8, 24),
        0xf4512d,
        x,
        0.85,
        0.22,
      );
    }
  }
  const routeNodes: Record<string, [number, number]> = {
    A: [-2.74, 1.49],
    B: [0, 2.95],
    C: [0, 0.29],
    D: [2.74, 1.49],
  };
  if (kind === 5) {
    for (const [name, [x, y]] of Object.entries(routeNodes)) {
      pole(x, y, -0.38);
      box(fixed, steel, x, y, -0.22, 0.64, 0.57, 0.54, true);
      decal(fixed, name, x, y, 0.059, 0.53, 0.44);
    }
  }
  if (kind === 7) {
    shadow(0, 0, 7.4, 2.5);
    box(fixed, navy, 0, 1.12, -0.37, 6.4, 2.25, 0.78, true);
    for (const side of [-1, 1])
      box(fixed, 0x834132, side * 3.17, 1.16, -0.1, 0.15, 2.31, 0.75, true);
  }
  if (kind === 8) {
    for (const side of [-1, 1]) pole(side * 2.56, 2.15, -0.32);
    box(fixed, steel, 0, 2.21, -0.29, 5.68, 0.18, 0.33);
    for (const x of [-1.93, 0, 1.93])
      box(fixed, navy, x, 1.34, -0.29, 0.1, 1.65, 0.1);
    shadow(0, 0, 6.2, 2.2);
  }
  for (let i = 0; i < count; i++) {
    const x = ((i - (count - 1) / 2) * 5.15) / (count - 1);
    const signal = neon();
    if (kind === 0) {
      const g = target(
        ((i % 3) - 1) * 0.94,
        1.5 + (1 - Math.floor(i / 3)) * 0.94,
        0,
        0.92,
        0.92,
        0.34,
      );
      box(
        g,
        i % 2 ? 0x324865 : 0x243852,
        0,
        0,
        -0.005,
        0.895,
        0.895,
        0.2,
        true,
      );
      const face = box(g, signal, 0, 0, 0.12, 0.78, 0.78, 0.17, true);
      const halo = glow(g, mint, 0, 0, 0.24, 1.6);
      changes.push((tile) => {
        signal.color.setHex(tile.lit ? mint : 0x112138);
        halo.opacity = tile.lit ? 0.6 : 0;
        face.position.z = tile.lit ? 0.19 : 0.12;
      });
    } else if (kind === 1 && stage < 4) {
      const g = target(x, 1.72, 0, 1.12, 2.3, 0.8);
      shadow(x, 0, 1.75, 1.8);
      const lamp = box(g, signal, 0, 0, 0.09, 0.92, 0.5, 0.24, true);
      const halo = glow(g, mint, 0, 0, 0.25, 1.7);
      if (stage === 1) {
        box(g, ivory, 0, -0.46, -0.29, 1.22, 2.55, 0.44, true);
        box(g, navy, 0, -1, -0.02, 0.85, 1.43, 0.13);
        box(g, 0x247795, 0, -1, 0.06, 0.72, 1.31, 0.06);
        box(g, ice, 0, -0.73, 0.1, 0.51, 0.4, 0.035);
        cyl(g, yellow, 0.24, -1.12, 0.15, 0.06, 0.08).rotation.x = Math.PI / 2;
        box(g, 0xf3643d, 0, 0.68, 0, 1.26, 0.18, 1, true).rotation.x = 0.14;
      } else if (stage === 2) {
        for (const side of [-1, 1])
          box(g, steel, side * 0.52, -0.78, -0.12, 0.14, 1.9, 0.38, true);
        box(g, navy, 0, 0, -0.1, 1.22, 0.66, 0.4, true);
        const arm = put(g, new T.Group(), -0.46, -1, 0.2);
        box(arm, ivory, 0.46, 0, 0, 0.93, 0.13, 0.12);
        for (let n = 0; n < 3; n++)
          box(arm, red, 0.15 + n * 0.3, 0, 0.064, 0.14, 0.13, 0.02);
        motion.push(() => {
          arm.rotation.z = board.tiles[i].lit ? 1.36 : 0;
        });
      } else {
        pole(x, 1.7, -0.3);
        box(g, navy, 0, 0, -0.13, 1.09, 0.65, 0.3, true);
        box(g, 0x7057d9, 0, -0.9, -0.12, 1, 0.91, 0.21, true);
        box(g, 0x9072fc, 0, -1.16, 0.28, 1, 0.21, 0.89, true);
        if (board.rows?.[0][i + 1] === "1") {
          box(g, yellow, 0, -0.87, 0.23, 0.64, 0.63, 0.48, true);
          cyl(g, ivory, 0, -0.42, 0.24, 0.234, 0.36);
          cyl(g, 0xe55e36, 0, -0.22, 0.24, 0.26, 0.1);
        }
      }
      changes.push((t) => {
        signal.color.setHex(t.lit ? mint : 0x354565);
        lamp.position.z = t.lit ? 0.15 : 0.09;
        halo.opacity = t.lit ? 0.85 : 0;
      });
    } else if (kind === 1) {
      pole(x, 1.75, 0);
      const g = target(x, 1.87, 0, 1.08, 1.6, 0.73);
      cyl(g, navy, 0, -0.55, 0, 0.29, 0.23);
      cyl(g, signal, 0, -0.06, 0, 0.34, 0.83);
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          box(fixed, navy, x + 0.24 * a, 1.81, 0.24 * b, 0.048, 0.88, 0.048);
      form(g, new T.CylinderGeometry(0.12, 0.56, 0.32, 8), navy, 0, 0.51, 0);
      cyl(g, copper, 0, 0.34, 0, 0.55, 0.06);
      cyl(g, steel, 0, 0.73, 0, 0.087, 0.21);
      const halo = glow(g, gold, 0, -0.05, 0.35, 1.95);
      const pool = form(
        fixed,
        ground,
        new T.MeshBasicMaterial({
          map: haze,
          transparent: true,
          blending: T.AdditiveBlending,
          color: gold,
          depthWrite: false,
        }),
        x,
        0.031,
        0.43,
      );
      pool.rotation.x = -Math.PI / 2;
      pool.scale.set(2.4, 2.6, 1);
      changes.push((t) => {
        signal.color.setHex(t.lit ? 0xffed9b : 0x37446a);
        halo.opacity = t.lit ? 0.9 : 0;
        pool.visible = t.lit;
      });
    } else if (kind === 2) {
      const g = target(x, 1.25, 0, 1.23, 1.12, 1.04);
      const cargo = put(g, new T.Group(), 0, 0, 0);
      const paint = new T.MeshStandardMaterial({ roughness: 0.42 });
      box(cargo, paint, 0, 0, 0, 1.19, 1.07, 0.99, true);
      for (let j = -3; j <= 3; j++)
        box(cargo, paint, j * 0.134, 0, 0.51, 0.065, 0.86, 0.075);
      for (const side of [-1, 1]) {
        box(cargo, steel, side * 0.536, 0, 0.52, 0.054, 0.96, 0.07);
        box(cargo, signal, 0, side * 0.475, 0.51, 1.13, 0.07, 0.057);
      }
      let offset = 0;
      changes.push((t) => {
        const hash = Array.from(t.label).reduce(
          (n, s) => n + s.charCodeAt(0),
          0,
        );
        paint.color.setHex(
          [0xe46036, 0x19aeb2, 0x8477ea, 0xf2b338, 0x268ac6][hash % 5],
        );
        signal.color.setHex(t.selected ? gold : t.lit ? mint : 0x283448);
        offset = t.selected ? 0.34 : 0;
      });
      motion.push(
        (_, dt) =>
          (cargo.position.y +=
            (offset - cargo.position.y) * Math.min(1, dt * 17)),
      );
    } else if (kind === 3) {
      const g = target(x, 1.28, 0, 1.18, 1.93, 0.86);
      box(g, steel, 0, 0, -0.3, 1, 1.94, 0.21, true);
      for (const s of [-1, 1])
        box(g, ivory, s * 0.5, 0, 0.042, 0.063, 1.94, 0.62);
      const crates = [0, 1].map((j) =>
        box(
          g,
          j === 0 ? 0x12c7ca : 0x4398ff,
          0,
          j * 0.66 - 0.54,
          0.03,
          0.88,
          0.58,
          0.53,
          true,
        ),
      );
      box(g, signal, 0, 0.78, 0, 1.1, 0.26, 0.67, true);
      changes.push((t) => {
        crates.forEach((m, j) => (m.visible = j < (t.fill ?? 0)));
        signal.color.setHex(t.lit ? mint : 0x735053);
      });
      motion.push((t) =>
        crates.forEach(
          (m, j) =>
            (m.position.y = j * 0.66 - 0.54 + 0.034 * Math.sin(2 * t + i)),
        ),
      );
    } else if (kind === 4) {
      const y = 1.61 + 0.23 * Math.sin(i * 1.71);
      pole(x, y, 0);
      const g = target(x, y, 0, 0.6, 1, 0.54);
      cyl(g, navy, 0, 0, 0, 0.255, 0.59);
      cyl(g, signal, 0, 0.31, 0, 0.213, 0.29);
      cyl(g, steel, 0, 0.48, 0, 0.24, 0.08);
      cyl(g, signal, 0, -0.23, 0, 0.262, 0.067);
      if (i > 0)
        cable(fixed, rubber, 0.034, [
          [x - 5.15 / (count - 1), 1.61 + 0.23 * Math.sin((i - 1) * 1.71), 0],
          [x - 2.575 / (count - 1), y - 0.42, 0],
          [x, y, 0],
        ]);
      const halo = glow(g, ice, 0, 0.36, 0.21, 0.89);
      changes.push((t) => {
        signal.color.setHex(t.lit ? mint : t.selected ? red : 0x828ca5);
        halo.color.copy(signal.color);
        halo.opacity = t.lit || t.selected ? 0.85 : 0.18;
      });
    } else if (kind === 5) {
      const [a, b] = board.tiles[i].label.split("·")[0].split("→");
      const [ax, ay] = routeNodes[a],
        [bx, by] = routeNodes[b];
      const g = target((ax + bx) / 2, (ay + by) / 2, 0, 1, 0.59, 0.48);
      const rod = put(g, new T.Group(), 0, 0, 0);
      rod.rotation.z = Math.atan2(by - ay, bx - ax);
      const length = Math.hypot(by - ay, bx - ax) - 0.55;
      box(rod, navy, 0, 0, 0, length, 0.24, 0.15);
      box(rod, signal, 0, 0, 0.095, length, 0.09, 0.06);
      form(
        rod,
        new T.ConeGeometry(0.21, 0.34, 4),
        signal,
        length * 0.35,
        0,
        0.112,
      ).rotation.z = -Math.PI / 2;
      changes.push((t) =>
        signal.color.setHex(t.lit ? mint : t.disabled ? red : gold),
      );
    } else if (kind === 6) {
      const y = i % 2 === 1 ? 2.13 : 1.24;
      pole(x, y, -0.11);
      const g = target(x, y, 0, 1.07, 0.93, 1.17);
      const camera = put(g, new T.Group(), 0, 0, 0);
      box(camera, ivory, 0, 0, 0, 0.84, 0.65, 0.96, true);
      box(camera, steel, 0, 0.3, 0.15, 0.97, 0.12, 1.18, true);
      cyl(camera, rubber, 0, 0, 0.48, 0.278, 0.29).rotation.x = Math.PI / 2;
      cyl(camera, signal, 0, 0, 0.638, 0.206, 0.04).rotation.x = Math.PI / 2;
      cyl(camera, navy, 0, 0, 0.67, 0.145, 0.04).rotation.x = Math.PI / 2;
      box(camera, signal, 0.32, -0.17, 0.493, 0.073, 0.071, 0.04);
      let active = false;
      changes.push((t) => {
        active = t.lit;
        signal.color.setHex(active ? mint : red);
      });
      motion.push(
        (t) =>
          (camera.rotation.y = active ? -0.11 * x : Math.sin(t + i) * 0.56),
      );
    } else if (kind === 7) {
      const g = target(x, 1.13, 0, 1.09, 2.14, 0.5);
      box(g, rubber, 0, 0, 0.068, 0.162, 1.82, 0.084);
      const lights = [0, 1, 2].map((j) =>
        box(g, neon(), 0.37, j * 0.53 - 0.53, 0.095, 0.126, 0.44, 0.094),
      );
      for (let j = 0; j < 9; j++)
        box(fixed, steel, x - 0.257, j * 0.2 + 0.33, 0.104, 0.15, 0.03, 0.11);
      const slider = put(g, new T.Group(), 0, 0, 0.25);
      box(slider, i < 3 ? ivory : 0xfb7a43, 0, 0, 0, 0.58, 0.34, 0.31, true);
      box(slider, signal, 0, 0, 0.167, 0.57, 0.048, 0.03);
      let y = 0;
      changes.push((t) => {
        const fill = t.fill ?? 0;
        y = (fill - 2) * 0.69;
        signal.color.setHex(t.lit ? mint : red);
        lights.forEach((m, j) =>
          (m.material as T.MeshBasicMaterial).color.setHex(
            j < fill ? [mint, gold, red][j] : 0x344152,
          ),
        );
      });
      motion.push(
        (_, dt) =>
          (slider.position.y += (y - slider.position.y) * Math.min(1, dt * 19)),
      );
    } else if (kind === 8) {
      const data = i < 3;
      const g = target(x, data ? 1.42 : 0.68, 0, 1.06, 1.1, 1);
      if (data) {
        const core = put(g, new T.Group(), 0, 0, 0);
        form(core, new T.OctahedronGeometry(0.54), signal, 0, 0, 0);
        form(core, new T.TorusGeometry(0.59, 0.035, 6, 30), steel, 0, 0, 0);
        motion.push((t) => {
          core.rotation.y = t * 0.81 + i;
          core.position.y = Math.sin(t * 1.6 + i) * 0.074;
        });
      } else {
        cyl(g, navy, 0, -0.41, 0, 0.49, 0.52);
        cyl(g, ivory, 0, -0.15, 0, 0.45, 0.095);
        cyl(g, signal, 0, 0, 0, 0.411, 0.276);
      }
      changes.push((t) =>
        signal.color.setHex(
          t.selected
            ? red
            : data
              ? t.label === "?"
                ? gold
                : t.lit
                  ? mint
                  : 0x487093
              : i === 3
                ? ice
                : purple,
        ),
      );
    } else {
      const height = 1.85 + (i % 2) * 0.36;
      const g = target(x, height, 0, 1.07, 1.6, 0.73);
      shadow(x, 0, 1.42, 1);
      for (const s of [-1, 1]) {
        box(
          fixed,
          steel,
          x + s * 0.22,
          height / 2,
          0,
          0.09,
          height,
          0.22,
        ).rotation.z = s * 0.18;
        for (let j = 0; j < 3; j++)
          box(
            fixed,
            navy,
            x,
            (height * (j + 0.5)) / 3,
            0,
            0.054,
            0.78,
            0.12,
          ).rotation.z = s * 0.77;
      }
      cyl(g, signal, 0, 0.18, 0, 0.103, 0.89);
      cyl(g, navy, 0, -0.22, 0, 0.31, 0.35);
      const waves = [0, 1, 2].map((j) =>
        form(
          g,
          new T.TorusGeometry(0.21 + j * 0.16, 0.021, 6, 22),
          signal,
          0,
          0.41,
          0,
        ),
      );
      waves.forEach((m) => (m.rotation.x = Math.PI * 0.4));
      changes.push((t) => {
        signal.color.setHex([mint, purple, gold][(t.fill ?? 1) - 1]);
        waves.forEach((m, j) => (m.visible = j < (t.fill ?? 1)));
      });
      motion.push((t) =>
        waves.forEach(
          (m, j) =>
            (m.position.y = 0.43 + j * 0.19 + 0.045 * Math.sin(t * 3 - j)),
        ),
      );
    }
  }
  // Batch only immobile parts. The per-tile groups remain separate raycast targets.
  fixed.updateMatrixWorld(true);
  for (const geo of [cube, drum]) {
    for (const mat of paints.values()) {
      const parts = fixed.children.filter(
        (m): m is T.Mesh =>
          m instanceof T.Mesh && m.geometry === geo && m.material === mat,
      );
      if (parts.length < 2) continue;
      const batch = new T.InstancedMesh(geo, mat, parts.length);
      parts.forEach((m, i) => {
        batch.setMatrixAt(i, m.matrix);
        m.removeFromParent();
      });
      fixed.add(batch);
    }
  }
  root.traverse((o) => {
    if (o instanceof T.Mesh) geometries.add(o.geometry);
    if (o instanceof T.Mesh || o instanceof T.Sprite) materials.add(o.material);
  });
  function update(b: Board) {
    board = b;
    changes.forEach((change, i) => change(b.tiles[i], b));
  }
  update(board);
  let last = 0;
  function tick(t: number) {
    const dt = t === last || !last ? 1 : Math.min(0.1, Math.max(0, t - last));
    last = t;
    motion.forEach((run) => run(t, dt));
  }
  function dispose() {
    root.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose();
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  }
  return { root, targets, update, tick, dispose };
}
