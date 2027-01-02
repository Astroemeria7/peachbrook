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
    flower = id === 'florist',
    accent = bakery ? clay : flower ? jade : navy;
  const room = {
    name: bakery ? '面包房' : flower ? '花舍' : '公所',
    help: '沿红毯出门',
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
  function sign(x, y, z, w, title, detail) {
    panel(
      x,
      y,
      z,
      w,
      0.86,
      paint(288, 108, (c, B, O) => {
        B(0, 0, 288, 108, flower ? '#174743' : bakery ? '#44382d' : '#2c3956');
        c.textAlign = 'center';
        c.fillStyle = '#ffe3a6';
        c.font = 'bold 35px serif';
        c.fillText(title, 144, 47);
        c.font = '22px serif';
        c.fillStyle = '#fff7db';
        c.fillText(detail, 144, 86);
        for (const a of [16, 272]) for (const b of [15, 93]) O(a, b, 4, 4, '#e0b560');
      }),
    );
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
    sign(0, 2.68, -3.013, 2.27, '麦香面包房', '蜂蜜面包 · 桃子派');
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
    sign(0, 1.56, -3.538, 1.97, '春芽花舍', '今日花语 · 雏菊');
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
    // A hammered copper sample sits beside the town clerk's ledger.
    const copper = 0xcb642c;
    cyl(copper, -0.76, 1.177, -0.98, 0.418, 0.36);
    for (const y of [1.047, 1.349]) cyl(brass, -0.76, y, -0.98, 0.434, 0.034);
    cyl(beam, -0.76, 1.371, -0.98, 0.34, 0.011);
    cyl(copper, -1.045, 1.246, -0.98, 0.071, 0.387, 0.96);
    cyl(brass, -1.205, 1.352, -0.98, 0.165, 0.065, 0.96);
    for (let i = 0; i < 8; i++) {
      const angle = (PI * (i + 0.5)) / 8;
      cyl(brass, -0.76 + 0.162 * cos(angle), 1.35 + 0.162 * sin(angle), -0.98, 0.034, 0.073, angle);
    }
    room.objects.push({ box: [0, -1.071, 5.39, 1.19, 1.62], label: '农具工坊', workshop: true });
    room.help = '柜台打造农具 · 沿红毯出门';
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
    inspect(-4.81, -1.09, 2.72, 0.42, 2.14, '看地图', '西边是面包房，东边是花舍。');
    inspect(4.81, -1.09, 2.72, 0.42, 2.14, '读公告', '今日集市 · 喷泉广场');
  }
  if (flower) addKeeper(k, room, 3.61, -2.035, [4.18, -0.53, 3.97, 1.38, 1.86]);
  return room;
}

// A single instanced draw for a shopkeeper. Hands, face and accessories move with the greeting.
function addKeeper({ T, world, own, sphere, block, shadow, id }, room, x, z, counter) {
  const baker = id === 'bakery',
    scale = 1.15;
  const body = [x, z, 1, 0.71, baker ? 2.08 : 1.88];
  const person = { merchant: id, baker, x, z, height: body[4] + 0.04, wave: -10, targets: [body, counter] };
  for (const box of person.targets) room.objects.push({ person, box, merchant: true, label: '店主' });
  block(x, z, 0.56, 0.46);
  shadow(x, z, 1.4, 0.91);
  const mesh = own(new T.InstancedMesh(sphere, own(new T.MeshLambertMaterial()), 64));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  world.add(mesh);
  const pivot = new T.Object3D(),
    tint = new T.Color();
  const hair = baker ? 0x8b4123 : 0x532f31,
    cloth = baker ? 0xb13e2c : 0x267d73,
    skin = 0xffbe89,
    ivory = 0xfff1ce;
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
    piece(ivory, 0, y - 0.511, 0.147, 0.432, 0.496, 0.242);
    piece(hair, 0, y + 0.111, -0.066, 0.842, 0.814, 0.756);
    piece(skin, 0, y, 0.082, 0.754, 0.664, 0.644);
    for (const s of [-1, 1]) {
      const f = s > 0 ? greet : 0;
      piece(
        ivory,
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
      if (!baker) {
        for (let j = 0; j < 3; j++)
          piece(hair, s * (0.36 - 0.022 * j), y + 0.061 - 0.146 * j, 0.093, 0.181 - j * 0.026, 0.224, 0.236);
        piece(0xffbf39, s * 0.316, y - 0.282, 0.111, 0.137, 0.08, 0.156);
      }
    }
    piece(0x762b27, 0, y - 0.083, 0.397, 0.085, 0.026 + 0.039 * greet, 0.026);
    piece(hair, -0.031, y + 0.284, 0.276, 0.474, 0.201, 0.251, 0.206);
    if (baker) {
      piece(ivory, 0, y + 0.367, 0, 0.873, 0.262, 0.755);
      for (let i = -1; i <= 1; i++)
        piece(0xfff4db, i * 0.24, y + 0.535 - 0.05 * Math.abs(i), 0, 0.475, 0.441, 0.624);
      piece(cloth, 0, y - 0.311, 0.247, 0.255, 0.106, 0.102);
    } else {
      piece(hair, 0, y + 0.317, 0, 0.779, 0.38, 0.709);
      for (let i = -2; i <= 2; i++) {
        const dx = i * 0.143,
          dy = y + 0.419 - 0.024 * i * i;
        for (let j = 0; j < 5; j++)
          piece(
            i % 2 ? 0xff838e : ivory,
            dx + 0.056 * cos(j * 1.257),
            dy + 0.056 * sin(j * 1.257),
            0.28,
            0.091,
            0.096,
            0.096,
          );
        piece(0xfaa934, dx, dy, 0.327, 0.081, 0.081, 0.073);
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
