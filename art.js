// Peachbrook · Draw original low-resolution canvas textures at startup.
let seed = 827431;
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  r = (a, b) => a + rand() * (b - a),
  pick = (a) => a[Math.floor(rand() * a.length)],
  I = Math.floor,
  tau = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos;
function paint(w, h, fn) {
  let cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  let c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  let rect = (x, y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect(I(x), I(y), Math.ceil(w), Math.ceil(h));
  };
  let oval = (x, y, a, b, k) => {
    c.fillStyle = k;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, tau);
    c.fill();
  };
  let poly = (p, k) => {
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(I(p[i]), I(p[i + 1]));
    c.fillStyle = k;
    c.fill();
  };
  fn(c, rect, oval, poly);
  return cv;
}
const bank = (z) => 6.55 + 0.86 * sin(z * 0.55) + 0.3 * sin(z * 1.13),
  pathZ = (x) => -0.42 + 0.38 * sin(x * 0.74) - 0.4 * cos(x * 0.37),
  soil = (x, z) =>
    x * 64 + 1024 >= garden.left - 24 &&
    x * 64 + 1024 < garden.right + 24 &&
    z * 64 + 1024 >= garden.top - 24 &&
    z * 64 + 1024 < garden.bottom + 24;
// Texture atlas coordinates are in source pixels. Keep a little room around each silhouette.
async function loadArt() {
  const [trees, items] = await Promise.all(
    ['orchard', 'garden'].map(async (name) => {
      const img = new Image();
      img.src = name + '.webp';
      await img.decode();
      return img;
    }),
  );
  function frame(img, x, y, w, h, size) {
    let width = Math.round((size * w) / h);
    return paint(width, size, (c) => {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';

      c.drawImage(img, x, y, w, h, 0, 0, width, size);
    });
  }
  const plants = [
    [0, 0, 630, 587, 372],
    [632, 0, 622, 587, 372],
    [0, 597, 590, 311, 116],
    [630, 597, 617, 311, 112],
    [0, 928, 589, 298, 112],
    [632, 928, 617, 298, 112],
  ].map((a) => frame(trees, ...a));
  const objects = [
    [69, 69, 286, 293, 49],
    [528, 144, 194, 194, 36],
    [886, 69, 296, 293, 49],
    [122, 570, 191, 152, 28],
    [482, 504, 284, 226, 58],
    [858, 424, 368, 339, 68],
    [4, 830, 416, 386, 128],
    [431, 841, 383, 373, 113],
  ].map((a) => frame(items, ...a));
  return { plants, objects };
}
// Coordinates are in the 64-pixel-per-unit meadow texture. Each 3 by 3 bed
// has a permanent grass strip between it and its neighbours.
const garden = {
  left: 272,
  top: 1184,
  dx: 70,
  dz: 76,
  pitchX: 306,
  pitchZ: 340,
  get right() {
    return this.left + this.pitchX * 2 + 3 * this.dx;
  },
  get bottom() {
    return this.top + this.pitchZ + 3 * this.dz;
  },
  get originX() {
    return this.left - 24;
  },
  get originZ() {
    return this.top - 24;
  },
  corner(id) {
    return [this.left + (id % 3) * this.pitchX, this.top + Math.floor(id / 3) * this.pitchZ];
  },
};
function terrain() {
  // Keep the ploughed patch separate so purchasing land only repaints a rectangle.
  const { originX, originZ } = garden,
    width = garden.right - originX + 24,
    height = garden.bottom - originZ + 24;
  const furrows = paint(width, height, () => {}),
    dirt = furrows.getContext('2d'),
    beds = dirt.createImageData(width, height);
  const canvas = paint(2048, 2048, (c, B, O, P) => {
    const im = c.createImageData(2048, 2048),
      d = im.data,
      n = new Float32Array(65536).map(() => rand() * 2 - 1);
    function noise(x, y) {
      let i = I(x),
        j = I(y),
        a = x - i,
        b = y - j,
        k = (j & 255) * 256;
      return (
        (1 - b) * (n[k + (i & 255)] * (1 - a) + n[k + ((i + 1) & 255)] * a) +
        b * (n[((k + 256) & 65535) + (i & 255)] * (1 - a) + n[((k + 256) & 65535) + ((i + 1) & 255)] * a)
      );
    }
    function cobble(x, z) {
      let a = 9,
        b = 9,
        id = 0,
        dx = 0,
        dy = 0;
      for (let j = I(z) - 1; j <= I(z) + 1; j++)
        for (let i = I(x) - 1; i <= I(x) + 1; i++) {
          let l = (i + 256 * j) & 65535,
            u = x - i - 0.5 - 0.39 * n[l],
            v = z - j - 0.5 - 0.39 * n[(l + 2399) & 65535],
            s = u * u + v * v;
          if (s < a) {
            b = a;
            a = s;
            dx = u;
            dy = v;
            id = l;
          } else if (s < b) b = s;
        }
      let edge = b - a;
      return edge < 0.046
        ? 0.61 + n[id] * 0.08
        : 0.99 + 0.12 * n[(id + 137) & 65535] - 0.08 * a - (edge < 0.155 ? 0.27 : 0.045) * (dy + dx);
    }
    for (let j = 0, k = 0; j < 2048; j++) {
      let z = j / 64 - 16,
        river = bank(z);
      for (let i = 0; i < 2048; i++, k += 4) {
        let x = i / 64 - 16,
          grain = noise(i / 4, j / 4),
          m = noise(i / 22, j / 22),
          l = noise(i / 94, j / 94),
          a = grain * 0.068 + m * 0.14 + l * 0.14,
          path = Math.min(
            Math.abs(z - pathZ(x)) - 0.8,
            Math.abs(x - 2.38 - 0.16 * sin(z)) - 0.66 + Math.max(0, -z) * 1.3,
            Math.abs(x - 0.55 - sin(z * 0.8) * 0.7) - 0.82 + Math.max(0, z) * 1.3,
            Math.abs(x + 3.62) - 0.74 + Math.max(0, z, -3 - z),
          ),
          v = Math.abs(x - river) - 1.54 + a * 0.63,
          f = i >= originX && i < originX + width && j >= originZ && j < originZ + height;
        let t = 1 + grain * 0.086 + m * 0.113 + l * 0.129 + r(-0.07, 0.07),
          R = 81 + l * 14,
          G = 125 + l * 9,
          D = 63 + l * 4;
        if (v < 0.19) {
          R = 50;
          G = 77;
          D = 57;
        } else if (f) {
          const grassTone = t;

          const u = ((i - garden.left) % garden.pitchX) / garden.dx - 0.5,
            g = ((j - garden.top) % garden.pitchZ) / garden.dz - 0.5;
          let dx = u - Math.round(u),
            dz = g - Math.round(g);
          t *=
            1.03 -
            0.19 * Math.pow(Math.max(Math.abs(dx), Math.abs(dz)) * 2, 6) +
            0.045 * sin(z * 24 + grain + m);
          t += grain * 0.128 + r(-0.087, 0.087);
          const at = ((j - originZ) * width + i - originX) * 4;
          beds.data[at] = 120 * t;
          beds.data[at + 1] = 83 * t;
          beds.data[at + 2] = 58 * t;
          beds.data[at + 3] = 255;
          t = grassTone;
        } else if (path < a) {
          R = 171;
          G = 146;
          D = 116;
          t *= cobble(i / 17 + 0.027 * grain + 0.07 * m, j / 15 + 0.04 * grain + 0.07 * l);
          if (path > a - 0.16) t *= 0.78;
        } else if (path < a + 0.12) {
          R = 116;
          G = 115;
          D = 67;
        }
        let shade = Math.hypot(
          Math.max(0, Math.abs(x + 3.58) - 3.09),
          Math.max(0, Math.abs(z + 4.32) - 1.87),
        );
        t *= 0.52 + 0.48 * Math.min(1, shade * 1.24);
        d[k] = R * t;
        d[k + 1] = G * t;
        d[k + 2] = D * t;
        d[k + 3] = 255;
      }
    }
    c.putImageData(im, 0, 0);
    dirt.putImageData(beds, 0, 0);
    for (let i = 0; i < 27000; i++) {
      let x = r(-13, 13),
        z = r(-11, 14),
        u = x * 64 + 1024,
        v = z * 64 + 1024;
      if (soil(x, z)) {
        let b = r(0.35, 2.4);
        dirt.fillStyle = '#49281080';
        dirt.fillRect(u - originX, v - originZ, b * 2, b);
        dirt.fillStyle = '#e9b780a0';
        dirt.fillRect(u - originX, v - originZ, b, 1);
      }
      if (
        Math.abs(z - pathZ(x)) < 0.71 ||
        (Math.abs(x - 0.55 - sin(z * 0.8) * 0.7) < 0.76 && z < 0) ||
        (Math.abs(x + 3.58) < 0.7 && z < 0)
      )
        continue;
      let light = pick(['#d8e28550', '#bed26f70', '#21371f77', '#102d1f45', '#fbf2cc65']);
      for (let k = 0; k < 5; k++) {
        let a = u + r(-7, 7),
          b = v + r(-5, 4);
        P([a - 1, b, a + r(-3, 3), b - r(2, 6), a + 2, b], light);
      }
      if (rand() < 0.064) {
        for (let j = 0; j < 5; j++)
          O(u + 1.55 * cos(j * 1.257), v + 1.55 * sin(j * 1.257), 1.24, 1.25, '#fff5d9');
        B(u - 1, v - 1, 2, 2, '#ffc856');
      }
    }
    for (let i = 0; i < 1100; i++) {
      let x = r(-11, 11),
        z = r(-7, 8);
      if (Math.abs(x - 3.38) + Math.abs(z + 4.32) > r(3, 12) && Math.abs(x + 8) + Math.abs(z + 3) > r(3, 8))
        continue;
      O(x * 64 + 1024, z * 64 + 1024, r(0.9, 2.9), r(0.9, 1.88), pick(['#f8bdba', '#ffede6', '#ecc9b7']));
    }
  });
  canvas.furrows = furrows;
  return canvas;
}
function pattern(kind) {
  return paint(256, 256, (c, B, O, P) => {
    B(0, 0, 256, 256, '#573528');
    if (kind === 'tile') {
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 8; i++) {
          const x = i * 32,
            y = j * 32;
          let g = c.createLinearGradient(x, 0, x + 32, 0);
          ['#793829', '#9e4933', '#df8550', '#ef9b60', '#d87843', '#b15134', '#8a412d'].forEach((v, i) =>
            g.addColorStop(i / 6, v),
          );
          B(x, y, 31, 31, g);
          const shade = c.createLinearGradient(0, y, 0, y + 32);
          shade.addColorStop(0, '#32142199');
          shade.addColorStop(0.38, '#32142110');
          shade.addColorStop(0.9, '#ffe1a11a');
          shade.addColorStop(1, '#ffca7680');
          B(x, y, 31, 31, shade);
          B(x, y, 31, 31, pick(['#732f241e', '#ffcf8414', '#42172128', '#ffe09816']));
          for (let t = 0; t < 18; t++)
            B(x + r(0, 30), y + r(0, 28), 1, r(1, 6), rand() < 0.6 ? '#73332324' : '#ffd49726');
        }
    } else {
      const wood = kind === 'wood';
      for (let j = 0; j < 8; j++) {
        B(
          0,
          j * 32,
          256,
          wood ? 30 : 32,
          wood ? pick(['#925835', '#a9663c', '#9a5b39', '#a76542']) : '#f2d9b7',
        );
        B(0, j * 32, 256, 2, wood ? '#ce8c56' : '#cead91');
        for (let k = 0; k < 9; k++) {
          c.beginPath();
          for (let t = 0; t <= 256; t += 4)
            c.lineTo(t, j * 32 + 1.8 + k * 3.34 + sin(t / 11 + k * 3) * sin(t / 45 + j));
          c.strokeStyle = wood ? '#46201444' : '#ffeacb48';
          c.stroke();
        }
      }
    }
    for (let i = 0; i < 19500; i++)
      B(rand() * 256, rand() * 256, 1, 1, rand() < 0.5 ? '#1606001f' : '#fff7c81e');
  });
}
function lace() {
  return paint(384, 384, (c, B, O, P) => {
    for (let i = 0; i < 26; i++) {
      const q = rand() * tau,
        d = Math.sqrt(rand()) * 126,
        x = 192 + d * cos(q),
        y = 192 + d * sin(q);
      for (let j = 0; j < 29; j++) {
        let u = x + r(-37, 37),
          v = y + r(-36, 36);
        O(u, v, r(2, 9), r(3, 10), '#fff');
      }
    }
  });
}

