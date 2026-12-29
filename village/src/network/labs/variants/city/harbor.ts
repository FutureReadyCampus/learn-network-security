import * as T from "three";

// The horizon follows the camera. Keeping the disc beyond the north avenue
// gives players a fixed landmark even between high rises.
const horizon = `
varying vec3 direction;
void main() {
  vec3 d = normalize(direction);
  float h = max(0.,d.y);
  vec3 c = mix(vec3(1.,.33,.16),vec3(.64,.14,.39),smoothstep(.015,.27,h));
  c = mix(c,vec3(.135,.067,.38),smoothstep(.16,.56,h));
  c = mix(c,vec3(.012,.016,.118),smoothstep(.5,.97,h));
  float r=length(d-normalize(vec3(.018,.162,-1.)));
  c += vec3(1.,.47,.08)*exp(-4.7*r);
  float disc=1.-smoothstep(.079,.081,r);
  c = mix(c,vec3(1.,.93,.49),disc);
  float wave=h+.011*sin(d.x*21.+d.z*13.)+.007*sin(d.z*47.-d.x*35.);
  float clouds=smoothstep(.44,.89,sin(wave*50.)*.26 + sin(wave*111.+d.x*5.)*.16 + sin(wave*22.+d.z*3.)*.64);
  c+=vec3(.38,.14,.074)*clouds*smoothstep(.09,.27,h)*(1.-smoothstep(.35,.68,h));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

const pavement = `
varying vec3 pos;
uniform float time;
uniform sampler2D grain;
void main(){
  vec2 p=pos.xz;
  vec2 q=abs(mod(p+15.,30.)-15.);
  float lateral=min(q.x,q.y);
  float along=max(q.x,q.y);
  vec3 v=normalize(pos-cameraPosition);
  float glint=pow(1.-abs(v.y),6.);
  vec2 noise=texture2D(grain,p*.34).rg;
  float ripple=texture2D(grain,p*vec2(.026,.28)).g;
  float s=abs(v.x-.018+(ripple-.5)*.23);
  vec3 c=vec3(.037,.035,.082)+glint*vec3(.067,.062,.134);
  c*=.67+.55*noise.x;
  float haze=1.-exp(-.00023*dot(p-cameraPosition.xz,p-cameraPosition.xz));
  if(p.y>40.){
    float crest=texture2D(grain,vec2(p.x*.012+time*.012,p.y*.26+time*.056)).r;
    c=mix(vec3(.008,.08,.14),vec3(.03,.42,.49),crest*.8);
    c+=vec3(1.,.28,.09)*smoothstep(.49,.95,crest)*exp(-1.7*s);
    haze*=.74;
  }else{
    float a=abs(lateral-4.99);
    c+=vec3(.011,.036,.057)*exp(-a*1.6);
    if(along>7.7){
      if(abs(lateral-.115)<.047)c=vec3(.92,.39,.034);
      if(abs(lateral-2.72)<.071 && mod(along,4.)<2.1)c=vec3(.62,.54,.59);
      if(abs(lateral-4.9)<.09)c=vec3(.6,.53,.61);
    }
    if(along>5.36 && along<7.28 && lateral<4.62 && fract(lateral*1.21)<.54)c=vec3(.62,.58,.62)*(.58+noise.x*.48);
    if(along>7.58 && along<7.83 && lateral<4.85)c=vec3(.49,.44,.51);
    c+=exp(-s*10.)*step(v.z,0.)*vec3(.96,.245,.047)*glint*(.17+.83*noise.x);
    c+=vec3(.35,.03,.136)*exp(-abs(q.x-4.65)*2.1)*ripple;
    c+=vec3(.018,.21,.22)*exp(-abs(q.y-4.6)*2.1)*noise.r;
    c*=1.-.5*smoothstep(4.86,5.48,lateral);
  }
  gl_FragColor=vec4(mix(c,vec3(.77,.34,.39),haze),1.);
  #include <colorspace_fragment>
}`;

// Tile the window atlas in metres so tall and short towers share a draw call.
const facades = `
varying vec3 pos;
varying vec3 side;
varying vec3 tint;
uniform sampler2D panes;
void main(){
  float u=abs(side.x)>.5?pos.z:pos.x;
  vec4 tex=texture2D(panes,vec2(u/24.,pos.y/40.));
  vec3 wall=mix(tint,tex.rgb,tex.a);
  vec3 c=abs(side.y)>.5?tint:wall;
  c*=.75+max(0.,side.x*.46)+max(0.,-side.z*.26);
  float dist=distance(pos,cameraPosition);
  c=mix(c,vec3(.77,.34,.39),1.-exp(-.00023*dist*dist));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

export function buildHarbor(scene: T.Scene) {
  const root = new T.Group();
  const oldFog = scene.fog;
  scene.fog = new T.FogExp2(0xe99da8, 0.015);
  scene.add(root);
  const sun = new T.DirectionalLight(0xffb779, 2.1);
  sun.position.set(12, 9, -18);
  root.add(new T.HemisphereLight(0xffe6ff, 0xaaa4ee, 1.66), sun);
  let seed = 483;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction;
      void main(){direction=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`,
      fragmentShader: horizon,
    }),
  );
  sky.frustumCulled = false;
  root.add(sky);
  const grain = new T.DataTexture(
    Uint8Array.from({ length: 128 * 128 * 4 }, () => rnd() * 256),
    128,
    128,
  );
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.magFilter = grain.minFilter = T.LinearFilter;
  grain.needsUpdate = true;
  const time = { value: 0 };
  const ground = new T.Mesh(
    new T.PlaneGeometry(420, 420).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { time, grain: { value: grain } },
      vertexShader: `varying vec3 pos;
    void main(){pos=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: pavement,
    }),
  );
  root.add(ground);
  function canvas(w: number, h: number) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    return el.getContext("2d")!;
  }
  const win = canvas(512, 512);
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 16; j++) {
      const x = i * 32,
        y = j * 32;
      win.fillStyle = "#16162e";
      win.fillRect(x + 1, y + 4, 30, 24);
      const lit = rnd() < 0.31;
      win.fillStyle = lit
        ? rnd() < 0.84
          ? "#ffcc86"
          : "#7df7fc"
        : rnd() < 0.6
          ? "#29365f"
          : "#364776";
      win.fillRect(x + 3, y + 6, 26, 20);
      win.fillStyle = lit ? "#96546366" : "#bc93f52e";
      win.fillRect(x + 3, y + 6, 26, 4 + rnd() * 10);
      win.fillStyle = "#191836b0";
      win.fillRect(x + 15, y + 6, 2, 20);
    }
  const panes = new T.CanvasTexture(win.canvas);
  panes.colorSpace = T.SRGBColorSpace;
  panes.wrapS = panes.wrapT = T.RepeatWrapping;
  const towerMaterial = new T.ShaderMaterial({
    uniforms: { panes: { value: panes } },
    vertexShader: `varying vec3 pos;varying vec3 side;varying vec3 tint;
    void main(){pos=(instanceMatrix*vec4(position,1.)).xyz;side=normal;tint=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader: facades,
  });
  const solid = new T.MeshLambertMaterial();
  const light = new T.MeshBasicMaterial();
  type Part = [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number?,
    number?,
    number?,
  ];
  const blocks: Part[] = [],
    towers: Part[] = [],
    lights: Part[] = [],
    halos: Part[] = [];
  const pose = new T.Object3D(),
    color = new T.Color();
  function batch(
    parts: Part[],
    material: T.Material,
    geo: T.BufferGeometry = new T.BoxGeometry(),
    parent = root,
  ) {
    const mesh = new T.InstancedMesh(geo, material, parts.length);
    parts.forEach(([c, x, y, z, w, h, d, yaw = 0, roll = 0, pitch = 0], i) => {
      pose.position.set(x, y, z);
      pose.rotation.set(pitch, yaw, roll, "YXZ");
      pose.scale.set(w, h, d);
      pose.updateMatrix();
      mesh.setMatrixAt(i, pose.matrix);
      mesh.setColorAt(i, color.setHex(c));
    });
    parent.add(mesh);
  }
  const aqua = 0x51fffa,
    rose = 0xff367b,
    amber = 0xffbc3e,
    purple = 0xb982ff,
    metal = 0x22233d;
  const neon = [aqua, rose, amber, purple];
  const palette = [0x7771a1, 0xa46175, 0x3c5480, 0x57508c, 0x4b557a];
  const palmVertices: number[] = [],
    palmColors: number[] = [];
  function palm(x: number, z: number, h: number) {
    blocks.push([0x462a3b, x, h / 2, z, 0.24, h, 0.24]);
    for (let k = 0; k < 8; k++)
      blocks.push([0x735153, x, h - k * 0.22, z, 0.32, 0.095, 0.32]);
    for (let f = 0; f < 11; f++) {
      const a = f * 2.4,
        dx = Math.cos(a),
        dz = Math.sin(a),
        r = 1.83 + rnd() * 1.08,
        dy = rnd() * 2 - 1.4;
      color.setHex(f % 2 ? 0x0b5960 : 0x143450);
      const point = (t: number, w: number) => {
        const wide = Math.sin(Math.PI * t) * w;
        palmVertices.push(
          x + dx * t * r - dz * wide,
          h + t * dy + Math.sin(t * Math.PI) * 0.84,
          z + dz * t * r + dx * wide,
        );
        palmColors.push(color.r, color.g, color.b);
      };
      for (let j = 0; j < 9; j++) {
        const a = j / 9,
          b = (j + 1) / 9;
        for (const side of [-1, 1]) {
          point(a, 0);
          point(b, 0);
          point(b, 0.36 * side);
          point(a, 0);
          point(b, 0.36 * side);
          point(a, 0.19 * side);
        }
      }
    }
  }
  // A single atlas holds all of the ground-level storefronts.
  const shops = canvas(1024, 1024);
  const shopVertices: number[] = [],
    uv: number[] = [];
  const signs = [
    "WAVE   96.7",
    "MINT  MARKET",
    "코랄  호텔",
    "PORT  CAFE",
    "모래빛  극장",
    "코스트  스튜디오",
    "SALT  &  SUN",
    "마리나  서점",
  ];
  signs.forEach((name, i) => {
    shops.save();
    shops.translate(0, i * 128);
    const tint = ["#9affec", "#ffc877", "#ff97c7", "#b9caff"][i % 4];
    const glass = shops.createLinearGradient(0, 0, 0, 128);
    glass.addColorStop(0, "#100e31");
    glass.addColorStop(0.52, "#253559");
    glass.addColorStop(1, "#6c637a");
    shops.fillStyle = glass;
    shops.fillRect(0, 0, 1024, 128);
    for (let k = 0; k < 8; k++) {
      const x = 128 * k;
      shops.fillStyle = "#17213b";
      shops.fillRect(x, 0, 5, 128);
      shops.fillRect(x + 12, 91, 104, 9);
      shops.fillStyle = tint;
      shops.fillRect(x + 23, 24, 75, 2);
      for (let n = 0; n < 8; n++) {
        const h = 11 + ((n * 7 + k * 3) % 11);
        shops.fillStyle = (n + k) % 4 === 0 ? tint : "#7a7793";
        shops.fillRect(x + 15 + n * 12, 91 - h, 8, h);
      }
      shops.fillStyle = "#fff1cd1c";
      shops.beginPath();
      shops.moveTo(x + 66, 0);
      shops.lineTo(x + 111, 0);
      shops.lineTo(x + 44, 128);
      shops.lineTo(x + 7, 128);
      shops.fill();
    }
    shops.fillStyle = "#101432";
    shops.fillRect(287, 0, 450, 128);
    shops.strokeStyle = tint;
    shops.lineWidth = 2;
    shops.strokeRect(293, 4, 438, 56);
    shops.shadowBlur = 8;
    shops.shadowColor = tint;
    shops.fillStyle = tint;
    shops.font = "bold 40px system-ui";
    shops.textAlign = "center";
    shops.textBaseline = "middle";
    shops.fillText(name, 512, 31, 400);
    shops.fillRect(437, 77, 72, 50);
    shops.fillRect(515, 77, 72, 50);
    shops.restore();
  });
  function shop(x: number, z: number, angle: number, index: number) {
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      shopVertices.push(
        x + Math.cos(angle) * (u - 0.5) * 16,
        0.24 + 2.44 * v,
        z - Math.sin(angle) * (u - 0.5) * 16,
      );
      uv.push(u, 1 - (index + 1 - v) / 8);
    }
  }
  // The pedestrian boundary is six metres from each street axis.
  for (let i = -3; i < 3; i++)
    for (let j = -3; j < 1; j++) {
      const x = i * 30 + 15,
        z = j * 30 + 15;
      const near = Math.abs(x) <= 45 && z >= -45;
      const c = neon[Math.abs(i * 3 + j + 7) % 4];
      blocks.push([0x817991, x, 0.077, z, 19.4, 0.19, 19.4]);
      const h = 5 + Math.floor(rnd() * 10) * 2.5;
      const w = 10 + rnd() * 4;
      const wall = palette[Math.floor(rnd() * palette.length)];
      towers.push([wall, x, h / 2 + 2.5, z, w, h, w]);
      blocks.push(
        [metal, x, 1.56, z, 16, 3, 16],
        [wall, x, h + 2.73, z, w + 0.42, 0.4, w + 0.42],
        [metal, x, h + 3.44, z, w * 0.68, 1.25, w * 0.68],
      );
      lights.push([c, x, h + 2.53, z, w + 0.52, 0.12, w + 0.52]);
      if (!near) continue;
      if ((i + j) % 2 === 0) {
        blocks.push([metal, x, h + 6, z, 0.1, 5, 0.1]);
        lights.push([rose, x, h + 8.6, z, 0.23, 0.31, 0.23]);
      }
      // Shopfronts, curb paint, shaded walkways and roof crowns.
      for (const side of [-1, 1]) {
        const id = (24 + 3 * i + 5 * j + side) % 8;
        shop(x, z + side * 8.02, side > 0 ? 0 : Math.PI, id);
        shop(x + side * 8.02, z, (side * Math.PI) / 2, (id + 3) % 8);
        blocks.push(
          [wall, x, 2.98, z + side * 8, 16.7, 0.29, 1.35],
          [wall, x + side * 8, 2.98, z, 1.35, 0.29, 16.7],
        );
        lights.push(
          [c, x, 2.92, z + side * 8.69, 17.4, 0.085, 0.035],
          [c, x + side * 8.69, 2.92, z, 0.035, 0.085, 17.4],
        );
        const px = x + side * 8.65,
          pz = z - side * 6.7;
        palm(px, pz, 4.1 + rnd() * 2.35);
        blocks.push(
          [metal, px, 2.46, z, 0.093, 4.92, 0.093],
          [metal, px + side * 0.94, 4.88, z, 2, 0.11, 0.15],
        );
        lights.push([0xffeec9, px + side * 1.81, 4.8, z, 0.74, 0.15, 0.32]);
        halos.push([0xffb564, px + side * 1.81, 4.76, z, 2.8, 2.8, 1]);
        halos.push([
          c,
          px + side * 2.22,
          0.024,
          z,
          4.2,
          7,
          1,
          0,
          0,
          -Math.PI / 2,
        ]);
      }
      if ((i + j) % 2) {
        for (let y = 5; y < h + 2; y += 2.5)
          blocks.push([wall, x, y, z, w + 0.92, 0.13, w + 0.92]);
      } else {
        for (const s of [-1, 1])
          lights.push([
            c,
            x + (s * w) / 2,
            h / 2 + 2.5,
            z + (s * w) / 2,
            0.16,
            h,
            0.16,
          ]);
      }
    }
  const shopsMap = new T.CanvasTexture(shops.canvas);
  shopsMap.colorSpace = T.SRGBColorSpace;
  shopsMap.anisotropy = 4;
  const frontage = new T.BufferGeometry();
  frontage.setAttribute(
    "position",
    new T.Float32BufferAttribute(shopVertices, 3),
  );
  frontage.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  root.add(new T.Mesh(frontage, new T.MeshBasicMaterial({ map: shopsMap })));
  const leaves = new T.BufferGeometry();
  leaves.setAttribute(
    "position",
    new T.Float32BufferAttribute(palmVertices, 3),
  );
  leaves.setAttribute("color", new T.Float32BufferAttribute(palmColors, 3));
  root.add(
    new T.Mesh(
      leaves,
      new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }),
    ),
  );
  // The two piers frame a clear view of the bay.
  for (const side of [-1, 1]) {
    const x = side * 49;
    blocks.push([0x656579, x, 0.15, 51, 5, 0.38, 29]);
    for (let i = 0; i < 8; i++) {
      const z = 41 + i * 3;
      blocks.push([metal, x, 1.21, z, 0.2, 2.3, 0.2]);
      lights.push([aqua, x, 2.46, z, 0.31, 0.4, 0.31]);
    }
    for (let i = 0; i < 10; i++) {
      const px = side * (6 + i * 6.8),
        pz = 78 + rnd() * 18,
        h = 5 + rnd() * 18;
      towers.push([0x4d4d7b, px, h / 2, pz, 6, h, 5]);
    }
    for (let i = 0; i < 4; i++) palm(side * (7 + i * 15), 38, 4.6 + rnd() * 2);
  }
  // Ferry crossings remain outside the walkable boulevard.
  const ferry = new T.Group();
  root.add(ferry);
  batch(
    [
      [0xfff1de, 0, 0.78, 0, 10, 1.52, 3.3],
      [metal, 0.4, 2, 0, 7.9, 1.3, 3],
      [0xfff1de, 0.4, 2.8, 0, 8.1, 0.3, 3.4],
      [metal, 1, 3.39, 0, 1.3, 1.2, 1.4],
      [0x402c55, -1.1, 4, 0, 0.1, 2.28, 0.1],
    ],
    solid,
    new T.BoxGeometry(),
    ferry,
  );
  batch(
    Array.from(
      { length: 9 },
      (_, i): Part => [
        0xffd998,
        -2.94 + i * 0.84,
        2.1,
        -1.51,
        0.63,
        0.68,
        0.03,
      ],
    ),
    light,
    new T.BoxGeometry(),
    ferry,
  );
  // Small streaks of reflected light under the street lamps.
  const glow = canvas(64, 64);
  const radial = glow.createRadialGradient(32, 32, 0, 32, 32, 32);
  radial.addColorStop(0, "#ffffffb3");
  radial.addColorStop(0.27, "#ffffff38");
  radial.addColorStop(1, "#ffffff00");
  glow.fillStyle = radial;
  glow.fillRect(0, 0, 64, 64);
  const glowMap = new T.CanvasTexture(glow.canvas);
  batch(
    halos,
    new T.MeshBasicMaterial({
      map: glowMap,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    new T.PlaneGeometry(),
  );
  batch(blocks, solid);
  batch(lights, light);
  batch(towers, towerMaterial);
  const traffic = [-1, 1].map((side) => {
    const lane = new T.Group();
    root.add(lane);
    const cars: Part[] = [],
      lamps: Part[] = [];
    for (let i = 0; i < 4; i++) {
      const x = i * 13.5;
      cars.push(
        [neon[i], x, 0.57, 0, 3.9, 0.63, 1.76],
        [metal, x, 1.1, 0, 2.42, 0.57, 1.61],
      );
      for (const s of [-1, 1]) {
        cars.push([0x11162a, x + s * 1.23, 0.31, 0, 0.59, 0.59, 1.88]);
        lamps.push(
          [0xffefcb, x + side * 1.97, 0.58, s * 0.57, 0.07, 0.18, 0.41],
          [rose, x - side * 1.97, 0.58, s * 0.57, 0.07, 0.23, 0.36],
        );
      }
    }
    batch(cars, solid, new T.BoxGeometry(), lane);
    batch(lamps, light, new T.BoxGeometry(), lane);
    return lane;
  });
  function tick(t: number) {
    time.value = t;
    ferry.position.set(26 * Math.sin(t * 0.084), 0.04 * Math.sin(1.5 * t), 54);
    ferry.rotation.z = 0.016 * Math.cos(t * 1.7);
    traffic.forEach((lane, i) =>
      lane.position.set(
        (i ? 1 : -1) * (((t * (i ? 9 : 7) + 25) % 170) - 105),
        0,
        -60 + (i ? 2 : -2),
      ),
    );
  }
  function dispose() {
    root.removeFromParent();
    root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    grain.dispose();
    panes.dispose();
    glowMap.dispose();
    shopsMap.dispose();
    scene.fog = oldFog;
  }
  return { tick, dispose };
}
