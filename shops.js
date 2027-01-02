// Market interiors. The builder batches static pieces by geometry and material.
export async function furnishShop(k) {
  const {
    id,
    T,
    world,
    own,
    pause,
    paint,
    surface,
    basic,
    choose,
    rand,
    say,
    add,
    box,
    cyl,
    ball,
    flat,
    plane,
    tube,
    cone,
    sphere,
    cube,
    handle,
    block,
    glow,
    shadow,
    lamp,
    pot,
    jug,
    cabinet,
    table,
    stool,
    kettle,
    books,
    rug,
    scarlet,
    tealRug,
    foliage,
    wood,
    oak,
    honey,
    beam,
    edge,
    brass,
    iron,
    cream,
    clay,
    jade,
    pine,
  } = k;
  const { sin, cos, PI } = Math,
    navy = 0x354e79,
    leaf = 0x478558,
    berry = 0xcb3636,
    milk = 0xfff0cf;
  const bakery = id === 'bakery',
    seed = id === 'seedshop',
    flower = id === 'florist',
    tea = id === 'teahouse',
    smithy = id === 'smithy',
    woodshop = id === 'woodshop',
    accent = seed ? 0x6c823d : bakery ? clay : flower ? jade : navy;
  const room = {
    name: smithy
      ? '铁匠铺'
      : seed
        ? '种子店'
        : woodshop
          ? '木工坊'
          : tea
            ? '茶屋'
            : bakery
              ? '面包房'
              : flower
                ? '花舍'
                : '公所',
    objects: [],
    focus: [0, 2, -2, 0xffb05f, 6],
  };
  function inspect(x, z, w, d, h, label, action) {
    room.objects.push({
      box: [x, z, w, d, h],
      label,
      use: typeof action === 'function' ? action : () => say(action),
    });
  }
  function panel(x, y, z, w, h, canvas) {
    box(beam, x, y, z, w + 0.17, h + 0.17, 0.14);
    box(brass, x, y, z + 0.074, w + 0.06, h + 0.06, 0.041);
    add(plane, surface(canvas), x, y, z + 0.104, w, h, 1);
  }
  function rack(x) {
    cabinet(x, -3.51, 2.62, 0.8, 0.88);
    box(beam, x, 1.96, -3.94, 2.62, 2.4, 0.12);
    for (const a of [-1, 1]) box(wood, x + 1.26 * a, 1.94, -3.62, 0.12, 2.38, 0.68);
    for (const y of [1.52, 2.25, 3.03]) box(oak, x, y, -3.62, 2.69, 0.088, 0.81);
    box(beam, x, 3.13, -3.61, 2.76, 0.14, 0.84);
  }
  function apron(x, z, w, y, d) {
    for (let i = 0; i < 15; i++) {
      const a = x + ((i - 7) * w) / 15,
        col = i % 2 ? cream : accent;
      box(col, a, y + 0.012, z, w / 15, 0.021, d + 0.04);
      box(col, a, y - 0.092, z + d / 2 + 0.025, w / 15, 0.2, 0.046);
      ball(col, a, y - 0.193, z + d / 2 + 0.025, w / 15, 0.145, 0.046);
    }
  }
  function stand(x, z, w, d, h = 0.86) {
    shadow(x, z, w * 1.7, d * 1.7);
    box(beam, x, h / 2, z, w, h, d);
    box(pine, x, h / 2, z, w - 0.09, h - 0.14, d + 0.055);
    box(oak, x, h, z, w + 0.16, 0.11, d + 0.16);
    for (const s of [-1, 1])
      box(brass, x + s * (w / 2 - 0.13), h / 2, z + d / 2 + 0.04, 0.06, h - 0.13, 0.033);
    block(x, z, w + 0.15, d + 0.15);
  }
  function book(x, y, z) {
    box(accent, x, y + 0.024, z, 0.91, 0.049, 0.59);
    for (const s of [-1, 1]) {
      box(milk, x + 0.21 * s, y + 0.082, z, 0.412, 0.076, 0.55, 0, 0, -s * 0.1);
      for (let j = 0; j < 5; j++)
        box(wood, x + 0.21 * s, y + 0.124, z - 0.17 + j * 0.077, 0.29, 0.009, 0.016, 0, 0, -s * 0.1);
    }
  }
  function vase(x, y, z, size, col = jade) {
    jug(x, y, z, 0.58 * size, col);
    add(plane, foliage[2], x, y + 0.91 * size, z, 1.23 * size, 1.01 * size, 1, -0.23);
  }
  for (const s of [-1, 1]) {
    pot(s * 1.62, 0.01, 3.64, 0.55, accent, flower ? 1 : 2);
    block(s * 1.62, 3.64, 0.5, 0.52);
  }
  await pause();
  if (seed) {
    room.focus = [-2.7, 1.97, -1.12, 0xffdc86, 6.35];
    const colors = [0xbe4951, 0xec7c20, 0xbf3529, 0xffc84c, 0xda761f];
    // Seed packets sorted by colour on two wall shelves.
    for (const side of [-1, 1]) {
      const x = side * 5.31;
      rack(x);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++) {
          const a = x + (i - 2) * 0.456,
            b = [1.175, 1.87, 2.61][j];
          box(cream, a, b, -3.42, 0.39, 0.52, 0.23);
          box(accent, a, b + 0.19, -3.287, 0.39, 0.083, 0.048);
          ball(colors[(i + j) % 5], a, b - 0.046, -3.286, 0.217, 0.22, 0.05);
          box(leaf, a + 0.05, b + 0.069, -3.263, 0.14, 0.064, 0.025, 0, 0, 0.38);
        }
    }
    await pause();
    // Low counter on the left keeps the entry and central aisle open.
    stand(-3.39, -0.37, 4.65, 1.1);
    apron(-3.39, -0.37, 4.66, 0.92, 1.22);
    book(-2.23, 0.96, -0.38);
    vase(-5.29, 0.95, -0.44, 0.79, clay);
    for (let j = 0; j < 3; j++) {
      const x = -4.59 + j * 0.39;
      cyl(cream, x, 1.117, -0.31, 0.3, 0.347);
      cyl(colors[j], x, 1.215, -0.31, 0.32, 0.162);
      cyl(beam, x, 1.326, -0.31, 0.335, 0.079);
    }
    // Nursery table and open grain sacks.
    stand(4.28, -0.06, 3.42, 1.72, 0.63);
    for (let j = 0; j < 3; j++) {
      const z = -0.65 + j * 0.57;
      box(wood, 4.28, 0.774, z, 3.27, 0.2, 0.5);
      box(beam, 4.28, 0.88, z, 3.13, 0.03, 0.42);
      for (let i = 0; i < 6; i++) {
        const x = 3 + i * 0.52;
        for (const d of [-1, 1])
          add(
            sphere,
            d > 0 ? 0x8fc442 : leaf,
            x + d * 0.091,
            1.01 + 0.086 * (2 - j),
            z,
            0.182,
            0.41 - j * 0.05,
            0.195,
            0,
            0,
            -d * 0.7,
          );
      }
    }
    inspect(4.28, -0.06, 3.47, 1.75, 1.42, '看幼苗', '嫩叶上挂着一颗水珠。');
    for (let i = 0; i < 3; i++) {
      const x = 4.32 + i * 0.8,
        z = 2.74 - 0.17 * (i % 2);
      shadow(x, z, 1.52, 1.27);
      ball(0xc69657, x, 0.47, z, 0.87, 1.02, 0.83);
      cyl(cream, x, 0.84, z, 0.692, 0.158);
      ball(0xe6ac4b, x, 0.926, z, 0.633, 0.23, 0.631);
      for (let j = 0; j < 9; j++)
        ball(j % 2 ? cream : honey, x + 0.21 * cos(j * 2.4), 1, z + 0.21 * sin(j * 2.4), 0.083, 0.079, 0.082);
    }
    block(5.12, 2.69, 2.46, 1.13);
    inspect(5.12, 2.69, 2.46, 1.13, 1.09, '看谷袋', '粒粒饱满，带着晒过太阳的香气。');
    for (let i = 0; i < 3; i++) {
      const x = -5.58 + i * 0.74;
      for (let j = -2; j <= 2; j++)
        ball(j % 2 ? 0xe57916 : 0xffa123, x + 0.111 * j, 0.32, 2.66, 0.31, 0.62 - 0.04 * Math.abs(j), 0.73);
      cyl(leaf, x, 0.67, 2.66, 0.086, 0.16);
    }
    block(-4.84, 2.66, 2.21, 0.79);
    for (const side of [-1, 1]) {
      for (let i = -2; i <= 2; i++) {
        const x = side * 2.6 + i * 0.108;
        cyl(0xd99b41, x, 2.86, -3.76, 0.046, 0.99, -i * 0.167);
        ball(0xffc649, x + i * 0.075, 2.32, -3.76, 0.154, 0.47, 0.155);
      }
      box(berry, side * 2.6, 2.99, -3.67, 0.54, 0.083, 0.12);
    }
    addKeeper(k, room, -3.23, -1.85, [-3.39, -0.37, 4.8, 1.26, 1.55]);
  }
  if (bakery) {
    // A brick arch, thick stone sill and glowing oven mouth.
    const loaves = [0xe6993e, 0xc76b29, 0xf0b956],
      toast = 0x903b20;
    function loaf(x, y, z, s, roll = false) {
      const w = roll ? 0.53 : 0.96;
      ball(choose(loaves), x, y + 0.135 * s, z, w * s, 0.32 * s, 0.47 * s);
      for (let i = -1; i <= 1; i++)
        ball(
          cream,
          x + i * w * s * 0.19,
          y + (0.287 - 0.02 * i * i) * s,
          z,
          0.05 * s,
          0.024 * s,
          0.22 * s,
          0,
          -0.42,
          -i * 0.08,
        );
    }
    function cake(x, y, z, s) {
      cyl(milk, x, y + 0.03, z, 0.94 * s, 0.06);
      cyl(toast, x, y + 0.19 * s, z, 0.81 * s, 0.29 * s);
      for (const a of [0.19, 0.34]) cyl(milk, x, y + a * s, z, 0.84 * s, 0.07 * s);
      for (let j = 0; j < 7; j++) {
        const t = j * 0.898;
        ball(
          j % 2 ? milk : berry,
          x + 0.28 * s * sin(t),
          y + 0.428 * s,
          z + 0.28 * s * cos(t),
          0.155 * s,
          0.18 * s,
          0.155 * s,
        );
      }
    }
    function tray(x, y, z, w, d) {
      box(beam, x, y + 0.044, z, w, 0.086, d);
      box(honey, x, y + 0.094, z, w - 0.08, 0.027, d - 0.08);
      for (const i of [-1, 1]) box(oak, x, y + 0.135, z + i * d * 0.47, w, 0.126, 0.045);
    }
    rug(scarlet, -2.84, 0.51, 6.1, 2.64);
    rug(tealRug, 4.36, 1.81, 4.2, 2.98);
    box(beam, 0, 1.64, -3.62, 2.2, 3.31, 0.91);
    for (let j = 0; j < 11; j++)
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.44,
          y = 0.17 + j * 0.29;
        if (y < 1.64 && Math.abs(x) < 0.85) continue;
        box(choose([0x9c4330, 0xbc5d40, 0xab4933, 0xca7252]), x, y, -3.132, 0.42, 0.275, 0.115);
      }
    box(iron, 0, 0.78, -3.03, 1.59, 1.28, 0.16);
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.28;
      box(
        i === 0 ? cream : honey,
        0.872 * sin(a),
        1.06 + 0.82 * cos(a),
        -2.952,
        0.232,
        0.298,
        0.26,
        0,
        0,
        -a,
      );
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) box(honey, s * 0.88, 0.44 + j * 0.259, -2.95, 0.268, 0.235, 0.26);
    box(iron, 0, 0.37, -2.872, 2.52, 0.69, 0.74);
    box(0xc2805c, 0, 0.76, -2.81, 2.54, 0.15, 1.02);
    block(0, -3.13, 2.52, 1.76);
    const fire = basic({ color: 0xff7121 }),
      sunny = basic({ color: 0xffdd55 }),
      flames = [];
    for (let i = 0; i < 12; i++) {
      const f = new T.Mesh(sphere, i % 2 ? sunny : fire);
      f.position.set(-0.55 + i * 0.1, 1.03, -2.89 + 0.063 * (i % 2));
      world.add(f);
      flames.push(f);
    }
    const halo = glow(0, 1.13, -2.63, 3, 0xff741e, 0.7);
    loaf(-0.42, 0.85, -2.55, 0.84);
    loaf(0.45, 0.85, -2.56, 0.78);
    room.focus = [0, 1.67, -2.22, 0xff873a, 5.4];
    room.frame = (t, mode, l) => {
      const f = sin(5 * t);
      l.intensity = 3.6 + mode + 0.12 * f;
      halo.material.opacity = 0.63 + 0.054 * f;
      flames.forEach((a, i) => {
        const h = 0.38 + 0.19 * sin(7 * t + i * 3) + 0.12 * cos(9 * t + i);
        a.scale.set(0.194, h, 0.138);
        a.position.y = 0.86 + h * 0.45;
      });
    };
    inspect(0, -2.83, 2.35, 1.23, 2.84, '看炉火', '面包烤得金黄。');
    await pause();
    for (const s of [-1, 1]) {
      const x = s * 5.38;
      rack(x);
      for (let row = 0; row < 3; row++) {
        const y = [0.8, 1.565, 2.296][row];
        if (s < 0) {
          tray(x, y, -3.46, 2.31, 0.56);
          for (let j = 0; j < 4; j++) loaf(x + (j - 1.5) * 0.535, y + 0.12, -3.43, 0.91, true);
        } else {
          for (let j = -2; j <= 2; j++) {
            const a = x + j * 0.455;
            cyl([berry, 0xffc055, 0x813345][(j + row + 2) % 3], a, y + 0.226, -3.51, 0.342, 0.434);
            cyl(cream, a, y + 0.23, -3.51, 0.35, 0.165);
            cyl(j % 2 ? brass : clay, a, y + 0.462, -3.51, 0.39, 0.07);
          }
        }
      }
      cabinet(s * 2.58, -3.447, 2.25, 0.94, 1);
      lamp(s * 3.37, 0.94, -3.41);
      jug(s * 1.92, 0.95, -3.52, 0.52, jade);
      if (s < 0) kettle(s * 2.59, 0.95, -3.41, iron);
      else vase(2.58, 0.95, -3.5, 0.72);
    }
    inspect(-5.38, -3.5, 2.63, 1, 3.15, '查看', '刚出炉的奶油卷。');
    inspect(5.38, -3.5, 2.63, 1, 3.15, '查看', '桃酱、蜂蜜和山莓酱。');
    stand(-3.47, 0.41, 4.79, 1.29);
    apron(-3.47, 0.41, 4.94, 0.918, 1.43);
    for (const x of [-4.97, -3.48]) {
      tray(x, 0.95, 0.46, 1.38, 1.07);
      for (const s of [-1, 1]) loaf(x, 1.065, 0.46 + s * 0.223, 1.04);
    }
    cake(-2.06, 0.95, 0.41, 1.16);
    lamp(-1.333, 0.95, 0.02, 0.78);
    addKeeper(k, room, -2.97, -1.49, [-3.47, 0.41, 4.93, 1.39, 1.61]);
    table(4.22, -0.83, 3.55, 0.86, 1.24);
    ball(milk, 3.66, 0.91, -0.88, 1.25, 0.133, 0.739);
    for (const d of [0.112, 0.248])
      cyl(d > 0.2 ? oak : beam, 3.67, 1.062, -0.83, d, d > 0.2 ? 1.17 : 1.68, 1.57);
    add(cone, cream, 5.29, 1.12, -0.85, 0.731, 0.49, 0.731);
    ball(0xffde8f, 5.29, 1.363, -0.85, 0.61, 0.163, 0.61);
    inspect(4.22, -0.83, 3.55, 1.24, 1.53, '查看', '面团还在发酵。');
    table(4.34, 1.84, 2.16, 0.78, 1.25);
    stool(2.65, 1.86);
    stool(6, 1.85);
    cake(4.68, 0.8, 1.92, 0.85);
    kettle(3.74, 0.8, 1.6, jade);
    inspect(4.34, 1.84, 2.12, 1.25, 1.32, '喝茶', '一口热茶，满是麦香。');
    for (const x of [-6.25, -5.53]) {
      pot(x, 0.01, 3.18, 0.67, clay, 2);
      block(x, 3.18, 0.62, 0.62);
    }
  }
  if (flower) {
    // Blossoms, leaves and stems are instanced so the full display needs few draw calls.
    const colors = [0xff7190, 0xffcf44, 0xfff4d3, 0xc593fb, 0xe84b5f];
    const petal = own(new T.SphereGeometry(0.5, 7, 5));
    function bloom(x, y, z, s, col) {
      for (let j = 0; j < 6; j++) {
        const a = (j * PI) / 3;
        add(
          petal,
          col,
          x + 0.126 * s * sin(a),
          y + 0.114 * s * cos(a),
          z + 0.049 * s * cos(a),
          0.19 * s,
          0.255 * s,
          0.1 * s,
          0.41,
          0,
          -a,
        );
      }
      ball(0xfca82a, x, y + 0.018 * s, z + 0.075 * s, 0.17 * s, 0.17 * s, 0.124 * s);
    }
    function bouquet(x, y, z, s, col, bucket = jade) {
      shadow(x, z, s * 1.6, s * 1.4, y + 0.008);
      add(cone, bucket, x, y + 0.321 * s, z, 0.65 * s, 0.627 * s, 0.665 * s);
      for (const j of [0.12, 0.59]) cyl(brass, x, y + s * j, z, (j > 0.5 ? 0.69 : 0.538) * s, 0.046 * s);
      for (let n = 0; n < 7; n++) {
        const a = n * 2.4,
          r = n ? 0.359 * s : 0;
        const u = x + r * sin(a),
          v = z + r * cos(a),
          h = y + s * (n ? 0.96 + 0.14 * rand() : 1.35);
        ball(
          n % 2 ? leaf : 0x749832,
          x + (u - x) * 0.81,
          y + 0.737 * s,
          z + (v - z) * 0.77,
          0.24 * s,
          0.699 * s,
          0.261 * s,
          cos(a) * 0.82,
          0,
          -sin(a) * 0.82,
        );
        bloom(u, h, v, 0.91 * s, n % 4 === 1 ? milk : col);
      }
    }
    rug(tealRug, 0, 0.23, 4.22, 3.36);
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      box(leaf, 0.736 * sin(a), 2.55 + 0.653 * cos(a), -3.79, 0.428, 0.183, 0.171, 0, 0, -a);
      bloom(0.729 * sin(a), 2.55 + 0.64 * cos(a), -3.654, 0.77, colors[i % 5]);
    }
    cabinet(0, -3.389, 2.14, 0.787, 1.09);
    for (let i = -1; i <= 1; i++) jug(i * 0.61, 0.79, -3.46, 0.309, i ? jade : cream);
    inspect(0, -3.389, 2.14, 1.09, 3.23, '看花语', '雏菊 · 藏在心里的喜欢。');
    for (const s of [-1, 1]) {
      const x = 5.38 * s;
      for (let j = 0; j < 6; j++) {
        for (const a of [-1, 1])
          box(jade, x + (j - 2.5) * 0.414, 2.155, -3.902, 0.062, 2.48, 0.066, 0, 0, a * 0.32);
      }
      for (let j = -1; j <= 1; j++) {
        const u = x + j * 0.843,
          y = j ? 1.783 : 2.087;
        for (const a of [-1, 1]) cyl(beam, u + 0.185 * a, y + 0.82, -3.3, 0.024, 1.31, 0.237 * a);
        pot(u, y, -3.3, 0.55, cream, j ? 1 : 2);
        for (let i = 0; i < 7; i++)
          ball(
            i % 2 ? leaf : 0x94ad32,
            u + 0.25 * sin(i * 0.85),
            y + 0.26 - i * 0.137,
            -3.02,
            0.21,
            0.239,
            0.167,
            0,
            0,
            i,
          );
      }
      stand(x, -3.45, 2.61, 0.97, 0.61);
      for (let i = -1; i <= 1; i++) bouquet(x + i * 0.829, 0.67, -3.49, 0.72, colors[i + 1], i ? clay : jade);
      cabinet(s * 2.54, -3.44, 2.22, 0.78, 1);
      pot(s * 2.93, 0.78, -3.41, 0.54, cream, 1);
      lamp(s * 1.83, 0.78, -3.42, 0.87);
      await pause();
    }
    for (let j = 0; j < 2; j++) {
      const z = -0.96 + j * 1.059,
        y = 1.012 - j * 0.423;
      stand(-4.47, z, 4.12, 0.901, y);
      for (let i = 0; i < 5; i++)
        bouquet(-6.1 + 0.816 * i, y + 0.061, z, 0.812, colors[(i + 2 * j) % 5], j ? jade : cream);
      await pause();
    }
    inspect(-4.46, 0.06, 4.18, 1.92, 1.97, '赏花', '粉蔷薇上还挂着露珠。');
    table(4.18, -0.53, 3.97, 0.869, 1.38);
    flat(tealRug, 4.18, -0.53, 1.84, 1.32, 0.887);
    bouquet(5.62, 0.878, -0.64, 0.931, colors[3], clay);
    kettle(2.78, 0.876, -0.6, jade);
    for (let i = 0; i < 4; i++) {
      const x = 4 + i * 0.15;
      box(leaf, x, 0.924, -0.5, 0.042, 0.032, 0.74, 0, -0.61);
      bloom(x + 0.23, 0.99, -0.82, 0.67, colors[i]);
    }

    for (const s of [-1, 1]) {
      const x = 4.97 * s;
      stand(x, 2.59, 2.89, 0.98, 0.47);
      for (let i = -1; i <= 1; i++) pot(x + i * 0.944, 0.53, 2.58, 0.694, i ? clay : jade, i ? 2 : 1);
      lamp(s * 3.216, 0.008, 2.66, 1.45);
      block(s * 3.216, 2.66, 0.43, 0.43);
      inspect(x, 2.59, 2.9, 0.98, 1.94, '赏花', s > 0 ? '风信子开了。' : '花瓣上睡着一只蜜蜂。');
    }
    // Petals drift down around the workbench.
    const petals = own(new T.InstancedMesh(plane, basic({ color: 0xff98ab, side: T.DoubleSide }), 22));
    const pivot = new T.Object3D();
    petals.frustumCulled = false;
    world.add(petals);
    room.frame = (t) => {
      for (let j = 0; j < 22; j++) {
        pivot.position.set(
          (j % 2 ? 4 : -4) + 1.96 * sin(7 * j + t * 0.31),
          3.37 - ((j * 1.327 + t * 0.42) % 3.37),
          -2.23 + sin(t * 0.45 + j) * 1.81,
        );
        pivot.scale.set(0.086, 0.058, 1);
        pivot.rotation.set(j + t, t * 0.73, j + t * 1.7);
        pivot.updateMatrix();
        petals.setMatrixAt(j, pivot.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    };
  }
  await pause();
  if (woodshop) {
    room.focus = [-3, 1.71, -1.67, 0xffad45, 6];
    // Tool wall and oak counter on the left. Keep the centre aisle open.
    for (let j = 0; j < 11; j++) {
      box(j % 2 ? oak : wood, -4.96, 1.99 + j * 0.129, -3.87, 3.13, 0.119, 0.092);
    }
    for (let j = 0; j < 4; j++) {
      const x = -6.07 + j * 0.724;
      box(honey, x, 2.52, -3.72, 0.104, 0.93, 0.127, 0, 0, 0.17);
      box(j % 2 ? iron : cream, x - 0.069, 2.87, -3.69, 0.55, 0.237, 0.159, 0, 0, 0.15);
      ball(brass, x - 0.051, 2.89, -3.59, 0.106, 0.106, 0.09);
    }
    function duck(x, y, z, size) {
      ball(honey, x, y + 0.22 * size, z, 0.72 * size, 0.47 * size, 0.49 * size);
      ball(oak, x, y + 0.25 * size, z + 0.16 * size, 0.47 * size, 0.25 * size, 0.15 * size);
      ball(honey, x + 0.23 * size, y + 0.53 * size, z, 0.43 * size, 0.43 * size, 0.39 * size);
      ball(clay, x + 0.46 * size, y + 0.491 * size, z, 0.24 * size, 0.09 * size, 0.24 * size);
      ball(
        iron,
        x + 0.31 * size,
        y + 0.58 * size,
        z + 0.172 * size,
        0.063 * size,
        0.063 * size,
        0.063 * size,
      );
    }
    rack(5.21);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        const x = 4.23 + 0.636 * i,
          y = [0.81, 1.57, 2.3][j];
        if ((i + j) % 3 === 0) duck(x, y, -3.46, 0.61);
        else {
          cyl(j % 2 ? wood : honey, x, y + 0.197, -3.43, 0.37, 0.394);
          cyl(beam, x, y + 0.399, -3.43, 0.316, 0.016);
          add(handle, honey, x + 0.19, y + 0.21, -3.42, 0.22, 0.25, 0.13);
        }
      }
    stand(-3.62, -0.39, 4.72, 1.21, 0.94);
    for (const i of [-1, 1]) box(iron, -3.62 + 2.11 * i, 0.49, 0.264, 0.08, 0.86, 0.066);
    lamp(-5.58, 1, -0.22, 1.24);
    duck(-1.88, 1, -0.27, 0.91);
    cabinet(-5.09, -3.45, 2.87, 1.03, 0.94);
    for (let j = 0; j < 4; j++) box(j % 2 ? wood : honey, -5.06, 1.12 + j * 0.16, -3.42, 2.16, 0.154, 0.54);
    for (let i = -1; i <= 1; i++) {
      box(i ? oak : wood, i * 0.65, 0.85, -3.31, 0.54, 1.63, 0.48, 0, 0, i * 0.075);
      box(beam, i * 0.65, 0.65, -3.01, 0.64, 0.11, 0.14);
    }
    block(0, -3.31, 2.12, 0.79);
    await pause();
    // Miniature of the farmhouse. This is the in-world catalogue.
    table(3.56, 0.19, 3.87, 1.01, 2.09);
    flat(leaf, 3.55, 0.14, 3.26, 1.67, 1.024);
    box(cream, 3.52, 1.464, 0.14, 1.83, 0.843, 1.07);
    box(beam, 3.51, 1.32, 0.702, 0.373, 0.59, 0.079);
    for (const side of [-1, 1]) {
      box(clay, 3.52, 2.083, 0.14 + side * 0.352, 2.1, 0.112, 0.866, 0.53 * side);
      box(jade, 3.52 + side * 0.563, 1.47, 0.702, 0.321, 0.34, 0.081);
      pot(3.52 + side * 1.32, 1.04, 0.15, 0.367, jade, 2);
    }
    box(iron, 2.96, 2.19, 0.04, 0.211, 0.656, 0.216);
    inspect(3.56, 0.19, 3.87, 2.09, 2.53, '查看模型', k.manageHome);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4 - j; i++) {
        const x = -5.87 + i * 0.61 + j * 0.305,
          y = 0.309 + j * 0.54;
        add(tube, beam, x, y, 2.52, 0.61, 1.88, 0.61, PI / 2);
        add(tube, honey, x, y, 3.474, 0.52, 0.033, 0.52, PI / 2);
        add(tube, oak, x, y, 3.493, 0.257, 0.023, 0.257, PI / 2);
      }
    block(-4.94, 2.52, 2.46, 1.88);
    for (const x of [2.94, 4.43, 5.87]) stool(x, 3.04);
    inspect(5.21, -3.51, 2.71, 0.95, 3.06, '看木雕', '每只小鸭的翅膀上，都藏着一圈年轮。');
    addKeeper(k, room, -3.37, -1.91, [-3.62, -0.39, 4.87, 1.35, 1.63]);
  }
  if (tea) {
    room.focus = [3.5, 1.93, -1.17, 0xffac54, 6.7];
    const paper = basic({ color: 0xff9a67 });
    for (const x of [-5.72, -3.84, -0.98, 0.98, 3.84, 5.72]) {
      const y = 2.52 + 0.261 * cos(2 * x);
      cyl(beam, x, 3.21, -2.91, 0.038, 1.21);
      ball(paper, x, y, -2.91, 0.536, 0.86, 0.536);
      for (const side of [-1, 1]) cyl(beam, x, y + side * 0.391, -2.91, 0.36, 0.072);
      for (let j = -2; j <= 2; j++) cyl(clay, x, y + j * 0.096, -2.91, 0.547 - 0.019 * j * j, 0.017);
      cyl(brass, x, y - 0.57, -2.91, 0.043, 0.27);
      glow(x, y, -2.65, 1.57, 0xff7f3b, 0.46);
    }
    function cup(x, y, z) {
      add(cone, cream, x, y + 0.108, z, 0.29, 0.2, 0.29);
      cyl(wood, x, y + 0.211, z, 0.23, 0.018);
      cyl(jade, x, y + 0.06, z, 0.232, 0.036);
    }
    for (const side of [-1, 1]) {
      const x = side * 5.29;
      rack(x);
      for (let j = 0; j < 3; j++)
        for (let i = -1; i <= 1; i++) {
          const u = x + i * 0.746,
            y = [0.812, 1.57, 2.3][j],
            m = [clay, jade, cream][(i + j + 1) % 3];
          ball(m, u, y + 0.249, -3.49, 0.57, 0.488, 0.49);
          cyl(brass, u, y + 0.474, -3.49, 0.29, 0.067);
          ball(cream, u, y + 0.226, -3.273, 0.192, 0.2, 0.052);
        }
    }
    stand(3.91, -0.59, 4.46, 1.21, 0.91);
    flat(scarlet, 3.91, -0.59, 4.28, 1.16, 0.986);
    lamp(5.69, 1, -0.64);
    kettle(2.34, 1, -0.57, iron);
    for (let j = 0; j < 3; j++) cup(4.28 + j * 0.411, 1, -0.65);
    cyl(cream, 3.32, 1.04, -0.53, 0.811, 0.075);
    for (let j = 0; j < 5; j++)
      ball(
        j % 2 ? 0xf3afa0 : cream,
        3.32 + 0.24 * cos(j * 1.257),
        1.176,
        -0.53 + 0.24 * sin(j * 1.257),
        0.24,
        0.24,
        0.24,
      );
    for (const x of [-0.44, 0.44]) {
      pot(x, 0, -3.21, 0.73, jade, 1);
      block(x, -3.21, 0.78, 0.74);
    }
    await pause();
    for (const [x, z] of [
      [-3.69, -1.49],
      [-3.69, 2.03],
      [3.93, 2.19],
    ]) {
      for (let i = -1; i <= 1; i++) {
        flat(i ? 0xceb77b : 0xe3c58a, x + i * 1.37, z, 1.349, 2.56, 0.011);
        for (const side of [-1, 1]) box(jade, x + i * 1.37 + side * 0.656, 0.018, z, 0.052, 0.028, 2.56);
      }
      table(x, z, 1.77, 0.55, 1.14);
      flat(tealRug, x, z, 1.73, 1.09, 0.559);
      kettle(x, 0.574, z - 0.098, jade);
      for (const side of [-1, 1]) {
        cup(x + side * 0.606, 0.574, z + 0.121);
        box(0x813c57, x + side * 1.43, 0.122, z, 1, 0.216, 0.98);
        box(clay, x + side * 1.43, 0.219, z, 0.91, 0.073, 0.89);
      }
      inspect(x, z, 1.79, 1.14, 1.13, '品茶', '茶香先淡后甜，杯底还剩两朵桂花。');
    }
    const steam = Array.from({ length: 7 }, (_, i) => glow(2.08, 1.53, -0.57, 0.27, 0xfff4d6, 0.3));
    room.frame = (t) =>
      steam.forEach((v, i) => {
        const p = (t * 0.67 + i / 7) % 1;
        v.position.set(2.08 + 0.1 * sin(p * 6 + t), 1.48 + p * 0.93, -0.57);
        v.scale.setScalar(0.24 + p * 0.42);
        v.material.opacity = (1 - p) * 0.43;
      });
    addKeeper(k, room, 3.85, -2.09, [3.91, -0.59, 4.61, 1.35, 1.71]);
  }
  if (smithy) {
    const steel = 0x526277,
      soot = 0x332f38,
      copper = 0xc86238;
    room.focus = [3.68, 1.31, -1.62, 0xff7422, 6.3];
    room.lamps = [
      [-3.46, 2.22, -1.95, 0xffb459, 5.5],
      [5.44, 2, 2, 0xf49b56, 4.5],
      [0, 2, 1.9, 0xffd197, 6],
    ];
    // A stone apron extends beyond the furnace to the quenching tub.
    const flags = surface(
      paint(360, 300, (c, B) => {
        B(0, 0, 360, 300, '#443c41');
        for (let j = 0; j < 10; j++)
          for (let i = -1; i < 8; i++)
            B(i * 45 + (j % 2) * 22, j * 30, 43, 28, choose(['#746462', '#756768', '#70646b', '#665e61']));
        for (let i = 0; i < 2800; i++) B(rand() * 360, rand() * 300, 2, 1, '#2d1f2138');
      }),
    );
    flat(flags, 3.69, -0.63, 6.37, 6.42, 0.014);
    const fx = 3.64;
    block(fx, -2.98, 3.66, 2.14);
    shadow(fx, -2.52, 5.54, 3.51);
    box(soot, fx, 1.77, -3.23, 3.43, 3.51, 1.18);
    for (let r = 0; r < 12; r++) {
      const n = r % 2 ? 5 : 6;
      for (let j = 0; j < n; j++) {
        const dx = ((j + 0.5) / n - 0.5) * 3.56;
        if (r > 1 && r < 7 && Math.abs(dx) < 1.08) continue;
        box(
          choose([0xa05238, 0x813b2c, 0x954733, 0x884432]),
          fx + dx,
          0.15 + r * 0.295,
          -2.69,
          3.56 / n - 0.02,
          0.283,
          0.81,
        );
      }
    }
    for (const y of [0.49, 2.39, 3.59]) box(soot, fx, y, -2.78, 3.84, 0.157, 1.32);
    for (let j = -6; j <= 6; j++) {
      const a = (j * PI) / 13;
      box(j ? steel : brass, fx + 1.21 * sin(a), 1.01 + 1.17 * cos(a), -2.17, 0.285, 0.39, 0.31, 0, 0, -a);
    }
    box(soot, fx, 0.49, -2.12, 3.71, 0.23, 0.86);
    const coals = basic({ color: 0xfc5118 }),
      hot = basic({ color: 0xffc548 });
    box(coals, fx, 0.64, -2.15, 2.02, 0.098, 0.76);
    for (let j = 0; j < 23; j++)
      ball(j % 3 ? soot : hot, fx + rand() * 1.93 - 0.96, 0.7, -2.32 + rand() * 0.51, 0.25, 0.19, 0.26);
    const flames = Array.from({ length: 13 }, (_, j) => {
      const o = new T.Mesh(sphere, j % 2 ? coals : hot);
      o.position.set(fx + (j - 6) * 0.133, 1, j % 2 ? -2.41 : -2.23);
      world.add(o);
      return o;
    });
    const bloom = glow(fx, 1.08, -1.93, 3.89, 0xff6c1a, 0.64);
    room.frame = (t, mood, hearth) => {
      const pulse = sin(t * 7) * 0.44 + sin(t * 12) * 0.22;
      hearth.intensity = 7.8 + pulse;
      bloom.material.opacity = 0.66 + pulse * 0.075;
      flames.forEach((o, j) => {
        const h = (j % 2 ? 0.83 : 0.41) * (1 - Math.abs(j - 6) * 0.08) + 0.16 * sin(8 * t + j);
        o.scale.set(0.31, h, 0.24);
        o.rotation.z = 0.16 * sin(5 * t + j);
        o.position.y = 0.66 + 0.46 * h;
      });
    };
    await pause();
    // Anvil, tongs, quenching tub and spare billets.
    const ax = 2.53;
    block(ax, 0.28, 1.94, 1.15);
    shadow(ax, 0.28, 3.2, 2.08);
    cyl(beam, ax, 0.34, 0.28, 1.19, 0.68);
    for (const y of [0.13, 0.55]) cyl(iron, ax, y, 0.28, 1.23, 0.095);
    box(steel, ax, 0.76, 0.28, 1.09, 0.16, 0.74);
    box(soot, ax, 0.99, 0.28, 0.66, 0.38, 0.58);
    box(steel, ax, 1.23, 0.28, 1.34, 0.26, 0.64);
    box(0x97a0a8, ax, 1.38, 0.28, 1.35, 0.05, 0.64);
    for (let j = 0; j < 8; j++)
      cyl(steel, ax - 0.71 - j * 0.07, 1.22 + j * 0.02, 0.28, 0.35 - j * 0.04, 0.084, PI / 2);
    box(hot, ax, 1.43, 0.28, 0.74, 0.053, 0.125, 0, 0.29);
    for (const s of [-1, 1]) box(iron, ax + 0.52, 1.46, 0.15 + s * 0.057, 0.84, 0.036, 0.061, 0, s * 0.21);
    shadow(5.42, 0.76, 2.72, 2.14);
    block(5.42, 0.76, 1.56, 1.56);
    cyl(oak, 5.42, 0.45, 0.76, 1.55, 0.9);
    for (const y of [0.15, 0.74]) cyl(iron, 5.42, y, 0.76, 1.59, 0.126);
    cyl(0x54878d, 5.42, 0.904, 0.76, 1.37, 0.02);
    for (let i = 0; i < 4; i++) box(0xb9e9cf, 5.13 + i * 0.15, 0.92, 0.46 + i * 0.17, 0.18, 0.01, 0.04);
    rack(-5.31);
    for (const [r, col] of [copper, steel, brass].entries())
      for (let i = 0; i < 5; i++)
        box(
          col,
          -6.15 + (i % 3) * 0.79 + (i > 2 ? 0.39 : 0),
          [0.89, 1.68, 2.41][r] + (i > 2 ? 0.22 : 0),
          -3.49,
          0.72,
          0.21,
          0.48,
        );
    box(beam, -2.54, 2.15, -3.72, 2.55, 1.62, 0.23);
    for (let i = 0; i < 4; i++) {
      const x = -3.38 + 0.61 * i;
      cyl(honey, x, 2.07, -3.48, 0.109, 1.02, 0.19);
      box(
        i % 2 ? iron : steel,
        x - 0.095,
        2.56,
        -3.48,
        i % 2 ? 0.48 : 0.66,
        i % 2 ? 0.35 : 0.19,
        0.27,
        0,
        0,
        0.19,
      );
    }
    stand(-2.53, -0.44, 4.68, 1.19, 0.931);
    lamp(-4.41, 0.99, -0.46, 1.05);
    book(-3.51, 0.994, -0.42);
    for (let i = 0; i < 5; i++) {
      const x = -5.44 + 0.39 * (i % 3) + (i > 2 ? 0.195 : 0),
        y = 0.21 + Math.floor(i / 3) * 0.34;
      add(tube, wood, x, y, 1.96, 0.37, 1.36, 0.37, PI / 2);
      add(tube, honey, x, y, 2.65, 0.29, 0.02, 0.29, PI / 2);
    }
    block(-5.05, 1.96, 1.18, 1.42);
    addKeeper(k, room, -2.51, -1.86, [-2.53, -0.44, 4.8, 1.32, 1.69]);
    cyl(copper, -1.16, 1.177, -0.4, 0.418, 0.36);
    for (const y of [1.047, 1.349]) cyl(brass, -1.16, y, -0.4, 0.434, 0.034);
    cyl(beam, -1.16, 1.371, -0.4, 0.34, 0.011);
    cyl(copper, -1.445, 1.246, -0.4, 0.071, 0.387, 0.96);
    cyl(brass, -1.605, 1.352, -0.4, 0.165, 0.065, 0.96);
    for (let i = 0; i < 8; i++) {
      const angle = (PI * (i + 0.5)) / 8;
      cyl(brass, -1.16 + 0.162 * cos(angle), 1.35 + 0.162 * sin(angle), -0.4, 0.034, 0.073, angle);
    }
  }
  if (id === 'hall') {
    // The clock shares the in-game minute and hour with the tower outside.
    const gold = 0xffca64;
    rack(-5.38);
    rack(5.38);
    for (const x of [-5.38, 5.38])
      for (const y of [0.8, 1.564, 2.298]) {
        books(x - 1.1, y, -3.453, 11);
        if (y === 0.8) jug(x + 0.811, y, -3.446, 0.568, jade);
        else
          for (let j = 0; j < 3; j++)
            box(j % 2 ? cream : navy, x + 0.846, y + 0.086 + j * 0.14, -3.53, 0.48, 0.131, 0.51);
      }
    inspect(-5.38, -3.48, 2.65, 1, 3.14, '翻阅', '镇志 · 木桥修于三十年前的春天。');
    inspect(5.38, -3.48, 2.65, 1, 3.14, '翻阅', '旧相册里，桃树才一人高。');
    box(beam, 0, 1.6, -3.71, 1.53, 3.19, 0.58);
    box(navy, 0, 1.42, -3.391, 1.19, 2.43, 0.12);
    for (const s of [-1, 1]) {
      cyl(honey, 0.683 * s, 1.659, -3.267, 0.13, 2.81);
      ball(gold, s * 0.743, 3.28, -3.324, 0.184, 0.228, 0.184);
    }
    box(oak, 0, 3.161, -3.511, 1.89, 0.148, 0.784);
    box(wood, 0, 0.35, -3.49, 1.89, 0.696, 0.849);
    block(0, -3.48, 1.91, 0.91);
    add(tube, brass, 0, 2.385, -3.215, 1.46, 0.131, 1.46, PI / 2);
    const dial = surface(
      paint(192, 192, (c, B, O) => {
        B(0, 0, 192, 192, '#6c3e25');
        O(96, 96, 94, 94, '#ffcb65');
        O(96, 96, 87, 87, '#fff3c7');
        for (let i = 0; i < 60; i++) {
          const a = (i * PI) / 30,
            r = i % 5 ? 1.2 : 3.8;
          O(96 + 76 * sin(a), 96 + 76 * cos(a), r, r, '#433142');
        }
      }),
    );
    add(plane, dial, 0, 2.385, -3.128, 1.294, 1.294, 1);
    const clockHands = [0.316, 0.459].map((h, i) => {
      const m = new T.Mesh(cube, basic({ color: edge }));
      world.add(m);
      m.scale.set(i ? 0.033 : 0.055, h, 0.028);
      return m;
    });
    room.lighting = (minutes) =>
      clockHands.forEach((m, i) => {
        const a = (minutes * 2 * PI) / (i ? 60 : 720),
          r = m.scale.y / 2;
        m.position.set(r * sin(a), 2.385 + r * cos(a), -3.08 + i * 0.034);
        m.rotation.z = -a;
      });
    const pendulum = new T.Mesh(sphere, own(new T.MeshLambertMaterial({ color: gold }))),
      rod = new T.Mesh(cube, pendulum.material);
    world.add(rod, pendulum);
    rod.scale.set(0.05, 0.729, 0.04);
    pendulum.scale.set(0.357, 0.357, 0.106);
    room.frame = (t) => {
      const a = 0.47 * sin(t * PI);
      rod.rotation.z = a;
      rod.position.set(0.366 * sin(a), 1.74 - 0.366 * cos(a), -3.213);
      pendulum.position.set(0.73 * sin(a), 1.74 - 0.73 * cos(a), -3.198);
    };
    inspect(0, -3.48, 1.89, 1.14, 3.3, '听钟', '滴答，滴答。');
    for (const s of [-1, 1]) {
      cabinet(2.613 * s, -3.51, 2.19, 0.845, 0.994);
      lamp(2.02 * s, 0.847, -3.454, 0.98);
      pot(3.186 * s, 0.85, -3.476, 0.492, jade, 2);
    }
    await pause();
    rug(scarlet, 0, 0.39, 3.45, 4.3);
    stand(0, -1.071, 5.39, 1.13, 0.931);
    box(navy, 0, 0.535, -0.458, 2.23, 0.72, 0.065);
    for (const a of [-1, 1]) box(brass, a * 0.99, 0.532, -0.415, 0.034, 0.68, 0.038);
    for (let j = 0; j < 5; j++)
      ball(
        gold,
        0.158 * sin(j * 1.257),
        0.532 + 0.158 * cos(j * 1.257),
        -0.401,
        0.177,
        0.28,
        0.05,
        0,
        0,
        -j * 1.257,
      );
    book(0, 0.994, -1.12);
    for (const s of [-1, 1]) {
      lamp(2.28 * s, 0.996, -1.08, 1.113);
      for (let j = 0; j < 3; j++)
        box(j % 2 ? clay : navy, 1.46 * s, 1.052 + j * 0.124, -1.156, 0.71, 0.112, 0.48, 0, 0.114 * j);
    }
    for (const s of [-1, 1]) {
      const x = 4.81 * s;
      table(x, 1.641, 2.747, 0.804, 1.366);
      stool(x, 2.745);
      vase(x - 0.89, 0.812, 1.423, 0.82);
      book(x, 0.82, 1.65);
      lamp(x + 0.977, 0.811, 1.54, 0.96);
      inspect(x, 1.641, 2.75, 1.41, 1.46, '阅读', s < 0 ? '溪桥西边，桃溪牧场。' : '春日花市，欢迎来访。');
      for (let j = -1; j <= 1; j++) {
        const a = x + j * 0.84;
        box(wood, a, 0.586, -1.092, 0.08, 1.17, 0.11);
        box(wood, a + 0.483, 0.586, -1.092, 0.08, 1.17, 0.11);
      }
      box(wood, x, 1.32, -1.092, 2.679, 1.54, 0.104);
      block(x, -1.092, 2.73, 0.357);
    }
    panel(
      -4.81,
      1.32,
      -0.994,
      2.48,
      1.391,
      paint(240, 132, (c, B, O, P) => {
        B(0, 0, 240, 132, '#c9c986');
        for (let j = 0; j < 90; j++)
          O(rand() * 240, rand() * 132, 5, 4, choose(['#a7b266', '#849959', '#d99a74']));
        P([62, 0, 84, 0, 66, 46, 78, 92, 47, 132, 23, 132, 52, 86, 45, 57], '#65adaf');
        B(7, 62, 228, 12, '#f1d49a');
        B(42, 58, 40, 19, '#98633d');
        for (let j = 0; j < 3; j++) {
          const a = 103 + j * 46;
          B(a, 32, 24, 22, '#fff0bd');
          P([a - 4, 34, a + 13, 19, a + 29, 34], '#af4b3b');
        }
        O(161, 89, 21, 20, '#edd492');
        O(161, 89, 13, 13, '#68a8a1');
      }),
    );
    panel(
      4.81,
      1.32,
      -0.994,
      2.48,
      1.391,
      paint(240, 132, (c, B, O) => {
        B(0, 0, 240, 132, '#895434');
        for (let j = 0; j < 5; j++) {
          const x = 9 + j * 45,
            y = 9 + rand() * 27;
          B(x, y, 40, 76, j % 2 ? '#ffe7a1' : '#fff4cd');
          for (let i = 0; i < 6; i++) B(x + 6, y + 16 + 8 * i, 12 + rand() * 17, 2, '#956853');
          O(x + 20, y + 5, 4, 4, '#9f3325');
        }
      }),
    );
    inspect(-4.81, -1.09, 2.72, 0.42, 2.14, '看地图', '旧地图上，桃溪还拐了个大弯。');
    inspect(4.81, -1.09, 2.72, 0.42, 2.14, '读公告', '今日集市 · 喷泉广场');
  }
  if (flower) addKeeper(k, room, 3.61, -2.035, [4.18, -0.53, 3.97, 1.38, 1.86]);
  return room;
}

