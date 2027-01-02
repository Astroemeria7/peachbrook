// Keep care and production on the game calendar, independent of the loaded scene.
const PeachFlock = (() => {
  const names = ['雪团', '米粒', '栗子', '芝麻'];
  const count = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  const adult = (i, bird) => !(bird.chick ?? i === 1) || bird.careDays >= 3;
  function restore(raw, day) {
    const date = (n) => (count(n) <= day ? count(n) : 0);
    const birds = names.map((_, i) => {
      const src = raw?.birds?.[i];
      const lastCare = date(src?.lastCare);
      const bird = {
        chick: src?.chick ?? i === 1,
        lastCare,
        careDays: Math.min(lastCare, count(src?.careDays)),
        eggs: 0,
      };
      if (adult(i, bird)) bird.eggs = Math.min(1, count(src?.eggs));
      return bird;
    });
    return { birds, collected: count(raw?.collected), firstEgg: date(raw?.firstEgg), grew: date(raw?.grew) };
  }
  function dawn(flock, previousDay, size = 3) {
    let laid = 0;
    flock.birds.forEach((bird, i) => {
      if (i < size && adult(i, bird) && bird.lastCare === previousDay && bird.eggs < 1) {
        bird.eggs++;
        laid++;
      }
    });
    return laid;
  }
  function visit(flock, i, day, bag) {
    const bird = flock.birds[i];
    const name = names[i];
    if (bird.lastCare === day && !bird.eggs) return name + ' · 今天照料过啦';
    if (bird.eggs && !Number.isSafeInteger(bag.egg + bird.eggs)) return '背包已满';
    if (bird.lastCare !== day) {
      bird.lastCare = day;
      bird.careDays++;
      if (bird.chick && bird.careDays === 3) {
        if (i === 1) flock.grew = day;
        return name + '长大啦！';
      }
    }
    if (bird.eggs) {
      const eggs = bird.eggs;
      bag.egg += eggs;
      flock.collected += eggs;
      bird.eggs = 0;
      if (!flock.firstEgg) {
        flock.firstEgg = day;
        return '第一枚鸡蛋 · ' + name;
      }
      return name + ' · 鸡蛋 +' + eggs;
    }
    return name + (adult(i, bird) ? ' · 已喂食' : ' · 成长 ' + bird.careDays + '/3');
  }
  return { restore, dawn, visit, names, adult };
})();

// Farm records outlive the outdoor scenes. A resting animal or unfed fish never loses progress.
const PeachPasture = (() => {
  const residents = [
    ['花卷', 'milk', 1],
    ['可可', 'milk', 1],
    ['豆沙', 'truffle', 2],
    ['团子', 'truffle', 2],
    ['杏仁', 'milk', 1],
    ['云朵', 'milk', 1],
    ['栗糕', 'truffle', 2],
    ['果冻', 'truffle', 2],
  ];
  const capacity = 6;
  const count = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  function restore(raw, day) {
    const date = (n) => (count(n) <= day ? count(n) : 0);
    const herd = residents.map(([, , days], i) => {
      const a = raw?.herd?.[i];
      return {
        last: date(a?.last),
        young: Math.min(days === 1 ? 4 : 3, count(a?.young)),
        progress: Math.min(days - 1, count(a?.progress)),
        ready: a?.ready === true,
        collected: count(a?.collected),
      };
    });
    const school = Array.isArray(raw?.school)
      ? raw.school
          .filter((f) => PeachFishing.ids.includes(f?.id))
          .slice(0, capacity)
          .map((f) => ({
            id: f.id,
            age: Math.min(2, count(f.age)),
            fed: date(f.fed),
          }))
      : [];
    return { herd, school, harvested: count(raw?.harvested) };
  }
  function dawn(yard, day, estate) {
    for (const [i, a] of yard.herd.entries()) {
      if (a.last !== day || a.ready || (estate && !PeachEstate.owned(estate, i))) continue;
      if (a.young) {
        a.young--;
        continue;
      }
      if (++a.progress >= residents[i][2]) {
        a.ready = true;
        a.progress = 0;
      }
    }
    for (const fish of yard.school) if (fish.fed === day && fish.age < 2) fish.age++;
  }
  function care(yard, i, day, bag) {
    const a = yard.herd[i],
      [name, id, days] = residents[i];
    if (a.ready) {
      if (!Number.isSafeInteger(bag[id] + 1)) return '背包已满';
      a.ready = false;
      a.collected++;
      a.last = day;
      bag[id]++;
      return name + ' · ' + (id === 'milk' ? '鲜奶' : '松露') + ' +1 · 已喂食';
    }
    if (a.last === day) return name + ' · 好开心呀';
    a.last = day;
    if (a.young) return name + ' · 已喂食 · ' + a.young + ' 天后长大';
    return (
      name + (a.progress + 1 === days ? (id === 'milk' ? ' · 明早有奶' : ' · 明早寻回松露') : ' · 已喂食 1/2')
    );
  }
  function manage(wallet, action, key) {
    const { yard, day } = wallet,
      school = yard.school.slice(),
      bag = { ...wallet.bag };
    let harvested = yard.harvested;
    if (action === 'stock') {
      if (!PeachFishing.ids.includes(key) || school.length >= capacity || !(bag[key] > 0)) return null;
      bag[key]--;
      school.push({ id: key, age: 0, fed: 0 });
    } else if (action === 'feed') {
      let changed = false;
      for (const [i, f] of school.entries()) {
        if (f.fed === day || f.age >= 2) continue;
        school[i] = { ...f, fed: day };
        changed = true;
      }
      if (!changed) return null;
    } else if (action === 'net') {
      if (!Number.isInteger(key) || !school[key]) return null;
      const [fish] = school.splice(key, 1);
      const n = fish.age === 2 ? 2 : 1;
      if (!Number.isSafeInteger(bag[fish.id] + n)) return null;
      bag[fish.id] += n;
      if (n === 2) harvested++;
    } else return null;
    return { ...wallet, bag, yard: { ...yard, school, harvested } };
  }
  return { residents, capacity, restore, dawn, care, manage };
})();

