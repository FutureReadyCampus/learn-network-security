import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { scenery, stops, walker } from "./scenery";

type Props = {
  unit: number;
  selected: number;
  complete: number;
  review: boolean;
  onSelect: (index: number) => void;
  onEnter: (index: number) => void;
  fallback: () => void;
};

const clamp = T.MathUtils.clamp;
const nearestRow = (z: number) => clamp(Math.round(z / 14) * 14, -42, 0);
const nearestLane = (x: number) =>
  clamp(Math.round((x - 5) / 10) * 10 + 5, -5, 45);

export default function Village(props: Props) {
  const [aerial, setAerial] = useState(false);
  const wide = useRef(false);
  wide.current = aerial;
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const walk = useRef<(index: number, enter: boolean) => void>(() => {});
  const { unit, selected, review, complete } = props;
  useEffect(() => {
    const el = canvas.current!,
      wrap = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: el,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      latest.current.fallback();
      return;
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(48, 1, 0.09, 125);
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    const world = scenery(scene, unit);
    const hero = walker(scene);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const labels = Array.from(
      wrap.querySelectorAll<HTMLElement>(".village-stop"),
    );
    const started = latest.current.selected;
    const player = hero.root.position;
    player.set(stops[started].x, 0, stops[started].z + 0.58);
    let az = 0.42,
      tilt = 0.42,
      width = 1,
      height = 1,
      time = 0,
      prev = performance.now();
    hero.root.rotation.y = 0.24;
    const resize = new ResizeObserver(() => {
      width = Math.max(1, el.clientWidth);
      height = Math.max(1, el.clientHeight);
      camera.aspect = width / height;
      camera.fov = clamp(49 / camera.aspect, 46, 68);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, Math.sqrt(1900000 / (width * height)), 2),
      );
      renderer.setSize(width, height, false);
    });
    resize.observe(el);

    let destination = -1,
      observed = started;
    const points: { x: number; z: number }[] = [];
    const keys = new Set<string>();
    const canEnter = (i: number) =>
      latest.current.review || i <= latest.current.complete;
    function cancel() {
      points.length = 0;
      destination = -1;
    }
    function route(x: number, z: number) {
      cancel();
      const row = nearestRow(player.z),
        end = nearestRow(z);
      const lane = nearestLane(player.x);
      if (player.z - row < -1.56 || player.z - row > 3.6)
        points.push({ x: lane, z: row });
      if (row !== end) points.push({ x: lane, z: row }, { x: lane, z: end });
      if (z - end < -1.56 || z - end > 3.6)
        points.push({ x: nearestLane(x), z: end });
      points.push({ x, z });
    }
    walk.current = (i, enter) => {
      if (!canEnter(i)) {
        if (enter) latest.current.onSelect(i);
        return;
      }
      const stop = stops[i];
      route(stop.x, stop.z);
      if (!enter && Math.hypot(stop.x - player.x, stop.z - player.z) > 18) {
        cancel();
        player.set(stop.x, 0, stop.z + 0.58);
        hero.root.rotation.y = az;
      }
      if (enter) {
        destination = i;
        latest.current.onSelect(i);
      }
    };
    const ray = new T.Raycaster(),
      mouse = new T.Vector2(),
      ground = new T.Plane(new T.Vector3(0, 1, 0), 0),
      hit = new T.Vector3();
    let pointer = -1,
      px = 0,
      py = 0,
      drag = false;
    function start(e: PointerEvent) {
      if (pointer >= 0 || e.button !== 0) return;
      el.focus({ preventScroll: true });
      el.setPointerCapture(e.pointerId);
      pointer = e.pointerId;
      px = e.clientX;
      py = e.clientY;
      drag = false;
    }
    function turn(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      const dx = e.clientX - px,
        dy = e.clientY - py;
      if (!drag && Math.hypot(dx, dy) < 6) return;
      drag = true;
      az -= dx * 0.007;
      tilt = clamp(tilt + dy * 0.005, 0.22, 1.17);
      px = e.clientX;
      py = e.clientY;
    }
    function finish(e: PointerEvent) {
      if (pointer !== e.pointerId) return;
      pointer = -1;
      if (drag || e.type === "pointercancel") return;
      const r = el.getBoundingClientRect();
      mouse.set(
        (2 * (e.clientX - r.left)) / width - 1,
        1 - (2 * (e.clientY - r.top)) / height,
      );
      ray.setFromCamera(mouse, camera);
      if (!ray.ray.intersectPlane(ground, hit)) return;
      const x = clamp(hit.x, -5.8, 45.8),
        z = clamp(hit.z, -43.75, 4.3);
      if (Math.abs(x - nearestLane(x)) < 1.05) route(x, z);
      else route(x, clamp(z, nearestRow(z) - 1.5, nearestRow(z) + 3.5));
    }
    function keyboard(e: KeyboardEvent) {
      if (e.target !== document.body && !wrap.contains(e.target as Node))
        return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === "KeyE" && !e.repeat) {
        const i = stops.findIndex(
          (s) => Math.hypot(s.x - player.x, s.z - player.z) < 3.4,
        );
        if (i >= 0) walk.current(i, true);
      }
      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.code)
      ) {
        e.preventDefault();
        keys.add(e.code);
        cancel();
      }
    }
    function release(e: KeyboardEvent) {
      keys.delete(e.code);
    }
    function reset() {
      keys.clear();
      pointer = -1;
    }
    function fail() {
      latest.current.fallback();
    }
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", turn);
    el.addEventListener("pointerup", finish);
    el.addEventListener("pointercancel", finish);
    window.addEventListener("keydown", keyboard);
    window.addEventListener("keyup", release);
    wrap.addEventListener("focusout", reset);
    window.addEventListener("blur", reset);
    el.addEventListener("webglcontextlost", fail);
    const vec = new T.Vector3();
    const passable = (x: number, z: number) => {
      if (x < -5.99 || x > 45.99 || z < -43.75 || z > 4.6) return false;
      const gap = z - nearestRow(z);
      return (gap >= -1.56 && gap <= 3.6) || Math.abs(x - nearestLane(x)) < 1.1;
    };
    renderer.setAnimationLoop((now) => {
      if (document.hidden || now - prev < 14) return;
      const dt = Math.min(0.065, (now - prev) / 1000);
      prev = now;
      if (!reduced) time += dt;
      let moving = false;
      if (latest.current.selected !== observed) {
        observed = latest.current.selected;
        if (observed !== destination) walk.current(observed, false);
      }
      const cos = Math.cos(az),
        sin = Math.sin(az);
      if (keys.size) {
        const x =
          Number(keys.has("KeyD") || keys.has("ArrowRight")) -
          Number(keys.has("KeyA") || keys.has("ArrowLeft"));
        const z =
          Number(keys.has("KeyS") || keys.has("ArrowDown")) -
          Number(keys.has("KeyW") || keys.has("ArrowUp"));
        const dx = x * cos + z * sin,
          dz = z * cos - x * sin;
        const step = (dt * 6) / Math.max(1, Math.hypot(dx, dz));
        if (passable(player.x + dx * step, player.z)) player.x += dx * step;
        if (passable(player.x, player.z + dz * step)) player.z += dz * step;
        moving = !!(dx || dz);
        if (moving) hero.root.rotation.y = Math.atan2(dx, dz);
      } else if (points.length) {
        const { x, z } = points[0],
          dx = x - player.x,
          dz = z - player.z;
        const distance = Math.hypot(dx, dz);
        const fraction = Math.min(1, (dt * 8) / Math.max(distance, 0.001));
        player.x += fraction * dx;
        player.z += fraction * dz;
        if (distance > 0.03) hero.root.rotation.y = Math.atan2(dx, dz);
        moving = true;
        if (fraction === 1) points.shift();
        if (!points.length && destination >= 0) {
          const i = destination;
          destination = -1;
          if (canEnter(i)) latest.current.onEnter(i);
        }
      }
      hero.tick(time, moving);
      world.water.offset.x = time * 0.018;
      if (scene.fog instanceof T.FogExp2)
        scene.fog.density = wide.current ? 0.009 : 0.029;
      const radius = wide.current ? 35 : 7.25;
      const pitch = wide.current ? 1.12 : tilt;
      camera.position.set(
        player.x + sin * Math.cos(pitch) * radius,
        1 + Math.sin(pitch) * radius,
        player.z + cos * Math.cos(pitch) * radius,
      );
      world.cutaway.normal.set(-sin, 0, -cos);
      world.cutaway.constant =
        sin * player.x + cos * player.z + (wide.current ? 64 : 1.84);
      camera.lookAt(player.x - sin * 1.8, 1, player.z - cos * 1.8);
      camera.updateMatrixWorld();
      labels.forEach((tag, i) => {
        const { x, z } = stops[i];
        const dist = Math.hypot(x - player.x, z - player.z);
        vec
          .set(x, 2.98 + 0.065 * Math.sin(2 * time + i), z - 2)
          .project(camera);
        const left = (vec.x + 1) * width * 0.5,
          top = (1 - vec.y) * height * 0.5;
        tag.hidden =
          vec.z > 1 ||
          vec.z < -1 ||
          dist > (wide.current ? 43 : 12) ||
          left < 19 ||
          left > width - 19 ||
          top < 21 ||
          top > height - 25;
        if (!tag.hidden) {
          tag.style.transform =
            "translate3d(" +
            Math.round(left - 22) +
            "px," +
            Math.round(top - 22) +
            "px,0) scale(" +
            (dist > 10 ? 0.87 : 1) +
            ")";
          tag.style.zIndex = String(Math.round(30 - dist));
        }
      });
      renderer.render(scene, camera);
    });
    return () => {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", turn);
      el.removeEventListener("pointerup", finish);
      el.removeEventListener("pointercancel", finish);
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("keyup", release);
      wrap.removeEventListener("focusout", reset);
      window.removeEventListener("blur", reset);
      el.removeEventListener("webglcontextlost", fail);
      world.dispose();
      const resources = new Set<T.Material | T.BufferGeometry>();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          resources.add(o.geometry);
          resources.add(o.material);
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
      resources.forEach((r) => r.dispose());
      renderer.dispose();
    };
  }, [unit]);
  return (
    <div
      ref={host}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        isolation: "isolate",
      }}
    >
      <canvas
        key={unit}
        className="village-scene"
        aria-label="마을 걷기. 바닥을 누르거나 WASD로 걷고 E로 입장해요."
        ref={canvas}
        tabIndex={0}
        style={{
          display: "block",
          width: "100%",
          height: "100%",
          touchAction: "none",
          cursor: "grab",
        }}
      />
      <button
        type="button"
        className="village-zoom"
        aria-label={aerial ? "가까이 보기" : "마을 내려다보기"}
        title={aerial ? "가까이 보기" : "마을 내려다보기"}
        onClick={() => setAerial((v) => !v)}
        style={{
          position: "absolute",
          right: 12,
          top: 12,
          width: 44,
          height: 44,
          display: "grid",
          placeItems: "center",
          border: "2px solid white",
          borderRadius: 14,
          padding: 0,
          cursor: "pointer",
          color: "white",
          background: "#183a58ea",
          boxShadow: "0 3px 8px #183a5844",
          touchAction: "manipulation",
          zIndex: 34,
        }}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        >
          <circle cx={10} cy={10} r={7} />
          <path d="M15 15L21 21M7 10H13" />
          {aerial && <path d="M10 7V13" />}
        </svg>
      </button>
      {stops.map((_, i) => {
        const locked = !review && i > complete,
          active = i === selected;
        return (
          <button
            type="button"
            className="village-stop"
            data-index={i}
            aria-disabled={locked}
            aria-label={
              String(i + 1) +
              "번 " +
              (locked ? "잠김" : i < complete ? "다시 하기" : "입장")
            }
            hidden
            key={i}
            onClick={() => walk.current(i, true)}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 44,
              height: 44,
              padding: 0,
              borderRadius: "50%",
              border: "3px solid white",
              boxShadow: active
                ? "0 0 0 4px #ffc02e,0 7px 12px #572f0880"
                : "0 4px 9px #08163866",
              background: active
                ? "#ffd440"
                : locked
                  ? "#34526a"
                  : i < complete
                    ? "#03755f"
                    : "#2258ad",
              color: active ? "#392012" : "white",
              font: "900 17px system-ui",
              cursor: locked ? "not-allowed" : "pointer",
              touchAction: "manipulation",
            }}
          >
            {i + 1}
            <span
              style={{
                position: "absolute",
                bottom: -9,
                left: 13,
                borderLeft: "6px solid transparent",
                borderRight: "6px solid transparent",
                borderTop: "7px solid white",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
