// 溪桥镇 · the market street beyond the east bridge.
export async function createTown({
  T,
  paint,
  tex,
  pause,
  aura,
  art,
  camera,
  foliage,
  outside,
  say,
  speak,
  player,
}) {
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
    iron = 0x38404a,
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
    pavingCanvas = paint(3840, 1280, (c, B, O) => {
      B(0, 0, 3840, 1280, c.createPattern(turf, 'repeat'));
      c.translate(1920, 640);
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
        lane(-0.4, 0, 72.5, 3.04);
        for (const x of [-32, -22, -11, 0, 11, 22, 32]) lane(x, -2.62, 2.9, 5.5);
        for (const s of [-1, 1]) {
          lane(s * 11, 3.15, 2.18, 5.2);
          lane(s * 16.5, 5.91, 13.45, 1.74);
          lane(s * 22, 3.15, 2.18, 5.2);
          O(s * 16.5 * scale, 3.52 * scale, 3.21 * scale + border, 3.21 * scale + border, col);
        }
        O(0, 96, 4.44 * scale + border, 4.44 * scale + border, col);
        lane(0, -1.98, 8, 3.36);
      }
      for (let i = 0; i < 3100; i++) {
        const x = range(-36, 36),
          z = range(-9, 9);
        if (abs(z - 0.14) > 1.43 && x < 36)
          O(x * scale, z * scale, range(0.7, 2), 0.8, choose(['#ffb1b4a8', '#fdd88f80', '#24265958']));
      }
      // Radial inlay around the spring, leaving an open walkway to the north.
      c.save();
      c.translate(0, 96);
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
    ground.drawImage(footprint, 1920 + (x - w / 2) * scale, 640 + (z - d / 2) * scale, w * scale, d * scale);
    ground.globalAlpha = 1;
  }
  const floor = surface(pavingCanvas);
  outside.seasonal(floor);
  put(plane, floor, 0, 0, 0, 96, 32, 1, -PI / 2);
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
  const honeyWood = 0xefbd74;
  const entrances = [];
  const shopNames = {
    hall: '溪桥公所',
    smithy: '铁匠铺',
    seedshop: '谷雨种子店',
    bakery: '麦香面包房',
    florist: '春芽花舍',
    teahouse: '云岚茶屋',
    woodshop: '松果木工坊',
  };
  const seedTile = own(tiles.clone());
  seedTile.color.set(0xbad764);
  const teaTile = own(tiles.clone());
  teaTile.color.set(0x788ab6);
  const panes = own(new T.MeshLambertMaterial({ color: 0x77c8bb, side: T.DoubleSide }));
  const timber = own(boards.clone());
  timber.color.set(0xffca94);
  const forgeTiles = own(tiles.clone());
  forgeTiles.color.set(0x627599);
  function house(x, f, w, style) {
    const hall = style === 'hall',
      smithy = style === 'smithy',
      seed = style === 'seedshop',
      baker = style === 'bakery',
      tea = style === 'teahouse',
      wood = style === 'woodshop',
      flower = style === 'florist';
    const col = seed ? 0xd29027 : baker ? red : teal;
    const tile = smithy
      ? forgeTiles
      : seed
        ? seedTile
        : tea
          ? teaTile
          : flower
            ? panes
            : wood
              ? greenTiles
              : tiles;
    const z = f - 1.78,
      h = hall ? 2.93 : wood ? 2.93 : tea ? 2.47 : 2.64;
    block(x, z, w, 3.57);
    shade(x, f - 0.21, w * 1.59, 3.84);
    shade(x, f - 0.32, w * 1.24, 2.08);
    box(stone, x, 0.24, z, w + 0.16, 0.48, 3.67);
    box(smithy ? 0xa15d42 : wood ? timber : tea ? 0xf5cda1 : wall, x, (h + 0.37) / 2, z, w, h - 0.37, 3.56);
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
      if (!tea && !wood && !seed && !smithy) flowers(a, 0.83, f + 0.4, 1.65);
      if (tea) for (let j = -3; j <= 3; j++) box(walnut, a + j * 0.19, 1.5, f + 0.31, 0.038, 1.33, 0.04);
      if (wood)
        for (const slope of [-1, 1]) box(cream, a, 1.46, f + 0.31, 1.94, 0.082, 0.081, 0, 0, slope * 0.74);
      glow(a, 1.58, f + 0.39, 2.11);
      if (baker || seed)
        for (let j = -4; j <= 4; j++) {
          const bx = a + j * 0.213,
            tint = j % 2 ? cream : col;
          box(tint, bx, 2.22, f + 0.693, 0.215, 0.11, 1.21, 0.365);
          box(tint, bx, 1.94, f + 1.245, 0.214, 0.213, 0.085);
          ball(tint, bx, 1.835, f + 1.245, 0.215, 0.159, 0.086);
        }
      if (flower) {
        for (let i = -4; i <= 4; i++)
          box(cream, x + i * 0.78, h + 0.95, z + sign * 1.145, 0.061, 0.085, 3.03, sign * 0.671);
        for (let i = 0; i < 3; i++)
          box(cream, x, h + 0.39 + 0.52 * i, z + sign * (1.88 - 0.66 * i), w + 0.8, 0.073, 0.083);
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
    if (smithy) {
      // The flue, open brazier and horn of the anvil are the shop's silhouette.
      const soot = 0x3f3942,
        copper = 0xbd6642;
      for (let j = 0; j < 10; j++) {
        const y = 3.12 + j * 0.255;
        box(j % 3 ? 0x944436 : 0x743433, x - 2.18, y, z + 0.38, 1, 0.245, 0.93);
        box(soot, x - 2.18 + (j % 2 ? 0.22 : -0.21), y, z + 0.85, 0.026, 0.25, 0.018);
      }
      for (const y of [4.51, 5.63]) box(soot, x - 2.18, y, z + 0.38, 1.19, 0.17, 1.1);
      box(iron, x - 2.18, 5.73, z + 0.38, 0.93, 0.06, 0.86);
      for (const s of [-1, 1]) {
        const u = x + s * 2.08;
        box(iron, u, 2.26, f + 0.95, 2.3, 0.13, 1.46, 0.29);
        for (let j = -3; j <= 3; j++) box(copper, u + j * 0.349, 2.32, f + 0.95, 0.046, 0.09, 1.51, 0.29);
        box(copper, u, 2.05, f + 1.65, 2.33, 0.095, 0.13);
        box(oak, x + s * 3.04, 1.04, f + 1.44, 0.14, 2.09, 0.14);
        box(iron, x + s * 3.04, 0.19, f + 1.44, 0.2, 0.38, 0.2);
      }
      const u = x + 1.92,
        v = f + 1.05;
      cyl(walnut, u, 0.32, v, 0.85, 0.64);
      for (const y of [0.16, 0.52]) cyl(iron, u, y, v, 0.89, 0.08);
      box(iron, u, 0.71, v, 0.77, 0.17, 0.58);
      box(soot, u, 0.89, v, 0.45, 0.34, 0.44);
      box(slate, u, 1.09, v, 0.97, 0.24, 0.52);
      box(lightStone, u, 1.21, v, 0.99, 0.055, 0.52);
      for (let j = 0; j < 6; j++)
        box(iron, u + 0.52 + 0.071 * j, 1.12 + 0.015 * j, v, 0.08, 0.21 - j * 0.032, 0.39 - j * 0.062);
      for (let j = 0; j < 4; j++) cyl(j === 3 ? iron : stone, x - 2.02, 0.1 + 0.195 * j, v, 1.18, 0.19);
      const fire = own(new T.MeshBasicMaterial({ color: 0xff9938 }));
      cyl(fire, x - 2.02, 0.799, v, 1.03, 0.046);
      for (let i = 0; i < 13; i++)
        ball(
          i % 3 ? soot : fire,
          x - 2.02 + 0.4 * sin(i * 2.4),
          0.86,
          v + 0.37 * cos(i * 2.4),
          0.23,
          0.17,
          0.25,
        );
      glow(x - 2.02, 0.97, v + 0.1, 2.26);
    }
    if (baker) {
      dormer(x, f + 0.635, h + 0.09, 1.175);
      for (let j = 0; j < 10; j++)
        box(j % 2 ? 0xa5432f : 0xda7c4f, x - 1.95, h + 1.26 + j * 0.151, z - 0.41, 0.65, 0.147, 0.65);
      box(walnut, x - 1.95, h + 2.77, z - 0.41, 0.84, 0.19, 0.83);
      // Window bakery display with scored loaves.
      for (const side of [-1, 1]) {
        box(boards, x + side * 2, 0.69, f + 0.67, 1.82, 0.55, 0.76);
        for (let j = -1; j <= 1; j++) {
          const u = x + side * 2 + j * 0.51;
          ball(gold, u, 1.06, f + 0.7, 0.48, 0.31, 0.62);
          for (const v of [-0.08, 0.08]) box(cream, u + v, 1.2, f + 0.72, 0.034, 0.024, 0.28, 0, 0.37);
        }
      }
    }
    if (seed) {
      // Grain bundles under the gable, terraced seedling boxes and pumpkins.
      dormer(x, f + 0.65, h + 0.09, 1.06);
      for (const s of [-1, 1]) {
        const u = x + s * 2;
        for (let row = 0; row < 2; row++) {
          const v = f + 0.52 + 0.52 * row;
          box(oak, u, 0.39 - row * 0.11, v, 1.94, 0.44, 0.54);
          box(walnut, u, 0.62 - row * 0.11, v, 1.99, 0.08, 0.57);
          for (let j = -2; j <= 2; j++) {
            const a = u + j * 0.356,
              b = 0.73 - 0.11 * row;
            if (s === 1) {
              for (let n = -1; n <= 1; n++) ball(n ? 0xe37919 : gold, a + n * 0.096, b, v, 0.21, 0.29, 0.34);
              box(0x55742a, a, b + 0.17, v, 0.047, 0.088, 0.06);
            } else {
              put(pot, terra, a, b, v, 0.31, 0.34, 0.31);
              for (const t of [-1, 1])
                put(
                  sphere,
                  t > 0 ? 0x95ba45 : 0x46853b,
                  a + t * 0.066,
                  b + 0.26,
                  v,
                  0.15,
                  0.34,
                  0.17,
                  0,
                  0,
                  -t * 0.68,
                );
            }
          }
        }
        for (let i = -2; i <= 2; i++) {
          const a = x + s * (2.88 + i * 0.071);
          box(0xbd772b, a, 0.85, f + 1.34, 0.037, 1.26, 0.044, 0, 0, -i * 0.061);
          ball(gold, a + i * 0.04, 1.54 - 0.066 * Math.abs(i), f + 1.34, 0.12, 0.38, 0.14);
        }
        cyl(terra, x + s * 2.88, 0.35, f + 1.34, 0.48, 0.7);
      }
    }
    if (wood) {
      put(gable, timber, x, h - 0.03, f + 0.68, 2.04, 1.68, 1);
      for (const side of [-1, 1]) {
        box(walnut, x + side * 1.01, h + 0.83, f + 0.8, 2.98, 0.19, 0.26, 0, 0, -side * 0.7);
        box(oak, x + side * 2.48, 1.25, f + 0.87, 0.21, 2.5, 0.21);
        for (let j = 0; j < 3; j++)
          for (let m = 0; m < 3 - j; m++) {
            const u = x + side * (1.4 + 0.39 * m + 0.195 * j);
            put(drum, walnut, u, 0.26 + 0.35 * j, f + 0.86, 0.4, 1.33, 0.4, PI / 2);
            put(drum, honeyWood, u, 0.26 + 0.35 * j, f + 1.54, 0.326, 0.025, 0.326, PI / 2);
            put(drum, oak, u, 0.26 + 0.35 * j, f + 1.557, 0.17, 0.02, 0.17, PI / 2);
          }
      }
      box(boards, x, h - 0.11, f + 0.75, w + 0.37, 0.14, 1.31, 0.2);
      box(walnut, x, h + 0.83, f + 0.71, 0.13, 1.71, 0.12);
    }
    if (tea) {
      box(slate, x, h + 0.03, f + 0.77, w + 1.3, 0.16, 1.54, 0.22);
      box(gold, x, h - 0.132, f + 1.52, w + 1.26, 0.055, 0.082);
      for (const i of [-1, 1]) {
        for (const j of [1.14, 2.68]) {
          box(walnut, x + i * j, 1.17, f + 1.09, 0.1, 2.32, 0.1);
          const u = x + i * j;
          ball(0xcd3634, u, 1.8, f + 1.42, 0.51, 0.76, 0.52);
          for (const y of [1.46, 2.14]) cyl(gold, u, y, f + 1.42, 0.33, 0.073);
          glow(u, 1.8, f + 1.63, 1.18);
        }
        for (let j = 0; j < 3; j++)
          box(j === 1 ? 0xbd6072 : 0x864066, x + i * (0.23 + j * 0.42), 1.91, f + 0.62, 0.401, 0.75, 0.036);
        box(slate, x + i * (w / 2 + 0.65), h + 0.18, f + 0.77, 0.69, 0.16, 1.53, 0.22, 0, i * 0.4);
      }
      box(slate, x, h + 1.99, z, w + 0.96, 0.166, 0.29);
      for (const side of [-1, 1])
        box(slate, x + side * (w * 0.5 + 0.56), h + 2.09, z, 0.61, 0.17, 0.28, 0, 0, side * 0.46);
    }
    if (flower) {
      for (const side of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          const a = x + side * (1.2 + 0.37 * j);
          put(pot, terra, a, 0.34, f + 0.91, 0.55, 0.63, 0.55);
          card([daisy, lupine, shrub][j % 3], a, f + 0.91, 0.92, 1.09, 0.56);
        }
        for (let j = 0; j < 15; j++) {
          const u = x + side * (0.22 + j * 0.194),
            y = h + 0.11 + 0.18 * cos(j * 0.56);
          ball(0x427745, u, y, f + 0.73, 0.48, 0.42, 0.48);
          if (j % 2 === 0) ball(j % 4 ? 0xf59198 : cream, u, y + 0.05, f + 0.9, 0.27, 0.29, 0.29);
        }
      }
    }
    if (!hall)
      for (const side of [-1, 1]) block(x + side * 2.04, f + 0.61, 2, smithy ? 1.98 : wood ? 1.64 : 1.16);
    entrances.push({
      x,
      z: f + 0.76,
      width: 0.72,
      edge: f + 0.89,
      sign: -1,
      to: style,
      label: {
        seedshop: '种子店',
        bakery: '面包房',
        woodshop: '木工坊',
        hall: '公所',
        smithy: '铁匠铺',
        florist: '花舍',
        teahouse: '茶屋',
      }[style],
      box: [x, f + 0.44, 1.54, 0.76, 2.21],
      arrival: [0, 2.86, 2],
      returnAt: [x, f + 1.58, 0],
      preload: 4.82,
    });
    target([x, f + 0.83, 1.61, 0.2, h + 0.7, h - 0.42], '查看', shopNames[style]);
  }
  for (const [x, f, w, id] of [
    [-32, -4.77, 6.15, 'seedshop'],
    [-22, -4.52, 5.92, 'bakery'],
    [-11, -5, 6.28, 'woodshop'],
    [0, -4.67, 6.17, 'hall'],
    [11, -4.49, 6.06, 'florist'],
    [22, -5.02, 6.24, 'teahouse'],
    [32, -4.82, 6.62, 'smithy'],
  ]) {
    house(x, f, w, id);
    await pause();
  }
  // The town clock faces the fountain. The hands follow the same three times as the HUD.
  const clockZ = -4.4;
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
  const center = 2.4;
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
  put(plane, waterTile, -38.594, 0.016, 0, 4.061, 32, 1, -PI / 2);
  const pebble = own(new T.DodecahedronGeometry(0.5));
  for (const x of [-36.56, -40.59])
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
  for (let i = 0; i < 19; i++) box(boards, -36.36 - i * 0.292, 0.093, 0, 1.8, 0.155, 0.282, 0, PI / 2);
  for (let s of [-1, 1]) {
    for (let x of [-40.76, -36.58]) lamp(x, s * 0.885, 1.035);
    for (let y of [0.43, 0.79]) box(oak, -38.76, y, 0.875 * s, 4.32, 0.087, 0.09);
    for (let j = 0; j < 4; j++) box(oak, -37.42 - j * 0.839, 0.47, s * 0.875, 0.097, 0.81, 0.097);
  }
  prop(7, -35.59, -2.36, 1.09);
  prop(6, 25.58, -2.32, 1.19);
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
    lamp(s * 3.72, -2.74);
    lamp(s * 13.69, -2.41);
    lamp(s * 24.59, -2.31);
    bench(s * 4.39, 4.68);
    bench(s * 19.83, 4.71);
    planter(s * 3.46, -3.37, 0.77, lupine);
    for (let j = 0; j < (s < 0 ? 29 : 28); j++) {
      const u = s * (0.68 + j * 1.31);
      box(oak, u, 0.44, 8.23, 0.14, 0.88, 0.14);
      box(lightStone, u, 0.91, 8.23, 0.19, 0.1, 0.19);
      for (const y of [0.32, 0.68]) box(boards, u - s * 0.655, y, 8.23, 1.31, 0.097, 0.082);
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
    for (const dz of [0, 0.15]) box(gold, s * 0.941, 3.133 + dz, clockZ + 0.08, 0.185, 0.044, 0.11);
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
  }
  cart(-7.8, 4.34, false);
  cart(7.8, 4.34, true);
  // Dense tree line, foreground blossoms and small drifts of ground flowers.
  function tree(x, z, h, pink = false) {
    card(pink ? blossom : canopy, x, z, h * choose([-1.09, 1.09]), h, 0, range(-0.11, 0.11));
  }
  // Low fruiting branches frame the spaces between buildings.
  function orchard(x, z, orange) {
    tree(x, z, 3.86);
    block(x, z, 0.73, 0.62);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        r = 1.21 * Math.sqrt((i + 1) / 15);
      const u = x + cos(a) * r,
        y = 2.43 + 0.81 * r * sin(a);
      ball(orange ? 0xff912d : 0xd73629, u, y, z + 0.18, 0.247, 0.261, 0.244);
      ball(orange ? 0xffd368 : 0xff9880, u - 0.048, y + 0.065, z + 0.263, 0.084, 0.08, 0.078);
      put(sphere, 0x99b832, u + 0.05, y + 0.15, z + 0.169, 0.2, 0.082, 0.103, 0, 0, 0.57);
    }
    target(
      [x, z, 1.48, 0.87, 3],
      '看果树',
      orange ? '剥开的橘皮闻起来有一点薄荷香。' : '枝头的红苹果把树枝压弯了。',
    );
    for (const i of [-1, 1]) card(daisy, x + i * 0.69, z + 0.12, 0.99, 0.58);
  }
  for (let i = 0; i < 79; i++) tree(range(-45, 45), range(-14, -9.13), range(5.2, 8), i % 4 === 1);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 18; j++)
      tree(s * (s < 0 ? range(41.5, 45) : range(37.8, 42.1)), range(-9, 12), range(4.24, 7.22), j % 6 === 4);
    for (let j = 0; j < 9; j++)
      tree(s * (1.62 + j * 3.39), range(11.46, 13.36), range(3.4, 5.41), j % 3 === 2);
    for (const x of [5.53, 16.5]) {
      orchard(s * x, -4.47, x * s > 0);
      tree(s * (x + 1.09), -7.02, 5.53, true);
    }
    orchard(s * 24.33, 6.63, s < 0);
    for (const x of [5.42, 16.55, 24.26]) {
      for (let j = 0; j < 15; j++)
        card(j % 2 ? daisy : moss, s * x + range(-1.31, 1.31), range(-3.97, -3.21), 0.67, 0.46);
    }
  }
  orchard(27.02, -4.63, false);
  lamp(35.48, -2.12);
  bench(29.54, 4.82);
  orchard(34.13, 5.71, true);
  for (let i = 0; i < 4; i++) tree(30 + i * 3.47, 12.35, 4.76, i === 1);
  orchard(-27, -4.61, true);
  tree(-28, -7.96, 5.25, true);
  lamp(-34.84, -2.12);
  bench(-29.45, 4.82);
  orchard(-34.13, 5.71, false);
  for (let i = 0; i < 4; i++) tree(-30 - i * 3.47, 12.35, 4.76, i === 2);
  for (let j = 0; j < 525; j++) {
    if (!(j % 90)) await pause();
    const x = range(-36.32, 37),
      z = range(8.21, 10.96);
    card(choose([shrub, lupine, moss, daisy]), x, z, range(0.76, 1.82), range(0.43, 1.08));
  }
  // A patinated rabbit offering a golden peach at the west end.
  const bronze = 0x46917b;
  {
    const x = -16.5,
      z = 4.06;
    shade(x, z, 4.72, 3.54);
    block(x, z, 2.14, 1.93);
    cyl(stone, x, 0.14, z, 2.31, 0.28);
    cyl(lightStone, x, 0.38, z, 1.91, 0.25);
    cyl(slate, x, 0.69, z, 1.5, 0.43);
    cyl(gold, x, 0.9, z, 1.66, 0.088);
    ball(bronze, x, 1.53, z, 1.26, 1.49, 1.17);
    ball(bronze, x, 2.41, z, 1.42, 1.26, 1.21);
    for (const side of [-1, 1]) {
      put(sphere, bronze, x + side * 0.35, 3.19, z, 0.47, 1.38, 0.37, 0, 0, -side * 0.24);
      put(sphere, 0x84b697, x + side * 0.35, 3.21, z + 0.091, 0.24, 1.07, 0.25, 0, 0, -side * 0.24);
      ball(iron, x + side * 0.27, 2.51, z + 0.56, 0.124, 0.183, 0.12);
      ball(bronze, x + side * 0.44, 1.16, z + 0.39, 0.565, 0.47, 0.69);
      ball(bronze, x + side * 0.43, 1.69, z + 0.57, 0.38, 0.43, 0.37);
      ball(gold, x + side * 0.146, 1.75, z + 0.74, 0.49, 0.57, 0.49);
    }
    ball(walnut, x, 2.36, z + 0.601, 0.143, 0.113, 0.101);
    put(sphere, 0x669e44, x + 0.12, 2.06, z + 0.71, 0.37, 0.097, 0.17, 0, 0, 0.52);
    target([x, z, 1.93, 1.9, 3.9], '看雕像', '守桥的铜兔捧着金桃，鼻尖被来往的孩子摸得发亮。');
  }
  // A small koi basin and lilies at the east end.
  {
    const x = 16.5,
      z = 3.51;
    block(x, z, 2.61, 2.61);
    shade(x, z, 4.41, 3.98);
    cyl(stone, x, 0.19, z, 2.9, 0.38);
    cyl(lightStone, x, 0.425, z, 2.81, 0.17);
    cyl(poolTile, x, 0.511, z, 2.55, 0.013);
    for (const s of [-1, 1]) {
      const u = x + s * 0.53;
      cyl(0x578447, u, 0.531, z - 0.53 * s, 0.59, 0.021);
      for (let j = 0; j < 6; j++)
        ball(
          0xff9aac,
          u + 0.087 * sin(j * 1.047),
          0.587,
          z - 0.53 * s + 0.087 * cos(j * 1.047),
          0.12,
          0.141,
          0.12,
        );
    }
    put(sphere, bronze, x, 1.09, z, 1.17, 0.61, 0.56, 0, 0, 0.91);
    put(sphere, gold, x - 0.46, 0.91, z, 0.21, 0.64, 0.23, 0, 0, 0.57);
    ball(gold, x + 0.235, 1.371, z + 0.235, 0.117, 0.124, 0.11);
    ball(bronze, x + 0.35, 1.54, z, 0.37, 0.16, 0.24);
    for (let i = 0; i < 12; i++) {
      const a = i / 11;
      ball(0x9de8ee, x + 0.36 + 0.68 * a, 1.59 + 0.89 * a - 1.93 * a * a, z, 0.074, 0.102, 0.073);
    }
    target([x, z, 2.64, 2.64, 1.86], '听水声', '小石鱼吐出一串水珠，落在睡莲旁。');
  }
  await pause();
  // Instanced townspeople with breathing, blinking and a greeting gesture.
  // Keep jobs independent of the cast so existing land and livestock saves still work.
  const people = [];
  function resident(name, x, z, hair, lines, service) {
    let line = 0;
    const person = {
      name,
      x,
      z,
      hair,
      service,
      height: 1.64,
      stepAside: 0,
      offset: 0,
      wave: -10,
      chat() {
        // Peek out from behind the farmer. Keep the original service radius.
        const dx = player.x - x;
        person.stepAside = player.z > z && abs(dx) < 0.66 ? (dx > 0 ? -1 : 1) * (0.64 - abs(dx) * 0.87) : 0;
        person.wave = performance.now() * 0.001;
        speak(person, name, lines[line++ % lines.length]);
      },
    };
    people.push(person);
    shade(x, z, 1.25, 0.81);
    block(x, z, 0.36, 0.29);
    objects.push({
      person,
      box: [x, z, 0.78, 0.56, person.height],
      label: service ? name + (service === 'land' ? ' · 开垦' : ' · 买动物') : '交谈',
      use: person.chat,
    });
  }
  resident('伊丽莎白', -7.11, -1.855, null, [
    [
      '（举牌）桂先生去进货了。',
      '桂さんは仕入れ中です。',
      '那现在店里卖种子的是谁？',
      'じゃ、今店で種を売ってるのは誰だ？',
    ],
    [
      '（翻面）进的是午饭。',
      '仕入れるのは昼ご飯です。',
      '一块牌子还留了个悬念啊。',
      '裏にオチを用意してたのかよ。',
    ],
    [
      '（举牌）招人。会写字，手臂有力。',
      '求人。字が書けて、腕力のある方。',
      '你连举牌都想外包吗？',
      '看板持ちまで外注する気か？',
    ],
  ]);
  resident(
    '冲田总悟',
    7.283,
    -1.815,
    0xbc6e36,
    [
      [
        '这只小猪一听见土方先生的脚步声就装睡。',
        'この子豚、土方さんの足音で寝たふりするんでさァ。',
        '跟谁学的，我大概知道了。',
        '誰に教わったか、だいたい分かった。',
      ],
      [
        '旦那，买只鸡吧。每天五点准时叫副长起床。',
        '旦那、朝五時に副長をたたき起こす鶏、どうです？',
        '你想让我把鸡养在他枕头边？',
        '枕元で飼えってのか？',
      ],
    ],
    'livestock',
  );
  resident(
    '土方十四郎',
    -4.217,
    2.735,
    0x212238,
    [
      [
        '这块地日照好。种上卷心菜，配一圈蛋黄酱。',
        'ここは日当たりがいい。キャベツを植えて、周りにマヨをだな。',
        '你画的到底是地契还是菜单？',
        'お前が描いてんの、地図か献立か？',
      ],
      [
        '总悟说要给我留块清静的地。',
        '総悟が静かな土地を取っといてくれたんだが。',
        '鸡舍正中间那块？',
        '鶏小屋のど真ん中のあれか？',
      ],
    ],
    'land',
  );
  resident('近藤勋', -18.58, -1.74, 0x47271e, [
    [
      '阿妙说我像家人一样，让我从后门进。',
      'お妙さんが家族みたいに裏口から入ってくれって！',
      '那扇门上写着面粉搬入口。',
      'あそこ、小麦粉の搬入口って書いてあったぞ。',
    ],
    [
      '我在给面包房排队。第一名！',
      'パン屋の行列、俺が一番乗りだ！',
      '你都排到明天那一队了。',
      'もう明日の列に並んでんだろ。',
    ],
  ]);
  resident('长谷川泰三', 18.52, 1.71, 0x493438, [
    [
      '阿银，我终于找到了适合我的工作。给长椅压阵。',
      '銀さん、やっと天職を見つけたよ。ベンチの重しだ。',
      '有工资吗，MADAO？',
      '給料出んのか、マダオ？',
    ],
    [
      '昨天捡到一张招聘单，今天就来应聘了。',
      '昨日求人の紙を拾ってさ、今日面接に来たんだ。',
      '长谷川，那是我贴的寻猫启事。',
      '長谷川さん、それ俺の迷い猫の張り紙。',
    ],
    [
      '你那边还缺人吗？有副墨镜，能当稻草人。',
      '農場、人手足りてる？　グラサン付きのかかし、どう？',
      '先把你肩上的麻雀赶走吧。',
      'まず肩のスズメを追っ払おうか。',
    ],
  ]);
  const locals = own(new T.InstancedMesh(sphere, base, people.length * 52));
  locals.frustumCulled = false;
  world.add(locals);
  const pigment = new T.Color();
  function animateResidents(t) {
    let n = 0;
    for (let i = 0; i < people.length; i++) {
      const { x, z, hair, name, wave } = people[i],
        a = t * 2.5 + i * 1.96,
        y = 1.04 + 0.016 * sin(a),
        v = performance.now() * 0.001 - wave;
      const hi = v >= 0 && v < 1.68 ? Math.min(1, v * 4, (1.68 - v) * 4) : 0;
      const slide = T.MathUtils.smoothstep(Math.min(v, 3.4 - v), 0, 0.27);
      const offset = (people[i].offset = people[i].stepAside * slide);
      const bounce = abs(people[i].stepAside) * 0.088 * sin(slide * PI);
      function part(c, dx, h, dz, w, hgt, d, rot = 0) {
        pivot.position.set(x + offset + dx, h + bounce, z + dz);
        pivot.rotation.set(0, 0, rot);
        pivot.scale.set(w, hgt, d);
        pivot.updateMatrix();
        locals.setMatrixAt(n, pivot.matrix);
        if (!colorsReady) locals.setColorAt(n, pigment.set(c));
        n++;
      }
      const ink = 0x221c2c,
        ivory = 0xfff5df,
        skin = 0xffb885;
      if (name === '伊丽莎白') {
        part(ivory, 0, y - 0.233, 0, 0.886, 1.386, 0.783);
        part(ivory, 0, y - 0.64, 0, 0.933, 0.485, 0.814);
        for (const s of [-1, 1]) {
          part(0xfe9933, s * 0.19, 0.108, 0.089, 0.354, 0.182, 0.445);
          part(ivory, s * 0.413, y - 0.416 + hi * 0.16, 0.019, 0.17, 0.47, 0.19, s * (0.26 + 0.54 * hi));
          part(ink, s * 0.167, y + 0.12, 0.311, 0.168, 0.177, 0.093);
          part(0xffffff, s * 0.167, y + 0.12, 0.34, 0.135, 0.14, 0.082);
          part(ink, s * 0.169, y + 0.12, 0.381, 0.043, 0.047, 0.024);
          for (let j = -1; j <= 1; j++)
            part(ink, s * 0.167 + j * 0.047, y + 0.21, 0.314, 0.016, 0.068, 0.025, -j * 0.5);
        }
        for (const s of [-1, 1])
          part(s === 1 ? 0xffca12 : 0xf09712, 0, y - 0.025 + s * 0.045, 0.404, 0.365, 0.105, 0.174);
        // A double-sided wooden placard with a little sprout.
        const h = y - 0.365 + 0.54 * hi;
        part(walnut, 0.51, h - 0.208, 0.183, 0.048, 0.52, 0.047);
        part(oak, 0.51, h, 0.213, 0.462, 0.318, 0.054);
        part(cream, 0.51, h, 0.24, 0.419, 0.276, 0.034);
        for (const s of [-1, 1]) part(0x478345, 0.51 + s * 0.045, h, 0.267, 0.067, 0.13, 0.024, -s * 0.89);
        continue;
      }
      const madao = name === '长谷川泰三',
        kondo = name === '近藤勋',
        okita = name === '冲田总悟';
      const uniform = madao ? 0xe6cb96 : 0x1e2135;
      part(uniform, 0, y - 0.493, 0, kondo ? 0.62 : 0.532, 0.735, 0.447);
      part(madao ? 0xc45839 : ivory, 0, y - 0.431, 0.18, 0.224, 0.413, 0.105);
      part(hair, 0, y + 0.097, -0.053, 0.765, 0.782, 0.749);
      part(skin, 0, y, 0.079, 0.715, 0.643, 0.622);
      for (const s of [-1, 1]) {
        part(ink, 0.126 * s, 0.153, 0.047, 0.22, 0.302, 0.3);
        part(madao ? 0xa88058 : gold, s * 0.123, y - 0.475, 0.196, 0.034, 0.487, 0.041, -s * 0.19);
        part(hair, s * 0.311, y + 0.109, 0.13, 0.152, 0.326, 0.228, s * 0.17);
        if (!madao) {
          part(
            ink,
            0.126 * s,
            y + 0.029,
            0.375,
            0.074,
            0.124 * (1 - 0.96 * Math.pow(Math.max(0, cos(a * 0.8)), 68)),
            0.044,
          );
          part(ivory, s * 0.121, y + 0.06, 0.398, 0.023, 0.028, 0.017);
          part(
            hair,
            s * 0.14,
            y + 0.139,
            0.36,
            0.156,
            kondo ? 0.051 : 0.028,
            0.038,
            s * (okita ? 0.02 : 0.245),
          );
        } else {
          part(0x191727, s * 0.143, y + 0.038, 0.37, 0.317, 0.173, 0.083);
          part(0x797389, s * 0.19, y + 0.057, 0.408, 0.079, 0.019, 0.014, 0.41);
        }
        const f = s === 1 ? hi : 0;
        part(
          uniform,
          s * (0.265 + 0.046 * f),
          y - 0.425 + 0.117 * f,
          0,
          0.186,
          0.38,
          0.201,
          s * (0.264 + 0.854 * f),
        );
        part(
          skin,
          s * (0.311 + 0.15 * f + 0.054 * f * sin(v * 18)),
          y - 0.571 + 0.361 * f,
          0.118,
          0.157,
          0.174,
          0.16,
        );
        if (kondo || madao)
          for (let j = 0; j < 4; j++)
            part(hair, s * (0.02 + 0.048 * j), y - 0.23 + j * 0.016, 0.292, 0.017, 0.055, 0.025, s * 0.23);
      }
      part(0x833631, 0, y - 0.099, 0.377, 0.088, 0.027 + hi * 0.044, 0.021);
      if (madao || kondo) {
        for (let j = -3; j <= 3; j++)
          part(hair, 0.096 * j, y + 0.373 - 0.013 * j * j, 0.092, 0.173, 0.296, 0.339, -j * 0.25 - 0.2);
        if (kondo) part(hair, 0, y - 0.24, 0.284, 0.193, 0.122, 0.071);
        else part(ink, 0, y + 0.057, 0.383, 0.151, 0.036, 0.033);
      } else {
        for (let j = -3; j <= 3; j++)
          part(
            hair,
            0.087 * j,
            y + 0.293 - 0.009 * j * j,
            0.277,
            0.168,
            0.317,
            0.195,
            okita ? -0.26 : j * 0.24,
          );
        if (okita) {
          part(0xb32729, 0, y + 0.373, 0.322, 0.629, 0.191, 0.112);
          for (const s of [-1, 1]) {
            part(ivory, s * 0.143, y + 0.373, 0.376, 0.166, 0.105, 0.044, -s * 0.24);
            part(ink, s * 0.13, y + 0.372, 0.399, 0.047, 0.071, 0.031);
          }
        } else {
          part(hair, 0.029, y + 0.21, 0.365, 0.092, 0.302, 0.085, -0.21);
          part(0xffeb9a, -0.293, y - 0.567, 0.237, 0.163, 0.305, 0.122, -0.13);
          part(red, -0.274, y - 0.387, 0.236, 0.085, 0.092, 0.078);
        }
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
  world.add(sun, sky, sun.target);
  world.fog = outside.fog.clone();
  world.background = new T.Color(0x364d34);
  const lamps = [
    [-32, -3.39],
    [-22, -3.21],
    [-11, -3.48],
    [11, -3.21],
  ].map(([x, z]) => {
    const l = new T.PointLight(0xff9e4d, 1, 5.5, 1.67);
    l.position.set(x, 1.884, z);
    world.add(l);
    return l;
  });
  let season = 0;
  function lighting(light) {
    season = light.season;
    petals.material.color.setHex(light.petalColor);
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
    const cx = x * (aspect < 1 ? 0.98 : 0.93),
      cz = z * 0.73 - 2.47;
    // Reuse the farm's four-light shader. The two outer shops are never
    // in view together, so they can share the same warm pool of light.
    lamps[0].position.set(cx < -5 ? -32 : 22, 1.884, cx < -5 ? -3.39 : -3.48);
    lamps[1].position.set(cx < 5 ? -22 : 32, 1.884, cx < 5 ? -3.21 : -3.36);
    sun.target.position.x = cx;
    sun.position.x = cx + outside.dayLight.position.x;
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
        cx + ((i * 5.39) % 31) - 15.5 + sin(t * 0.51 + i),
        8 - ((i * 3.132 + t * 0.542) % 8),
        ((i * 7.37) % 18) - 9 + 0.72 * cos(i + t * 0.65),
      );
      const size = season === 1 ? 0.036 : season === 2 ? 0.115 : 0.071;
      pivot.scale.set(size, season === 3 ? size : size * 0.64, 1);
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
    petSpace(x, z) {
      // Keep the space directly in front of a resident clear for conversation.
      for (const a of people) if (abs(x - a.x) < 1.05 && abs(z - a.z) < 0.74) return false;
      return true;
    },
    fov: (aspect) => Math.max(27.72, Math.min(35, 42 / aspect)),
    doors: [
      {
        x: -36.24,
        z: 0,
        axis: 'x',
        sign: -1,
        width: 0.817,
        edge: -36.418,
        label: '回牧场',
        box: [-36.817, 0, 2.49, 2.48, 1.14],
        to: 'farm',
        arrival: [8.974, 0, 3],
      },
      ...entrances,
    ],
    floor: (x, z) => {
      if (x < -36.26) return 0.18;
      const door = entrances.find((d) => abs(x - d.x) < 0.86 && z < d.z + 0.32);
      return door ? (z < door.z - 0.12 ? 0.25 : 0.14) : 0;
    },
    walk(x, z) {
      if (x < -36.7 || x > 35.94 || z > 7.79 || z < -4.46) return false;
      if (x < -36.14 && abs(z) > 0.648) return false;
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
