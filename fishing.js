// The game calendar grants three keepers. A missed bite never consumes a keeper or coins.
const PeachFishing = (() => {
  const species = {
    dace: { min: 8, max: 17, colour: 0x88dae3 },
    carp: { min: 18, max: 39, colour: 0xffbb52 },
    trout: { min: 29, max: 58, colour: 0xff917f },
  };
  const ids = Object.keys(species),
    fee = 6,
    allowance = 3;
  function restore(raw, day) {
    const n = raw?.used;
    const used = raw?.day === day && Number.isInteger(n) ? Math.max(0, Math.min(allowance, n)) : 0;
    const book = {};
    for (const id of ids) {
      const entry = raw?.book?.[id];
      if (!Number.isSafeInteger(entry?.first) || entry.first < 1 || entry.first > day) continue;
      const { min, max } = species[id];
      book[id] = {
        first: entry.first,
        best: Number.isInteger(entry.best) && entry.best >= min && entry.best <= max ? entry.best : min,
        total: Number.isSafeInteger(entry.total) && entry.total > 0 ? entry.total : 1,
      };
    }
    return { day, used, book };
  }
  function land(wallet, mode, rng = Math.random) {
    const { bag, coins, fish, day } = wallet;
    if (fish.day !== day || !['free', 'paid', 'release'].includes(mode)) return null;
    if (mode === 'free' && fish.used >= allowance) return null;
    if (mode === 'paid' && (fish.used < allowance || coins < fee)) return null;
    const roll = rng();
    const id = roll < 0.6 ? 'dace' : roll < 0.9 ? 'carp' : 'trout';
    const { min, max } = species[id];
    const length = min + Math.floor(rng() * (max - min + 1));
    const old = fish.book[id],
      kept = mode !== 'release';
    if (kept && !Number.isSafeInteger(bag[id] + 1)) return null;
    const entry = {
      first: old?.first ?? day,
      best: Math.max(old?.best ?? 0, length),
      total: (old?.total ?? 0) + 1,
    };
    return {
      id,
      length,
      discovered: !old,
      record: !!old && length > old.best,
      bag: kept ? { ...bag, [id]: bag[id] + 1 } : bag,
      coins: coins - (mode === 'paid' ? fee : 0),
      fish: { day, used: fish.used + (mode === 'free' ? 1 : 0), book: { ...fish.book, [id]: entry } },
    };
  }

  // Build once. Geometry buffers and temporary vectors are reused throughout each cast.
  function create({ T, scene, hero, paint, tex, waterPoint, notice, landFish }) {
    const pool = new T.Vector3(...waterPoint);
    const rig = new T.Group();
    scene.add(rig);
    const round = new T.SphereGeometry(1, 12, 8);
    function piece(parent, geo, colour, x, y, z, sx = 1, sy = 1, sz = 1) {
      const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: colour }));
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      parent.add(m);
      return m;
    }
    const float = new T.Group();
    rig.add(float);
    piece(float, round, 0xfff9e7, 0, 0, 0, 0.079, 0.079, 0.079);
    piece(float, round, 0xe13526, 0, 0.051, 0, 0.078, 0.066, 0.078);
    piece(float, new T.CylinderGeometry(0.014, 0.018, 0.135, 6), 0xffdda5, 0, 0.158, 0);
    const catchMesh = new T.Group();
    rig.add(catchMesh);
    const flank = piece(catchMesh, round, 0xffffff, 0, 0, 0, 0.21, 0.107, 0.083);
    const tail = piece(catchMesh, new T.ConeGeometry(0.115, 0.16, 5), 0xffb857, -0.226, 0, 0);
    tail.rotation.z = -Math.PI / 2;
    piece(catchMesh, round, 0x382533, 0.126, 0.016, 0.066, 0.022, 0.022, 0.022);
    const ripple = new T.Mesh(
      new T.RingGeometry(0.92, 1, 36),
      new T.MeshBasicMaterial({ color: 0xbafff5, transparent: true, opacity: 0.5, depthWrite: false }),
    );
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.copy(pool);
    scene.add(ripple);
    // A fish silhouette drifts under the float, speeding away after a missed bite.
    const shadow = new T.Mesh(
      new T.PlaneGeometry(0.66, 0.31),
      new T.MeshBasicMaterial({
        map: tex(
          paint(40, 18, (c, B, O, P) => {
            O(24, 9, 13, 5, '#102b30');
            P([13, 9, 3, 3, 4, 15], '#102b30');
            P([24, 5, 16, 0, 19, 6], '#102b30');
          }),
        ),
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
    );
    shadow.rotation.order = 'YXZ';
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
    const strike = new T.Sprite(
      new T.SpriteMaterial({
        map: tex(
          paint(32, 40, (c, B, O, P) => {
            P([7, 24, 23, 24, 16, 38], '#784025');
            O(16, 15, 15, 15, '#784025');
            O(16, 15, 13, 13, '#ffefad');
            B(13, 5, 6, 12, '#be3222');
            B(13, 20, 6, 5, '#be3222');
          }),
        ),
        depthWrite: false,
      }),
    );
    strike.scale.set(0.54, 0.68, 1);
    strike.position.copy(pool);
    strike.position.y = 0.94;
    rig.add(strike);
    const threadPos = new T.BufferAttribute(new Float32Array(9 * 3), 3);
    threadPos.setUsage(T.DynamicDrawUsage);
    const thread = new T.Line(
      new T.BufferGeometry().setAttribute('position', threadPos),
      new T.LineBasicMaterial({ color: 0xfff1ce, transparent: true, opacity: 0.82, depthWrite: false }),
    );
    thread.frustumCulled = false;
    rig.add(thread);
    const tip = new T.Vector3(),
      end = new T.Vector3(),
      start = new T.Vector3();
    let cast = null,
      approach = 0;
    rig.visible = false;
    function begin(mode) {
      if (cast || !['free', 'paid', 'release'].includes(mode)) return;
      cast = { mode, age: 0, bite: 1.65 + Math.random() * 2.45, phase: 'wait', reel: 0 };
      rig.visible = true;
      strike.visible = catchMesh.visible = false;
      float.visible = true;
      hero.userData.fishing = {
        angle: Math.atan2(pool.x - hero.position.x, pool.z - hero.position.z),
        pitch: 0.2,
      };
      notice(mode === 'release' ? '练竿 · 钓到后放生' : '等浮标下沉再提竿');
    }
    function stop(message) {
      if (!cast) return;
      hero.userData.fishing = null;
      hero.userData.rod.visible = rig.visible = false;
      cast = null;
      if (message) notice(message);
    }
    function cancel() {
      if (cast?.phase === 'reel') return;
      stop('已收竿');
    }
    function pull() {
      if (!cast || cast.phase === 'reel' || cast.age < 0.32) return;
      if (cast.phase !== 'bite') return stop('太早啦 · 再试一次');
      const fish = landFish(cast.mode);
      if (!fish) return stop('无法收鱼');
      if (fish.failed) return stop('未能存档，已放生 · 未扣款');
      cast.phase = 'reel';
      strike.visible = float.visible = false;
      catchMesh.visible = true;
      flank.material.color.setHex(species[fish.id].colour);
      catchMesh.scale.setScalar(0.76 + fish.length / 85);
    }
    function animate(t, dt) {
      const bite = cast?.phase === 'bite';
      const target = !cast || cast.phase === 'reel' ? 0 : Math.max(0, 1 - (cast.bite - cast.age) / 1.28);
      approach += (Math.min(target, 1) - approach) * (1 - Math.exp(-dt * 8));
      const radius = 1 - approach;
      shadow.position.set(
        pool.x + 0.56 * Math.cos(t * 1.43) * radius,
        0.028,
        pool.z + 0.76 * Math.sin(t * 1.43) * radius,
      );
      shadow.rotation.y =
        Math.atan2(-0.76 * Math.cos(t * 1.43), -0.56 * Math.sin(t * 1.43)) + 0.09 * Math.sin(t * 9);
      shadow.material.opacity = cast?.phase === 'reel' ? 0 : 0.26 + approach * 0.24;
      const wave = (t * (bite ? 2.7 : 0.76)) % 1;
      ripple.scale.setScalar(0.095 + wave * (bite ? 0.55 : 0.4));
      ripple.material.opacity = (1 - wave) * (bite ? 0.94 : 0.48);
      if (!cast) return;
      cast.age += dt;
      if (cast.phase === 'wait' && cast.age >= cast.bite) {
        cast.phase = 'bite';
        strike.visible = true;
        notice('咬钩了！快提竿');
      }
      if (cast.phase === 'bite' && cast.age > cast.bite + 1.65) return stop('鱼游走了');
      if (cast.phase === 'reel') {
        cast.reel += dt / 0.63;
        if (cast.reel >= 1) return stop();
      }
      const flight = Math.min(1, Math.max(0, (cast.age - 0.18) / 0.46));
      const lift = Math.sin(cast.reel * Math.PI);
      const pitch = 1.26 - (1 - flight) * 1.37 + 0.06 * Math.sin(t * 4) - lift * 0.92;
      hero.userData.rod.rotation.x = pitch;
      hero.userData.fishing.pitch = pitch;
      hero.userData.rodTip.getWorldPosition(tip);
      start.copy(hero.position);
      start.y += 1.13;
      end.lerpVectors(start, pool, flight);
      end.y += flight * (1 - flight) * 2.95 + 0.055 + Math.sin(t * 5) * 0.035;
      if (cast.phase === 'bite') end.y -= 0.135 + 0.045 * Math.cos(t * 17);
      float.position.copy(end);
      if (cast.phase === 'reel') {
        end.lerp(start, cast.reel);
        end.y += lift * 1.26;
        catchMesh.position.copy(end);
        catchMesh.rotation.z = 2.45 + Math.sin(cast.reel * 18) * 0.46;
        catchMesh.rotation.y = 0.22 * Math.sin(cast.reel * 21);
      }
      strike.position.y = 0.92 + Math.sin(13 * t) * 0.08;
      for (let i = 0; i < 9; i++) {
        const u = i / 8,
          v = 1 - u;
        threadPos.setXYZ(
          i,
          tip.x * v + end.x * u,
          tip.y * v + end.y * u - 0.58 * u * v,
          tip.z * v + end.z * u,
        );
      }
      threadPos.needsUpdate = true;
    }
    return {
      begin,
      pull,
      cancel,
      animate,
      pool,
      get active() {
        return !!cast;
      },
      get phase() {
        return cast?.phase;
      },
    };
  }
  return { create, restore, land, ids, fee, allowance };
})();
