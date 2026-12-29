import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// An elevated data railway outside the walkable ring. One batch per moving part.
export function skyway(scene: T.Scene) {
  const group = new T.Group();
  scene.add(group);
  const tau = Math.PI * 2,
    pose = new T.Object3D(),
    color = new T.Color();
  const sky = new T.Mesh(
    new T.SphereGeometry(47, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 v;
 void main(){
 vec3 n=normalize(v);
 float y=smoothstep(-.03,.56,n.y);
 vec3 a=mix(vec3(1.,.77,.52),vec3(.15,.78,1.),smoothstep(-.1,.18,n.y));
 vec3 b=mix(a,vec3(.16,.23,.93),y);
 gl_FragColor=vec4(b,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  group.add(sky);
  function track(a: number, r = 17) {
    return new T.Vector3(
      Math.sin(a) * r,
      5.4 + 1.52 * Math.sin(4 * a + 0.25) + 0.7 * Math.sin(8 * a),
      -Math.cos(a) * r,
    );
  }
  const line = new T.CatmullRomCurve3(
    Array.from({ length: 128 }, (_, i) => track((i * tau) / 128)),
    true,
  );
  for (const [offset, r, c] of [
    [-0.22, 0.155, 0x604acf],
    [0, 0.115, 0xff699c],
    [0.135, 0.045, 0xffefbc],
  ]) {
    const rail = new T.Mesh(
      new T.TubeGeometry(line, 320, r, 8, true),
      new T.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.35,
      }),
    );
    rail.position.y = offset;
    group.add(rail);
  }
  function batch(geo: T.BufferGeometry, count: number, glow = false) {
    const mesh = new T.InstancedMesh(
      geo,
      glow
        ? new T.MeshBasicMaterial({ fog: false })
        : new T.MeshStandardMaterial({ roughness: 0.3 }),
      count,
    );
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  }
  const target = new T.Vector3();
  const wagons = batch(new RoundedBoxGeometry(0.94, 0.76, 1.32, 2, 0.18), 24);
  const glass = batch(new RoundedBoxGeometry(0.98, 0.39, 1.14, 2, 0.12), 24);
  const lamps = batch(new T.SphereGeometry(0.105, 8, 6), 48, true);
  const sparks = batch(new T.OctahedronGeometry(1), 180, true);
  const posts = batch(new T.CylinderGeometry(0.13, 0.21, 1, 10), 24);
  const hoops = batch(new T.TorusGeometry(1.16, 0.12, 8, 36), 12);
  const palette = [0xffac24, 0x17e2c9, 0xff627f, 0x9678ff, 0x34bdff, 0xff8949];
  function put(mesh: T.InstancedMesh, i: number, c: number) {
    pose.updateMatrix();
    mesh.setMatrixAt(i, pose.matrix);
    mesh.setColorAt(i, color.setHex(c));
  }
  for (let i = 0; i < 24; i++) {
    const a = (tau * (i + 0.5)) / 24,
      p = track(a);
    pose.position.copy(p);
    pose.position.y = p.y / 2 - 0.27;
    pose.scale.set(1, p.y, 1);
    put(posts, i, 0x7772d9);
  }
  pose.scale.setScalar(1);
  for (let i = 0; i < 12; i++) {
    const a = (tau * (i + 0.25)) / 12;
    pose.position.copy(track(a));
    pose.position.y += 0.56;
    pose.rotation.set(0, Math.PI / 2 - a + 0.29, 0);
    put(hoops, i, palette[i % 6]);
  }
  let time = 0,
    surge = 0;
  function tick(dt: number, reduced: boolean) {
    if (!reduced) {
      time += dt * (1 + surge * 2);
      surge = Math.max(0, surge - dt * 0.8);
    }
    pose.scale.setScalar(1);
    for (let i = 0; i < 24; i++) {
      const train = Math.floor(i / 4);
      const a = (train * tau) / 6 + time * 0.17 - (i % 4) * 0.083;
      pose.position.copy(track(a));
      pose.position.y += 0.62;
      target.copy(track(a + 0.015));
      target.y += 0.62;
      pose.lookAt(target);
      put(wagons, i, palette[train]);
      pose.position.y += 0.055;
      put(glass, i, 0x183964);
      for (let j = 0; j < 2; j++) {
        pose.translateX(j ? 0.98 : -0.49);
        put(lamps, 2 * i + j, 0x82ffec);
      }
    }
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39996 + time * 0.042;
      const r = 13 + (i % 11) * 0.48;
      pose.position.set(
        Math.sin(a) * r,
        3.6 + ((i * 37) % 113) * 0.061 + 0.42 * Math.sin(i + time),
        -Math.cos(a) * r,
      );
      const size = (0.048 + 0.036 * Math.sin(i * 7 + time * 2)) * (1 + surge);
      pose.rotation.set(0, 0, 0.28 * Math.sin(i + time));
      pose.scale.set(size * 0.39, size * 2.3, size * 0.39);
      put(sparks, i * 2, 0xfff5ab);
      pose.scale.set(size * 1.65, size * 0.4, size * 0.4);
      put(sparks, i * 2 + 1, 0xffffff);
    }
    for (const mesh of [wagons, glass, lamps, sparks])
      mesh.instanceMatrix.needsUpdate = true;
  }
  function dispose() {
    group.removeFromParent();
    for (const mesh of group.children)
      if (mesh instanceof T.Mesh) {
        mesh.geometry.dispose();
        mesh.material.dispose();
        if (mesh instanceof T.InstancedMesh) mesh.dispose();
      }
  }
  return {
    tick,
    dispose,
    pulse() {
      surge = 1;
    },
  };
}
