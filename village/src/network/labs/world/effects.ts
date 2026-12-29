import * as T from "three";

type Impact = "pick" | "snap" | "error" | "win";
const palette = {
  pick: [0xffbe26, 0xffed82, 0xffffff],
  snap: [0x14eabc, 0x5feaff, 0xffec69],
  error: [0xff385e, 0xff8657, 0xffdfac],
  win: [0x10ffcb, 0xffca28, 0xff678f, 0x88eaff, 0xad7bff],
};
const tau = Math.PI * 2;

// The streaks, sparkles and halos are soft-edged cards. No framebuffer copies or bloom pass.
function texture(shape: "halo" | "star" | "ring") {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(64, 64);
  if (shape === "halo") {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 64);
    for (const [p, a] of [
      [0, 1],
      [0.1, 0.78],
      [0.26, 0.4],
      [0.53, 0.12],
      [1, 0],
    ])
      g.addColorStop(p, "rgba(255,255,255," + a + ")");
    ctx.fillStyle = g;
    ctx.fillRect(-64, -64, 128, 128);
  } else {
    ctx.shadowColor = ctx.fillStyle = ctx.strokeStyle = "#fff";
    ctx.shadowBlur = 7;
    ctx.beginPath();
    if (shape === "star") {
      ctx.moveTo(0, -55);
      for (let i = 0; i < 4; i++) {
        ctx.quadraticCurveTo(5, -5, 55, 0);
        ctx.rotate(Math.PI / 2);
      }
      ctx.fill();
    } else {
      ctx.arc(0, 0, 54, 0, tau);
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  return new T.CanvasTexture(canvas);
}

export function createEffects(scene: T.Scene) {
  const group = new T.Group();
  group.name = "Toy console effects";
  scene.add(group);
  const layers: T.InstancedMesh<T.PlaneGeometry, T.MeshBasicMaterial>[] = [];
  const plane = new T.PlaneGeometry();
  function layer(max: number, shape?: "halo" | "star" | "ring") {
    const material = new T.MeshBasicMaterial({
      map: shape ? texture(shape) : null,
      transparent: true,
      depthWrite: false,
      blending: shape === "halo" ? T.AdditiveBlending : T.NormalBlending,
      side: T.DoubleSide,
      toneMapped: false,
      fog: false,
    });
    material.forceSinglePass = true;
    const mesh = new T.InstancedMesh(plane, material, max);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.count = 0;
    mesh.renderOrder = 5 + layers.length;
    layers.push(mesh);
    group.add(mesh);
    return mesh;
  }
  const halo = layer(300, "halo"),
    solid = layer(370),
    ring = layer(12, "ring"),
    star = layer(200, "star");
  const matrix = new T.Matrix4(),
    scale = new T.Vector3(),
    color = new T.Color(),
    rotation = new T.Quaternion();
  const roll = new T.Quaternion(),
    axis = new T.Vector3(0, 0, 1);
  function stamp(
    batch: typeof halo,
    pos: T.Vector3,
    w: number,
    h: number,
    c: number,
    angle = 0,
    tilt = 0,
  ) {
    rotation.copy(facing).multiply(roll.setFromAxisAngle(axis, angle));
    if (tilt) rotation.multiply(roll.setFromAxisAngle(rightAxis, tilt));
    const i = batch.count++;
    matrix.compose(pos, rotation, scale.set(w, h, 1));
    batch.setMatrixAt(i, matrix);
    batch.setColorAt(i, color.setHex(c));
  }

  const start = new T.Vector3(),
    end = new T.Vector3(),
    point = new T.Vector3(),
    delta = new T.Vector3();
  const up = new T.Vector3(),
    right = new T.Vector3(),
    back = new T.Vector3(),
    rightAxis = new T.Vector3(1, 0, 0);
  const facing = new T.Quaternion();
  let active = false,
    valid = false,
    clock = 0;
  function beam(a: T.Vector3, b: T.Vector3 | null, canSnap: boolean) {
    active = b !== null;
    valid = canSnap;
    start.copy(a);
    if (b) end.copy(b);
  }

  // Relative positions stay in world space once emitted, even during a camera turn.
  const impacts: {
    origin: T.Vector3;
    kind: Impact;
    age: number;
    basis: T.Quaternion | null;
    seed: number;
  }[] = [];
  function burst(origin: T.Vector3, kind: Impact) {
    if (impacts.length === 3) impacts.shift();
    impacts.push({
      origin: origin.clone(),
      kind,
      age: 0,
      basis: null,
      seed: Math.random() * tau,
    });
  }
  function stream() {
    const tint = valid ? 0x13ffab : 0xffb325;
    delta.subVectors(end, start);
    const angle = Math.atan2(delta.dot(up), delta.dot(right));
    const length = Math.hypot(delta.dot(up), delta.dot(right));
    point.lerpVectors(start, end, 0.5).addScaledVector(back, 0.08);
    stamp(halo, point, length * 1.5, 0.31, tint, angle);
    stamp(solid, point, length, 0.045, tint, angle);
    stamp(solid, point, length, 0.012, 0xffffff, angle);
    for (let j = 0; j < 22; j++) {
      const k = (j / 22 + clock * 0.79) % 1;
      const phase = tau * k * 2 - clock * 6 + (j % 2) * Math.PI;
      const wave = 0.11 * Math.sin(Math.PI * k);
      const offset = wave * Math.sin(phase);
      point
        .lerpVectors(start, end, k)
        .addScaledVector(back, 0.11 + wave * Math.cos(phase))
        .addScaledVector(right, -offset * Math.sin(angle))
        .addScaledVector(up, offset * Math.cos(angle));
      stamp(halo, point, 0.26, 0.19, tint, angle);
      stamp(star, point, 0.118, 0.118, j % 2 ? tint : 0xffffff, phase);
    }
    point.copy(end).addScaledVector(back, 0.15);
    const size = 0.53 + 0.048 * Math.cos(7 * clock);
    stamp(ring, point, size, size, tint);
    stamp(halo, point, 0.27, 0.27, tint);
    for (let i = 0; i < 4; i++) {
      const phase = (i * Math.PI) / 2 + clock * 1.95;
      const radius = 0.32 + 0.035 * Math.cos(8 * clock);
      point
        .copy(end)
        .addScaledVector(back, 0.15)
        .addScaledVector(right, Math.cos(phase) * radius)
        .addScaledVector(up, Math.sin(phase) * radius);
      stamp(solid, point, 0.13, 0.043, tint, phase);
    }
  }

  function tick(dt: number, camera: T.Camera) {
    clock += dt;
    group.visible = active || impacts.length > 0;
    if (!group.visible) return;
    for (const layer of layers) layer.count = 0;
    camera.getWorldQuaternion(facing);
    right.set(1, 0, 0).applyQuaternion(facing);
    up.set(0, 1, 0).applyQuaternion(facing);
    back.set(0, 0, 1).applyQuaternion(facing);
    if (active) {
      // Project both endpoints onto the same camera-facing plane before drawing the beam.
      const a = delta.subVectors(camera.position, start).dot(back);
      const b = delta.subVectors(camera.position, end).dot(back);
      if (a > 0 && b > 0) {
        start
          .sub(camera.position)
          .multiplyScalar(b / a)
          .add(camera.position);
        stream();
      }
    }
    for (let i = impacts.length - 1; i >= 0; i--) {
      const hit = impacts[i],
        kind = hit.kind;
      hit.basis ??= facing.clone();
      hit.age += dt;
      const win = kind === "win",
        fail = kind === "error";
      const t =
        hit.age / { pick: 0.4, snap: 0.68, error: 0.51, win: 1.78 }[kind];
      if (t >= 1) {
        impacts.splice(i, 1);
        continue;
      }
      const power = win ? 2.95 : kind === "snap" ? 1.12 : 0.72;
      const colors = palette[kind];
      const flash = Math.max(0, 1 - t * (win ? 5 : 2.88));
      point.copy(hit.origin).addScaledVector(back, 0.26);
      if (flash) {
        stamp(halo, point, 2 * power * flash, 2 * power * flash, colors[0]);
        stamp(
          star,
          point,
          1.18 * power * flash,
          0.73 * power * flash,
          0xfff6c2,
          hit.seed,
        );
      }
      for (let ripple = 0; ripple < 2; ripple++) {
        const p = t * (win ? 2.4 : 1.45) - ripple * 0.21;
        if (p < 0 || p > 1) continue;
        const size = power * (0.22 + 1.75 * p);
        stamp(ring, point, size, size, colors[ripple]);
      }
      if (fail && t < 0.56) {
        for (const angle of [-Math.PI / 4, Math.PI / 4])
          stamp(solid, point, 0.36, 0.07, 0xff4168, angle);
      }
      const n = win ? 92 : kind === "pick" ? 13 : 29;
      for (let j = 0; j < n; j++) {
        const phase = hit.seed + j * 2.39996;
        const speed = 0.5 + 0.5 * Math.sin(j * 97 + hit.seed);
        const k = Math.min(1, t * (1 + 0.48 * speed));
        if (k >= 1) continue;
        const radius = power * (0.54 + 0.87 * speed) * (1 - (1 - k) ** 2);
        const lift = win ? 5.2 * k - 6.9 * k * k : 0.19 * k - 0.45 * k * k;
        point
          .set(
            Math.cos(phase) * radius,
            Math.sin(phase) * radius + lift,
            0.26 + 0.58 * k * (1 + Math.sin(j)),
          )
          .applyQuaternion(hit.basis)
          .add(hit.origin);
        const size =
          (win ? 0.143 : 0.093) *
          (1.25 - 0.54 * speed) *
          Math.min(1, (1 - k) * 3.5);
        const c = colors[j % colors.length];
        if (j % 3 === 0) {
          stamp(halo, point, size * 3.75, size * 3.75, c);
          stamp(star, point, size * 1.9, size * 1.9, c, phase + k * 5);
        } else if (win) {
          stamp(
            solid,
            point,
            size * 0.61,
            size * 1.22,
            c,
            phase + 8 * k,
            phase + k * 11,
          );
        } else {
          stamp(solid, point, size * (2.3 - k), size * 0.31, c, phase);
          stamp(halo, point, size * 3.8, size * 1.35, c, phase);
        }
      }
    }
    for (const mesh of layers) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  function dispose() {
    group.removeFromParent();
    for (const mesh of layers) {
      mesh.material.map?.dispose();
      mesh.material.dispose();
      mesh.dispose();
    }
    plane.dispose();
  }
  return { burst, beam, tick, dispose };
}
