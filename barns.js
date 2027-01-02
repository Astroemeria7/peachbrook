// All three interiors use the same door and timber shell. Each one has its own floor plan.
export async function furnishBarn(k) {
  const {
    barn,
    pause,
    add,
    box,
    cyl,
    ball,
    handle,
    block,
    lamp,
    pot,
    cabinet,
    table,
    shadow,
    oak,
    wood,
    beam,
    brass,
    iron,
    cream,
    pine,
    honey,
    clay,
    flat,
    surface,
    paint,
    cone,
    jade,
    rand,
    choose,
  } = k;
  const { pen, places, desk, name, manage } = barn;
  const coop = pen === 0,
    dairy = pen === 1;
  const accent = [0xc1702e, 0x91352c, 0x327970][pen];
  const straw = [0xc58836, 0xe7ac46, 0xfbd678, 0xeca643, 0xffdd86];
  const { sin, cos, PI } = Math;
  function hay(x, y, z, w, h, d) {
    box(0xd5963d, x, y + h / 2, z, w, h, d);
    for (let i = 0; i < 26; i++) {
      const u = (rand() - 0.5) * w;
      box(
        choose(straw),
        x + u,
        y + h * rand(),
        z + d / 2 + rand() * 0.01,
        0.12 + w * 0.1,
        0.025,
        0.026,
        0,
        0,
        0.32 * rand() - 0.16,
      );
      box(choose(straw), x + u, y + h + 0.008, z + (rand() - 0.5) * d, 0.25, 0.026, 0.047, 0, rand() - 0.5);
    }
    for (const s of [-1, 1]) box(beam, x + s * w * 0.27, y + h / 2, z, 0.048, h + 0.049, d + 0.048);
  }
  function pail(x, y, z, s) {
    cyl(0x86949a, x, y + 0.35 * s, z, 0.64 * s, 0.7 * s);
    for (const v of [0.08, 0.62, 0.73]) cyl(0xc1c6bd, x, y + v * s, z, 0.69 * s, 0.062 * s);
    cyl(iron, x, y + 0.77 * s, z, 0.6 * s, 0.035 * s);
    cyl(cream, x, y + 0.792 * s, z, 0.54 * s, 0.018 * s);
    add(handle, iron, x, y + 0.64 * s, z, 0.68 * s, 0.71 * s, 0.57 * s);
  }
  function basket(x, y, z, s, eggs) {
    for (let j = 0; j < 5; j++)
      cyl(j % 2 ? wood : honey, x, y + s * (0.05 + j * 0.085), z, s * (0.64 + 0.085 * j), s * 0.09);
    for (let i = 0; i < 9; i++) {
      const u = x + s * 0.275 * cos(i * 2.4),
        v = z + s * 0.25 * sin(i * 2.4);
      const h = y + s * (i < 7 ? 0.48 : 0.61);
      ball(
        eggs ? cream : choose([0xb92b23, 0xe04a2d, 0xbac845]),
        u,
        h,
        v,
        s * 0.246,
        s * (eggs ? 0.32 : 0.26),
        s * 0.24,
      );
      if (!eggs) ball(0x749638, u + 0.04, h + s * 0.136, v, 0.142, 0.044, 0.072, 0, 0, 0.6);
    }
  }
  // Woven rush mat at the threshold.
  box(beam, 0, 0.024, 3.44 + barn.extraDepth, 1.68, 0.038, 1.08);
  for (let i = -8; i <= 8; i++)
    box(i % 2 ? 0xe3b069 : 0xc48b44, 0, 0.047, 3.44 + barn.extraDepth + i * 0.059, 1.61, 0.018, 0.052);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++)
      box(accent, s * (0.55 + j * 0.11), 0.061, 3.44 + barn.extraDepth, 0.064, 0.019, 1.06);
    for (let j = 0; j < 12; j++)
      box(honey, s * 0.88, 0.028, 2.97 + barn.extraDepth + 0.085 * j, 0.19, 0.025, 0.05);
  }
  const [bookX, bookZ] = desk;
  table(bookX, bookZ, 2.13, 0.81, 0.98);
  lamp(bookX - 0.76, 0.81, bookZ, 0.87);
  if (dairy) pail(bookX + 0.77, 0.81, bookZ, 0.67);
  else pot(bookX + 0.75, 0.815, bookZ, 0.31, accent, 1);
  for (const s of [-1, 1]) {
    box(accent, bookX + s * 0.256, 0.859, bookZ, 0.524, 0.074, 0.68, 0, 0, s * 0.104);
    box(cream, bookX + s * 0.244, 0.915, bookZ, 0.47, 0.065, 0.624, 0, 0, s * 0.104);
    for (let j = 0; j < 5; j++)
      box(wood, bookX + s * 0.244, 0.957, bookZ - 0.17 + j * 0.084, 0.312, 0.014, 0.011, 0, 0, s * 0.104);
  }
  function strawPatch(x, z, w, d, count, y) {
    for (let i = 0; i < count; i++) {
      const angle = rand() * PI * 2,
        r = Math.sqrt(rand()) * 0.5;
      box(
        choose(straw),
        x + cos(angle) * w * r,
        y + 0.013 * rand(),
        z + sin(angle) * d * r,
        0.11 + rand() * 0.27,
        0.018,
        0.033,
        0,
        rand() * PI,
      );
    }
  }
  function grains(x, z, r) {
    for (let i = 0; i < 55; i++) {
      const a = rand() * 2 * PI,
        u = rand() * r;
      box(
        choose([cream, honey, brass]),
        x + u * cos(a),
        0.055,
        z + sin(a) * u * 0.68,
        0.057,
        0.032,
        0.044,
        0,
        rand() * 3,
      );
    }
  }
  function roots(x, y, z) {
    for (let n = 0; n < 8; n++)
      ball(0xe47c29, x + 0.19 * cos((n * PI) / 4), y + 0.24, z + 0.19 * sin((n * PI) / 4), 0.31, 0.45, 0.31);
    cyl(0x586d2c, x, y + 0.48, z, 0.08, 0.2, 0.4);
    ball(0x899831, x + 0.115, y + 0.45, z, 0.26, 0.067, 0.14, 0, 0, -0.32);
  }
  function hanging(x, z, y, size) {
    cyl(iron, x, (3.57 + y + 0.6 * size) / 2, z, 0.034, 3.57 - y - 0.6 * size);
    lamp(x, y, z, size);
  }
  // Fine speckling and irregular, feathered edges keep the two scrapes distinct from carpets.
  function scrape(x, z, w, d, mud) {
    const mat = surface(
      paint(256, 176, (c, B, O) => {
        const soil = mud
          ? ['#86533e', '#764735', '#673b33', '#945a40']
          : ['#d5a364', '#e3b87a', '#c99653', '#c1894e'];
        for (let i = 0; i < 55; i++) {
          const a = i * 2.4;
          O(128 + cos(a) * 84, 88 + sin(a) * 54, 26 + rand() * 14, 18 + rand() * 12, soil[0]);
        }
        O(128, 88, 106, 71, soil[1]);
        for (let i = 0; i < 660; i++) {
          const a = rand() * 6.28,
            r = Math.sqrt(rand());
          O(128 + cos(a) * r * 111, 88 + sin(a) * r * 72, 1 + rand() * 4, 1 + rand() * 2, choose(soil));
        }
        if (mud)
          for (const [a, b, r] of [
            [89, 88, 47],
            [139, 71, 55],
            [166, 111, 29],
          ]) {
            O(a, b, r, r * 0.52, '#563336');
            O(a, b + 3, r - 2, r * 0.48, '#754643');
            for (let j = 0; j < 6; j++)
              B(
                a - r * 0.62 + rand() * r,
                b + rand() * r * 0.34,
                rand() * 11 + 3,
                2,
                choose(['#af7960', '#96594d']),
              );
          }
      }),
    );
    mat.alphaTest = 0.54;
    flat(mat, x, z, w, d, 0.024);
  }
  await pause();
  function henHouse() {
    // A bank of quiet laying boxes beneath a shingled, green lean-to.
    const cx = -4.89;
    block(cx, -3.17, 3.74, 1.47);
    shadow(cx, -3.02, 5.6, 2.55);
    box(beam, cx, 1.17, -3.69, 3.56, 2.29, 0.19);
    for (let i = -2; i <= 2; i++) box(wood, cx + i * 0.87, 1.16, -3.19, 0.089, 2.23, 1.06);
    for (let j = 0; j < 2; j++) {
      const y = 0.32 + j * 0.91;
      box(pine, cx, y, -3.2, 3.68, 0.125, 1.27);
      for (let i = 0; i < 4; i++) {
        const x = cx + (i - 1.5) * 0.87;
        ball(honey, x, y + 0.16, -2.95, 0.81, 0.243, 0.71);
        box(0x507c66, x, y + 0.14, -2.61, 0.808, 0.21, 0.08);
        if ((i + j) % 3 !== 0)
          for (let a = -1; a <= 1; a++)
            ball(0xfff2cd, x + 0.17 * a, y + 0.302, -2.87 + 0.074 * a * a, 0.157, 0.222, 0.154);
      }
    }
    for (let i = -8; i <= 8; i++) {
      const x = cx + i * 0.226;
      box(i % 2 ? 0x367467 : 0x4d8771, x, 2.35, -3.18, 0.228, 0.125, 1.6, 0.29);
      ball(0x34645b, x, 2.12, -2.4, 0.234, 0.19, 0.196);
    }
    box(honey, cx, 2.012, -2.45, 3.83, 0.104, 0.146);
    // The dust bath and grain hopper sit well away from the roost.
    const [x, z] = barn.visit;
    scrape(x - 0.58, z - 0.25, 5.08, 3.15, false);
    grains(x - 0.42, z + 0.05, 1.1);
    for (const [u, v, water] of [
      [-6.13, -0.63, false],
      [-1.82, -2.36, true],
    ]) {
      shadow(u, v, 1.73, 1.38);
      block(u, v, 0.79, 0.79);
      cyl(clay, u, 0.13, v, 1.02, 0.22);
      cyl(water ? 0x7fc4ce : brass, u, 0.246, v, 0.9, 0.053);
      add(cone, water ? 0xebede0 : 0xd6aa71, u, 0.63, v, 0.61, 0.79, 0.61);
      cyl(water ? jade : clay, u, 1.04, v, 0.69, 0.089);
      add(handle, iron, u, 1.103, v, 0.31, 0.28, 0.21);
    }
    // The low rails are the steps to the high perches. The frame stays in place
    // on expansion so a player standing beside it cannot be trapped.
    box(wood, 2.335, 0.081, -1.89, 5.74, 0.16, 1.92);
    block(2.335, -1.89, 5.74, 1.76);
    for (let i = 0; i < 15; i++) box(i % 2 ? pine : oak, -0.31 + i * 0.378, 0.174, -1.89, 0.358, 0.052, 1.91);
    for (const u of [-0.48, 2.335, 5.15]) {
      box(0x50785b, u, 0.77, -2.22, 0.142, 1.53, 0.15);
      box(0x50785b, u, 0.42, -1.32, 0.142, 0.86, 0.15);
      box(oak, u, 0.81, -1.77, 0.109, 0.115, 1.2, 0.647);
      box(honey, u, 1.55, -2.22, 0.19, 0.084, 0.19);
    }
    const rail = ({ x, z, lift }) => {
      const mid = x + (lift > 1 ? 0.705 : -0.705);
      box(honey, mid, lift - 0.074, z, 2.81, 0.148, 0.175);
      for (const offset of [-1.18, 1.18]) box(wood, mid + offset, lift - 0.074, z, 0.127, 0.17, 0.188);
    };
    // Ladder, hanging grain, and egg baskets.
    for (const s of [-1, 1]) box(wood, 5.89 + s * 0.327, 0.71, -2.04, 0.089, 1.94, 0.086, -0.65);
    for (let i = 0; i < 6; i++) box(honey, 5.89, 0.16 + i * 0.216, -1.32 - i * 0.164, 0.72, 0.077, 0.082);
    block(5.89, -2.04, 0.72, 1.4);
    for (let j = -1; j <= 1; j++) {
      const u = -0.26 + j * 0.42;
      cyl(wood, u, 2.98, -3.66, 0.028, 0.89);
      for (let a = -1; a <= 1; a++)
        ball(j ? brass : clay, u + 0.092 * a, 2.34 + 0.07 * j, -3.66, 0.156, 0.55, 0.144, 0, 0, a * 0.3);
    }
    cabinet(-5.55, 5.44, 1.97, 0.63, 0.87);
    for (const j of [-1, 1]) basket(-5.55 + j * 0.46, 0.63, 5.43, 0.87, true);
    hanging(-2.59, -2.65, 1.97, 1.08);
    hanging(5.94, -2.98, 2.28, 1.03);
    return {
      draw: rail,
      focus: [-2.59, 2.19, -2.45, 0xffb957, 6.6],
      lamps: [
        [4.22, 2.13, -2.04, 0xffb65a, 6.4],
        [4.74, 1.76, 4.95, 0xffaa56, 5.8],
        [-4.92, 2.24, 3.83, 0xffa646, 6.7],
      ],
    };
  }
  function dairyBarn() {
    // Flagstone service lane, flanked by open stalls and two shallow gutters.
    for (let j = 0; j < 21; j++) {
      const z = -3.79 + j * 0.493;
      for (let i = -1; i <= 1; i++)
        box(choose([0xa29788, 0xb9ac98, 0xb5a998, 0xb1a18c]), i * 1.18, 0.009, z, 1.158, 0.034, 0.468);
      for (const s of [-1, 1]) box(iron, s * 1.84, 0.016, z, 0.091, 0.029, 0.46);
    }
    for (const side of [-1, 1]) {
      const x = side * 4.34;
      for (const z of [0.37, 3.64]) {
        for (const u of [2.95, 5.73]) {
          box(0x92392c, side * u, 0.588, z, 0.172, 1.175, 0.177);
          box(cream, side * u, 1.18, z, 0.21, 0.096, 0.21);
          for (const y of [0.22, 0.92]) box(iron, side * u, y, z, 0.198, 0.085, 0.19);
        }
        for (const y of [0.43, 0.91]) box(wood, x, y, z, 2.78, 0.115, 0.125);
        block(x, z, 2.96, 0.161);
      }
      // A short hay rack between the two beds keeps both stall fronts open.
      const rack = side * 6.26;
      block(rack, 0.37, 0.87, 2.15);
      box(beam, rack, 0.245, 0.37, 0.88, 0.48, 2.14);
      for (const z of [-0.14, 0.88]) hay(rack, 0.49, z, 0.74, 0.57, 0.98);
      for (const z of [-0.62, 0.37, 1.36]) box(wood, side * 5.82, 0.58, z, 0.089, 0.98, 0.113);
      box(honey, side * 5.8, 0.98, 0.37, 0.09, 0.106, 2.17);
      const bx = side * 5.4;
      for (const j of [-1, 1]) hay(bx + j * 0.65, 0, -3.42, 1.23, 0.8, 0.92);
      hay(bx, 0.83, -3.42, 1.26, 0.78, 0.92);
      block(bx, -3.42, 2.57, 1.04);
      box(wood, bx, 2.97, -3.68, 2.8, 0.177, 0.69);
      for (let j = -1; j <= 1; j++)
        add(handle, j ? 0x996638 : iron, bx + j * 0.644, 2.45, -3.59, 0.52, 0.813, 0.43);
      hanging(side * 1.42, -3.36, 2.12, 1.24);
      lamp(side * 2.95, 1.233, 3.64, 0.79);
    }
    // A low central manger within reach of the visiting cow's muzzle.
    box(beam, 0, 0.26, -3.41, 2.67, 0.5, 1.12);
    for (let i = -7; i <= 7; i++) {
      box(oak, i * 0.172, 0.363, -2.84, 0.155, 0.525, 0.11);
      for (let j = 0; j < 3; j++)
        ball(
          choose([0x7b972d, 0x989f3e, 0xb9b444]),
          i * 0.162,
          0.583 + rand() * 0.089,
          -3.05 - j * 0.22,
          0.324,
          0.26,
          0.41,
        );
    }
    block(0, -3.43, 2.63, 1.2);
    box(iron, 0, 0.51, -2.759, 2.66, 0.078, 0.062);
    // A winding drum and a brass cowbell above the manger.
    add(handle, wood, 0, 2.49, -3.75, 1.69, 1.69, 1.69);
    for (let j = 0; j < 5; j++) box(oak, 0, 2.49, -3.755, 1.59, 0.065, 0.071, 0, 0, (j * PI) / 5);
    cyl(iron, 0, 2.08, -3.46, 0.041, 0.93);
    add(cone, brass, 0, 1.7, -3.46, 0.59, 0.54, 0.59, PI);
    ball(iron, 0, 1.42, -3.46, 0.147, 0.18, 0.14);
    // Milk cans are kept against the back wall. No equipment blocks the cross aisle.
    for (const x of [2.36, 3.29]) {
      cyl(0x879b9c, x, 0.52, -3.48, 0.73, 0.99);
      add(cone, 0xbac2bc, x, 1.093, -3.48, 0.735, 0.19, 0.735, PI);
      for (const h of [0.141, 0.91, 1.206]) cyl(iron, x, h, -3.48, h > 1 ? 0.538 : 0.769, 0.061);
      add(handle, iron, x, 1.29, -3.48, 0.27, 0.22, 0.18);
    }
    block(2.83, -3.48, 1.7, 0.87);
    function stall({ x, z }) {
      box(0x9c6330, x, 0.038, z, 3.03, 0.07, 2.22);
      strawPatch(x, z, 2.98, 2.17, 117, 0.08);
      for (const s of [-1, 1]) box(honey, x + s * 1.51, 0.081, z, 0.061, 0.147, 2.24);
    }
    return {
      draw: stall,
      focus: [-2.97, 2.31, -2.56, 0xffae5f, 6.5],
      lamps: [
        [2.77, 2.21, -2.31, 0xffaf59, 6.4],
        [2.77, 2.35, 3.7, 0xffab53, 6.5],
        [-2.77, 2.35, 3.7, 0xffae63, 6.5],
      ],
    };
  }
  function pigHouse() {
    // A sheltered sleeping corner, with a low curved back and one broad nest.
    const x = -3.87;
    shadow(x, -1.54, 7.58, 4.63);
    for (let j = 0; j < 29; j++) {
      const a = PI * ((j / 28) * 1.13 - 0.065),
        u = x + 2.82 * cos(a),
        v = -1.31 - 2.11 * sin(a),
        h = 0.52 + sin(a) * 0.62;
      box(j % 2 ? wood : oak, u, h / 2, v, 0.363, h, 0.139, 0, a + PI / 2);
      ball(honey, u, h, v, 0.34, 0.148, 0.225, 0, a + PI / 2);
    }
    block(x, -3.37, 4.76, 0.44);
    for (const side of [-1, 1]) {
      block(x + side * 2.79, -1.63, 0.22, 1.72);
      box(jade, x + side * 2.47, 1.37, -2.75, 0.186, 2.72, 0.184);
      block(x + side * 2.47, -2.75, 0.21, 0.24);
    }
    // Patched cloth shade with a scalloped edge and a hanging bedside light.
    for (let i = -10; i <= 10; i++) {
      const a = i * 0.254,
        y = 2.77 + 0.23 * (i / 10) ** 2;
      const cloth = i % 5 === 0 ? 0xffdaa0 : i % 2 ? 0x43877d : 0x529988;
      box(cloth, x + a, y, -3.29, 0.259, 0.094, 1.32, 0.22);
      box(cloth, x + a, y - 0.23, -2.64, 0.256, 0.171, 0.069);
      ball(cloth, x + a, y - 0.316, -2.64, 0.26, 0.142, 0.079);
    }
    lamp(-1.48, 1.31, -2.5, 0.91);
    box(wood, -1.48, 1.252, -2.57, 0.436, 0.128, 0.53);
    for (let j = 0; j < 18; j++) {
      const a = j * 0.183;
      ball(choose(straw), x + 2.39 * cos(a), 0.218, -1.6 - 1.39 * sin(a), 0.72, 0.388, 0.61);
    }
    function bedding(front) {
      const z = front ? -0.61 : -1.94;
      ball(0xd49a45, x, 0.041, z, 5.07, 0.134, 2.14);
      strawPatch(x, z, 4.94, 2.07, 185, 0.109);
      if (front)
        for (let j = 0; j < 5; j++)
          ball(honey, -5.91 + 0.152 * j, 0.155, 0.097 + 0.077 * j, 0.441, 0.22, 0.39);
    }
    bedding(false);
    // Earth to root in, a little spill of water and stepping stones at the edge.
    const [mx, mz] = barn.visit;
    scrape(mx, mz, 5.59, 4.18, true);
    for (let i = 0; i < 29; i++) {
      const a = i * 0.174 - 1.84;
      if (cos(a) < -0.6) continue;
      const u = mx + cos(a) * 2.63,
        v = mz + sin(a) * 1.88;
      ball(
        choose([0x916654, 0xba8970, 0x786055]),
        u,
        0.072,
        v,
        0.39 + rand() * 0.21,
        0.146 + rand() * 0.112,
        0.32,
        0,
        -a,
      );
    }
    for (let i = 0; i < 13; i++) {
      const u = 1.58 + rand() * 1.05,
        v = 1.72 - rand() * 0.86;
      ball(0x794635, u, 0.033, v, 0.094, 0.018, 0.154, 0, 0.7);
      ball(0x794635, u + 0.087, 0.033, v + 0.041, 0.068, 0.019, 0.143, 0, 0.7);
    }
    // Low fruit bin and a separate water trough on the far side of the pen.
    const bin = 4.64;
    block(bin, -3.24, 3.61, 1.22);
    box(beam, bin, 0.26, -3.24, 3.57, 0.52, 1.17);
    for (let i = -2; i <= 2; i++) {
      if (i % 2) basket(bin + i * 0.679, 0.525, -3.18, 0.78, false);
      else roots(bin + i * 0.679, 0.52, -3.18);
    }
    for (let j = 0; j < 2; j++) box(oak, bin, 0.41 + j * 0.23, -2.61, 3.62, 0.155, 0.1);
    for (let i = -1; i <= 1; i++) box(honey, bin + i * 1.72, 0.421, -2.54, 0.128, 0.841, 0.091);
    box(jade, 1.09, 0.267, -3.42, 2.41, 0.53, 1.17);
    box(0x71acb0, 1.09, 0.54, -3.42, 2.15, 0.041, 0.97);
    for (const j of [-1, 1]) box(cream, 1.09, 0.54, -3.42 + j * 0.54, 2.4, 0.11, 0.096);
    block(1.09, -3.42, 2.41, 1.18);
    box(wood, 0.68, 1.27, -3.88, 0.134, 1.366, 0.151);
    cyl(iron, 0.68, 1.204, -3.68, 0.102, 0.64);
    box(iron, 0.68, 1.489, -3.423, 0.112, 0.121, 0.58);
    cyl(brass, 0.68, 1.398, -3.15, 0.151, 0.237);
    cyl(0xaeedeb, 0.68, 0.91, -3.15, 0.043, 0.736);
    for (let j = 0; j < 2; j++)
      add(handle, 0xb7e8dc, 0.68, 0.571, -3.15, 0.263 + j * 0.149, 0.165 + j * 0.12, 0.097, PI / 2);
    // Rope toy hung from a short beam, clear of both the wallow and the entrance.
    box(wood, 6.38, 2.89, -2.32, 0.22, 0.2, 2.95);
    cyl(honey, 6.38, 1.974, -0.968, 0.075, 1.81);
    add(handle, 0xb54d35, 6.38, 0.795, -0.968, 0.604, 0.664, 0.665);
    for (const y of [1.17, 1.29, 1.41]) cyl(cream, 6.38, y, -0.968, 0.153, 0.093);
    block(6.38, -0.968, 0.51, 0.36);
    hanging(3.89, -2.88, 2.04, 1.2);
    return {
      extend: () => bedding(true),
      focus: [-4.1, 1.82, -1.63, 0xffb05c, 6.32],
      lamps: [
        [3.99, 2.37, -2.48, 0xffb25e, 6.87],
        [5.97, 1.83, 3.28, 0xffad5a, 5.86],
        [-5.32, 2.1, 4.79, 0xff943c, 6.3],
      ],
    };
  }
  const plan = coop ? henHouse() : dairy ? dairyBarn() : pigHouse();
  await pause();
  if (plan.draw) places.slice(0, 2).forEach(plan.draw);
  const extra = k.makeLayer('extraBeds', plan.extend ?? (() => places.slice(2).forEach(plan.draw)));
  await pause();
  return {
    name,
    focus: plan.focus,
    lamps: plan.lamps,
    frame() {
      extra.visible = barn.expanded;
    },
    help: barn.guide + ' · 沿草垫出门',
    objects: [{ box: [bookX, bookZ, 2.13, 0.98, 1.31], label: '管理' + name, use: manage }],
  };
}
