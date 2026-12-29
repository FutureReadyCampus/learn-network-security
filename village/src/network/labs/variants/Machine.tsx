import * as T from "three";
import { useEffect, useRef, useState } from "react";
import { createEffects } from "../world/effects";
import { buildHarbor } from "./city/harbor";
import { createProps } from "./city/props";
import { stops } from "./city/patrol";
import type { Board } from "./board";
import "./city/city.css";

type Props = {
  kind: number;
  stage: number;
  board: Board;
  hard: boolean;
  press: (i: number) => void;
  fallback: () => void;
};
export default function Machine(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null),
    latest = useRef(props),
    labels = useRef<HTMLDivElement>(null);
  latest.current = props;
  const { kind, hard, board, stage } = props;
  const [grab, setGrab] = useState(-1);
  useEffect(() => {
    const el = canvas.current!;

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
      camera = new T.PerspectiveCamera(55, 1, 0.06, 200);
    const harbor = buildHarbor(scene);
    const fx = createEffects(scene);
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;

    const [cx, cz] = stops[kind];
    const device = createProps(kind, latest.current.board, stage);
    const facing = [
      0,
      1.57,
      2.9,
      Math.PI,
      -2.9,
      -1.57,
      0.18,
      -1.36,
      1.57,
      Math.PI,
    ][kind];
    device.root.rotation.y = facing;
    device.root.position.set(cx, 0, cz);
    scene.add(device.root);
    let elapsed = 0,
      prev = performance.now(),
      old: Board | undefined;
    const ray = new T.Raycaster(),
      point = new T.Vector2(),
      vec = new T.Vector3();
    const roots: T.Object3D[] = device.targets;
    let pointer = -1,
      down = -1,
      sx = 0,
      sy = 0,
      moved = false;
    const project = (o: T.Object3D) => o.getWorldPosition(vec).project(camera);
    function hit(e: PointerEvent) {
      const r = el.getBoundingClientRect();
      point.set(
        (2 * (e.clientX - r.left)) / r.width - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      );
      ray.setFromCamera(point, camera);
      const obj = ray.intersectObjects(roots, true)[0]?.object;
      let node: T.Object3D | null | undefined = obj;
      while (node) {
        const index = roots.indexOf(node);
        if (index >= 0) return index;
        node = node.parent;
      }
      let best = 27,
        result = -1;
      roots.forEach((o, i) => {
        const v = project(o),
          d = Math.hypot(
            ((point.x - v.x) * r.width) / 2,
            ((point.y - v.y) * r.height) / 2,
          );
        if (d < best) {
          best = d;
          result = i;
        }
      });
      return result;
    }
    const tap = (i: number) => {
      if (i >= 0) latest.current.press(i);
    };
    function start(e: PointerEvent) {
      if (pointer >= 0 || e.button !== 0) return;
      pointer = e.pointerId;
      el.setPointerCapture(pointer);
      sx = e.clientX;
      sy = e.clientY;
      moved = false;

      down = hit(e);
      if (down >= 0) setGrab(down);
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) moved = true;
      if (down >= 0 && moved && (kind === 2 || kind === 5)) {
        const i = hit(e);
        const a = roots[down].getWorldPosition(new T.Vector3());
        const b =
          i >= 0
            ? roots[i].getWorldPosition(new T.Vector3())
            : ray.ray.at(camera.position.distanceTo(a), new T.Vector3());
        if (!reduced) fx.beam(a, b, i >= 0);
      }
    }
    function clear() {
      pointer = down = -1;
      setGrab(-1);
      fx.beam(vec, null, false);
    }
    function end(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      if (down >= 0) {
        const i = hit(e);
        if (kind === 7 && Math.abs(e.clientY - sy) > 22) {
          const level = latest.current.board.tiles[down].fill!;
          if ((e.clientY < sy && level < 3) || (e.clientY > sy && level > 1)) {
            tap(down);
            if (e.clientY > sy) tap(down);
          }
        } else if (
          moved &&
          i !== down &&
          (kind === 2 || kind === 5) &&
          i >= 0
        ) {
          tap(down);
          tap(i);
        } else if (!moved || i === down) tap(down);
      }
      clear();
    }
    const fallback = () => latest.current.fallback();
    // The last pointerup may open the success dialog directly under the finger.
    // Suppress the synthetic tap that would activate a second button there.
    const suppressClick = (event: TouchEvent) => event.preventDefault();
    el.addEventListener("touchstart", suppressClick, { passive: false });
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", clear);
    el.addEventListener("webglcontextlost", fallback);
    let w = 1,
      h = 1,
      dirty = true;
    const obs = new ResizeObserver(() => {
      w = Math.max(1, el.clientWidth);
      h = Math.max(1, el.clientHeight);
      camera.aspect = w / h;
      dirty = true;
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, Math.sqrt(1450000 / (w * h)), 1.75),
      );
      renderer.setSize(w, h, false);
    });
    obs.observe(el);
    function position() {
      const width = kind === 0 ? 5.45 : kind === 5 ? 7.25 : 7.05;
      const height = kind === 0 ? 4.55 : 4.95;
      const dist = kind === 0 || kind === 5 ? 6.4 : 8.4;
      camera.position.set(
        cx + Math.sin(facing) * dist,
        [2.42, 2.25, 3.85, 3.5, 2.5, 2.6, 2.4, 2.7, 2.4, 3.2][kind],
        cz + Math.cos(facing) * dist,
      );
      camera.lookAt(cx, 1.38, cz);
      camera.fov =
        (2 *
          Math.atan(
            Math.max(height, width / camera.aspect) / (2 * (dist - 0.55)),
          ) *
          180) /
        Math.PI;
      camera.updateProjectionMatrix();
    }
    renderer.setAnimationLoop((now) => {
      if (document.hidden || now - prev < 15) return;
      const dt = Math.min(0.05, (now - prev) * 0.001);
      prev = now;
      if (!reduced) elapsed += dt;
      const props = latest.current;
      if (dirty) {
        position();
        dirty = false;
      }
      if (old !== props.board) {
        const b = props.board;
        device.update(b);
        if (old && !reduced)
          roots.forEach((o, i) => {
            const a = old?.tiles[i],
              tile = b.tiles[i];
            if (
              tile.label !== a?.label ||
              tile.lit !== a.lit ||
              tile.selected !== a.selected
            )
              fx.burst(
                o.getWorldPosition(new T.Vector3()),
                b.solved ? "win" : b.error ? "error" : "snap",
              );
          });
        old = b;
      }
      device.tick(elapsed);
      camera.updateMatrixWorld();
      harbor.tick(elapsed);
      const anchors = labels.current?.children;
      if (anchors) {
        roots.forEach((o, i) => {
          const tag = anchors[i] as HTMLElement;
          if (!tag) return;
          const v = project(o);
          tag.hidden =
            v.z >= 1 ||
            v.z <= -1 ||
            Math.abs(v.x) > 1.08 ||
            Math.abs(v.y) > 1.05;
          if (!tag.hidden) {
            const v = project(o);
            tag.style.left = ((v.x + 1) * w) / 2 + "px";
            tag.style.top = ((1 - v.y) * h) / 2 + "px";
          }
        });
      }
      fx.tick(dt, camera);
      renderer.render(scene, camera);
    });
    return () => {
      renderer.setAnimationLoop(null);
      obs.disconnect();
      el.removeEventListener("touchstart", suppressClick);
      el.removeEventListener("pointerdown", start);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", clear);
      el.removeEventListener("webglcontextlost", fallback);
      device.dispose();
      fx.dispose();
      harbor.dispose();
      renderer.dispose();
    };
  }, [kind, hard, stage]);
  return (
    <>
      <canvas ref={canvas} aria-label="3D 작업대" className="city-canvas" />
      <div className="city-labels" ref={labels}>
        {board.tiles.map((tile, i) => (
          <span
            key={i}
            data-id={i}
            data-lit={tile.lit}
            data-active={grab === i || tile.selected}
          >
            {tile.label}
          </span>
        ))}
      </div>
    </>
  );
}
