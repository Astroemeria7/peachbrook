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
  scene.add(sky, dayLight, dayLight.target);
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
  function flush(parent = scene) {
    for (let [m, set] of batch)
      for (let [g, ms] of set) {
        let inst = new T.InstancedMesh(g, m, ms.length);
        ms.forEach((ma, i) => inst.setMatrixAt(i, ma));
        inst.castShadow = !m.isMeshBasicMaterial;
        inst.receiveShadow = true;
        parent.add(inst);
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
  // Continue the meadow past the western and southern tree line without
  // allocating a larger ground texture or another draw call.
  const turf = meadow.material.map;
  turf.wrapS = turf.wrapT = T.MirroredRepeatWrapping;
  turf.repeat.set(1.25, 1.25);
  turf.offset.set(-0.25, -0.25);
  meadow.scale.set(40, 40, 1);
  meadow.position.set(-4, 0, 4);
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
  // One shared calendar uniform. Shift foliage and turf in linear colour space
  // before lighting, leaving soil, paths, crops and the player untouched.
  const seasonUniform = { value: 0 };
  function seasonal(material, foliage = false) {
    material.customProgramCacheKey = () => (foliage ? 'leaves-v1' : 'grass-v1');
    material.onBeforeCompile = (shader) => {
      shader.uniforms.seasonIndex = seasonUniform;
      shader.fragmentShader =
        'uniform float seasonIndex;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        if(seasonIndex>0.5){
          vec3 base=diffuseColor.rgb;
          float y=dot(base,vec3(.26,.62,.12));
          float green=smoothstep(.002,.04,base.g-base.r*.92);
          float pink=smoothstep(.015,.105,base.r-base.g)*smoothstep(.0,.045,base.b-base.g*.60);
          float mask=${foliage ? 'max(green,pink)' : 'green'};
          vec3 shifted;
          if(seasonIndex<1.5) shifted=vec3(.39,1.36,.39)*y;
          else if(seasonIndex<2.5) shifted=mix(vec3(2.22,.78,.135),vec3(2.04,.315,.066),${foliage ? 'max(pink,.43)' : '0.0'})*y;
          else shifted=vec3(.74,.86,1.)*${foliage ? 'smoothstep(.016,.23,y)*.66+.055' : 'clamp(y*2.6+.255,.18,.85)'};
          diffuseColor.rgb=mix(base,shifted,mask);
        }
      `,
        );
    };
  }
  seasonal(meadow.material);
  for (const m of [blossom, canopy, shrub, lupine, daisy, moss]) seasonal(m, true);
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
  placeProp(7, 9.29, -1.72, 1.18);

  cottage();
  function grove(x, z, s, rose = false) {
    if (Math.abs(x - bank(z)) < 2.38) x = bank(z) + (x < bank(z) ? -2.64 : 2.64);
    card(rose ? blossom : canopy, x, z, (rand() < 0.34 ? -1 : 1) * s * 1.1, s, 0, r(-0.18, 0.18));
    solids.push([x, z, 0.32, 0.3]);
  }
  // A low hedgerow leaves the view into the northern paddocks open.
  for (const x of [-12, -9, -6.9, 9.5, 12.6]) grove(x, -8, 4, x < 0);
  for (let i = 0; i < 15; i++) {
    const westZ = r(-9, 13);
    grove(r(-17.5, -16.5), westZ > -1 && westZ < 5 ? westZ - 6.3 : westZ, r(4.5, 6));
    grove(r(13, 14.5), r(-8, 10), r(4.5, 6));
  }
  for (const row of [
    [-9.85, -4.36, 5.45, true],
    [-15.67, 5.2, 4.44],
    [3.48, -4.0, 4.47, true],
    [8.9, -5, 6],
    [11.8, 4.4, 4.4, true],
    [-14.8, 10.7, 4.65, true],
    [9.5, 11.3, 4.6],
    [-3, 19.1, 3.8],
  ])
    grove(...row);
  for (let i = 0; i < 10; i++) grove(-18 + i * 2.6, r(19.35, 20.25), r(4.1, 4.8), i === 3 || i === 7);
  function fence(x, z, count) {
    for (let j = 0; j <= count; j++) {
      let a = x + j * 1.33;
      box(oak, a, 0.48, z, 0.16, 0.96, 0.16);
      box(0xb27b4d, a, 0.96, z, 0.21, 0.08, 0.21);
      if (j) for (let h of [0.29, 0.7]) box(boards, a - 0.665, h, z - 0.06, 1.32, 0.13, 0.08);
    }
    solids.push([x + 0.665 * count, z, 0.665 * count, 0.14]);
  }
  fence(-12.36, -6.84, 9);
  fence(2.25, -6.84, 2);
  fence(9, -6.84, 3);
  fence(-13, 1.36, 4);
  fence(-13.02, 13.14, 11);
  fence(8.6, -2.5, 4);
  fence(3.37, 13.14, 1);
  lantern(1.51, 13.14, 1.17);
  lantern(3.37, 13.14, 1.17);
  const rock = new T.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 930; i++) {
    let z = r(-11, 16),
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
  // Batch the painted trim by geometry, not paint colour.
  const yardPaint = new T.MeshLambertMaterial(),
    drum = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  function workshopModel(build) {
    const parts = new Map(),
      group = new T.Group();
    function put(g, tint, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
      pivot.position.set(x, y, z);
      pivot.scale.set(w, h, d);
      pivot.rotation.set(rx, ry, rz);
      pivot.updateMatrix();
      if (!parts.has(g)) parts.set(g, []);
      parts.get(g).push([pivot.matrix.clone(), new T.Color(tint)]);
    }
    build(
      (...a) => put(cube, ...a),
      (color, x, y, z, d, h, angle = 0) => put(drum, color, x, y, z, d, h, d, angle),
    );
    for (const [g, items] of parts) {
      const mesh = new T.InstancedMesh(g, yardPaint, items.length);
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, c);
      });
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    scene.add(group);
    return group;
  }
  const yardObjects = [],
    equipment = [];
  const stations = [
    ['cellar', -12.21],
    ['press', -10.14],
    ['stove', -8.07],
  ];
  const steel = 0x37404a,
    brass = 0xe8ac47,
    jade = 0x39857a,
    linen = 0xffdfa6;
  // Open front work bay. Empty benches hold parcels until the smith delivers.
  workshopModel((b, c) => {
    for (let i = 0; i < 26; i++)
      b(i % 3 ? 0xb37b50 : 0x986345, -13.27 + i * 0.25, 0.066, -2.56, 0.241, 0.132, 2.2);
    for (const x of [-13.29, -11.18, -9.1, -7.03]) {
      b(oak, x, 1.15, -3.35, 0.14, 2.3, 0.16);
      b(dark, x, 2.215, -2.96, 0.13, 0.12, 1.5, 0.25);
      b(oak, x, 1.82, -3, 0.1, 0.86, 0.1, 0.7);
    }
    b(dark, -10.16, 1.98, -3.35, 6.41, 0.16, 0.14);
    for (let i = 0; i < 21; i++) {
      const x = -13.26 + i * 0.31,
        k = i % 2 ? 0x5da99a : linen;
      b(k, x, 2.365, -2.96, 0.309, 0.066, 1.6, 0.25);
      b(k, x, 2.1, -2.19, 0.309, 0.19, 0.065);
      b(k, x, 1.983, -2.19, 0.215, 0.05, 0.065);
    }
    for (const [id, x] of stations) {
      for (const s of [-1, 1]) b(oak, x + s * 0.61, 0.29, -2.27, 0.13, 0.53, 0.87);
      b(0x83402a, x, 0.5, -2.29, 1.57, 0.15, 1.07);
      b(0xe9a764, x, 0.59, -2.29, 1.65, 0.05, 1.1);
      for (const s of [-1, 1]) c(brass, x + s * 0.61, 0.49, -1.739, 0.06, 0.034, Math.PI / 2);
    }
  });
  lantern(-13.31, -1.14, 1.16);
  lantern(-12.89, 1.28, 1.02);
  ambient(-10.18, -2.35, 9.1, 3.44);
  for (const [id, x] of stations) {
    const parcel = workshopModel((b, c) => {
      b(0xc79357, x, 0.889, -2.29, 0.88, 0.54, 0.69);
      for (const dx of [-0.36, 0.36]) b(0x925738, x + dx, 0.89, -2.29, 0.087, 0.56, 0.728);
      for (const y of [0.69, 1.1]) b(oak, x, y, -1.914, 0.9, 0.07, 0.058);
      b(0xa05939, x, 0.898, -1.896, 0.71, 0.064, 0.037, 0, 0, 0.46);
      c(steel, x + 0.44, 0.71, -2.06, 0.154, 0.19);
      b(0xd5402e, x + 0.46, 0.86, -2.06, 0.04, 0.25, 0.06, 0, 0, -0.32);
    });
    const machine = workshopModel((b, c) => {
      if (id === 'cellar') {
        c(0xa35a34, x, 1.09, -2.26, 0.89, 0.92);
        for (const y of [0.7, 0.89, 1.33, 1.5]) c(steel, x, y, -2.26, 0.937, 0.065);
        c(0xd99454, x, 1.565, -2.26, 0.82, 0.04);
        c(0x733137, x, 1.643, -2.26, 0.178, 0.135);
        c(brass, x, 1, -1.776, 0.15, 0.211, Math.PI / 2);
        c(brass, x, 0.93, -1.7, 0.077, 0.17);
        b(0xb42e26, x, 1.126, -1.707, 0.23, 0.058, 0.055);
        for (const s of [-0.62, 0.62]) {
          c(0x416459, x + s, 0.846, -2.2, 0.18, 0.43);
          c(0x784034, x + s, 1.109, -2.2, 0.096, 0.146);
        }
      } else if (id === 'press') {
        b(jade, x, 0.743, -2.27, 1.19, 0.23, 0.8);
        for (const side of [-1, 1]) {
          b(steel, x + side * 0.47, 1.18, -2.39, 0.115, 0.85, 0.12);
          b(brass, x + side * 0.47, 1.48, -2.39, 0.14, 0.12, 0.14);
        }
        b(jade, x, 1.59, -2.39, 1.33, 0.16, 0.34);
        c(steel, x, 1.48, -2.36, 0.097, 0.69);
        c(brass, x, 1.299, -2.36, 0.53, 0.121);
        b(0x9f4b29, x, 1.83, -2.36, 0.76, 0.077, 0.1);
        c(0xe46534, x, 1.051, -2.26, 0.395, 0.38);
        c(linen, x, 1.057, -2.26, 0.398, 0.162);
        c(brass, x, 1.25, -2.26, 0.43, 0.05);
      } else {
        b(0xad5335, x, 0.874, -2.27, 1.02, 0.51, 0.78);
        b(steel, x, 1.133, -2.27, 1.15, 0.12, 0.85);
        b(dark, x, 0.854, -1.87, 0.56, 0.33, 0.047);
        for (const dx of [-0.21, 0, 0.21]) b(0x9d754c, x + dx, 0.858, -1.842, 0.039, 0.35, 0.03);
        c(steel, x + 0.41, 1.56, -2.58, 0.168, 0.92);
        c(brass, x + 0.41, 1.97, -2.58, 0.215, 0.075);
        c(0x4d9290, x - 0.08, 1.4, -2.18, 0.635, 0.42);
        c(0xe37836, x - 0.08, 1.607, -2.18, 0.67, 0.065);
        c(brass, x - 0.08, 1.682, -2.18, 0.142, 0.113);
        b(steel, x - 0.08, 1.48, -2.18, 1.02, 0.06, 0.09);
      }
    });
    const indicator = new T.Mesh(cube, new T.MeshBasicMaterial());
    indicator.scale.set(0.3, 0.079, 0.05);
    indicator.position.set(x, 0.5, -1.74);
    scene.add(indicator);
    const trim = new T.Mesh(cube, new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.18 }));
    trim.scale.set(1.12, 0.089, 0.055);
    trim.position.set(x, 0.604, -1.732);
    machine.add(trim);
    equipment.push({ id, machine, parcel, indicator, trim });
    solids.push([x, -2.34, 0.865, 0.56]);
    yardObjects.push({
      box: [x, -2.29, 1.67, 1.12, 1.9],
      get label() {
        const job = works[id];
        return job?.output ? (job.end <= nowMinute() ? '收取' : '加工中') : PeachMarket.stations[id].name;
      },
      use: () => market.station(id),
    });
  }
  function syncEquipment() {
    for (const { id, machine, parcel, indicator, trim } of equipment) {
      const job = works[id];
      machine.visible = !!job;
      trim.visible = job?.level > 1;
      if (trim.visible) trim.material.color.setHex(PeachMarket.tints[job.level]);
      parcel.visible = !job;
      indicator.visible = !!job?.output;
      if (indicator.visible) indicator.material.color.setHex(job.end <= nowMinute() ? 0x81ffbb : 0xffa535);
    }
  }
  const boxes = [
    [-1.14, 1.25],
    [-2.32, -13.49],
  ];
  workshopModel((b, c) => {
    for (const [x, z] of boxes) {
      for (const s of [-1, 1]) {
        b(dark, x + s * 0.53, 0.17, z, 0.17, 0.31, 0.75);
        b(oak, x + s * 0.68, 0.52, z, 0.095, 0.79, 0.88);
        b(0xeab06a, x + s * 0.68, 0.9, z, 0.125, 0.052, 0.914);
      }
      for (let j = 0; j < 4; j++) b(j % 2 ? 0xc37436 : 0xd98a45, x, 0.294 + j * 0.172, z, 1.32, 0.157, 0.83);
      b(0x573624, x, 0.93, z, 1.51, 0.11, 1.02, -0.11);
      b(0x478579, x, 1.006, z, 1.49, 0.09, 1, -0.11);
      b(0x2a2429, x, 1.062, z, 1.11, 0.013, 0.23, -0.11);
      for (const s of [-1, 1]) b(steel, x + s * 0.525, 0.592, z + 0.429, 0.087, 0.78, 0.056);
      b(linen, x, 0.58, z + 0.44, 0.57, 0.36, 0.05);
      for (const s of [-1, 1])
        b(0x974424, x + s * 0.131, 0.628, z + 0.479, 0.324, 0.039, 0.03, 0, 0, s * 0.57);
    }
  });
  for (const [x, z] of boxes) {
    if (z > 0) solids.push([x, z, 0.744, 0.475]);
    yardObjects.push({ box: [x, z, 1.51, 1, 1.13], label: '出货箱', use: () => market.dispatch() });
  }
  ambient(-1.14, 1.25, 2.65, 1.54);
  const jettyZ = 3.55,
    jettyX = bank(jettyZ) - 2.13;
  function flowerBank(x, z, size, m) {
    const a = size * r(0.86, 1.22);
    const w = a * (rand() > 0.5 ? 1 : -1),
      h = a * r(0.44, 0.62),
      angle = r(-0.26, 0.26);
    if ((z > 1 && Math.abs(x - 2.38) < 1.04) || (z < -2.9 && Math.abs(x - 1) < 1.23)) return;
    if (
      (x < -6.9 && x > -14.2 && z > -3.85 && z < 1.05) ||
      (Math.abs(x + 1.14) < 0.9 && Math.abs(z - 1.25) < 0.7)
    )
      return;
    if (Math.abs(z - jettyZ) < 0.98 && x > jettyX - 1.22 && x < jettyX + 1.36) return;
    card(m, x, z, w, h, -0.004, angle);
  }
  for (let i = 0; i < 1800; i++) {
    let x = r(-15, 13),
      z = r(-10, 14),
      d = Math.abs(x - bank(z));
    if (
      (Math.abs(z) < 1.06 && x > 3.1 && x < 9.5) ||
      Math.abs(z - pathZ(x)) < r(0.94, 1.22) ||
      d < 1.8 ||
      soil(x, z) ||
      (z > 1.7 && z < 12.66 && x > -13 && x < 1.58) ||
      (Math.abs(x + 3.58) < 1.1 && z < 0) ||
      (Math.abs(x - 0.55 - sin(z * 0.8) * 0.7) < 1 && z < 0)
    )
      continue;
    if (x > -6.74 && x < -0.47 && z < -2.51 && z > -6.7) continue;
    let hedge = d < 2.48 || z < -1.35 || x < -5.82 || z > 9.1 || x > 8.2;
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
  // A low timber fishing ledge, set into the near bank south of the bridge.
  for (let j = -3; j <= 3; j++) {
    const x = jettyX + j * 0.236;
    box(boards, x, 0.111, jettyZ, 0.226, 0.184, 1.42);
    for (const sign of [-1, 1]) box(dark, x, 0.207, jettyZ + sign * 0.565, 0.035, 0.013, 0.039);
  }
  for (const z of [jettyZ - 0.65, jettyZ + 0.65]) {
    box(oak, jettyX + 0.68, 0.16, z, 0.148, 0.6, 0.148);
    box(0xd4995b, jettyX + 0.68, 0.47, z, 0.165, 0.05, 0.165);
  }
  lantern(3.28, -1.78, 1.68);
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
 float z=min(p.z,32.-p.z);float k=abs(p.x-6.55-.86*sin(z*.55)-.3*sin(z*1.13));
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
  riverGeo.scale(1, 1, 32 / 30);
  riverGeo.translate(0, 0, 7.5);
  let pos = riverGeo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setX(i, pos.getX(i) + bank(Math.min(pos.getZ(i), 32 - pos.getZ(i))));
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
  const { crops, canSow, cycle, stamp } = PeachCrops;
  const haveSeed = () => canSow(seed, day) && bag[seed + 'Seed'] > 0;
  const starter = 9 * crops.turnip.cost;
  const plantArt = {};
  for (const id of Object.keys(crops))
    if (id !== 'turnip') {
      plantArt[id] = [0, 1, 2].map((stage) => cardMat(cropSprite(id, stage)));
    }
  let day = 1,
    seed = null,
    coins = starter,
    look = 'silver',
    deliveries = {},
    estate = PeachEstate.restore(null, day),
    flock = PeachFlock.restore(null, day),
    yard = PeachPasture.restore(null, day),
    fish = PeachFishing.restore(null, day),
    tools = { canDay: 0, wide: false },
    works = {},
    ore = { mask: 0, total: 0, first: 0 },
    bag = PeachMarket.inventory(),
    minutes = 480;
  const wetMat = new T.MeshBasicMaterial({
    map: aura,
    color: 0x271327,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });

  // Retain legacy indices 0..47. The new western column adds six more.
  const rows = Array.from({ length: 6 }, () => []);
  function addPlot(col, row) {
    const lot = Math.floor(col / 3) + Math.floor(row / 3) * 3;
    const [left, top] = garden.corner(lot);
    const x = (left + ((col % 3) + 0.5) * garden.dx) / 64 - 16;
    const z = (top + ((row % 3) + 0.5) * garden.dz) / 64 - 16;
    const m = new T.Mesh(plane, plant),
      wet = new T.Mesh(plane, wetMat);
    m.rotation.x = -0.28;
    m.castShadow = m.receiveShadow = true;
    m.position.set(x, 0.55, z);
    wet.rotation.x = -Math.PI / 2;
    wet.scale.set(1.11, 1.18, 1);
    wet.position.set(x, 0.012, z);
    scene.add(m, wet);
    const q = { m, wet, col, row, lot, index: plots.length, ...PeachCrops.plant(), open: false };
    plots.push(q);
    rows[row][col] = q;
  }
  for (let j = 0; j < 4; j++) for (let i = 4; i < 9; i++) addPlot(i, j);
  for (let j = 0; j < 6; j++) for (let i = 1; i < (j < 4 ? 4 : 9); i++) addPlot(i, j);
  for (let j = 0; j < 6; j++) addPlot(0, j);
  function restorePlants(saved) {
    const overflow = [];
    // p/extraPlots keep the original empty/dry/wet/ripe states. Saves without
    // crop metadata predate seeds and contained only turnips.
    function restorePlot(q, index, state) {
      Object.assign(q, PeachCrops.restore(saved.plants?.[index], state, day));
    }
    for (const q of plots) {
      const i = q.index;
      const v = i < 20 ? saved.p[i] : saved.extraPlots?.[i - 20];
      if (!Number.isInteger(v) || v < 1 || v > 3) continue;
      if (estate.lots.includes(q.lot)) restorePlot(q, i, v);
      else if (!Array.isArray(saved.estate?.lots)) overflow.push([q, v]);
    }
    // When a former rectangle straddles a new grass path, move only the
    // displaced crops to the closest free soil, preserving their exact stage.
    for (const [old, stage] of overflow) {
      const free = plots.filter((q) => !q.state && estate.lots.includes(q.lot));
      const dist = (q) => Math.hypot(q.col - old.col, q.row - old.row);
      const nearest = free.sort((a, b) => dist(a) - dist(b))[0];
      if (nearest) restorePlot(nearest, old.index, stage);
    }
  }
  // Hint at vacant land with short-mown grass. The grassy paths stay unpainted.
  if (grassCanvas.furrows)
    for (let id = 0; id < PeachEstate.fields.length; id++) {
      const [x, z] = garden.corner(id),
        w = 3 * garden.dx,
        h = 3 * garden.dz;
      ground.fillStyle = '#b5c86532';
      ground.fillRect(x, z, w, h);
      for (let j = 0; j < 5; j++) {
        ground.fillStyle = '#e6ed7920';
        ground.fillRect(x + 3, z + 3 + (j * h) / 5, w - 6, h / 10);
      }
      for (const u of [x + 3, x + w - 4])
        for (const v of [z + 3, z + h - 4]) {
          ground.fillStyle = '#392b2170';
          ground.fillRect(u - 4, v - 1, 9, 7);
          ground.fillStyle = '#cd9b5a';
          ground.fillRect(u - 3, v - 3, 7, 6);
          ground.fillStyle = '#ffdc98';
          ground.fillRect(u - 2, v - 3, 5, 2);
        }
    }
  const drawnLots = new Set();
  function revealLand() {
    for (const id of estate.lots) {
      if (drawnLots.has(id)) continue;
      const [x, z] = garden.corner(id),
        w = garden.dx * 3,
        h = garden.dz * 3;
      if (grassCanvas.furrows) {
        ground.save();
        ground.beginPath();
        ground.moveTo(x, z);
        for (let i = 0; i < w; i += 5) ground.lineTo(x + i, z + 2.3 * sin(i * 0.34));
        for (let i = 0; i < h; i += 5) ground.lineTo(x + w + 2.2 * cos(i * 0.4), z + i);
        for (let i = w; i > 0; i -= 5)
          ground.lineTo(x + i, z + h + 2.2 * cos(i * 0.29) + 1.7 * sin(i * 0.49));
        for (let i = h; i > 0; i -= 5) ground.lineTo(x + 2.8 * sin(i * 0.33), z + i);
        ground.closePath();
        ground.clip();
        ground.drawImage(
          grassCanvas.furrows,
          x - garden.originX - 5,
          z - garden.originZ - 5,
          w + 10,
          h + 10,
          x - 5,
          z - 5,
          w + 10,
          h + 10,
        );
        // Shallow seams mark the nine planting spaces without covering the soil texture.
        for (let i = 1; i < 3; i++) {
          const a = x + garden.dx * i,
            b = z + garden.dz * i;
          ground.fillStyle = '#431e194a';
          ground.fillRect(a - 1, z, 2, h);
          ground.fillRect(x, b - 1, w, 2);
          ground.fillStyle = '#ffdd9240';
          ground.fillRect(a + 1, z, 1, h);
          ground.fillRect(x, b + 1, w, 1);
        }
        ground.restore();
      }
      for (const q of plots)
        if (q.lot === id) {
          q.open = true;
          ambient(q.m.position.x, q.m.position.z, 0.91, 0.9, 0.54);
        }
      drawnLots.add(id);
    }
    meadow.material.map.needsUpdate = true;
  }
  const saveKey = 'peachbrook-spring-1';
  try {
    let s = JSON.parse(localStorage.getItem(saveKey));
    if (Array.isArray(s?.p) && s.p.length === 20) {
      if (Number.isSafeInteger(s.day) && s.day > 0) day = s.day;
      for (const shop of PeachMarket.shopIds) if (s.deliveries?.[shop] === day) deliveries[shop] = day;
      if (Number.isFinite(s.minutes) && s.minutes >= 0 && s.minutes < 1440) minutes = s.minutes;
      coins = Number.isSafeInteger(s.coins) && s.coins >= 0 ? s.coins : 0;
      if (typeof s.seed === 'string' && Object.hasOwn(crops, s.seed)) seed = s.seed;
      look = s.look === 'straw' ? 'straw' : 'silver';
      bag = PeachMarket.inventory(s.bag);
      estate = PeachEstate.restore(s, day);
      flock = PeachFlock.restore(s.flock, day);
      yard = PeachPasture.restore(s.yard, day);
      fish = PeachFishing.restore(s.fish, day);
      if (Number.isInteger(s.ore?.mask) && s.ore.mask >= 0 && s.ore.mask < 1 << PeachMarket.veins.length)
        ore.mask = s.ore.mask;
      if (Number.isSafeInteger(s.ore?.total) && s.ore.total > 0) ore.total = s.ore.total;
      if (Number.isSafeInteger(s.ore?.first) && s.ore.first > 0 && s.ore.first <= day)
        ore.first = s.ore.first;
      tools = PeachMarket.restoreTools(s.tools, day);
      works = PeachMarket.restoreWorks(s.works, nowMinute());
      restorePlants(s);
    }
  } catch {}
  // Add dormers to the existing roof without obstructing either outdoor path.
  const dormers = [1, -1].map((side) => {
    const group = new T.Group();
    const x = -3.58 + side * 2.31;
    box(boards, x, 3.57, -2.94, 1.12, 0.99, 1.04);
    box(dark, x, 3.55, -2.39, 0.96, 0.9, 0.09);
    box(glass, x, 3.54, -2.33, 0.76, 0.68, 0.06);
    box(oak, x, 3.54, -2.28, 0.066, 0.7, 0.05);
    box(oak, x, 3.54, -2.28, 0.78, 0.06, 0.06);
    box(oak, x, 3.11, -2.32, 1.22, 0.12, 0.31);
    box(tiles, x, 4.12, -3.09, 1.39, 0.13, 1.79, 0.18);
    box(side > 0 ? 0x37735b : 0x984a33, x, 3.97, -2.21, 1.43, 0.15, 0.14);
    flush(group);
    scene.add(group);
    return group;
  });
  function facade(level) {
    dormers.forEach((g, i) => (g.visible = i < level));
  }
  function nowMinute() {
    return (day - 1) * 1440 + Math.floor(minutes);
  }
  syncEquipment();
  facade(estate.house.level);
  function save() {
    return persist({ coins, bag, deliveries, tools });
  }
  function persist(next) {
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({
          day,
          coins: next.coins,
          minutes,
          bag: next.bag,
          deliveries: next.deliveries,
          tools: next.tools,
          look,
          flock: next.flock ?? flock,
          estate: next.estate ?? estate,
          fish: next.fish ?? fish,
          yard: next.yard ?? yard,
          ore: next.ore ?? ore,
          works: next.works ?? works,
          seed: next.seed ?? seed,
          plants: plots.map((q) => (q.state ? [q.crop, q.days, q.cuts, q.missed, q.ripe] : null)),
          p: plots.slice(0, 20).map((q) => q.state),
          extraPlots: plots.slice(20).map((q) => q.state),
        }),
      );
      return true;
    } catch {
      return false;
    }
  }
  function updatePlants() {
    for (let q of plots) {
      q.wet.visible = q.state === 2;
      const s = q.state;
      q.m.visible = !!s;
      if (!s) {
        q.m.position.y = 0;
        continue;
      }
      const mature = s === 3,
        progress = q.days / cycle(q);
      let a;
      if (q.crop === 'turnip') {
        a = [0, 0.35, 0.64, 0.87][s];
        q.m.material = mature ? plant : s === 2 ? props[4] : sprout;
      } else {
        const stage = mature ? 2 : q.cuts || progress >= 0.49 ? 1 : 0;
        const size = q.crop === 'corn' ? 1.14 : q.crop === 'pumpkin' ? 1.05 : 0.95;
        a =
          size *
          (mature ? 1 : (q.cuts ? 0.81 + progress * 0.14 : 0.48 + progress * 0.52) + (s === 2 ? 0.045 : 0));
        q.m.material = plantArt[q.crop][stage];
      }
      q.m.scale.set(a, a * 0.89, 1);
      q.m.position.y = 0.016 + a * (q.crop === 'turnip' ? (mature ? 0.302 : 0.395) : 0.432);
    }
  }
  revealLand();
  updatePlants();

  function actor(x, z, m, h, w) {
    let o = new T.Mesh(plane, m);
    o.position.set(x, h * 0.47, z);
    o.scale.set(w, h, 1);
    o.rotation.x = -0.35;
    o.castShadow = true;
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
    o.userData.sh = sh;
    return o;
  }
  const hero = createFarmer(T, scene, aura);
  hero.userData.setLook(look);
  // A small pixel heart floats up after care. The egg stays visible until collected.
  const henBadge = (draw) =>
    new T.SpriteMaterial({
      map: tex(paint(24, 24, draw)),
      depthWrite: false,
      transparent: true,
    });
  const eggBadge = henBadge((c, B, O) => {
    O(12, 13, 8, 10, '#753d20');
    O(12, 13, 6.5, 8.5, '#f5be73');
    O(11, 11, 5, 6.5, '#fff3cc');
    B(8, 8, 3, 4, '#ffffff');
    B(15, 14, 2, 2, '#d48a45');
  });
  const loveBadge = henBadge((c, B, O, P) => {
    P([2, 6, 5, 3, 10, 3, 12, 6, 14, 3, 19, 3, 22, 6, 22, 12, 12, 22, 2, 12], '#fff4ce');
    P([4, 7, 6, 5, 9, 5, 12, 9, 15, 5, 18, 5, 20, 7, 20, 11, 12, 19, 4, 11], '#ee5652');
    B(6, 7, 3, 3, '#ffceb3');
  });
  const sleepBadge = henBadge((c, B) => {
    for (const [x, y, k] of [
      [1, 10, 2],
      [14, 2, 1.4],
    ]) {
      for (let i = 0; i < 6; i++) B(x + (5 - i) * k, y + i * k, k * 1.4, k * 1.4, '#ffefd4');
      for (const j of [0, 5]) B(x, y + j * k, k * 6, k * 1.4, '#ffefd4');
    }
  });
  sleepBadge.opacity = 0.78;
  const goldenHen = props[0].clone();
  goldenHen.color.setHex(0xffd688);
  const hens = flock.birds.map((_, i) => {
    const h = actor(0, 0, props[i % 3], 0.68, 0.68);
    const badge = new T.Sprite(eggBadge);
    badge.scale.setScalar(0.36);
    badge.visible = false;
    Object.assign(h.userData, { badge, petted: -10 });
    h.animal = true;
    h.box = [0, 0, 0.68, 0.48, 0.68];
    h.use = () => {
      if (i >= estate.pens[0].size) return;
      const bird = flock.birds[i];
      hero.userData.perform(bird.lastCare === day ? 'pet' : 'feed', h.getWorldPosition(new T.Vector3()));
      h.userData.petted = elapsed;
      remark('care');
      const result = PeachFlock.visit(flock, i, day, bag);
      say(result + (save() ? '' : ' · 未存档'));
    };
    return h;
  });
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
  // One still of the departing scene, captured on the GPU. Never draw two live worlds.
  const outgoing = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const previewTarget = new T.WebGLRenderTarget(96, 64);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let postReady = false,
    blendTime = 0,
    blendDuration = 0;
  const post = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fx = new T.ShaderMaterial({
    uniforms: {
      source: { value: target.texture },
      still: { value: null },
      direction: { value: new T.Vector2() },
      progress: { value: 1 },
      depth: { value: target.depthTexture },
      px: { value: new T.Vector2() },
      mood: { value: 0 },
      nearClip: { value: 0.5 },
    },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',
    fragmentShader: `uniform sampler2D source,depth,still;
uniform vec2 px,direction;
uniform float mood,nearClip,progress;
varying vec2 v;
void main(){
 vec2 uv=v;
 float reveal=1.;
 if(progress<1.){
   // The leading edge of the path resolves first. Drift eases out on arrival.
   float edge=dot(v-.5,direction);
   reveal=smoothstep(.16,.84,progress*1.5-.25+edge*.8);
   uv-=direction*.018*(1.-progress)*(1.-progress);
 }
 vec3 raw=texture2D(source,uv).rgb,c=raw*2.,light=vec3(0.);
 float z=nearClip*78./(78.-(78.-nearClip)*texture2D(depth,uv).r);
 float blur=2.95*smoothstep(2.65,7.7,abs(z-26.52))+1.48*smoothstep(.32,.52,abs(v.y-.48));
 blur+=9.*(1.-reveal);
 for(int i=0;i<10;i++){
 float a=float(i)*2.4;vec2 d=vec2(cos(a),sin(a))*px*sqrt(float(i)+1.);
 c+=texture2D(source,uv+d*blur*.38).rgb;
 vec3 s=texture2D(source,uv+d*3.).rgb;
 light+=max(s-vec3(.57),vec3(0.))*.093;
 }
 c=c/12.+light*vec3(.66,.48,.24);
 // Golden highlights and restrained cool shadows retain color after dusk.
 c*=mix(vec3(.90,.99,1.08),vec3(1.1,1.014,.97),smoothstep(.015,.43,c.g));
 c+=vec3(.004,.006,.01)*(1.-smoothstep(.0,.18,c.g));
 c*=1.-.94*dot(v-.5,v-.5);
 c+=vec3(.066,.046,.031)*pow(v.y,3.)*(1.-mood*.49);
 c=pow(max(vec3(.0),c),vec3(.98,1.015,1.01));
 if(progress<1.){
   vec2 prev=v+direction*.026*progress;
   vec2 b=px*(1.+8.*progress);
   vec3 old=texture2D(still,prev).rgb*2.;
   old+=texture2D(still,prev+b).rgb+texture2D(still,prev-b).rgb;
   b.x=-b.x;
   old+=texture2D(still,prev+b).rgb+texture2D(still,prev-b).rgb;
   c=mix(old/6.,c,reveal);
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`,
  });
  post.add(new T.Mesh(plane, fx));
  let active,
    crossing = false,
    blockedDoor = null,
    pendingDoor = null;
  function finishBlend() {
    blendDuration = 0;
    fx.uniforms.progress.value = 1;
    fx.uniforms.still.value = null;
  }
  function rememberView(door) {
    finishBlend();
    if (!last) return;
    // Reduced motion uses a short, stationary dissolve.
    const horizontal = door.axis === 'x',
      still = reducedMotion?.matches;
    const sign = still ? 0 : door.sign;
    fx.uniforms.direction.value.set(horizontal ? sign : 0, horizontal ? 0 : -sign);
    const scale = Math.min(1, 1280 / target.width, 840 / target.height);
    outgoing.setSize(
      Math.max(1, Math.round(target.width * scale)),
      Math.max(1, Math.round(target.height * scale)),
    );
    const saved = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(outgoing);
      renderer.render(post, ortho);
    } finally {
      renderer.setRenderTarget(saved);
    }
    fx.uniforms.still.value = outgoing.texture;
    fx.uniforms.progress.value = 0;
    blendTime = 0;
    blendDuration = still ? 0.135 : horizontal ? 0.275 : 0.245;
  }
  function advanceBlend(dt) {
    if (!blendDuration) return;
    // A delayed first frame should not skip the entire handover.
    blendTime += Math.min(dt, 1 / 30);
    if (blendTime >= blendDuration || document.hidden) finishBlend();
    else fx.uniforms.progress.value = blendTime / blendDuration;
  }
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
  addEventListener('resize', () => {
    finishBlend();
    resize();
  });
  const pools = [
    [-3.5, -1.34],
    [4.1, 0.2],
    [3.28, -1.4],
    [8.5, -0.2],
  ].map(([x, z]) => {
    const l = new T.PointLight(0xff963c, 0, 3.7, 1.6);
    l.position.set(x, 1.38, z);
    l.userData.south = l.position.clone();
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
    const now = PeachCrops.calendar(day);
    light.season = seasonUniform.value = now.index;
    light.petalColor = [0xffc6c5, 0xc7df75, 0xff913b, 0xf1f9ff][now.index];
    petals.material.color.setHex(light.petalColor);
    light.minutes = minutes;
    light.mood = mood;
    pools.forEach((l) => (l.intensity = mix(0, 1.25, 4.6)));
    color(dayLight.color, [0xffe3bb, 0xffefd6, 0xffd29b, 0xe2eeff][now.index], 0xffa85a, 0x829aff);
    dayLight.intensity = mix(2.66, 2.98, 0.6);
    dayLight.position.set(-9, mix(13, 6, 11), 6);
    color(scene.fog.color, 0xffe7bd, 0xf9a082, 0x414a77);
    color(sky.color, [0xe3edff, 0xd2f3ff, 0xffe0bd, 0xc7dcff][now.index], 0xffd6df, 0x99bcff);
    sky.intensity = mix(1.07, 0.98, 0.88);
    waterMat.uniforms.dim.value = mix(1, 0.63, 0.2);
    fx.uniforms.mood.value = mood;
    hero.userData.sun(Math.round(mood));
    active?.lighting?.(light);
    lights.forEach((l) => (l.material.opacity = mix(0.16, 0.4, 0.64)));
    const pad = (n) => String(Math.floor(n)).padStart(2, '0');
    $('time').dataset.season = now.season;
    $('clock').textContent =
      now.year + '年 ' + now.season + now.date + '日 ' + pad(minutes / 60) + ':' + pad(minutes % 60);
    $('money').textContent = coins + ' G';
    $('sun').textContent = mood < 0.45 ? '☀' : mood < 1.52 ? '◒' : '☾';
  }
  refreshTime();
  const bubble = $('speech'),
    anchor = new T.Vector3();
  let speaking, speechTimer;
  function hush() {
    clearTimeout(speechTimer);
    if (speaking) window.peachMusic?.silence();
    speaking = null;
    bubble.hidden = true;
  }
  function conversation(lines) {
    hush();
    $('msg').style.opacity = '0';
    function play(i) {
      if (i === lines.length) return hush();
      const [who, name, words, ja, clip] = lines[i];
      speaking = who;
      if (who.partner) who.wave = elapsed;
      $('speaker').textContent = name;
      $('words').textContent = words;
      bubble.hidden = false;
      positionBubble();
      if (!speaking) return;
      const next = () => {
        if (speaking === who) play(i + 1);
      };
      const time = window.peachMusic?.line(name, ja, (delay = 0) => {
        if (speaking !== who) return;
        clearTimeout(speechTimer);
        speechTimer = setTimeout(next, delay + (clip ? 110 : 410));
      });
      speechTimer = setTimeout(next, time ?? Math.max(2500, words.length * 180));
    }
    play(0);
  }
  function speak(person, name, line) {
    const [words, ja, answer, reply] = line;
    const lines = [[person, name, words, ja]];
    if (answer) lines.push([farmer, '银时', answer, reply]);
    conversation(lines);
  }
  function positionBubble() {
    if (!speaking) return;
    const x = speaking.x + (speaking.offset ?? 0),
      z = speaking.z;
    if (!speaking.merchant && Math.hypot(p.x - x, p.z - z) > 3.25) return hush();
    anchor.set(x, speaking.height ?? 1.54, z).project(camera);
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
    if (document.hidden || (market.isOpen() && !market.live())) {
      clockStamp = undefined;
      return;
    }
    const dt = clockStamp === undefined ? 0 : Math.max(0, (ms - clockStamp) / 1000);
    clockStamp = ms;
    const prior = Math.floor(minutes),
      previousDay = day;
    minutes += dt;
    if (minutes >= 1440) {
      const laid = PeachFlock.dawn(flock, day, estate.pens[0].size);
      PeachPasture.dawn(yard, day, estate);
      day += Math.floor(minutes / 1440);
      minutes %= 1440;
      const born = PeachEstate.births({ estate, yard, flock, day });
      fish = PeachFishing.restore(fish, day);
      ore.mask = 0;
      fishing.cancel();
      let grown = 0;
      for (const plot of plots) if (PeachCrops.midnight(plot, day)) grown++;
      updatePlants();
      save();
      const harvest = [
        born.length && born.join('、') + '出生啦',
        grown && '作物成熟 ×' + grown,
        laid && '鸡蛋 ×' + laid,
      ].filter(Boolean);
      say(stamp(day) + (harvest.length ? ' · ' + harvest.join(' · ') : ''));
    }
    if (prior !== Math.floor(minutes) || day !== previousDay) {
      refreshTime();
      syncEquipment();
      market.refresh(day !== previousDay);
      if (Math.floor(minutes) % 15 === 0) save();
    }
  }
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    clockStamp = undefined;
    if (document.hidden) {
      hush();
      fishing.cancel();
      finishBlend();
      save();
    }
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
    new T.PlaneGeometry(0.965, 1.043),
    new T.MeshBasicMaterial({ map: tex(cursor), alphaTest: 0.5, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  const previewRings = Array.from({ length: 8 }, () => {
    const edge = ring.clone();
    edge.material = ring.material.clone();
    edge.material.color.setHex(0x68ffff);
    edge.visible = false;
    scene.add(edge);
    return { edge };
  });
  const partners = createPartners(T, aura);
  const farmer = {
    get x() {
      return p.x;
    },
    get z() {
      return p.z;
    },
    get height() {
      return p.y + 1.53;
    },
  };
  const opening = [
    [
      farmer,
      '银时',
      '万事屋接了代管牧场的活。免房租，还包饭。',
      'よろずやに牧場の管理依頼だ。家賃はタダ、メシ付き。',
      'lead',
    ],
    [
      partners.people[1],
      '神乐',
      '包饭？我要三条烤鱼，喵！',
      'メシ付き？　焼き魚、三匹お願いするアル！　にゃっ！',
      'sun',
    ],
    [
      partners.people[0],
      '新八',
      '等一下，合同上怎么写着一人和两只宠物啊！',
      'ちょっと！　契約書に一名とペット二匹って書いてありますよ！',
      'ink',
    ],
    [farmer, '银时', '小声点，宠物免房租。', 'しーっ。ペットは家賃タダなんだよ。', 'lead'],
  ];
  const chats = {
    hello: [
      [
        '银桑，能帮我推一下眼镜吗？爪子不方便。',
        '銀さん、眼鏡を直してくれませんか？　この前足じゃ無理ですよ。',
        '别摇尾巴，我对不准。',
        'しっぽ振るな。手元が狂うだろ。',
      ],
      [
        '床上那块有太阳的地方归我了阿鲁！',
        'ベッドの日なたは私のものアル！',
        '行，我跟牛商量一下。',
        'よし、牛と交渉してくる。',
      ],
    ],
    catch: [
      [
        '这一尾登记为收入，还是晚饭？',
        'この一匹、売り上げですか、それとも晩ご飯？',
        '记成招待费。招待咱仨。',
        '接待費で。客は俺たちだ。',
      ],
      [
        '这条鱼刚刚瞪我了。',
        '今、この魚ににらまれたよ。',
        '谁让你一直喊着烤鱼。',
        '焼き魚って連呼するからだろ。',
      ],
    ],
    mine: [
      [
        '爪子刨出来的矿石也算工钱吧？',
        '前足で掘った分も給料に入りますよね？',
        '算。再扣掉你的洗爪费。',
        'ああ、足を洗う代金は引いとくぞ。',
      ],
      [
        '刚才的回声叫我再吃一碗！',
        '今のこだま、おかわりって言ったよ！',
        '那是你自己的声音。',
        'お前の声だよ。',
      ],
    ],
    care: [
      [
        '牛有专人送饭。咱们呢？',
        '牛には配膳係がいますけど、僕たちは？',
        '咱们就是专人。',
        '俺たちがその係だ。',
      ],
      [
        '今天我教小鸡排队啦！',
        'ひよこに並び方を教えたよ！',
        '那你领饭的时候也排队。',
        'じゃあ、お前も飯の時は並べ。',
      ],
    ],
    field: [
      [
        '干活前的萝卜有三根，怎么就剩两根了？',
        '作業前はカブが三つ。なんで今は二つなんですか？',
        '质检用掉一根。',
        '一個は品質検査だ。',
      ],
      ['我在地里埋了颗糖。', '畑にアメを一個埋めたよ。', '长出来的八成是蚂蚁。', 'たぶんアリが育つぞ。'],
    ],
    town: [
      [
        '买东西前，先听听钱包的意见吧。',
        '買う前に財布の意見も聞きましょう。',
        '它说想出去透透气。',
        '外の空気が吸いたいってさ。',
      ],
      [
        '我认得路，顺着面包味走！',
        '道なら分かるよ。パンの匂いのほう！',
        '明明是去铁匠铺啊。',
        '鍛冶屋に行くんだけどな。',
      ],
    ],
  };
  let openingSeen = false;
  try {
    openingSeen = localStorage.getItem('peachbrook-trio') === '1';
  } catch {}
  let lastChat = -17,
    topic = 'hello',
    turn = 0,
    changedAt = 0;
  const counts = [0, 0];
  function remark(id) {
    topic = id;
    changedAt = elapsed;
  }
  function banter(i, automatic = false) {
    const a = partners.people[i];
    const key = automatic ? topic : Object.keys(chats)[counts[i]++ % Object.keys(chats).length];
    lastChat = elapsed;
    topic = 'hello';
    speak(a, a.name, chats[key][i]);
  }
  function chatter() {
    if (
      crossing ||
      market.isOpen() ||
      document.hidden ||
      hero.userData.busy() ||
      fishing.active ||
      speaking ||
      $('msg').style.opacity === '1'
    )
      return;
    if (!openingSeen && active === farm && elapsed > 1 && window.peachMusic?.engaged()) {
      return playOpening();
    }
    if (
      openingSeen &&
      elapsed - lastChat > 42 &&
      elapsed - changedAt > 2.5 &&
      elapsed - changedAt < 26 &&
      topic !== 'hello'
    ) {
      banter(turn++ % 2, true);
    }
  }
  for (const [i, a] of partners.people.entries()) {
    a.label = a.name + ' · 交谈';
    a.use = () => banter(i);
  }
  $('trio').onclick = () => {
    if (fishing.active || market.isOpen() || crossing || hero.userData.busy()) return;
    playOpening();
  };
  function playOpening() {
    openingSeen = true;
    lastChat = elapsed;
    try {
      localStorage.setItem('peachbrook-trio', '1');
    } catch {}
    conversation(opening);
  }
  const fishing = PeachFishing.create({
    T,
    scene,
    hero,
    paint,
    tex,
    waterPoint: [bank(jettyZ) - 0.19, 0.044, jettyZ],
    notice: say,
    landFish(mode, castAt) {
      const next = PeachFishing.land(
        { bag, coins, day, fish, tools, water: active.spot.water, minutes: castAt },
        mode,
      );
      if (!next) return null;
      if (!persist({ ...next, tools, deliveries })) return { failed: true };
      ({ bag, coins, fish } = next);
      remark('catch');
      const info = mode === 'release' ? ' · 放生' : mode === 'paid' ? ' · −' + PeachFishing.fee + ' G' : '';
      const badge = next.discovered ? '新发现 · ' : next.record ? '新纪录 · ' : '';
      refreshTime();
      say(
        badge +
          (PeachFishing.species[next.id].rare ? '★ ' : '') +
          PeachMarket.nameOf(next.id) +
          ' ' +
          next.length +
          ' cm' +
          info,
      );
      return next;
    },
  });
  function makeSpot(water, box, point) {
    return {
      water,
      box,
      point,
      get label() {
        return !fishing.active
          ? '钓鱼'
          : fishing.phase === 'bite'
            ? '提竿！'
            : fishing.phase === 'reel'
              ? '收鱼'
              : '等鱼';
      },
      use() {
        hush();
        if (fish.used < PeachFishing.allowance) fishing.begin('free', tools.rod, minutes);
        else market.chooseBait();
      },
    };
  }
  const fishingSpot = makeSpot('farm', [jettyX + 0.1, jettyZ, 1.49, 1.4, 1.16], fishing.pool.toArray());
  // Persist a bit per vein alongside the item count. The cavern may be disposed at any time.
  const mining = {
    floors: PeachMarket.floors,
    veinIndex: PeachMarket.veinIndex,
    metal(i) {
      return PeachMarket.metals[PeachMarket.veins[i]];
    },
    available(i) {
      return (ore.mask & (1 << i)) === 0;
    },
    strike(i, position) {
      const site = i === 4 || i === 5 ? scenes.quarry : scenes.mine;
      if (active !== site.cached || hero.userData.busy()) return;
      if (!mining.available(i)) return say('矿脉已空');
      hero.userData.perform(
        'mine',
        position,
        () => {
          if (!mining.available(i)) return;
          const key = PeachMarket.veins[i];
          const every = PeachMarket.pickInterval(tools.pick);
          const amount = every && (ore.total + 1) % every === 0 ? 2 : 1;
          if (!Number.isSafeInteger(ore.total + 1) || !Number.isSafeInteger(bag[key] + amount))
            return say('背包已满');
          const nextBag = { ...bag, [key]: bag[key] + amount },
            nextOre = { mask: ore.mask | (1 << i), first: ore.first || day, total: ore.total + 1 };
          if (!persist({ coins, bag: nextBag, ore: nextOre, tools, deliveries }))
            return say('未能存档，开采已取消');
          bag = nextBag;
          ore = nextOre;
          remark('mine');
          say(PeachMarket.metals[key].name + ' +' + amount);
          invalidateLighting();
        },
        undefined,
        tools.pick,
      );
    },
  };
  const market = PeachMarket.create({
    speak,
    hush,
    ready: () => !crossing && !hero.userData.busy() && !fishing.active,
    cast: (mode) => {
      if (active.spot && within(active.spot)) fishing.begin(mode, tools.rod, minutes);
    },
    lock() {
      hush();
      keys.clear();
      tapped = joy = mouse = null;
      hoverTag.hidden = true;
      $('msg').style.opacity = '0';
    },
    occupied: (id) => active.occupied?.(id, p.x, p.z),
    chooseSeed(id) {
      if (!canSow(id, day) || !bag[id + 'Seed']) return false;
      if (!persist({ coins, bag, tools, deliveries, seed: id })) return false;
      seed = id;
      return true;
    },
    getPlots: () => plots,
    wallet: () => ({
      coins,
      bag,
      seed,
      day,
      minutes,
      works,
      deliveries,
      look,
      flock,
      fish,
      ore,
      tools,
      yard,
      estate,
    }),
    area: () =>
      active === farm ? (p.z < -10 ? 'ranch' : 'farm') : roomIds.find((id) => scenes[id].cached === active),
    feedPond() {
      if (active !== scenes.pond.cached || !near?.pond) return;
      hero.userData.perform('pond', new T.Vector3(near.box[0], 0, near.box[1]));
      active.splash(elapsed, near.box[0] < -1);
      say('已投喂');
    },
    portraits: art.objects,
    changeLook() {
      look = look === 'silver' ? 'straw' : 'silver';
      hero.userData.setLook(look);
      const label = look === 'silver' ? '银时 · 银发' : '草帽 · 雏菊';
      say(label + (save() ? '' : ' · 未存档'));
    },
    commit(next) {
      // Equip the first bag bought when no usable seed is selected.
      if (next.bag && !haveSeed()) {
        const bought = Object.keys(crops).find((id) => next.bag[id + 'Seed'] > bag[id + 'Seed']);
        if (bought) next = { ...next, seed: bought };
      }
      // Persist the complete transaction before changing live inventory or HUD.
      if (!persist(next)) return false;
      if (next.works && next.works !== works) {
        works = next.works;
        syncEquipment();
        invalidateLighting();
      }
      seed = next.seed ?? seed;
      const expanded = next.estate && estate.field !== next.estate.field;
      if (next.estate && next.estate.house !== estate.house) {
        scenes.cottage.cached?.decorate(next.estate.house);
        facade(next.estate.house.level);
        renderer.shadowMap.needsUpdate = true;
      }
      if (next.estate) estate = next.estate;
      if (next.flock) flock = next.flock;
      if (expanded) revealLand();
      tools = next.tools;
      yard = next.yard;
      coins = next.coins;
      bag = next.bag;
      if (next.deliveries) deliveries = next.deliveries;
      refreshTime();
      return true;
    },
  });
  function act() {
    if (market.isOpen() || crossing || hero.userData.busy()) return;
    if (fishing.active) return fishing.pull();
    const door = atDoor();
    if (door) return travel(door);
    if (near) use(near);
  }
  // Share the exact selection between preview and use. Prioritize the aimed tile,
  // then the nearest neighbours when there are fewer seeds than open spaces.
  const preview = [];
  const offsets = [];
  for (let z = -2; z <= 2; z++)
    for (let x = -2; x <= 2; x++) {
      if (!x && !z) continue;
      const tier = Math.max(Math.abs(x), Math.abs(z)) === 2 ? 4 : !z ? 1 : !x ? 2 : 3;
      offsets.push({ x, z, tier });
    }
  offsets.sort((a, b) => a.tier - b.tier || a.x * a.x + a.z * a.z - b.x * b.x - b.z * b.z);
  function toolLevel(stage) {
    if (stage === 0) return tools.hoe ?? 0;
    if (stage === 1) return tools.can ?? (tools.canDay ? 1 : 0);
    return 0;
  }
  function selectTiles(q, result) {
    result.length = 0;
    if (!q.open || (q.state === 0 && !haveSeed())) return;
    result.push(q);
    const level = toolLevel(q.state);
    if (!level || (q.state === 0 ? tools.hoeSingle : !tools.wide)) return;
    const limit = q.state === 0 ? bag[seed + 'Seed'] : 9;
    for (const { x, z, tier } of offsets) {
      if (tier > level || result.length >= limit) break;
      const other = rows[q.row + z]?.[q.col + x];
      if (other?.open && other.lot === q.lot && other.state === q.state) result.push(other);
    }
  }
  function tend(q) {
    if (!q) return;
    if (!q.open) return;
    const stage = q.state;
    if (stage === 0 && !haveSeed()) return market.seeds();
    const id = stage === 0 ? seed : q.crop;
    const c = crops[id];
    if (stage === 2)
      return say(
        c.name +
          ' · 已浇水 · ' +
          (q.days + 1 === cycle(q) ? '明天成熟' : '剩余 ' + (cycle(q) - q.days - 1) + ' 天'),
      );
    const rank = stage === 3 ? PeachCrops.rank(q, day) : 0;
    const item = stage === 0 ? id + 'Seed' : PeachCrops.item(id, rank);
    if (stage === 3 && !Number.isSafeInteger(bag[item] + 1)) return say('背包已满');
    const targets = [];
    selectTiles(q, targets);
    const streams = targets.map((o) => [o.m.position.x - q.m.position.x, o.m.position.z - q.m.position.z]);
    const before = targets.map(({ state, crop, days, cuts, missed, ripe }) => ({
      state,
      crop,
      days,
      cuts,
      missed,
      ripe,
    }));
    const previous = bag[item];
    let result;
    if (stage === 3) {
      bag[item]++;
      const more = PeachCrops.again(q, day);
      result =
        PeachCrops.grades[rank] +
        ' ' +
        c.name +
        ' +1' +
        (more ? ' · 下茬 ' + c.again + ' 天' : c.again ? ' · 末茬' : '');
      Object.assign(q, more ? PeachCrops.plant(id, q.cuts + 1) : PeachCrops.plant());
    } else if (stage === 0) {
      bag[item] -= targets.length;
      for (const plot of targets) Object.assign(plot, PeachCrops.plant(id));
      result = c.name + ' · 已播种' + (targets.length > 1 ? ' ×' + targets.length : '');
    } else {
      for (const plot of targets) plot.state = 2;
      result =
        targets.length === 1
          ? c.name + ' · 已浇水 ' + (q.days + 1) + '/' + cycle(q)
          : '已浇水 ×' + targets.length;
    }
    if (!save()) {
      bag[item] = previous;
      targets.forEach((plot, i) => Object.assign(plot, before[i]));
      return say('未能存档，操作已取消');
    }
    remark('field');
    hero.userData.perform(stage, q.m.position, updatePlants, streams, toolLevel(stage), id);
    if (stage === 3) setTimeout(() => say(result), 520);
    else say(result);
    refreshTime();
  }
  $('act').onclick = act;

  const seedBag = $('seedBag');
  seedBag.onclick = () => market.seeds();
  $('time').onclick = () => market.calendar();
  $('help').onclick = () => market.map();
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (!e.repeat && e.code === 'KeyM') {
      document.getElementById('music').click();
      return;
    }
    if (!e.repeat && e.code === 'Escape' && speaking && !market.isOpen() && !fishing.active) return hush();
    if (!e.repeat && e.code === 'Escape' && fishing.active) return fishing.cancel();
    if (!e.repeat && e.code === 'KeyB') {
      if (fishing.active) fishing.cancel();
      market.toggleBag();
      return;
    }
    if (!e.repeat && e.code === 'KeyC') return market.calendar();
    if (!e.repeat && e.code === 'KeyG') {
      market.map();
      return;
    }
    if (market.isOpen()) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    if (/^(Arrow|Key[WASD]|Shift)/.test(e.code)) {
      mouse = null;
      keys.add(e.code);
      return;
    }
    if (crossing) {
      if (e.code === 'Escape') pendingDoor?.cancel();
      return;
    }
    keys.add(e.code);
    if (e.code === 'KeyQ' && active === farm) return market.seeds();
    if (e.code === 'KeyF') $('fps').hidden = !$('fps').hidden;

    if (e.code === 'KeyE' || e.code === 'Space') act();
    if (e.code === 'KeyH') document.body.classList.toggle('hide');
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => {
    fishing.cancel();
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
      x += obj.person?.offset ?? 0;
      bounds.min.set(x - w / 2, bottom, z - d / 2);
      bounds.max.set(x + w / 2, h, z + d / 2);
      if (!ray.ray.intersectBox(bounds, point)) return;
      const distance = point.distanceToSquared(camera.position);
      if (distance < closest) {
        closest = distance;
        hit = obj;
      }
    }
    if (fishing.active) return active.spot;
    for (const door of active.doors) test(door, ...door.box);
    for (const obj of active.objects) if (!obj.inactive) test(obj, ...obj.box);
    if (active.spot) test(active.spot, fishing.pool.x, fishing.pool.z, 1.08, 1.13, 0.35);
    if (active === farm) {
      // Check visible foliage before projecting to soil so the top of a turnip is clickable too.
      if (!hit)
        for (const q of plots) {
          if (q.m.visible && ray.intersectObject(q.m, false).length) return q;
        }
      if (!hit && ray.ray.direction.y < 0) {
        ray.ray.at(-ray.ray.origin.y / ray.ray.direction.y, point);
        hit = plots.find(
          (q) =>
            q.open &&
            Math.abs(point.x - q.m.position.x) < garden.dx / 128 &&
            Math.abs(point.z - q.m.position.z) < garden.dz / 128,
        );
      }
    }
    if (!hit) for (const a of partners.people) test(a, a.x, a.z, 0.68, 0.72, a.height, a.height - 0.92);
    return hit;
  }
  function within(obj) {
    if (obj.inactive) return false;
    if (obj.partner) return Math.hypot(obj.x - p.x, obj.z - p.z) < 3;
    if (obj.animal) return Math.hypot(p.x - obj.box[0], p.z - obj.box[1]) <= reach;
    if (obj === fishingSpot)
      return Math.abs(p.z - jettyZ) <= 1.15 && p.x >= jettyX - 1.02 && p.x <= jettyX + 0.93;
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
    if (!obj.m) return obj.label ?? '抚摸';
    if (!obj.open) return '未开垦';
    if (!obj.state) return haveSeed() ? '播种' : '选种';
    const c = crops[obj.crop];
    if (obj.state === 3) return '收获 · ' + PeachCrops.grades[PeachCrops.rank(obj, day)] + c.name;
    if (obj.state === 2) return c.name + ' · ' + (obj.days + 1) + '/' + cycle(obj);
    return '浇水 · ' + c.name + (obj.cuts ? ' 第' + (obj.cuts + 1) + '茬' : '');
  }
  function use(obj) {
    if (market.isOpen() || !obj || crossing || hero.userData.busy()) return;
    if (fishing.active) return fishing.pull();
    if (!within(obj)) return;
    if (obj.to) return travel(obj);
    if (obj.pond) return market.pond();
    if (obj.workshop) {
      obj.person.wave = performance.now() / 1000;
      return market.workshop(obj.person);
    }
    if (obj.merchant || obj.person?.service) return market.visit(obj.person);
    if (obj.m) return tend(obj);
    if (obj.use) return obj.use();
  }
  function hover() {
    const obj =
      mouse && !fishing.active && !market.isOpen() && !crossing && !hero.userData.busy()
        ? pickTarget(mouse.x, mouse.y)
        : null;
    const ok = !!obj && within(obj);
    canvas.style.cursor = obj ? (ok ? 'pointer' : 'not-allowed') : '';
    const show = ok && (!speaking || obj.person !== speaking);
    if (hoverTag.hidden === show) hoverTag.hidden = !show;
    if (show) {
      const text = titleFor(obj);
      if (hoverTag.textContent !== text) hoverTag.textContent = text;
      hoverTag.style.left = Math.min(innerWidth - 122, mouse.x + 15) + 'px';
      hoverTag.style.top = (mouse.y > 55 ? mouse.y - 42 : mouse.y + 22) + 'px';
    }
    const plot = active === farm && (obj ?? near)?.m ? (obj ?? near) : null;
    ring.visible = !!plot && !hero.userData.busy();
    if (ring.visible && (!obj || ok)) selectTiles(plot, preview);
    else preview.length = 0;
    for (let i = 0; i < previewRings.length; i++) {
      const { edge } = previewRings[i],
        extra = preview[i + 1];
      edge.visible = !!extra;
      if (extra) {
        edge.material.color.setHex(plot.state === 0 ? 0xffd75c : 0x68ffff);
        edge.position.set(extra.m.position.x, 0.041, extra.m.position.z);
      }
    }
    if (plot) {
      ring.material.color.setHex(obj && !ok ? 0xff7568 : 0xffffef);
      ring.position.set(plot.m.position.x, 0.041, plot.m.position.z);
    }
  }
  canvas.onpointerdown = (e) => {
    if (market.isOpen() || !e.isPrimary || e.button !== 0 || (crossing && e.pointerType !== 'touch')) return;
    canvas.setPointerCapture(e.pointerId);
    const x = e.clientX,
      y = e.clientY;
    tapped = crossing ? null : { x, y, obj: pickTarget(x, y) };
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
  // One set of farm coordinates for walking, raycasts and all animal actions.
  const north = new T.Vector3(0.91, 0, -16.5);
  let paddocks;
  function walk(x, z) {
    if (z < -6.2) {
      if (!paddocks) return false;
      if (z > north.z + 5.96) return Math.abs(x - north.x) < 1.05;
      return paddocks.walk(x - north.x, z - north.z);
    }
    if (z < -2.33 && x < -0.08) return false;
    if (z > 6.18 && x > bank(z) - 1.7) return false;
    if (x < (z < 1.09 ? -13.53 : -12.88) || x > 10.1 || z > (Math.abs(x - 2.38) < 0.78 ? 13.43 : 12.67))
      return false;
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
  function updateHens(t, inside, route) {
    hens.forEach((h, i) => {
      const { badge, petted, sh } = h.userData,
        bird = flock.birds[i];
      const path = route(
        0,
        i,
        [-11.1, -9.55, -6.75, -7.19][i] + 0.49 * sin(t * 0.52 + i * 2.03),
        [-2.51, -0.72, -3.51, -0.92][i] + 0.42 * cos(t * 0.63 + i * 4),
      );
      h.atThreshold = i < estate.pens[0].size && path.atThreshold;
      h.inactive = i >= estate.pens[0].size || path.inside !== inside;
      h.visible = sh.visible = !h.inactive;
      if (h.inactive) {
        badge.visible = false;
        return;
      }
      let { x, z } = path;
      const since = t - petted;
      const height = PeachFlock.adult(i, bird) ? 0.68 : 0.37 + bird.careDays * 0.055;
      h.material = height < 0.68 ? props[1] : i === 1 ? goldenHen : props[i % 3];
      const resting = path.sleep && since > 1.15;
      const peck = path.activity && since > 1.15 ? Math.max(0, sin(7 * t + i)) ** 3 : 0;
      const facing = path.heading == null ? cos(t * 0.52 + i * 2.03) : sin(path.heading);
      const sizeY = height * (resting ? 0.79 + 0.018 * sin(2 * t + i) : 1 - 0.16 * peck);
      h.rotation.z = (facing >= 0 ? -1 : 1) * peck * 0.35;
      h.scale.set((facing >= 0 ? 1 : -1) * height, sizeY, 1);
      // Stay in reach during the pat, then ease back onto the normal wandering path.
      const blend = path.heading != null ? 1 : Math.min(1, Math.max(0, (since - 0.65) / 0.55));
      x = h.position.x + (x - h.position.x) * blend;
      z = h.position.z + (z - h.position.z) * blend;
      h.position.set(x, sizeY * 0.465 + (resting ? 0 : 0.028 * Math.abs(sin(t * 6 + i))) + path.lift, z);
      if (since > 0.24 && since < 0.7) h.position.y += 0.19 * sin(((since - 0.24) * Math.PI) / 0.46);
      sh.visible = path.lift < 0.17;
      sh.position.set(x, 0.018 + path.lift, z);
      sh.scale.set(height * 1.18, height * 0.8, 1);
      const heart = since > 0.22 && since < 1.14;
      badge.visible = resting || heart || bird.eggs > 0;
      if (badge.visible) {
        badge.scale.setScalar(resting ? 0.294 : 0.36);
        badge.material = resting ? sleepBadge : heart ? loveBadge : eggBadge;
        badge.position.set(x, path.lift + sizeY + 0.25 + (heart ? since * 0.38 : 0.035 * sin(3 * t + i)), z);
      }
      const cared = bird.lastCare === day;
      h.label = bird.eggs ? '收蛋' : cared ? '抚摸' : '喂食';
      h.box[0] = x + (inside ? 0 : north.x);
      h.box[1] = z + (inside ? 0 : north.z);
      h.box[2] = Math.max(0.55, height);
      h.box[4] = path.lift + height + (badge.visible ? 0.47 : 0);
      h.box[5] = path.lift;
      // Score the upper perch from the front of its platform as well.
      h.priority = path.sleep ? (path.lift > 1 ? -0.48 : 0) : bird.eggs ? -0.4 : cared ? 0.63 : 0;
    });
  }
  // Each place is shared by the fixtures, the animal's route and the picking volume.
  // List the first two places first so expansion never relocates an existing resident.
  const barns = [
    {
      id: 'coop',
      name: '鸡舍',
      floor: 0xffdfac,
      wall: 0xffedb5,
      places: [
        [0.22, -2.22, 1.32, 1.57],
        [1.63, -1.32, 0.64, -1.57],
        [3.04, -2.22, 1.32, 1.57],
        [4.45, -1.32, 0.64, -1.57],
      ],
      visit: [-3.56, 0.68, 0.038, -1.57],
      desk: [5.38, 5.39],
    },
    {
      id: 'cowshed',
      name: '牛舍',
      floor: 0xcdb6a0,
      wall: 0xccdfde,
      places: [
        [-4.31, -1.24, 0.086, 1.13],
        [4.31, -1.24, 0.086, -1.13],
        [-4.31, 2.02, 0.086, 1.27],
        [4.31, 2.02, 0.086, -1.27],
      ],
      visit: [0, -1.96, 0.03, Math.PI],
      desk: [-2.69, -3.43],
    },
    {
      id: 'pigsty',
      name: '猪舍',
      floor: 0xeac29b,
      wall: 0xffd3b0,
      places: [
        [-4.84, -1.96, 0.116, 0.54],
        [-3.36, -2.14, 0.116, -0.57],
        [-4.41, -0.46, 0.116, 0.92],
        [-2.84, -0.68, 0.116, -0.74],
      ],
      visit: [4.06, 0.63, 0.046, 0.91],
      desk: [-5.39, 5.38],
    },
  ].map((barn, pen) => ({
    ...barn,
    pen,
    extraDepth: 2.5,
    places: barn.places.map(([x, z, lift, heading]) => ({ x, z, lift, heading })),
    get expanded() {
      return estate.pens[pen].level === 2;
    },
    manage: () => market.estate(pen),
  }));
  const pasture = {
    barns,
    shipping: [boxes[1][0] - north.x, boxes[1][1] - north.z],
    sleepBadge,
    get minutes() {
      return minutes;
    },
    north,
    player: p,
    hens,
    updateHens,
    loveBadge,
    state: () => ({ yard, day, estate }),
    owned: (i) => PeachEstate.owned(estate, i),
    care(i, target) {
      if (!PeachEstate.owned(estate, i)) return;
      const a = yard.herd[i];
      hero.userData.perform(a.last === day ? 'pet' : 'feed', target);
      remark('care');
      const result = PeachPasture.care(yard, i, day, bag);
      say(result + (save() ? '' : ' · 未存档'));
    },
  };
  function farmFrame(t, running) {
    near = null;
    if (paddocks) {
      paddocks.animate(t);
      // Reuse the four lights at dusk. Move each one while it is dark so that
      // the farm never needs to switch lighting shaders while walking.
      if (mood > 0) {
        for (let i = 0; i < pools.length; i++) {
          const lamp = pools[i],
            source = paddocks.lanterns[i];
          const fade = T.MathUtils.smoothstep(-followZ, 4 + i, 9 + i);
          const up = fade > 0.5;
          if (up) lamp.position.copy(source.position).add(north);
          else lamp.position.copy(lamp.userData.south);
          lamp.distance = up ? source.distance : 3.7;
          lamp.intensity = (up ? source.intensity : mix(0, 1.25, 4.6)) * Math.abs(2 * fade - 1);
        }
      }
    }
    let best = Infinity;
    for (let q of plots) {
      if (!q.open) continue;
      let v = q.m.position,
        d = Math.hypot(v.x - p.x, v.z - p.z);
      const facing = dir === 0 ? v.z - p.z : dir === 1 ? v.x - p.x : dir === 2 ? p.z - v.z : p.x - v.x;
      const score = d - 0.32 * facing + (q.state === 2 ? 0.24 : 0) + (d < 0.25 ? 0.6 : 0);
      if (d <= reach && score < best) {
        near = q;
        best = score;
      }
    }
    let distanceToStation = Infinity;
    for (const obj of yardObjects)
      if (within(obj)) {
        const distance = Math.hypot(p.x - obj.box[0], p.z - obj.box[1]);
        if (distance < distanceToStation && (!near?.m || distance < best + 0.15)) {
          near = obj;
          distanceToStation = distance;
        }
      }
    if (within(fishingSpot)) near = fishingSpot;
    const action = near
      ? titleFor(near)
      : p.z < -10
        ? '花铃牧场'
        : !paddocks && p.z < -5.6
          ? '准备畜棚…'
          : '互动';
    let cx = followX * (camera.aspect < 1 ? 0.94 : Math.min(0.67, 1.06 / camera.aspect)),
      cz = followZ * 0.72;
    // Frame the wider vegetable garden and keep the outer rows in reach on phones.
    const gardenView = T.MathUtils.smoothstep(followZ, 0, 6);
    cx += (followX * (camera.aspect < 1 ? 0.97 : 0.83) - cx) * gardenView;
    cz += followZ * 0.17 * gardenView;
    cx += (followX * 0.92 - cx) * T.MathUtils.smoothstep(-followX, 5, 11);
    const n = T.MathUtils.smoothstep(-followZ, 2, 16);
    cx +=
      n *
      (north.x +
        (followX - north.x) * (camera.aspect < 1 ? 0.97 : Math.max(0.63, 1 - 0.187 * camera.aspect)) -
        cx);
    cz += n * (north.z + (followZ - north.z) * 0.68 - 2.56 - cz);
    // Keep the same sun direction while following the expanded farm.
    dayLight.target.position.z = Math.min(0, cz);
    dayLight.position.z = dayLight.target.position.z + 6;
    // Ease toward the bank on narrow displays, keeping the bite cue inside the viewport.
    if (camera.aspect < 0.55)
      cx +=
        Math.min(0.63, (0.55 - camera.aspect) * 4) *
        Math.max(0, 1 - Math.abs(followZ - jettyZ) / 3) *
        Math.min(1, Math.max(0, followX - 3));
    camera.position.set(cx + 0.91, 16.2, cz + 21.35);
    camera.lookAt(cx, 1.19, cz);
    const moteScale = [1, 0.54, 1.6, 0.86][light.season];
    pollen.forEach(([a, b, c, s], i) => {
      pivot.position.set(
        a + sin(t * 0.6 + b) * 1.34,
        10 - ((t * 0.56 + b) % 10),
        c + sin(t * 0.7 + a) * 0.69,
      );
      const size = s * moteScale;
      pivot.scale.set(size, size * (light.season === 3 ? 1 : 0.63), size);
      pivot.rotation.set(t * 1.7 + b, t + c, t * 1.4 + a);
      pivot.updateMatrix();
      petals.setMatrixAt(i, pivot.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
    waterMat.uniforms.t.value = t;
    fireflies.forEach((fire, i) => {
      fire.visible = mood > 0.01 && light.season !== 3;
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
    const riverInFrame =
      cz > -18 && cx + camera.aspect * 29 * Math.tan((camera.fov * Math.PI) / 360) + 0.95 > 3.65;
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
    fov: (a) => Math.min(37, Math.max(26, 46 / a)),
    spot: fishingSpot,
    objects: [fishingSpot, ...yardObjects],
    lighting: (light) => paddocks?.lighting(light),
    doors: [
      {
        x: 2.38,
        z: 12.42,
        width: 0.78,
        edge: 12.92,
        sign: 1,
        box: [2.38, 12.57, 1.58, 1.39, 0.46],
        label: '去鱼塘',
        to: 'pond',
        returnAt: [2.38, 11.46, 2],
        arrival: [-6.97, -4.09, 0],
        preload: 3.29,
      },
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
        x: -13.36,
        z: 0,
        axis: 'x',
        width: 0.71,
        edge: -13.31,
        sign: -1,
        box: [-13.25, 0, 0.82, 1.9, 1.06],
        label: '青灯山',
        to: 'quarry',
        returnAt: [-11.94, 0, 1],
        arrival: [7.46, 2, 3],
        preload: 5.41,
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
        arrival: [-35.48, 0, 1],
        preload: 6.1,
      },
    ],
    floor: (x, z) =>
      z < -8.5
        ? 0.013
        : Math.abs(x - jettyX) < 0.84 && Math.abs(z - jettyZ) < 0.71
          ? 0.208
          : x > 3.9 && x < 8.87 && Math.abs(z) < 0.7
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
  partners.attach(active, p);

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  // Each side trip has an independent in-flight request and short return cache.
  const cacheSeconds = 20;
  const interior = (suffix) => import('./cottage.js?v=13' + suffix);
  const shop = async (suffix) => {
    const [shell, decor] = await Promise.all([interior(suffix), import('./shops.js?v=11' + suffix)]);
    return { createInterior: (opts) => shell.createInterior(opts, decor.furnishShop) };
  };
  const valley = (suffix) => import('./valley.js?v=10' + suffix);
  async function barnInterior(suffix) {
    const [shell, decor] = await Promise.all([interior(suffix), import('./barns.js?v=3' + suffix)]);
    return { createInterior: (opts) => shell.createInterior(opts, decor.furnishBarn) };
  }
  const scenes = {
    ...Object.fromEntries(
      barns.map((barn) => [barn.id, { load: barnInterior, barn, parent: 'farm', track: 'cottage' }]),
    ),
    pond: { load: valley, parent: 'farm', track: 'farm' },
    cottage: { load: interior, parent: 'farm' },
    quarry: { load: (suffix) => import('./quarry.js?v=2' + suffix), parent: 'farm', track: 'farm' },
    mine: { load: (suffix) => import('./mine.js?v=4' + suffix), parent: 'quarry', track: 'cottage' },
    town: { load: (suffix) => import('./town.js?v=9' + suffix), parent: 'farm' },
    seedshop: { load: shop, parent: 'town' },
    bakery: { load: shop, parent: 'town' },
    florist: { load: shop, parent: 'town' },
    smithy: { load: shop, parent: 'town' },
    hall: { load: shop, parent: 'town' },
    woodshop: { load: shop, parent: 'town' },
    teahouse: { load: shop, parent: 'town' },
  };
  const roomIds = Object.keys(scenes);
  const trackFor = (id) => scenes[id]?.track ?? (scenes[id]?.parent === 'town' ? 'cottage' : id);
  async function prepareScene(id, slot) {
    const parent = slot.parent === 'farm' ? farm : scenes[slot.parent].cached;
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
    // Keep the builders' cooperative checkpoints, but share a short frame
    // slice across cheap steps. Limit the number of steps even on fast devices.
    let started = performance.now(),
      chunks = 0;
    async function buildPause() {
      if (++chunks < 6 && performance.now() - started < 1.6) return;
      await nextFrame();
      started = performance.now();
      chunks = 0;
    }
    const build = id === 'town' ? module.createTown : module.createInterior;
    const built = await build({
      id,
      entrance: { from: slot.parent, returnAt: entrance?.returnAt },
      mining,
      pasture,
      fishTypes: PeachFishing.species,
      barn: slot.barn,
      player: p,
      speak,
      pause: buildPause,
      T,
      camera,
      paint,
      tex,
      aura,
      art,
      say,
      manageHome: () => market.estate(PeachEstate.kinds.length),
      report: () => market.computer(),
      foliage: [shrub, lupine, daisy, moss],
      outside: {
        seasonal,
        blossom,
        canopy,
        boards,
        tiles,
        wall,
        glass,
        props,
        footprint,
        grassCanvas,
        sky,
        dayLight,
        fog: scene.fog,
      },
    });
    try {
      built.parentId = slot.parent;
      if (built.fishingDock) {
        built.spot = makeSpot(id, ...built.fishingDock);
        built.objects = [...built.objects, built.spot];
      }
      await warmRoom(built);
      if (slot.barn) paddocks.bindBarn(built, slot.barn.pen);
      built.decorate?.(estate.house);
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
      // Compile for the target light setup, including nested animal meshes and the
      // player. Leave all objects parented and restore visibility even on failure.
      const meshes = [];
      scene.traverseVisible((o) => {
        if (o.material) meshes.push(o);
      });
      const seen = new Set();
      const jobs = [];
      const compile = (obj) => {
        if (!obj.material || seen.has(obj.material)) return;
        seen.add(obj.material);
        jobs.push(renderer.compileAsync(obj, preview, scene));
      };
      try {
        const saved = renderer.getRenderTarget();
        try {
          renderer.setRenderTarget(previewTarget);
          hero.traverseVisible(compile);
          partners.group.traverseVisible(compile);
        } finally {
          renderer.setRenderTarget(saved);
        }
        for (const o of meshes) o.visible = false;
        for (let i = 0; i < meshes.length; i += 18) {
          const group = meshes.slice(i, i + 18);
          try {
            renderer.setRenderTarget(previewTarget);
            for (const o of group) {
              o.visible = true;
              compile(o);
            }
          } finally {
            renderer.setRenderTarget(saved);
          }
          await Promise.all(jobs);
          jobs.length = 0;
          await nextFrame();
          const start = performance.now();
          drawPreview(scene, preview, i === 0);
          for (const o of group) o.visible = false;
          if (performance.now() - start >= 1.5) await nextFrame();
        }
      } finally {
        for (const o of meshes) o.visible = true;
      }
    } finally {
      scene.remove(fill);
    }
  }
  // An isolated preview cannot clear the frame used by rememberView. Only
  // allocate the room's shadow map once, not once per batch of geometry.
  function drawPreview(scene, preview, shadows) {
    const saved = renderer.getRenderTarget(),
      pending = renderer.shadowMap.needsUpdate;
    try {
      renderer.setRenderTarget(previewTarget);
      renderer.shadowMap.needsUpdate = shadows;
      renderer.render(scene, preview);
    } finally {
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
  // Stream once while the player is still on the southern path. Never open a
  // door, reset the camera, swap the music or evict this part of the farm.
  const northSlot = { load: valley, parent: 'farm', retryAt: 0 };
  function growFarm() {
    if (paddocks || northSlot.preparing || elapsed < northSlot.retryAt) return;
    northSlot.preparing = prepareScene('ranch', northSlot)
      .then((room) => {
        room.join(north, scene);
        paddocks = room;
        farm.objects.push(...room.objects);
        farm.doors.push(...room.doors);
        room.lighting(light);
        room.animate(elapsed);
        renderer.shadowMap.needsUpdate = true;
      })
      .catch((error) => {
        console.warn(error);
        northSlot.retry = (northSlot.retry || 0) + 1;
        northSlot.retryAt = elapsed + 3;
        if (active === farm && p.z < -5) say('畜棚加载中，正在重试');
      })
      .finally(() => {
        northSlot.preparing = null;
      });
  }
  function locked(door) {
    return door.barn && !estate.pens[door.barn.pen].level;
  }
  function updateProximity(t, vx, vz) {
    if (!paddocks && active === farm && p.z < -1) growFarm();
    // Keep the street alive while inside a building, even during a long visit.

    for (const id of roomIds) {
      const slot = scenes[id];
      if (slot.cached === active || active.parentId === id) {
        slot.expires = t + cacheSeconds;
        continue;
      }
      const parent = slot.parent === 'farm' ? farm : scenes[slot.parent].cached;
      const door = active === parent ? parent.doors.find((d) => d.to === id) : null;
      const distance = door ? Math.hypot(p.x - door.x, p.z - door.z) : Infinity;
      // Look half a second ahead along the actual path, especially for sprinting.
      const ahead =
        door &&
        (door.axis === 'x' ? vx : vz) * door.sign > 0.1 &&
        Math.hypot(p.x + vx * 0.55 - door.x, p.z + vz * 0.55 - door.z) < door.preload;
      if (door && !locked(door) && (ahead || distance <= door.preload + 0.65)) {
        slot.expires = t + cacheSeconds;
        if (!slot.near && (ahead || distance < door.preload)) {
          slot.near = true;
          destination(id).catch(() => {});
        }
      } else slot.near = false;
      if (slot.cached && t > slot.expires) {
        slot.cached.dispose();
        slot.cached = null;
        const track = trackFor(id);
        if (
          track !== 'farm' &&
          !roomIds.some((k) => trackFor(k) === track && (scenes[k].cached || scenes[k].preparing))
        )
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
  async function travel(door) {
    if (market.isOpen() || crossing || hero.userData.busy() || fishing.active) return;
    if (locked(door)) return say(door.barn.name + '未开放');
    crossing = true;
    hush();
    // Clear the old picking target but keep the held movement keys and touch drag.
    tapped = mouse = null;
    hoverTag.hidden = true;
    $('msg').style.opacity = '0';
    let timeout;
    const cancelled = new Promise((resolve) => {
      pendingDoor = { door, cancel: () => resolve(null) };
    });
    try {
      timeout = setTimeout(() => say('准备中…'), 550);
      const nextScene = await Promise.race([destination(door.to), cancelled]);
      clearTimeout(timeout);
      pendingDoor = null;
      $('msg').style.opacity = '0';
      if (!nextScene) {
        blockedDoor = door;
        return;
      }
      blockedDoor = null;
      rememberView(door);
      // Changing levels also changes the cart's next destination. Snapshot this trip first.
      const [x, z, facing] = door.arrival;
      const previous = active;
      selectBudget(door.to);
      active = nextScene;
      // Capture the outgoing view first, even when both levels share one cavern.
      active.setFloor?.(door.level ?? 1);
      $('place').textContent = active.floorName || '桃溪牧语';
      window.peachMusic?.select(trackFor(door.to));
      active.world.add(hero);
      const shore = active.spot ? active : farm;
      fishing.attach(shore.world, shore.spot.point);
      p.set(x, active.floor(x, z), z);
      partners.attach(active, p);
      if (door.to === 'town') remark('town');
      followX = x;
      followZ = z;
      dir = facing;
      // Set facing without advancing the walk cycle by a synthetic half second.
      hero.userData.pose(elapsed, 0, dir, true);
      near = null;
      ring.visible = false;
      resize();
      refreshTime();
      previous.leave?.();
      active.enter?.();
      // Block repeat actions only until the first new view. Movement resumes immediately.
      await nextFrame();
    } catch (error) {
      console.error(error);
      blockedDoor = door;
      finishBlend();
      say('加载失败，请重试');
    } finally {
      clearTimeout(timeout);
      pendingDoor = null;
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
    if (pendingDoor) {
      const door = pendingDoor.door;
      if ((door.axis === 'x' ? x : z) * door.sign < 0) pendingDoor.cancel();
    }
    let len = market.isOpen() || pendingDoor || hero.userData.busy() ? 0 : Math.hypot(x, z),
      running = !!len;
    if (len && fishing.active) {
      if (fishing.phase === 'reel') {
        len = 0;
        running = false;
      } else fishing.cancel();
    }
    const speed = len ? (keys.has('ShiftLeft') ? 5.4 : 3.55) / len : 0;
    if (len) {
      dir = Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : z > 0 ? 0 : 2;
      if (active.walk(p.x + x * speed * dt, p.z)) p.x += x * speed * dt;
      if (active.walk(p.x, p.z + z * speed * dt)) p.z += z * speed * dt;
    }
    p.y = active.floor(p.x, p.z);
    hero.userData.pose(t, dt, dir, running);
    partners.update(active, p, t, dt);
    if (active.spot) fishing.animate(t, dt);
    followX += (p.x - followX) * (1 - Math.exp(-dt * 6));
    followZ += (p.z - followZ) * (1 - Math.exp(-dt * 6));
    if (!crossing) updateProximity(t, x * speed, z * speed);
    advanceBlend(dt);
    const action = active.frame(t, running, followX, followZ);
    const door = atDoor();
    if (active !== farm || p.z < -10) {
      near = null;
      let best = Infinity;
      for (const obj of active.objects)
        if (within(obj)) {
          const distance = Math.hypot(obj.box[0] - p.x, obj.box[1] - p.z) + (obj.priority ?? 0);
          if (distance < best) {
            near = obj;
            best = distance;
          }
        }
    }
    camera.updateMatrixWorld();
    chatter();
    positionBubble();
    hover();
    const inGarden = active === farm && p.z > 1 && p.x < 1.65 && !fishing.active;
    if (seedBag.hidden === inGarden) seedBag.hidden = !inGarden;
    if (inGarden) {
      const amount = haveSeed() ? bag[seed + 'Seed'] : 0;
      const text = amount ? crops[seed].name + ' × ' + amount + ' ▾' : '种子袋 ▾';
      if (seedBag.textContent !== text) seedBag.textContent = text;
    }
    const label = door?.label ?? near?.label ?? action;
    const actionable = !!(door || near || fishing.active);
    if ($('act').hidden === actionable) $('act').hidden = !actionable;
    if ($('verb').textContent !== label) $('verb').textContent = label;
    const passingNow = door && !door.manual && !locked(door) && running && passing(door, x, z);
    if (!passingNow || blockedDoor !== door) blockedDoor = null;
    if (passingNow && !blockedDoor) travel(door);
    // Stagger the two expensive offscreen passes during movement.
    const refresh = running || hero.userData.busy() ? 0.031 + budget.level * 0.008 : 0.15;
    if (t - shadowAt >= refresh && (t !== mirrorAt || t - shadowAt > refresh + 0.018)) {
      renderer.shadowMap.needsUpdate = true;
      shadowAt = t;
    }
    renderer.setRenderTarget(target);
    renderer.render(active.world, camera);
    if (!postReady) {
      renderer.setRenderTarget(previewTarget);
      renderer.render(post, ortho);
      postReady = true;
    }
    renderer.setRenderTarget(null);
    renderer.render(post, ortho);
    requestAnimationFrame(step);
  }
  $('start').remove();
  requestAnimationFrame(step);
  growFarm();
}
begin().catch((e) => {
  console.error(e);
  document.getElementById('start').textContent = '画面未能载入，请刷新页面重试';
});
