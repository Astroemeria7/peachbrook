// 溪桥镇 · the market street beyond the east bridge.
export async function createTown({ T, paint, tex, pause, aura, art, camera, foliage, outside, say, speak }) {
  const world = new T.Scene(),
    owned = new Set(),
    textures = [],
    objects = [],
    barriers = [],
    halos = [];
  const { blossom, canopy, boards, tiles, wall, glass, props, footprint } = outside;
  const [shrub, lupine, daisy, moss] = foliage;
  const { sin, cos, PI, abs } = Math,
    tau = 2 * PI;
  let seed = 7204527;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const range = (a, b) => a + (b - a) * random(),
    choose = (a) => a[Math.floor(random() * a.length)];
  const own = (o) => {
    owned.add(o);
    return o;
  };
  const cube = own(new T.BoxGeometry()),
    plane = own(new T.PlaneGeometry()),
    sphere = own(new T.SphereGeometry(0.5, 10, 7)),
    drum = own(new T.CylinderGeometry(0.5, 0.5, 1, 24)),
    pot = own(new T.CylinderGeometry(0.5, 0.36, 1, 12)),
    roof = own(new T.CylinderGeometry(0.06, 0.707, 1, 4, 1, false, PI / 4)),
    base = own(new T.MeshLambertMaterial()),
    pivot = new T.Object3D();
  const oak = 0x975331,
    walnut = 0x6c3827,
    dark = 0x47262a,
    gold = 0xf0ad4d,
    cream = 0xffe1a4,
    red = 0xb33931,
    teal = 0x277878,
    iron = 0x34404a,
    slate = 0x385868,
    stone = 0xa08d80,
    lightStone = 0xdab78c,
    terra = 0xc26439;
  function surface(canvas, unlit = false, opts = {}) {
    const map = own(tex(canvas, true));
    textures.push(map);
    return own(new (unlit ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map, ...opts }));
  }
  // Group architecture, the stalls and small details into shared instanced meshes.
  const batches = new Map();
  function put(g, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const mat = m.isMaterial ? m : base;
    if (!batches.has(mat)) batches.set(mat, new Map());
    const group = batches.get(mat);
    if (!group.has(g)) group.set(g, []);
    pivot.position.set(x, y, z);
    pivot.scale.set(w, h, d);
    pivot.rotation.set(rx, ry, rz);
    pivot.updateMatrix();
    group.get(g).push([pivot.matrix.clone(), m]);
  }
  const box = (...a) => put(cube, ...a),
    ball = (...a) => put(sphere, ...a);
  const cyl = (m, x, y, z, d, h, rx = 0, rz = 0) => put(drum, m, x, y, z, d, h, d, rx, 0, rz);
  const block = (x, z, w, d) => barriers.push([x, z, w / 2 + 0.22, d / 2 + 0.18]);
  function target(box, label, message) {
    objects.push({ box, label, use: () => say(typeof message === 'function' ? message() : message) });
  }
  function glow(x, y, z, s) {
    const g = new T.Sprite(
      own(
        new T.SpriteMaterial({
          map: aura,
          transparent: true,
          blending: T.AdditiveBlending,
          color: 0xff952e,
          depthWrite: false,
        }),
      ),
    );
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    halos.push(g);
    world.add(g);
  }
  // Seamless stone tile. The worn seams and muted edges match the farm footpath.
  async function paving() {
    const n = 320,
      tile = paint(n, n, () => {}),
      c = tile.getContext('2d'),
      image = c.createImageData(n, n);
    const noise = Float32Array.from({ length: 1024 }, () => range(-1, 1));
    for (let y = 0; y < n; y++) {
      if (!(y % 64)) await pause();
      for (let x = 0; x < n; x++) {
        const u = x / 16 + range(-0.028, 0.028),
          v = y / 16 + range(-0.028, 0.028);
        let a = 9,
          b = 9,
          id = 0,
          du = 0,
          dv = 0;
        for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++)
          for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
            const k = ((i + 20) % 20) + 20 * ((j + 20) % 20),
              dx = u - i - 0.5 - 0.35 * noise[k],
              dy = v - j - 0.5 - 0.38 * noise[k + 400],
              d = dx * dx + dy * dy;
            if (d < a) {
              b = a;
              a = d;
              id = k;
              du = dx;
              dv = dy;
            } else if (d < b) b = d;
          }
        const e = b - a,
          f =
            (e < 0.046 ? 0.66 : 1 - 0.09 * a - (e < 0.16 ? 0.25 : 0.057) * (du + dv)) *
            (1 +
              noise[(id + 107) % 400] * 0.12 +
              range(-0.085, 0.085) +
              0.04 * sin(x * 0.157) * cos(y * 0.07854));
        const k = 4 * (x + n * y);
        image.data[k] = 174 * f;
        image.data[k + 1] = 149 * f;
        image.data[k + 2] = 119 * f;
        image.data[k + 3] = 255;
      }
    }
    c.putImageData(image, 0, 0);
    return tile;
  }
  const pavingTile = await paving();
  await pause();
  const turf = paint(320, 320, (c, B, O, P) => {
    const im = c.createImageData(320, 320);
    for (let y = 0; y < 320; y++)
      for (let x = 0; x < 320; x++) {
        const i = 4 * (x + 320 * y),
          s =
            range(0.8, 1.2) +
            0.1 * cos((x * tau) / 80 + sin((y * tau) / 64)) +
            0.13 * sin((y * tau) / 160 + sin((x * tau) / 80));
        im.data[i] = 81 * s;
        im.data[i + 1] = 126 * s;
        im.data[i + 2] = 65 * s;
        im.data[i + 3] = 255;
      }
    c.putImageData(im, 0, 0);
    for (let i = 0; i < 1850; i++) {
      const x = random() * 320,
        y = random() * 320;
      P(
        [x - 1, y, x + range(-3, 3), y - range(1, 5), x + 1, y],
        choose(['#d5e88562', '#f1d88133', '#08261b67']),
      );
    }
  });
  await pause();
  const scale = 40,
    pavingCanvas = paint(1600, 960, (c, B, O) => {
      B(0, 0, 1600, 960, c.createPattern(turf, 'repeat'));
      c.translate(800, 480);
      const path = c.createPattern(pavingTile, 'repeat');
      for (const [border, col] of [
        [14, '#938c50'],
        [6, '#846643'],
        [0, path],
      ]) {
        const lane = (x, z, w, d) =>
          B(
            (x - w / 2) * scale - border,
            (z - d / 2) * scale - border,
            w * scale + 2 * border,
            d * scale + 2 * border,
            col,
          );
        lane(-1, 0.14, 28, 2.87);
        lane(0, -1.98, 21.8, 2.03);
        for (let s of [-1, 1]) {
          lane(s * 7.57, -1.4, 2.65, 4);
          lane(s * 4.45, 2.55, 2.64, 6);
          lane(s * 8.46, 5.24, 8.8, 1.7);
        }
        O(0, 34, 4.44 * scale + border, 4.44 * scale + border, col);
        lane(0, 5.7, 3.6, 5.1);
      }
      for (let i = 0; i < 3100; i++) {
        const x = range(-13, 13),
          z = range(-9, 9);
        if (abs(z - 0.14) > 1.43 && abs(x) < 12)
          O(x * scale, z * scale, range(0.7, 2), 0.8, choose(['#ffb1b4a8', '#fdd88f80', '#24265958']));
      }
      // Radial inlay around the spring, leaving an open walkway to the north.
      c.save();
      c.translate(0, 39);
      for (const [r, w, k] of [
        [137, 15, '#76503975'],
        [147, 2, '#e9bd88'],
        [128, 2, '#f6cd8c'],
        [76, 4, '#69432c88'],
      ]) {
        c.beginPath();
        c.arc(0, 0, r, 0, tau);
        c.strokeStyle = k;
        c.lineWidth = w;
        c.stroke();
      }
      for (let i = 0; i < 72; i++) {
        c.rotate(tau / 72);
        B(-4, 132, 8, 10, i % 3 ? '#d2a575' : '#8b4937');
        if (!(i % 9))
          for (let j = 0; j < 5; j++)
            O(sin((j * tau) / 5) * 6, 112 + cos((j * tau) / 5) * 6, 3.6, 3.6, '#e8b67c');
      }
      c.restore();
      c.setTransform(1, 0, 0, 1, 0, 0);
    });
  const ground = pavingCanvas.getContext('2d');
  function shade(x, z, w, d, opacity = 0.83) {
    ground.globalAlpha = opacity;
    ground.drawImage(footprint, 800 + (x - w / 2) * scale, 480 + (z - d / 2) * scale, w * scale, d * scale);
    ground.globalAlpha = 1;
  }
  const floor = surface(pavingCanvas);
  put(plane, floor, 0, 0, 0, 40, 24, 1, -PI / 2);
  function card(m, x, z, w, h, y = 0, turn = 0) {
    const rx = h > 2 ? 0.102 : 0.29;
    put(plane, m, x, y + h * 0.5 * cos(rx), z - h * 0.5 * sin(rx), w, h, 1, -rx, turn);
    if (y < 0.2) shade(x, z, abs(w) * 1.25, abs(w) * 0.61, h > 1 ? 0.83 : 0.36);
  }
  const prop = (i, x, z, h) => card(props[i], x, z, (h * art.objects[i].width) / art.objects[i].height, h);
  function flowers(x, y, z, w) {
    box(boards, x, y, z, w, 0.22, 0.35);
    box(oak, x, y + 0.11, z, w + 0.08, 0.058, 0.42);
    for (let i = -1; i <= 1; i++)
      card(i ? lupine : daisy, x + i * w * 0.3, z + 0.07, w * 0.56, 0.485, y + 0.091);
  }
  function planter(x, z, s, m = daisy) {
    shade(x, z, s * 1.6, s);
    put(pot, terra, x, 0.28 * s, z, s, 0.56 * s, s);
    cyl(terra, x, 0.55 * s, z, s * 1.11, 0.135 * s);
    card(shrub, x, z, s * 1.55, s * 0.84, s * 0.51);
    card(m, x, z + 0.095, s * 1.63, s * 0.88, s * 0.61);
    block(x, z, s * 0.92, s * 0.92);
  }
  function lamp(x, z, h = 1.86) {
    block(x, z, 0.18, 0.18);
    shade(x, z, 0.83, 0.73);
    box(dark, x, h / 2, z, 0.115, h, 0.115);
    box(iron, x, 0.19, z, 0.265, 0.38, 0.26);
    for (const y of [0.34, h - 0.18]) box(gold, x, y, z, 0.177, 0.07, 0.17);
    box(oak, x, h, z, 0.4, 0.1, 0.4);
    box(glass, x, h + 0.205, z, 0.251, 0.361, 0.251);
    for (const u of [-1, 1])
      for (const v of [-1, 1]) box(iron, x + 0.14 * u, h + 0.2, z + 0.14 * v, 0.036, 0.35, 0.035);
    put(roof, iron, x, h + 0.485, z, 0.48, 0.22, 0.48);
    ball(gold, x, h + 0.61, z, 0.095, 0.14, 0.095);
    glow(x, h + 0.22, z + 0.14, 1.84);
  }
  await pause();
  // Paired storefronts, striped canvas awnings and painted wood fascia.
  function plaque(title, col) {
    return surface(
      paint(224, 64, (c, B, O) => {
        B(0, 0, 224, 64, '#452421');
        B(3, 3, 218, 58, '#f3b967');
        B(6, 6, 212, 52, col);
        c.fillStyle = '#fff1c1';
        c.font = 'bold 36px "Songti SC",serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(title, 112, 34);
        for (const x of [19, 205]) {
          O(x, 32, 5, 5, '#f9c65f');
          O(x, 30, 2, 2, '#fff8c3');
        }
      }),
      false,
    );
  }
  const greenTiles = own(tiles.clone());
  greenTiles.color.set(0x59dded);

  const gableShape = new T.Shape();
  gableShape.moveTo(-1, 0);
  gableShape.lineTo(1, 0);
  gableShape.lineTo(0, 1);
  const gable = own(new T.ShapeGeometry(gableShape));
  function dormer(x, z, y, w) {
    put(gable, wall, x, y, z, w, 0.89, 1);
    box(walnut, x, y + 0.07, z + 0.022, 2 * w, 0.12, 0.14);
    for (const sign of [-1, 1])
      box(
        walnut,
        x + sign * w * 0.5,
        y + 0.47,
        z + 0.11,
        Math.hypot(w, 0.89) + 0.23,
        0.13,
        0.2,
        0,
        0,
        -sign * Math.atan2(0.89, w),
      );
    cyl(dark, x, y + 0.376, z + 0.046, 0.56, 0.1, PI / 2);
    cyl(glass, x, y + 0.376, z + 0.106, 0.43, 0.04, PI / 2);
    box(walnut, x, y + 0.376, z + 0.14, 0.038, 0.45, 0.05);
    box(walnut, x, y + 0.376, z + 0.14, 0.45, 0.038, 0.05);
  }
  const entrances = [];
  function house(x, f, w, style) {
    const hall = !style,
      baker = style === 1,
      col = baker ? red : teal,
      tile = hall ? tiles : baker ? tiles : greenTiles;
    const z = f - 1.78,
      h = hall ? 2.93 : 2.64;
    block(x, z, w, 3.57);
    shade(x, f - 0.21, w * 1.59, 3.84);
    shade(x, f - 0.32, w * 1.24, 2.08);
    box(stone, x, 0.24, z, w + 0.16, 0.48, 3.67);
    box(wall, x, (h + 0.37) / 2, z, w, h - 0.37, 3.56);
    for (let i = 0; i < 15; i++)
      box(
        choose([0x9d735b, 0x906450, 0x956e59]),
        x + w * ((i + 0.5) / 15 - 0.5),
        0.28,
        f + 0.052,
        w / 15 - 0.018,
        0.27,
        0.16,
      );
    for (const y of [0.44, 2.38, h]) box(walnut, x, y, f + 0.073, w + 0.14, 0.14, 0.165);
    for (const sign of [-1, 1]) {
      for (const off of [0.8, w * 0.5 - 0.1, w * 0.5 - 0.33])
        box(walnut, x + sign * off, h * 0.5, f + 0.07, 0.124, h, 0.201);
      const a = x + sign * 1.88;
      box(dark, a, 1.48, f + 0.11, 1.59, 1.52, 0.15);
      box(glass, a, 1.49, f + 0.2, 1.39, 1.29, 0.052);
      for (const u of [-1, 1]) box(walnut, a + u * 0.226, 1.47, f + 0.26, 0.067, 1.35, 0.067);
      box(walnut, a, 1.6, f + 0.265, 1.49, 0.075, 0.07);
      flowers(a, 0.83, f + 0.4, 1.65);
      glow(a, 1.58, f + 0.39, 2.11);
      if (!hall)
        for (let j = -4; j <= 4; j++) {
          const bx = a + j * 0.213,
            tint = j % 2 ? cream : col;
          box(tint, bx, 2.22, f + 0.693, 0.215, 0.11, 1.21, 0.365);
          box(tint, bx, 1.94, f + 1.245, 0.214, 0.213, 0.085);
          ball(tint, bx, 1.835, f + 1.245, 0.215, 0.159, 0.086);
        }
      box(tile, x, h + 0.854, z + sign * 1.145, w + 0.73, 0.15, 2.955, sign * 0.671);
      box(walnut, x, h - 0.06, z + sign * 2.3, w + 0.87, 0.19, 0.207);
      for (const u of [-1, 1])
        box(oak, x + u * (w / 2 + 0.355), h + 0.85, z + sign * 1.145, 0.172, 0.204, 3.015, sign * 0.671);
    }
    for (let j = 0; j < 18; j++) {
      const a = x + ((j + 0.5) / 18 - 0.5) * (w + 0.77);
      box(walnut, a, h - 0.19, f + 0.56, 0.095, 0.17, 0.46, 0.26);
      cyl(hall || baker ? terra : slate, a, h + 1.775, z, 0.268, (w + 0.79) / 18 - 0.012, 0, PI / 2);
    }
    box(dark, x, 1.31, f + 0.15, 1.41, 2.24, 0.19);
    box(boards, x, 1.27, f + 0.27, 1.22, 2.09, 0.076);
    box(glass, x, 1.74, f + 0.32, 0.91, 0.63, 0.06);
    for (const v of [-1, 0, 1]) box(walnut, x + v * 0.272, 1.73, f + 0.36, 0.04, 0.66, 0.04);
    box(walnut, x, 1.73, f + 0.36, 0.97, 0.04, 0.035);
    ball(gold, x + 0.45, 1.04, f + 0.367, 0.131, 0.13, 0.111);
    for (let j = 0; j < 3; j++)
      box(
        j === 0 ? lightStone : stone,
        x,
        0.067 + j * 0.068,
        f + 0.826 - j * 0.18,
        1.86 - j * 0.12,
        0.138,
        0.424,
      );
    const sign = plaque(
      hall ? '溪桥公所' : baker ? '麦香面包房' : '春芽花舍',
      hall ? '#733522' : baker ? '#8e3027' : '#1d5756',
    );
    put(plane, sign, x, h - 0.116, f + 0.822, hall ? 1.92 : 2.085, 0.56, 1, -0.13);
    if (!hall) {
      dormer(x, f + 0.635, h + 0.09, 1.175);
      const a = x + (baker ? -1 : 1) * 1.96;
      for (let j = 0; j < 7; j++)
        box(j % 2 ? 0x875344 : 0xa97155, a, h + 1.29 + j * 0.142, z - 0.41, 0.62, 0.134, 0.64);
      box(walnut, a, h + 2.257, z - 0.41, 0.79, 0.203, 0.77);
    }
    entrances.push({
      x,
      z: hall ? -2.74 : -2.5,
      width: 0.72,
      edge: hall ? -2.58 : -2.38,
      sign: -1,
      to: hall ? 'hall' : baker ? 'bakery' : 'florist',
      label: hall ? '进门' : '进店',
      box: [x, f + 0.44, 1.54, 0.76, 2.21],
      arrival: [0, 2.86, 2],
      returnAt: [x, hall ? -2.14 : -1.9, 0],
      preload: 4.82,
    });
    target(
      [x, f + 0.83, 2.06, 0.2, h + 0.18, h - 0.4],
      '查看',
      hall ? '西桥通往牧场。' : baker ? '蜂蜜面包 · 桃子派' : '今日花语 · 雏菊',
    );
  }
  house(-7.55, -3.26, 5.92, 1);
  await pause();
  house(7.55, -3.26, 5.92, 2);
  await pause();
  house(0, -3.62, 6.17, 0);
  // The town clock faces the fountain. The hands follow the same three times as the HUD.
  const clockZ = -3.35;
  box(wall, 0, 3.897, clockZ - 1.04, 2.13, 2.54, 1.95);
  for (const x of [-1, 1]) box(walnut, x, 3.917, clockZ - 0.039, 0.165, 2.55, 0.15);
  for (const y of [2.92, 4.97, 5.15]) box(walnut, 0, y, clockZ - 1, 2.39, 0.14, 2.22);
  put(roof, slate, 0, 5.85, clockZ - 1, 2.77, 1.36, 2.65);
  for (const s of [-1, 1]) box(iron, 0.67 * s, 5.87, clockZ - 0.31, 0.105, 2.35, 0.095, -0.797, 0, s * 0.63);
  cyl(gold, 0, 6.71, clockZ - 1, 0.058, 0.65);
  ball(gold, 0, 7.045, clockZ - 1, 0.185, 0.185, 0.185);
  const face = surface(
    paint(128, 128, (c, B, O) => {
      O(64, 64, 64, 64, '#49262b');
      O(64, 64, 59, 59, '#da9646');
      O(64, 64, 53, 53, '#ffdfa0');
      for (let i = 0; i < 60; i++) {
        const a = (i * PI) / 30;
        O(64 + 44 * sin(a), 64 + 44 * cos(a), i % 5 ? 1 : 3, i % 5 ? 1 : 3, '#4a2825');
      }
    }),
    true,
    { alphaTest: 0.5 },
  );
  put(plane, face, 0, 4.015, clockZ + 0.075, 1.832, 1.832, 1);
  const hands = [0.458, 0.625].map((length, i) => {
    const mesh = new T.Mesh(cube, own(new T.MeshBasicMaterial({ color: dark })));
    mesh.scale.set(i ? 0.056 : 0.093, length, 0.053);
    world.add(mesh);
    return mesh;
  });
  ball(gold, 0, 4.015, clockZ + 0.184, 0.15, 0.153, 0.123);
  glow(0, 4, clockZ + 0.167, 2.85);
  await pause();
  // Stone fountain and eight gravity-driven arcs.
  const center = 1.12;
  shade(0, center, 5.32, 4.65);
  for (const [r, y, h, m] of [
    [1.65, 0.07, 0.14, stone],
    [1.54, 0.19, 0.14, lightStone],
    [1.43, 0.31, 0.24, stone],
    [1.46, 0.48, 0.115, lightStone],
    [1.287, 0.549, 0.04, 0x258f98],
    [0.52, 0.619, 0.15, lightStone],
    [0.32, 0.98, 0.76, stone],
    [0.45, 1.235, 0.13, lightStone],
    [0.72, 1.435, 0.12, lightStone],
    [0.65, 1.5, 0.034, teal],
    [0.19, 1.69, 0.35, stone],
  ]) {
    cyl(m, 0, y, center, 2 * r, h);
  }
  put(pot, stone, 0, 1.323, center, 1.4, 0.19, 1.4);
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24;
    box(
      i % 3 ? lightStone : 0xc59b76,
      1.384 * sin(a),
      0.555,
      center + 1.384 * cos(a),
      0.343,
      0.12,
      0.206,
      0,
      a,
    );
    if (i % 3 === 0) ball(gold, 0.318 * sin(a), 1.086, center + 0.318 * cos(a), 0.14, 0.14, 0.14);
  }
  ball(gold, 0, 1.93, center, 0.277, 0.32, 0.277);
  const drops = own(
    new T.InstancedMesh(
      sphere,
      own(new T.MeshBasicMaterial({ color: 0xc2f8ff, transparent: true, opacity: 0.72, depthWrite: false })),
      176,
    ),
  );
  drops.frustumCulled = false;
  world.add(drops);
  let hour = 8;
  target([0, center, 2.89, 2.89, 2], '听泉水', () =>
    hour >= 19 || hour < 6
      ? '水面映着街灯，池底有几枚发亮的许愿币。'
      : '清凉的水雾里，隐约能看见一道小彩虹。',
  );
  // Sun flecks on the stream and on the moving surface of the fountain.
  const waterTile = surface(
    paint(256, 256, (c, B, O) => {
      B(0, 0, 256, 256, '#288e99');
      for (let i = 0; i < 1350; i++) {
        const x = random() * 256,
          y = random() * 256,
          r = range(0.8, 12);
        O(x, y, r, range(0.56, 2.7), choose(['#d8ffda47', '#03425951', '#0a3e5051', '#96ede35a']));
      }
    }),
  );
  waterTile.map.wrapS = waterTile.map.wrapT = T.RepeatWrapping;
  waterTile.map.repeat.set(2, 5);
  const poolTile = own(waterTile.clone());
  poolTile.map = own(waterTile.map.clone());
  textures.push(poolTile.map);
  poolTile.map.repeat.set(1, 1);
  poolTile.map.needsUpdate = true;
  cyl(poolTile, 0, 0.576, center, 2.567, 0.019);
  cyl(poolTile, 0, 1.521, center, 1.28, 0.013);
  put(plane, waterTile, -13.594, 0.016, 0, 4.061, 24, 1, -PI / 2);
  const pebble = own(new T.DodecahedronGeometry(0.5));
  for (const x of [-11.56, -15.59])
    for (let i = 0; i < 98; i++) {
      const z = range(-10, 10);
      if (abs(z) < 1.05) continue;
      const w = range(0.24, 0.69);
      put(
        pebble,
        choose([0x81785b, 0x666849, 0x817058]),
        x + range(-0.15, 0.15),
        0.032,
        z,
        w,
        w * 0.73,
        w * 0.88,
        random(),
        0,
        random(),
      );
      if (i % 3 === 0) card(i % 2 ? shrub : daisy, x + 0.11, z, w * 1.85, w * 0.93);
    }
  const ripples = own(
    new T.InstancedMesh(
      own(new T.RingGeometry(0.854, 1, 20)),
      own(new T.MeshBasicMaterial({ color: 0xe4ffff, transparent: true, opacity: 0.57, depthWrite: false })),
      16,
    ),
  );
  ripples.frustumCulled = false;
  world.add(ripples);
  await pause();
  // Doorway back to the farm, with the last length of the bridge and two matching lanterns.
  for (let i = 0; i < 19; i++) box(boards, -11.36 - i * 0.292, 0.093, 0, 1.8, 0.155, 0.282, 0, PI / 2);
  for (let s of [-1, 1]) {
    for (let x of [-15.76, -11.58]) lamp(x, s * 0.885, 1.035);
    for (let y of [0.43, 0.79]) box(oak, -13.76, y, 0.875 * s, 4.32, 0.087, 0.09);
    for (let j = 0; j < 4; j++) box(oak, -12.42 - j * 0.839, 0.47, s * 0.875, 0.097, 0.81, 0.097);
  }
  card(props[8], -10.96, 1.18, -0.94, 1.17);
  block(-10.96, 1.18, 0.18, 0.23);
  prop(7, -10.59, -2.36, 1.09);
  prop(6, 10.58, -2.32, 1.19);
  // A pair of short flower-lined alleys and garden benches.
  function bench(x, z) {
    shade(x, z, 3.04, 1.45);
    block(x, z, 2.05, 0.68);
    for (let s of [-1, 1]) {
      for (let a of [-1, 1]) box(iron, x + s * 0.867, 0.29, z + a * 0.218, 0.109, 0.53, 0.114);
      box(iron, x + s * 0.87, 0.682, z - 0.256, 0.083, 0.814, 0.09, -0.12);
      box(iron, x + s * 0.928, 0.653, z, 0.092, 0.112, 0.741);
    }
    for (let j = -1; j <= 1; j++) box(oak, x, 0.469, z + j * 0.225, 2.057, 0.105, 0.205);
    for (let j = 0; j < 2; j++)
      box(boards, x, 0.787 + j * 0.237, z - 0.31 - j * 0.024, 2.09, 0.187, 0.098, -0.12);
  }
  for (let s of [-1, 1]) {
    lamp(s * 3.21, -2.33);
    lamp(s * 5.48, 2.288, 1.64);
    lamp(s * 10.27, 4.82);
    bench(s * 2.954, 4.57);
    planter(s * 4.493, -2.45, 0.886, lupine);
    planter(s * 9.76, -1.99, 0.763);
    planter(s * 4.268, 4.76, 0.57);
    for (let j = 0; j < 9; j++) {
      const x = s * (0.939 + j * 1.387);
      box(oak, x, 0.43, 6.84, 0.133, 0.861, 0.144);
      box(lightStone, x, 0.9, 6.84, 0.193, 0.091, 0.193);
      if (j) for (let y of [0.3, 0.675]) box(boards, x - s * 0.695, y, 6.85, 1.386, 0.118, 0.089);
    }
    // Hanging swags of colored pennants.
    for (let j = 0; j < 11; j++) {
      const f = (j + 0.5) / 11,
        x = s * (3.29 + f * 6.72),
        y = 2.94 - 0.544 * sin(f * PI);
      box(walnut, x, y, -1.415, 0.65, 0.029, 0.033, 0, 0, -s * 0.24 * cos(f * PI));
      put(
        gable,
        choose([red, gold, teal, cream, 0xcf6249]),
        x,
        y - 0.032,
        -1.418,
        0.216,
        0.39,
        1,
        -0.06,
        0,
        PI,
      );
    }
    for (let x of [3.27, 10.04]) {
      cyl(walnut, x * s, 1.488, -1.42, 0.096, 2.981);
      ball(gold, x * s, 3, -1.42, 0.194, 0.19, 0.19);
      block(x * s, -1.42, 0.135, 0.13);
    }
  }
  await pause();
  function cart(x, z, florist) {
    shade(x, z, 3.83, 2.39);
    block(x, z, 2.66, 1.22);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        box(walnut, x + 1.09 * a, 0.68, z + 0.445 * b, 0.1, 1.22, 0.108);
        cyl(walnut, x + 0.796 * a, 0.427, z + 0.551 * b, 0.817, 0.12, PI / 2);
        cyl(oak, x + 0.796 * a, 0.427, z + 0.624 * b, 0.67, 0.052, PI / 2);
        cyl(gold, x + 0.796 * a, 0.427, z + 0.666 * b, 0.139, 0.06, PI / 2);
      }
    box(boards, x, 0.778, z, 2.47, 0.32, 1.047);
    for (const y of [0.668, 0.94]) box(oak, x, y, z + 0.512, 2.499, 0.057, 0.081);
    for (let i = -1; i <= 1; i++) {
      box(walnut, x + 0.792 * i, 0.984, z, 0.756, 0.103, 0.86);
      for (let b of [-1, 1]) box(honey, x + 0.792 * i, 1.048, z + b * 0.414, 0.787, 0.17, 0.064);
      if (florist) card([lupine, daisy, lupine][i + 1], x + i * 0.797, z + 0.28, 0.991, 0.755, 1.055);
      else
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            const u = x + 0.792 * i + a * 0.212,
              v = z + b * 0.24;
            ball([0xd33e26, 0xf8a42f, 0x86ad2e][i + 1], u, 1.145, v, 0.238, 0.231, 0.236);
            ball(0x587532, u + 0.035, 1.275, v, 0.13, 0.058, 0.079, 0, 0, 0.31);
          }
    }
    for (let s of [-1, 1]) box(walnut, x + s * 1.088, 1.71, z - 0.531, 0.086, 1.719, 0.085);
    for (let j = -5; j <= 5; j++) {
      const col = j % 2 ? cream : florist ? teal : red;
      box(col, x + 0.251 * j, 2.391, z - 0.103, 0.255, 0.091, 1.51, 0.28);
      ball(col, x + 0.251 * j, 2.109, z + 0.62, 0.255, 0.267, 0.106);
    }
    target([x, z, 2.59, 1.22, 2.6], '查看', florist ? '带着露水的花束。' : '苹果和蜜柑的甜香。');
  }
  const honey = 0xf3b867;
  for (const s of [-1, 1]) {
    block(7.8 * s, 2.26, 2.79, 1.6);
    for (let j = 0; j < 24; j++)
      card(
        j % 2 ? daisy : moss,
        s * range(6.02, 9.48),
        range(4.328, 4.668),
        range(0.43, 0.95),
        range(0.21, 0.47),
      );
    for (let j = 0; j < 7; j++)
      card(j % 2 ? lupine : moss, s * range(1.44, 3.97), range(5.1, 5.42), range(0.68, 1.2), 0.5);
    for (const dz of [0, 0.15]) box(gold, s * 0.941, 3.133 + dz, clockZ + 0.08, 0.185, 0.044, 0.11);
  }
  cart(-7.8, 3.64, false);
  cart(7.8, 3.64, true);
  // Dense tree line, foreground blossoms and small drifts of ground flowers.
  function tree(x, z, h, pink = false) {
    card(pink ? blossom : canopy, x, z, h * choose([-1.09, 1.09]), h, 0, range(-0.11, 0.11));
    if (abs(x) < 12 && z < 6.8) block(x, z, 0.68, 0.51);
  }
  for (let i = 0; i < 40; i++) tree(range(-18, 18), range(-11, -7.13), range(5.2, 7.75), i % 4 === 1);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 16; j++)
      tree(
        s * (s < 0 ? range(16.6, 18.5) : range(13.1, 17.3)),
        range(-8, 9.4),
        range(4.4, 6.56),
        j % 6 === 4,
      );
    tree(s * 3.934, -3.84, 4.02, true);
    tree(s * 11.88, -2.29, 4.84, true);
    tree(s * (s < 0 ? 14.69 : 12.38), s < 0 ? 8.62 : 4.28, 4.14, s === 1);
    tree(s * 6.486, 9.67, 4.744, true);
    tree(s * 1.68, 10.71, 4.405);
    tree(s * 10.16, 8.991, 4.15);
  }
  for (let i = 0; i < 570; i++) {
    if (!(i % 110)) await pause();
    const s = choose([-1, 1]),
      k = i % 5;
    let x, z;
    if (k === 0) {
      x = s * range(1.05, 10.91);
      z = range(-3.69, -2.44);
      if (abs(abs(x) - 7.55) < 1.19) continue;
    }
    if (k === 1) {
      x = s * range(11.35, 15.308);
      z = range(-5, 7);
      if (x < 0 && x > -15.63) continue;
    }
    if (k === 2) {
      x = range(-14, 14);
      z = range(6.66, 9.28);
    }
    if (k === 3) {
      x = s * range(5.94, 10.99);
      z = range(1.965, 2.672);
    }
    if (k === 4) {
      x = s * range(1.86, 3.817);
      z = range(5.48, 6.735);
    }
    const m = choose([shrub, shrub, daisy, lupine, moss]),
      w = m === shrub ? range(1.07, 2.02) : range(0.59, 1.41);
    card(m, x, z, w * choose([-1, 1]), w * range(0.395, 0.571), 0, range(-0.21, 0.21));
  }
  // Instanced townspeople with breathing, blinking and a greeting gesture.
  const people = [];
  function resident(name, x, z, color, hair, baker, lines) {
    const person = { x, z, color, hair, baker, wave: -10 };
    people.push(person);
    shade(x, z, 1.25, 0.81);
    block(x, z, 0.36, 0.29);
    let line = 0;
    objects.push({
      person,
      box: [x, z, 0.71, 0.46, baker ? 1.91 : 1.53],
      label: '交谈',
      use() {
        person.wave = performance.now() * 0.001;
        speak(person, name, lines[line++ % lines.length]);
      },
    });
  }
  resident('阿栗', -5.51, -1.855, 0xcd5944, 0x703624, true, [
    '今天第一炉面包刚出炉，还是热的。',
    '沿着西边的木桥走，就能回到你的牧场。',
  ]);
  resident('小芹', 5.584, -1.715, teal, 0x553327, false, [
    '要不要看看今年第一束雏菊？',
    '傍晚来广场吧，灯光落在水里特别好看。',
  ]);
  resident('禾叔', -4.217, 2.735, 0x49658e, 0x62433a, false, [
    '今年的苹果长得好，连小鸟也惦记着。',
    '听说桥那头的萝卜又要丰收了。',
  ]);
  const locals = own(new T.InstancedMesh(sphere, base, 100));
  locals.frustumCulled = false;
  world.add(locals);
  const pigment = new T.Color();
  function animateResidents(t) {
    let n = 0;
    for (let i = 0; i < people.length; i++) {
      const { x, z, hair, color, baker, wave } = people[i],
        a = t * 2.5 + i * 1.96,
        y = 0.999 + 0.016 * sin(a),
        v = performance.now() * 0.001 - wave;
      const hi = v >= 0 && v < 1.68 ? Math.min(1, v * 4, (1.68 - v) * 4) : 0;
      function part(c, dx, h, dz, w, hgt, d, rot = 0) {
        pivot.position.set(x + dx, h, z + dz);
        pivot.rotation.set(0, 0, rot);
        pivot.scale.set(w, hgt, d);
        pivot.updateMatrix();
        locals.setMatrixAt(n, pivot.matrix);
        if (!colorsReady) locals.setColorAt(n, pigment.set(c));
        n++;
      }
      part(color, 0, y - 0.445, 0, 0.479, 0.595, 0.403);
      part(baker ? cream : gold, 0, y - 0.397, 0.156, 0.282, 0.386, 0.092);
      part(hair, 0, y + 0.103, -0.045, 0.724, 0.731, 0.671);
      part(0xf2ad77, 0, y, 0.094, 0.675, 0.63, 0.58);
      for (let s of [-1, 1]) {
        part(dark, 0.119 * s, 0.164, 0.047, 0.21, 0.295, 0.29);
        part(hair, s * 0.204, y + 0.253, 0.267, 0.298, 0.239, 0.18, s * 0.49);
        part(
          0x311925,
          0.124 * s,
          y + 0.032,
          0.37,
          0.072,
          0.127 * (1 - 0.96 * Math.pow(Math.max(0, cos(a * 0.8)), 68)),
          0.039,
        );
        part(0xf38364, 0.201 * s, y - 0.03, 0.326, 0.089, 0.048, 0.042);
        const f = s === 1 ? hi : 0;
        part(
          cream,
          s * (0.235 + 0.046 * f),
          y - 0.425 + 0.117 * f,
          0,
          0.16,
          0.359,
          0.17,
          s * (0.264 + 0.854 * f),
        );
        part(
          0xf3b277,
          s * (0.296 + 0.15 * f + 0.054 * f * sin(v * 18)),
          y - 0.571 + 0.361 * f,
          0.131,
          0.157,
          0.174,
          0.16,
        );
      }
      part(0x833631, 0, y - 0.093, 0.367, 0.064, 0.032, 0.021);
      for (const sign of [-1, 1]) {
        part(cream, sign * 0.12, y + 0.057, 0.393, 0.029, 0.034, 0.017);
        if (i === 1) part(hair, sign * 0.315, y - 0.021, 0.119, 0.131, 0.351, 0.211);
      }
      if (i === 2) part(hair, 0, y - 0.064, 0.353, 0.18, 0.063, 0.057);
      if (baker) {
        part(cream, 0, y + 0.368, -0.014, 0.744, 0.207, 0.656);
        for (let j = -1; j <= 1; j++)
          part(0xffedca, j * 0.218, y + 0.528 - 0.05 * abs(j), 0, 0.435, 0.379, 0.55);
      } else {
        part(i === 1 ? hair : slate, 0, y + 0.341, -0.015, 0.751, 0.363, 0.72);
        part(i === 1 ? red : slate, 0.19, y + 0.399, 0.246, 0.246, 0.113, 0.174);
      }
    }
    locals.count = n;
    locals.instanceMatrix.needsUpdate = true;
    colorsReady = true;
  }
  let colorsReady = false;
  animateResidents(0);
  locals.castShadow = locals.receiveShadow = true;
  await pause();
  for (const [mat, group] of batches) {
    for (const [geo, items] of group) {
      const mesh = own(new T.InstancedMesh(geo, mat, items.length));
      items.forEach(([matrix, c], i) => {
        mesh.setMatrixAt(i, matrix);
        if (mat === base) mesh.setColorAt(i, pigment.set(c));
      });
      mesh.castShadow = !mat.isMeshBasicMaterial && mat !== floor;
      mesh.receiveShadow = true;
      world.add(mesh);
    }
  }
  batches.clear();
  const petals = own(
    new T.InstancedMesh(plane, own(new T.MeshBasicMaterial({ color: 0xffc7bc, side: T.DoubleSide })), 170),
  );
  petals.frustumCulled = false;
  world.add(petals);
  const sun = own(outside.dayLight.clone()),
    sky = outside.sky.clone();
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 16, bottom: -16 });
  sun.shadow.camera.updateProjectionMatrix();
  world.add(sun, sky);
  world.fog = outside.fog.clone();
  world.background = new T.Color(0x364d34);
  const lamps = [
    [-7.55, -1.886],
    [7.55, -1.886],
    [-3.21, -2.33],
    [3.21, -2.33],
  ].map(([x, z]) => {
    const l = new T.PointLight(0xff9e4d, 1, 5.5, 1.67);
    l.position.set(x, 1.884, z);
    world.add(l);
    return l;
  });
  function lighting(light) {
    const { minutes, mix } = light;
    hour = minutes / 60;
    sun.position.copy(outside.dayLight.position);
    sun.color.copy(outside.dayLight.color);
    sun.intensity = outside.dayLight.intensity;
    sky.color.copy(outside.sky.color);
    sky.intensity = outside.sky.intensity;
    world.fog.color.copy(outside.fog.color);
    halos.forEach((o) => (o.material.opacity = mix(0.164, 0.385, 0.628)));
    lamps.forEach((o) => (o.intensity = mix(0, 1.49, 5.6)));
    hands.forEach((hand, i) => {
      const a = (minutes * tau) / (i ? 60 : 720),
        r = hand.scale.y / 2;
      hand.position.set(r * sin(a), 4.015 + r * cos(a), clockZ + 0.124);
      hand.rotation.z = -a;
    });
  }
  function frame(t, running, x, z) {
    const aspect = camera.aspect;
    const cx = x * (aspect < 1 ? 0.957 : Math.max(0.6, 1 - 0.215 * aspect)),
      cz = z * 0.77 - 2.42;
    camera.position.set(cx + 0.91, 16.2, cz + 21.35);
    camera.lookAt(cx, 1.19, cz);
    waterTile.map.offset.set(t * 0.026, t * 0.09);
    poolTile.map.offset.set(0.038 * cos(t), 0.045 * sin(t));
    for (let i = 0; i < 16; i++) {
      const a = ((i % 8) * PI) / 4 + 0.213,
        u = (t * 1.41 + i * 0.34) % 1;
      pivot.position.set(1.128 * sin(a), 0.592, center + 1.128 * cos(a));
      pivot.rotation.set(-PI / 2, 0, 0);
      pivot.scale.setScalar(0.041 + u * 0.152);
      pivot.updateMatrix();
      ripples.setMatrixAt(i, pivot.matrix);
    }
    ripples.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 176; i++) {
      const angle = ((i % 8) * PI) / 4 + 0.213,
        u = (Math.floor(i / 8) / 22 + t * 1.113) % 1,
        rad = 0.655 + 0.583 * u;
      pivot.position.set(rad * sin(angle), 1.51 + 0.951 * u - 1.89 * u * u, center + rad * cos(angle));
      pivot.scale.setScalar(0.044 + 0.021 * sin(i * 17 + t));
      pivot.scale.y *= 1.73;
      pivot.rotation.set(0, 0, 0);
      pivot.updateMatrix();
      drops.setMatrixAt(i, pivot.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 170; i++) {
      pivot.position.set(
        ((i * 5.39) % 31) - 15.5 + sin(t * 0.51 + i),
        8 - ((i * 3.132 + t * 0.542) % 8),
        ((i * 7.37) % 18) - 9 + 0.72 * cos(i + t * 0.65),
      );
      pivot.scale.set(0.071, 0.047, 1);
      pivot.rotation.set(t * 1.7 + i, t + i * 0.63, t * 1.41 + i);
      pivot.updateMatrix();
      petals.setMatrixAt(i, pivot.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
    animateResidents(t);
    return '溪桥镇';
  }
  return {
    world,
    frame,
    lighting,
    textures,
    objects,
    fov: (aspect) => Math.max(27.72, Math.min(35, 42 / aspect)),
    doors: [
      {
        x: -11.24,
        z: 0,
        axis: 'x',
        sign: -1,
        width: 0.817,
        edge: -11.418,
        label: '回牧场',
        box: [-11.817, 0, 2.49, 2.48, 1.14],
        to: 'farm',
        arrival: [8.974, 0, 3],
      },
      ...entrances,
    ],
    help: '向上进门 · 向左回牧场',
    floor: (x, z) => {
      if (x < -11.26) return 0.18;
      if (abs(abs(x) - 7.55) < 0.84 && z < -2.223) return z < -2.61 ? 0.23 : 0.14;
      return abs(x) < 0.86 && z < -2.58 ? 0.14 : 0;
    },
    walk(x, z) {
      if (x < -11.7 || x > 11.14 || z > 6.292 || z < -2.803) return false;
      if (x < -11.14 && abs(z) > 0.648) return false;
      if (Math.hypot(x, z - center) < 1.79) return false;
      return !barriers.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d);
    },
    dispose() {
      world.clear();
      for (const resource of owned) resource.dispose();
      owned.clear();
    },
  };
}
