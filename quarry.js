// Qingdeng Pass. The valley owns its buffers but borrows the farm's foliage.
export async function createInterior({
  T,
  camera,
  tex,
  paint,
  entrance,
  foliage,
  outside,
  mining,
  pause,
  aura,
}) {
  const world = new T.Scene(),
    resources = new Set(),
    own = (v) => {
      resources.add(v);
      return v;
    };
  const { sin, cos, PI, abs } = Math;
  let seed = 594;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (a, b) => a + (b - a) * rnd(),
    pick = (a) => a[Math.floor(rnd() * a.length)];
  // Write terrain into a CPU buffer in slices. Thousands of queued canvas
  // draws would otherwise flush together on the first WebGL texture upload.
  const ground = paint(768, 528, () => {}),
    ctx = ground.getContext('2d');
  const dirt = ctx.createImageData(768, 528);
  const flecks = Float32Array.from({ length: 192 * 132 }, rnd);
  for (let j = 0; j < 528; j++) {
    const z = (j - 264) / 24;
    for (let i = 0; i < 768; i++) {
      const x = (i - 384) / 24;
      const lane = Math.min(
        Math.hypot(Math.max(0, -2 - x), z - 2 - 0.27 * sin(x)),
        Math.hypot(x + 2, Math.max(0, z - 2)),
      );
      const grain = flecks[(i >> 2) + 192 * (j >> 2)];
      const variation = grain * 0.46 + sin(x * 5 + z * 3) * 0.05 + sin(4 * z) * 0.08;
      const near = lane < 0.81 + variation;
      const gravel = ((x + 2.3) / 6) ** 2 + (z / 4.9) ** 2 < 1 + variation;
      const shade = grain * 26 + rnd() * 19 - 22 + 9 * sin(z * 5 + sin(x * 4)) + 5 * cos(x * 3);
      const k = (j * 768 + i) * 4;
      dirt.data[k] = (near ? 197 : gravel ? 157 : 113) + shade;
      dirt.data[k + 1] = (near ? 160 : gravel ? 137 : 138) + shade;
      dirt.data[k + 2] = (near ? 111 : gravel ? 106 : 70) + shade;
      dirt.data[k + 3] = 255;
    }
    if (j % 14 === 13) await pause();
  }
  ctx.putImageData(dirt, 0, 0);
  await pause();
  const shade = (x, z, w, d) =>
    ctx.drawImage(outside.footprint, 384 + 24 * (x - w / 2), 264 + 24 * (z - d / 2), 24 * w, 24 * d);
  const plane = own(new T.PlaneGeometry()),
    box = own(new T.BoxGeometry()),
    rock = own(new T.DodecahedronGeometry(0.55)),
    drum = own(new T.CylinderGeometry(0.5, 0.5, 1, 12));
  const base = own(new T.MeshLambertMaterial()),
    lit = own(new T.MeshBasicMaterial());
  const texture = own(tex(ground)),
    turf = own(new T.MeshLambertMaterial({ map: texture }));
  outside.seasonal(turf);
  const batch = new Map(),
    pivot = new T.Object3D();
  function add(g, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, mat = base) {
    pivot.position.set(x, y, z);
    pivot.scale.set(w, h, d);
    pivot.rotation.set(rx, ry, rz);
    pivot.updateMatrix();
    if (!batch.has(mat)) batch.set(mat, new Map());
    const group = batch.get(mat);
    if (!group.has(g)) group.set(g, []);
    group.get(g).push([pivot.matrix.clone(), new T.Color(color)]);
  }
  function flush() {
    let last;
    for (const [mat, set] of batch)
      for (const [g, items] of set) {
        const mesh = own(new T.InstancedMesh(g, mat, items.length));
        items.forEach(([m, c], i) => {
          mesh.setMatrixAt(i, m);
          mesh.setColorAt(i, c);
        });
        mesh.receiveShadow = mesh.castShadow = mat !== lit;
        world.add(mesh);
        last = mesh;
      }
    batch.clear();
    return last;
  }
  const B = (...a) => add(box, ...a);
  function plant(m, x, z, h, y = 0) {
    const rot = h > 2 ? -0.12 : -0.29;
    add(
      plane,
      0xffffff,
      x,
      y + h * cos(rot) * 0.5,
      z + h * sin(rot) * 0.5,
      h * 1.24,
      h,
      1,
      rot,
      range(-0.17, 0.17),
      0,
      m,
    );
    if (!y) shade(x, z, h * 1.43, h * 0.82);
  }
  const slate = [0x73686a, 0x847778, 0x71676b, 0x555765, 0x71645d, 0x998779],
    pine = 0x653d2b,
    dark = 0x3f2c2b,
    honey = 0xc68146,
    iron = 0x38404c;
  function stone(x, y, z, size, height, depth) {
    add(rock, pick(slate), x, y, z, size, height, depth, range(-0.25, 0.25), rnd() * PI, range(-0.14, 0.14));
  }
  add(plane, 0xffffff, 0, 0, 0, 32, 22, 1, -PI / 2, 0, 0, turf);
  for (let i = 0; i < 42; i++)
    plant(
      i % 5 ? outside.canopy : outside.blossom,
      range(-16, 16),
      range(-11, -8),
      range(4, 8),
      range(1.6, 3),
    );
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 19; i++) {
      const x = -15 + 1.68 * i,
        z = -5.96 - j * 0.79 + range(-0.3, 0.3);
      stone(x, j * 1.41, z, range(2.4, 4.1), range(2.6, 4), 2.61);
      plant(pick(foliage), x, z + 1.12, range(0.65, 1.62), j * 1.41 + 0.65);
    }
    await pause();
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 28; i++) {
      const z = range(-7, 9);
      if (s > 0 && z > 0 && z < 6.65) continue;
      plant(i % 6 ? outside.canopy : outside.blossom, s * range(10.55, 14.8), z, range(3.8, 6.5));
    }
  for (let i = 0; i < 430; i++) {
    if (i % 50 === 49) await pause();
    const z = range(-5, 10),
      x = range(-11, 11);
    if (x > 4 && abs(z - 2) < 1.54) continue;
    if (z > 5.8 || abs(x) > 8.39 || (z < -3.9 && abs(x + 2) > 2.35))
      plant(pick(foliage), x, z, range(0.41, 1.64));
  }
  for (let i = 0; i < 120; i++) {
    const x = range(-9, 8),
      z = range(-4, 5.3),
      r = range(0.08, 0.31);
    if (abs(x + 2) > 1.41 && abs(z - 2) > 1.28) stone(x, 0.018, z, r, r * 0.55, r);
  }
  // A braced timber portal, cart and siding.
  B(0x181520, -2, 1.55, -4.33, 3.31, 3.18, 0.35);
  for (let j = 0; j <= 14; j++) {
    const a = (PI * j) / 14;
    stone(-2 + 2.2 * cos(a), 0.38 + 3.13 * sin(a), -4.81, 1.83, 1.86, 2.53);
  }
  for (const s of [-1, 1]) {
    B(pine, -2 + s * 1.44, 1.49, -3.97, 0.37, 3, 0.44);
    B(dark, -2 + s * 1.44, 0.3, -3.9, 0.52, 0.6, 0.59);
    B(honey, -2 + s * 1.09, 2.34, -3.77, 0.225, 1.33, 0.22, 0, 0, -s * 0.79);
    for (const y of [0.65, 2.08]) B(iron, -2 + s * 1.44, y, -3.966, 0.41, 0.134, 0.475);
    for (const x of [-2, -6.11]) B(iron, x + s * 0.41, 0.085, -2.19, 0.069, 0.083, 4.53);
  }
  for (let j = 0; j < 12; j++)
    for (const x of [-2, -6.11]) B(j % 2 ? pine : dark, x, 0.028, -4.24 + j * 0.37, 1.28, 0.056, 0.16);
  B(pine, -2, 3.04, -3.93, 3.9, 0.35, 0.46);
  B(honey, -2, 3.22, -3.97, 4.14, 0.128, 0.55);
  for (const s of [-1, 1]) B(iron, -2 + s * 1.43, 3.04, -3.93, 0.139, 0.385, 0.5);
  const halos = [];
  function lamp(x, z, h) {
    B(dark, x, h * 0.5, z, 0.12, h, 0.12);
    B(pine, x, h, z, 0.42, 0.11, 0.42);
    B(0xffda73, x, h + 0.24, z, 0.278, 0.43, 0.28, 0, 0, 0, lit);
    B(iron, x, h + 0.5, z, 0.47, 0.117, 0.47);
    const sprite = new T.Sprite(
      own(
        new T.SpriteMaterial({
          map: aura,
          color: 0xffaa47,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
    );
    sprite.position.set(x, h + 0.24, z + 0.18);
    sprite.scale.setScalar(2.8);
    world.add(sprite);
    halos.push(sprite);
  }
  for (const s of [-1, 1]) {
    lamp(-2 + s * 1.72, -3.59, 1.36);
    lamp(8.58, 2 + s * 1.26, 1.21);
  }
  for (const s of [-1, 1])
    for (const j of [-1, 1])
      add(drum, iron, -6.11 + s * 0.47, 0.35, -2.34 + j * 0.51, 0.49, 0.14, 0.49, 0, 0, PI / 2);
  for (let i = 0; i < 4; i++)
    B(i % 2 ? pine : honey, -6.11, 0.606 + i * 0.21, -2.34, 1.28 + 0.081 * i, 0.2, 1.55);
  for (const s of [-1, 1]) B(iron, -6.11 + s * 0.53, 0.98, -1.54, 0.14, 0.93, 0.09);
  for (let i = 0; i < 26; i++)
    stone(-6.11 + range(-0.55, 0.55), 1.37, -2.34 + range(-0.52, 0.52), 0.53, 0.46, 0.54);
  shade(-6.11, -2.34, 3.36, 3.34);
  await pause();
  // Spring spilling over the eastern ledge.
  const flow = own(new T.MeshLambertMaterial({ color: 0x80b8bf, emissive: 0x0b3337 }));
  const seconds = { value: 0 };
  flow.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = seconds;
    shader.vertexShader =
      'varying vec3 worldPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      worldPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    `,
      );
    shader.fragmentShader =
      'uniform float seconds; varying vec3 worldPos;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 p=worldPos;
      vec2 d=(p.xz-vec2(4.92,-2.1))/vec2(2.96,2.28);
      float wave=sin(d.x*15.+sin(19.*d.y)+seconds)*sin(51.*d.y-seconds*1.6);
      float rim=smoothstep(.54,1.,length(d)+.03*wave);
      float spray=length((p.xz-vec2(4.85,-3.48))*vec2(.72,1.));
      float rings=smoothstep(.85,1.,sin(21.*spray-3.*seconds+.85*wave))*exp(-spray);
      vec3 pond=mix(vec3(.023,.18,.21),vec3(.09,.47,.41),rim);
      pond+=vec3(.37,.57,.59)*(rings*.83+.16*smoothstep(.79,1.,wave)+.29*exp(-spray));
      float fall=sin(21.*p.x+sin(p.y*4.+seconds*5.))*.12+sin(p.x*12.+p.y*4.+seconds*5.)*.06;
      diffuseColor.rgb=mix(pond,vec3(.18,.52,.58)+fall,step(.08,p.y));
    `,
      );
  };
  add(drum, 0xffffff, 4.92, 0.021, -2.1, 5.9, 0.052, 4.55, 0, 0, 0, flow);
  for (let j = 0; j < 46; j++) {
    const a = j * 0.137;
    if (sin(a) > 0 && abs(cos(a)) < 0.4) continue;
    stone(4.92 + 2.76 * cos(a), 0.141, -2.1 + 2.15 * sin(a), range(0.65, 1.35), range(0.42, 0.97), 0.91);
  }
  const onDock = (x, z) => abs(x - 4.92) < 0.76 && z > -0.5 && z < 1.47;
  for (let j = 0; j < 8; j++) {
    const z = -0.4 + j * 0.25;
    B(j % 3 ? pine : 0x77482e, 4.92, 0.16, z, 1.72, 0.15, 0.235);
    for (const x of [4.26, 5.58]) add(drum, iron, x, 0.24, z, 0.046, 0.014, 0.046);
  }
  for (const x of [4.14, 5.7])
    for (const z of [-0.28, 1.16]) {
      add(drum, dark, x, 0.26, z, 0.17, 0.56, 0.17);
      add(drum, honey, x, 0.46, z, 0.19, 0.069, 0.19);
    }
  B(0xffffff, 4.85, 2.28, -4.19, 1.65, 4.63, 0.48, -0.18, 0, 0, flow);
  for (const x of [3.69, 6.03]) {
    stone(x, 3.93, -4.61, 1.06, 1.58, 1.25);
    plant(foliage[0], x, -4.25, 1.06, 4.31);
  }
  for (let i = 0; i < 9; i++) stone(4.11 + i * 0.182, 4.59, -4.67, 0.34, 0.22, 0.4);
  for (let i = 0; i < 30; i++)
    add(rock, 0xbaf4eb, range(3.91, 5.8), 0.14, range(-3.79, -3.11), 0.52, 0.54, 0.61);
  const drops = own(
    new T.InstancedMesh(
      box,
      own(new T.MeshBasicMaterial({ color: 0xccf7fc, transparent: true, opacity: 0.51 })),
      48,
    ),
  );
  drops.frustumCulled = false;
  world.add(drops);
  const spots = [
    [-6.53, 1.66],
    [2.57, 4.33],
  ];
  for (const [x, z] of spots) {
    shade(x, z, 2.7, 2.09);
    stone(x, 0.32, z, 1.76, 1.08, 1.29);
    for (let j = 0; j < 8; j++) stone(x + 0.64 * sin(j), 0.19, z + 0.57 * cos(j), 0.65, 0.46, 0.59);
  }
  flush();
  const objects = spots.map(([x, z], j) => {
    const i = 4 + j,
      metal = mining.metal(i);
    for (let n = 0; n < 12; n++) {
      const a = 2.4 * n;
      add(
        rock,
        pick(metal.colors),
        x + sin(a) * 0.14 * Math.sqrt(n),
        0.922 - n * 0.023,
        z + cos(a) * 0.14 * Math.sqrt(n),
        0.37,
        0.6,
        0.37,
        0.12,
        a,
        0.31,
      );
    }
    const vein = flush(),
      target = new T.Vector3(x, 0.76, z);
    return {
      vein,
      box: [x, z, 1.7, 1.37, 1.31],
      get label() {
        return mining.available(i) ? '采' + metal.name[0] : '已开采';
      },
      use: () => mining.strike(i, target),
    };
  });
  function sync() {
    objects.forEach(({ vein }, i) => (vein.visible = mining.available(i + 4)));
  }
  const sun = own(new T.DirectionalLight()),
    sky = new T.HemisphereLight();
  sun.position.set(-9, 13, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.25, far: 39 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.015;
  sun.shadow.bias = -0.00035;
  world.fog = new T.FogExp2(0xffe6cb, 0.008);
  world.add(sun, sun.target, sky);
  const lamps = halos.map((h) => {
    const light = new T.PointLight(0xff9f51, 0, 4.9);
    light.position.copy(h.position);
    world.add(light);
    return light;
  });
  return {
    world,
    objects,
    textures: [texture],
    doors: [
      {
        x: 8.58,
        z: 2,
        axis: 'x',
        edge: 8.9,
        width: 1.04,
        sign: 1,
        label: '回农场',
        to: entrance.from,
        arrival: entrance.returnAt,
        box: [8.75, 2, 1.16, 2.15, 0.83],
      },
      {
        x: -2,
        z: -3.26,
        edge: -3.65,
        width: 1.04,
        sign: -1,
        label: '进矿洞',
        to: 'mine',
        returnAt: [-2, -2.13, 0],
        arrival: [0, 2.71, 2],
        preload: 4.37,
        box: [-2, -3.89, 2.56, 1.2, 2.95],
      },
    ],
    fishingDock: [
      [4.92, 0.15, 1.6, 1.5, 1],
      [3.7, 0.075, -2.12],
    ],
    floor: (x, z) => (onDock(x, z) ? 0.24 : 0.013),
    walk(x, z) {
      return (
        abs(x) < 9.35 &&
        x > -8.58 &&
        z < 5.75 &&
        z > (abs(x + 2) < 1.09 ? -3.94 : -3.3) &&
        (x < 8.29 || abs(z - 2) < 1.02) &&
        (onDock(x, z) || Math.hypot((x - 4.92) / 3.56, (z + 2.1) / 2.91) > 1) &&
        !(abs(x + 6.11) < 0.98 && abs(z + 2.34) < 1.11) &&
        !(abs(abs(x + 2) - 1.72) < 0.38 && z < -3.04) &&
        !spots.some(([a, b]) => Math.hypot((x - a) / 1.06, (z - b) / 0.95) < 1)
      );
    },
    fov: (a) => Math.max(25, Math.min(37, 43 / a)),
    lighting({ mix }) {
      for (const [a, b] of [
        [sun, outside.dayLight],
        [sky, outside.sky],
      ]) {
        a.color.copy(b.color);
        a.intensity = b.intensity;
      }
      sky.groundColor.copy(outside.sky.groundColor);
      world.fog.color.copy(outside.fog.color);
      halos.forEach((h) => (h.material.opacity = mix(0.25, 0.51, 0.86)));
      lamps.forEach((l) => (l.intensity = mix(0.18, 2, 6)));
      sync();
    },
    frame(t, running, x, z) {
      seconds.value = t;
      sync();
      const cx = x * (camera.aspect < 1 ? 0.96 : 0.74),
        cz = z * 0.64 - 0.56;
      camera.position.set(cx + 0.91, 16.2, cz + 21.35);
      camera.lookAt(cx, 1.19, cz);
      for (let i = 0; i < 48; i++) {
        const h = 4.24 - ((i * 1.739 + t * 4.6) % 4);
        pivot.position.set(4.85 + 0.735 * sin(i * 12.14), h, -3.44 - 0.182 * h);
        pivot.scale.set(0.039, 0.17 + 0.147 * (1 + sin(i * 4.12)), 0.037);
        pivot.rotation.set(-0.18, 0, 0);
        pivot.updateMatrix();
        drops.setMatrixAt(i, pivot.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
      return '青灯山';
    },
    dispose() {
      world.clear();
      for (const v of resources) v.dispose();
      resources.clear();
    },
  };
}