// Pen order matches the three doors. Stable slot IDs keep early saves and animal names intact.
const PeachEstate = (() => {
  const rooms = [
    { name: '主屋', cost: 0, detail: '茶桌、壁炉和卧床' },
    { name: '东花房', cost: 240, detail: '主屋向右 · 落地花窗与绿植' },
    { name: '西书房', cost: 480, detail: '主屋向左 · 木柜与阅读角' },
  ];
  const furnishings = [
    { id: 'runner', room: 0, title: '青藤长毯', cost: 24, spot: '床边的木地板' },
    { id: 'pendant', room: 0, title: '桃花吊灯', cost: 48, spot: '茶桌上方' },
    { id: 'blooms', room: 1, title: '阶梯花架', cost: 64, spot: '东花房右侧' },
    { id: 'sofa', room: 1, title: '薄荷双人椅', cost: 110, spot: '东花房窗前' },
    { id: 'shelves', room: 2, title: '胡桃木书架', cost: 86, spot: '西书房后墙' },
    { id: 'desk', room: 2, title: '黄铜灯书桌', cost: 128, spot: '西书房地毯上' },
  ];
  // IDs follow the same north-up order as the land purchase panel.
  const fields = ['西北', '正北', '东北', '西南', '正南', '东南'];
  const order = [2, 5, 1, 4, 0, 3];
  const prices = [0, 60, 140, 200, 240, 320];
  const nextLot = (lots) => order.find((id) => !lots.includes(id));
  function restoreLots(save) {
    const raw = save?.estate;
    if (Array.isArray(raw?.lots)) {
      return [
        ...new Set([order[0], ...raw.lots.filter((i) => Number.isInteger(i) && i >= 0 && i < fields.length)]),
      ];
    }
    // Old areas of 6, 12, 20, 32 or 48 cells round up to whole lots.
    const level = raw ? limit(raw.field, 4) : save ? 2 : 0;
    return order.slice(0, [1, 2, 3, 4, 6][level]);
  }
  const kinds = [
    {
      name: '鸡舍',
      adult: '母鸡',
      baby: '小鸡',
      icon: 'egg',
      open: 60,
      cost: 36,
      expand: 120,
      wait: 2,
      grow: 3,
      slots: [0, 1, 2, 3],
    },
    {
      name: '牛舍',
      adult: '奶牛',
      baby: '牛犊',
      icon: 'milk',
      open: 160,
      cost: 90,
      expand: 240,
      wait: 3,
      grow: 4,
      slots: [0, 1, 4, 5],
    },
    {
      name: '猪舍',
      adult: '成猪',
      baby: '猪崽',
      icon: 'truffle',
      open: 120,
      cost: 68,
      expand: 180,
      wait: 2,
      grow: 3,
      slots: [2, 3, 6, 7],
    },
  ];
  const limit = (n, max) => (Number.isSafeInteger(n) ? Math.max(0, Math.min(n, max)) : 0);
  function restore(save, day) {
    const raw = save?.estate;
    // Only grant stock which existed in the corresponding edition of an old save.
    const pens = kinds.map((kind, i) => {
      if (!raw) {
        const size = i === 0 ? (save?.flock?.birds?.length ? 3 : 0) : save?.yard?.herd?.length ? 2 : 0;
        return { size, level: Math.ceil(size / 2), due: 0 };
      }
      const p = raw.pens?.[i],
        level = limit(p?.level, 2),
        size = limit(p?.size, level * 2);
      const due =
        size >= 2 &&
        size < level * 2 &&
        Number.isSafeInteger(p?.due) &&
        p.due >= day &&
        p.due <= day + kind.wait
          ? p.due
          : 0;
      return { level, size, due };
    });
    const level = limit(raw?.house?.level, rooms.length - 1);
    const saved = raw?.house?.items;
    const items = furnishings
      .filter((f) => f.room <= level && Array.isArray(saved) && saved.includes(f.id))
      .map((f) => f.id);
    const lots = restoreLots(save);
    return { house: { level, items }, pens, lots, field: lots.length - 1 };
  }
  function owned(estate, i) {
    const k = i % 4 < 2 ? 1 : 2;
    const slot = kinds[k].slots.indexOf(i);
    return slot >= 0 && slot < estate.pens[k].size;
  }
  function fed(w, k) {
    return kinds[k].slots.slice(0, w.estate.pens[k].size).filter((i) => {
      if (k === 0) {
        const b = w.flock.birds[i];
        return PeachFlock.adult(i, b) && b.lastCare === w.day;
      }
      const a = w.yard.herd[i];
      return !a.young && a.last === w.day;
    }).length;
  }
  function offer(w, action, k, lot) {
    const e = w.estate;
    if (action === 'field') {
      const id = lot ?? nextLot(e.lots);
      if (!Number.isInteger(id) || id < 0 || id >= fields.length || e.lots.includes(id)) return;
      return { title: '开垦' + fields[id] + '田 · 9 格', cost: prices[e.lots.length], lot: id };
    }
    if (k === kinds.length) {
      const { level, items } = e.house;
      const next = rooms[level + 1];
      if (next && action === 'wing' + (level + 1))
        return { title: '扩建' + next.name, cost: next.cost, wing: level + 1 };
      return furnishings.find((f) => f.id === action && f.room <= level && !items.includes(f.id));
    }
    if (!Number.isInteger(k) || !kinds[k]) return;
    const kind = kinds[k],
      p = e.pens[k];
    if (action === 'open' && !p.level) return { title: '开通' + kind.name, cost: kind.open };
    if (action === 'expand' && p.level === 1) return { title: '扩建至 4 个栏位', cost: kind.expand };
    if (p.size + Number(!!p.due) >= p.level * 2) return;
    if (action === 'buy') return { title: '购买' + kind.adult, cost: kind.cost };
    if (action === 'breed' && !p.due && fed(w, k) >= 2)
      return { title: k ? '繁育' + kind.baby : '孵化小鸡', cost: 0 };
  }
  function trade(w, action, k, lot) {
    const q = offer(w, action, k, lot);
    if (!q || !Number.isSafeInteger(w.coins) || w.coins < q.cost) return null;
    const estate = { ...w.estate, pens: w.estate.pens.map((p) => ({ ...p })) };
    const next = { ...w, estate, coins: w.coins - q.cost };
    const p = estate.pens[k];
    if (q.wing) estate.house = { ...estate.house, level: q.wing };
    else if (q.id) estate.house = { ...estate.house, items: [...estate.house.items, q.id] };
    else if (action === 'field') {
      estate.lots = [...estate.lots, q.lot];
      estate.field = estate.lots.length - 1;
    } else if (action === 'open' || action === 'expand') p.level++;
    else if (action === 'breed') p.due = w.day + kinds[k].wait;
    else if (action === 'buy') {
      const i = kinds[k].slots[p.size++];
      if (k === 0) {
        next.flock = { ...w.flock, birds: w.flock.birds.slice() };
        next.flock.birds[i] = { chick: false, careDays: 0, lastCare: 0, eggs: 0 };
      } else {
        next.yard = { ...w.yard, herd: w.yard.herd.slice() };
        next.yard.herd[i] = { young: 0, progress: 0, last: 0, ready: false, collected: 0 };
      }
    }
    return next;
  }
  function births({ estate, yard, flock, day }) {
    const born = [];
    estate.pens.forEach((p, k) => {
      if (!p.due || p.due > day || p.size >= p.level * 2) return;
      const kind = kinds[k],
        i = kind.slots[p.size++];
      p.due = 0;
      if (k === 0) flock.birds[i] = { chick: true, careDays: 0, lastCare: 0, eggs: 0 };
      else yard.herd[i] = { young: kind.grow, progress: 0, last: 0, ready: false, collected: 0 };
      born.push(kind.baby);
    });
    return born;
  }
  return { rooms, furnishings, fields, nextLot, kinds, restore, owned, fed, offer, trade, births };
})();
