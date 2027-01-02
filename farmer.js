// All distances in world units. +Z is forward in the character's local space.
function createFarmer(T, scene, aura) {
  const ballGeo = new T.SphereGeometry(1, 20, 14),
    blockGeo = new T.BoxGeometry(),
    tubeGeo = new T.CylinderGeometry(1, 1, 1, 24);
  const mats = new Map();
  function group(parent, x = 0, y = 0, z = 0) {
    let o = new T.Group();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function mesh(parent, g, color, x, y, z, a, b, c) {
    if (!mats.has(color)) mats.set(color, new T.MeshStandardMaterial({ color, roughness: 0.78 }));
    let o = new T.Mesh(g, mats.get(color));
    o.scale.set(a, b, c);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  const ball = (p, ...args) => mesh(p, ballGeo, ...args),
    box = (p, ...args) => mesh(p, blockGeo, ...args),
    tube = (p, k, x, y, z, r, h) => mesh(p, tubeGeo, k, x, y, z, r, h, r);
  const skin = 0xffc08b,
    cream = 0xfff0c9,
    teal = 0x28736d,
    light = 0x43988d,
    shoe = 0x79402d,
    gold = 0xffb942,
    hair = 0x602d21,
    lock = 0x90452a,
    red = 0xc83826,
    brass = 0xf3b946,
    iron = 0x4c5862;
  const root = group(scene),
    body = group(root),
    hips = group(body, 0, 0.407),
    chest = group(hips),
    neck = group(chest, 0, 0.622, 0.014);
  ball(chest, teal, 0, 0.077, 0, 0.193, 0.154, 0.153);
  ball(chest, cream, 0, 0.227, 0, 0.172, 0.197, 0.133);
  ball(chest, light, 0, 0.138, 0.055, 0.18, 0.144, 0.117);
  box(chest, teal, 0, 0.212, 0.131, 0.23, 0.155, 0.055);
  ball(chest, red, 0, 0.351, 0.006, 0.173, 0.038, 0.143);
  ball(chest, 0x8c4829, 0.202, 0.085, -0.04, 0.07, 0.098, 0.119);
  ball(chest, 0xc47734, 0.217, 0.12, -0.04, 0.069, 0.063, 0.12);
  ball(chest, brass, 0.283, 0.11, -0.04, 0.016, 0.015, 0.022);
  // Rounded face, individual locks and a braided ponytail.
  const classic = group(neck);
  ball(classic, hair, 0, 0.036, -0.048, 0.334, 0.332, 0.306);
  ball(neck, skin, 0, -0.015, 0.063, 0.301, 0.274, 0.255);
  const eyes = [],
    legs = [],
    arms = [],
    braid = group(classic, -0.214, -0.096, -0.178);
  for (let j = 0; j < 5; j++)
    ball(braid, j % 2 ? lock : hair, 0.026 * (j % 2), -j * 0.077, -j * 0.036, 0.09 - j * 0.006, 0.085, 0.082);
  ball(braid, red, 0.015, -0.331, -0.152, 0.074, 0.031, 0.069);
  for (let d of [-1, 1]) {
    const x = d * 0.115;
    ball(neck, skin, d * 0.29, -0.042, 0.028, 0.05, 0.067, 0.044);
    ball(neck, 0xff8672, d * 0.191, -0.089, 0.249, 0.046, 0.017, 0.013).rotation.y = d * 0.61;
    let eye = group(neck, x, -0.033, 0.294);
    eye.rotation.y = d * 0.31;
    eyes.push(eye);
    ball(eye, 0x281922, 0, 0, 0, 0.033, 0.064, 0.018);
    ball(eye, 0xfff7e8, -0.007, 0.026, 0.016, 0.013, 0.017, 0.008);
    ball(classic, lock, d * 0.266, 0.047, 0.162, 0.062, 0.171, 0.067).rotation.z = d * 0.18;
    ball(classic, hair, d * 0.213, 0.156, 0.2, 0.108, 0.148, 0.085).rotation.z = d * 0.61;
    box(chest, teal, d * 0.108, 0.288, 0.12, 0.054, 0.166, 0.04).rotation.z = -d * 0.1;
    ball(chest, brass, d * 0.105, 0.247, 0.168, 0.019, 0.019, 0.015);
    let thigh = group(hips, d * 0.094, 0, 0),
      knee = group(thigh, 0, -0.17),
      ankle = group(knee, 0, -0.147);
    ball(thigh, teal, 0, -0.062, 0, 0.095, 0.144, 0.094);
    ball(knee, teal, 0, -0.034, 0, 0.082, 0.106, 0.084);
    tube(knee, 0x79b4a1, 0, -0.076, 0, 0.09, 0.057);
    tube(ankle, shoe, 0, 0.008, 0, 0.076, 0.105);
    ball(ankle, 0x995132, 0, -0.027, 0.038, 0.086, 0.064, 0.129);
    ball(ankle, 0x452632, 0, -0.067, 0.035, 0.089, 0.027, 0.131);
    legs.push({ thigh, knee, ankle, d });
    let arm = group(chest, d * 0.174, 0.29, 0),
      elbow = group(arm, 0, -0.167, 0),
      hand = group(elbow, 0, -0.135, 0);
    ball(arm, cream, 0, -0.06, 0, 0.097, 0.117, 0.1);
    tube(arm, 0xeacba0, 0, -0.138, 0, 0.076, 0.05);
    ball(elbow, skin, 0, -0.048, 0, 0.059, 0.105, 0.058);
    ball(hand, skin, 0, 0, 0, 0.066, 0.073, 0.064);
    arms.push({ arm, elbow, hand, d });
  }
  for (let i = -1; i <= 1; i++)
    ball(classic, lock, i * 0.087, 0.178, 0.257, 0.064, 0.119, 0.045).rotation.z = -0.55;
  ball(neck, 0xa4463b, 0, -0.134, 0.295, 0.028, 0.01, 0.011);
  const hat = group(classic, 0, 0.227, -0.033);
  hat.rotation.x = -0.19;
  hat.rotation.z = -0.052;
  ball(hat, 0xc68839, 0, 0.01, 0, 0.476, 0.04, 0.435);
  ball(hat, 0xf7bf58, 0, 0.027, 0, 0.467, 0.034, 0.428);
  ball(hat, 0xf8bb50, 0, 0.095, 0, 0.31, 0.189, 0.302);
  tube(hat, red, 0, 0.084, 0, 0.315, 0.078);
  for (let i = 0; i < 4; i++) {
    const rim = new T.TorusGeometry(0.327 + 0.036 * i, 0.005, 5, 36);
    mesh(hat, rim, 0xe8a048, 0, 0.058 - 0.003 * i, 0, 1, 0.93, 1).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 6; i++)
    ball(
      hat,
      cream,
      0.261 + 0.046 * cos((i * tau) / 6),
      0.103 + 0.045 * sin((i * tau) / 6),
      0.213,
      0.032,
      0.032,
      0.032,
    );
  ball(hat, gold, 0.26, 0.105, 0.241, 0.036, 0.037, 0.022);
  // Independent hairstyle on the same rig. Rounded waves and a peach-leaf pin.
  const silver = group(neck),
    crown = group(silver, 0.03, 0.31, -0.085);
  const frost = 0xf1f5ff,
    pearl = 0xc9d6ee,
    shade = 0x96a4c4;
  ball(silver, shade, 0, 0.044, -0.058, 0.35, 0.339, 0.312);
  ball(silver, pearl, 0, 0.16, -0.066, 0.358, 0.255, 0.333);
  for (const d of [-1, 1]) {
    ball(silver, pearl, d * 0.29, 0.065, 0.09, 0.088, 0.174, 0.129).rotation.z = d * 0.24;
    ball(silver, frost, d * 0.27, 0.147, 0.159, 0.084, 0.153, 0.092).rotation.z = d * 0.47;
    ball(silver, shade, d * 0.226, -0.065, -0.22, 0.113, 0.118, 0.128);
    ball(silver, pearl, d * 0.258, 0.046, -0.199, 0.135, 0.188, 0.133).rotation.z = d * 0.27;
    ball(silver, 0x675365, d * 0.117, 0.026, 0.3, 0.054, 0.009, 0.013).rotation.z = d * 0.08;
  }
  for (const [x, y, z, angle, size, tone] of [
    [-0.174, 0.215, 0.208, -0.71, 0.158, pearl],
    [-0.068, 0.208, 0.231, -0.84, 0.19, frost],
    [0.065, 0.191, 0.249, -0.51, 0.148, pearl],
    [0.177, 0.209, 0.211, 0.53, 0.151, frost],
    [0.123, 0.318, 0.068, 0.9, 0.153, pearl],
    [-0.094, 0.326, 0.043, -1.06, 0.171, frost],
  ])
    ball(silver, tone, x, y, z, 0.106, size, 0.103).rotation.z = angle;
  ball(crown, pearl, -0.04, 0.1, -0.005, 0.062, 0.105, 0.059).rotation.z = 0.86;
  ball(crown, frost, -0.113, 0.141, 0, 0.073, 0.042, 0.041).rotation.z = -0.23;
  ball(silver, 0x318467, 0.262, 0.196, 0.238, 0.03, 0.069, 0.033).rotation.z = -0.8;
  ball(silver, 0xff8157, 0.235, 0.137, 0.252, 0.048, 0.047, 0.043);
  ball(silver, 0xffcf77, 0.219, 0.148, 0.28, 0.022, 0.023, 0.018);
  // Fit the jewellery, hair and clothes to their own joints once. Each rigid
  // group shares a draw and shadow pass, without merging any animated joints.
  const enamel = new T.MeshStandardMaterial({ roughness: 0.78 });
  for (const joint of [neck, chest, silver, classic, hat, braid]) {
    for (const geo of [ballGeo, blockGeo]) {
      const pieces = joint.children.filter((o) => o.geometry === geo);
      if (pieces.length < 3) continue;
      const batch = new T.InstancedMesh(geo, enamel, pieces.length);
      pieces.forEach((piece, i) => {
        piece.updateMatrix();
        batch.setMatrixAt(i, piece.matrix);
        batch.setColorAt(i, piece.material.color);
        joint.remove(piece);
      });
      batch.castShadow = batch.receiveShadow = true;
      joint.add(batch);
    }
  }
  root.userData.setLook = (look) => {
    silver.visible = look === 'silver';
    classic.visible = !silver.visible;
  };
  const contact = new T.Mesh(
    new T.PlaneGeometry(1.03, 0.62),
    new T.MeshBasicMaterial({
      color: 0x281825,
      map: aura,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    }),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.018;
  body.add(contact);
  const fill = new T.PointLight(0xffe1b6, 0.65, 1.83, 1.3);
  fill.position.set(-0.18, 1.53, 0.88);
  body.add(fill);
  // Pivot tools at the handle. The watering nozzle is also the stream origin.
  const can = group(body),
    hoe = group(body),
    crop = group(body);
  const tank = tube(can, 0x368590, 0, -0.094, 0, 0.157, 0.242);
  const lip = tube(can, 0x9dd5ce, 0, 0.024, 0, 0.168, 0.024);
  tube(can, 0x194958, 0, 0.036, 0, 0.13, 0.012);
  mesh(can, new T.TorusGeometry(0.135, 0.019, 7, 20), 0x80bbb1, 0, 0.042, 0, 1, 1, 1);
  const spout = tube(can, 0x4f9894, 0, -0.066, 0.252, 0.041, 0.33);
  spout.rotation.x = 1.11;
  const finishes = PeachMarket.tints.map(
    (color) => new T.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.18 }),
  );
  const nozzle = group(can, 0, 0.018, 0.403);
  tube(nozzle, 0xdcb775, 0, 0, 0, 0.075, 0.071).rotation.x = 1.11;
  tube(hoe, 0xb27742, 0, 0, 0.275, 0.029, 1.05).rotation.x = Math.PI / 2;
  const blade = box(hoe, iron, 0, -0.078, 0.755, 0.258, 0.224, 0.044);
  box(hoe, 0xc7d5d1, 0, -0.189, 0.755, 0.259, 0.027, 0.045);
  const pickaxe = group(body),
    pickArms = [];
  tube(pickaxe, 0x9e542d, 0, 0, 0.29, 0.034, 0.98).rotation.x = Math.PI / 2;
  const headMetal = box(pickaxe, iron, 0, 0, 0.747, 0.111, 0.3, 0.11);
  for (const d of [-1, 1]) {
    pickArms.push(box(pickaxe, 0x8496ab, 0, 0.194 * d, 0.698, 0.084, 0.187, 0.091, d * -0.54));
    mesh(pickaxe, new T.ConeGeometry(0.057, 0.194, 6), 0xd2e3ee, 0, 0.316 * d, 0.608, 1, 1, 1).rotation.x =
      d === 1 ? -0.82 : Math.PI + 0.82;
  }
  tube(pickaxe, brass, 0, 0, 0.586, 0.048, 0.079).rotation.x = Math.PI / 2;
  const produce = {};
  for (const id of ['turnip', 'carrot', 'tomato', 'corn', 'pumpkin', 'strawberry']) produce[id] = group(crop);
  const { turnip, carrot, tomato, corn, pumpkin } = produce;
  const berry = produce.strawberry;
  ball(berry, 0xec2c4f, 0, 0.029, 0, 0.146, 0.135, 0.146);
  mesh(berry, new T.ConeGeometry(0.135, 0.183, 10), 0xec2c4f, 0, -0.086, 0, 1, 1, 1).rotation.z = Math.PI;
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3;
    ball(berry, 0x75a236, 0.065 * Math.sin(a), 0.148, 0.065 * Math.cos(a), 0.06, 0.025, 0.054);
    ball(berry, 0xffdf71, 0.143 * Math.sin(a), 0.016, 0.143 * Math.cos(a), 0.012, 0.019, 0.012);
  }
  ball(turnip, 0xe95359, 0, -0.01, 0, 0.131, 0.135, 0.13);
  ball(turnip, cream, 0, -0.107, 0, 0.087, 0.078, 0.087);
  for (let i = -2; i <= 2; i++)
    ball(turnip, i % 2 ? 0x589833 : 0x7cba44, i * 0.06, 0.153, 0, 0.056, 0.125, 0.049).rotation.z = -i * 0.45;
  mesh(carrot, new T.ConeGeometry(0.098, 0.37, 9), 0xf87a24, 0, -0.04, 0, 1, 1, 1).rotation.z = Math.PI;
  ball(tomato, 0xf14521, 0, 0, 0, 0.16, 0.131, 0.154);
  ball(corn, 0xffcb38, 0, 0.024, 0, 0.095, 0.226, 0.095);
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    ball(
      pumpkin,
      i % 2 ? 0xff9d20 : 0xec7015,
      0.115 * Math.cos(t),
      0,
      0.115 * Math.sin(t),
      0.104,
      0.158,
      0.104,
    );
  }
  tube(pumpkin, 0x628538, 0, 0.173, 0, 0.032, 0.109);
  for (let i = -1; i <= 1; i++) {
    ball(carrot, 0x72ae35, i * 0.044, 0.186, 0, 0.034, 0.087, 0.028).rotation.z = -i * 0.48;
    ball(tomato, 0x609832, i * 0.05, 0.128, 0, 0.065, 0.026, 0.046).rotation.z = -i * 0.36;
    if (i) ball(corn, 0x72aa37, i * 0.088, -0.075, 0, 0.052, 0.136, 0.052).rotation.z = -i * 0.38;
  }
  // Rod shares the same pose root as the other tools. Its tip anchors the world-space line.
  const rod = group(body, 0.12, 0.65, 0.31);
  rod.visible = false;
  mesh(rod, new T.CylinderGeometry(0.012, 0.031, 1.55, 8), 0x916136, 0, 0.68, 0, 1, 1, 1);
  tube(rod, 0x393138, 0, -0.042, 0, 0.042, 0.31);
  for (const y of [0.12, 0.67, 1.23]) tube(rod, brass, 0, y, 0, 0.031, 0.045);
  ball(rod, 0xbd4735, 0.036, 0.065, 0, 0.052, 0.084, 0.077);
  root.userData.rod = rod;
  root.userData.rodTip = group(rod, 0, 1.46, 0);
  root.userData.fishing = null;
  const motes = Array.from({ length: 34 }, (_, i) => {
    const m = ball(root, i < 22 ? 0x87e2ff : i % 2 ? 0x7d4926 : 0xbb7240, 0, 0, 0, 0.02, 0.02, 0.02);
    m.castShadow = false;
    m.visible = false;
    return m;
  });
  motes[0].material.emissive.setHex(0x4488ab);
  const localNozzle = new T.Vector3();
  let action = null,
    yaw = 0,
    walk = 0,
    phase = 0,
    restAngle = 0;
  root.userData.sun = (m) => {
    fill.intensity = [0.61, 0.76, 0.87][m];
  };
  root.userData.busy = () => !!action;
  root.userData.perform = (type, target, apply, streams = [[0, 0]], level = 0, harvest = 'turnip') => {
    if (type === 3) for (const [id, model] of Object.entries(produce)) model.visible = id === harvest;
    if (type === 0) blade.material = level ? finishes[level] : mats.get(iron);
    if (type === 'mine') {
      headMetal.material = level ? finishes[level] : mats.get(iron);
      for (const arm of pickArms) arm.material = level ? finishes[level] : mats.get(0x8496ab);
    }
    if (type === 1) {
      tank.material = level ? finishes[level] : mats.get(0x368590);
      lip.material = level ? mats.get(brass) : mats.get(0x9dd5ce);
      spout.material = level ? finishes[level] : mats.get(0x4f9894);
    }
    const dx = target.x - root.position.x,
      dz = target.z - root.position.z;
    action = {
      type,
      time: 0,
      duration:
        level === 4 && (type === 0 || type === 1)
          ? 0.84
          : type === 'feed' || type === 'pet'
            ? 0.83
            : type === 1
              ? 1.27
              : type === 0
                ? 1.16
                : 1.06,
      dist: Math.hypot(dx, dz),
      angle: Math.atan2(dx, dz),
      apply,
      streams,
    };
  };
  function smooth(v) {
    let x = Math.max(0, Math.min(1, v));
    return x * x * (3 - 2 * x);
  }
  const windowed = (q, a, b, c, d) => smooth((q - a) / (b - a)) * (1 - smooth((q - c) / (d - c)));
  root.userData.pose = (t, dt, dir, running) => {
    const A = action;
    if (A) A.time += dt;
    const q = A ? Math.min(1, A.time / A.duration) : 0;
    if (running) restAngle = [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir];
    const fishing = root.userData.fishing;
    if (A) restAngle = A.angle;
    if (fishing) restAngle = fishing.angle;
    rod.visible = !!fishing;
    if (fishing) rod.rotation.x = fishing.pitch;
    let dest = restAngle;
    yaw += Math.atan2(sin(dest - yaw), cos(dest - yaw)) * (1 - Math.exp(-(A ? 23 : 14) * dt));
    root.rotation.y = yaw;
    walk += ((running ? 1 : 0) - walk) * (1 - Math.exp(-18 * dt));
    phase += dt * 11.7;
    let stride =
        sin(phase) * walk +
        (A
          ? sin(q * 8 * Math.PI) *
            0.44 *
            Math.min(1, Math.abs(0.86 - A.dist) * 2) *
            windowed(q, 0.01, 0.06, 0.18, 0.3)
          : 0),
      bob = Math.abs(sin(phase)) * 0.048 * walk;
    const pour = A?.type === 1,
      mining = A?.type === 'mine',
      dig = A?.type === 0 || mining,
      pull = A?.type === 3,
      feed = A?.type === 'feed',
      care = feed || A?.type === 'pet';
    const work = windowed(q, 0.045, 0.26, 0.75, 0.98),
      bend = care
        ? 0.86 * work
        : pull
          ? windowed(q, 0.09, 0.36, 0.42, 0.63)
          : dig
            ? windowed(q, 0.28, 0.42, 0.7, 0.92)
            : work * 0.49;
    const lift = pull ? windowed(q, 0.44, 0.64, 0.79, 0.97) : 0,
      swing = dig ? windowed(q, 0.11, 0.24, 0.27, 0.43) : 0;
    body.position.z = A ? (A.dist - (care ? 0.64 : 0.86)) * work : 0;
    hips.position.y = 0.41 + bob + 0.007 * sin(t * 3) - 0.163 * bend + 0.073 * lift;
    chest.rotation.x = 0.072 * walk + 0.82 * bend - 0.16 * swing - 0.2 * lift;
    chest.rotation.y = -0.14 * stride;
    chest.rotation.z = 0.043 * stride;
    neck.rotation.x = -0.33 + 0.04 * sin(t * 2.3) + 0.18 * work + 0.1 * bend - 0.12 * lift;
    neck.rotation.y = 0.104 * sin(t * 1.62) * (1 - work);
    braid.rotation.x = 0.2 * sin(t * 3.3) + 0.39 * stride - 0.51 * bend;
    crown.rotation.z = 0.16 * stride + 0.065 * sin(t * 2.1) - 0.22 * bend;
    const sleepy = silver.visible && !running && !A;
    const eyeHeight = (sleepy ? 0.62 : 1) * (1 - 0.96 * Math.pow(Math.max(0, cos(t * 1.67)), 255));
    for (const eye of eyes) eye.scale.y = eyeHeight;
    for (const { thigh, knee, ankle, d } of legs) {
      thigh.rotation.x = -d * stride * 0.73 - 0.96 * bend;
      knee.rotation.x = Math.max(0, -d * stride) * 0.91 + 1.91 * bend;
      ankle.rotation.x = -0.38 * knee.rotation.x;
    }
    for (const { arm, elbow, d } of arms) {
      arm.rotation.x = d * stride * 0.69 - 0.063 - 1.12 * work - 0.95 * swing - 1.22 * lift + 0.55 * bend;
      arm.rotation.z = d * (0.155 + 0.038 * sin(t * 3) - 0.42 * work);
      elbow.rotation.x = -0.19 - 0.27 * work - 0.29 * lift;
      if (fishing) {
        arm.rotation.x = -1.15 - (1.3 - fishing.pitch) * 0.38;
        elbow.rotation.x = -0.98;
        arm.rotation.z = d === 1 ? -0.18 : 0.68;
      } else if (care) {
        arm.rotation.x = work * (d === 1 ? -1.48 : -0.84);
        elbow.rotation.x = work * (d === 1 ? -0.41 + 0.27 * sin(q * tau * 3) : -0.79);
      }
    }
    hoe.visible = dig && !mining && q > 0.1 && q < 0.69;
    pickaxe.visible = mining && q > 0.06 && q < 0.79;
    if (mining) {
      pickaxe.position.set(0, 0.78 - 0.127 * bend, 0.22);
      pickaxe.rotation.x = 0.051 * bend - 1.63 * swing;
    }
    can.visible = pour && q > 0.09 && q < 0.9;
    crop.visible = pull && q > 0.43 && q < 0.89;
    hoe.position.set(0, 0.66 - 0.26 * bend, 0.28);
    hoe.rotation.x = 0.36 * bend - 1.28 * swing;
    can.position.set(0.03, 0.713 - 0.158 * bend, 0.419);
    can.rotation.x = 0.12 + 0.96 * windowed(q, 0.21, 0.39, 0.65, 0.79);
    crop.position.set(0, 0.206 + 0.98 * lift, 0.83 - 0.45 * lift);
    crop.scale.setScalar(1 - smooth((q - 0.79) * 10));
    if (A && A.apply && q >= (mining ? 0.425 : pull ? 0.43 : dig ? 0.72 : 0.56)) {
      A.apply();
      A.apply = null;
    }
    if (pour) {
      nozzle.getWorldPosition(localNozzle);
      root.worldToLocal(localNozzle);
    }
    for (let i = 0; i < motes.length; i++) {
      let m = motes[i];
      m.visible = false;
      // Rotate the world-space offsets for each tile into the farmer's local frame.
      const tile = pour || (dig && !mining) ? A.streams[i % A.streams.length] : null;
      const dx = tile?.[0] ?? 0,
        dz = tile?.[1] ?? 0;
      const side = dx * cos(yaw) - dz * sin(yaw),
        ahead = dx * sin(yaw) + dz * cos(yaw);
      if (i < 22 && pour) {
        const u = (q - 0.295 - i * 0.0185) / 0.218;
        if (u < 0 || u > 1) continue;
        m.visible = true;
        m.scale.set(0.021, 0.043, 0.021);
        m.position.set(
          localNozzle.x * (1 - u) + (side + sin(i * 8) * 0.15) * u,
          localNozzle.y * (1 - u * u) + 0.025 + Math.abs(dx) * u * (1 - u) * 0.42,
          localNozzle.z * (1 - u) + u * (A.dist + ahead + 0.18 * cos(i * 9)),
        );
      } else if (i >= 22 && feed) {
        // A short toss, sharing the existing soil particles and brass material.
        const u = (q - 0.25 - (i - 22) * 0.023) / 0.38;
        if (u < 0 || u > 1) continue;
        m.visible = true;
        m.material = mats.get(brass);
        m.scale.set(0.023, 0.018, 0.029);
        m.position.set(
          0.19 * (1 - u) + cos(i * 2.4) * u * 0.33,
          0.42 * (1 - u * u) + 0.17 * u * (1 - u) + 0.024,
          A.dist - 0.31 + u * (0.25 + 0.22 * sin(i * 7.2)),
        );
      } else if (i >= 22 && (dig || pull || pour)) {
        const u = (q - (pour ? 0.5 : dig ? 0.41 : 0.441) - (i - 22) * (pour ? 0.028 : 0.004)) / 0.27;
        if (u < 0 || u > 1) continue;
        m.visible = true;
        m.material = mining
          ? mats.get(i % 2 ? brass : 0xd2e3ee)
          : pour
            ? motes[0].material
            : mats.get(i % 2 ? 0x7d4926 : 0xbb7240);
        m.scale.setScalar((1 - u * 0.75) * (pour ? 0.021 : 0.041));
        m.position.set(
          side + cos(i * 3.94) * u * 0.53,
          (mining ? 0.63 * (1 - u * u) : 0) + 0.03 + u * (1 - u) * (0.79 + (i % 3) * 0.42),
          A.dist + ahead + sin(i * 3.94) * u * 0.5,
        );
      }
    }
    if (q >= 1) action = null;
  };
  return root;
}