// A single instanced draw for a shopkeeper. Hands, face and accessories move with the greeting.
function addKeeper({ T, world, own, sphere, block, shadow, id }, room, x, z, counter) {
  const baker = id === 'bakery',
    seeds = id === 'seedshop',
    smith = id === 'smithy',
    carpenter = id === 'woodshop',
    host = id === 'teahouse',
    scale = 1.15;
  const body = [x, z, 1, 0.71, host || carpenter ? 2.04 : 1.88];
  const person = { merchant: id, x, z, height: body[4] + 0.04, wave: -10, targets: [body, counter] };
  for (const box of person.targets)
    room.objects.push({
      person,
      box,
      merchant: true,
      workshop: smith,
      label: smith ? '高杉晋助 · 打造' : '店主',
    });
  block(x, z, 0.56, 0.46);
  shadow(x, z, 1.4, 0.91);
  const mesh = own(new T.InstancedMesh(sphere, own(new T.MeshLambertMaterial()), 64));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  world.add(mesh);
  const pivot = new T.Object3D(),
    tint = new T.Color();
  // Hair, kimono and collar colours for each shop, keyed by the persistent shop id.
  const [hair, cloth, trim] = {
    seedshop: [0x211d35, 0x2b5190, 0xf9eed4],
    bakery: [0x693024, 0xffa1ac, 0xbb2948],
    woodshop: [0x52271c, 0xbc292e, 0x191c30],
    florist: [0x9675c2, 0xeaf3ff, 0x4b289f],
    teahouse: [0x2d2635, 0x414451, 0xcab88f],
    smithy: [0x332241, 0x652e78, 0xf6ba52],
  }[id];
  const skin = 0xffc292,
    ivory = 0xfff1ce,
    ink = 0x251b29;
  const { sin, cos } = Math;
  let count,
    painted = false;
  function piece(color, dx, y, dz, w, h, d, a = 0) {
    pivot.position.set(x + dx * scale, y * scale, z + dz * scale);
    pivot.rotation.set(0, 0, a);
    pivot.scale.set(w * scale, h * scale, d * scale);
    pivot.updateMatrix();
    mesh.setMatrixAt(count, pivot.matrix);
    if (!painted) mesh.setColorAt(count, tint.set(color));
    count++;
  }
  function pose(t) {
    count = 0;
    const since = performance.now() / 1000 - person.wave;
    const greet = Math.max(0, Math.min(1, 4 * since, 4 * (1.45 - since)));
    const y = 1.035 + 0.018 * sin(2.63 * t) - 0.042 * greet;
    const eye = 0.119 * (1 - 0.935 * Math.pow(Math.max(0, cos(t * 1.28)), 94));
    for (const s of [-1, 1]) piece(0x4c2822, 0.128 * s, 0.131, 0.055, 0.224, 0.26, 0.289);
    piece(cloth, 0, y - 0.483, 0, 0.605, 0.726, 0.476);
    for (const s of [-1, 1]) piece(trim, s * 0.075, y - 0.416, 0.217, 0.089, 0.411, 0.094, -s * 0.586);
    piece(trim, 0, y - 0.582, 0.134, 0.543, 0.127, 0.197);
    piece(hair, 0, y + 0.111, -0.066, 0.842, 0.814, 0.756);
    piece(skin, 0, y, 0.082, 0.754, 0.664, 0.644);
    for (const s of [-1, 1]) {
      const f = s > 0 ? greet : 0;
      piece(
        cloth,
        s * (0.276 + 0.102 * f),
        y - 0.415 + 0.129 * f,
        0.073,
        0.197,
        0.357,
        0.23,
        s * (0.25 + f * 1.05),
      );
      piece(
        skin,
        s * (0.317 + (0.173 + 0.047 * sin(18 * since)) * f),
        y - 0.56 + 0.424 * f,
        0.195,
        0.175,
        0.19,
        0.18,
      );
      piece(hair, 0.249 * s, y + 0.209, 0.267, 0.292, 0.262, 0.221, s * 0.524);
      piece(0x301a24, 0.132 * s, y + 0.028, 0.388, 0.073, eye, 0.052);
      piece(0xfff7cb, 0.132 * s, y + 0.04 + eye * 0.17, 0.414, 0.023, 0.27 * eye, 0.012);
      piece(0xec8064, 0.216 * s, y - 0.055, 0.342, 0.102, 0.054, 0.05);
    }
    piece(host ? 0x9c2439 : 0x762b27, 0, y - 0.095, 0.397, host ? 0.126 : 0.085, 0.03 + 0.039 * greet, 0.026);
    // Hair silhouettes stay above the counter even in the smallest shops.
    if (carpenter) {
      for (let j = -3; j <= 3; j++) {
        piece(hair, j * 0.117, y + 0.398 - 0.02 * j * j, 0.137, 0.27, 0.314, 0.42);
        piece(hair, j * 0.106 + 0.018, y + 0.285 - 0.011 * j * j, 0.302, 0.194, 0.202, 0.182);
      }
      for (const s of [-1, 1]) {
        piece(hair, 0.384 * s, y + 0.112, 0.117, 0.202, 0.325, 0.273);
        piece(ink, 0.158 * s, y + 0.041, 0.413, 0.312, 0.208, 0.084, s * 0.095);
        piece(0x98593e, 0.158 * s, y + 0.041, 0.444, 0.255, 0.155, 0.041, s * 0.095);
        piece(0xf2b676, 0.2 * s, y + 0.069, 0.463, 0.079, 0.023, 0.012, 0.44);
      }
      piece(ink, 0, y + 0.05, 0.421, 0.139, 0.03, 0.045);
      piece(ink, 0, y - 0.275, 0.258, 0.639, 0.174, 0.25);
    } else if (smith) {
      // Left eye bandage and gold butterfly embroidery.
      piece(ivory, 0.112, y + 0.073, 0.397, 0.52, 0.137, 0.042, 0.16);
      piece(ivory, 0.151, y - 0.011, 0.394, 0.35, 0.122, 0.047, 0.14);
      piece(hair, -0.17, y + 0.314, 0.258, 0.521, 0.236, 0.221, 0.34);
      for (let j = -1; j <= 3; j++)
        piece(hair, 0.082 * j, y + 0.242 - 0.026 * j, 0.36, 0.133, 0.369, 0.109, 0.432);
      for (const s of [-1, 1]) {
        piece(trim, -0.14 + 0.04 * s, y - 0.406, 0.26, 0.089, 0.134, 0.045, s * -0.67);
        piece(trim, -0.14 + 0.03 * s, y - 0.48, 0.26, 0.068, 0.076, 0.033, s * 0.64);
      }
    } else if (host) {
      piece(hair, 0, y + 0.454, -0.124, 0.573, 0.431, 0.538);
      piece(hair, -0.059, y + 0.318, 0.213, 0.66, 0.261, 0.289, 0.17);
      piece(0xe2b555, 0.075, y + 0.461, 0.114, 0.732, 0.044, 0.059, -0.21);
      piece(0xac3438, 0.409, y + 0.39, 0.115, 0.104, 0.101, 0.102);
      for (const s of [-1, 1]) {
        piece(ink, 0.155 * s, y + 0.139, 0.364, 0.186, 0.028, 0.042, s * 0.19);
        piece(0xbb7056, s * 0.21, y - 0.074, 0.356, 0.017, 0.094, 0.026, s * 0.54);
      }
    } else if (baker) {
      piece(hair, 0.348, y + 0.363, -0.132, 0.345, 0.407, 0.412);
      piece(hair, 0.389, y + 0.136, -0.191, 0.241, 0.517, 0.288, 0.26);
      piece(cloth, 0.314, y + 0.397, 0.072, 0.247, 0.157, 0.2, 0.46);
      piece(hair, -0.073, y + 0.304, 0.297, 0.526, 0.214, 0.191, 0.279);
      for (const s of [-1, 1]) piece(hair, 0.331 * s, y + 0.049, 0.155, 0.092, 0.469, 0.11, 0.13 * s);
      for (let j = 0; j < 5; j++)
        piece(
          ivory,
          -0.204 + 0.052 * cos(1.257 * j),
          y - 0.49 + 0.052 * sin(1.257 * j),
          0.179,
          0.062,
          0.07,
          0.055,
        );
    } else {
      piece(hair, 0, y - 0.057, -0.179, 0.831, 1.19, 0.559);
      for (const s of [-1, 1]) {
        piece(hair, s * 0.371, y - 0.156, 0.102, 0.145, 0.799, 0.193, s * 0.109);
        piece(hair, s * 0.152, y + 0.277, 0.29, 0.344, 0.182, 0.164, s * 0.306);
      }
      if (seeds) {
        piece(hair, -0.052, y + 0.19, 0.366, 0.072, 0.282, 0.072, -0.19);
        piece(ivory, -0.229, y - 0.403, 0.172, 0.183, 0.401, 0.124, 0.37);
      } else {
        for (let j = -2; j <= 2; j++) piece(hair, j * 0.092, y + 0.244, 0.333, 0.137, 0.223, 0.115, -0.266);
        piece(trim, 0, y - 0.251, 0.283, 0.682, 0.23, 0.247);
        const frame = 0xc11e4d;
        for (const s of [-1, 1]) {
          for (const k of [-1, 1]) {
            piece(frame, s * 0.151, y + 0.026 + k * 0.074, 0.427, 0.293, 0.029, 0.027);
            piece(frame, s * 0.151 + k * 0.132, y + 0.026, 0.427, 0.028, 0.168, 0.028);
          }
          piece(frame, s * 0.291, y + 0.035, 0.296, 0.036, 0.035, 0.296);
        }
        piece(frame, 0, y + 0.048, 0.428, 0.087, 0.029, 0.029);
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    painted = true;
  }
  pose(0);
  const animate = room.frame;
  room.frame = (t, ...args) => {
    animate?.(t, ...args);
    pose(t);
  };
}