// Crop cards use a 48-pixel grid. Draw once per variety and phase, sharing
// the same textures across the field. The base is always at the soil line.
function cropSprite(id, stage) {
  return paint(48, 48, (ctx, B, O, P) => {
    const ripe = stage === 2,
      young = !stage;
    const ink = '#334322',
      dark = '#436521',
      mid = '#70a12e',
      high = '#b1ce40',
      sun = '#dae977';
    function leaf(x, y, dx, dy, w) {
      const a = x + dx,
        b = y + dy,
        n = w / Math.hypot(dx, dy),
        u = -dy * n,
        v = dx * n;
      for (const [f, color] of [
        [1, ink],
        [0.84, dy < 0 ? mid : dark],
      ]) {
        P(
          [
            x,
            y,
            x + dx * 0.33 + u * f,
            y + dy * 0.33 + v * f,
            x + dx * 0.74 + u * f * 0.82,
            y + dy * 0.74 + v * f * 0.82,
            a,
            b,
            x + dx * 0.68 - u * f * 0.63,
            y + dy * 0.68 - v * f * 0.63,
            x + dx * 0.25 - u * f,
            y + dy * 0.25 - v * f,
          ],
          color,
        );
      }
      P([x, y, x + dx * 0.5 - u * 0.6, y + dy * 0.5 - v * 0.6, a, b], dy < 0 ? high : mid);
      B(a - dx * 0.3, b - dy * 0.3, 2, 1, sun);
    }
    function fruit(x, y, w, h, shadow, body, light) {
      O(x, y, w + 0.7, h + 0.8, shadow);
      O(x, y - 1, w, h - 1, body);
      O(x - 1, y - 2, w * 0.73, h * 0.56, light);
      B(x - w * 0.5, y - h * 0.64, 2, 1, '#fff2ac');
    }
    const stem = (x, y, h) => {
      B(x - 1, y, 3, h, ink);
      B(x - 1, y, 1, h, high);
    };
    if (id === 'corn') {
      stem(24, 6, 39);
      for (let i = 0; i < 6; i++) {
        const s = i % 2 ? 1 : -1,
          y = 44 - i * 5;
        leaf(24, y, s * (19 - i), -14, 4);
        P([24 + s * (19 - i), y - 14, 24 + s * (15 - i), y - 14, 24 + s * (21 - i), y - 6], mid);
      }
      if (!young) {
        for (let j = -1; j < 2; j++)
          P(
            [24, 13, 23 + j * 6, 2 + Math.abs(j) * 2, 25 + j * 6, 3 + Math.abs(j) * 2],
            ripe ? '#f7ca48' : high,
          );
        for (const s of [-1, 1]) {
          const x = 24 + s * 7,
            y = 24 + s * 4;
          fruit(x, y, 4, 9, '#805022', ripe ? '#f3a722' : mid, ripe ? '#ffdf48' : high);
          for (let i = 0; i < 5; i++) B(x - 2, y - 6 + i * 2, 3, 1, ripe ? '#fff59b' : sun);
          leaf(x - s * 2, y + 9, s * 8, -12, 3);
        }
      }
    } else if (id === 'tomato') {
      B(22, 4, 3, 40, '#70422a');
      B(22, 5, 1, 39, '#dda85f');
      for (let j = 0; j < 5; j++) {
        const y = 39 - 6 * j,
          s = j % 2 ? 1 : -1;
        leaf(24, y, s * 18, -9, 7);
        leaf(24, y, -s * 14, -6, 6);
        leaf(24, y, s * 7, -13, 5);
      }
      if (!young)
        for (const [x, y] of [
          [27, 15],
          [13, 24],
          [36, 27],
          [22, 35],
        ]) {
          fruit(x, y, 5.6, 5.4, '#782819', ripe ? '#d93123' : '#a5b333', ripe ? '#ff6241' : '#dbe363');
          P(
            [
              x - 5,
              y - 5,
              x - 1,
              y - 6,
              x,
              y - 9,
              x + 2,
              y - 6,
              x + 5,
              y - 5,
              x + 1,
              y - 4,
              x - 1,
              y - 2,
              x - 1,
              y - 5,
            ],
            dark,
          );
        }
    } else if (id === 'strawberry') {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        leaf(24, 31, 19 * sin(a), 16 * cos(a) - 6, 8);
      }
      for (const [x, y] of [
        [11, 27],
        [25, 20],
        [34, 33],
        [19, 38],
      ]) {
        if (young || !ripe) {
          if (young && x !== 25) continue;
          for (let k = 0; k < 5; k++) O(x + 3 * cos(k * 1.257), y + 3 * sin(k * 1.257), 2.5, 2.5, '#fffbe9');
          O(x, y, 2, 2, '#ffbe38');
        } else {
          P(
            [x - 6, y - 4, x - 3, y - 7, x + 4, y - 7, x + 7, y - 3, x + 5, y + 2, x, y + 7, x - 5, y + 2],
            '#871530',
          );
          fruit(x, y - 2, 5, 4, '#c31c39', '#ec2649', '#ff5960');
          P([x - 5, y - 1, x + 5, y - 1, x, y + 6], '#ee274d');
          for (const dx of [-3, 0, 3]) B(x + dx, y + (dx ? -1 : 2), 1, 2, '#ffe485');
          leaf(x, y - 5, -6, -2, 2);
          leaf(x, y - 5, 5, -3, 2);
        }
      }
    } else if (id === 'carrot') {
      if (!young) {
        P([14, 29, 17, 22, 30, 22, 34, 29, 27, 43, 23, 46, 17, 39], '#8d381b');
        P([15, 29, 19, 23, 30, 24, 32, 29, 24, 44, 19, 39], '#ee6a1c');
        P([16, 29, 21, 24, 27, 26, 23, 41, 19, 37], '#ffad35');
        B(17, 32, 5, 1, '#ffe06c');
        B(25, 35, 5, 2, '#bc4817');
      }
      for (let i = -2; i <= 2; i++) {
        const y = young ? 44 : 27;
        leaf(24, y, i * 9, Math.abs(i) * 5 - 23, 4);
        for (let j = 1; j <= 3; j++)
          leaf(24 + i * j * 2, y - j * (5 - Math.abs(i)), i * 3 + (j % 2 ? 4 : -4), -6, 2.6);
      }
    } else {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        leaf(24, 27, 21 * Math.sin(a), 17 * Math.cos(a), 9);
      }
      if (!young) {
        for (const s of [-1, 1]) {
          for (let i = 0; i < 5; i++)
            O(24 + s * 14 + 3 * cos(i * 1.257), 19 + 3 * sin(i * 1.257), 2, 2, '#ffca38');
          O(24 + s * 14, 19, 2, 2, '#ea8219');
        }
        for (const j of [-2, 2, -1, 1, 0]) {
          fruit(
            24 + j * 5,
            33,
            6,
            10 - Math.abs(j),
            '#784518',
            ripe ? '#de6411' : dark,
            ripe ? '#ffae1f' : mid,
          );
        }
        B(23, 18, 4, 7, ink);
        B(23, 18, 2, 6, high);
      }
    }
  });
}
