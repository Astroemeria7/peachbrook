// Shop prices are in whole G. Inventory keys remain stable across save versions.
const PeachMarket = (() => {
  // One seed per plot. Each watered midnight contributes one growing day.
  const crops = {
    turnip: { name: '萝卜', days: 1, cost: 4, sell: 10 },
    carrot: { name: '胡萝卜', days: 2, cost: 8, sell: 22 },
    tomato: { name: '番茄', days: 3, cost: 14, sell: 38 },
    corn: { name: '玉米', days: 4, cost: 22, sell: 58 },
    pumpkin: { name: '南瓜', days: 5, cost: 32, sell: 82 },
  };
  const seeds = Object.keys(crops).map((id) => id + 'Seed');
  const goods = {
    cup: { name: '榉木杯', buy: 16, sell: 9 },
    duck: { name: '木雕小鸭', buy: 28, sell: 17 },
    tea: { name: '桂花茶', buy: 9, sell: 5 },
    cake: { name: '红豆团子', buy: 15, sell: 9 },
    egg: { name: '鸡蛋', sell: 12 },
    milk: { name: '鲜奶', sell: 16 },
    truffle: { name: '松露', sell: 24 },
    copper: { name: '铜矿', sell: 5 },
    dace: { name: '银溪鱼', sell: 4 },
    carp: { name: '金鲫', sell: 8 },
    trout: { name: '桃花鳟', sell: 14 },
    bread: { name: '蜂蜜面包', buy: 8, sell: 5 },
    roll: { name: '奶油卷', buy: 12, sell: 7 },
    pie: { name: '桃子派', buy: 20, sell: 12 },
    daisy: { name: '雏菊', buy: 6, sell: 4 },
    rose: { name: '粉蔷薇', buy: 14, sell: 8 },
    hyacinth: { name: '风信子', buy: 18, sell: 11 },
  };
  for (const [id, c] of Object.entries(crops)) {
    goods[id] = { name: c.name, sell: c.sell };
    goods[id + 'Seed'] = { name: c.name + '种子', crop: id, buy: c.cost, sell: c.cost / 2 };
  }
  const stores = {
    seedshop: {
      name: '谷雨种子店',
      keeper: '阿禾',
      stock: seeds,
      hello: '一粒种一格。头一回下田？九粒萝卜正好种满一块。',
      lines: [
        '每天浇一次水，过了午夜才会长。忘浇一天也没关系。',
        '买好种子，到田边点种子袋就能换种。',
        '长得慢的南瓜最值钱，赶着用钱就种萝卜。',
      ],
      orders: [
        ['carrot', 2, 56, '胡萝卜脆片', '想烤些脆片，招待来挑种子的客人。'],
        ['tomato', 2, 94, '番茄留种', '挑两颗红透的番茄，留作来年的种子。'],
        ['corn', 1, 72, '甜玉米试吃', '玉米蒸熟了，香气能飘到桥那边。'],
        ['pumpkin', 1, 102, '金秋样品', '想在窗台上摆一颗金灿灿的南瓜。'],
        ['turnip', 3, 38, '清脆小菜', '清早拔的萝卜，最适合腌小菜。'],
      ],
    },
    bakery: {
      name: '麦香面包房',
      keeper: '麦穗',
      stock: ['bread', 'roll', 'pie'],
      orders: [
        ['turnip', 2, 28, '试炉的萝卜面包', '想试一炉咸面包，得用两棵脆萝卜。'],
        ['daisy', 3, 25, '窗台上的春天', '窗边的小瓶空了，插上雏菊正好。'],
        ['rose', 1, 21, '生日的花', '客人想给生日蛋糕配一枝粉蔷薇。'],
        ['hyacinth', 1, 26, '留给老朋友', '想送老朋友一枝风信子，配刚烤好的派。'],
      ],
      hello: '来啦！今天的面包刚出炉。',
      lines: [
        '我试着把萝卜揉进面团里，烤出来比想象中还甜。',
        '阿栗总说，桃子派要趁热吃。可我偏爱放凉后那层酥皮。',
        '铃兰送的雏菊还开着呢。明天给她留个奶油卷吧。',
      ],
    },
    florist: {
      name: '春芽花舍',
      keeper: '铃兰',
      stock: ['daisy', 'rose', 'hyacinth'],
      orders: [
        ['bread', 1, 14, '迟到的早餐', '一早忙着扎花束，忘了吃早饭。'],
        ['turnip', 3, 42, '萝卜留种', '想留几棵萝卜，等它们开出小白花。'],
        ['roll', 2, 34, '桥边的野餐', '约了朋友在桥边野餐，带两个奶油卷吧。'],
        ['pie', 1, 29, '花舍茶会', '下午有客人来喝茶，还差一份桃子派。'],
      ],
      hello: '欢迎呀，来挑一枝花吧。',
      lines: [
        '闻到了吗？是窗下那盆风信子，昨晚才开的。',
        '麦穗总在第一炉面包出炉时来换花，那时街上还很安静。',
        '萝卜开的小白花也很可爱。下回我想试试用它扎花束。',
      ],
    },
    woodshop: {
      name: '松果木工坊',
      keeper: '松伯',
      stock: ['cup', 'duck'],
      hello: '想盖房、修畜棚或添家具？选「建造」就行。',
      lines: [
        '修畜棚、扩农舍、挑家具，都可以找我。',
        '桥边那只铜兔，以前可是我爹刻的木头兔。',
        '茶屋的桂花茶，放进榉木杯里会多一点甜。',
      ],
      orders: [
        ['copper', 2, 17, '新柜门的铰链', '两块铜矿，够打一对铰链。'],
        ['tea', 1, 15, '午后歇工', '帮我带杯桂花茶，手里的活快做完了。'],
        ['egg', 1, 17, '木工的便当', '想给便当添一只煮鸡蛋。'],
        ['cake', 1, 21, '给徒弟的点心', '徒弟想吃茶屋的红豆团子。'],
      ],
    },
    teahouse: {
      name: '云岚茶屋',
      keeper: '阿茗',
      stock: ['tea', 'cake'],
      hello: '刚温好的茶，坐下来歇歇吧。',
      lines: [
        '我喜欢把桂花晒在竹匾上，香气能飘到花舍。',
        '小石鱼吐出第十串水珠时，刚好可以出汤。',
        '松伯刻的小鸭子，是店里最受欢迎的茶宠。',
      ],
      orders: [
        ['milk', 1, 23, '鲜奶煮茶', '来一份鲜奶，今天试试奶茶。'],
        ['cup', 1, 22, '新客的茶杯', '请松伯挑一只顺手的榉木杯。'],
        ['daisy', 2, 18, '茶席上的春光', '两枝雏菊正好装点茶席。'],
        ['duck', 1, 35, '木雕茶宠', '想在茶盘旁放一只木雕小鸭。'],
      ],
    },
  };
  const ids = Object.keys(goods);
  function inventory(saved) {
    // Only saves without a bag get the first basket. An empty saved bag stays empty.
    const source = saved ?? { turnip: 3 };
    return Object.fromEntries(
      ids.map((id) => [id, Number.isSafeInteger(source[id]) && source[id] > 0 ? source[id] : 0]),
    );
  }
  function quote(wallet, shop, mode, id) {
    if (!Object.hasOwn(stores, shop) || !ids.includes(id)) return null;
    const { bag, coins } = wallet;
    const buy = mode === 'buy';
    if (buy ? !stores[shop].stock.includes(id) : mode !== 'sell') return null;
    const price = goods[id][mode];
    const limit = buy ? Math.floor(coins / price) : bag[id];
    return { price, limit: Math.min(99, limit) };
  }
  function exchange(wallet, shop, mode, id, n) {
    const q = quote(wallet, shop, mode, id);
    if (!q || !Number.isInteger(n) || n < 1 || n > q.limit) return null;
    const delta = mode === 'buy' ? n : -n;
    const coins = wallet.coins - q.price * delta;
    const count = wallet.bag[id] + delta;
    if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(coins) || coins < 0) return null;
    return { ...wallet, coins, bag: { ...wallet.bag, [id]: count } };
  }
  // Derive today's requests from the in-game calendar. Only the last delivery day needs saving.
  function orderFor(wallet, shop) {
    if (!Object.hasOwn(stores, shop) || !Number.isSafeInteger(wallet.day) || wallet.day < 1) return null;
    const { orders, keeper } = stores[shop];
    const [id, count, reward, title, story] = orders[(wallet.day - 1) % orders.length];
    const done = wallet.deliveries?.[shop] === wallet.day;
    return { id, count, reward, title, story, keeper, done, available: !done && wallet.bag[id] >= count };
  }
  function deliver(wallet, shop) {
    const order = orderFor(wallet, shop);
    if (!order?.available) return null;
    const { id, count, reward } = order;
    const coins = wallet.coins + reward;
    if (!Number.isSafeInteger(coins)) return null;
    return {
      ...wallet,
      coins,
      bag: { ...wallet.bag, [id]: wallet.bag[id] - count },
      deliveries: { ...wallet.deliveries, [shop]: wallet.day },
    };
  }
  // The workshop consumes owned copper first. A quoted shortfall is optional.
  function canQuote({ bag, tools }) {
    if (tools.canDay) return null;
    const used = Math.min(3, bag.copper),
      missing = 3 - used;
    return { used, missing, cost: 180 + missing * 20 };
  }
  function forgeCan(wallet, acceptedCost) {
    const q = canQuote(wallet);
    if (!q || q.cost !== acceptedCost || wallet.coins < q.cost) return null;
    return {
      ...wallet,
      coins: wallet.coins - q.cost,
      bag: { ...wallet.bag, copper: wallet.bag.copper - q.used },
      tools: { canDay: wallet.day, wide: true },
    };
  }
  // Small hand-drawn shop signs and inventory illustrations, no external requests.
  const drawings = {
    cup: '<path d="M21 10Q36 8 27 21L22 22" fill="none" stroke-width="3"/><path d="M4 8H23L21 26Q14 30 6 26Z" fill="#ca884b"/><ellipse cx="13.5" cy="8" rx="9.5" ry="4" fill="#f7ce86"/><path d="M9 15L10 24M17 16V20" fill="none"/>',
    duck: '<path d="M3 15Q11 21 15 15C11 3 26 2 26 12L31 14L26 16Q30 28 13 27Q3 27 3 15Z" fill="#ffbb43"/><circle cx="22" cy="10" r="1.5"/><ellipse cx="13" cy="21" rx="6" ry="3" fill="#e99526"/>',
    tea: '<path d="M5 14Q7 33 24 25L28 14" fill="#b1dcc0"/><ellipse cx="16.5" cy="14" rx="11.5" ry="4" fill="#bd7a34"/><path d="M13 8Q10 5 13 2M19 8Q22 5 19 2" fill="none"/>',
    cake: '<ellipse cx="16" cy="23" rx="14" ry="5" fill="#dda45a"/><circle cx="10" cy="18" r="7" fill="#e79089"/><circle cx="22" cy="18" r="7" fill="#ecabc1"/><circle cx="16" cy="9" r="7" fill="#ffe4cd"/><path d="M14 7Q16 3 19 7" fill="#962f3a"/>',
    milk: '<path fill="#fff8de" d="M11 5H21V10L25 16V28Q16 31 7 28V16L11 10Z"/><path fill="#b5e8e3" d="M7 17H25V25H7Z"/><path d="M10 3H22V7H10Z" fill="#d6583d"/><path fill="#38888d" d="M16 17Q9 24 16 24Q23 24 16 17Z"/>',
    truffle:
      '<path fill="#624033" d="M3 19L6 10L13 6L21 5L28 12L30 20L24 27L13 28L5 25Z"/><path d="M9 12L14 10L17 14L14 18L9 17ZM17 19L23 15L26 21L20 25ZM9 21L13 20L16 25L11 26ZM19 9L22 8L25 12L21 14Z" fill="#af754c"/>',
    can: '<path d="M5 19C-2 18 0 8 8 12M9 12C7 1 21 1 20 12" stroke="#94502e" stroke-width="3" fill="none"/><path d="M18 19L27 9L30 12L20 25" fill="#d98140"/><path fill="#ffc866" d="M24 8L27 5L32 11L30 14Z"/><path fill="#cf652f" d="M5 11H22V26Q14 30 5 26Z"/><ellipse fill="#ffcf7c" cx="13.5" cy="11" rx="9" ry="2.4"/><ellipse fill="#61342b" cx="13.5" cy="11" rx="6" ry="1"/><path d="M6 24H21M9 16V22" stroke="#ffcf7c" stroke-width="2"/><path d="M16 16Q10 23 16 23Q22 23 16 16Z" fill="#b4f4f0"/>',
    copper:
      '<path d="M2 22L6 12L13 8L24 11L30 24L25 28H8Z" fill="#555263"/><path d="M8 16L10 6L18 3L23 11L17 19Z" fill="#ee8040"/><path d="M15 14L24 8L29 18L23 24L16 22Z" fill="#ffc373"/><path d="M4 21L11 13L19 19L14 26L6 25Z" fill="#ffae52"/><path d="M10 6L18 8L14 13M17 17L23 16L24 9M6 21L12 19L14 25" fill="none" stroke="#fff0a5" stroke-width="2"/>',
    egg: '<path fill="#f6be79" d="M16 2C10 2 5 13 5 20C5 33 27 33 27 20C27 13 22 2 16 2Z"/><ellipse cx="14" cy="15" rx="7" ry="10" fill="#ffedc2" stroke="none"/><path d="M10 14Q11 10 14 8" stroke="white" stroke-width="3"/><circle cx="21" cy="22" r="1" fill="#ce8648" stroke="none"/>',
    turnip:
      '<path fill="#60a749" d="M15 15Q2 9 5 4Q12 3 15 11Q12 0 19 2L18 10Q23 2 28 5Q26 13 17 14Z"/><path fill="#fff6cf" d="M16 11C1 10 6 26 14 26L17 30L18 26C29 24 29 9 16 11Z"/><path d="M10 19h4m-3 3h2"/>',
    bread:
      '<path fill="#df8c32" d="M3 19L4 14Q6 7 19 6Q28 6 30 14L29 20Q27 25 11 26Q3 26 3 19Z"/><path fill="#ffbd56" d="M3 18Q2 9 17 6Q29 4 30 14Q29 19 14 22Q5 23 3 18Z"/><path stroke="#fff3bb" stroke-width="2.6" d="M9 11l4 5m2-8l4 6m2-7l4 5"/>',
    roll: '<path fill="#f7ac4e" d="M4 19C-1 9 13 4 20 6Q31 8 29 19Q27 26 17 26Q7 27 4 19Z"/><ellipse fill="#ffe6a0" cx="19" cy="16" rx="10" ry="10"/><path fill="none" stroke="#ac5528" stroke-width="2.4" d="M22 23Q10 23 13 14C16 5 27 10 25 17Q23 22 18 18T21 14"/>',
    pie: '<path fill="#b35b2b" d="M2 16L30 16L26 24Q16 30 6 24Z"/><ellipse cx="16" cy="15" rx="14" ry="8" fill="#ffbd57"/><ellipse fill="#ee7050" cx="16" cy="15" rx="11" ry="5"/><path stroke="#ffe2a1" stroke-width="2" d="M6 14L16 20M12 10L24 18M20 10L26 14M25 12L14 20M18 10L7 17"/>',
  };
  const stalk =
    '<path fill="#7aa440" d="M16 30L15 11H17L17 23Q22 16 28 18Q26 26 17 26L17 30ZM15 25Q5 25 4 17Q11 16 15 25Z"/>';
  drawings.daisy =
    stalk +
    Array.from(
      { length: 8 },
      (_, i) =>
        '<ellipse fill="#fffbe1" cx="16" cy="6.5" rx="3.2" ry="5" transform="rotate(' + 45 * i + ' 16 12)"/>',
    ).join('') +
    '<circle cx="16" cy="12" r="4" fill="#fdb72e"/>';
  drawings.rose =
    stalk +
    '<path fill="#f97f94" d="M16 19Q5 17 6 5L10 6Q14 0 21 4L26 6Q26 19 16 19Z"/><path fill="#ffafba" d="M6 5Q18 9 20 16Q8 20 6 5ZM11 6Q23 0 25 6L17 11Z"/>';
  drawings.hyacinth =
    stalk +
    Array.from(
      { length: 9 },
      (_, j) =>
        '<circle fill="' +
        ['#9788de', '#b296e4', '#dfcdff'][j % 3] +
        '" cx="' +
        (16 + (j % 2 ? 1 : -1) * Math.min(4.5, j)) +
        '" cy="' +
        (5 + j * 1.66) +
        '" r="3.32"/>',
    ).join('');
  function fishIcon(body, fin, pattern) {
    return (
      '<path fill="' +
      fin +
      '" d="M9 15L2 9L3 16L2 23L10 18M13 11L15 5L22 10M13 21L10 26L20 22"/>' +
      '<path fill="' +
      body +
      '" d="M6 16Q15 3 27 13L31 16Q26 25 15 23Q9 22 6 16Z"/>' +
      '<path fill="#fff4d9" stroke="none" d="M9 18Q16 21 29 16Q21 27 9 18Z"/>' +
      pattern +
      '<path fill="none" d="M22 11Q19 16 22 21"/><circle cx="25" cy="14.5" r="1.45" fill="#3e2b24"/>'
    );
  }
  drawings.dace = fishIcon(
    '#9be6ee',
    '#669ea9',
    '<path d="M10 16L19 14" stroke="#33779b" stroke-width="2"/>',
  );
  drawings.carp = fishIcon(
    '#f7b443',
    '#f68334',
    '<path d="M12 14L14 16L16 13L18 15" stroke="#fff697" fill="none" stroke-width="2"/>',
  );
  drawings.trout = fishIcon(
    '#fa9b97',
    '#6a9e8f',
    '<path d="M9 16L20 14" stroke="#f44d61" stroke-width="2"/><path d="M12 13h1M16 11h1M16 17h1" stroke-width="1.7"/>',
  );
  drawings.carrot =
    '<path fill="#70aa38" d="M18 10Q11 0 19 2L21 8Q24 -2 28 4L24 9Q33 6 30 13L21 15Z"/><path fill="#fa8c25" d="M3 29Q9 4 17 8Q27 10 24 18Q17 25 3 29Z"/><path stroke="#ba5119" d="M11 12l4 4m3 4l2 1M7 21l3 2"/>';
  drawings.tomato =
    '<path fill="#e94e32" d="M16 8C32 3 36 29 16 29C-3 29 -1 4 16 8Z"/><path fill="#6b9b35" d="M15 6L16 2L19 2L18 7L26 8L20 10L21 14L15 11L9 14L12 9L6 7Z"/><path stroke="#ffbb86" stroke-width="3" d="M7 17L8 15"/>';
  drawings.corn =
    '<path fill="#ffcd46" d="M8 26C3 17 17 -3 24 3Q32 10 15 28Z"/><path fill="none" stroke="#d27a28" d="M15 9L25 15M12 14L20 19M22 6L12 21"/><path fill="#86b945" d="M8 30L2 13Q10 15 10 24Q15 15 29 15L14 29Z"/>';
  drawings.pumpkin =
    '<path fill="#658a39" d="M14 12L13 3L18 2L17 12Z"/><ellipse fill="#e37b1e" cx="16" cy="18" rx="14" ry="10"/><ellipse fill="#fb9127" cx="16" cy="18" rx="10" ry="10"/><ellipse fill="#ffb633" cx="16" cy="18" rx="5" ry="10"/>';
  for (const id of seeds)
    drawings[id] =
      '<path fill="#e6bf7b" d="M4 2H28V30H4Z"/><path fill="#fff0c3" d="M5 7H27V26H5Z"/><path fill="#699253" d="M4 2H28V6H4Z"/><g transform="translate(6 6) scale(.64)">' +
      drawings[goods[id].crop] +
      '</g>';
  const icon = (id) =>
    '<svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" stroke="#6a3921" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.25">' +
    drawings[id] +
    '</svg>';
  function create({
    speak,
    hush,
    ready,
    lock,
    wallet,
    commit,
    chooseSeed,
    changeLook,
    portraits,
    cast,
    area,
    feedPond,
    occupied,
  }) {
    const $ = (id) => document.getElementById(id),
      dialog = $('market'),
      stock = $('stock'),
      receipt = $('receipt'),
      trade = $('trade');
    const tabs = [...dialog.querySelectorAll('button[data-page]')];
    let person, store, mode, chosen, quantity;
    function close() {
      if (!dialog.open) return;
      dialog.close();
      hush();
      person = store = null;
      lock();
    }
    function talk(greeting = false) {
      person.wave = performance.now() / 1000;
      person.line ??= 0;
      const { flock, day } = wallet();
      const hello =
        person.merchant === 'bakery' && flock.firstEgg === day
          ? '捡到第一枚蛋啦？做个松软的蛋糕正合适！'
          : store.hello;
      speak(person, store.keeper, greeting ? hello : store.lines[person.line++ % store.lines.length]);
    }
    function amount(n) {
      const q = quote(wallet(), person.merchant, mode, chosen);
      quantity = Math.max(1, Math.min(q.limit, n));
      $('quantity').textContent = quantity;
      $('less').disabled = quantity <= 1;
      $('more').disabled = $('all').disabled = quantity >= q.limit;
      trade.disabled = !q.limit;
      trade.textContent = q.limit
        ? (mode === 'buy' ? '购买' : '出售') + ' · ' + q.price * quantity + ' G'
        : '金币不足';
    }
    function select(id) {
      chosen = id;
      for (const row of stock.children) row.setAttribute('aria-pressed', String(row.dataset.item === id));
      const c = crops[goods[id].crop];
      receipt.textContent =
        c && mode === 'buy'
          ? '每格净赚 ' + (c.sell - c.cost) + ' G · 日均 ' + (c.sell - c.cost) / c.days + ' G'
          : '';
      $('basket').hidden = false;
      amount(1);
    }
    function showOrder(shop) {
      const current = wallet();
      const { id, count, reward, title, story, keeper, done, available } = orderFor(current, shop);
      const card = document.createElement('section');
      card.className = 'request';
      const heading = document.createElement('h3');
      heading.textContent = keeper + ' · ' + title;
      const note = document.createElement('p');
      note.textContent = story;
      const row = document.createElement('div');
      row.className = 'goods';
      row.innerHTML =
        icon(id) +
        '<span>' +
        goods[id].name +
        ' × ' +
        count +
        '<small>' +
        (done ? '已交付' : '持有 ' + current.bag[id]) +
        '</small></span><strong>' +
        reward +
        ' G</strong>';
      card.append(heading, note, row);
      if (mode === 'order' && !done) {
        const button = document.createElement('button');
        button.disabled = !available;
        button.textContent = available
          ? '交付 · +' + reward + ' G'
          : '还差 ' + (count - current.bag[id]) + ' 份' + goods[id].name;
        button.onclick = () => {
          if (!dialog.open || mode !== 'order' || person?.merchant !== shop) return;
          const next = deliver(wallet(), shop);
          if (!next) return;
          const saved = commit(next);
          person.wave = performance.now() / 1000;
          draw();
          receipt.textContent = saved ? '委托完成　+' + reward + ' G' : '未能存档，委托未交付';
        };
        card.append(button);
      }
      stock.append(card);
    }
    let selectedLot,
      estateTab = -1,
      selectedRoom = 0;
    // Paid plans belong to the resident being visited. Remote ledgers only
    // preview prices and handle free breeding in the player's own pens.
    const vendor = () => (person?.merchant === 'woodshop' ? 'builder' : person?.service);
    function canArrange(action, k) {
      if (action === 'breed') return !person;
      if (action === 'field') return vendor() === 'land' && k === -1;
      if (action === 'buy') return vendor() === 'livestock';
      return (
        vendor() === 'builder' && (k === PeachEstate.kinds.length || action === 'open' || action === 'expand')
      );
    }
    function showEstate() {
      const w = wallet(),
        { estate, coins } = w,
        k = estateTab,
        who = person,
        service = vendor();
      const panel = document.createElement('div');
      panel.className = 'ledger';
      const menu = document.createElement('div');
      menu.className = 'plotsMenu';
      ['耕地', ...PeachEstate.kinds.map((v) => v.name), '农舍'].forEach((name, index) => {
        if (
          service === 'land' ||
          (service && index === 0) ||
          (service === 'livestock' && index > PeachEstate.kinds.length)
        )
          return;
        const btn = document.createElement('button');
        btn.textContent = name;
        btn.dataset.section = index - 1;
        btn.setAttribute('aria-pressed', String(index - 1 === k));
        btn.onclick = () => {
          estateTab = index - 1;
          if (estateTab === PeachEstate.kinds.length) selectedRoom = estate.house.level;
          draw();
          stock.scrollTop = 0;
        };
        menu.append(btn);
      });
      const overview = document.createElement('section'),
        actions = document.createElement('section');
      overview.className = 'overview';
      actions.className = 'plans';
      panel.append(overview, actions);
      if (service !== 'land') stock.append(menu);
      stock.append(panel);
      const line = (content, css = 'ledgerLine') => {
        const div = document.createElement('div');
        div.className = css;
        div.innerHTML = content;
        overview.append(div);
        return div;
      };
      const ask = (action) => {
        const q = PeachEstate.offer(w, action, k, selectedLot);
        if (!q) return;
        if (!canArrange(action, k)) {
          if (!who) {
            const row = document.createElement('div');
            row.className = 'installed';
            row.innerHTML = '<span>' + q.title + '</span><b>' + q.cost + ' G</b>';
            actions.append(row);
          }
          return;
        }
        const current = () =>
          dialog.open &&
          mode === 'estate' &&
          person === who &&
          canArrange(action, k) &&
          wallet().estate === estate &&
          k === estateTab;
        const b = document.createElement('button');
        b.dataset.plan = action;
        b.className = 'contract';
        b.innerHTML =
          '<span>' + q.title + '</span><strong>' + (q.cost ? q.cost + ' G' : '免费') + '</strong>';
        b.disabled = coins < q.cost;
        if (b.disabled)
          b.innerHTML =
            '<span>' +
            q.title +
            '<small>还差 ' +
            (q.cost - coins) +
            ' G</small></span><strong>' +
            q.cost +
            ' G</strong>';
        b.onclick = () => {
          if (!current() || b.disabled) return;
          if (q.id && occupied?.(q.id)) {
            receipt.textContent = '这里要摆放家具，请先走开几步';
            return;
          }
          const kind = PeachEstate.kinds[k];
          overview.replaceChildren();
          actions.replaceChildren();
          panel.className = 'ledger reviewing';
          line(q.title, 'ledgerTitle');
          if (q.spot) line('放置在' + q.spot);
          if (q.wing) line(PeachEstate.rooms[q.wing].detail);
          line(
            q.cost
              ? '花费 ' + q.cost + ' G · 余额 ' + (coins - q.cost) + ' G'
              : '春 ' + (w.day + kind.wait) + ' 日迎来' + kind.baby + '，预留 1 个栏位。',
          );
          const confirm = document.createElement('button'),
            back = document.createElement('button');
          confirm.className = 'contract';
          confirm.dataset.plan = 'confirm';
          confirm.textContent = action === 'breed' ? '确认繁育' : '确认支付';
          back.textContent = '返回';
          back.onclick = () => draw();
          confirm.onclick = () => {
            if (!current() || confirm.disabled) return;
            const next = PeachEstate.trade(wallet(), action, k, q.lot);
            if (!next) return;
            if (!commit(next)) {
              receipt.textContent = '未能存档，操作已取消';
              return;
            }
            confirm.disabled = true;
            if (q.wing) selectedRoom = q.wing;
            draw();
            receipt.textContent =
              action === 'breed'
                ? '已预留栏位 · 春 ' + next.estate.pens[k].due + ' 日出生'
                : q.title + ' · 已完成';
          };
          actions.append(confirm, back);
          receipt.textContent = '';
          stock.scrollTop = 0;
        };
        actions.append(b);
      };
      if (k === PeachEstate.kinds.length) {
        const { level, items } = estate.house;
        const rooms = PeachEstate.rooms;
        line('<b>我的农舍</b><span>' + (level + 1) + ' / 3 间</span>', 'noteHeading');
        const plan = line('', 'floorPlan');
        for (const i of [2, 0, 1]) {
          const btn = document.createElement('button');
          btn.dataset.room = i;
          btn.setAttribute('aria-pressed', String(selectedRoom === i));
          btn.innerHTML = rooms[i].name + '<small>' + (level < i ? '未建' : '已建') + '</small>';
          btn.onclick = () => {
            selectedRoom = i;
            draw();
          };
          plan.append(btn);
        }
        line(rooms[selectedRoom].detail);
        if (level < 2) ask('wing' + (level + 1));

        const header = document.createElement('b');
        header.textContent = rooms[selectedRoom].name + ' · 家具';
        actions.append(header);
        for (const f of PeachEstate.furnishings.filter((f) => f.room === selectedRoom)) {
          if (level >= selectedRoom && !items.includes(f.id)) ask(f.id);
          else {
            const row = document.createElement('div');
            row.className = 'installed';
            row.innerHTML =
              '<span>' + f.title + '</span><b>' + (level < selectedRoom ? f.cost + ' G' : '已摆放') + '</b>';
            actions.append(row);
          }
        }
        receipt.textContent = !service
          ? '扩建和添置家具 · 找木工坊的松伯'
          : level < selectedRoom
            ? '建好' + rooms[selectedRoom].name + '后可购置家具'
            : '家具买下后自动摆放';
        return;
      }
      if (k === -1) {
        const { lots } = estate,
          names = PeachEstate.fields;
        if (selectedLot == null || lots.includes(selectedLot)) selectedLot = PeachEstate.nextLot(lots);
        line(
          icon('turnip') +
            '<b>屋前菜地</b><span>' +
            lots.length +
            ' / ' +
            names.length +
            ' 块 · ' +
            lots.length * 9 +
            ' 格</span>',
          'noteHeading',
        );
        const grid = line('', 'fieldDrawing');
        names.forEach((name, id) => {
          const has = lots.includes(id),
            chosen = selectedLot === id;
          const btn = document.createElement('button');
          btn.dataset.lot = id;
          btn.disabled = has;
          btn.setAttribute('aria-label', name + '田 · ' + (has ? '已开垦' : '可开垦'));
          btn.setAttribute('aria-pressed', String(chosen));
          btn.innerHTML = ('<i class="' + (has ? 'tilled' : chosen ? 'proposed' : '') + '"></i>').repeat(9);
          btn.onclick = () => {
            if (mode !== 'estate' || wallet().estate !== estate || has || k !== estateTab) return;
            selectedLot = id;
            draw();
          };
          grid.append(btn);
        });
        const guide = document.createElement('div');
        guide.className = 'fieldKey';
        guide.innerHTML =
          selectedLot != null
            ? '<b>选择一块草地</b><p>每块 3 × 3 格</p><small>棕色已开垦 · 金色已选中</small>'
            : '六块田已全部开垦';
        actions.append(guide);
        ask('field');
        receipt.textContent = !service && selectedLot != null ? '开垦耕地 · 找公所左下方的禾叔' : '';
        return;
      }
      const kind = PeachEstate.kinds[k],
        p = estate.pens[k];
      line(
        icon(kind.icon) +
          '<b>' +
          kind.name +
          '</b><span>' +
          (p.level ? p.size + ' / ' + p.level * 2 + ' 栏' : '待开通') +
          '</span>',
        'noteHeading',
      );
      line(['鸡蛋 · 每日 12 G', '鲜奶 · 每日 16 G', '松露 · 两天 24 G'][k], 'yieldRate');
      if (!p.level) {
        line('开通后有 2 个空栏位。', 'penGuide');
        const cost = document.createElement('div');
        cost.className = 'penGuide';
        cost.textContent = kind.adult + '每只 ' + kind.cost + ' G，需另购。';
        actions.append(cost);
        ask('open');
      } else {
        const list = line('', 'occupants');
        for (let n = 0; n < p.level * 2; n++) {
          const i = kind.slots[n],
            animal = k === 0 ? w.flock.birds[i] : w.yard.herd[i];
          const row = document.createElement('div');
          if (n < p.size) {
            const name = k === 0 ? PeachFlock.names[i] : PeachPasture.residents[i][0];
            const ready = k === 0 ? animal.eggs : animal.ready;
            const fed = (k === 0 ? animal.lastCare : animal.last) === w.day;
            const young = k === 0 ? !PeachFlock.adult(i, animal) : animal.young;
            row.innerHTML =
              '<span>' +
              name +
              (young ? ' · ' + kind.baby : '') +
              '</span><small>' +
              (ready ? ['待收蛋', '待挤奶', '待收松露'][k] : fed ? '已喂食' : '待喂食') +
              '</small>';
          } else {
            row.className = 'vacant';
            row.textContent = n === p.size && p.due ? '已预留 · 春 ' + p.due + ' 日出生' : '空栏位';
          }
          list.append(row);
        }
        ask('buy');
        ask('expand');
        if (service) {
          const tip = document.createElement('p');
          tip.className = 'penGuide';
          if (service === 'builder')
            tip.textContent = p.level === 2 ? '畜棚已扩建至最大' : '扩建后可安排孵化或繁育';
          else if (p.size + Number(!!p.due) >= p.level * 2)
            tip.textContent =
              p.level === 1 ? '栏位已满，请找松伯扩建' : p.due ? '最后一栏已为幼崽预留' : '栏位已满';
          else tip.textContent = '买下后直接送到' + kind.name;
          actions.append(tip);
        } else if (p.due || p.size === 4 || p.level === 1) {
          const tip = document.createElement('p');
          tip.className = 'penGuide';
          tip.textContent = p.due
            ? kind.baby + '将在春 ' + p.due + ' 日出生'
            : p.size === 4
              ? '栏位已满'
              : '扩建后可' + (k ? '繁育' : '孵化') + kind.baby;
          actions.append(tip);
        } else {
          const fed = PeachEstate.fed(w, k);
          const tip = document.createElement('p');
          tip.className = 'penGuide';
          tip.textContent =
            fed >= 2
              ? kind.wait + ' 天后出生，喂满 ' + kind.grow + ' 天长大'
              : '繁育需喂食两只成年动物 · ' + fed + '/2';
          actions.append(tip);
          ask('breed');
        }
      }
      receipt.textContent = !service
        ? '建棚找木工坊的松伯 · 买动物找花舍左边的小芹'
        : service === 'livestock' && !p.level
          ? '先找木工坊的松伯开通' + kind.name
          : service === 'builder' && p.level
            ? '买动物请找花舍左边的小芹'
            : '';
    }
    function showNotes() {
      const { estate } = wallet();
      if (!estate.pens.some((p) => p.size)) {
        const note = document.createElement('div');
        note.className = 'ledgerLine';
        note.textContent = '先找木工坊的松伯修畜棚，再到花舍左边找小芹买动物。';
        stock.append(note);
        return;
      }
      const { flock, day } = wallet();
      const heading = document.createElement('div');
      heading.className = 'noteHeading';
      heading.innerHTML = icon('egg') + '<b>鸡群日记</b><span>累计收蛋 ' + flock.collected + ' 枚</span>';
      if (estate.pens[0].size) stock.append(heading);
      for (const [i, bird] of flock.birds.entries()) {
        if (i >= estate.pens[0].size) continue;
        const grown = PeachFlock.adult(i, bird);
        const row = document.createElement('div');
        row.className = 'goods bird';
        const portrait = document.createElement('canvas');
        portrait.width = portrait.height = 48;
        const pen = portrait.getContext('2d');
        if (i === 1 && grown) pen.filter = 'sepia(65%) saturate(155%)';
        pen.drawImage(portraits[!grown ? 1 : i === 1 ? 0 : i % 3], 0, 0, 48, 48);
        const status = bird.eggs ? '待收蛋' : bird.lastCare === day ? '已喂食' : '待喂食';
        const growth = grown ? '照料 ' + bird.careDays + ' 天' : '成长 ' + bird.careDays + ' / 3';
        const label = document.createElement('span');
        label.innerHTML = PeachFlock.names[i] + '<small>' + growth + '</small>';
        const mark = document.createElement('b');
        mark.className = bird.eggs ? 'ready' : '';
        mark.textContent = status;
        row.append(portrait, label, mark);
        stock.append(row);
      }
      const history = document.createElement('div');
      history.className = 'milestones';
      history.textContent = [
        flock.firstEgg && '春 ' + flock.firstEgg + ' 日 · 第一枚鸡蛋',
        flock.grew && '春 ' + flock.grew + ' 日 · 米粒长大了',
      ]
        .filter(Boolean)
        .join('\n');
      if (history.textContent) stock.append(history);
      const herd = wallet().yard.herd;
      for (const [i, a] of herd.entries()) {
        if (!PeachEstate.owned(estate, i)) continue;
        const [name, id, days] = PeachPasture.residents[i],
          row = document.createElement('div');
        row.className = 'goods bird';
        const status = a.ready ? (days === 1 ? '待挤奶' : '待捡松露') : a.last === day ? '已喂食' : '待喂食';
        row.innerHTML =
          icon(id) +
          '<span>' +
          name +
          ' · ' +
          (a.young ? (days === 1 ? '牛犊' : '猪崽') : days === 1 ? '奶牛' : '成猪') +
          '<small>' +
          (a.young
            ? '还需照料 ' + a.young + ' 天'
            : '累计 ' +
              goods[id].name +
              ' × ' +
              a.collected +
              (days === 2 ? ' · 寻觅 ' + (a.ready ? 2 : a.progress) + '/2' : '')) +
          '</small></span><b class="' +
          (a.ready ? 'ready' : '') +
          '">' +
          status +
          '</b>';
        stock.append(row);
      }
      receipt.textContent = '每天 6 时起陆续出门，18 时起回棚休息';
    }
    function showMine() {
      const { ore, bag } = wallet();
      const found = [1, 2, 4, 8].filter((bit) => ore.mask & bit).length;
      const title = document.createElement('div');
      title.className = 'noteHeading';
      title.innerHTML = icon('copper') + '<b>青灯矿洞</b><span>今日已采 ' + found + ' / 4</span>';
      const row = document.createElement('div');
      row.className = 'goods';
      row.innerHTML =
        icon('copper') +
        '<span>铜矿<small>背包 ' +
        bag.copper +
        ' 块 · 每块 5 G</small></span><strong>累计 ' +
        ore.total +
        '</strong>';
      const log = document.createElement('div');
      log.className = 'milestones';
      log.textContent = ore.first
        ? '春 ' + ore.first + ' 日 · 挖到第一块铜矿'
        : '从农舍往西走，沿小铁轨进洞。';
      stock.append(title, row, log);
      showTool(false);
      receipt.textContent = '铜色矿脉 · 午夜更新';
    }
    function showTool(atHall) {
      const current = wallet(),
        q = canQuote(current);
      const card = document.createElement('section');
      card.className = 'request toolCard';
      const row = document.createElement('div');
      row.className = 'goods';
      const note = document.createElement('p');
      row.innerHTML =
        icon('can') +
        '<span>铜水壶<small>' +
        (q ? '同行最多浇三格' : '春 ' + current.tools.canDay + ' 日制成') +
        '</small></span><strong>' +
        (q ? '待打造' : current.tools.wide ? '三格' : '单格') +
        '</strong>';
      card.append(row, note);
      stock.append(card);
      if (!q) {
        note.textContent = atHall
          ? '已装备。在手账「采矿记录」里切换浇水范围。'
          : '三格模式只浇同一块田里左右相邻的幼苗。';
        if (atHall) return;
        const toggle = document.createElement('button');
        toggle.textContent = current.tools.wide ? '切换为单格' : '切换为三格';
        toggle.onclick = () => {
          if (!dialog.open || !['workshop', 'minebook'].includes(mode) || wallet().tools !== current.tools)
            return;
          if (!commit({ ...wallet(), tools: { ...current.tools, wide: !current.tools.wide } })) {
            receipt.textContent = '未能存档，模式未变';
            return;
          }
          draw();
          receipt.textContent = wallet().tools.wide ? '已开启三格浇水' : '已开启单格浇水';
        };
        card.append(toggle);
        return;
      }
      if (!atHall) {
        note.textContent = '溪桥公所 · 180 G 和 3 块铜矿，可补差价。';
        return;
      }
      note.textContent =
        '工钱 180 G · 自备铜矿 ' +
        q.used +
        ' 块' +
        (q.missing ? '。还差 ' + q.missing + ' 块，可请工匠代备，每块 20 G。' : '');
      const confirm = document.createElement('button');
      confirm.disabled = current.coins < q.cost;
      confirm.textContent = (q.missing ? '补料并打造' : '确认打造') + ' · ' + q.cost + ' G';
      if (confirm.disabled) receipt.textContent = '还差 ' + (q.cost - current.coins) + ' G';
      confirm.onclick = () => {
        if (!dialog.open || mode !== 'workshop' || confirm.disabled) return;
        const next = forgeCan(wallet(), q.cost);
        if (!next) return;
        if (!commit(next)) {
          receipt.textContent = '未能存档，未扣金币和铜矿';
          return;
        }
        confirm.disabled = true;
        draw();
        receipt.textContent = '铜水壶已装备 · 三格浇水';
      };
      card.append(confirm);
    }
    function showFish() {
      const { fish } = wallet();
      const heading = document.createElement('div');
      heading.className = 'noteHeading';
      heading.innerHTML =
        icon('dace') +
        '<b>桃溪鱼谱</b><span>已发现 ' +
        Object.keys(fish.book).length +
        ' / ' +
        PeachFishing.ids.length +
        '</span>';
      stock.append(heading);
      for (const id of PeachFishing.ids) {
        const entry = fish.book[id],
          row = document.createElement('div');
        row.className = 'goods fishRow' + (entry ? '' : ' mystery');
        row.innerHTML =
          icon(id) +
          '<span>' +
          (entry ? goods[id].name : '未发现') +
          '<small>' +
          (entry ? '春 ' + entry.first + ' 日初见 · 钓获 ' + entry.total + ' 尾' : '木桥南侧 · 溪边') +
          '</small></span><strong>' +
          (entry ? entry.best + ' cm' : '?') +
          '</strong>';
        stock.append(row);
      }
      receipt.textContent =
        '今日免费饵 ' +
        (PeachFishing.allowance - fish.used) +
        ' / ' +
        PeachFishing.allowance +
        ' · 放生也记入图鉴';
    }
    function showPond() {
      const current = wallet(),
        { yard, bag, day } = current,
        { school } = yard;
      const hungry = school.filter((f) => f.fed !== day && f.age < 2).length;
      const title = document.createElement('div');
      title.className = 'noteHeading';
      title.innerHTML =
        icon('carp') +
        '<b>塘中 ' +
        school.length +
        ' / ' +
        PeachPasture.capacity +
        ' 尾</b><span>繁育 ' +
        yard.harvested +
        ' 尾</span>';
      stock.append(title);
      const action = (type, key, label, disabled = false) => {
        const button = document.createElement('button');
        button.dataset.task = type;
        button.disabled = disabled;
        button.textContent = label;
        button.onclick = () => {
          if (!dialog.open || mode !== 'pond' || button.disabled || wallet().yard !== yard) return;
          const next = PeachPasture.manage(wallet(), type, key);
          if (!next) return;
          if (!commit(next)) {
            receipt.textContent = '未能存档，鱼塘未变';
            return;
          }
          button.disabled = true;
          if (type === 'feed') {
            close();
            feedPond();
            return;
          }
          draw();
          receipt.textContent =
            type === 'stock'
              ? '放入' + goods[key].name + ' × 1'
              : '收回' + goods[school[key].id].name + ' × ' + (school[key].age === 2 ? 2 : 1);
        };
        return button;
      };
      const choices = document.createElement('div');
      choices.className = 'stockFish';
      for (const id of PeachFishing.ids) {
        const button = action('stock', id, '', !bag[id] || school.length >= PeachPasture.capacity);
        button.innerHTML =
          icon(id) + '<span>' + goods[id].name + '<small>放养 · 有 ' + bag[id] + '</small></span>';
        choices.append(button);
      }
      const feed = action(
        'feed',
        null,
        hungry
          ? '撒饲料 · ' + hungry + ' 尾'
          : school.length === 0
            ? '请先放鱼'
            : school.every((f) => f.age === 2)
              ? '可以收鱼了'
              : '今天已喂过',
        !hungry,
      );
      stock.append(choices, feed);
      for (const [i, f] of school.entries()) {
        const row = document.createElement('div');
        row.className = 'goods nursery';
        row.innerHTML =
          icon(f.id) +
          '<span>' +
          goods[f.id].name +
          '<small>' +
          (f.age === 2 ? '繁育完成' : (f.fed === day ? '已喂' : '待喂') + ' · ' + f.age + '/2 天') +
          '</small></span>';
        row.append(action('net', i, f.age === 2 ? '收获 × 2' : '取回 × 1'));
        stock.append(row);
      }
      if (!school.length) {
        const empty = document.createElement('p');
        empty.className = 'baitRule';
        empty.textContent = '去农场木桥南边钓鱼，再从背包放入鱼塘。';
        stock.append(empty);
      }
      receipt.textContent = '每天免费投喂 · 喂满两天，一尾变两尾';
    }
    function showMap() {
      const location = area();
      const inBarn = ['coop', 'cowshed', 'pigsty'].includes(location);
      const here = inBarn ? 'ranch' : location;
      const places = {
        ranch: [130, 40, '花铃牧场'],
        farm: [130, 130, '自家农场'],
        mine: [42, 64, '青灯矿洞'],
        cottage: [79, 98, '农舍'],
        pond: [130, 218, '荷风鱼塘'],
        town: [249, 130, '溪桥镇'],
        hall: [249, 91, '公所'],
        seedshop: [132, 25, '种子店'],
        bakery: [215, 25, '面包房'],
        woodshop: [228, 58, '木工坊'],
        florist: [266, 166, '花舍'],
        teahouse: [290, 203, '茶屋'],
      };
      const panel = document.createElement('div');
      panel.className = 'atlas';
      panel.innerHTML =
        '<svg viewBox="0 0 336 255" role="img" aria-label="桃溪周边地图"><rect width="336" height="255" rx="10" fill="#e5dfa4"/><path d="M9 43L40 5L69 43M14 59L66 13L85 55" fill="#9fb17b"/><path d="M173 -8Q204 64 181 108T200 186T171 271" fill="none" stroke="#71b9ba" stroke-width="18"/><ellipse cx="127" cy="218" rx="54" ry="27" fill="#78bfc2"/><path d="M130 46V218M42 64L42 130H130L79 98M130 130H249L266 166L290 203M249 130V91L228 58L215 25H132" stroke="#b78952" stroke-width="4" stroke-dasharray="7 3" fill="none"/><path d="M165 126H195M165 134H195" stroke-width="3" stroke="#7e4f31"/>' +
        Object.entries(places)
          .map(
            ([id, [x, y, label]]) =>
              '<g transform="translate(' +
              x +
              ' ' +
              y +
              ')"><rect x="-37" y="-13" width="74" height="26" rx="7" fill="' +
              (id === here ? '#a3402a' : '#fff2cd') +
              '" stroke="#8d5a31"/><text y="5" text-anchor="middle" font-size="14" fill="' +
              (id === here ? '#fff5dc' : '#59341f') +
              '">' +
              label +
              '</text></g>',
          )
          .join('') +
        '</svg>';
      stock.append(panel);
      const hints = {
        farm: '过桥第一家是种子店 · 北边畜棚 · 南边鱼塘',
        pond: '西岸、南岸栈桥可养鱼。沿西岸向北回农场。',
        ranch: '左鸡舍 · 中牛舍 · 右猪舍，南边是菜地。',
        cottage: '扩建和买家具请找木工坊的松伯。',
        seedshop: '找阿禾买种子 · 向下出门，往左过桥回家',
        town: '开垦找公所左下方的禾叔，买动物找花舍左边的小芹。',
        mine: '沿铁轨向下回农场。',
      };
      receipt.textContent = inBarn
        ? '沿草垫向下出门 · 18 时归棚，6 时出门'
        : hints[here] || '沿地毯向下出门。';
    }
    function showBait() {
      const { coins } = wallet();
      const info = document.createElement('p');
      info.className = 'baitRule';
      info.textContent = '今天的免费饵用完了。练竿后放生，照样记入图鉴。另买鱼饵只在钓到鱼时扣款。';
      stock.append(info);
      for (const action of ['release', 'paid']) {
        const button = document.createElement('button');
        button.disabled = action === 'paid' && coins < PeachFishing.fee;
        button.textContent =
          action === 'release' ? '免费练竿 · 放生' : '买饵留鱼 · ' + PeachFishing.fee + ' G';
        button.onclick = () => {
          if (!dialog.open || mode !== 'bait' || button.disabled) return;
          close();
          cast(action);
        };
        stock.append(button);
      }
      if (coins < PeachFishing.fee) receipt.textContent = '金币不足 · 午夜补充免费饵';
    }
    function draw(autoSelect = true) {
      const { bag, coins } = wallet();
      $('wallet').textContent = coins + ' G';
      stock.replaceChildren();
      chosen = null;
      $('basket').hidden = true;
      receipt.textContent = '';
      if (mode === 'chat') return;
      if (mode === 'order') return showOrder(person.merchant);
      if (mode === 'notes' || mode === 'birds') return showNotes();
      if (mode === 'fishbook') return showFish();
      if (mode === 'minebook') return showMine();
      if (mode === 'map') return showMap();
      if (mode === 'estate') return showEstate();
      if (mode === 'pond') return showPond();
      if (mode === 'workshop') return showTool(true);
      if (mode === 'bait') return showBait();
      if (mode === 'journal') {
        for (const shop of Object.keys(stores)) showOrder(shop);
        receipt.textContent = '到店交付 · 午夜更新';
        return;
      }
      const picking = mode === 'seeds';
      const inventoryPage = mode === 'bag' || picking;
      const list = mode === 'buy' ? store.stock : (picking ? seeds : ids).filter((id) => bag[id] > 0);
      if (picking) receipt.textContent = '一粒种一格 · 浇水后过夜生长';
      if (mode === 'bag' && !seeds.some((id) => bag[id]))
        receipt.textContent = '买种子 · 过桥第一家谷雨种子店';
      if (!list.length) {
        stock.textContent = picking
          ? '过桥第一家是谷雨种子店，找阿禾买种子吧。'
          : '背包空空，可以去钓鱼或采矿。';
        return;
      }
      for (const id of list) {
        const crop = goods[id].crop,
          c = crops[crop];
        const row = document.createElement(inventoryPage && !c ? 'div' : 'button');
        row.className = 'goods';
        row.dataset.item = id;
        const price = inventoryPage ? '× ' + bag[id] : goods[id][mode] + ' G';
        const detail =
          c && mode !== 'sell'
            ? c.days +
              ' 天 · 收成 ' +
              c.sell +
              ' G · ' +
              (inventoryPage ? (wallet().seed === crop ? '已选中' : '点击选用') : '持有 ' + bag[id])
            : mode === 'bag'
              ? '售价 ' + goods[id].sell + ' G'
              : '持有 ' + bag[id];
        row.innerHTML =
          icon(id) +
          '<span>' +
          goods[id].name +
          '<small>' +
          detail +
          '</small></span><strong>' +
          price +
          '</strong>';
        if (inventoryPage && c) {
          row.setAttribute('aria-pressed', String(wallet().seed === crop));
          row.onclick = () => {
            if (!dialog.open || person || !['bag', 'seeds'].includes(mode)) return;
            if (chooseSeed(crop)) close();
            else receipt.textContent = '选种失败，请检查存档';
          };
        } else if (!inventoryPage) {
          row.setAttribute('aria-pressed', 'false');
          row.onclick = () => select(id);
        }
        stock.append(row);
      }
      if (autoSelect && !inventoryPage) select(list[0]);
    }
    function page(value, greeting = false) {
      mode = value;
      dialog.dataset.page = mode;
      $('choices').hidden = !store || mode === 'estate';
      $('build').hidden = person?.merchant !== 'woodshop';
      const notes = ['notes', 'birds', 'fishbook', 'minebook'].includes(mode);
      $('bagTabs').hidden = !!store || ['map', 'pond', 'bait', 'workshop', 'estate', 'seeds'].includes(mode);
      $('noteTabs').hidden = !notes;
      $('backBag').hidden = mode !== 'estate';
      const back = $('backBag');
      back.textContent = person?.service ? '交谈' : store ? '‹ 店铺' : '‹ 背包';
      back.setAttribute('aria-label', person?.service ? '交谈' : store ? '返回店铺' : '返回背包');
      back.onclick = () => {
        if (person?.service) {
          const resident = person;
          close();
          resident.chat();
        } else page(store ? 'chat' : 'bag');
      };
      if (mode === 'estate')
        $('storeName').textContent = person?.service
          ? person.name + (person.service === 'land' ? ' · 开垦' : ' · 动物')
          : store
            ? store.keeper + ' · 建造'
            : '农场总览';
      else if (store) $('storeName').textContent = store.name;
      else if (!$('bagTabs').hidden) $('storeName').textContent = '我的背包';
      if (!store) $('changeLook').textContent = wallet().look === 'silver' ? '换草帽' : '换银发';
      for (const tab of tabs) {
        const key = tab.dataset.page;
        tab.setAttribute(
          'aria-pressed',
          String(
            key === 'notes' ? notes : key === 'birds' ? mode === 'notes' || mode === 'birds' : key === mode,
          ),
        );
      }
      if (mode === 'chat') talk(greeting);
      else hush();
      draw();
      stock.scrollTop = 0;
    }
    function open(who, initialPage = 'bag') {
      if (dialog.open || !ready()) return;
      person = who;
      store = who?.merchant ? stores[who.merchant] : null;
      if (who?.service) {
        initialPage = 'estate';
        who.wave = performance.now() / 1000;
        const available = wallet().estate.pens.findIndex((p) => p.size + Number(!!p.due) < p.level * 2);
        estateTab = who.service === 'land' ? -1 : Math.max(0, available);
      }
      lock();
      dialog.dataset.kind = person?.merchant ?? 'bag';
      $('clerk').textContent = store ? '店主 · ' + store.keeper : '桃溪牧语';
      $('storeName').textContent = store?.name ?? '我的背包';
      if (initialPage === 'pond' || initialPage === 'map') {
        dialog.dataset.kind = 'stream';
        $('clerk').textContent = initialPage === 'pond' ? '养鱼手账' : '红色是当前位置';
        $('storeName').textContent = initialPage === 'pond' ? '荷风鱼塘' : '桃溪地图';
      }
      if (initialPage === 'seeds') {
        $('clerk').textContent = '谷雨种子店 · 过桥第一家';
        $('storeName').textContent = '种子袋';
      }
      if (initialPage === 'workshop') {
        dialog.dataset.kind = 'hall';
        $('clerk').textContent = '溪桥公所';
        $('storeName').textContent = '农具工坊';
      }
      if (initialPage === 'bait') {
        dialog.dataset.kind = 'stream';
        $('clerk').textContent = '桃溪 · 木桥南岸';
        $('storeName').textContent = '溪边垂钓';
      }
      page(store ? 'chat' : initialPage, true);
      dialog.showModal();
      (store ? tabs[0] : $('leave')).focus({ preventScroll: true });
    }
    function toggleBag() {
      if (dialog.open) {
        if (!store) close();
        return;
      }
      open(null);
    }
    $('changeLook').onclick = () => {
      if (!dialog.open || store) return;
      close();
      changeLook();
    };
    $('build').onclick = () => {
      if (!dialog.open || vendor() !== 'builder') return;
      estateTab = PeachEstate.kinds.length;
      selectedRoom = wallet().estate.house.level;
      page('estate');
    };
    $('bag').onclick = toggleBag;
    $('leave').onclick = close;
    dialog.oncancel = (e) => {
      e.preventDefault();
      close();
    };
    dialog.onclick = (e) => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    };
    for (const tab of tabs)
      tab.onclick = () => {
        if (tab.dataset.page === 'estate') {
          if (person) return;
          estateTab = -1;
        }
        page(tab.dataset.page);
      };
    $('more').onclick = () => amount(quantity + 1);
    $('less').onclick = () => amount(quantity - 1);
    $('all').onclick = () => amount(99);
    trade.onclick = () => {
      if (!chosen || !person || !dialog.open) return;
      const current = wallet(),
        next = exchange(current, person.merchant, mode, chosen, quantity);
      if (!next) {
        draw();
        receipt.textContent = '请重新选择';
        return;
      }
      const message =
        (mode === 'buy' ? '购入' : '售出') +
        goods[chosen].name +
        ' × ' +
        quantity +
        '　' +
        (mode === 'buy' ? '−' : '+') +
        Math.abs(next.coins - current.coins) +
        ' G';
      const saved = commit(next);
      person.wave = performance.now() / 1000;
      // Re-select explicitly so a double click cannot buy twice or sell the next stack.
      draw(false);
      receipt.textContent = saved ? message : '未能存档，交易已取消';
    };
    return {
      isOpen: () => dialog.open,
      visit: open,
      toggleBag,
      seeds: () => open(null, 'seeds'),
      estate: (k = -1, lot) => {
        selectedLot = lot;
        estateTab = k;
        if (k === PeachEstate.kinds.length) selectedRoom = wallet().estate.house.level;
        open(null, 'estate');
      },
      workshop: () => open(null, 'workshop'),
      map: () => (dialog.open && mode === 'map' ? close() : open(null, 'map')),
      pond: () => open(null, 'pond'),
      chooseBait: () => open(null, 'bait'),
    };
  }
  return {
    create,
    crops,
    shopIds: Object.keys(stores),
    inventory,
    quote,
    exchange,
    orderFor,
    deliver,
    canQuote,
    forgeCan,
    nameOf: (id) => goods[id].name,
  };
})();
