// Timber shell, window light, camera, collision and render batches shared by all interiors.
export async function createInterior(
  { pause, T, camera, paint, tex, aura, art, say, report, manageHome, foliage, id, entrance, barn },
  furnish,
) {
  const extension = barn?.extraDepth ?? 0,
    mid = extension / 2;
  const florist = id === 'florist',
    hall = id === 'hall',
    tea = id === 'teahouse',
    woodshop = id === 'woodshop';
  const world = new T.Scene(),
    owned = new Set(),
    batches = new Map(),
    solid = [],
    pivot = new T.Object3D();
  const own = (o) => {
    owned.add(o);
    return o;
  };
  const pi = Math.PI,
    { sin, cos } = Math;
  let seed = 82377;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const choose = (a) => a[Math.floor(rand() * a.length)];
  const wood = 0x905031,
    oak = 0xb56c3c,
    honey = 0xe0a45d,
    beam = 0x633529,
    edge = 0x41232a,
    brass = 0xf1ae52,
    iron = 0x323039,
    cream = 0xffe5b3,
    clay = 0xb44938,
    jade = 0x3b8581;
  const cube = own(new T.BoxGeometry()),
    plane = own(new T.PlaneGeometry()),
    sphere = own(new T.SphereGeometry(0.5, 14, 10)),
    tube = own(new T.CylinderGeometry(0.5, 0.5, 1, 18)),
    cone = own(new T.CylinderGeometry(0.5, 0.35, 1, 12)),
    base = own(new T.MeshLambertMaterial());
  const basic = (opts) => own(new T.MeshBasicMaterial(opts));
  const surface = (cv, unlit = false) =>
    own(new (unlit ? T.MeshBasicMaterial : T.MeshLambertMaterial)({ map: own(tex(cv, true)) }));
  function add(g, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const mat = m.isMaterial ? m : base;
    if (!batches.has(mat)) batches.set(mat, new Map());
    const bag = batches.get(mat);
    if (!bag.has(g)) bag.set(g, []);
    pivot.position.set(x, y, z);
    pivot.scale.set(w, h, d);
    pivot.rotation.set(rx, ry, rz);
    pivot.updateMatrix();
    bag.get(g).push([pivot.matrix.clone(), m]);
  }
  const box = (...a) => add(cube, ...a),
    ball = (...a) => add(sphere, ...a);
  const cyl = (m, x, y, z, d, h, angle = 0) => add(tube, m, x, y, z, d, h, d, 0, 0, angle);
  const flat = (m, x, z, w, d, y = 0.012) => add(plane, m, x, y, z, w, d, 1, -pi / 2);
  let layer = world,
    level = 0;
  const layers = [];
  const block = (x, z, w, d) => solid.push([x, z, w * 0.5 + 0.24, d * 0.5 + 0.2, layer]);
  const overlaps = ([a, b, w, d], x, z) => Math.abs(x - a) < w && Math.abs(z - b) < d;
  const glow = (x, y, z, size, color, opacity) => {
    const o = new T.Sprite(
      own(
        new T.SpriteMaterial({
          map: aura,
          blending: T.AdditiveBlending,
          color,
          opacity,
          transparent: true,
          depthWrite: false,
        }),
      ),
    );
    o.position.set(x, y, z);
    o.scale.setScalar(size);
    layer.add(o);
    return o;
  };
  const shade = basic({ map: aura, color: 0x210d22, transparent: true, depthWrite: false, opacity: 0.84 });
  const shadow = (x, z, w, d, y = 0.036) => flat(shade, x, z, w, d, y);
  function grain(c, w, h, n) {
    // Blend opaque surfaces in one pixel buffer instead of queuing thousands of 1px canvas draws.
    const pixels = c.getImageData(0, 0, w, h),
      data = pixels.data;
    for (let i = 0; i < n; i++) {
      const j = 4 * (Math.floor(rand() * w) + w * Math.floor(rand() * h));
      const dark = rand() < 0.5,
        a = (dark ? 12 : 9) / 255;
      data[j] += ((dark ? 56 : 255) - data[j]) * a;
      data[j + 1] += ((dark ? 26 : 248) - data[j + 1]) * a;
      data[j + 2] += ((dark ? 35 : 193) - data[j + 2]) * a;
    }
    c.putImageData(pixels, 0, 0);
  }
  // Wide, staggered floorboards, end grain, hand-forged nails and occlusion at the skirting.
  async function floorboards() {
    const boardCount = 17 + extension * 2,
      pixelsHigh = boardCount * 32;
    let c, B, O;
    const canvas = paint(896, pixelsHigh, (context, rect, oval) => {
      c = context;
      B = rect;
      O = oval;
    });
    B(0, 0, 896, pixelsHigh, '#4c2721');
    for (let j = 0; j < boardCount; j++) {
      if (j % 3 === 0) await pause();
      for (let i = -1; i < 5; i++) {
        let x = i * 224 + ((j * 137) % 224),
          y = j * 32;
        B(x, y, 222, 30, choose(['#c88047', '#be7844', '#d59052', '#c88350', '#b87043', '#d28c50']));
        B(x, y + 1, 222, 2, '#ffd28e7a');
        B(x, y + 28, 222, 2, '#67342878');
        let knot = 40 + rand() * 135;
        for (let k = 0; k < 12; k++) {
          c.beginPath();
          for (let u = 0; u < 222; u += 6)
            c.lineTo(
              x + u,
              y +
                3 +
                k * 2.15 +
                sin(u * 0.067 + j + k * 0.3) * 1.1 +
                (k < 6 ? -1 : 1) * Math.exp(-(((u - knot) / 19) ** 2)) * 3,
            );
          c.strokeStyle = choose(['#79372939', '#74332442', '#ffdc8c47']);
          c.stroke();
        }
        O(x + knot, y + 15, 8, 2, '#7d3e2c6e');
        for (let a of [5, 215])
          for (let b of [6, 24]) {
            B(x + a, y + b + 1, 2, 2, '#ffda8c');
            B(x + a, y + b, 2, 2, '#563129');
          }
      }
    }
    await pause();
    grain(c, 896, pixelsHigh, 64000);
    for (let axis of [true, false]) {
      const g = c.createLinearGradient(0, 0, axis ? 896 : 0, axis ? 0 : pixelsHigh);
      for (let [a, v] of [
        [0, 0.8],
        [0.035, 0.4],
        [0.14, 0],
        [0.9, 0],
        [0.985, 0.42],
        [1, 0.8],
      ])
        g.addColorStop(a, 'rgba(43,13,28,' + v + ')');
      B(0, 0, 896, pixelsHigh, g);
    }
    return surface(canvas);
  }
  const floor = await floorboards();
  if (florist) floor.color.setHex(0xf8ffed);
  if (hall) floor.color.setHex(0xd2c3c1);
  if (tea) floor.color.setHex(0xcbbaa1);
  if (barn) floor.color.setHex(barn.floor);
  if (woodshop) floor.color.setHex(0xca9e7e);
  await pause();
  function textile(red = false) {
    return surface(
      paint(240, 160, (c, B, O, P) => {
        const ruby = red ? '#bb4235' : '#25686a',
          blue = red ? '#24595f' : '#ac4730',
          bone = '#ffe1a0';
        for (let [i, k] of [
          [0, '#5b312e'],
          [2, bone],
          [4, ruby],
          [7, blue],
          [16, bone],
          [18, ruby],
        ])
          B(i, i, 240 - 2 * i, 160 - 2 * i, k);
        function star(x, y, s, k) {
          P(
            [
              x - s,
              y,
              x - s * 0.28,
              y - s * 0.28,
              x,
              y - s,
              x + s * 0.28,
              y - s * 0.28,
              x + s,
              y,
              x + s * 0.28,
              y + s * 0.28,
              x,
              y + s,
              x - s * 0.28,
              y + s * 0.28,
            ],
            k,
          );
        }
        for (let i = 12; i < 234; i += 12) for (let y of [11, 149]) star(i, y, 5, bone);
        for (let j = 23; j < 148; j += 12) for (let x of [11, 229]) star(x, j, 5, bone);
        for (let x = 30; x < 225; x += 20) for (let y = 30; y < 145; y += 20) star(x, y, 3, '#f9ba72');
        for (let x of [55, 120, 185]) {
          let s = x === 120 ? 55 : 29;
          for (let [j, k] of [
            [1, bone],
            [0.9, blue],
            [0.62, '#e99951'],
            [0.49, ruby],
          ])
            P([x - s * j, 80, x, 80 - s * j, x + s * j, 80, x, 80 + s * j], k);
          star(x, 80, s * 0.4, bone);
          for (let a of [-1, 1]) for (let b of [-1, 1]) star(x + a * 18, 80 + b * 37, 9, bone);
        }
        for (let i = 1; i < 160; i += 2) B(0, i, 240, 1, '#47182822');
        grain(c, 240, 160, 11000);
      }),
    );
  }
  const tealRug = textile(),
    scarlet = textile(true);
  function rug(m, x, z, w, d) {
    flat(m, x, z, w, d, 0.021);
    for (let i = 0; i < 34; i++)
      for (let sign of [-1, 1])
        box(cream, x + sign * (w / 2 + 0.056), 0.023, z - d / 2 + ((i + 0.5) * d) / 34, 0.13, 0.015, d / 56);
  }
  await pause();
  const plaster = surface(
    paint(512, 128, (c, B) => {
      const g = c.createLinearGradient(0, 0, 0, 128);
      ['#884a36', '#f8d69b', '#f7d49e', '#ab6948'].forEach((k, i) =>
        g.addColorStop([0, 0.16, 0.78, 1][i], k),
      );
      B(0, 0, 512, 128, g);
      grain(c, 512, 128, 11000);
    }),
  );
  const pine = surface(
    paint(128, 64, (c, B) => {
      B(0, 0, 128, 64, '#ad6336');
      for (let i = 0; i < 4; i++) {
        B(0, 16 * i, 128, 1, '#51251f');
        B(0, 16 * i + 1, 128, 1, '#edab65');
        for (let j = 0; j < 35; j++)
          B(rand() * 120, 16 * i + rand() * 15, rand() * 27, 1, choose(['#71302144', '#edd99f2c']));
      }
    }),
  );
  await pause();
  box(edge, 0, -0.36, mid, 14.48, 0.6, 8.93 + extension);
  box(wood, 0, -0.16, mid, 14.4, 0.23, 8.85 + extension);
  flat(floor, 0, mid, 14, 8.5 + extension, 0);
  box(plaster, 0, 1.82, -4.36, 14.22, 3.71, 0.28);
  box(pine, 0, 0.56, -4.19, 14, 1.15, 0.19);
  for (let i = -20; i <= 20; i++) box(beam, i * 0.34, 0.55, -4.068, 0.026, 1.03, 0.036);
  for (let y of [0.12, 1.1, 3.52]) box(beam, 0, y, -4.11, 14.48, 0.2, 0.32);
  for (let x of [-7, -3.86, -1.21, 1.21, 3.86, 7]) {
    box(beam, x, 1.88, -4.02, 0.22, 3.8, 0.29);
    box(wood, x - 0.05, 1.85, -3.865, 0.05, 3.55, 0.018);
    for (let sign of [-1, 1])
      if (Math.abs(x + sign) < 7)
        box(wood, x + sign * 0.35, 3.14, -4.035, 0.164, 1.11, 0.17, 0, 0, -sign * 0.78);
  }
  for (let s of [-1, 1]) {
    const spans = furnish
      ? [[mid, 8.5 + extension]]
      : [
          [-2.15, 4.2],
          [3.25, 2],
        ];
    for (const [z, d] of spans) {
      box(pine, s * 7.09, 0.58, z, 0.24, 1.17, d);
      box(beam, s * 7.09, 1.2, z, 0.36, 0.16, d + 0.07);
      box(wood, s * 7.09, 1.29, z, 0.32, 0.045, d + 0.05);
    }
    if (!furnish) {
      box(beam, s * 7.08, 0.72, -0.05, 0.37, 1.44, 0.28);
      box(oak, s * 7.08, 1.46, -0.05, 0.43, 0.1, 0.33);
    }
    box(plaster, s * 7.09, 2.21, -2.87, 0.23, 2.04, 2.67);
    box(beam, s * 7.09, 3.28, -2.87, 0.31, 0.18, 2.7);
    for (let z of [-1.53, furnish ? 1.1 + mid : 2.25, 4.24 + extension]) {
      const h = z < 0 ? 3.52 : 1.46;
      box(beam, s * 7.08, h / 2, z, 0.4, h, 0.4);
      box(oak, s * 7.08, h, z, 0.47, 0.14, 0.47);
    }
    box(beam, s * 4, 0.16, 4.26 + extension, 6.15, 0.37, 0.3);
    box(oak, s * 4, 0.37, 4.26 + extension, 6.18, 0.08, 0.32);
    box(beam, s * 1.03, 0.4, 4.25 + extension, 0.33, 0.8, 0.36);
    box(honey, s * 1.03, 0.81, 4.25 + extension, 0.41, 0.09, 0.41);
  }
  box(oak, 0, -0.015, 4.33 + extension, 1.84, 0.12, 0.51);
  if (!barn) rug(scarlet, 0, 3.43, 1.65, 1.14);

  const lampGlass = basic({ color: 0xffebac });
  function lamp(x, y, z, k = 1) {
    cyl(beam, x, y + 0.04 * k, z, 0.35 * k, 0.08 * k);
    cyl(brass, x, y + 0.11 * k, z, 0.25 * k, 0.12 * k);
    ball(lampGlass, x, y + 0.31 * k, z, 0.29 * k, 0.38 * k, 0.29 * k);
    for (let s of [-1, 1]) cyl(iron, x + s * 0.15 * k, y + 0.31 * k, z, 0.024 * k, 0.37 * k);
    cyl(iron, x, y + 0.51 * k, z, 0.3 * k, 0.075 * k);
    cyl(brass, x, y + 0.58 * k, z, 0.14 * k, 0.07 * k);
    glow(x, y + 0.32 * k, z + 0.14, 1.58 * k, 0xff9b23, 0.62);
  }
  function pot(x, y, z, s, m = clay, flower = 0) {
    shadow(x, z, s * 1.4, s, y + 0.005);
    add(cone, m, x, y + 0.32 * s, z, s, 0.64 * s, s);
    cyl(m, x, y + 0.65 * s, z, 1.08 * s, 0.14 * s);
    cyl(beam, x, y + 0.73 * s, z, 0.89 * s, 0.04 * s);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      ball(
        i % 2 ? 0x669029 : 0x93b537,
        x + cos(a) * 0.34 * s,
        y + s * (1 + 0.11 * sin(i * 4)),
        z + sin(a) * 0.28 * s,
        0.24 * s,
        0.86 * s,
        0.31 * s,
        sin(a) * 0.92,
        0,
        -cos(a) * 0.92,
      );
    }
    if (flower) add(plane, foliage[flower], x, y + 1.4 * s, z, s * 1.8, 1.31 * s, 1, -0.25);
  }
  function jug(x, y, z, s, m) {
    ball(m, x, y + s * 0.37, z, s * 0.86, s * 0.8, s * 0.86);
    cyl(m, x, y + 0.77 * s, z, 0.41 * s, 0.41 * s);
    cyl(honey, x, y + 0.982 * s, z, 0.52 * s, 0.08 * s);
    cyl(edge, x, y + 1.02 * s, z, 0.33 * s, 0.014 * s);
  }
  // Open curtains and a view made from the same peach trees and flowers as the farm.
  await pause();
  const view = surface(
    paint(224, 156, (c, B, O) => {
      const g = c.createLinearGradient(0, 0, 0, 156);
      g.addColorStop(0, '#85d8ff');
      g.addColorStop(0.67, '#fffcc6');
      g.addColorStop(1, '#abcf59');
      B(0, 0, 224, 156, g);
      O(140, 128, 190, 56, '#98cda6');
      O(86, 148, 120, 49, '#8caf59');
      c.drawImage(art.plants[1], 110, 29, 175, 156);
      c.drawImage(art.plants[0], -68, -28, 187, 190);
      c.drawImage(art.plants[4], 38, 116, 146, 71);
      B(0, 0, 224, 156, '#ffefb851');
    }),
    true,
  );
  const curtain = surface(
    paint(64, 160, (c, B, O) => {
      const pixels = c.createImageData(64, 160),
        data = pixels.data;
      for (let y = 0; y < 160; y++) {
        const w = 27 + Math.abs(y - 100) * 0.37;
        for (let x = 0; x < w; x++) {
          const q = x / w,
            intensity = 0.83 + 0.16 * sin(q * 20 + y * 0.008),
            j = 4 * (64 * y + x);
          const trim = q > 0.91 || y > 151 || Math.abs(y - 100) < 5;
          data[j] = trim ? 255 : (florist ? 36 : hall ? 49 : 190) * intensity;
          data[j + 1] = trim ? 201 : (florist ? 123 : hall ? 77 : 56) * intensity;
          data[j + 2] = trim ? 114 : (florist ? 112 : hall ? 129 : 42) * intensity;
          data[j + 3] = 255;
        }
      }
      c.putImageData(pixels, 0, 0);
      for (let i = 8; i < 150; i += 16) O(11, i, 2, 2, '#ffd896');
    }),
  );
  if (florist || hall) {
    plaster.color.setHex(florist ? 0xd9ffe9 : 0xdce8ff);
  }
  if (barn) plaster.color.setHex(barn.wall);
  if (woodshop) plaster.color.setHex(0xb6d3e3);
  if (tea) plaster.color.setHex(0xffc6c6);
  curtain.alphaTest = 0.5;
  const paneGlow = [];
  const windows = id === 'smithy' ? [0] : [-2.54, 2.54];
  for (const x of windows) {
    box(beam, x, 2.19, -4, 2.39, 1.99, 0.19);
    add(plane, view, x, 2.19, -3.88, 2.15, 1.77, 1);
    for (let i of [-1, 1]) box(wood, x + i * 0.36, 2.19, -3.83, 0.06, 1.79, 0.08);
    box(wood, x, 2.28, -3.82, 2.2, 0.067, 0.082);
    box(oak, x, 1.26, -3.8, 2.52, 0.14, 0.49);
    cyl(beam, x, 3.23, -3.67, 0.072, 2.56, pi / 2);
    for (let i of [-1, 1]) {
      ball(brass, x + i * 1.26, 3.23, -3.67, 0.15, 0.15, 0.15);
      if (barn) {
        box(wood, x + i * 0.99, 2.24, -3.72, 0.19, 1.81, 0.12);
        for (const y of [1.59, 2.89]) box(iron, x + i * 0.99, y, -3.64, 0.24, 0.061, 0.047);
      } else if (woodshop || tea) {
        for (let j = 0; j < 6; j++)
          box(tea ? beam : oak, x + i * 0.56, 1.58 + 0.256 * j, -3.69, 1.09, 0.036, 0.067);
        if (tea) box(0x8b3953, x + i * 0.55, 3.04, -3.62, 1.08, 0.45, 0.051);
      } else add(plane, curtain, x + i * 0.83, 2.26, -3.65, 0.66, 1.93, 1, 0, i === 1 ? pi : 0);
    }
    paneGlow.push(glow(x, 2.24, -3.52, 4.15, 0xffdf89, 0.46));
  }
  curtain.side = T.DoubleSide;
  const sunPrint = surface(
    paint(256, 256, (c, B) => {
      c.filter = 'blur(3px)';
      c.transform(1, 0, 0.28, 1, -6, 0);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++) B(13 + i * 55, 15 + j * 113, 51, 105, '#ffe09b');
    }),
    true,
  );
  Object.assign(sunPrint, {
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.39,
  });
  for (const x of windows) flat(sunPrint, x + 1.09, -0.95, 3.13, 3.35, 0.053);
  function cabinet(x, z, w, h, d) {
    shadow(x, z, 1.6 * w, d * 2);
    box(beam, x, (h - 0.1) * 0.5, z, w, h - 0.1, d);
    box(oak, x, h - 0.05, z, w + 0.12, 0.1, d + 0.1);
    for (let i of [-1, 1]) {
      box(pine, x + i * w * 0.24, h * 0.49, z + d / 2, w * 0.444, h * 0.76, 0.065);
      ball(brass, x + i * 0.115, h * 0.56, z + d / 2 + 0.068, 0.102, 0.102, 0.102);
    }
    block(x, z, w, d);
  }
  function books(x, y, z, n) {
    for (let j = 0; j < n; j++) {
      let h = 0.34 + rand() * 0.21;
      box(choose([clay, jade, 0xa97531, 0x405179, 0x6e392d]), x + j * 0.14, y + h / 2, z, 0.131, h, 0.33);
      for (let k of [0.065, h - 0.06]) box(brass, x + j * 0.14, y + k, z + 0.17, 0.122, 0.023, 0.012);
    }
  }
  const handle = own(new T.TorusGeometry(0.5, 0.09, 6, 16));
  function kettle(x, y, z, m) {
    ball(m, x, y + 0.22, z, 0.56, 0.44, 0.53);
    cyl(brass, x, y + 0.43, z, 0.32, 0.046);
    ball(beam, x, y + 0.489, z, 0.095, 0.1, 0.095);
    add(handle, m, x + 0.26, y + 0.25, z, 0.34, 0.33, 0.32);
    cyl(m, x - 0.29, y + 0.26, z, 0.125, 0.38, 0.85);
  }
  function table(x, z, w, h, d) {
    shadow(x, z, w * 1.66, d * 1.65);
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        let a = x + i * (w / 2 - 0.14),
          b = z + j * (d / 2 - 0.13);
        box(wood, a, (h - 0.11) / 2, b, 0.12, h - 0.11, 0.12);
        box(beam, a, 0.105, b, 0.15, 0.14, 0.15);
      }
    box(beam, x, h - 0.14, z, w - 0.09, 0.17, d - 0.08);
    box(pine, x, h - 0.054, z, w, 0.108, d);
    block(x, z, w, d);
  }
  function stool(x, z) {
    shadow(x, z, 1.14, 1);
    for (let j = 0; j < 4; j++)
      cyl(beam, x + cos(j * 1.57) * 0.24, 0.267, z + sin(j * 1.57) * 0.24, 0.094, 0.48);
    cyl(oak, x, 0.53, z, 0.78, 0.135);
    ball(clay, x, 0.607, z, 0.69, 0.14, 0.69);
    block(x, z, 0.68, 0.68);
  }

  async function home() {
    rug(tealRug, -2.46, 0.96, 4.08, 3.23);
    rug(scarlet, 4.55, 0.31, 3.42, 2.42);
    // Brick fireplace and split logs below the west chimney.
    await pause();
    const fx = -5.42,
      fire = [];
    box(beam, fx, 1.82, -3.77, 2.46, 3.62, 0.82);
    box(edge, fx, 0.71, -3.27, 1.65, 1.33, 0.26);
    for (let j = 0; j < 15; j++)
      for (let i = 0; i < 6; i++) {
        if (j < 6 && i > 0 && i < 5) continue;
        box(
          choose([0x984231, 0xb85d3d, 0x914535, 0xc27953]),
          fx + (i - 2.5) * 0.41,
          0.125 + 0.24 * j,
          -3.29,
          0.395,
          0.221,
          0.29,
        );
      }
    box(beam, fx, 1.69, -3.23, 2.73, 0.21, 0.78);
    box(oak, fx, 1.8, -3.22, 2.8, 0.09, 0.8);
    box(0x83615a, fx, 0.073, -2.93, 2.74, 0.145, 1.41);
    for (let i = -2; i <= 2; i++) box(0xb18b70, fx + i * 0.54, 0.16, -2.65, 0.524, 0.14, 0.76);
    block(fx, -3.18, 2.66, 1.94);
    for (let i of [-1, 1]) {
      cyl(beam, fx, 0.35, -2.89 + i * 0.13, 0.23, 1.32, 1.57 + i * 0.12);
      box(iron, fx + i * 0.57, 0.37, -2.57, 0.068, 0.43, 0.07);
    }
    for (let j = 0; j < 2; j++) box(iron, fx, 0.34 + j * 0.16, -2.57, 1.3, 0.044, 0.064);
    const orange = basic({ color: 0xff6819 }),
      gold = basic({ color: 0xffdf5a });
    for (let j = 0; j < 14; j++) {
      const flame = new T.Mesh(sphere, j < 7 ? orange : gold);
      flame.position.set(fx + ((j % 7) - 3) * 0.145, 0.58, j < 7 ? -2.87 : -2.73);
      fire.push(flame);
      world.add(flame);
    }
    const blaze = glow(fx, 0.78, -2.51, 2.95, 0xff710d, 0.86);
    lamp(-6.34, 1.845, -3.22, 0.89);
    pot(-4.52, 1.845, -3.28, 0.36, jade, 2);
    const clock = surface(
      paint(112, 112, (c, B, O) => {
        B(0, 0, 112, 112, '#684033');
        O(56, 56, 48, 48, '#ffc45e');
        O(56, 56, 43, 43, '#ffedc5');
        for (let j = 0; j < 12; j++)
          O(56 + sin((j * pi) / 6) * 36, 56 + cos((j * pi) / 6) * 36, 2.2, 2.2, '#472131');
        O(56, 56, 5, 5, '#522d2b');
      }),
    );
    box(beam, fx, 2.68, -3.09, 1.17, 1.17, 0.16);
    add(plane, clock, fx, 2.68, -2.995, 1.08, 1.08, 1);
    const hand = new T.Mesh(cube, own(new T.MeshLambertMaterial({ color: edge })));
    world.add(hand);
    const minute = new T.Mesh(cube, hand.material);
    world.add(minute);
    minute.scale.set(0.035, 0.32, 0.03);
    // Storage, pottery and open bookshelves.
    cabinet(0, -3.53, 1.99, 0.93, 0.94);
    box(beam, 0, 1.94, -3.87, 1.95, 2.18, 0.22);
    for (let s of [-1, 1]) box(wood, s * 0.94, 2, -3.61, 0.13, 2.3, 0.65);
    for (let y of [1.54, 2.24, 2.98]) box(oak, 0, y, -3.59, 2.05, 0.093, 0.73);
    books(-0.77, 1.59, -3.5, 8);
    books(-0.17, 2.29, -3.5, 7);
    books(0.28, 0.93, -3.5, 4);
    jug(-0.55, 2.29, -3.51, 0.53, cream);
    jug(0.57, 1.59, -3.5, 0.46, jade);
    jug(-0.62, 0.93, -3.5, 0.44, clay);
    pot(-0.11, 0.93, -3.5, 0.35, jade);
    pot(0.35, 3.03, -3.56, 0.4, clay, 1);
    cabinet(-2.55, -3.39, 2.48, 0.97, 1.2);
    pot(-3.32, 0.97, -3.53, 0.38, jade, 1);
    for (let i = 0; i < 4; i++) cyl(cream, -1.79, 0.993 + i * 0.04, -3.26, 0.63, 0.045);
    jug(-2.14, 0.97, -3.58, 0.52, clay);
    kettle(-2.72, 0.97, -3.12, iron);
    table(2.52, -3.38, 2.25, 0.93, 1.11);
    books(1.61, 0.94, -3.61, 4);
    lamp(3.3, 0.94, -3.47, 1.12);
    // A small enamel desktop computer on the original writing table.
    const casing = 0xe1c99b,
      screen = basic({ color: 0x89d9ae }),
      pixel = basic({ color: 0x286357 });
    box(iron, 2.47, 1.03, -3.49, 0.87, 0.16, 0.55);
    box(casing, 2.47, 1.56, -3.51, 1.25, 0.95, 0.6);
    box(iron, 2.47, 1.595, -3.195, 1.08, 0.704, 0.048);
    box(screen, 2.47, 1.595, -3.162, 0.983, 0.613, 0.027);
    for (let j = 0; j < 4; j++)
      box(pixel, 2.2 + j * 0.127, 1.432 + j * 0.042, -3.14, 0.08, 0.14 + 0.084 * j, 0.028);
    box(pixel, 2.39, 1.8, -3.14, 0.57, 0.045, 0.027);
    box(pixel, 2.77, 1.525, -3.14, 0.12, 0.12, 0.027);
    box(0xe16d42, 2.87, 1.19, -3.194, 0.11, 0.056, 0.03);
    box(casing, 2.47, 0.979, -2.973, 1.02, 0.066, 0.317);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 3; j++)
        box(iron, 2.071 + i * 0.099, 1.025, -3.063 + j * 0.094, 0.077, 0.023, 0.065);
    ball(casing, 3.15, 1.011, -2.995, 0.17, 0.106, 0.234);
    glow(2.47, 1.56, -3.01, 1.6, 0x8bfad5, 0.18);

    table(-2.39, 0.96, 1.87, 0.86, 1.36);
    stool(-3.85, 0.94);
    stool(-1.03, 0.98);
    flat(scarlet, -2.37, 0.96, 0.76, 1.355, 0.876);
    jug(-2.39, 0.88, 0.65, 0.43, jade);
    add(plane, foliage[2], -2.39, 1.444, 0.65, 0.78, 0.46, 1, -0.28);
    kettle(-1.86, 0.864, 1.17, cream);
    for (let x of [-2.9, -2.51]) {
      cyl(cream, x, 0.966, 1.25, 0.205, 0.19);
      cyl(beam, x, 1.064, 1.25, 0.16, 0.012);
    }
    // Bed with turned posts, quilted cover, embroidered hem and a reading lamp.
    await pause();
    const bx = 5.28;
    // A small spring landscape above the headboard.
    const landscape = surface(
      paint(120, 64, (c, B, O, P) => {
        B(0, 0, 120, 64, '#ffd795');
        O(71, 17, 10, 10, '#fff5d1');
        P([0, 41, 34, 13, 61, 34, 96, 20, 120, 41, 120, 64, 0, 64], '#73919b');
        P([0, 51, 27, 37, 68, 41, 94, 26, 120, 40, 120, 64, 0, 64], '#3c6869');
        B(0, 45, 120, 19, '#6facad');
        for (let i = 0; i < 60; i++) B(rand() * 120, 45 + rand() * 18, rand() * 12, 1, '#ffe8b4aa');
        c.drawImage(art.plants[0], -14, 1, 68, 69);
        c.drawImage(art.plants[1], 94, 18, 52, 52);
        grain(c, 120, 64, 780);
      }),
    );
    box(beam, bx, 2.58, -4.09, 1.79, 1.06, 0.13);
    box(honey, bx, 2.58, -4, 1.66, 0.96, 0.07);
    add(plane, landscape, bx, 2.58, -3.954, 1.56, 0.86, 1);

    shadow(bx, -1.94, 3.85, 5.57);
    box(beam, bx, 0.43, -1.91, 2.46, 0.44, 3.64);
    box(pine, bx, 1.02, -3.74, 2.48, 1.52, 0.18);
    box(pine, bx, 0.58, -0.1, 2.48, 0.68, 0.17);
    for (let s of [-1, 1])
      for (let j of [-3.74, -0.1]) {
        const h = j < -1 ? 1.94 : 1.04;
        cyl(wood, bx + s * 1.22, h / 2, j, 0.185, h);
        ball(honey, bx + s * 1.22, h, j, 0.258, 0.258, 0.258);
      }
    block(bx, -1.91, 2.63, 3.86);
    box(cream, bx, 0.754, -1.93, 2.31, 0.31, 3.46);
    for (let s of [-1, 1]) ball(0xfff1d4, bx + s * 0.51, 1.026, -3.09, 1.03, 0.31, 0.71, -0.25, 0, s * 0.075);
    box(clay, bx, 0.802, -1.44, 2.43, 0.38, 2.42);
    const quilt = surface(
      paint(192, 192, (c, B, O, P) => {
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 6; i++) {
            const x = 32 * i,
              y = 32 * j,
              k = (i + j) % 2;
            B(x, y, 32, 32, k ? '#a93129' : '#e77151');
            P([x + 16, y + 2, x + 30, y + 16, x + 16, y + 30, x + 2, y + 16], k ? '#d8513b' : '#f6bc7c');
            for (let a = 0; a < 5; a++)
              O(x + 16 + sin(a * 1.257) * 5, y + 16 + cos(a * 1.257) * 5, 3, 3, k ? '#ffdfac' : '#fff0be');
            O(x + 16, y + 16, 2, 2, '#e3912c');
          }
        grain(c, 192, 192, 9200);
      }),
    );
    flat(quilt, bx, -1.44, 2.428, 2.42, 1.009);
    box(cream, bx, 1.02, -2.575, 2.45, 0.088, 0.303);
    box(honey, bx, 1.073, -2.503, 2.43, 0.012, 0.034);
    cabinet(5.69, 2.85, 1.87, 0.86, 1.02);
    lamp(6.22, 0.86, 2.86, 1.15);
    pot(5.26, 0.86, 2.81, 0.456, jade, 2);
    for (let [x, z, s] of [
      [-6.31, 3.18, 0.875],
      [-5.52, 3.61, 0.53],
      [-6.48, -1.6, 0.66],
      [6.43, 3.77, 0.51],
      [1.84, 3.53, 0.55],
      [-1.87, 3.57, 0.56],
    ]) {
      pot(x, 0, z, s, clay, 1);
      block(x, z, s, s);
    }
    for (let x of [-6.33, -5.32]) {
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 3 - j; k++) {
          const a = x + (k - 1 + j * 0.5) * 0.31;
          add(tube, beam, a, 0.16 + j * 0.26, -0.64, 0.324, 0.884, 0.324, pi / 2);
          add(tube, honey, a, 0.16 + j * 0.26, -0.19, 0.25, 0.034, 0.25, pi / 2);
        }
    }
    block(-5.81, -0.64, 2.03, 0.92);

    let stokedUntil = 0;
    return {
      name: '农舍',
      focus: [fx, 1.03, -2.16, 0xff8326, 6.1],
      lighting(minutes) {
        const a = (minutes * pi) / 360,
          b = (minutes * pi) / 30;
        minute.position.set(fx + 0.16 * sin(b), 2.68 + 0.16 * cos(b), -2.961);
        minute.rotation.z = -b;
        hand.scale.set(0.046, 0.26, 0.033);
        hand.position.set(fx + 0.13 * sin(a), 2.68 + 0.13 * cos(a), -2.95);
        hand.rotation.z = -a;
      },
      frame(t, mode, hearth) {
        const flicker = 0.87 + 0.092 * sin(17 * t) + 0.07 * sin(10 * t);
        // The visible flame dances. Reflected light on furniture varies much more gently.
        hearth.intensity =
          (3.76 + mode + (performance.now() < stokedUntil ? 6 : 0)) *
          (1 + 0.019 * sin(4 * t) + 0.016 * sin(6 * t));
        blaze.material.opacity = flicker;
        fire.forEach((f, i) => {
          const h = (0.42 + 0.23 * sin(t * 8 + i * 13) + 0.28 * cos(t * 6 + i * 5)) * (i < 7 ? 1 : 0.8);
          f.scale.set(0.21, 0.29 + Math.abs(h), 0.19);
          f.position.y = 0.55 + Math.abs(h) * 0.37;
          f.rotation.z = 0.31 * sin(t * 9 + i);
        });
      },
      objects: [
        {
          box: [fx, -3.26, 2.57, 1.62, 1.91],
          label: '添柴',
          use() {
            stokedUntil = performance.now() + 6000;
            say('炉火更旺了。');
          },
        },
        {
          box: [bx, -1.91, 2.61, 3.85, 1.11],
          label: '小憩',
          use: () => say('歇了一会儿。'),
        },
        { box: [2.52, -3.35, 2.24, 1.18, 2.05], label: '电脑', use: report },
        {
          box: [0, -3.46, 2, 1.02, 3.1],
          label: '翻阅',
          use: () => say('书页里夹着一朵干桃花。'),
        },
        { box: [-2.39, 0.96, 1.87, 1.36, 1.36], label: '喝茶', use: () => say('热茶里有淡淡的桃花香') },
        { box: [-2.55, -3.39, 2.48, 1.2, 1.35], label: '查看', use: () => say('灶台上温着一壶桃花茶') },
        {
          box: [5.69, 2.85, 1.87, 1.02, 1.14],
          label: '查看农舍',
          use: manageHome,
        },
      ],
    };
  }
  const room = furnish
    ? await furnish({
        id,
        manageHome,
        barn,
        makeLayer,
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
      })
    : await home();
  for (let s of [-1, 1]) {
    lamp(s * 7.08, 1.53, furnish ? 1.1 + mid : 2.25, 1.12);
    pot(s * 7.06, 1.53, 4.24 + extension, 0.44, jade, 2);
  }
  await pause();
  function flush() {
    for (const [mat, group] of batches)
      for (const [geo, items] of group) {
        const mesh = own(new T.InstancedMesh(geo, mat, items.length));
        items.forEach(([matrix, m], i) => {
          mesh.setMatrixAt(i, matrix);
          if (mat === base) mesh.setColorAt(i, new T.Color(m));
        });
        mesh.castShadow = !mat.isMeshBasicMaterial && geo !== plane;
        mesh.receiveShadow = true;
        layer.add(mesh);
      }
    batches.clear();
  }
  flush();
  // Every optional piece owns its render batches, lights and collision boxes.
  // Warm them together, then toggle only the groups on a successful purchase.
  function makeLayer(id, draw) {
    flush();
    const group = new T.Group();
    group.name = id;
    layer = group;
    world.add(group);
    draw();
    flush();
    layer = world;
    return group;
  }
  function part(id, enabled, draw) {
    layers.push({ group: makeLayer(id, draw), enabled });
  }
  function wing(s) {
    const x = s * 10;
    box(edge, x, -0.38, 0, 5.99, 0.54, 8.92);
    box(wood, x, -0.17, 0, 5.99, 0.22, 8.85);
    flat(floor, x, 0, 6, 8.5, 0);
    box(plaster, x, 1.82, -4.36, 5.99, 3.71, 0.28);
    box(pine, x, 0.51, -4.18, 5.99, 1.04, 0.2);
    for (const h of [0.12, 1.04, 3.52]) box(beam, x, h, -4.11, 5.98, 0.18, 0.31);
    for (const a of [7.38, 12.78]) box(beam, s * a, 1.85, -4, 0.17, 3.77, 0.31);
    box(pine, 13 * s, 0.6, 0, 0.26, 1.2, 8.5);
    box(beam, 13 * s, 1.21, 0, 0.36, 0.19, 8.6);
    box(beam, x, 0.16, 4.26, 5.99, 0.37, 0.29);
    box(oak, x, 0.37, 4.26, 5.99, 0.08, 0.32);
    for (const z of [-3.94, -0.36, 4.24]) {
      box(beam, s * 13, 0.74, z, 0.38, 1.48, 0.38);
      box(honey, s * 13, 1.51, z, 0.41, 0.08, 0.41);
    }
    lamp(13 * s, 1.55, -0.36, 1.28);
    box(honey, 7.06 * s, 0.018, 1.1, 0.39, 0.03, 2.23);
    // A sunlit glass wall in the east, a smaller reading window to the west.
    for (const a of s === 1 ? [8.75, 11.3] : [8.71]) {
      const wx = a * s;
      box(wood, wx, 2.13, -4, 2.52, 2.32, 0.23);
      add(plane, view, wx, 2.13, -3.85, 2.35, 2.11, 1);
      for (const i of [-1, 1]) box(beam, wx + i * 0.39, 2.13, -3.78, 0.052, 2.12, 0.085);
      box(oak, wx, 2.21, -3.77, 2.38, 0.075, 0.08);
      box(oak, wx, 1.08, -3.74, 2.53, 0.11, 0.51);
      flat(sunPrint, wx + 0.4, -1.35, 2.31, 3.35, 0.055);
      paneGlow.push(glow(wx, 2.22, -3.57, 3.86, 0xffdd86, 0.36));
    }
    if (s === 1) {
      rug(tealRug, 9.91, 0.04, 3.85, 3.05);
      for (const [a, b, k] of [
        [7.87, -3.19, 0.85],
        [12.22, -3.2, 0.87],
        [8.17, 3.44, 0.71],
        [12.13, 3.32, 1.04],
        [11.26, 3.49, 0.51],
      ]) {
        pot(a, 0, b, k, a < 9 ? jade : clay, 2);
        block(a, b, k, k);
      }
      for (const a of [8.89, 10.3, 11.41]) pot(a, 1.14, -3.63, 0.34, jade, 1);
      for (const a of [7.68, 12.35]) {
        cyl(beam, a, 3.04, -3.5, 0.031, 0.91);
        pot(a, 2.24, -3.5, 0.46, cream, 2);
      }
    } else {
      rug(scarlet, -10.28, 0.04, 4.25, 3.56);
      cabinet(-8.63, -3.19, 1.88, 0.91, 0.97);
      lamp(-8.15, 0.92, -3.14, 1.27);
      books(-9.37, 0.92, -3.18, 5);
      cabinet(-11.21, 3.32, 2.54, 0.72, 0.91);
      pot(-12.04, 0.73, 3.33, 0.49, jade, 2);
      books(-11.42, 0.73, 3.28, 6);
      pot(-8.21, 0, 3.32, 0.66, clay, 1);
      block(-8.21, 3.32, 0.67, 0.67);
    }
  }
  if (!furnish) {
    for (const [side, n] of [
      [1, 1],
      [-1, 2],
    ]) {
      await pause();
      part(
        'panel' + n,
        (h) => h.level < n,
        () => {
          box(pine, 7.09 * side, 0.58, 1.1, 0.24, 1.17, 2.3);
          box(beam, 7.09 * side, 1.2, 1.1, 0.36, 0.16, 2.25);
          box(wood, 7.09 * side, 1.29, 1.1, 0.32, 0.045, 2.25);
        },
      );
      part(
        'wing' + n,
        (h) => h.level >= n,
        () => wing(side),
      );
    }
    await pause();
    function item(id, draw) {
      part(id, (h) => h.items.includes(id), draw);
    }
    item('runner', () => rug(tealRug, 1.79, 1.23, 1.39, 3.47));
    item('pendant', () => {
      const x = -2.39,
        z = 0.73;
      cyl(brass, x, 3.35, z, 0.04, 1.07);
      cyl(beam, x, 2.88, z, 0.48, 0.1);
      ball(lampGlass, x, 2.58, z, 0.83, 0.71, 0.8);
      for (let j = 0; j < 8; j++) {
        const a = (j * pi) / 4;
        ball(j % 2 ? 0xf49979 : 0xffc393, x + 0.36 * cos(a), 2.55, z + 0.36 * sin(a), 0.25, 0.6, 0.25);
      }
      cyl(brass, x, 2.23, z, 0.47, 0.1);
      cyl(clay, x, 2.05, z, 0.067, 0.31);
      glow(x, 2.51, z + 0.46, 2.4, 0xffad55, 0.76);
    });
    item('blooms', () => {
      for (let i = 0; i < 3; i++) {
        const x = 12.39 - i * 0.4;
        const h = 1.19 - i * 0.42;
        box(wood, x, h / 2, 0.11, 0.4, h, 2.45);
        box(honey, x, h, 0.11, 0.45, 0.08, 2.55);
        for (let j = -1; j <= 1; j++)
          pot(x, h + 0.05, j * 0.77 + 0.12, 0.42, j === i ? clay : cream, ((j + i + 3) % 2) + 1);
      }
      block(11.99, 0.11, 1.22, 2.47);
    });
    item('sofa', () => {
      shadow(9.97, -2.31, 4.94, 2.34);
      box(wood, 9.97, 0.29, -2.31, 3.03, 0.42, 1.12);
      box(jade, 9.97, 0.95, -2.79, 3.09, 1.18, 0.32, -0.12);
      for (const i of [-1, 1]) {
        box(0x82b896, 9.97 + i * 0.674, 0.57, -2.21, 1.32, 0.26, 1.03);
        box(oak, 9.97 + i * 1.46, 0.63, -2.28, 0.24, 0.81, 1.32);
        box(honey, 9.97 + i * 1.46, 1.06, -2.28, 0.3, 0.1, 1.41);
        box(i === 1 ? 0xffad78 : cream, 9.97 + i * 0.92, 1.02, -2.49, 0.69, 0.68, 0.23, -0.19, 0, i * 0.19);
      }
      // Reserve the gap to the windows, too. A purchase must never trap
      // the player between the seat and the flowerpots.
      block(9.97, -2.81, 3.11, 2.39);
    });
    await pause();
    item('shelves', () => {
      cabinet(-11.37, -3.34, 2.28, 0.76, 1.01);
      box(beam, -11.37, 1.93, -3.79, 2.28, 2.38, 0.17);
      for (const x of [-12.46, -10.28]) box(wood, x, 1.92, -3.45, 0.14, 2.34, 0.78);
      for (let j = 0; j < 4; j++) {
        box(oak, -11.37, 1.34 + 0.61 * j, -3.45, 2.37, 0.086, 0.85);
        books(-12.25, 0.78 + 0.61 * j, -3.37, j === 1 ? 7 : 13);
      }
      jug(-10.8, 1.39, -3.35, 0.51, jade);
      pot(-11.94, 3.22, -3.46, 0.4, clay, 2);
    });
    item('desk', () => {
      table(-10.33, -0.45, 2.87, 0.98, 1.33);
      stool(-10.31, 0.81);
      lamp(-11.34, 0.99, -0.64, 1.32);
      books(-9.61, 0.99, -0.76, 4);
      for (const s of [-1, 1]) {
        box(cream, -10.32 + s * 0.24, 1.03, -0.18, 0.47, 0.067, 0.62, 0, 0, s * 0.075);
        for (let i = 0; i < 6; i++) box(wood, -10.32 + s * 0.24, 1.08, -0.39 + i * 0.078, 0.3, 0.01, 0.014);
      }
    });
  }
  function decorate(house) {
    level = house.level;
    for (const { group, enabled } of layers) group.visible = enabled(house);
  }
  const sun = own(new T.DirectionalLight(0xffe0a3, 2)),
    sky = new T.HemisphereLight(0xffefe1, 0xb18b97, 1.28);
  sun.position.set(-4, 10, -5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 0.1, far: 31 });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.016;
  sun.shadow.bias = -0.00028;
  world.background = new T.Color(0x211721);
  // Match the farm's shader variants for the shared farmer and plant materials.
  world.fog = new T.FogExp2(0xffdeb8, 0.001);
  world.add(sun, sky, sun.target);
  function light(x, y, z, color, d) {
    let l = new T.PointLight(color, 2, d, 1.65);
    l.position.set(x, y, z);
    world.add(l);
    return l;
  }
  const hearth = light(...room.focus);
  const lights = room.lamps
    ? room.lamps.map((args) => light(...args))
    : [
        light(3.27, 1.83, -2.98, 0xffad53, 5.5),
        light(6.12, 1.72, 2.52, 0xffa545, 4.6),
        light(-2.65, 2.73, 1.02, 0xffbc67, 6),
      ];
  const dust = own(
    new T.InstancedMesh(
      plane,
      basic({
        map: aura,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        color: 0xffdc83,
      }),
      80,
    ),
  );
  dust.frustumCulled = false;
  world.add(dust);
  let mode = 0;
  function lighting({ mood, minutes, mix, color }) {
    mode = mood;
    sky.intensity = mix(1.46, 1.27, 0.98);
    color(sky.color, 0xfff6ef, 0xffdfdc, 0xabc2ff);
    sun.intensity = mix(2.14, 1.83, 0.56);
    color(sun.color, 0xffe6bb, 0xffa24f, 0x91abff);
    color(view.color, 0xfffff8, 0xff9961, 0x4866a4);
    sunPrint.opacity = mix(0.37, 0.28, 0.065);
    color(sunPrint.color, 0xffffee, 0xff8034, 0x659aff);
    paneGlow.forEach((o) => {
      o.material.opacity = mix(0.49, 0.45, 0.24);
      color(o.material.color, 0xffe198, 0xff7a32, 0x6699ff);
    });
    lights.forEach((o) => (o.intensity = mix(1.12, 3.13, 5.56)));
    hearth.intensity = mix(1.8, 3.1, 5.7);
    room.lighting?.(minutes);
  }
  function frame(t, running, x, z) {
    const follow = Math.max(0.04, 1 - camera.aspect * 0.63);
    const pan = x > 0 ? level >= 1 : level >= 2;
    const cx = x * follow + (pan ? (1 - follow) * Math.sign(x) * Math.max(0, Math.abs(x) - 3.6) : 0),
      cz = 0.12 + mid + (z - mid) * (barn ? 0.145 : 0.083);
    camera.position.set(cx + 0.91, 16.2, cz + 21.35);
    camera.lookAt(cx, 1.19, cz);
    if (!furnish) {
      sun.position.x = cx - 4;
      sun.target.position.x = cx;
    }
    room.frame?.(t, mode, hearth);
    for (let i = 0; i < 80; i++) {
      const h = (i * 1.37 + t * 0.19) % 3.3;
      pivot.position.set(
        (i % 2 ? 2.54 : -2.54) + 1.1 - 0.42 * h + sin(2.4 * i + t * 0.47),
        h,
        -3.4 + ((i * 1.776) % 5) + 0.31 * cos(t + i),
      );
      pivot.rotation.set(-0.6, 0, 0);
      pivot.scale.setScalar(0.058 * (0.5 + 0.5 * sin(i + t * 1.8)));
      pivot.updateMatrix();
      dust.setMatrixAt(i, pivot.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
    return room.name;
  }
  return {
    textures: Array.from(owned).filter((o) => o.isTexture),

    world,
    frame,
    lighting,
    doors: [
      {
        x: 0,
        z: 3.53 + extension,
        width: 0.78,
        edge: 3.81 + extension,
        sign: 1,
        box: [0, 3.65 + extension, 1.86, 1.51, 0.12],
        label: '出门',
        to: entrance.from,
        arrival: entrance.returnAt,
      },
    ],
    decorate: furnish ? undefined : decorate,
    occupied: (id, x, z) => solid.some((box) => box[4].name === id && overlaps(box, x, z)),
    objects: room.objects,
    indoor: true,
    fov: (a) => Math.min(26, Math.max(barn ? 23.9 : 21.7, 35.4 / a)),
    floor: () => 0.032,
    walk: (x, z) =>
      (Math.abs(x) < 6.61 ||
        ((x > 0 ? level >= 1 : level >= 2) &&
          Math.abs(x) < 12.59 &&
          (Math.abs(x) > 7.54 || (z > 0.34 && z < 1.91)))) &&
      z > -3.71 &&
      z < 4 + extension &&
      (z < 3.67 + extension || Math.abs(x) < 0.79) &&
      !solid.some((box) => box[4].visible && overlaps(box, x, z)),
    dispose() {
      world.clear();
      for (const resource of owned) resource.dispose();
      owned.clear();
    },
  };
}
