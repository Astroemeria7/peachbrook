// Lantern Hollow. This module owns the cavern, but the save and hero live in farm.js.
export async function createInterior({ T, pause, entrance, camera, tex, paint, aura, mining }) {
  const world = new T.Scene(),
    owned = new Set(),
    batches = new Map(),
    pivot = new T.Object3D();
  const { PI, sin, cos } = Math;
  const own = (value) => {
    owned.add(value);
    return value;
  };
  let seed = 713017;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const rock = own(new T.DodecahedronGeometry(0.5, 0));
  const cube = own(new T.BoxGeometry());
  const spire = own(new T.CylinderGeometry(0.34, 0.5, 1, 5));
  const cap = own(new T.ConeGeometry(0.5, 1, 5));
  const sphere = own(new T.SphereGeometry(0.5, 10, 6));
  const wheel = own(new T.CylinderGeometry(0.5, 0.5, 1, 12));
  const plane = own(new T.PlaneGeometry());
  const stone = own(new T.MeshLambertMaterial({ flatShading: true }));
  const shine = own(new T.MeshBasicMaterial());
  const soft = (color, opacity) =>
    own(new T.MeshBasicMaterial({ map: aura, transparent: true, depthWrite: false, color, opacity }));
  const shade = soft(0x0e0818, 0.86);
  const pool = soft(0xf3a34b, 0.34);
  function add(geo, colour, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0, mat = stone) {
    if (!batches.has(mat)) batches.set(mat, new Map());
    const group = batches.get(mat);
    if (!group.has(geo)) group.set(geo, []);
    pivot.position.set(x, y, z);
    pivot.rotation.set(rx, ry, rz);
    pivot.scale.set(w, h, d);
    pivot.updateMatrix();
    group.get(geo).push([pivot.matrix.clone(), colour]);
  }
  const box = (...args) => add(cube, ...args);
  const flat = (mat, x, z, w, d, y = 0.012) => add(plane, 0xffffff, x, y, z, w, d, 1, -PI / 2, 0, 0, mat);
  function flush() {
    const results = [];
    for (const [mat, group] of batches)
      for (const [geometry, parts] of group) {
        const mesh = own(new T.InstancedMesh(geometry, mat, parts.length));
        parts.forEach(([matrix, c], i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, new T.Color(c));
        });
        mesh.castShadow = mesh.receiveShadow = mat === stone;
        world.add(mesh);
        results.push(mesh);
      }
    batches.clear();
    return results;
  }
  const glows = [];
  function halo(x, y, z, tint, scale, opacity) {
    const sprite = new T.Sprite(
      own(
        new T.SpriteMaterial({
          color: tint,
          map: aura,
          blending: T.AdditiveBlending,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      ),
    );
    sprite.position.set(x, y, z);
    sprite.scale.setScalar(scale);
    world.add(sprite);
    glows.push([sprite, opacity]);
    return sprite;
  }
  const groundMap = own(
    tex(
      paint(544, 384, (c, B, O, P) => {
        B(0, 0, 544, 384, '#625658');
        const tiles = ['#73635e', '#796764', '#72625f', '#736567', '#706066', '#776660'];
        for (let j = -1; j < 24; j++)
          for (let i = -1; i < 34; i++) {
            const x = i * 16 + (j % 2) * 7 + rand() * 5,
              y = j * 16 + rand() * 4;
            P(
              [x - 1, y + 2, x + 7, y - 2, x + 15, y + 1, x + 17, y + 9, x + 11, y + 16, x + 1, y + 14],
              pick(tiles),
            );
          }
        for (let i = 0; i < 5300; i++) {
          const x = rand() * 544,
            y = rand() * 384;
          B(x, y, rand() * 3 + 1, 1, rand() > 0.48 ? '#3b2e3d38' : '#ecd2ae30');
        }
        for (let i = 0; i < 103; i++) {
          const x = rand() * 544,
            y = rand() * 384,
            a = 1 + rand() * 3;
          O(x, y, a, a * 0.58, '#4a3e48');
          B(x - 1, y - 1, a, 1, '#b18c75');
        }
        const g = c.createRadialGradient(270, 190, 45, 270, 190, 267);
        g.addColorStop(0, '#ebb57720');
        g.addColorStop(0.65, '#4027470f');
        g.addColorStop(1, '#110f22df');
        B(0, 0, 544, 384, g);
      }),
    ),
  );
  const ground = new T.Mesh(plane, own(new T.MeshLambertMaterial({ map: groundMap })));
  ground.scale.set(17, 12, 1);
  ground.rotation.x = -PI / 2;
  ground.receiveShadow = true;
  world.add(ground);
  world.background = new T.Color(0x0e0d19);
  world.fog = new T.FogExp2(0x201c38, 0.005);
  await pause();

  const dark = 0x302330,
    wood = 0x874b33,
    honey = 0xc2844e,
    iron = 0x484354;
  const slate = [0x474357, 0x695361, 0x514963, 0x5f5768, 0x645667, 0x3a394e];
  function cliff(x, z, size, height) {
    add(
      rock,
      pick(slate),
      x,
      height * 0.3,
      z,
      size,
      height * 1.48,
      size * 0.95,
      0.14,
      rand() * PI,
      rand() * 0.22,
    );
    for (let i = 0; i < 4; i++) {
      const s = size * (0.22 + rand() * 0.4);
      add(
        rock,
        pick(slate),
        x + rand() * size - size * 0.5,
        0.1,
        z + rand() * size * 0.8,
        s,
        s * (0.69 + rand()),
        s * 0.86,
        0.2,
        rand() * PI,
      );
    }
    flat(shade, x, z, size * 1.6, size * 1.5);
  }
  for (let i = 0; i < 18; i++) {
    const x = -8.5 + i;
    cliff(x, -5.46 + rand() * 0.4, 2.15 + rand() * 0.9, 3.3 + rand() * 1.8);
    if (Math.abs(x) > 1) cliff(x, 5.24 + rand() * 0.47, 2 + rand() * 0.65, 0.48 + rand() * 0.57);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const z = i - 5;
      cliff(s * (7.38 + rand() * 0.41), z, 2.35 + rand() * 0.7, 1.1 + (5 - z) * 0.27 + rand() * 0.44);
    }
  for (let i = 0; i < 220; i++) {
    const x = (rand() - 0.5) * 13.6,
      z = rand() * 8.6 - 4.3;
    if (Math.abs(x) < 0.9 || (Math.abs(x) < 5.7 && Math.abs(z) < 3.4 && rand() < 0.67)) continue;
    const s = 0.035 + rand() * 0.16;
    add(rock, pick(slate), x, 0.025, z, s, s * 0.72, s * 0.85, rand(), rand());
  }
  // Old narrow-gauge track and an abandoned ore cart at the end of the tunnel.
  for (let i = 0; i < 19; i++)
    box(i % 2 ? wood : dark, 0, 0.026, 4.74 - i * 0.475, 1.15, 0.043, 0.137, 0, (rand() - 0.5) * 0.056);
  for (const s of [-1, 1]) {
    box(iron, s * 0.368, 0.066, 0.45, 0.075, 0.09, 9.2);
    box(0x9d8875, s * 0.368, 0.116, 0.45, 0.043, 0.016, 9.2);
    for (let j = 0; j < 18; j++) box(0x3a3541, s * 0.453, 0.061, 4.74 - j * 0.475, 0.069, 0.055, 0.074);
    for (const z of [-3.51, -2.82]) {
      add(wheel, iron, 0.435 * s, 0.26, z, 0.38, 0.15, 0.38, 0, 0, PI / 2);
      add(wheel, honey, 0.526 * s, 0.26, z, 0.16, 0.055, 0.16, 0, 0, PI / 2);
    }
    box(0x8b4a34, s * 0.507, 0.81, -3.17, 0.09, 0.83, 1.34, 0, 0, -0.12 * s);
  }
  box(dark, 0, 0.46, -3.17, 1.08, 0.2, 1.4);
  for (let j = 0; j < 3; j++)
    box(j % 2 ? honey : wood, 0, 0.624 + 0.21 * j, -2.49, 1.035 + j * 0.049, 0.198, 0.092);
  for (const s of [-1, 1]) {
    box(iron, s * 0.39, 0.83, -2.42, 0.112, 0.79, 0.068);
    for (const y of [0.57, 1.077]) box(honey, s * 0.39, y, -2.378, 0.05, 0.055, 0.053);
  }
  for (let i = 0; i < 17; i++)
    add(
      rock,
      pick(slate),
      rand() * 0.66 - 0.33,
      1.19 + rand() * 0.18,
      -3.64 + rand() * 0.93,
      0.37,
      0.31,
      0.4,
      rand(),
      rand(),
    );
  flat(shade, 0, -3.2, 2.5, 2.8);
  for (const s of [-1, 1]) {
    box(wood, s * 1.32, 1.55, -4.08, 0.33, 3.1, 0.31);
    box(iron, s * 1.32, 0.32, -4.08, 0.39, 0.3, 0.38);
    box(honey, s * 1.02, 2.58, -4.02, 0.18, 1.04, 0.22, 0, 0, -s * 0.71);
  }
  box(wood, 0, 3.11, -4.08, 3.64, 0.34, 0.42);
  box(0x160f22, 0, 1.44, -4.08, 2.39, 2.88, 0.13);
  for (const s of [-1, 1]) {
    box(iron, s * 0.92, 1.35, -3.97, 0.12, 2.68, 0.15);
    for (let j = 0; j < 8; j++) box(honey, s * 0.92, 0.19 + j * 0.316, -3.87, 0.14, 0.077, 0.057);
    box(0xffdb80, s * 0.164, 1.99, -3.83, 0.434, 0.074, 0.07, 0, 0, s * 0.53, shine);
  }
  await pause();

  // Cold mineral light on the cliff faces, warm lamps along the path.
  const quartz = own(new T.MeshLambertMaterial({ flatShading: true }));
  const facets = own(new T.MeshBasicMaterial());
  const gardens = [],
    wisps = [];
  function crystal(x, z, h, tilt) {
    const width = 0.37 * h;
    add(spire, 0xffffff, x, h * 0.35, z, width, h * 0.82, width, 0, 0, tilt, quartz);
    add(
      cap,
      0xffffff,
      x - sin(tilt) * h * 0.55,
      h * 0.35 + cos(tilt) * h * 0.55,
      z,
      width * 0.68,
      h * 0.28,
      width * 0.68,
      0,
      0,
      tilt,
      facets,
    );
  }
  const clusters = [
    [-5.46, -3.23],
    [4.38, -3.37],
    [-5.87, 1.92],
    [5.99, 0.15],
    [-2.65, 3.97],
    [3.8, 3.92],
  ];
  flush();
  for (const [x, z] of clusters) {
    for (let j = -2; j <= 2; j++)
      crystal(x + j * 0.19, z + rand() * 0.31, 0.52 + rand() * 0.56 + (j === 0 ? 0.56 : 0), -j * 0.28);
    gardens.push(flush());
    wisps.push(halo(x, 0.82, z + 0.23, 0x35ebdd, 2.48, 0.52));
    flat(pool, x, z, 1.64, 1.32);
  }
  for (const [x, z] of [
    [-4.94, 0.3],
    [5.13, -2.61],
    [1.84, 3.65],
    [-1.71, -3.28],
  ]) {
    for (let j = 0; j < 5; j++) {
      const u = x + rand() * 0.8 - 0.4,
        v = z + rand() * 0.38,
        h = 0.1 + rand() * 0.21;
      add(spire, 0xe9b68c, u, h * 0.48, v, 0.075, h, 0.075);
      add(sphere, 0xff9280, u, h, v, 0.21, 0.143, 0.21, 0, 0, 0, shine);
    }
  }
  function lamp(x, y, z) {
    box(iron, x, y + 0.23, z, 0.34, 0.073, 0.31);
    box(dark, x, y - 0.21, z, 0.32, 0.064, 0.32);
    box(0xffe48b, x, y, z, 0.234, 0.394, 0.226, 0, 0, 0, shine);
    for (const s of [-1, 1]) box(dark, x + s * 0.123, y, z + 0.109, 0.032, 0.46, 0.036);
    halo(x, y, z + 0.146, 0xff8c2d, 2.55, 0.75);
    flat(pool, x, z, 3.1, 2.9, 0.019);
  }
  for (const s of [-1, 1]) {
    const x = s * 5.92;
    for (const z of [-2.75, 2.85]) {
      box(wood, x, 1.25, z, 0.24, 2.56, 0.28);
      box(dark, x, 0.25, z, 0.32, 0.48, 0.33);
      box(wood, x - 0.39 * s, 2.59, z, 1.39, 0.18, 0.23);
      box(honey, x - 0.33 * s, 2.21, z, 0.117, 1.02, 0.16, 0, 0, 0.79 * s);
      box(iron, x - 0.82 * s, 2.32, z, 0.041, 0.46, 0.042);
      lamp(x - 0.82 * s, 1.94, z);
    }
    box(wood, s * 1.13, 0.51, 3.96, 0.23, 1.07, 0.23);
    lamp(s * 1.13, 1.19, 3.96);
  }
  lamp(0, 2.62, -3.79);
  // Short brass chevrons lead south to the daylight.
  for (const s of [-1, 1]) box(0xffe59b, s * 0.126, 0.141, 3.73, 0.318, 0.025, 0.072, 0, s * 0.59, 0, shine);
  // Keep one chamber in memory. Reposition the four rock beds, picking boxes
  // and strike targets together when the cart arrives at a different landing.
  const layouts = [
    [
      [-3.62, -1.66],
      [2.53, -1.81],
      [-2.46, 1.47],
      [3.73, 1.35],
    ],
    [
      [-2.36, -2.12],
      [4.03, -0.91],
      [-4.15, 1.16],
      [2.07, 2.12],
    ],
    [
      [-4.12, -1.96],
      [2.2, -0.42],
      [-2.22, 0.21],
      [4, 2.16],
    ],
    [
      [-3.94, -0.34],
      [3.16, -2.46],
      [-2.49, 2.31],
      [2.16, 0.84],
    ],
    [
      [-2.08, -1.19],
      [4.11, -1.54],
      [-4.12, 1.88],
      [2.47, 2.34],
    ],
    [
      [-3.81, -1.74],
      [3.81, -1.74],
      [-2.14, 1.38],
      [2.14, 1.38],
    ],
  ];
  const palettes = [
    ['青灯石窟', 0x71ffe2, 0x389f9e, 0xffefe3, 0xc1dcff],
    ['霜银巷', 0xbbeeff, 0x4f95d4, 0xb2d6ec, 0x99cfff],
    ['碧水脉', 0x96ffae, 0x379782, 0x99d8bf, 0x8cffe5],
    ['赤砂岩', 0xff9965, 0xc45347, 0xf6b094, 0xffb799],
    ['流金窟', 0xffeb73, 0xc79536, 0xf7d799, 0xffdc94],
    ['紫晶宫', 0xf4adff, 0x9c58dc, 0xd9aeff, 0xcc9bff],
  ];
  flush();
  await pause();
  // Only the current landing is visible. The rail bed and main route stay clear.
  const landmarks = [[]];
  for (let n = 2; n <= palettes.length; n++) {
    for (const s of [-1, 1]) {
      if (n === 2) {
        // Frost shelves with hanging ice.
        for (let j = 0; j < 14; j++) {
          const x = s * (2.03 + j * 0.27),
            y = 3.08 + 0.28 * sin(x * 2);
          const h = 0.4 + 1.34 * rand();
          add(rock, 0x77bada, x, y, -3.95, 0.98, 0.48, 0.74, 0, j);
          add(cap, 0xb9e8ff, x, y - h / 2, -3.74, 0.28, h, 0.32, PI);
        }
      } else if (n === 3) {
        // Water seeps through the far wall into shallow pools.
        const x = s * (s < 0 ? 2.78 : 3.38);
        for (let j = 0; j < 7; j++) {
          const h = 1.96 + rand() * 0.65;
          box(j % 3 ? 0x419b97 : 0x69cec1, x + (j - 3) * 0.132, h / 2, -3.84, 0.14, h, 0.15, -0.115);
          add(sphere, 0xa7f0e2, x + (j - 3) * 0.15, 0.093, -3.4 + rand() * 0.23, 0.46, 0.26, 0.45);
        }
        add(wheel, 0x285d68, x, 0.008, -3.24, 2.94, 0.029, 1.74);
        add(wheel, 0x399e99, x, 0.021, -3.18, 2.56, 0.019, 1.4);
        for (let j = 0; j < 8; j++)
          box(0x9addc6, x + 0.8 * sin(j * 2), 0.034, -2.96 + 0.21 * cos(j), 0.21, 0.01, 0.035);
        for (let j = 0; j < 12; j++)
          add(rock, 0x367658, x + (j - 6) * 0.28, 2.65 + 0.32 * sin(j * 0.4), -3.89, 0.82, 0.77, 0.84, 0, j);
      } else if (n === 4) {
        for (let j = 0; j < 11; j++) {
          const x = s * (1.99 + j * 0.32);
          for (let k = 0; k < 6; k++) {
            const y = 0.24 + k * 0.53 + 0.18 * cos(x * 2.4);
            add(rock, k % 2 ? 0x984d36 : 0xc06b43, x, y, -4.07, 1.18, 0.86, 1.01, 0, j);
          }
        }
      } else if (n === 5) {
        for (let j = 0; j < 4; j++) {
          const x = s * (2.04 + j * 1.11);
          box(wood, x, 1.39, -3.85, 0.21, 2.78, 0.27);
          box(honey, x, 2.87, -3.85, 1.27, 0.24, 0.38);
          box(iron, x, 2.5, -3.85, 0.25, 0.39, 0.31);
          box(wood, x + 0.345 * s, 2.33, -3.84, 0.125, 1.03, 0.16, 0, 0, -s * 0.73);
        }
        for (let j = 0; j < 19; j++) {
          const x = s * (2.12 + j * 0.183);
          add(
            rock,
            j % 3 ? 0xe49c29 : 0xffdf68,
            x,
            1.36 + 0.37 * sin(x * 2.82),
            -3.81,
            0.36,
            0.21 + rand() * 0.34,
            0.48,
            0,
            j,
          );
        }
      } else {
        for (let j = 0; j < 10; j++) {
          const x = s * (2.34 + j * 0.35);
          crystal(x, -3.9 + 0.22 * cos(j), 2.6 + 1.12 * sin(j * 1.4 + s), s * (0.12 + 0.31 * cos(j)));
          crystal(x, -3.56, 0.75 + rand() * 0.61, -s * 0.28);
        }
      }
    }
    landmarks.push(flush());
    if (n % 2 === 0) await pause();
  }
  let level = 1;
  const index = (i) => mining.veinIndex(level, i);
  const deposits = layouts[0].map((_, i) => {
    flat(shade, 0, 0, 2.25, 1.79);
    add(rock, 0x554b59, 0, 0.246, 0, 1.28, 0.75, 1.08, 0.22, 0.44);
    for (let j = 0; j < 7; j++)
      add(rock, pick(slate), 0.53 * cos(j), 0.13, 0.39 * sin(j), 0.36, 0.36, 0.42, rand(), rand());
    const bed = flush();
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4,
        r = Math.sqrt(j) * 0.116;
      add(rock, 0xffffff, cos(a) * r, 0.73 - j * 0.024, sin(a) * r, 0.32, 0.41, 0.29, rand(), rand(), rand());
    }
    const [vein] = flush();
    const gleam = halo(0, 0.79, 0, 0xffffff, 1.22, 0.48);
    const target = new T.Vector3(),
      tint = new T.Color();
    return {
      vein,
      gleam,
      box: [0, 0, 1.33, 1.12, 1.04],
      place(x, z) {
        this.box[0] = x;
        this.box[1] = z;
        target.set(x, 0.56, z);
        for (const m of bed) m.position.set(x, 0, z);
        const { colors } = mining.metal(index(i));
        vein.position.set(x, 0, z);
        vein.scale.y = 1 + level * 0.035;
        for (let j = 0; j < vein.count; j++) vein.setColorAt(j, tint.set(colors[j % colors.length]));
        vein.instanceColor.needsUpdate = true;
        gleam.material.color.set(colors[0]);
        gleam.position.set(x, 0.79, z + 0.15);
      },
      get label() {
        const k = index(i);
        return mining.available(k) ? '采' + mining.metal(k).name.replace('矿', '') : '已开采';
      },
      use() {
        mining.strike(index(i), target);
      },
    };
  });
  const sun = own(new T.DirectionalLight(0xc1dcff, 1.94));
  sun.position.set(-4, 10, 3);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 0.1, far: 27 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.022;
  sun.shadow.bias = -0.00028;
  const sky = new T.HemisphereLight(0xc4dafb, 0x776580, 1.48);
  world.add(sun, sky);
  let mineralLight;
  for (const [x, y, z, tint, intensity] of [
    [0, 2.47, -2.18, 0xffb763, 7],
    [-4.7, 2, 1.74, 0xff983b, 6],
    [4.83, 2, -1.14, 0x5efff3, 5.4],
    [0, 2.18, 3.65, 0xffae57, 6],
  ]) {
    const light = new T.PointLight(tint, intensity, 5.92, 1.67);
    light.position.set(x, y, z);
    if (tint === 0x5efff3) mineralLight = light;
    world.add(light);
  }
  const dust = own(
    new T.InstancedMesh(
      plane,
      own(
        new T.MeshBasicMaterial({
          map: aura,
          color: 0xffdfa6,
          blending: T.AdditiveBlending,
          transparent: true,
          depthWrite: false,
        }),
      ),
      42,
    ),
  );
  dust.frustumCulled = false;
  world.add(dust);
  function syncOre() {
    deposits.forEach((o, i) => {
      o.vein.visible = o.gleam.visible = mining.available(index(i));
    });
  }
  const doors = [
    { x: 0, z: 3.74, edge: 4.03, width: 0.82, sign: 1, box: [0, 3.9, 1.85, 1.49, 0.51] },
    // The cart requires an explicit interaction so holding north never skips a floor.
    { x: 0, z: -2.16, manual: true, width: 0.83, sign: -1, box: [0, -3.1, 1.68, 1.72, 2.19] },
  ];
  const surface = { to: entrance.from, arrival: entrance.returnAt, label: '回山口', level: null };
  function setFloor(next) {
    level = next;
    landmarks.forEach((group, i) => {
      for (const mesh of group) mesh.visible = i === level - 1;
    });
    const [, light, body, floor, sunColor] = palettes[level - 1];
    ground.material.color.set(floor);
    sun.color.set(sunColor);
    sky.color.set(sunColor);
    mineralLight.color.set(light);
    facets.color.set(light);
    quartz.color.set(body);
    dust.material.color.set(light);
    for (const sprite of wisps) sprite.material.color.set(light);
    for (const [i, group] of gardens.entries()) {
      const size = 0.84 + ((level + i * 2) % 4) * 0.13 + (level === mining.floors ? 0.43 : 0);
      for (const mesh of group) mesh.scale.y = size;
      wisps[i].position.y = size * 0.79;
    }
    deposits.forEach((o, i) => o.place(...layouts[level - 1][i]));
    Object.assign(
      doors[0],
      level === 1
        ? { ...surface, label: '出矿洞' }
        : { to: 'mine', level: level - 1, arrival: [0, -1.03, 0], label: '上行 · ' + (level - 1) + ' 层' },
    );
    Object.assign(
      doors[1],
      level === mining.floors
        ? surface
        : { to: 'mine', level: level + 1, arrival: [0, 2.71, 2], label: '下行 · ' + (level + 1) + ' 层' },
    );
    syncOre();
  }
  setFloor(1);
  return {
    world,
    indoor: true,
    objects: deposits,
    textures: [groundMap],
    doors,
    setFloor,
    get floorName() {
      return level + ' 层 · ' + palettes[level - 1][0];
    },
    lighting: syncOre,
    fov: (a) => Math.min(27, Math.max(21.7, 34 / a)),
    floor: (x, z) => (Math.abs(x) < 0.51 ? 0.111 : 0.013),
    walk(x, z) {
      if (Math.abs(x) > 5.67 || z < -3.42 || z > 4.23 || (z > 3.5 && Math.abs(x) > 0.82)) return false;
      if (Math.abs(x) < 0.89 && z < -2.18) return false;
      for (const [a, b] of clusters) if (Math.abs(x - a) < 0.74 && Math.abs(z - b - 0.1) < 0.48) return false;
      return !layouts[level - 1].some(([a, b]) => Math.hypot((x - a) / 0.87, (z - b) / 0.755) < 1);
    },
    frame(t, running, x, z) {
      const cx = x * Math.max(0.055, 1 - camera.aspect * 0.62),
        cz = z * 0.135;
      camera.position.set(cx + 0.91, 16.2, cz + 21.35);
      camera.lookAt(cx, 1.19, cz);
      syncOre();
      glows.forEach(
        ([o, alpha], i) =>
          (o.material.opacity = alpha * (0.94 + 0.064 * sin(t * 3.14 + i) + 0.039 * sin(t * 6.78 + i * 8))),
      );
      for (let j = 0; j < 42; j++) {
        pivot.position.set(
          5.1 * sin(j * 13.7) + 0.16 * cos(t + j),
          0.19 + ((j * 1.93 + t * 0.158) % 3.18),
          3.7 * cos(j * 7.1),
        );
        pivot.scale.setScalar(0.065 * (0.55 + 0.39 * sin(t * 2.1 + j)));
        pivot.rotation.set(-0.6, 0, 0);
        pivot.updateMatrix();
        dust.setMatrixAt(j, pivot.matrix);
      }
      dust.instanceMatrix.needsUpdate = true;
      return '青灯矿洞';
    },
    dispose() {
      world.clear();
      for (const o of owned) o.dispose();
      owned.clear();
    },
  };
}
