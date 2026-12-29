import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { actor } from "./actor";
import { apparatus } from "./apparatus";
import { setDesign } from "./sets";
import type { Mission } from "./rules.mjs";

function studio() {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const generator = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  const env = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  return { renderer, env };
}
let shared: ReturnType<typeof studio> | undefined;
let idle: number;
function release(scene: T.Scene) {
  const resources = new Set<{ dispose(): void }>();
  scene.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) resources.add(obj);
    if (obj instanceof T.Light && obj.shadow) resources.add(obj.shadow);
    if (
      obj instanceof T.Mesh ||
      obj instanceof T.Sprite ||
      obj instanceof T.Line ||
      obj instanceof T.Points
    ) {
      resources.add(obj.geometry);
      for (const mat of [obj.material].flat()) {
        resources.add(mat);
        for (const v of Object.values(mat))
          if (v instanceof T.Texture) resources.add(v);
      }
    }
  });
  resources.forEach((v) => v.dispose());
}
type Playback = { beat: number; playing: boolean; manual: boolean };
export function mountWorld(
  host: HTMLElement,
  m: Mission,
  state: () => Playback,
  fail: () => void,
) {
  clearTimeout(idle);
  const { renderer, env } = (shared ??= studio());
  const canvas = renderer.domElement;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 70);
  const set = setDesign(m),
    kid = actor(m),
    prop = apparatus(m),
    night = set.night;
  scene.environment = env.texture;
  scene.environmentIntensity = night ? 0.28 : 0.46;
  scene.fog = new T.Fog(night ? 0x45527d : 0xffedd0, 10, 58);
  scene.background = new T.Color(night ? 0x334565 : 0x9be0fd);
  kid.root.position.x = -1.22;
  prop.root.position.x = 1.15;
  const key = new T.DirectionalLight(
    night ? 0xb7d6ff : 0xffe1b8,
    night ? 1.48 : 2.35,
  );
  key.position.set(-3, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(host.clientWidth < 480 ? 512 : 1024);
  Object.assign(key.shadow.camera, {
    left: -4,
    right: 4,
    top: 4,
    bottom: -4,
    near: 0.2,
    far: 15,
  });
  key.shadow.normalBias = 0.014;
  key.shadow.bias = -0.0003;
  const edge = new T.DirectionalLight(night ? 0x86cbff : 0xffefd4, 2.2);
  edge.position.set(1, 3, -4);
  scene.add(
    key,
    edge,
    new T.HemisphereLight(
      night ? 0xb3caff : 0xfffcfa,
      0xf0b490,
      night ? 0.68 : 1.22,
    ),
    set.root,
    kid.root,
    prop.root,
  );
  const shade = document.createElement("canvas");
  shade.width = shade.height = 128;
  const ctx = shade.getContext("2d")!,
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#10081ccc");
  g.addColorStop(1, "#10081c00");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const ao = new T.CanvasTexture(shade);
  for (const x of [-1.22, 1.15]) {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(x < 0 ? 1.65 : 3, 1.5),
      new T.MeshBasicMaterial({
        map: ao,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, 0.009, 0);
    scene.add(shadow);
  }
  host.append(canvas);
  let x = 0,
    y = 0,
    toX = 0,
    toY = 0,
    t = 0,
    phase = state().beat,
    prev = performance.now(),
    raf = 0,
    dirty = true;
  function size() {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.max(3.45, 5.55 / camera.aspect) / 12),
    );
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 1152 / w));
    renderer.setSize(w, h, false);
    dirty = true;
  }
  function point(e: PointerEvent) {
    const r = host.getBoundingClientRect();
    toX = (2 * (e.clientX - r.left)) / r.width - 1;
    toY = (2 * (e.clientY - r.top)) / r.height - 1;
  }
  function reset() {
    toX = toY = 0;
  }
  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    // The first RAF timestamp can precede the synchronous setup render.
    const dt = T.MathUtils.clamp((now - prev) / 1000, 0, 0.2);
    prev = now;
    const { playing, manual, beat } = state();
    if (document.hidden) return;
    if (
      !dirty &&
      beat === phase &&
      (manual ||
        ((!playing || phase === 3) &&
          Math.abs(toX - x) + Math.abs(toY - y) < 0.001))
    )
      return;
    dirty = false;
    if (beat < phase) t = 0;
    if (manual || beat < phase) phase = beat;
    else if (playing) phase = Math.min(beat, phase + dt * 1.22);
    if (playing && !manual && phase < 3) t += dt;
    if (m.id === "u01-05") {
      const dawn = T.MathUtils.smoothstep(phase, 1.2, 2);
      key.color.setRGB(0.47 + 0.53 * dawn, 0.67 + 0.09 * dawn, 1 - 0.56 * dawn);
      key.intensity = 1.48 + 1.2 * dawn;
      scene.environmentIntensity = 0.28 + 0.18 * dawn;
    }
    x = manual ? 0 : T.MathUtils.damp(x, toX, 6, dt);
    y = manual ? 0 : T.MathUtils.damp(y, toY, 6, dt);
    const yaw = x * 0.31 + 0.026 * Math.sin(0.65 * t);
    camera.position.set(6 * Math.sin(yaw), 1.74 - y * 0.85, 6 * Math.cos(yaw));
    camera.lookAt(0, 1.29, 0);
    set.update(t, phase);
    kid.update(t, phase, x);
    prop.update(t, phase);
    renderer.render(scene, camera);
  }
  const observer = new ResizeObserver(size);
  observer.observe(host);
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerleave", reset);
  host.addEventListener("pointercancel", reset);
  canvas.addEventListener("webglcontextlost", fail);
  function close() {
    cancelAnimationFrame(raf);
    observer.disconnect();
    host.removeEventListener("pointermove", point);
    host.removeEventListener("pointerleave", reset);
    host.removeEventListener("pointercancel", reset);
    canvas.removeEventListener("webglcontextlost", fail);
    canvas.remove();
    release(scene);
    renderer.renderLists.dispose();
    idle = window.setTimeout(
      () => {
        env.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        shared = undefined;
      },
      renderer.getContext().isContextLost() ? 0 : 45000,
    );
  }
  try {
    size();
    frame(prev);
  } catch (error) {
    close();
    throw error;
  }
  return close;
}
