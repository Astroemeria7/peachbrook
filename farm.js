'use strict';
async function begin() {
  const art = await loadArt();
  const T = THREE,
    $ = (id) => document.getElementById(id),
    scene = new T.Scene(),
    renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }),
    camera = new T.PerspectiveCamera(24, 1, 0.5, 78),
    canvas = renderer.domElement;
  document.body.prepend(canvas);
  renderer.shadowMap.enabled = true;
  // Keep full-resolution shadows. Reuse the map between character updates.
  renderer.shadowMap.autoUpdate = false;
  let shadowAt = -Infinity,
    mirrorAt = -Infinity;
  function invalidateLighting() {
    shadowAt = mirrorAt = -Infinity;
  }
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const dayLight = new T.DirectionalLight(0xffe4bb, 2.15),
    sky = new T.HemisphereLight(0xfff3eb, 0x9992ad, 1.48);
  dayLight.position.set(-9, 13, 6);
  dayLight.castShadow = true;
  Object.assign(dayLight.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 0.1, far: 45 });
  dayLight.shadow.mapSize.set(2048, 2048);
  dayLight.shadow.normalBias = 0.011;
  dayLight.shadow.bias = -0.00035;
  scene.add(sky, dayLight);
  scene.fog = new T.FogExp2(0xffebcd, 0.003);
  const plane = new T.PlaneGeometry(1, 1),
    cube = new T.BoxGeometry(),
    pivot = new T.Object3D();
  function tex(cv, smooth = false) {
    const t = new T.CanvasTexture(cv);
    t.colorSpace = T.SRGBColorSpace;
    t.magFilter = smooth ? T.LinearFilter : T.NearestFilter;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  }
  const matCache = new Map(),
    batch = new Map(),
    lights = [],
    solids = [];
  function material(v) {
    if (v.isMaterial) return v;
    if (!matCache.has(v)) matCache.set(v, new T.MeshLambertMaterial({ color: v }));
    return matCache.get(v);
  }
  function tiled(kind, u, v) {
    let t = tex(pattern(kind));
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(u, v);
    return new T.MeshLambertMaterial({ map: t, side: T.DoubleSide });
  }
  const tiles = tiled('tile', 3.36, 1.14),
    boards = tiled('wood', 2, 1.6),
    wall = tiled('wall', 1.5, 1.5),
    oak = 0x754129,
    dark = 0x452724,
    glass = new T.MeshBasicMaterial({ color: 0xffe6ab });
  function place(geo, m, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    m = material(m);
    if (!batch.has(m)) batch.set(m, new Map());
    let set = batch.get(m);
    if (!set.has(geo)) set.set(geo, []);
    pivot.position.set(x, y, z);
    pivot.scale.set(w, h, d);
    pivot.rotation.set(rx, ry, rz);
    pivot.updateMatrix();
    set.get(geo).push(pivot.matrix.clone());
  }
  const box = (...a) => place(cube, ...a);
  function flush() {
    for (let [m, set] of batch)
      for (let [g, ms] of set) {
        let inst = new T.InstancedMesh(g, m, ms.length);
        ms.forEach((ma, i) => inst.setMatrixAt(i, ma));
        inst.castShadow = !m.isMeshBasicMaterial;
        inst.receiveShadow = true;
        scene.add(inst);
      }
    batch.clear();
  }
  function cardMat(cv) {
    return new T.MeshLambertMaterial({ map: tex(cv, true), alphaTest: 0.44, side: T.DoubleSide });
  }
  const grassCanvas = terrain(),
    ground = grassCanvas.getContext('2d');
  const footprint = paint(64, 64, (c, B) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#100f22ad');
    g.addColorStop(0.52, '#10101e5e');
    g.addColorStop(1, '#10101e00');
    B(0, 0, 64, 64, g);
  });
  function ambient(x, z, w, h, opacity = 1) {
    ground.globalAlpha = opacity;
    ground.drawImage(footprint, 1024 + 64 * (x - w * 0.5), 1024 + 64 * (z - h * 0.5), 64 * w, 64 * h);
    ground.globalAlpha = 1;
  }
  function card(m, x, z, w, h, y = 0, turn = 0) {
    let tilt = h > 2 ? 0.102 : 0.29;
    place(plane, m, x, y + h * 0.5 * Math.cos(tilt), z - h * 0.5 * Math.sin(tilt), w, h, 1, -tilt, turn);
    if (y < 0.2) ambient(x, z, Math.abs(w) * 1.18, Math.abs(w) * 0.66, h > 1 ? 0.73 : 0.31);
  }
  const meadow = new T.Mesh(plane, new T.MeshLambertMaterial({ map: tex(grassCanvas, true) }));
  meadow.rotation.x = -Math.PI / 2;
  meadow.scale.set(32, 32, 1);
  meadow.receiveShadow = true;
  scene.add(meadow);
  const aura = tex(
    paint(96, 96, (c, B) => {
      const g = c.createRadialGradient(48, 48, 1, 48, 48, 48);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.28, '#ffffff75');
      g.addColorStop(1, '#ffffff00');
      B(0, 0, 96, 96, g);
    }),
  );
  function glow(x, y, z, s) {
    let o = new T.Sprite(
      new T.SpriteMaterial({
        map: aura,
        color: 0xff912a,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    scene.add(o);
    lights.push(o);
  }
  function lantern(x, z, h) {
    for (let j of [-1, 1])
      for (let k of [-1, 1]) box(dark, x + j * 0.122, h + 0.19, z + k * 0.114, 0.024, 0.355, 0.025);
    box(0xb2884b, x, h * 0.28, z, 0.15, 0.12, 0.15);
    box(dark, x, 0.15, z, 0.21, 0.3, 0.21);
    place(new T.CylinderGeometry(0.045, 0.27, 0.16, 4), 0x464339, x, h + 0.46, z, 1, 1, 1, 0, Math.PI / 4);

    box(dark, x, h / 2, z, 0.102, h, 0.102);
    box(oak, x, h - 0.04, z, 0.33, 0.12, 0.32);
    box(glass, x, h + 0.17, z, 0.235, 0.33, 0.225);
    box(dark, x, h + 0.365, z, 0.36, 0.1, 0.35);
    box(0xb27339, x, h + 0.55, z, 0.16, 0.1, 0.17);
    glow(x, h + 0.16, z + 0.14, 1.65);
  }
  function cottage() {
    const x = -3.58,
      z = -4.32,
      w = 6.15,
      f = z + 1.81;
    solids.push([x, z, 3.25, 2.04]);
    box(0x826550, x, 0.22, z, w + 0.18, 0.44, 3.75);
    box(wall, x, 1.43, z, w, 2.25, 3.62);
    for (let a of [-3, -2.8, -0.85, 0.85, 2.8, 3]) box(oak, x + a, 1.48, f + 0.04, 0.15, 2.38, 0.21);
    for (let y of [0.43, 2.33, 2.55]) box(oak, x, y, f + 0.06, w + 0.16, 0.14, 0.19);
    for (let s of [-1, 1]) {
      let a = x + s * 1.9;
      box(dark, a, 1.46, f + 0.045, 1.39, 1.43, 0.16);
      box(glass, a, 1.46, f + 0.14, 1.17, 1.19, 0.05);
      for (let i of [-1, 1]) box(oak, a + i * 0.19, 1.46, f + 0.18, 0.047, 1.22, 0.065);
      box(oak, a, 1.55, f + 0.18, 1.2, 0.064, 0.06);
      box(boards, a, 0.81, f + 0.23, 1.58, 0.26, 0.45);
      box(0xbb844e, a, 0.93, f + 0.24, 1.66, 0.085, 0.46);
      glow(a, 1.5, f + 0.22, 2.4);
      for (let j = -1; j <= 1; j++) card(flowers[j + 1], a + j * 0.44, f + 0.43, 0.6, 0.48, 0.89);
      box(tiles, x, 3.42, z + s * 1.18, w + 0.78, 0.15, 3.04, s * 0.672);
      box(oak, x, 2.43, z + s * 2.37, w + 0.88, 0.2, 0.18);
      for (let i of [-1, 1]) box(oak, x + i * 3.44, 3.38, z + s * 1.18, 0.16, 0.24, 3.12, s * 0.672);
    }
    const ridge = new T.CylinderGeometry(0.137, 0.155, 0.388, 12);
    for (let j = 0; j < 19; j++)
      place(ridge, j % 3 ? 0xb95831 : 0xc8693a, x - 3.33 + j * 0.37, 4.42, z, 1, 1, 1, 0, 0, Math.PI / 2);
    for (let j = 0; j < 6; j++)
      box(j % 2 ? 0x966148 : 0x855442, x - 2.12, 3.91 + j * 0.163, z - 0.32, 0.68, 0.155, 0.68);
    box(dark, x - 2.12, 4.86, z - 0.32, 0.84, 0.18, 0.85);
    box(dark, x, 1.26, f + 0.1, 1.45, 2.04, 0.18);
    box(boards, x, 1.18, f + 0.19, 1.22, 1.89, 0.07);
    for (let i = -2; i <= 2; i++) box(0x603729, x + i * 0.216, 1.18, f + 0.23, 0.018, 1.83, 0.03);
    box(0xf2b54f, x + 0.42, 1.03, f + 0.27, 0.1, 0.12, 0.105);
    box(glass, x, 1.7, f + 0.24, 0.76, 0.44, 0.04);
    box(oak, x, 1.7, f + 0.28, 0.054, 0.48, 0.04);
    for (let j = 0; j < 3; j++)
      box(0xa18970, x, 0.06 + j * 0.085, f + 0.84 - j * 0.22, 1.8 - j * 0.14, 0.16, 0.52);
    // Rafters, timber bracing, fieldstone footings, glazed dormer and chimney.
    for (let i = 0; i < 21; i++) box(oak, x - 3.22 + i * 0.322, 2.33, z + 2.22, 0.084, 0.14, 0.42, 0.32);
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 16; i++)
        box(
          pick([0x957459, 0xaf9270, 0x9a8369, 0x826950]),
          x - 2.92 + i * 0.38 + 0.048 * k,
          0.114 + k * 0.19,
          f + 0.07,
          0.367,
          0.178,
          0.1,
        );
    for (let dir of [-1, 1]) {
      box(oak, x + dir * 2.72, 2, f + 0.19, 0.097, 0.85, 0.1, 0, 0, -dir * 0.68);
      box(0xc08b58, x + dir * 0.92, 1.96, f + 0.74, 0.18, 0.091, 0.19);
      for (let off of [-1, 1]) {
        let wx = x + 1.9 * dir + 0.84 * off;
        box(0x39635e, wx, 1.48, f + 0.18, 0.265, 1.27, 0.072);
        for (let j = 0; j < 7; j++) box(0x567d70, wx, 1 + j * 0.163, f + 0.225, 0.245, 0.117, 0.06, -0.21);
      }
    }
    for (let i = 0; i < 3; i++) box(0x6d3e24, x, 0.6 + i * 0.49, f + 0.254, 1.17, 0.063, 0.054);
    for (let i of [-0.52, 0.52]) box(0xbd8150, x + i, 1.18, f + 0.26, 0.069, 1.78, 0.07);
    for (let i = 0; i < 3; i++) box(0xb58051, x + (i - 1) * 0.225, 1.65, f + 0.29, 0.032, 0.43, 0.06);
    // Timbered triangular dormer, ridge faces the path.
    const s = new T.Shape();
    s.moveTo(-1.42, 0);
    s.lineTo(0, 1.34);
    s.lineTo(1.42, 0);
    place(new T.ShapeGeometry(s), wall, x, 2.43, f + 0.91, 1, 1, 1);
    box(dark, x, 2.39, f + 0.93, 3.01, 0.13, 0.16);
    for (let dir of [-1, 1]) {
      box(tiledDormer, x + dir * 0.75, 3.11, f - 0.32, 2.17, 0.13, 2.84, 0, 0, -dir * 0.76);
      box(oak, x + dir * 0.75, 3.11, f + 1.11, 2.28, 0.19, 0.17, 0, 0, -dir * 0.76);
      box(oak, x + dir * 0.91, 1.52, f + 0.74, 0.124, 2.2, 0.13);
      box(oak, x + dir * 0.61, 2.68, f + 0.95, 0.1, 0.56, 0.11);
    }
    box(oak, x, 3.02, f + 0.95, 0.12, 1.28, 0.1);
    const ring = new T.CylinderGeometry(0.29, 0.29, 0.1, 20);
    // Brass flower in the dormer oculus.
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      box(0x764128, x + 0.115 * sin(a), 2.97 + 0.115 * cos(a), f + 1.139, 0.025, 0.21, 0.021, 0, 0, -a);
    }
    place(ring, 0xe3a34a, x, 2.97, f + 1.169, 0.21, 0.2, 0.21, Math.PI / 2);
    place(ring, dark, x, 2.97, f + 1.01, 1, 1, 1, Math.PI / 2);
    place(ring, glass, x, 2.97, f + 1.08, 0.71, 1, 0.71, Math.PI / 2);

    lantern(x + 0.93, f + 0.79, 1.52);
  }
  const [blossom, canopy, shrub, lupine, daisy, moss] = art.plants.map(cardMat);
  const flowers = [lupine, daisy, lupine],
    props = art.objects.map(cardMat),
    tiledDormer = tiled('tile', 1.03, 1.16);
  for (const m of [blossom, canopy, shrub, lupine, daisy, moss, ...props]) {
    m.emissiveMap = m.map;
    m.emissive.setHex(0x262231);
  }
  const placeProp = (i, x, z, h) =>
    card(props[i], x, z, (h * art.objects[i].width) / art.objects[i].height, h);
  placeProp(6, -5.95, -1.04, 1.25);
  placeProp(7, -0.72, -1.91, 1.03);
  placeProp(8, 3.69, 1.19, 1.06);
  placeProp(7, 9.29, -1.72, 1.18);
  placeProp(8, 9.38, -1.01, 1.16);

  cottage();
  function grove(x, z, s, rose = false) {
    if (Math.abs(x - bank(z)) < 2.38) x = bank(z) + (x < bank(z) ? -2.64 : 2.64);
    card(rose ? blossom : canopy, x, z, (rand() < 0.34 ? -1 : 1) * s * 1.1, s, 0, r(-0.18, 0.18));
    solids.push([x, z, 0.32, 0.3]);
  }
  for (let i = 0; i < 40; i++) grove(r(-14, 14), r(-14, -8), r(4.5, 7), rand() < 0.18);
  for (let i = 0; i < 15; i++) {
    grove(r(-14, -10), r(-9, 10), r(4, 6));
    grove(r(13, 14.5), r(-8, 10), r(4.5, 6));
  }
  for (const row of [
    [-8.32, -3.1, 5.45, true],
    [-10, 2.8, 5],
    [3.48, -4.0, 4.47, true],
    [8.9, -5, 6],
    [11.8, 4.4, 4.4, true],
    [-7.7, 7.3, 5.1, true],
    [4.6, 10.1, 3.8],
    [-3, 11, 4.1],
  ])
    grove(...row);
  function fence(x, z, count) {
    for (let j = 0; j <= count; j++) {
      let a = x + j * 1.33;
      box(oak, a, 0.48, z, 0.16, 0.96, 0.16);
      box(0xb27b4d, a, 0.96, z, 0.21, 0.08, 0.21);
      if (j) for (let h of [0.29, 0.7]) box(boards, a - 0.665, h, z - 0.06, 1.32, 0.13, 0.08);
    }
    solids.push([x + 0.665 * count, z, 0.665 * count, 0.14]);
  }
  fence(-12, -6.84, 9);
  fence(1.9, -6.84, 2);
  fence(9, -6.84, 3);
  fence(-10, 1.7, 3);
  fence(-4.9, 6.8, 5);
  fence(8.6, -2.5, 4);
  const rock = new T.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 820; i++) {
    let z = r(-11, 12),
      s = pick([-1, 1]),
      x = bank(z) + s * r(1.44, 1.72),
      a = r(0.12, 0.48);
    if (Math.abs(z) < 0.94) a *= 0.1;
    place(
      rock,
      pick([0x736751, 0x86775b, 0x5c6141, 0x676940, 0x99a350]),
      x,
      -0.073,
      z,
      a,
      a * 0.77,
      a * 0.76,
      rand(),
      rand(),
    );
  }
  function flowerBank(x, z, size, m) {
    const a = size * r(0.86, 1.22);
    card(m, x, z, a * (rand() > 0.5 ? 1 : -1), a * r(0.44, 0.62), -0.004, r(-0.26, 0.26));
  }
  for (let i = 0; i < 1800; i++) {
    let x = r(-13, 13),
      z = r(-10, 10),
      d = Math.abs(x - bank(z));
    if (
      (Math.abs(z) < 1.06 && x > 3.1 && x < 9.5) ||
      Math.abs(z - pathZ(x)) < r(0.94, 1.22) ||
      d < 1.8 ||
      soil(x, z) ||
      (Math.abs(x + 3.58) < 1.1 && z < 0) ||
      (Math.abs(x - 0.55 - sin(z * 0.8) * 0.7) < 1 && z < 0)
    )
      continue;
    if (x > -6.74 && x < -0.47 && z < -2.51 && z > -6.7) continue;
    let hedge = d < 2.48 || z < -1.35 || x < -5.82 || z > 6.8 || x > 8.2;
    if (!hedge && rand() < 0.94) continue;
    let m = pick([shrub, shrub, lupine, daisy, daisy, lupine]);
    flowerBank(x, z, hedge ? (m === shrub ? r(1.1, 2.1) : r(0.79, 1.32)) : r(0.28, 0.6), m);
  }
  for (let dir of [-1, 1]) {
    for (let i = 0; i < 49; i++) {
      let z = r(-9, 10);
      if (Math.abs(z) < 1.36) continue;
      flowerBank(bank(z) + dir * r(1.65, 2), z, r(0.67, 1.5), pick([moss, moss, lupine, shrub, daisy]));
    }
    for (let j = 0; j < 16; j++) {
      let x = -3.58 + dir * r(1.11, 2.76),
        z = r(-2, -1.49);
      flowerBank(x, z, r(0.48, 0.98), pick([lupine, lupine, daisy]));
    }
  }
  for (let i = 0; i < 21; i++)
    flowerBank(-5.37 + i * 0.31, 1.43 + r(-0.15, 0.12), r(0.31, 0.73), pick([daisy, shrub, lupine]));
  for (let i = 0; i < 9; i++)
    flowerBank(3.88 + r(-0.38, 0.38), 2.1 + i * 0.3, r(0.62, 1.31), pick([daisy, lupine]));
  for (let x of [-5.78, -1.66])
    for (let i = 0; i < 3; i++) card(daisy, x + i * 0.28, -1.99, 0.54, 0.34, 0.96);
  for (let k = 0; k < 16; k++)
    flowerBank(-6.1 + r(-1.6, 0.81), r(0.49, 1.5), r(0.7, 1.2), pick([lupine, daisy]));

  for (let i = 0; i < 17; i++) {
    let x = 4.06 + i * 0.29;
    box(boards, x, 0.105, 0, 1.72, 0.15, 0.278, 0, Math.PI / 2, 0);
    for (let sign of [-1, 1])
      for (let dx of [-0.07, 0.07]) box(dark, x + dx, 0.184, sign * 0.71, 0.036, 0.014, 0.04);
  }
  for (let sign of [-1, 1]) {
    for (let x of [4.11, 8.62]) lantern(x, sign * 0.84, 1.02);
    for (let h of [0.43, 0.76]) box(oak, 6.37, h, sign * 0.84, 4.52, 0.09, 0.09);
    for (let x = 4.86; x < 8.5; x += 0.75) box(oak, x, 0.48, sign * 0.84, 0.076, 0.72, 0.076);
  }
  lantern(1.95, -1.78, 1.94);
  lantern(-6.41, 1.6, 1.46);
  // Reflect meshes in the water plane. Only the rippling UVs change when the camera rests.
  const mirror = new T.PerspectiveCamera(),
    reflection = new T.WebGLRenderTarget(512, 288);
  const waterMat = new T.ShaderMaterial({
    uniforms: {
      t: { value: 0 },
      dim: { value: 1 },
      mirrorTex: { value: reflection.texture },
      resolution: { value: new T.Vector2() },
    },
    vertexShader:
      'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec3 p;uniform float t,dim;uniform sampler2D mirrorTex;uniform vec2 resolution;
 float hash(vec2 st){return fract(sin(dot(st,vec2(125.7,317.3)))*41375.2);}
 float noise(vec2 st){vec2 i=floor(st),f=fract(st);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 float z=p.z;float k=abs(p.x-6.55-.86*sin(z*.55)-.3*sin(z*1.13));
 vec2 uv=gl_FragCoord.xy/resolution;
 float broad=noise(p.xz*vec2(1.8,4.)+vec2(.0,t*.33));
 float a=noise(p.xz*vec2(4.,18.)+vec2(t*.47,t*.67)+broad*1.8);
 float b=noise(p.xz*vec2(2.3,8.)-vec2(t*.25,t*.71)+a*.48);
 float ripple=.58*a+.42*b;
 vec3 ref=texture2D(mirrorTex,vec2(uv.x,1.-uv.y)+vec2((b-.5)*.019,(ripple-.5)*.078)).rgb;
 float edge=smoothstep(.65,1.59,k+.19*(ripple-.5));
 vec3 base=mix(vec3(.079,.377,.42),vec3(.014,.095,.082),edge);
 base*=.79+.39*broad;
 float glint=smoothstep(.756,.912,ripple);
 vec3 c=base*(.83+.26*ripple)*dim;
 c=mix(c,ref,clamp(.33+edge*.33-broad*.09,0.,.75));
 c+=vec3(.28,.72,.84)*(smoothstep(.64,.87,a)*.094+glint*.74)*dim;
 c*=mix(.38,1.,smoothstep(.5,1.5,abs(z)));
 gl_FragColor=vec4(c,1.);
}`,
  });
  let riverGeo = new T.PlaneGeometry(3.2, 30, 1, 240);
  riverGeo.rotateX(-Math.PI / 2);
  let pos = riverGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) + bank(pos.getZ(i)));
  const water = new T.Mesh(riverGeo, waterMat);
  water.position.y = 0.014;
  scene.add(water);
  const darkLeaf = cardMat(lace());
  darkLeaf.colorWrite = false;
  darkLeaf.depthWrite = false;
  for (const [x, z, w, h] of [
    [-3.75, -4.4, 3.14, 3.55],
    [-2, -3.85, 1.3, 1.6],
    [-2.85, -2.8, 1.74, 1.2],
    [-6, -0.6, 6, 5],
    [-2.6, 4, 6, 3],
    [4.2, 3, 3, 5],
    [3, -3, 4, 4],
    [-8, 3, 6, 5],
    [7, 5, 5, 4],
    [8, -3, 3, 4],
    [-1, 7, 4, 3],
  ]) {
    let shade = new T.Mesh(plane, darkLeaf);
    shade.scale.set(w, h, 1);
    let height = z < -2.6 ? 4.69 : 8.55;
    shade.position.set(x - (height * 9) / 13, height, z + (height * 6) / 13);
    shade.rotation.x = -Math.PI / 2;
    shade.rotation.z = rand() * tau;
    shade.castShadow = true;
    scene.add(shade);
  }
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5; i++) ambient(-4.29 + i * 1.205, 2.33 + j * 1.18, 1.05, 0.91, 0.58);
  meadow.material.map.needsUpdate = true;

  // Small brick courses and alternating vines below the window boxes.
  for (let i = 0; i < 11; i++) {
    const x = -3.58 + (i % 2 ? 1 : -1) * (1.34 + ((i * 73) % 10) * 0.134);
    card(i % 3 === 0 ? daisy : shrub, x, -1.924, 0.46, 0.248, 0.69 + (i % 4) * 0.035);
  }
  flush();
  const plots = [],
    plant = props[5],
    sprout = props[3];
  let day = 1,
    coins = 0,
    bag = PeachMarket.inventory(),
    minutes = 480;
  const wetMat = new T.MeshBasicMaterial({
    map: aura,
    color: 0x271327,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5; i++) {
      let m = new T.Mesh(plane, plant);
      m.rotation.x = -0.28;
      m.castShadow = m.receiveShadow = true;
      m.position.set(-4.29 + i * 1.205, 0.55, 2.33 + j * 1.18);
      const wet = new T.Mesh(plane, wetMat);
      wet.rotation.x = -Math.PI / 2;
      wet.scale.set(1.39, 1.31, 1);
      wet.position.set(m.position.x, 0.012, m.position.z);
      scene.add(m, wet);
      plots.push({ m, wet, state: (i + j) % 5 === 0 ? 0 : i < 2 ? 3 : j % 2 ? 2 : 1 });
    }
  const saveKey = 'peachbrook-spring-1';
  try {
    let s = JSON.parse(localStorage.getItem(saveKey));
    if (s && s.p.length === 20) {
      day = s.day;
      if (Number.isFinite(s.minutes) && s.minutes >= 0 && s.minutes < 1440) minutes = s.minutes;
      if (Number.isSafeInteger(s.coins) && s.coins >= 0) coins = s.coins;
      bag = PeachMarket.inventory(s.bag);
      plots.forEach((q, i) => (q.state = s.p[i]));
    }
  } catch {}
  function save() {
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({ day, coins, minutes, bag, p: plots.map((q) => q.state) }),
      );
      return true;
    } catch {
      return false;
    }
  }
  function updatePlants() {
    for (let q of plots) {
      q.wet.visible = q.state === 2;
      let s = q.state,
        a = [0, 0.35, 0.64, 0.87][s];
      q.m.visible = !!s;
      q.m.material = s === 3 ? plant : s === 2 ? props[4] : sprout;
      q.m.scale.set(a, a * 0.89, 1);
      q.m.position.y = 0.016 + a * (s === 3 ? 0.302 : 0.395);
    }
  }
  updatePlants();

  function actor(x, z, m, h, w) {
    let o = new T.Mesh(plane, m);
    o.position.set(x, h * 0.47, z);
    o.scale.set(w, h, 1);
    o.rotation.x = -0.35;
    o.castShadow = true;
    scene.add(o);
    const sh = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        color: 0x211321,
        transparent: true,
        opacity: 0.84,
        map: aura,
        depthWrite: false,
      }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.scale.set(w * 1.18, w * 0.8, 1);
    scene.add(sh);
    o.userData.sh = sh;
    return o;
  }
  const hero = createFarmer(T, scene, aura);
  const hens = [0, 1, 2].map((i) => actor(0, 0, props[i], i === 1 ? 0.37 : 0.68, i === 1 ? 0.37 : 0.68));
  const petals = new T.InstancedMesh(
    plane,
    new T.MeshBasicMaterial({ color: 0xffc6c5, side: T.DoubleSide }),
    256,
  );
  scene.add(petals);
  petals.frustumCulled = false;
  const pollen = Array.from({ length: 256 }, () => [r(-14, 14), rand() * 10, r(-10, 9), r(0.034, 0.095)]);
  scene.background = new T.Color(0x364d34);
  const target = new T.WebGLRenderTarget(1280, 720, { depthTexture: new T.DepthTexture(1280, 720) });
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fx = new T.ShaderMaterial({
    uniforms: {
      source: { value: target.texture },
      depth: { value: target.depthTexture },
      px: { value: new T.Vector2() },
      mood: { value: 0 },
      nearClip: { value: 0.5 },
    },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
    fragmentShader: `uniform sampler2D source,depth; uniform vec2 px;uniform float mood, nearClip;varying vec2 v;
void main(){
 vec3 raw=texture2D(source,v).rgb,c=raw*2.,light=vec3(0.);
 float z=nearClip*78./(78.-(78.-nearClip)*texture2D(depth,v).r);
 float blur=2.95*smoothstep(2.65,7.7,abs(z-26.52))+1.48*smoothstep(.32,.52,abs(v.y-.48));
 for(int i=0;i<10;i++){
 float a=float(i)*2.4;vec2 d=vec2(cos(a),sin(a))*px*sqrt(float(i)+1.);
 c+=texture2D(source,v+d*blur*.38).rgb;
 vec3 s=texture2D(source,v+d*3.).rgb;
 light+=max(s-vec3(.57),vec3(0.))*.093;
 }
 c=c/12.+light*vec3(.66,.48,.24);
 // Golden highlights and restrained cool shadows retain color after dusk.
 c*=mix(vec3(.90,.99,1.08),vec3(1.1,1.014,.97),smoothstep(.015,.43,c.g));
 c+=vec3(.004,.006,.01)*(1.-smoothstep(.0,.18,c.g));
 c*=1.-.94*dot(v-.5,v-.5);
 c+=vec3(.066,.046,.031)*pow(v.y,3.)*(1.-mood*.49);
 c=pow(max(vec3(.0),c),vec3(.98,1.015,1.01));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`,
  });
  post.add(new T.Mesh(plane, fx));
  let active,
    crossing = false;
  // Measure animation frames, not simulation steps. Track each location separately.
  // A steady ~33 ms cadence even at light load can be a browser cap. Don't trade
  // detail for a frame rate the browser hasn't demonstrated it can deliver.
  const sizes = [1, 0.87, 0.75, 0.64];
  const budgets = new Map();
  let budget,
    fpsStart = 0,
    frames = 0,
    sampleStart = 0,
    sampleCount = 0,
    missed = 0,
    short = 0;
  function resetSample(ms) {
    sampleStart = ms;
    sampleCount = missed = short = 0;
  }
  function selectBudget(id) {
    if (!budgets.has(id)) budgets.set(id, { level: 0, slow: 0, fast: 0, recover: 6, has60: false });
    budget = budgets.get(id);
    budget.fast = budget.slow = 0;
    resetSample(0);
  }
  selectBudget('farm');
  function monitor(ms) {
    const gap = ms - last;
    if (!last || gap > 300 || document.hidden || crossing) {
      resetSample(0);
      frames = 0;
      fpsStart = ms;
      return;
    }
    frames++;
    if (ms - fpsStart >= 1000) {
      const fps = Math.round((frames * 1000) / (ms - fpsStart));
      $('fps').textContent = fps + ' FPS';
      fpsStart = ms;
      frames = 0;
    }
    if (!sampleStart) {
      resetSample(ms);
      return;
    }
    sampleCount++;
    if (gap > 22) missed++;
    if (gap < 21) short++;
    const duration = ms - sampleStart;
    if (duration < 1200) return;
    const rate = (sampleCount * 1000) / duration;
    if (short >= 6) budget.has60 = true;
    const capped = short === 0 && rate >= 28 && rate <= 31.5;
    const healthy = rate >= 58 && missed <= 2;
    budget.fast = healthy ? budget.fast + 1 : 0;
    budget.slow = !capped && (rate < 55 || missed > sampleCount * 0.11) ? budget.slow + 1 : 0;
    if (capped && !budget.has60 && budget.level > 0) {
      budget.level = 0;
      resize();
    } else if (budget.slow >= 2 && budget.level < sizes.length - 1) {
      budget.level++;
      budget.slow = 0;
      resize();
    } else if (budget.fast >= budget.recover && budget.level > 0) {
      budget.level--;
      budget.fast = 0;
      budget.recover = Math.min(45, budget.recover * 2);
      resize();
    }
    resetSample(ms);
  }
  function resize() {
    invalidateLighting();
    let asp = innerWidth / innerHeight,
      scale = sizes[budget.level] * Math.min(devicePixelRatio, 1920 / innerWidth, 1290 / innerHeight, 1.6);
    const width = Math.max(1, Math.floor(innerWidth * scale)),
      height = Math.max(1, Math.floor(innerHeight * scale));
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
    // The nearest indoor object is over 19 units away. Concentrate depth precision on the room.
    fx.uniforms.nearClip.value = camera.near = active?.indoor ? 10 : 0.5;
    camera.aspect = asp;
    camera.fov = active?.fov?.(asp) ?? Math.min(35, Math.max(23.6, 40 / asp));
    camera.updateProjectionMatrix();
    reflection.setSize(Math.ceil(canvas.width / 3), Math.ceil(canvas.height / 3));
    waterMat.uniforms.resolution.value.set(canvas.width, canvas.height);
    target.setSize(canvas.width, canvas.height);
    fx.uniforms.px.value.set(1 / canvas.width, 1 / canvas.height);
  }
  resize();
  addEventListener('resize', resize);
  const pools = [
    [-3.5, -1.34],
    [4.1, 0.2],
    [1.96, -1.4],
    [8.5, -0.2],
  ].map(([x, z]) => {
    const l = new T.PointLight(0xff963c, 0, 3.7, 1.6);
    l.position.set(x, 1.38, z);
    scene.add(l);
    return l;
  });
  // One real, visible second per game minute. All scenes share the same clock.
  let mood = 0;
  const tint = new T.Color();
  function mix(noon, dusk, night) {
    return mood <= 1 ? noon + (dusk - noon) * mood : dusk + (night - dusk) * (mood - 1);
  }
  function color(out, noon, dusk, night) {
    return out
      .set(mood <= 1 ? noon : dusk)
      .lerp(tint.set(mood <= 1 ? dusk : night), mood <= 1 ? mood : mood - 1);
  }
  const light = { minutes, mix, color, mood };
  function refreshTime() {
    const ramp = (a, b) => {
      const f = Math.max(0, Math.min(1, (minutes - a) / (b - a)));
      return f * f * (3 - 2 * f);
    };
    mood = 2 - ramp(300, 370) - ramp(370, 480) + ramp(960, 1080) + ramp(1080, 1200);
    light.minutes = minutes;
    light.mood = mood;
    pools.forEach((l) => (l.intensity = mix(0, 1.25, 4.6)));
    color(dayLight.color, 0xffe3bb, 0xffa85a, 0x829aff);
    dayLight.intensity = mix(2.66, 2.98, 0.6);
    dayLight.position.set(-9, mix(13, 6, 11), 6);
    color(scene.fog.color, 0xffe7bd, 0xf9a082, 0x414a77);
    color(sky.color, 0xe3edff, 0xffd6df, 0x99bcff);
    sky.intensity = mix(1.07, 0.98, 0.88);
    waterMat.uniforms.dim.value = mix(1, 0.63, 0.2);
    fx.uniforms.mood.value = mood;
    hero.userData.sun(Math.round(mood));
    active?.lighting?.(light);
    lights.forEach((l) => (l.material.opacity = mix(0.16, 0.4, 0.64)));
    const pad = (n) => String(Math.floor(n)).padStart(2, '0');
    $('clock').textContent = '春 ' + day + ' 日　' + pad(minutes / 60) + ':' + pad(minutes % 60);
    $('money').textContent = coins + ' G';
    $('sun').textContent = mood < 0.45 ? '☀' : mood < 1.52 ? '◒' : '☾';
  }
  refreshTime();
  const bubble = $('speech'),
    anchor = new T.Vector3();
  let speaking, speechTimer;
  function hush() {
    clearTimeout(speechTimer);
    speaking = null;
    bubble.hidden = true;
  }
  function speak(person, name, words) {
    hush();
    $('msg').style.opacity = '0';
    speaking = person;
    $('speaker').textContent = name;
    $('words').textContent = words;
    bubble.hidden = false;
    positionBubble();
    if (!person.merchant) speechTimer = setTimeout(hush, 4300);
  }
  function positionBubble() {
    if (!speaking) return;
    const { x, z, baker } = speaking;
    if (!speaking.merchant && Math.hypot(p.x - x, p.z - z) > 3.25) return hush();
    anchor.set(x, speaking.height ?? (baker ? 1.94 : 1.54), z).project(camera);
    const sx = ((1 + anchor.x) * innerWidth) / 2,
      sy = ((1 - anchor.y) * innerHeight) / 2;
    const w = bubble.offsetWidth,
      h = bubble.offsetHeight;
    const left = Math.max(10, Math.min(innerWidth - w - 10, sx - w * 0.42));
    const below = sy < h + 22;
    bubble.classList.toggle('below', below);
    bubble.style.setProperty('--tip', Math.max(18, Math.min(w - 18, sx - left)) + 'px');
    const foot = below ? anchor.set(x, 0, z).project(camera).y : 0;
    const top = below ? Math.min(innerHeight - h - 10, ((1 - foot) * innerHeight) / 2 + 14) : sy - h - 13;
    bubble.style.transform = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)';
  }
  let timer;
  function say(s) {
    hush();
    $('msg').textContent = s;
    $('msg').style.opacity = '1';
    clearTimeout(timer);
    timer = setTimeout(() => ($('msg').style.opacity = '0'), 1980);
  }
  let clockStamp;
  function tickClock(ms) {
    if (document.hidden || market.isOpen()) {
      clockStamp = undefined;
      return;
    }
    const dt = clockStamp === undefined ? 0 : Math.max(0, (ms - clockStamp) / 1000);
    clockStamp = ms;
    const prior = Math.floor(minutes);
    minutes += dt;
    if (minutes >= 1440) {
      day += Math.floor(minutes / 1440);
      minutes %= 1440;
      let grown = 0;
      for (const plot of plots)
        if (plot.state === 2) {
          plot.state = 3;
          grown++;
        }
      updatePlants();
      save();
      say(grown ? '新的一天 · ' + grown + ' 棵萝卜成熟了' : '新的一天 · 春 ' + day + ' 日');
    }
    if (prior !== Math.floor(minutes)) {
      refreshTime();
      if (Math.floor(minutes) % 15 === 0) save();
    }
  }
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    clockStamp = undefined;
    if (document.hidden) save();
  });
  const keys = new Set(),
    p = hero.position;
  let joy = null,
    dir = 0,
    followX = 0,
    followZ = 0,
    near = null,
    last = 0,
    elapsed = 0;
  const cursor = paint(96, 96, (c, B) => {
    for (let i = 0; i < 4; i++) {
      B(2, 2, 27, 6, '#fff3c2');
      B(2, 2, 6, 27, '#fff3c2');
      c.translate(96, 0);
      c.rotate(Math.PI / 2);
    }
  });
  const ring = new T.Mesh(
    new T.PlaneGeometry(1.13, 1.11),
    new T.MeshBasicMaterial({ map: tex(cursor), alphaTest: 0.5, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  const market = PeachMarket.create({
    speak,
    hush,
    ready: () => !crossing && !hero.userData.busy(),
    lock() {
      keys.clear();
      tapped = joy = mouse = null;
      hoverTag.hidden = true;
      $('msg').style.opacity = '0';
    },
    wallet: () => ({ coins, bag }),
    commit(next) {
      coins = next.coins;
      bag = next.bag;
      refreshTime();
      return save();
    },
  });
  function act() {
    if (market.isOpen() || crossing || hero.userData.busy()) return;
    const door = atDoor();
    if (door) return travel(door);
    if (active === farm) tend(near);
    else if (near) use(near);
    else say(active.help);
  }
  function tend(q) {
    if (!q) {
      say('靠近后互动');
      return;
    }
    const stage = q.state;
    if (stage !== 2) hero.userData.perform(stage, q.m.position, () => updatePlants());
    if (q.state === 3) {
      bag.turnip++;
      q.state = 0;
      setTimeout(() => say('萝卜　+1'), 520);
    } else if (q.state === 2) say('已浇水');
    else {
      q.state++;
      say(q.state === 1 ? '已播种' : '已浇水');
    }
    save();
    refreshTime();
  }
  $('act').onclick = act;

  $('help').onclick = () => say(active.help);
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!e.repeat && e.code === 'KeyM') {
      document.getElementById('music').click();
      return;
    }
    if (!e.repeat && e.code === 'KeyB') {
      market.toggleBag();
      return;
    }
    if (market.isOpen()) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (crossing || e.repeat) return;
    if (/^(Arrow|Key[WASD])/.test(e.code)) mouse = null;
    keys.add(e.code);
    if (e.code === 'KeyF') $('fps').hidden = !$('fps').hidden;

    if (e.code === 'KeyE' || e.code === 'Space') act();
    if (e.code === 'KeyH') document.body.classList.toggle('hide');
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => {
    keys.clear();
    tapped = joy = mouse = null;
  });
  // A press locks onto one visible object. Only touch dragging or the keyboard can move the farmer.
  const ray = new T.Raycaster(),
    pointer = new T.Vector2(),
    point = new T.Vector3(),
    bounds = new T.Box3();
  const hoverTag = $('hover');
  let mouse = null,
    tapped = null;
  const verbs = ['播种', '浇水', '查看', '收获'];
  const reach = 1.74; // one plot, including the four diagonals
  function pickTarget(x, y) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((x - rect.left) * 2) / rect.width - 1, 1 - ((y - rect.top) * 2) / rect.height);
    ray.setFromCamera(pointer, camera);
    let closest = Infinity,
      hit = null;
    function test(obj, x, z, w, d, h, bottom = 0) {
      bounds.min.set(x - w / 2, bottom, z - d / 2);
      bounds.max.set(x + w / 2, h, z + d / 2);
      if (!ray.ray.intersectBox(bounds, point)) return;
      const distance = point.distanceToSquared(camera.position);
      if (distance < closest) {
        closest = distance;
        hit = obj;
      }
    }
    for (const door of active.doors) test(door, ...door.box);
    for (const obj of active.objects) test(obj, ...obj.box);
    if (active === farm) {
      for (const hen of hens) {
        const v = hen.position;
        test(hen, v.x, v.z, hen.scale.y, 0.31, hen.scale.y);
      }
      // Check visible foliage before projecting to soil so the top of a turnip is clickable too.
      if (!hit)
        for (const q of plots) {
          if (q.m.visible && ray.intersectObject(q.m, false).length) return q;
        }
      if (!hit && ray.ray.direction.y < 0) {
        ray.ray.at(-ray.ray.origin.y / ray.ray.direction.y, point);
        return plots.find(
          (q) => Math.abs(point.x - q.m.position.x) < 0.6025 && Math.abs(point.z - q.m.position.z) < 0.59,
        );
      }
    }
    return hit;
  }
  function within(obj) {
    if (obj.to) return atDoor() === obj;
    if (obj.merchant) {
      // Either the clerk or the counter directly in front of that clerk is in reach.
      return obj.person.targets.some(
        ([x, z, w, d]) =>
          Math.hypot(Math.max(0, Math.abs(p.x - x) - w / 2), Math.max(0, Math.abs(p.z - z) - d / 2)) <= 1.04,
      );
    }
    if (obj.box) {
      const [x, z, w, d] = obj.box;
      return (
        Math.hypot(Math.max(0, Math.abs(p.x - x) - w / 2), Math.max(0, Math.abs(p.z - z) - d / 2)) <= 1.04
      );
    }
    const v = obj.m?.position ?? obj.position;
    return Math.hypot(p.x - v.x, p.z - v.z) <= reach;
  }
  function titleFor(obj) {
    return obj.label ?? (obj.m ? verbs[obj.state] : '抚摸');
  }
  function use(obj) {
    if (market.isOpen() || !obj || crossing || hero.userData.busy()) return;
    if (!within(obj)) return say('靠近些');
    if (obj.to) return travel(obj);
    if (obj.merchant) return market.visit(obj.person);
    if (obj.m) return tend(obj);
    if (obj.use) return obj.use();
    obj.userData.petted = elapsed;
    say('小鸡很开心！');
  }
  function hover() {
    const obj =
      mouse && !market.isOpen() && !crossing && !hero.userData.busy() ? pickTarget(mouse.x, mouse.y) : null;
    const ok = obj && within(obj);
    canvas.style.cursor = obj ? (ok ? 'pointer' : 'not-allowed') : '';
    const show = !!obj && (!speaking || obj.person !== speaking);
    if (hoverTag.hidden === show) hoverTag.hidden = !show;
    if (show) {
      const text = ok ? titleFor(obj) : '靠近些';
      if (hoverTag.textContent !== text) hoverTag.textContent = text;
      hoverTag.style.left = Math.min(innerWidth - 122, mouse.x + 15) + 'px';
      hoverTag.style.top = (mouse.y > 55 ? mouse.y - 42 : mouse.y + 22) + 'px';
    }
    const plot = active === farm ? (obj?.m ? obj : obj ? null : near) : null;
    ring.visible = !!plot && !hero.userData.busy();
    if (plot) {
      ring.material.color.setHex(obj && !ok ? 0xff7568 : 0xffffef);
      ring.position.set(plot.m.position.x, 0.041, plot.m.position.z);
    }
  }
  canvas.onpointerdown = (e) => {
    if (market.isOpen() || crossing || !e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    const x = e.clientX,
      y = e.clientY;
    tapped = { x, y, obj: pickTarget(x, y) };
    if (e.pointerType === 'touch') joy = { x, z: y, u: 0, v: 0 };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    const x = e.clientX,
      y = e.clientY;
    mouse = e.pointerType === 'mouse' ? { x, y } : null;
    if (tapped && Math.hypot(x - tapped.x, y - tapped.y) > 8) tapped = null;
    if (joy) {
      joy.u = x - joy.x;
      joy.v = y - joy.z;
    }
  };
  canvas.onpointerleave = () => (mouse = null);
  canvas.onpointerup = (e) => {
    if (!e.isPrimary) return;
    const press = tapped;
    tapped = joy = null;
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) <= 8) use(press.obj);
  };
  canvas.onlostpointercapture = canvas.onpointercancel = (e) => {
    if (e.isPrimary) tapped = joy = null;
  };
  function walk(x, z) {
    if (z < -2.33 && x < 0.15) return false;
    if (x < -8.7 || x > 10.1 || z < -6.2 || z > 6.18) return false;
    if (x > 3.97 && x < 8.81 && Math.abs(z) < 0.68) return true;
    if (Math.abs(x - bank(z)) < 1.7 || (x > 3.97 && x < 8.81 && Math.abs(z) < 0.96)) return false;
    return !solids.some(([a, b, w, d]) => Math.abs(x - a) < w + 0.21 && Math.abs(z - b) < d + 0.18);
  }
  // Low-density fireflies in the hedges after sundown.
  const fireflies = Array.from({ length: 29 }, (_, i) => {
    const fire = new T.Sprite(
      new T.SpriteMaterial({ map: aura, blending: T.AdditiveBlending, color: 0xffe66b, depthWrite: false }),
    );
    const a = i * 0.82;
    fire.userData = { x: (i % 2 === 0 ? 3.38 : -6.74) + sin(a * 5) * 1.5, z: cos(a * 1.6) * 4.6 };
    scene.add(fire);
    return fire;
  });

  function reflect(cx, cz) {
    mirror.copy(camera);
    mirror.position.y = 0.028 - camera.position.y;
    mirror.lookAt(cx, 0.028 - 1.19, cz);

    water.visible = meadow.visible = false;

    renderer.setRenderTarget(reflection);
    renderer.render(scene, mirror);

    water.visible = meadow.visible = true;
  }
  function farmFrame(t, running) {
    hens.forEach((h, i) => {
      let x = 2.3 + 0.81 * sin(t * 0.52 + i * 2.03),
        z = 1.55 + i * 0.87 + 0.45 * cos(t * 0.63 + i * 4);
      const height = i === 1 ? 0.37 : 0.68;
      h.position.set(x, height * 0.465 + 0.028 * Math.abs(sin(t * 6 + i)), z);
      const since = t - h.userData.petted;
      if (since < 0.77) h.position.y += 0.28 * Math.abs(sin((since * tau) / 0.77));
      h.scale.x = (cos(t * 0.52 + i * 2.03) > 0 ? 1 : -1) * height;
      h.userData.sh.position.set(x, 0.018, z);
    });
    near = null;
    let best = Infinity;
    for (let q of plots) {
      let v = q.m.position,
        d = Math.hypot(v.x - p.x, v.z - p.z);
      const facing = [v.z - p.z, v.x - p.x, p.z - v.z, p.x - v.x][dir];
      const score = d - 0.32 * facing + (q.state === 2 ? 0.24 : 0) + (d < 0.25 ? 0.6 : 0);
      if (d <= reach && score < best) {
        near = q;
        best = score;
      }
    }
    let action = near ? verbs[near.state] : '互动';
    let cx = followX * (camera.aspect < 1 ? 0.94 : Math.min(0.67, 1.06 / camera.aspect)),
      cz = followZ * 0.72;
    camera.position.set(cx + 0.91, 16.2, cz + 21.35);
    camera.lookAt(cx, 1.19, cz);
    pollen.forEach(([a, b, c, s], i) => {
      pivot.position.set(
        a + sin(t * 0.6 + b) * 1.34,
        10 - ((t * 0.56 + b) % 10),
        c + sin(t * 0.7 + a) * 0.69,
      );
      pivot.scale.set(s, s * 0.63, s);
      pivot.rotation.set(t * 1.7 + b, t + c, t * 1.4 + a);
      pivot.updateMatrix();
      petals.setMatrixAt(i, pivot.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
    waterMat.uniforms.t.value = t;
    fireflies.forEach((fire, i) => {
      fire.visible = mood > 0.01;
      if (!fire.visible) return;
      const f = t * 0.72 + i * 2.63,
        a = 0.5 + 0.5 * sin(f * 2.91);
      fire.position.set(
        fire.userData.x + 0.51 * cos(f),
        0.64 + 0.49 * sin(f * 1.18),
        fire.userData.z + 0.36 * sin(f),
      );
      fire.scale.setScalar(0.098 + 0.14 * a);
      fire.material.opacity = a * mix(0, 0.48, 1);
    });
    // The water shader still animates every frame, including between mirror updates.
    const moving = running || Math.abs(followX - p.x) + Math.abs(followZ - p.z) > 0.04;
    // Skip the mirror when the stream is wholly outside the camera.
    const riverInFrame = cx + camera.aspect * 29 * Math.tan((camera.fov * Math.PI) / 360) + 0.95 > 3.65;
    if (riverInFrame && t - mirrorAt >= (moving ? 0.048 + budget.level * 0.016 : 0.32)) {
      reflect(cx, cz);
      mirrorAt = t;
    }
    return action;
  }

  // Input and the visible frame always belong to the active scene.
  const farm = {
    world: scene,
    walk,
    frame: farmFrame,
    objects: [],
    help: '左上回家 · 向右进镇',
    doors: [
      {
        x: -3.58,
        z: -1.59,
        width: 0.68,
        edge: -1.91,
        sign: -1,
        box: [-3.58, -1.99, 1.61, 1.08, 2.07],
        label: '进屋',
        to: 'cottage',
        returnAt: [-3.58, -1.15, 0],
        arrival: [0, 2.86, 2],
        preload: 3.72,
      },
      {
        x: 9.39,
        z: 0,
        axis: 'x',
        width: 0.95,
        edge: 9.66,
        sign: 1,
        box: [9.36, -0.1, 1.58, 2.45, 1.16],
        label: '进镇',
        to: 'town',
        arrival: [-10.48, 0, 1],
        preload: 6.1,
      },
    ],
    floor: (x, z) =>
      x > 3.9 && x < 8.87 && Math.abs(z) < 0.7
        ? 0.18
        : Math.abs(x + 3.58) < 0.82 && z < -1.41
          ? z < -1.86
            ? 0.3
            : z < -1.64
              ? 0.22
              : 0.14
          : 0,
  };
  active = farm;

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  // Each side trip has an independent in-flight request and short return cache.
  const cacheSeconds = 20;
  const interior = (suffix) => import('./cottage.js?v=6' + suffix);
  const shop = async (suffix) => {
    const [shell, decor] = await Promise.all([interior(suffix), import('./shops.js?v=2' + suffix)]);
    return { createInterior: (opts) => shell.createInterior(opts, decor.furnishShop) };
  };
  const scenes = {
    cottage: { load: interior, parent: 'farm' },
    town: { load: (suffix) => import('./town.js?v=2' + suffix), parent: 'farm' },
    bakery: { load: shop, parent: 'town' },
    florist: { load: shop, parent: 'town' },
    hall: { load: shop, parent: 'town' },
  };
  const roomIds = Object.keys(scenes);
  const trackFor = (id) => (scenes[id]?.parent === 'town' ? 'cottage' : id);
  async function prepareScene(id, slot) {
    const parent = slot.parent === 'farm' ? farm : scenes.town.cached;
    const entrance = parent.doors.find((d) => d.to === id);
    let timeout;
    let module;
    try {
      module = await Promise.race([
        slot.load(slot.retry ? '&retry=' + slot.retry : ''),
        new Promise(
          (_, reject) => (timeout = setTimeout(() => reject(new Error('Scene request timed out')), 12000)),
        ),
      ]);
    } finally {
      clearTimeout(timeout);
    }
    await nextFrame();
    const build = id === 'town' ? module.createTown : module.createInterior;
    const built = await build({
      id,
      entrance: { from: slot.parent, returnAt: entrance.returnAt },
      speak,
      pause: nextFrame,
      T,
      camera,
      paint,
      tex,
      aura,
      art,
      say,
      report: () =>
        say(
          '已浇水 ' +
            plots.filter((q) => q.state === 2).length +
            ' 块，待收获 ' +
            plots.filter((q) => q.state === 3).length +
            ' 块',
        ),
      foliage: [shrub, lupine, daisy, moss],
      outside: {
        blossom,
        canopy,
        boards,
        tiles,
        wall,
        glass,
        props,
        footprint,
        sky,
        dayLight,
        fog: scene.fog,
      },
    });
    try {
      await warmRoom(built);
      slot.cached = built;
      return built;
    } catch (error) {
      built.dispose();
      throw error;
    }
  }
  // Match the farmer's fill light without taking the actual player out of the farm.
  async function warmRoom(room) {
    const scene = room.world,
      fill = new T.PointLight(0xffe1b6, 0, 1.83, 1.3);
    const preview = camera.clone();
    preview.fov = room.fov(preview.aspect);
    preview.position.set(0.91, 16.2, 21.35);
    preview.lookAt(0, 1.19, 0);
    preview.updateProjectionMatrix();
    scene.add(fill);
    try {
      room.lighting(light);
      await nextFrame();
      let slice = performance.now();
      for (const texture of room.textures) {
        renderer.initTexture(texture);
        if (performance.now() - slice >= 2) {
          await nextFrame();
          slice = performance.now();
        }
      }
      await nextFrame();
      // Compile against the same linear target as the main scene. Some drivers
      // still finish the pipeline on the first draw, so spread that work too.
      const meshes = scene.children.filter((obj) => obj.material && obj.visible);
      const seen = new Set();
      try {
        for (const obj of meshes) obj.visible = false;
        for (let i = 0; i < meshes.length; i += 8) {
          const group = meshes.slice(i, i + 8);
          const saved = renderer.getRenderTarget(),
            jobs = [];
          try {
            renderer.setRenderTarget(target);
            for (const obj of group) {
              obj.visible = true;
              if (seen.has(obj.material)) continue;
              seen.add(obj.material);
              jobs.push(renderer.compileAsync(obj, preview, scene));
            }
          } finally {
            renderer.setRenderTarget(saved);
          }
          await Promise.all(jobs);
          await nextFrame();
          drawPreview(scene, preview);
          for (const obj of group) obj.visible = false;
          await nextFrame();
        }
      } finally {
        for (const obj of meshes) obj.visible = true;
      }
    } finally {
      scene.remove(fill);
    }
  }
  // Reuse the offscreen buffer between frames. Never touch the on-screen canvas.
  function drawPreview(scene, preview) {
    const saved = renderer.getRenderTarget(),
      pending = renderer.shadowMap.needsUpdate,
      viewport = target.viewport.clone();
    try {
      target.viewport.set(0, 0, 96, 64);
      renderer.setRenderTarget(target);
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, preview);
    } finally {
      target.viewport.copy(viewport);
      renderer.shadowMap.needsUpdate = pending;
      renderer.setRenderTarget(saved);
    }
  }
  function destination(id) {
    window.peachMusic?.prepare(trackFor(id));
    if (id === 'farm') return Promise.resolve(farm);
    const slot = scenes[id];
    if (slot.cached) return Promise.resolve(slot.cached);
    if (!slot.preparing)
      slot.preparing = prepareScene(id, slot)
        .catch((error) => {
          slot.retry = (slot.retry || 0) + 1;
          throw error;
        })
        .finally(() => {
          slot.preparing = null;
        });
    return slot.preparing;
  }
  function updateProximity(t) {
    // Keep the street alive while inside a building, even during a long visit.
    const town = scenes.town.cached;
    for (const id of roomIds) {
      const slot = scenes[id];
      if (slot.cached === active || (id === 'town' && active !== farm)) {
        slot.expires = t + cacheSeconds;
        continue;
      }
      const parent = slot.parent === 'farm' ? farm : town;
      const door = active === parent ? parent.doors.find((d) => d.to === id) : null;
      const distance = door ? Math.hypot(p.x - door.x, p.z - door.z) : Infinity;
      if (door && distance <= door.preload + 0.65) {
        slot.expires = t + cacheSeconds;
        if (!slot.near && distance < door.preload) {
          slot.near = true;
          destination(id).catch(() => {});
        }
      } else slot.near = false;
      if (slot.cached && t > slot.expires) {
        slot.cached.dispose();
        slot.cached = null;
        const track = trackFor(id);
        if (!roomIds.some((k) => trackFor(k) === track && (scenes[k].cached || scenes[k].preparing)))
          window.peachMusic?.release(track);
      }
    }
  }
  function atDoor() {
    return active.doors.find((d) => {
      const alongX = d.axis === 'x';
      return (
        Math.abs(alongX ? p.z - d.z : p.x - d.x) < d.width + 0.24 &&
        Math.abs(alongX ? p.x - d.x : p.z - d.z) < 0.85
      );
    });
  }
  function passing(door, x, z) {
    const side = door.axis === 'x',
      forward = side ? x : z,
      transverse = side ? z : x;
    return (
      forward * door.sign > 0 &&
      Math.abs(forward) >= Math.abs(transverse) &&
      Math.abs(side ? p.z - door.z : p.x - door.x) < door.width &&
      ((side ? p.x : p.z) - door.edge) * door.sign >= 0
    );
  }
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function travel(door) {
    if (market.isOpen() || crossing || hero.userData.busy()) return;
    crossing = true;
    hush();
    keys.clear();
    tapped = joy = mouse = null;
    $('msg').style.opacity = '0';
    const fade = $('fade');
    let timeout;
    try {
      // Slow networks keep the animated farm on screen. Never fade out to a loading screen.
      timeout = setTimeout(() => say(door.to === 'town' ? '过桥中…' : '开门中…'), 300);
      const nextScene = await destination(door.to);
      clearTimeout(timeout);
      fade.classList.add('closed');
      await delay(120);
      const previous = active;
      selectBudget(door.to);
      active = nextScene;
      window.peachMusic?.select(trackFor(door.to));
      active.world.add(hero);
      const [x, z, facing] = door.arrival;
      p.set(x, active.floor(x, z), z);
      followX = x;
      followZ = z;
      dir = facing;
      hero.userData.pose(elapsed, 0.3, dir, true);
      hero.userData.pose(elapsed, 0.22, dir, false);
      near = null;
      ring.visible = false;

      resize();
      refreshTime();
      $('msg').style.opacity = '0';
      previous.leave?.();

      await nextFrame();
      await nextFrame();
    } catch (error) {
      console.error(error);
      say('加载失败，请重试');
    } finally {
      clearTimeout(timeout);
      if (fade.classList.contains('closed')) {
        fade.classList.remove('closed');
        await delay(120);
      }
      crossing = false;
    }
  }
  function step(ms) {
    monitor(ms);
    tickClock(ms);
    let dt = Math.min(0.08, (ms - last) / 1000);
    last = ms;
    let t = (elapsed += dt);
    let key = (a, b) => +(keys.has('Key' + a) || keys.has('Arrow' + b));
    let x = key('D', 'Right') - key('A', 'Left'),
      z = key('S', 'Down') - key('W', 'Up');
    if (joy && Math.hypot(joy.u, joy.v) > 8) {
      x = joy.u;
      z = joy.v;
    }
    let len = market.isOpen() || crossing || hero.userData.busy() ? 0 : Math.hypot(x, z),
      running = !!len;
    if (len) {
      dir = Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : z > 0 ? 0 : 2;
      let speed = ((keys.has('ShiftLeft') ? 5.4 : 3.55) * dt) / len;
      if (active.walk(p.x + x * speed, p.z)) p.x += x * speed;
      if (active.walk(p.x, p.z + z * speed)) p.z += z * speed;
    }
    p.y = active.floor(p.x, p.z);
    hero.userData.pose(t, dt, dir, running);
    followX += (p.x - followX) * (1 - Math.exp(-dt * 6));
    followZ += (p.z - followZ) * (1 - Math.exp(-dt * 6));
    if (!crossing) updateProximity(t);
    const action = active.frame(t, running, followX, followZ);
    const door = atDoor();
    if (active !== farm) {
      near = null;
      let best = Infinity;
      for (const obj of active.objects)
        if (within(obj)) {
          const distance = Math.hypot(obj.box[0] - p.x, obj.box[1] - p.z);
          if (distance < best) {
            near = obj;
            best = distance;
          }
        }
    }
    camera.updateMatrixWorld();
    positionBubble();
    hover();
    const label = door?.label ?? near?.label ?? action;
    if ($('verb').textContent !== label) $('verb').textContent = label;
    if (door && running && passing(door, x, z)) travel(door);
    // Stagger the two expensive offscreen passes during movement.
    const refresh = running || hero.userData.busy() ? 0.031 + budget.level * 0.008 : 0.15;
    if (t - shadowAt >= refresh && (t !== mirrorAt || t - shadowAt > refresh + 0.018)) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = t;
    }
    renderer.setRenderTarget(target);
    renderer.render(active.world, camera);
    renderer.setRenderTarget(null);
    renderer.render(post, ortho);
    requestAnimationFrame(step);
  }
  $('start').remove();
  requestAnimationFrame(step);
}
begin().catch((e) => {
  console.error(e);
  document.getElementById('start').textContent = '画面未能载入，请刷新页面重试';
});
