// The doorway, centre aisle and four bedding positions match the routes in valley.js.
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
    jade,
    rand,
    choose,
  } = k;
  const { pen, beds, bedZ, name, manage } = barn;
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
  box(beam, 0, 0.024, 3.44, 1.68, 0.038, 1.08);
  for (let i = -8; i <= 8; i++)
    box(i % 2 ? 0xe3b069 : 0xc48b44, 0, 0.047, 3.44 + i * 0.059, 1.61, 0.018, 0.052);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++) box(accent, s * (0.55 + j * 0.11), 0.061, 3.44, 0.064, 0.019, 1.06);
    for (let j = 0; j < 12; j++) box(honey, s * 0.88, 0.028, 2.97 + 0.085 * j, 0.19, 0.025, 0.05);
    // Timber along the back keeps the walkable floor free.
    const a = s * 5.34;
    shadow(a, -3.36, 4.1, 1.64);
    block(a, -3.46, 2.99, 1.08);
    box(beam, a, 0.25, -3.55, 2.71, 0.51, 0.84);
    box(oak, a, 0.55, -3.54, 2.83, 0.105, 0.94);
    if (coop) {
      for (let j = 0; j <= 3; j++) box(wood, a + (j - 1.5) * 0.9, 1.46, -3.57, 0.088, 1.84, 0.78);
      for (let j = 0; j <= 2; j++) {
        const y = 0.62 + j * 0.87;
        box(pine, a, y, -3.55, 2.83, 0.108, 0.98);
        if (j < 2)
          for (let n = -1; n <= 1; n++) {
            const x = a + n * 0.9;
            ball(honey, x, y + 0.145, -3.37, 0.81, 0.224, 0.68);
            box(accent, x, y + 0.111, -3.081, 0.83, 0.19, 0.066);
            if ((n + j + s + 3) % 3)
              for (let u = -1; u <= 1; u++)
                ball(cream, x + 0.17 * u, y + 0.28, -3.32 + 0.07 * (u % 2), 0.154, 0.205, 0.15);
          }
      }
      for (const v of [-1, 1]) box(oak, a + 0.34 * v, 1.19, -2.67, 0.088, 2.56, 0.098, -0.34);
      for (let j = 0; j < 6; j++) box(honey, a, 0.25 + j * 0.365, -2.34 - 0.13 * j, 0.72, 0.069, 0.096);
    } else if (dairy) {
      for (const j of [-1, 1]) hay(a + j * 0.65, 0.62, -3.48, 1.23, 0.76, 0.88);
      hay(a, 1.4, -3.48, 1.34, 0.76, 0.88);
      for (const j of [-1, 1]) box(wood, a + j * 1.28, 1.29, -2.98, 0.109, 1.77, 0.13);
      box(oak, a, 1.01, -2.91, 2.81, 0.114, 0.111);
      add(handle, 0xbc8443, a + s * 0.96, 1.96, -3.78, 0.55, 0.77, 0.54);
    } else {
      for (const j of [-1, 1]) box(beam, a + j * 1.25, 1.51, -3.73, 0.12, 2.12, 0.41);
      for (let i = 0; i < 2; i++) {
        const y = 0.62 + i * 0.98;
        box(jade, a, y, -3.56, 2.78, 0.12, 0.91);
        for (let j = -1; j <= 1; j++) {
          const x = a + j * 0.79;
          if ((i + j + s) % 2) basket(x, y + 0.07, -3.5, 0.75, false);
          else {
            for (let n = 0; n < 8; n++)
              ball(
                i ? 0xe38525 : 0xc46d22,
                x + 0.195 * cos((n * PI) / 4),
                y + 0.34,
                -3.47 + 0.195 * sin((n * PI) / 4),
                0.319,
                0.48,
                0.309,
              );
            cyl(0x57672e, x, y + 0.61, -3.47, 0.077, 0.21, 0.33);
          }
        }
      }
    }
    await pause();
  }
  // Suspended lantern and bunches of drying grain.
  box(wood, 0, 3.02, -3.73, 2.66, 0.133, 0.196);
  cyl(iron, 0, 2.76, -3.55, 0.04, 0.51);
  lamp(0, 1.79, -3.55, 1.22);
  for (const side of [-1, 1]) {
    for (let j = -2; j <= 2; j++) {
      const x = side * 0.77 + 0.064 * j;
      box(0x8a953c, x, 2.65, -3.63, 0.042, 0.69, 0.048, 0, 0, 0.12 * j);
      ball(
        coop ? brass : dairy ? 0xf2b559 : 0xdb4c29,
        x + 0.05 * j,
        2.28 + rand() * 0.12,
        -3.63 + rand() * 0.07,
        0.108,
        0.46,
        0.115,
        0,
        0,
        0.15 * j,
      );
    }
    box(accent, 0.77 * side, 2.72, -3.556, 0.304, 0.079, 0.077);
    for (const a of [1.05, 3.4, 6.21]) {
      const x = a * side,
        h = coop ? 0.56 : dairy ? 1.15 : 0.72;
      for (const z of [-2.91, -1.1]) {
        box(wood, x, h / 2, z, 0.136, h, 0.136);
        box(honey, x, h, z, 0.19, 0.087, 0.19);
      }
      for (const y of [0.28, 0.75]) if (y < h) box(oak, x, y, -2, 0.099, 0.111, 1.83);
      block(x, -2, 0.14, 1.87);
      if (a === 3.4) lamp(x, h + 0.05, -2.91, 0.76);
    }
  }
  // Low, open-front beds. The colour of the binding follows the exterior.
  function bed(x) {
    const w = coop ? 1.49 : 2.01,
      d = coop ? 1.34 : 1.9;
    shadow(x, bedZ, w * 1.55, d * 1.44);
    box(0xb97532, x, 0.038, bedZ, w, 0.064, d);
    if (!coop && !dairy) {
      box(0xda8271, x, 0.079, bedZ, w, 0.028, d);
      for (let i = -4; i <= 4; i++) {
        box(0xeaa287, x + i * 0.217, 0.098, bedZ, 0.094, 0.013, d);
        box(0xf9c894, x, 0.109, bedZ + i * 0.21, w, 0.01, 0.089);
      }
      ball(cream, x, 0.19, bedZ - 0.66, 1.46, 0.29, 0.54);
    } else {
      for (let i = 0; i < 86; i++)
        box(
          choose(straw),
          x + (rand() - 0.5) * (w - 0.22),
          0.081 + rand() * 0.021,
          bedZ + (rand() - 0.5) * (d - 0.14),
          0.16 + rand() * 0.24,
          0.023,
          0.046,
          0,
          rand() * 2 - 1,
        );
    }
    for (const v of [-1, 1]) {
      box(oak, x + w * 0.5 * v, 0.096, bedZ, 0.066, 0.187, d + 0.1);
      box(accent, x, 0.089, bedZ + d * 0.5 * v, w, 0.14, 0.068);
      for (const a of [-1, 1])
        box(brass, x + a * (w * 0.5 - 0.09), 0.1, bedZ + d * 0.5 * v + 0.042, 0.04, 0.047, 0.033);
    }
  }
  beds.slice(0, 2).forEach(bed);
  await pause();
  const extra = k.makeLayer('extraBeds', () => beds.slice(2).forEach(bed));
  await pause();
  // The ledger is the existing management menu for this pen.
  const desk = -3.49;
  table(desk, 2.86, 2.52, 0.81, 1.15);
  lamp(desk - 0.92, 0.82, 2.83, 0.94);
  pot(desk + 0.92, 0.815, 2.82, 0.36, accent, 1);
  for (const s of [-1, 1]) {
    box(accent, desk + s * 0.263, 0.859, 2.87, 0.536, 0.074, 0.73, 0, 0, s * 0.104);
    box(cream, desk + s * 0.25, 0.915, 2.87, 0.482, 0.065, 0.674, 0, 0, s * 0.104);
    for (let j = 0; j < 5; j++)
      box(wood, desk + s * 0.25, 0.957, 2.69 + j * 0.084, 0.312, 0.014, 0.011, 0, 0, s * 0.104);
  }
  cabinet(4.23, 2.96, 2.88, 0.75, 0.91);
  for (let i = -1; i <= 1; i++) {
    const x = 4.23 + i * 0.9;
    if (dairy) pail(x, 0.75, 2.97, i === 0 ? 1.12 : 0.87);
    else basket(x, 0.75, 2.97, 0.83, coop);
  }
  if (dairy) {
    hay(-5.96, 0, 2.99, 1.3, 0.73, 1.03);
    block(-5.96, 2.99, 1.3, 1.03);
  } else {
    pot(-5.84, 0, 2.95, 0.86, accent, 1);
    block(-5.84, 2.95, 0.81, 0.81);
  }
  lamp(6.14, 0.03, 2.94, 1.05);
  block(6.14, 2.94, 0.31, 0.31);
  return {
    name,
    frame() {
      extra.visible = barn.expanded;
    },
    help: '左边账本经营 · 沿草垫出门',
    focus: [-3.4, 1.75, -2.48, 0xffac52, 6],
    objects: [{ box: [desk, 2.86, 2.52, 1.15, 1.31], label: '管理' + name, use: manage }],
  };
}
