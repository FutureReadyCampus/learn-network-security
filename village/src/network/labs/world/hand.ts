import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Each bay has a different set of connections. The choices still go through
// the ordinary key actions, so a rejected plug never changes the checkpoint.
export function sockets(zone: number, labels: string[], hard: boolean) {
  switch (zone) {
    case 2:
      return ["앱 파일", "PID 41", "PID 42"];
    case 3:
      return ["장치", "커널", "NIC"];
    case 4:
      return ["L4", "L3", "L2", "L1"];
    case 5:
      return hard
        ? ["조각", "속도", "시작", "공간", "기준"]
        : ["조각", "시작", "공간", "기준"];
    case 6:
      return ["유선", "무선", "사진"];
    case 7:
      return ["앱", "커널", "음성", "화면", "저장", "LIVE"];
    default:
      return labels;
  }
}

export function createHand(camera: T.PerspectiveCamera, scene: T.Scene) {
  // Keep the pick-up head in camera space so it stays at arm's length.
  scene.add(camera);
  const hand = new T.Group(),
    tool = new T.Group();
  camera.add(hand);
  hand.add(tool);
  const teal = 0x16dcca,
    navy = 0x172c49,
    cream = 0xfff3cd,
    orange = 0xff9229;
  const mats = new Map<number, T.MeshStandardMaterial>();
  function part(
    color: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    x = 0,
  ) {
    if (!mats.has(color))
      mats.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.36, metalness: 0.14 }),
      );
    const mesh = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, 0.027),
      mats.get(color),
    );
    tool.add(mesh);
    mesh.position.set(x, y, z);
    return mesh;
  }
  part(navy, -0.07, 0.3, 0.37, 0.38, 0.84);
  part(cream, 0, 0.18, 0.4, 0.35, 0.54);
  part(orange, 0, 0.39, 0.43, 0.38, 0.13);
  part(navy, 0.16, 0.13, 0.22, 0.07, 0.28);
  for (let i = 0; i < 3; i++)
    part(teal, 0.203, 0.05 + 0.074 * i, 0.153, 0.019, 0.038);
  part(navy, 0, -0.144, 0.32, 0.28, 0.17);
  const core = part(teal, 0, -0.22, 0.276, 0.236, 0.12);
  const forks = [-1, 1].map((side) => {
    const fork = part(orange, 0.01, -0.34, 0.109, 0.155, 0.39, side * 0.161);
    part(cream, 0.01, -0.18, 0.132, 0.19, 0.14, side * 0.165);
    return fork;
  });
  const lamp = mats.get(teal)!;
  lamp.emissive.set(0x16e6c9);
  const origin = () => core.getWorldPosition(new T.Vector3());
  const aim = new T.Vector3();
  let kick = 0;
  function tick(
    t: number,
    point: T.Vector2,
    grab: boolean,
    reduced: boolean,
    explore: boolean,
  ) {
    const half = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * 1.6;
    const x = explore ? 0 : point.x,
      y = explore ? 0 : point.y;
    hand.position.set(
      half * camera.aspect * (0.79 + x * 0.028),
      half * (-0.83 + y * 0.026) + (reduced ? 0 : 0.008 * Math.sin(2 * t)),
      -1.6,
    );
    hand.rotation.order = "YXZ";
    hand.rotation.set(0.21 + y * 0.09, 0.46 - x * 0.24, -0.15);
    hand.scale.setScalar((Math.min(1, camera.aspect * 0.72) * half) / 0.78);
    tool.position.z = kick;
    kick *= 0.78;
    forks.forEach(
      (fork, i) => (fork.rotation.y = (i ? -1 : 1) * (grab ? 0.32 : 0.07)),
    );
    lamp.emissiveIntensity = grab ? 1.2 : 0.35;
    hand.visible = camera.aspect > 1.1;
    aim.copy(origin());
  }
  function dispose() {
    tool.children.forEach((c) => (c as T.Mesh).geometry.dispose());
    mats.forEach((m) => m.dispose());
    camera.remove(hand);
    scene.remove(camera);
  }
  return {
    tick,
    origin: () => aim,
    fire() {
      kick = 0.085;
    },
    dispose,
  };
}
