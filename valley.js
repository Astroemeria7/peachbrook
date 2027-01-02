// The northern paddocks extend the farm. The pond is a separate destination.
export async function createInterior({
  id,
  T,
  paint,
  tex,
  pause,
  aura,
  art,
  camera,
  foliage,
  outside,
  pasture,
  fishTypes,
  entrance,
}) {
  const pond = id === 'pond';
  const world = new T.Scene(),
    owned = new Set(),
    textures = [],
    objects = [],
    barriers = [],
    halos = [];
  const { blossom, canopy, boards, tiles, glass, props, footprint } = outside;
  const [shrub, lupine, daisy, moss] = foliage;
  const { sin, cos, PI, abs } = Math,
    tau = 2 * PI;
  let seed = pond ? 12461 : 73251;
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
    iron = 0x34404a,
    slate = 0x385868;
  function surface(canvas, unlit = false, opts = {}) {
    const map = own(tex(canvas, true));
    textures.push(map);
    return own(new (unlit ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map, ...opts }));
  }
  // Group architecture, the paddocks and small details into shared instanced meshes.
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
  function flush(parent = world) {
    for (const [mat, group] of batches)
      for (const [geometry, pieces] of group) {
        const mesh = own(new T.InstancedMesh(geometry, mat, pieces.length));
        pieces.forEach(([matrix, m], i) => {
          mesh.setMatrixAt(i, matrix);
          if (mat === base) mesh.setColorAt(i, new T.Color(m));
        });
        mesh.castShadow = !mat.isMeshBasicMaterial;
        mesh.receiveShadow = true;
        parent.add(mesh);
      }
    batches.clear();
  }
  const rock = own(new T.DodecahedronGeometry(0.5, 0)),
    gates = [],
    animations = [];
  const group = (parent, x = 0, y = 0, z = 0) => {
    const p = new T.Group();
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  };
  const grass = paint(960, 672, () => {}),
    ctx = grass.getContext('2d');
  const image = ctx.createImageData(960, 672),
    pixels = image.data;
  const noise = Float32Array.from({ length: 16384 }, () => random() - 0.5);
  function n(x, y) {
    const a = Math.floor(x),
      b = Math.floor(y),
      k = a + 128 * b;
    x -= a;
    y -= b;
    return (
      ((1 - x) * noise[k & 16383] + x * noise[(k + 1) & 16383]) * (1 - y) +
      ((1 - x) * noise[(k + 128) & 16383] + x * noise[(k + 129) & 16383]) * y
    );
  }
  // The same ellipse determines water, grassy bank, reed beds and walking limits.
  const pitch = 9,
    half = pitch / 2,
    boundary = half * 3,
    front = 1.76,
    gateWidth = 1.36;
  const rx = 5.72,
    rz = 3.78,
    centre = -0.48;
  const radius = (x, z) => Math.sqrt((x / rx) ** 2 + ((z - centre) / rz) ** 2);
  for (let j = 0, k = 0; j < 672; j++) {
    if (!(j % 32)) await pause();
    const z = j / 24 - 14;
    for (let i = 0; i < 960; i++, k += 4) {
      const x = i / 24 - 20,
        a = n(i / 49, j / 49),
        b = n(i / 10, j / 10),
        c = n(i / 3, j / 3),
        grain = random() - 0.5;
      const light = 1 + 0.22 * a + 0.19 * b + 0.16 * c + 0.133 * grain;
      let r = 92 + 13 * a,
        g = 137 + 12 * a,
        d = 63;
      const dist = pond ? radius(x, z) : 0;
      const lane = pond
        ? Math.min(
            abs(dist - 1.33) * 4.5,
            abs(x + 6.97) + Math.max(0, z + 1),
            abs(x) + Math.max(0, 3 - z, z - 4.45),
          )
        : Math.min(
            abs(z - 3.53 + 0.13 * Math.sin(x)),
            abs(x) + Math.max(0, -z - 5),
            abs(abs(x) - pitch) + Math.max(0, z - 3.55, -z - 5),
          );
      const edge = lane + (a + b) * 0.32 + 0.14 * c;
      if (edge < (pond ? 0.53 : 0.7)) {
        const trampled = Math.max(0, 1 - edge * 1.16);
        r = 155 + 28 * trampled;
        g = 128 + 21 * trampled;
        d = 83 + 17 * trampled;
      }
      if (pond && dist < 1.055 + 0.07 * b) {
        r = 116;
        g = 120;
        d = 76;
      }
      if (!pond && x > half && Math.hypot((x - pitch - 0.3) / 2.59, (z + 1.27) / 1.97) < 1 + b * 0.27) {
        r = 128;
        g = 88;
        d = 60;
      }
      pixels[k] = r * light;
      pixels[k + 1] = g * light;
      pixels[k + 2] = d * light;
      pixels[k + 3] = 255;
    }
  }
  seed = pond ? 278 : 1250;
  ctx.putImageData(image, 0, 0);
  if (!pond) {
    // Blend the last 1.5 units of the dirt lane into the existing cobbles.
    // Bake once in world coordinates instead of overlapping translucent planes.
    const strip = paint(768, 36, (c) => {
      const start = (16 + pasture.north.z + 6.5) * 64;
      c.drawImage(outside.grassCanvas, 0, start, 2048, 96, 0, 0, 768, 36);
      const fade = c.createLinearGradient(0, 0, 0, 36);
      fade.addColorStop(0, 'transparent');
      fade.addColorStop(0.94, '#fff');
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = fade;
      c.fillRect(0, 0, 768, 36);
    });
    ctx.drawImage(strip, 480 - (16 + pasture.north.x) * 24, 492);
  }
  function shade(x, z, w, d, opacity = 0.8) {
    ctx.globalAlpha = opacity;
    ctx.drawImage(footprint, 480 + 24 * (x - w / 2), 336 + 24 * (z - d / 2), 24 * w, 24 * d);
    ctx.globalAlpha = 1;
  }
  function card(m, x, z, w, h, y = 0, turn = 0) {
    const tilt = h > 2 ? 0.107 : 0.31;
    put(plane, m, x, y + h * 0.5 * cos(tilt), z - h * 0.5 * sin(tilt), w, h, 1, -tilt, turn);
    if (y < 0.2) shade(x, z, abs(w) * 1.27, abs(w) * 0.7, h > 1 ? 0.89 : 0.39);
  }
  function tree(x, z, h, pink = false) {
    card(pink ? blossom : canopy, x, z, h * choose([-1.12, 1.12]), h, 0, range(-0.13, 0.13));
  }
  function patch(x, z, h) {
    const m = choose([shrub, daisy, lupine, moss, daisy]);
    card(m, x, z, h * choose([-1, 1]), h * range(0.41, 0.6), 0, range(-0.3, 0.3));
  }
  function lantern(x, z, h = 1.14) {
    box(oak, x, h / 2, z, 0.13, h, 0.13);
    box(walnut, x, h, z, 0.37, 0.095, 0.34);
    box(glass, x, h + 0.198, z, 0.21, 0.34, 0.204);
    for (const s of [-1, 1]) box(dark, x + s * 0.122, h + 0.18, z + 0.106, 0.035, 0.39, 0.034);
    box(iron, x, h + 0.39, z, 0.36, 0.095, 0.36);
    put(roof, slate, x, h + 0.54, z, 0.42, 0.25, 0.42);
    glow(x, h + 0.18, z + 0.13, 1.64);
    shade(x, z, 0.8, 0.55);
    block(x, z, 0.11, 0.11);
  }
  function fence(x, z, u, v) {
    const count = Math.ceil(Math.hypot(u - x, v - z) / 1.34),
      dx = (u - x) / count,
      dz = (v - z) / count;
    block((x + u) / 2, (z + v) / 2, abs(u - x) + 0.095, abs(v - z) + 0.095);
    for (let j = 0; j <= count; j++) {
      const a = x + dx * j,
        b = z + dz * j;
      box(oak, a, 0.41, b, 0.129, 0.82, 0.129);
      box(0xe8b472, a, 0.833, b, 0.176, 0.068, 0.176);
      shade(a, b, 0.79, 0.49);
      if (j)
        for (const y of [0.29, 0.625])
          box(boards, a - dx / 2, y, b - dz / 2, abs(dx) + 0.071, 0.113, abs(dz) + 0.072);
    }
  }
  for (let i = 0; i < 61; i++)
    tree(range(-19, 19), pond ? range(-12, -7.76) : range(-13.5, -10.5), range(4.7, 7.7), i % 4 === 2);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 22; j++)
      tree((pond ? range(12.22, 16.44) : range(15.5, 19.3)) * s, range(-8, 11), range(4.3, 6.75), !(j % 6));
    if (pond)
      for (let j = 0; j < 5; j++)
        tree(s * (2.68 + j * 2.95), range(9.6, 11.6), range(3.66, 5.53), j % 3 === 0);
  }
  for (let i = 0; i < 1150; i++) {
    if (i % 225 === 0) await pause();
    const x = pond ? range(-14, 14) : range(-17, 17),
      z = range(-9, 9);
    if (pond ? abs(x + 6.97) < 1.25 && z < -4 : abs(x) < 1.12 && z > 4) continue;
    if (abs(x) > (pond ? 9.97 : boundary + 0.23) || z > 6.16 || z < (pond ? -5.93 : -8.36))
      patch(x, z, range(0.68, 2.15));
    else if (!pond && ((z < 1.72 && abs(abs(x) - half) < 0.42) || abs(x) > boundary - 0.48 || z < -6.2))
      patch(x, z, range(0.46, 1.07));
    else if (pond && radius(x, z) > 1.52 && abs(x + 6.9) > 1.03) patch(x, z, range(0.45, 1.33));
  }
  const straw = 0xe8ad43;
  function bale(x, z, y = 0) {
    box(straw, x, y + 0.292, z, 0.94, 0.554, 0.739);
    for (let i = 0; i < 26; i++)
      box(
        choose([0xd29134, 0xffcd62]),
        x + range(-0.39, 0.39),
        y + range(0.06, 0.54),
        z + 0.372,
        range(0.073, 0.19),
        0.028,
        0.015,
        0,
        0,
        range(-0.14, 0.14),
      );
    for (const d of [-0.24, 0.24]) box(walnut, x + d, y + 0.3, z, 0.055, 0.57, 0.76);
    if (!y) {
      shade(x, z, 1.6, 1.1);
      block(x, z, 0.91, 0.7);
    }
  }
  const doors = [],
    livestock = [[], [], []],
    panels = [[], [], []];
  function shed(x, z, w, h, tone, trim, pen) {
    const f = z + 1.64;
    shade(x, z, w * 1.65, 5.63);
    block(x, z, w, 3.26);
    box(walnut, x, 0.145, z, w + 0.16, 0.29, 3.38);
    box(tone, x, h * 0.52, z, w, h, 3.26);
    for (let i = 0; i < w * 5 - 1; i++)
      box(walnut, x - w / 2 + 0.19 + i * 0.2, h * 0.52, f, 0.022, h - 0.18, 0.03);
    for (let s of [-1, 1]) {
      box(trim, x + s * (w / 2 - 0.055), h * 0.5, f + 0.02, 0.157, h + 0.07, 0.152);
      box(tiles, x, h + 0.57, z + s * 1.02, w + 0.57, 0.136, 2.37, 0.52 * s);
      box(walnut, x, h - 0.021, z + s * 2.04, w + 0.68, 0.17, 0.139);
      for (const side of [-1, 1])
        box(oak, x + side * (w / 2 + 0.25), h + 0.575, z + s * 1.02, 0.14, 0.182, 2.43, s * 0.52);
    }
    box(walnut, x, h + 1.162, z, w + 0.62, 0.177, 0.19);
    for (const y of [0.23, h - 0.14]) box(trim, x, y, f + 0.1, w, 0.126, 0.119);
    const door = w * 0.397;
    box(dark, x, h * 0.42, f + 0.11, door + 0.18, h * 0.86, 0.125);
    for (const s of [-1, 1]) {
      box(trim, x + s * door * 0.5, h * 0.42, f + 0.25, 0.088, h * 0.82, 0.113);
      if (!pond) flush();
      const hingeX = pond ? 0 : x + s * door * 0.5,
        hingeZ = pond ? 0 : f + 0.19;
      const panelX = x + s * door * 0.25 - hingeX;
      box(boards, panelX, h * 0.4, f + 0.19 - hingeZ, door * 0.48, h * 0.76, 0.087);
      box(
        trim,
        panelX,
        h * 0.395,
        f + 0.24 - hingeZ,
        0.069,
        Math.hypot(h * 0.68, door * 0.43),
        0.084,
        0,
        0,
        s * Math.atan((door * 0.43) / (h * 0.68)),
      );
      if (!pond) {
        const panel = group(world, hingeX, 0, hingeZ);
        panels[pen].push(panel);
        flush(panel);
      }
      const a = x + s * w * 0.346;
      box(walnut, a, h * 0.5, f + 0.1, w * 0.19, 0.79, 0.13);
      box(glass, a, h * 0.5, f + 0.174, w * 0.152, 0.65, 0.02);
      box(oak, a, h * 0.5, f + 0.21, 0.048, 0.68, 0.057);
      box(oak, a, h * 0.5, f + 0.21, w * 0.16, 0.052, 0.056);
      box(boards, a, h * 0.5 - 0.43, f + 0.23, w * 0.207, 0.19, 0.31);
      card(daisy, a, f + 0.358, w * 0.259, 0.343, h * 0.5 - 0.36);
      glow(a, h * 0.5, f + 0.32, 1.4);
    }
    box(trim, x, h * 0.822, f + 0.25, door + 0.31, 0.11, 0.161);
    lantern(x - w / 2 - 0.16, f + 0.33, 1.31);
  }
  await pause();
  if (!pond) {
    shade(...pasture.shipping, 2.7, 1.52);
    block(...pasture.shipping, 1.49, 0.95);
    shed(0, -7.92, 5.64, 2.96, 0xad3930, 0xffdea5, 1);
    shed(-pitch, -7.69, 5.21, 2.41, 0xe5ad64, walnut, 0);
    shed(pitch, -7.74, 5.28, 2.6, 0x458171, cream, 2);
    flush();
    // The wooden crossbar disappears when the pen is commissioned. A canopy marks a larger barn.
    for (const [k, x, z] of [
      [0, -pitch, -5.59],
      [1, 0, -5.82],
      [2, pitch, -5.64],
    ]) {
      const bar = group(world, x, 0, z);
      box(walnut, 0, 0.87, 0, 2.51, 0.24, 0.095);
      box(iron, 0, 0.9, 0.08, 0.35, 0.4, 0.087);
      box(gold, 0, 0.81, 0.13, 0.38, 0.29, 0.07);
      box(dark, 0, 0.8, 0.18, 0.066, 0.12, 0.025);
      flush(bar);
      const canopy = group(world, x, 0, z);
      for (const side of [-1, 1]) box(oak, side * 1.25, 0.96, 0.61, 0.112, 1.92, 0.112);
      for (let j = -5; j <= 5; j++) {
        const shade = j % 2 ? cream : 0x44806c;
        box(shade, j * 0.25, 1.96, 0.27, 0.25, 0.052, 1.17, 0.22);
        box(shade, j * 0.25, 1.775, 0.84, 0.25, 0.128, 0.044);
      }
      flush(canopy);
      const barn = pasture.barns[k],
        wx = x + pasture.north.x,
        wz = z + pasture.north.z;
      doors.push({
        barn,
        x: wx,
        z: wz + 0.2,
        edge: wz + 0.04,
        width: 0.8,
        sign: -1,
        preload: 5,
        box: [wx, wz, 2.15, 0.73, 2.14],
        to: barn.id,
        arrival: [0, 2.63 + barn.extraDepth, 2],
        returnAt: [wx, wz + 1.33, 0],
        get label() {
          return pasture.state().estate.pens[k].level ? '进入' + barn.name : barn.name + '未开放';
        },
      });
      let slide = 0,
        prior = 0;
      animations.push((t) => {
        const { level } = pasture.state().estate.pens[k];
        bar.visible = !level;
        canopy.visible = level === 2;
        const approaching = Math.hypot(pasture.player.x - wx, pasture.player.z - wz) < 2.1;
        const open = level && (approaching || livestock[k].some((r) => r.obj.atThreshold));
        slide = T.MathUtils.clamp(slide + Math.max(0, t - prior) * (open ? 3.4 : -2.4), 0, 1);
        prior = t;
        const angle = T.MathUtils.smoothstep(slide, 0, 1) * 1.54;
        panels[k][0].rotation.y = -angle;
        panels[k][1].rotation.y = angle;
      });
    }
    cyl(0xbb8f6b, half, 1.855, -8.45, 1.63, 3.71);
    for (const y of [0.32, 1.7, 3.56]) cyl(iron, half, y, -8.45, 1.7, 0.09);
    put(own(new T.ConeGeometry(0.96, 0.92, 16)), slate, half, 4.11, -8.45, 1, 1, 1);
    block(half, -8.45, 1.65, 1.65);
    const gate = gateWidth;
    for (const s of [-1, 1]) {
      for (const edge of [half, boundary]) fence(edge * s, -7.48, edge * s, front);
      tree((boundary + 0.16) * s, -5.34, 5.09, true);
      bale(s * 3.54, -4.98);
      bale(s * 12.57, 0.91);
      lantern(s * 1.62, 5.51);
      fence(s * 1.68, 5.7, s * (boundary + 0.36), 5.7);
      fence(s * half, front, s * (pitch - gate), front);
      fence(s * (pitch + gate), front, s * boundary, front);
      fence(s * gate, front, s * half, front);
    }
    // Each barn forms the centre of its own rear fence. The three gates
    // hinge inward, leaving the east-west public path completely clear.
    for (const [x, wall] of [
      [-pitch, 2.55],
      [0, 2.78],
      [pitch, 2.6],
    ]) {
      for (const side of [-1, 1]) {
        fence(x + side * wall, -5.98, x + side * half, -5.98);
        const u = x + side * gate;
        box(walnut, u, 0.61, front, 0.19, 1.22, 0.19);
        box(gold, u, 1.18, front, 0.23, 0.09, 0.23);
        box(cream, u, 1.26, front, 0.16, 0.09, 0.16);
      }
      flush();
      const leaves = [-1, 1].map((side) => {
        const leaf = group(world, x + side * gate, 0, front);
        for (const y of [0.24, 0.86]) box(0xca8148, -side * 0.69, y, 0, 1.27, 0.129, 0.11);
        for (const u of [0.17, 0.69, 1.23]) box(0xf0b56e, -side * u, 0.553, 0, 0.115, 0.83, 0.113);
        box(0x9b522e, -side * 0.7, 0.54, 0.081, 1.2, 0.091, 0.065, 0, 0, -side * 0.48);
        for (const y of [0.24, 0.86]) {
          box(iron, -side * 0.17, y, 0.083, 0.33, 0.077, 0.058);
          box(gold, -side * 0.25, y, 0.123, 0.05, 0.05, 0.03);
        }
        box(iron, -side * 1.24, 0.84, 0.088, 0.193, 0.157, 0.08);
        flush(leaf);
        return leaf;
      });
      const state = { x, angle: 0 };
      gates.push(state);
      let progress = 0,
        previous = 0,
        open = false;
      animations.push((t) => {
        const dx = abs(pasture.player.x - pasture.north.x - x);
        const dz = pasture.player.z - pasture.north.z - front;
        const dt = Math.min(0.08, Math.max(0, t - previous));
        previous = t;
        // Start before a sprint reaches the threshold. Keep a larger safety
        // zone on the inside until the player clears both swinging panels.
        if (dx < 2.39 && dz < 1.67 && dz > -2.95) open = true;
        else if (dx > 2.63 || dz > 1.94 || dz < -3.16) open = false;
        progress = T.MathUtils.clamp(progress + dt * (open ? 4.25 : -2.15), 0, 1);
        state.angle = T.MathUtils.smoothstep(progress, 0, 1) * 1.55;
        leaves[0].rotation.y = state.angle;
        leaves[1].rotation.y = -state.angle;
      });
    }
    for (const x of [-half, half])
      for (let i = 0; i < 12; i++) patch(x + range(-0.24, 0.24), range(-5.1, 1.64), range(0.33, 0.7));
    for (const [x, z] of [
      [-12.38, -4.91],
      [5.93, -4.89],
      [3.53, 0.56],
    ]) {
      box(walnut, x, 0.19, z, 1.28, 0.34, 0.5);
      box(straw, x, 0.367, z, 1.15, 0.029, 0.387);
      for (const d of [-0.6, 0.6]) box(oak, x + d, 0.245, z, 0.084, 0.49, 0.59);
      for (let j = 0; j < 16; j++)
        ball(
          choose([gold, cream]),
          x + range(-0.46, 0.46),
          0.399,
          z + range(-0.146, 0.146),
          0.12,
          0.064,
          0.115,
        );
      block(x, z, 1.24, 0.5);
      shade(x, z, 1.8, 0.78);
    }
  }
  const dock = (x, z) =>
    (abs(x) <= 6.3 && abs(x) >= 3.71 && abs(z - centre) < 0.825) || (abs(x) < 0.825 && z >= 1.68 && z < 3.96);
  let fedAt = -10,
    westFed = true;
  if (pond) {
    lantern(-8.13, -5.02);
    lantern(-5.87, -5.03);
    fence(-10.4, -5.46, -8.04, -5.46);
    fence(-5.91, -5.46, 9.96, -5.46);
    shed(6.99, -4.08, 3.68, 2.03, 0xd09c64, walnut);
    tree(-4.03, -5.71, 5.76, true);
    tree(2.41, -5.83, 4.93);
    tree(-10.54, 1.68, 5.54, true);
    tree(9.59, -1.75, 5.12, true);
    tree(7.17, 5.39, 3.96, true);
    tree(-6.74, 6.28, 3.66);
    for (const [x, z, w] of [
      [-10.54, 1.68, 0.72],
      [9.59, -1.75, 0.57],
      [7.17, 5.39, 0.6],
      [-6.74, 6.28, 0.62],
    ])
      block(x, z, w, 0.6);
    for (let i = 0; i < 230; i++) {
      const angle = (i * tau) / 230,
        x = rx * cos(angle),
        z = centre + rz * sin(angle);
      if (abs(z - centre) < 1.06 || (z > 0 && abs(x) < 1.06)) continue;
      const h = range(0.19, 0.57);
      put(
        rock,
        choose([0x766e59, 0x8c865d, 0x8f9585, 0xa3a171, 0x707657]),
        x,
        0,
        z,
        h * 1.21,
        h * 0.65,
        h,
        random(),
        random(),
      );
      if (i % 3 === 0) patch(x * 1.029, z * 1.035, range(0.46, 1.04));
      if (i % 17 < 5) {
        for (let j = 0; j < 4; j++) {
          const u = x * 0.947 + range(-0.19, 0.19),
            v = z * 0.95 + range(-0.19, 0.19),
            h = range(0.36, 0.85);
          cyl(0x607931, u, h / 2, v, 0.027, h);
          cyl(0x9f5b25, u, h - 0.014, v, 0.071, 0.219);
          ball(0x7d9d3c, u + 0.093, 0.25, v, 0.066, 0.53, 0.096, 0, 0, -0.41);
        }
      }
    }
    // The east pier has no feed trough. Leave its end clear for casting.
    for (let j = 0; j < 10; j++) {
      const x = 3.82 + j * 0.268;
      box(boards, x, 0.188, centre, 0.255, 0.152, 1.78);
      for (const side of [-0.72, 0.72]) cyl(iron, x, 0.268, centre + side, 0.037, 0.01);
    }
    for (const x of [4.19, 5.84])
      for (const z of [centre - 0.81, centre + 0.81]) {
        cyl(walnut, x, 0.28, z, 0.156, 0.58);
        cyl(gold, x, 0.51, z, 0.181, 0.061);
      }
    // Boat landing and footboard on the south shore.
    for (const west of [true, false]) {
      const px = west ? -4.19 : 0,
        pz = west ? centre : 2.045;
      for (let j = 0; j < 10; j++) {
        const x = west ? -3.82 - j * 0.268 : 0,
          z = west ? centre : 1.786 + j * 0.268;
        box(boards, x, 0.188, z, west ? 0.255 : 1.78, 0.152, west ? 1.78 : 0.255);
        for (const s of [-0.72, 0.72]) cyl(iron, x + (west ? 0 : s), 0.268, z + (west ? s : 0), 0.037, 0.01);
      }
      for (const s of [-1, 1])
        for (const i of [0, 1]) {
          const x = west ? px - 1.65 * i : s * 0.81,
            z = west ? pz + s * 0.81 : pz + 1.65 * i;
          cyl(walnut, x, 0.28, z, 0.156, 0.58);
          cyl(gold, x, 0.51, z, 0.181, 0.061);
        }
      box(0xa36130, px, 0.445, pz, 0.529, 0.36, 0.42);
      box(walnut, px, 0.569, pz, 0.573, 0.076, 0.445);
      box(straw, px, 0.622, pz, 0.501, 0.036, 0.36);
      for (let j = 0; j < 21; j++)
        ball(
          choose([gold, cream]),
          px + range(-0.202, 0.202),
          0.656,
          pz + range(-0.147, 0.147),
          0.091,
          0.07,
          0.086,
        );
      objects.push({
        pond: true,
        box: [px, pz, west ? 1.12 : 1.62, west ? 1.62 : 1.12, 0.86],
        label: '养鱼',
      });
    }
    lantern(-6.11, 0.68);
    lantern(1.19, 3.57);
    for (const [a, b] of [
      [-2.94, -2.21],
      [3.21, 1.04],
      [0.96, -3.09],
      [-2.31, 1.84],
    ]) {
      for (let i = 0; i < 12; i++) {
        const x = a + range(-0.88, 0.88),
          z = b + range(-0.58, 0.58),
          r = range(0.21, 0.61);
        if (radius(x, z) > 0.89) continue;
        cyl(choose([0x518a4e, 0x86b442, 0x6da043]), x, 0.095 + random() * 0.015, z, r, 0.023);
        if (i % 4 === 0) {
          for (let k = 0; k < 7; k++) {
            const angle = (tau * k) / 7;
            ball(
              k % 2 ? 0xff90ac : 0xffced5,
              x + 0.097 * sin(angle),
              0.189,
              z + 0.097 * cos(angle),
              0.148,
              0.098,
              0.231,
              -0.49,
              angle,
            );
          }
          ball(gold, x, 0.221, z, 0.117, 0.127, 0.117);
        }
      }
    }
    flush();
    const wheel = group(world, 5.73, 1.167, -1.949);
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16,
        x = cos(a),
        y = sin(a);
      if (i < 8) box(oak, 0, 0, 0, 2.1, 0.086, 0.103, 0, 0, a);
      box(boards, 1.164 * x, 1.164 * y, 0, 0.318, 0.083, 0.72, 0, 0, a);
      for (const z of [-0.32, 0.32]) box(walnut, x, y, z, 0.138, 0.422, 0.111, 0, 0, a);
    }
    cyl(iron, 0, 0, 0, 0.409, 0.93, PI / 2);
    cyl(gold, 0, 0, 0.48, 0.239, 0.06, PI / 2);
    flush(wheel);
    animations.push((t) => (wheel.rotation.z = t * 0.288));
    // A reflected canopy texture and two offset wave fields keep the water inexpensive.
    const reflection = own(
      tex(
        paint(512, 336, (c, B) => {
          B(0, 0, 512, 336, '#65c8c1');
          for (let i = 0; i < 11; i++)
            c.drawImage(art.plants[i % 4 ? 1 : 0], i * 57 - 82, -84 + range(-22, 36), 183, 171);
          for (let i = 0; i < 1200; i++)
            B(range(0, 512), range(0, 336), range(2, 9), 1, choose(['#fffffe40', '#08407028']));
        }),
        true,
      ),
    );
    textures.push(reflection);
    const ripple = own(
      new T.ShaderMaterial({
        uniforms: { clock: { value: 0 }, dim: { value: 1 }, canopy: { value: reflection } },
        vertexShader: `varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform float clock,dim;uniform sampler2D canopy; varying vec2 v;
      void main(){
        vec2 p=v*2.-1.;float r=length(p);if(r>1.)discard;
        float t=clock;
        float w=sin(p.y*69.+sin(34.*p.x+t)+t*2.1)+sin(116.*p.y+10.*p.x-t*1.75)+sin(p.x*23.-p.y*32.+t);
        vec3 c=mix(vec3(.019,.157,.247),vec3(.106,.552,.463),smoothstep(.08,.99,r+.024*w));
        vec3 refl=texture2D(canopy,vec2(v.x+.009*w,v.y+.017*w)).rgb;
        c=mix(c,refl,.14+.43*smoothstep(.35,.95,p.y));
        c+=.017*w+.44*smoothstep(2.57,2.94,w)+.22*smoothstep(.954,.986,r+.013*w);
        gl_FragColor=vec4(c*dim,1.);
      }`,
      }),
    );
    const water = new T.Mesh(plane, ripple);
    water.position.set(0, 0.069, centre);
    water.rotation.x = -PI / 2;
    water.scale.set(rx * 2, rz * 2, 1);
    world.add(water);
    const ringGeo = own(new T.RingGeometry(0.936, 1, 36)),
      ringMat = own(
        new T.MeshBasicMaterial({ color: 0xcbfff7, transparent: true, opacity: 0.49, depthWrite: false }),
      );
    const rings = own(new T.InstancedMesh(ringGeo, ringMat, 14));
    rings.frustumCulled = false;
    world.add(rings);

    const fins = own(new T.InstancedMesh(sphere, base, 6 * 7));
    fins.frustumCulled = false;
    world.add(fins);
    const colours = Object.fromEntries(
      Object.entries(fishTypes).map(([id, f]) => [id, new T.Color(f.colour)]),
    );
    const eye = new T.Color(0x20283c),
      pale = new T.Color(0xffecc2),
      shadow = new T.Color(0x18636c);
    let lastSchool = null;
    animations.push((t) => {
      ripple.uniforms.clock.value = t;
      const { yard } = pasture.state(),
        school = yard.school;
      const since = t - fedAt;
      // Swim up to the tray, then gradually rejoin the shoal.
      const pull = Math.max(0, Math.min(1, (since - 0.16) / 1.76, (5.25 - since) / 2.04));
      const gather = pull * pull * (3 - 2 * pull);
      const tx = westFed ? -2.83 : 0,
        tz = westFed ? centre : 1.01;
      for (let i = 0; i < 14; i++) {
        const s = (t * 0.71 + i * 0.43) % 1;
        pivot.position.set(
          i < 7 ? 4.82 + 0.52 * cos(i) : 3.68 * sin(i * 7),
          0.092,
          i < 7 ? -1.82 + 0.36 * sin(i) : centre + 2.19 * cos(i * 3),
        );
        pivot.rotation.set(-PI / 2, 0, 0);
        pivot.scale.setScalar(0.065 + s * (i < 7 ? 0.36 : 0.212));
        pivot.updateMatrix();
        rings.setMatrixAt(i, pivot.matrix);
      }
      rings.instanceMatrix.needsUpdate = true;
      let n = 0;
      for (const [i, f] of school.entries()) {
        const angle = t * (0.36 + 0.029 * i) + i * 2.41,
          w = 2.79 + 0.34 * (i % 4),
          d = 1.27 + 0.247 * (i % 4);
        const u = w * cos(angle),
          v = centre + d * sin(angle),
          a = t * 0.72 + (i * tau) / school.length;
        const x = u + (tx + 0.79 * cos(a) - u) * gather,
          z = v + (tz + 0.48 * sin(a) - v) * gather;
        const slope = pull > 0 && pull < 1 ? 6 * pull * (1 - pull) * (since < 2 ? 1 / 1.76 : -1 / 2.04) : 0;
        const yaw = Math.atan2(
          -w * sin(angle) * 0.4 * (1 - gather) - 0.57 * sin(a) * gather + slope * (tx + 0.79 * cos(a) - u),
          d * cos(angle) * 0.4 * (1 - gather) + 0.35 * cos(a) * gather + slope * (tz + 0.48 * sin(a) - v),
        );
        const q = 1.08 + 0.19 * f.age + 0.06 * sin(5 * t + i),
          wag = sin(8 * t + i);
        const fish = (color, a, b, c, sx, sy, sz, tilt = 0) => {
          pivot.position.set(x + q * (a * cos(yaw) + c * sin(yaw)), b, z + q * (c * cos(yaw) - a * sin(yaw)));
          pivot.rotation.set(0, yaw + tilt, 0);
          pivot.scale.set(sx * q, sy, sz * q);
          pivot.updateMatrix();
          fins.setMatrixAt(n, pivot.matrix);
          if (lastSchool !== school) fins.setColorAt(n, color);
          n++;
        };
        const tone = colours[f.id];
        fish(shadow, 0.05, 0.077, -0.034, 0.264, 0.012, 0.73);
        fish(tone, 0, 0.103 + 0.034 * Math.max(0, 1 - since / 2) * Math.abs(wag), 0, 0.202, 0.091, 0.58);
        fish(pale, 0, 0.141, 0.04, 0.136, 0.025, 0.129);
        for (const s of [-1, 1]) {
          fish(tone, 0.036 * wag + s * 0.036, 0.106, -0.326, 0.086, 0.044, 0.214, -s * 0.58 - 0.39 * wag);
          fish(eye, 0.06 * s, 0.141, 0.156, 0.038, 0.031, 0.04);
        }
      }
      fins.count = n;
      fins.instanceMatrix.needsUpdate = true;
      if (lastSchool !== school) {
        if (fins.instanceColor) fins.instanceColor.needsUpdate = true;
        lastSchool = school;
      }
      fins.visible = n > 0;
    });
    world.userData.dim = ripple.uniforms.dim;
  }
  await pause();
  flush();
  const ground = new T.Mesh(plane, surface(grass));
  outside.seasonal(ground.material);
  ground.rotation.x = -PI / 2;
  ground.scale.set(40, 28, 1);
  if (!pond) {
    // End at the farm path, keeping the original texel density and world UVs.
    ground.scale.y = 22;
    ground.position.set(0, 0.006, -3);
    ground.material.map.repeat.y = 22 / 28;
    ground.material.map.offset.y = 6 / 28;
  }
  ground.receiveShadow = true;
  world.add(ground);
  // Both sides of a doorway sample the same itinerary. Re-entering a cached room
  // or restoring a save at midnight never creates a second copy of an animal.
  function route(pen, slot, fieldX, fieldZ) {
    const minute = pasture.minutes;
    const barn = pasture.barns[pen],
      x = (pen - 1) * pitch,
      bed = barn.places[slot];
    const offset = slot * 5;
    let q = 0,
      leaving = false,
      night = false;
    if (minute >= 1080) {
      q = minute - 1080 - offset;
      night = true;
    } else if (minute < 390) {
      // Pigs in the front of the shared nest leave before those behind them.
      const wake = pen === 2 && barn.expanded ? ((slot + 2) % 4) * 5 : offset;
      q = 11 - (minute - 360 - wake);
      leaving = night = true;
    } else {
      const start = 570 + slot * 24 + pen * 3;
      if (minute >= start) {
        const phase = (minute - start) % 96;
        // A short daytime visit, with a clear gap before the evening return.
        if (minute - phase < 1045) {
          q = Math.min(phase, 26 - phase);
          leaving = phase > 13;
        }
      }
    }
    if (q <= 0) return { inside: false, x: fieldX, z: fieldZ, lift: 0 };
    const inside = q >= 5,
      atThreshold = q > 3.15 && q < 6.45;
    const [vx, vz, vy, turn] = barn.visit;
    if (q >= 11)
      return night
        ? { inside, ...bed, sleep: true }
        : { inside, x: vx, z: vz, lift: vy, heading: turn, activity: true };
    function segment(x0, z0, x1, z1, t) {
      const a = T.MathUtils.lerp(x0, x1, t),
        b = T.MathUtils.lerp(z0, z1, t);
      return {
        inside,
        atThreshold,
        x: a,
        z: b,
        lift: 0,
        heading: Math.atan2(x1 - x0, z1 - z0) + (leaving ? PI : 0),
      };
    }
    if (q < 3.5) return segment(fieldX, fieldZ, x, -4.28, q / 3.5);
    if (!inside) return segment(x, -4.28, x, doors[pen].z - pasture.north.z - 0.42, (q - 3.5) / 1.5);
    const threshold = 4.12 + barn.extraDepth;
    // The dairy lane runs north-south. The other two rooms have a cross aisle.
    // Follow the route in reverse in the morning and at the end of a daytime visit.
    const x1 = night ? bed.x : vx,
      z1 = night ? bed.z : vz;
    let step;
    const aisle = pen === 0 ? 1.54 : 1.81;
    if (pen === 1) {
      if (!night) step = segment(0, threshold, vx, vz, (q - 5) / 6);
      else {
        const bend = bed.z > 0 ? 7.42 : 8.57;
        step =
          q < bend
            ? segment(0, threshold, 0, bed.z, (q - 5) / (bend - 5))
            : segment(0, bed.z, bed.x, bed.z, (q - bend) / (11 - bend));
      }
    } else {
      if (q < 7.4) step = segment(0, threshold, 0, aisle, (q - 5) / 2.4);
      else if (q < 9.35) step = segment(0, aisle, x1, aisle, (q - 7.4) / 1.95);
      else step = segment(x1, aisle, x1, z1, (q - 9.35) / 1.65);
    }
    if (night && pen === 0) {
      // Two short hops to the upper roost, one to the lower rail.
      const u = T.MathUtils.clamp((q - 9.35) / 1.65, 0, 1);
      const low = barn.places[1];
      if (bed.lift > low.lift) {
        const rise = T.MathUtils.clamp((u - 0.62) / 0.38, 0, 1);
        const first = Math.min(1, u / 0.62);
        step.z = T.MathUtils.lerp(aisle, low.z, first) + (bed.z - low.z) * rise;
        step.lift = low.lift * first + (bed.lift - low.lift) * rise + 0.29 * abs(sin(PI * (first + rise)));
      } else step.lift = bed.lift * u + 0.32 * sin(PI * u);
    } else step.lift = (night ? bed.lift : vy) * T.MathUtils.smoothstep(q, 9, 10.5);
    return step;
  }
  function animateAnimals(t, pen = -1) {
    const inside = pen >= 0;
    if (pen <= 0) pasture.updateHens(t, inside, route);
    for (const k of [1, 2])
      if (!inside || pen === k) for (const animal of livestock[k]) animal.pose(t, inside);
  }
  function bindBarn(room, pen) {
    const residents = livestock[pen];
    // The farm owns the meshes, including shadows and interaction sprites.
    // Borrow them only while this room is active, never during preload.
    room.objects.push(...residents.map((r) => r.obj));
    room.enter = () => {
      for (const r of residents) room.world.add(...r.parts);
    };
    room.leave = () => {
      for (const r of residents) world.add(...r.parts);
    };
    const frame = room.frame;
    room.frame = (t, ...args) => {
      animateAnimals(t, pen);
      return frame(t, ...args);
    };
  }
  if (!pond) {
    for (const hen of pasture.hens) {
      const parts = [hen, hen.userData.badge, hen.userData.sh];
      world.add(...parts);
      livestock[0].push({ obj: hen, parts });
      objects.push(hen);
    }
    animations.unshift((t) => animateAnimals(t));
    const contact = own(
      new T.MeshBasicMaterial({
        map: aura,
        transparent: true,
        depthWrite: false,
        color: 0x251c1c,
        opacity: 0.86,
      }),
    );
    const badge = (pig) => {
      const map = own(
        tex(
          paint(32, 32, (c, B, O, P) => {
            O(16, 16, 16, 16, '#804720');
            O(16, 16, 14, 14, '#fff4c9');
            if (pig) {
              O(16, 17, 10, 9, '#522a27');
              for (let j = 0; j < 8; j++) O(16 + 6 * sin(j * 2.4), 17 + 5 * cos(j * 2.4), 2, 2, '#995838');
            } else {
              B(10, 11, 12, 15, '#65928c');
              B(12, 6, 8, 9, '#408690');
              B(11, 7, 10, 3, '#bf4730');
              B(12, 13, 8, 11, '#f6ffff');
              B(13, 10, 6, 4, '#d5f2ff');
              B(12, 17, 8, 4, '#61bce1');
            }
          }),
        ),
      );
      textures.push(map);
      return own(new T.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    };
    const milk = badge(false),
      truffle = badge(true);
    function animal(i, x, z) {
      const pig = i % 4 >= 2,
        pen = pig ? 2 : 1,
        slot = (i % 2) + (i >= 4 ? 2 : 0);
      const skin = pig ? (i % 2 === 0 ? 0xffac96 : 0xffc3a0) : 0xfff1d8;
      const spots = pig ? 0xed7d70 : i % 2 === 0 ? 0x372f3b : 0x934626;
      const root = group(world, x, 0, z),
        body = group(root, 0, 0.62, 0),
        head = group(body, 0, 0.103, 0.51);
      const adultScale = pig ? 0.8 : 1.06;
      let scale = adultScale;
      root.scale.setScalar(scale);
      const sh = new T.Mesh(plane, contact);
      sh.rotation.x = -PI / 2;
      sh.scale.set(1.9, 2.41, 1);
      sh.position.set(0, 0.02, 0.081);
      root.add(sh);
      ball(skin, 0, 0, 0, 0.933, 0.879, 1.316);
      if (!pig) {
        ball(spots, -0.114, 0.121, -0.277, 0.725, 0.704, 0.739);
        ball(spots, 0.292, -0.051, 0.081, 0.389, 0.581, 0.593);
        ball(spots, -0.343, -0.096, 0.16, 0.296, 0.412, 0.458);
        ball(0xffa89b, 0, -0.348, -0.107, 0.461, 0.27, 0.474);
        ball(red, 0, -0.003, 0.404, 0.84, 0.742, 0.234);
        ball(gold, 0, -0.325, 0.52, 0.159, 0.154, 0.149);
      } else {
        ball(spots, -0.32, 0.177, -0.196, 0.276, 0.312, 0.397);
        ball(spots, -0.367, 0.111, 0.129, 0.216, 0.166, 0.213);
      }
      flush(body);
      ball(skin, 0, 0.037, 0.142, 0.89, 0.778, 0.726);
      ball(pig ? 0xee7e79 : 0xffab98, 0, -0.082, 0.452, pig ? 0.413 : 0.637, 0.311, 0.255);
      for (const s of [-1, 1]) {
        ball(0x8e4045, 0.094 * s, -0.069, 0.565, 0.059, 0.088, 0.041);
        ball(0xfd8a73, 0.286 * s, -0.007, 0.414, 0.109, 0.058, 0.037);
        ball(spots, 0.411 * s, 0.288, 0.077, 0.35, 0.184, 0.212, 0, 0, s * (pig ? 1 : 0.245));
        ball(0xff9d91, 0.441 * s, 0.294, 0.156, 0.222, 0.106, 0.091, 0, 0, s * (pig ? 1 : 0.245));
        if (!pig) {
          put(pot, cream, 0.268 * s, 0.426, 0.108, 0.068, 0.246, 0.121, 0, 0, -s * 0.45);
          ball(spots, 0.217 * s, 0.269, 0.292, 0.302, 0.273, 0.246);
        }
      }
      if (!pig) ball(spots, 0, 0.417, 0.181, 0.275, 0.132, 0.226);
      flush(head);
      const eyes = group(head, 0, 0.091, 0);
      for (const s of [-1, 1]) {
        ball(0x352332, 0.187 * s, 0, 0.454, 0.079, 0.121, 0.055);
        ball(0xfff9db, 0.187 * s - 0.009, 0.021, 0.479, 0.025, 0.036, 0.022);
      }
      flush(eyes);
      const legs = [];
      for (const s of [-1, 1]) {
        const pair = group(root, 0, 0.445, 0);
        legs.push(pair);
        for (const u of [-1, 1]) {
          const a = u * 0.25,
            b = s * u * 0.339;
          ball(skin, a, -0.182, b, 0.215, 0.468, 0.237);
          ball(pig ? 0xbb5952 : 0x453139, a, -0.376, b, 0.231, 0.188, 0.258);
        }
        flush(pair);
      }
      const tail = group(body, 0, 0.09, -0.584);
      if (pig) {
        put(
          own(new T.TorusGeometry(0.074, 0.024, 6, 12, 0.9 * tau)),
          spots,
          0.061,
          0.031,
          -0.117,
          1,
          1,
          1,
          0.17,
          0,
          -1,
        );
        ball(skin, 0, -0.019, -0.061, 0.053, 0.051, 0.164);
      } else {
        ball(skin, 0, -0.167, -0.086, 0.071, 0.512, 0.067, 0.327);
        ball(spots, 0, -0.394, -0.145, 0.126, 0.181, 0.124);
      }
      flush(tail);
      const icon = new T.Sprite(pig ? truffle : milk);
      icon.scale.setScalar(0.472);
      world.add(icon);
      let previousInside,
        last = -12,
        now = 0;
      const obj = {
        animal: true,
        box: [x, z, 1.33 * scale, 1.32 * scale, 1.23 * scale],
        use() {
          last = now;
          pasture.care(i, root.getWorldPosition(new T.Vector3()));
        },
      };
      objects.push(obj);
      livestock[pen].push({ obj, parts: [root, icon], pose });
      function pose(t, inside) {
        const dt = t - now;
        now = t;
        const time = t * 0.44 + i * 2.17;
        const path = route(pen, slot, x + 0.457 * sin(time), z + 0.38 * cos(time * 1.4));
        const owned = pasture.owned(i);
        obj.atThreshold = owned && path.atThreshold;
        const entering = obj.inactive || previousInside !== inside;
        previousInside = inside;
        obj.inactive = !owned || path.inside !== inside;
        root.visible = !obj.inactive;
        if (obj.inactive) {
          icon.visible = false;
          return;
        }
        const { yard, day } = pasture.state(),
          a = yard.herd[i],
          since = t - last;
        scale = adultScale * (1 - (0.39 * a.young) / (pig ? 3 : 4));
        root.scale.setScalar(scale);
        obj.box[2] = obj.box[3] = 1.33 * scale;
        const stride = sin(t * 6.2 + i);
        const move = path.heading != null ? 1 : Math.min(1, Math.max(0, (since - 0.72) * 2.1));
        root.position.x += move * (path.x - root.position.x);
        root.position.z += move * (path.z - root.position.z);
        root.position.y = path.lift;
        const resting = path.sleep && since > 1.15;
        const walking = !path.sleep && !path.activity;
        const heading = path.heading ?? (i % 2 ? -1 : 1) * 0.797 + 0.34 * cos(time);
        const delta = heading - root.rotation.y;
        root.rotation.y = entering
          ? heading
          : root.rotation.y + Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * 9));
        const happy = since < 1 ? sin(PI * since) : 0;
        body.position.y = 0.62 + 0.016 * abs(stride) + 0.021 * sin(t * 2.5) + 0.038 * happy;
        head.rotation.x =
          0.082 + 0.14 * sin(t * 2.1 + i) + 0.57 * Math.pow(Math.max(0, cos(time * 2.09)), 5) + 0.43 * happy;
        head.rotation.y = 0.147 * sin(time * 2.1);
        head.rotation.z = 0.113 * happy;
        tail.rotation.z = sin(t * 3 + i) * 0.47;
        if (path.activity && since > 1.15) {
          const rhythm = sin(t * (pig ? 5.5 : 2.6) + i);
          head.rotation.x = (pig ? 0.66 : 0.47) + rhythm * (pig ? 0.16 : 0.08);
          head.rotation.y = (pig ? 0.34 : 0.12) * cos(t * 3.2);
          body.position.y -= pig ? 0.083 : 0.025;
        }
        if (resting) {
          body.position.y = 0.415 + 0.012 * sin(1.81 * t + i);
          head.rotation.x = 0.28 + 0.029 * sin(1.81 * t + i);
          head.rotation.y = 0.19;
          head.rotation.z = 0.13;
          tail.rotation.z = 0.09;
        }
        eyes.scale.y = resting ? 0.15 : 1;
        for (const pair of legs) {
          pair.position.y = resting ? 0.146 : 0.445;
          pair.scale.y = resting ? 0.31 : 1;
        }
        legs[0].rotation.x = walking ? stride * 0.177 * move : 0;
        legs[1].rotation.x = -legs[0].rotation.x;
        obj.box[0] = root.position.x + (inside ? 0 : pasture.north.x);
        obj.box[1] = root.position.z + (inside ? 0 : pasture.north.z);
        obj.label = a.ready ? (pig ? '捡松露' : '挤奶') : a.last === day ? '抚摸' : pig ? '喂猪' : '喂牛';
        obj.priority = a.ready ? -0.25 : a.last === day ? 0.25 : 0;
        icon.visible = resting || a.ready || since < 1.15;
        icon.scale.setScalar(resting ? 0.331 : 0.472);
        icon.material = resting ? pasture.sleepBadge : a.ready ? (pig ? truffle : milk) : pasture.loveBadge;
        icon.position.set(
          root.position.x,
          path.lift +
            scale * (resting ? 1.25 : 1.48) +
            0.06 * sin(t * 2 + i) +
            (a.ready || resting ? 0 : 0.31 * since),
          root.position.z,
        );
        // The floating sleep mark over the front row must not intercept
        // a click on a pig resting behind it.
        obj.box[4] = path.lift + (resting ? scale * 0.94 : scale * 1.34 + (icon.visible ? 0.48 : 0));
        obj.box[5] = path.lift;
      }
    }
    animal(0, -2.3, -3.21);
    animal(1, 2.03, -1.09);
    animal(2, 6.61, -1.13);
    animal(3, 11.31, -2.82);
    animal(4, -2.31, -1.01);
    animal(5, 1.85, -3.91);
    animal(6, 7.46, -3.53);
    animal(7, 11.03, -1.02);
    animateAnimals(0);
  }
  const petals = own(
    new T.InstancedMesh(plane, own(new T.MeshBasicMaterial({ color: 0xffceb9, side: T.DoubleSide })), 128),
  );
  petals.frustumCulled = false;
  world.add(petals);
  const sun = own(outside.dayLight.clone()),
    sky = outside.sky.clone();
  sun.shadow.mapSize.set(1536, 1536);
  world.add(sun, sky);
  world.fog = outside.fog.clone();
  world.background = new T.Color(0x41593b);
  const nightLights = (
    pond
      ? [
          [-6.11, 0.68],
          [1.19, 3.57],
          [-8.14, -5],
        ]
      : [
          [-pitch, -5.37],
          [0, -5.37],
          [pitch, -5.37],
          [1.62, 5.53],
        ]
  ).map(([x, z]) => {
    const lamp = new T.PointLight(0xffa444, 1, 5.1, 1.6);
    lamp.position.set(x, 1.76, z);
    world.add(lamp);
    return lamp;
  });
  let season = 0;
  function lighting({ mix, petalColor, season: index }) {
    season = index;
    petals.material.color.setHex(petalColor);
    for (const [lamp, src] of [
      [sun, outside.dayLight],
      [sky, outside.sky],
    ]) {
      lamp.position.copy(src.position);
      lamp.color.copy(src.color);
      lamp.intensity = src.intensity;
    }
    world.fog.color.copy(outside.fog.color);
    halos.forEach((o) => (o.material.opacity = mix(0.14, 0.37, 0.64)));
    nightLights.forEach((o) => (o.intensity = mix(0, 2.1, 5.84)));
    if (pond) world.userData.dim.value = mix(1, 0.76, 0.36);
  }
  function frame(t, running, x, z) {
    const a = camera.aspect;
    const cx = x * (a < 1 ? 0.97 : Math.max(0.63, 1 - 0.187 * a)),
      cz = pond ? z * 0.73 - 0.24 : z * 0.68 - 2.56;
    camera.position.set(cx + 0.91, 16.2, cz + 21.35);
    camera.lookAt(cx, 1.19, cz);
    animate(t);
    return '荷风鱼塘';
  }
  function animate(t) {
    for (const update of animations) update(t);
    for (let i = 0; i < 128; i++) {
      pivot.position.set(
        14 * sin(5.91 * i) + sin(t + i),
        8 - ((t * 0.51 + i * 3.21) % 8),
        8 * sin(i * 1.42) + cos(i + t * 0.68),
      );
      const size = season === 1 ? 0.036 : season === 2 ? 0.115 : 0.071;
      pivot.scale.set(size, season === 3 ? size : size * 0.64, 1);
      pivot.rotation.set(t + i, t * 1.67 + i, t * 0.97);
      pivot.updateMatrix();
      petals.setMatrixAt(i, pivot.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
  }
  return {
    world,
    fishingDock: pond
      ? [
          [4.33, centre, 1.42, 1.54, 0.91],
          [2.39, 0.098, centre],
        ]
      : null,
    frame,
    animate,
    lanterns: nightLights,
    join(offset, farm) {
      // The preview lights match the farm shader. Reuse its daylight and
      // shadow map once attached. The farm also owns the four point lights.
      world.remove(sun, sky, ...nightLights);
      sun.dispose();
      world.position.copy(offset);
      farm.add(world);
    },
    lighting,
    textures,
    objects,
    splash: (t, west) => {
      westFed = west;
      fedAt = t;
    },
    fov: (a) => (pond ? Math.min(37, Math.max(27, 45 / a)) : Math.min(40, Math.max(29, 54 / a))),
    bindBarn,
    doors: !pond
      ? doors
      : [
          {
            x: -6.97,
            z: -5.18,
            sign: -1,
            width: 0.835,
            edge: -5.61,
            box: [-6.97, -5.37, 1.81, 1.39, 0.34],
            label: '回农场',
            to: entrance.from,
            arrival: entrance.returnAt,
          },
        ],
    floor: (x, z) => (pond && dock(x, z) ? 0.272 : 0.013),
    walk(x, z) {
      if (abs(x) > (pond ? 9.97 : boundary - 0.34) || z < (pond ? -5.8 : -5.96) || z > 6.1) return false;
      if (pond && radius(x, z) < 1.069 && !dock(x, z)) return false;
      for (const gate of gates) {
        const u = gateWidth - abs(x - gate.x),
          v = front - z;
        if (u < -0.24 || v < -0.24 || v > 1.59) continue;
        const a = cos(gate.angle),
          b = sin(gate.angle);
        const along = T.MathUtils.clamp(u * a + v * b, 0, 1.3);
        if ((u - a * along) ** 2 + (v - b * along) ** 2 < 0.052) return false;
      }

      return !barriers.some(([a, b, w, d]) => abs(x - a) < w && abs(z - b) < d);
    },
    dispose() {
      world.clear();
      for (const resource of owned) resource.dispose();
      owned.clear();
    },
  };
}
