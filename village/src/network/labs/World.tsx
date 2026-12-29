import { touchMenu } from "./LabPicker";
import { skyway } from "./world/skyway";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { buildWorld, place, names, colors } from "./world/model";
import { createEffects } from "./world/effects";
import { createHand, sockets } from "./world/hand";
const settings = ["자동", "낮음", "중간", "높음"];
type Props = {
  done: boolean;
  hard: boolean;
  error: boolean;
  grouped?: boolean;
  buffer?: {
    capacity: number;
    fill: number;
    threshold: number;
    trace: string[];
  };
  zone: number;
  values: number[];
  passed: number[];
  labels: string[];
  readout?: string;
  onAction: (index: number) => void;
  onZone: (zone: number) => void;
  onFallback: () => void;
};
export default function World(props: Props) {
  const [notice, tell] = useState("");
  const stick = useRef({ x: 0, y: 0 });
  function steer(e: React.PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    if (e.type === "pointerdown") el.setPointerCapture(e.pointerId);
    if (!el.hasPointerCapture(e.pointerId)) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2;
    const d = Math.max(30, Math.hypot(x, y));
    stick.current = { x: x / d, y: y / d };
    el.style.setProperty("--sx", (30 * x) / d + "px");
    el.style.setProperty("--sy", (30 * y) / d + "px");
  }
  const player = useRef<SVGGElement>(null);
  const host = useRef<HTMLDivElement>(null),
    latest = useRef(props);
  latest.current = props;
  const [explore, setExplore] = useState(false),
    [paused, setPaused] = useState(false),
    [quality, setQuality] = useState(0),
    [near, setNear] = useState(-1);
  const engine = useRef<{
    update: () => void;
    mode: () => void;
    refresh: () => void;
  } | null>(null);
  const state = useRef({ explore, paused, quality });
  state.current = { explore, paused, quality };
  useEffect(() => {
    const root = host.current!;
    let render: T.WebGLRenderer;
    const fallback = () => latest.current.onFallback();
    try {
      render = new T.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      fallback();
      return;
    }
    const canvas = render.domElement;
    root.append(canvas);
    canvas.style.cssText =
      "width:100%;height:100%;display:block;touch-action:none";
    canvas.tabIndex = 0;
    canvas.setAttribute(
      "aria-label",
      "3D 실습실. 방향키로 선택하고 E로 조작하세요.",
    );
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(45, 1, 0.05, 80);
    scene.background = new T.Color(0xace7ff);
    scene.fog = new T.FogExp2(0xc8f1ff, 0.036);
    const sun = new T.DirectionalLight(0xffefd2, 2.35);
    sun.position.set(-8, 15, 7);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -19,
      right: 19,
      top: 19,
      bottom: -19,
      near: 0.1,
      far: 52,
    });
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = 0.022;
    sun.shadow.mapSize.set(2048, 2048);
    render.shadowMap.type = T.PCFSoftShadowMap;
    render.shadowMap.autoUpdate = false;
    scene.add(new T.HemisphereLight(0xfffbfa, 0xc8ddfd, 1.54), sun);
    let world: ReturnType<typeof buildWorld>;
    try {
      world = buildWorld(scene);
    } catch {
      canvas.remove();
      render.dispose();
      fallback();
      return;
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const rail = skyway(scene);
    const fx = createEffects(scene),
      hand = createHand(camera, scene);
    let destination = -1,
      caught = -1,
      dock = -1,
      ports: string[] = [],
      moved = false,
      win = false,
      startX = 0,
      startY = 0,
      pointer = -1;
    let lastX = 0,
      lastY = 0;
    let clearNotice: number | undefined;
    const message = (msg: string) => {
      tell(msg);
      clearTimeout(clearNotice);
      clearNotice = window.setTimeout(() => tell(""), 1600);
    };
    const held = new Set<string>();
    const ray = new T.Raycaster(),
      point = new T.Vector2();
    let current = -1,
      hover = -1,
      yaw = 0,
      pitch = 0,
      drag = false,
      nearby = -1,
      frame = 0,
      last = 0,
      t = 0;
    let autoQuality = 3,
      sampleStart = 0,
      frames = 0;
    const level = () => state.current.quality || autoQuality;
    function resize() {
      const w = Math.max(root.clientWidth, 1),
        h = Math.max(root.clientHeight, 1);
      render.setPixelRatio(
        Math.min(window.devicePixelRatio, [0, 0.88, 1.17, 1.7][level()]),
      );
      render.setSize(w, h, false);
      render.shadowMap.enabled = level() >= 2;
      render.shadowMap.needsUpdate = true;
      camera.aspect = w / h;
      camera.fov = state.current.explore
        ? 65
        : (2 * Math.atan(Math.max(0.465, 0.68 / camera.aspect)) * 180) /
          Math.PI;
      camera.updateProjectionMatrix();
    }
    function mode() {
      stick.current = { x: 0, y: 0 };
      clear();
      canvas.style.cursor = "";
      resize();
      if (!state.current.explore) {
        camera.position.copy(place(current, 6.85));
        camera.position.y = 3.85;
        camera.position.add(
          new T.Vector3(0.65, 0, 0).applyAxisAngle(
            new T.Vector3(0, 1, 0),
            (-current * Math.PI) / 4,
          ),
        );
        sun.position
          .set(-8, 15, 7)
          .applyAxisAngle(new T.Vector3(0, 1, 0), (-current * Math.PI) / 4);
        const target = place(current, 0.35);
        target.y = 2.19;
        camera.lookAt(target);
      } else {
        camera.position.copy(place(current, 3.9));
        camera.position.y = 2.55;
        yaw = (-current * Math.PI) / 4 - Math.PI + 0.23;
        pitch = -0.155;
      }
    }
    function update() {
      const { zone, labels, values, passed, readout } = latest.current;
      const changed = current !== zone;
      if (changed) {
        clear();
        current = zone;
        mode();
      }
      if (!changed && !win && latest.current.done && !reduced.matches) {
        const center = place(zone, 1.3);
        center.y = 2.6;
        fx.burst(center, "win");
      }
      win = latest.current.done;
      world.update(
        zone,
        labels,
        values,
        passed,
        readout || "",
        latest.current.grouped,
        latest.current.buffer,
      );
    }
    engine.current = {
      update,
      mode,
      refresh() {
        autoQuality = 3;
        sampleStart = frames = 0;
        resize();
      },
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    function hit(e: PointerEvent) {
      const b = canvas.getBoundingClientRect();
      point.set(
        ((e.clientX - b.left) / b.width) * 2 - 1,
        1 - ((e.clientY - b.top) / b.height) * 2,
      );
      ray.setFromCamera(point, camera);
      if (current === 0 && ray.intersectObject(world.lever, true).length)
        return 8;
      const hits = ray.intersectObjects(
        world.targets.filter(
          (_, i) =>
            i < latest.current.labels.length || (i === 8 && current === 0),
        ),
        false,
      );
      return hits.length
        ? world.targets.findIndex((key) => key === hits[0].object)
        : -1;
    }
    function openStation(i: number) {
      if (i < 0) return;
      latest.current.onZone(i);
      setExplore(false);
    }
    function activate(index: number, location?: T.Vector3) {
      if (state.current.explore) {
        openStation(nearby);
        return;
      }
      if (
        latest.current.done ||
        index < 0 ||
        (index >= latest.current.labels.length &&
          !(current === 0 && index === 8))
      )
        return;
      const origin =
        location ??
        world.targets[index]
          .getWorldPosition(new T.Vector3())
          .lerp(camera.position, 0.065);
      latest.current.onAction(index);
      if (!reduced.matches) {
        hand.fire();
        frameBurst = origin;
      }
    }
    let frameBurst: T.Vector3 | undefined;
    function down(e: PointerEvent) {
      if (
        state.current.paused ||
        (!e.isPrimary && !state.current.explore) ||
        e.button !== 0 ||
        pointer >= 0
      )
        return;
      canvas.focus({ preventScroll: true });
      pointer = e.pointerId;
      lastX = startX = e.clientX;
      lastY = startY = e.clientY;
      moved = false;
      canvas.setPointerCapture(pointer);
      if (state.current.explore) {
        drag = true;
        hit(e);
        return;
      }
      if (latest.current.done) return;
      caught = hit(e);
      if (caught < 0) return;
      tell("");
      canvas.style.cursor = "grabbing";
      const origin = (caught === 8 ? world.lever : world.targets[caught])
        .getWorldPosition(new T.Vector3())
        .lerp(camera.position, 0.08);
      if (!reduced.matches) fx.burst(origin, "pick");
      if (caught !== 8) {
        const { labels, hard } = latest.current;
        ports = sockets(current, labels, hard);
        // Arrange the application tasks by receiving role instead of mirroring the keys.
        const reverse = current === 4 || (hard && current >= 2);
        destination = reverse ? ports.length - 1 - caught : caught;
        if (reverse) ports = ports.slice().reverse();
        world.pick(caught, ports, labels[caught]);
        dock = world.pointAt(ray.ray, camera, ports, destination);
      }
    }
    function release() {
      if (caught >= 0) world.release(caught);
      world.pull();
      pointer = caught = dock = -1;
      drag = moved = false;
      canvas.style.cursor = "";
    }
    function up(e: PointerEvent) {
      if (e.pointerId !== pointer) return;
      const index = caught;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 7) moved = true;
      hit(e);
      if (state.current.explore) {
        if (!moved) openStation(world.deviceAt(ray.ray));
      } else if (index >= 0 && !state.current.paused) {
        const lever = index === 8;
        if (!lever) dock = world.pointAt(ray.ray, camera, ports, destination);
        const fits = lever
          ? (latest.current.grouped ? 1 : -1) * (e.clientX - startX) > 16
          : dock === destination;
        if (!moved || fits) {
          activate(
            index,
            moved && !lever
              ? world.port(destination).lerp(camera.position, 0.07)
              : undefined,
          );
        } else {
          message(
            lever
              ? latest.current.grouped
                ? "레버를 오른쪽으로 밀어 보세요"
                : "레버를 왼쪽으로 당겨 보세요"
              : dock < 0
                ? "화면의 소켓 위에 칩을 놓아 보세요"
                : "다른 소켓이에요. 표시를 확인하세요.",
          );
          if (!reduced.matches) fx.burst(world.carried.position, "error");
        }
      }
      release();
    }
    function move(e: PointerEvent) {
      if (state.current.paused || (!e.isPrimary && pointer !== e.pointerId))
        return;
      if (
        pointer === e.pointerId &&
        Math.hypot(e.clientX - startX, e.clientY - startY) > 7
      )
        moved = true;
      const target = hit(e);
      if (state.current.explore) {
        if (drag) {
          yaw -= (e.clientX - lastX) * 0.005;
          pitch = T.MathUtils.clamp(
            pitch - (e.clientY - lastY) * 0.005,
            -1.2,
            1.2,
          );
          lastX = e.clientX;
          lastY = e.clientY;
        }
        canvas.style.cursor = drag
          ? "grabbing"
          : world.deviceAt(ray.ray) >= 0
            ? "pointer"
            : "grab";
      } else if (caught >= 0) {
        if (caught !== 8)
          dock = world.pointAt(ray.ray, camera, ports, destination);
        else
          world.pull(
            T.MathUtils.clamp(
              (latest.current.grouped ? 0.86 : -0.86) -
                (e.clientX - startX) / 36,
              -1,
              1,
            ),
          );
      } else {
        hover = target;
        canvas.style.cursor =
          hover >= 0 && !latest.current.done ? "grab" : "default";
      }
    }
    function wheel(e: WheelEvent) {
      if (!state.current.explore || state.current.paused) return;
      e.preventDefault();
      wheelStep = T.MathUtils.clamp(wheelStep - e.deltaY * 0.007, -2.5, 2.5);
    }
    let wheelStep = 0;
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        clear();
        if (!e.repeat) setPaused((p) => !p);
        return;
      }
      if (state.current.paused || pointer >= 0) return;
      if (
        ![
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "KeyE",
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "Enter",
        ].includes(e.code)
      )
        return;
      e.preventDefault();
      held.add(e.code);
      if (e.repeat) return;
      if (e.code === "KeyE" || e.code === "Enter") activate(hover);
      else if (!state.current.explore) {
        const n = current === 0 ? 9 : latest.current.labels.length;
        hover =
          hover < 0 ? 0 : (hover + (/Left|Up/.test(e.code) ? -1 : 1) + n) % n;
      }
    }
    function stop(e: KeyboardEvent) {
      held.delete(e.code);
    }
    function clear() {
      release();
      held.clear();
      hover = -1;
      wheelStep = 0;
    }
    update();
    canvas.addEventListener("wheel", wheel, { passive: false });
    canvas.addEventListener("keydown", key);
    canvas.addEventListener("keyup", stop);
    canvas.addEventListener("blur", clear);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("lostpointercapture", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("webglcontextlost", fallback);
    const sites = names.map((_, i) => place(i, 0));
    function walk(dt: number) {
      const axis = (a: string, b: string) =>
        Number(held.has(a)) - Number(held.has(b));
      yaw += axis("ArrowLeft", "ArrowRight") * dt * 1.7;
      pitch = T.MathUtils.clamp(
        pitch + axis("ArrowUp", "ArrowDown") * dt,
        -1.2,
        1.2,
      );
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      const delta = new T.Vector3(
        axis("KeyD", "KeyA") + stick.current.x,
        0,
        axis("KeyS", "KeyW") + stick.current.y,
      )
        .clampLength(0, 1)
        .multiplyScalar(dt * 4.8)
        .applyAxisAngle(new T.Vector3(0, 1, 0), yaw);
      const step = wheelStep * (reduced.matches ? 1 : Math.min(1, dt * 12));
      wheelStep -= step;
      delta.x -= Math.sin(yaw) * step;
      delta.z -= Math.cos(yaw) * step;
      const pos = camera.position;
      for (const k of ["x", "z"] as const) {
        pos[k] += delta[k];
        if (Math.abs(pos.x) < 2.43 && Math.abs(pos.z) < 2.43)
          pos[k] -= delta[k];
      }
      const radius = Math.hypot(pos.x, pos.z);
      if (radius > 9.8) {
        pos.x *= 9.8 / radius;
        pos.z *= 9.8 / radius;
      }
      const found = sites.findIndex(
        (s) =>
          s.distanceTo(pos) < 6.24 &&
          (pos.x - s.x) * Math.sin(yaw) + (pos.z - s.z) * Math.cos(yaw) > 1.1,
      );
      player.current?.setAttribute(
        "transform",
        "translate(" +
          (60 + pos.x * 3.56) +
          " " +
          (60 + pos.z * 3.56) +
          ") rotate(" +
          (-yaw * 180) / Math.PI +
          ")",
      );
      if (nearby !== found) {
        nearby = found;
        setNear(found);
      }
    }
    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      if (state.current.paused || document.hidden) {
        sampleStart = frames = 0;
        return;
      }
      if (now - last < (level() === 1 ? 30 : 13)) return;
      // Adapt only downwards during a session, without repeated quality oscillation.
      if (!state.current.quality && autoQuality > 1) {
        if (!sampleStart) sampleStart = now;
        frames++;
        if (now - sampleStart >= 2400) {
          if ((frames * 1000) / (now - sampleStart) < 38) {
            autoQuality--;
            resize();
          }
          sampleStart = frames = 0;
        }
      }
      last = now;
      if (state.current.explore) walk(dt);
      if (!reduced.matches) t += dt;
      rail.tick(dt, reduced.matches);
      world.animate(t, reduced.matches, hover, camera);
      hand.tick(t, point, caught >= 0, reduced.matches, state.current.explore);
      if (!reduced.matches) {
        if (frameBurst) {
          rail.pulse();
          fx.burst(frameBurst, latest.current.error ? "error" : "snap");
          frameBurst = undefined;
        }
        fx.beam(
          hand.origin(),
          caught >= 0
            ? caught === 8
              ? world.lever.getWorldPosition(new T.Vector3())
              : world.carried.position
            : null,
          dock === destination,
        );
        fx.tick(dt, camera);
      }
      try {
        render.render(scene, camera);
      } catch {
        cancelAnimationFrame(frame);
        fallback();
      }
    }
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      engine.current = null;
      canvas.removeEventListener("webglcontextlost", fallback);
      clearTimeout(clearNotice);
      rail.dispose();
      fx.dispose();
      hand.dispose();
      world.dispose();
      sun.shadow.dispose();
      render.dispose();
      canvas.remove();
    };
  }, []);
  useEffect(() => {
    engine.current?.update();
  }, [props]);
  useEffect(() => {
    engine.current?.mode();
    host.current?.querySelector("canvas")?.focus({ preventScroll: true });
  }, [explore, props.zone]);
  useEffect(() => {
    engine.current?.refresh();
    host.current?.querySelector("canvas")?.focus({ preventScroll: true });
  }, [quality]);
  const style = {
    border: "1px solid #ffffff70",
    color: "white",
    background: "#0b253de6",
    padding: "8px 12px",
    borderRadius: 16,
    font: "bold 13px system-ui",
    cursor: "pointer",
  };
  return (
    <div
      data-explore={explore}
      data-paused={paused}
      style={{ position: "absolute", inset: 0 }}
    >
      <div ref={host} style={{ position: "absolute", inset: 0 }} />
      <div
        style={{
          position: "absolute",
          left: 12,
          top: 12,
          display: "flex",
          gap: 6,
        }}
      >
        <button style={style} onClick={() => setExplore((v) => !v)}>
          {explore ? "작업대로" : "자유 탐색"}
        </button>
        {touchMenu() ? (
          <button
            style={style}
            aria-label={"화질 " + settings[quality] + " · 탭하여 변경"}
            onClick={() => setQuality((v) => (v + 1) % settings.length)}
          >
            화질 {settings[quality]}
          </button>
        ) : (
          <select
            aria-label="화질"
            style={style}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
          >
            {settings.map((name, i) => (
              <option
                key={i}
                style={{ color: "#172943", background: "white" }}
                value={i}
              >
                화질 {name}
              </option>
            ))}
          </select>
        )}
        <button style={style} onClick={() => setPaused(true)}>
          일시 정지
        </button>
      </div>
      {explore && (
        <svg
          viewBox="0 0 120 120"
          aria-label="CPU와 여덟 작업대 위치"
          style={{
            pointerEvents: "none",
            position: "absolute",
            right: 10,
            top: 60,
            width: "min(24%,150px)",
          }}
        >
          <circle cx="60" cy="60" r="59" fill="#102841db" stroke="#d3fcf2" />
          <circle cx="60" cy="60" r="43" fill="none" stroke="#c5e8fd77" />
          <rect x="52" y="52" width="16" height="16" rx="4" fill="#addcd9" />
          {names.map((name, i) => {
            const p = place(i, 0),
              passed = props.passed.includes(i);
            return (
              <g
                key={name}
                transform={`translate(${60 + p.x * 3.56} ${60 + p.z * 3.56})`}
              >
                <circle
                  r="9.8"
                  fill={"#" + colors[i].toString(16)}
                  stroke={near === i ? "#fff" : "transparent"}
                  strokeWidth="2"
                />
                <text
                  textAnchor="middle"
                  y="4"
                  fill="#112842"
                  fontSize="11"
                  fontWeight="bold"
                >
                  {passed ? "✓" : i + 1}
                </text>
              </g>
            );
          })}
          <g ref={player}>
            <path d="M0 -7 L5 5 L0 3 L-5 5 Z" fill="#fff" stroke="#082851" />
          </g>
        </svg>
      )}
      {explore && !paused && (
        <div
          aria-label="이동 패드"
          className="pz-stick"
          onPointerDown={steer}
          onPointerMove={steer}
          onLostPointerCapture={(e) => {
            stick.current = { x: 0, y: 0 };
            e.currentTarget.style.cssText = "";
          }}
        >
          <i />
        </div>
      )}
      {explore && (
        <div
          className="pz-walk"
          style={{
            position: "absolute",
            bottom: 12,
            left: "50%",
            transform: "translateX(-50%)",
            width: "max-content",
            maxWidth: "90%",
            ...style,
          }}
        >
          <span>
            드래그로 둘러보기 · 휠 또는 WASD 이동 · 작업대 클릭 · Esc 정지
          </span>
          {near >= 0 && (
            <button
              style={style}
              onClick={() => {
                latest.current.onZone(near);
                setExplore(false);
              }}
            >
              E · {names[near]} 열기
            </button>
          )}
        </div>
      )}
      {explore && !paused && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%,-50%)",
            pointerEvents: "none",
            border: "2px solid white",
            boxShadow: "0 0 0 1px #193145",
            width: 12,
            height: 12,
            borderRadius: "50%",
          }}
        />
      )}
      {notice && (
        <div
          role="status"
          style={{
            ...style,
            position: "absolute",
            bottom: "17%",
            left: "50%",
            transform: "translateX(-50%)",
            pointerEvents: "none",
          }}
        >
          {notice}
        </div>
      )}
      {paused && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            background: "#10253c88",
          }}
        >
          <button
            style={style}
            onClick={() => {
              setPaused(false);
              host.current?.querySelector("canvas")?.focus();
            }}
          >
            계속하기
          </button>
        </div>
      )}
    </div>
  );
}
